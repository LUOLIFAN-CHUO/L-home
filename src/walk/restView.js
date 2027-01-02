import { readPrint } from "./print.js";
import {
  restPlan,
  restRoom,
  restObstacles,
  standClear,
  walkStart,
} from "./rest.js";
import { renderer } from "./perspective.js";
import { roam } from "./roam.js";

document.querySelector("#root").innerHTML = `
<canvas aria-label="1.2 米床的三维视角，拖动环顾"></canvas>
<header>
<div class="strip title">床宽 120 cm<span>床沿到窗侧帘 50 cm</span></div>
<div class="strip positions" role="group" aria-label="从床尾看灯的位置"></div>
<div class="strip">
<button id="night" aria-pressed="false" title="切换昼夜 (N)">夜间</button>
<button id="lamp" role="switch" aria-label="床头灯" aria-checked="true" title="开关床头灯 (L)">床头灯<span>开</span></button>
<button id="cove" role="switch" aria-label="柜顶灯" aria-checked="false" title="模拟柜顶向上补光 (C)">柜顶灯<span>关</span></button>
<button id="hide">隐藏界面</button>
</div>
</header>
<footer>
<div id="walkbar" class="strip">
<button id="home">回起点</button>
<button id="lie">躺下</button>
<button id="divider" class="window-action"></button>
<button id="window" class="window-action"></button>
<button id="expand" aria-expanded="false">更多视角</button>
</div>
<nav class="strip" aria-label="观察位置"></nav>
<div class="strip choices" aria-label="试摆方案"></div>
<div class="strip" id="isolation" hidden><small>60 × 200 cm · 已隐藏学习桌椅</small><button>返回门口</button></div>
</footer>
<div id="stick" aria-label="拖动摇杆走动"><span>✥</span></div>
<button id="show" hidden>显示界面</button>
`;
const canvas = document.querySelector("canvas");
const night = document.querySelector("#night");
const lamp = document.querySelector("#lamp");
const nav = document.querySelector("nav");
const choices = document.querySelector(".choices");
const positions = document.querySelector(".positions");
const freePage = document.documentElement.dataset.plan === "free";
const walkOnLoad = location.hash === "#walk" || (freePage && !location.hash);
const walkView = { ...walkStart, walking: true };
const dividerButton = document.querySelector("#divider");
const windowButton = document.querySelector("#window");
const expand = document.querySelector("#expand");
const presets = [
  ["现有配色", {}],
  ["两侧米白", { match: true }],
  ["窗侧帘", { toggleWindow: true }],
  ["拉开书桌帘", { desk: true }],
  ["米白素色床品", { match: true, plain: true }],
  ["床尾留口", { footGap: true }],
  ["只遮床头", { headOnly: true }],
];
const views = [
  ["躺下", {}],
  ["自由走动", walkView],
  ["窗侧枕头", { pillow: "window" }],
  ["桌侧枕头", { pillow: "desk" }],
  ["看床头灯", { lamp: true }],
  ["看双桌", { x: 185, y: 185, z: 132, yaw: -0.86, pitch: -0.29, wide: false }],
  [
    "看过道",
    { x: 462, y: 255, z: 218, yaw: -Math.PI / 2, pitch: -0.85, wide: false },
  ],
  [
    "从床尾看",
    { x: 547, y: 297, z: 154, yaw: -Math.PI / 2, pitch: -0.42, wide: false },
  ],
  [
    "俯看间距",
    { x: 547, y: 181, z: 232, yaw: -Math.PI / 2, pitch: -1.32, wide: false },
  ],
  ["看整窗", { x: 470, y: 226, z: 121, yaw: 0, pitch: -0.01, wide: true }],
  [
    "平视层高",
    { x: 547, y: 317, z: 155, yaw: -Math.PI / 2, pitch: 0, wide: false },
  ],
  [
    "门口",
    {
      entry: true,
      x: 8,
      y: 254,
      z: 155,
      yaw: -0.32,
      pitch: -0.18,
      wide: false,
    },
  ],
  ["书桌旁", { x: 325, y: 172, z: 142, yaw: -0.82, pitch: -0.27, wide: false }],
  [
    "画帘全貌",
    {
      x: 265,
      y: 80,
      z: 100,
      yaw: -0.25,
      pitch: 0,
      wide: true,
      isolated: true,
    },
  ],
];
const entry = ["#entry", "#print", "#desk"].includes(location.hash);
const corner = entry || ["#corner", "#glow", "#height"].includes(location.hash);
const bedside =
  walkOnLoad ||
  [
    "",
    "#footlamp",
    "#windowpillow",
    "#deskpillow",
    "#desks",
    "#aisle",
  ].includes(location.hash);
let position = bedside ? "foot" : corner ? "corner" : "left",
  preset = entry || walkOnLoad ? presets[3][1] : presets[0][1],
  windowOpen = bedside,
  compactDesks = true,
  currentView = {};
let plan = restPlan();
const eye = {
  ...plan.eye,
  night: ["#lamp", "#corner", "#glow"].includes(location.hash),
  lampOn: true,
  cove: location.hash === "#glow",
};
night.setAttribute("aria-pressed", eye.night);
let render, walls, timer, image;
function paint(fast = false) {
  if (!render) return;
  if (currentView.walking)
    document.querySelector(".title").firstChild.textContent =
      "眼高 " + Math.round(eye.z) + " cm";
  clearTimeout(timer);
  render(eye, fast);
  if (fast) timer = setTimeout(() => paint(), 170);
}
function actions(group, variants, select) {
  variants.forEach(([name, params], i) => {
    const b = document.createElement("button");
    if (params.toggleWindow) {
      const sync = () => {
        b.textContent = windowOpen ? "合上窗侧帘" : "拉开窗侧帘";
      };
      b.title = "单独开合窗侧帘 (3)";
      b.className = "window-action";
      b.onclick = () => {
        windowOpen = !windowOpen;
        sync();
        arrange();
        paint();
      };
      sync();
      group.append(b);
      return;
    }
    b.textContent = name;
    b.setAttribute(
      "aria-pressed",
      group === positions
        ? params === position
        : group === choices
          ? params === preset
          : i === 0,
    );
    b.onclick = () => {
      for (const other of group.querySelectorAll("[aria-pressed]"))
        other.setAttribute("aria-pressed", other === b);
      select(params);
      paint();
    };
    group.append(b);
  });
}
function aim() {
  if (currentView.walking) {
    document.querySelector(".title span").textContent =
      "WASD 移动 · 拖动环顾 · Q/E 升降";
    return;
  }
  Object.assign(eye, plan.eye);
  if (currentView.pillow) eye.x = plan.pillows[currentView.pillow];
  else if (currentView.lamp) {
    eye.yaw = position === "left" ? Math.PI - 0.2 : 0.2;
    eye.pitch = position === "wall" ? 0.29 : -0.24;
    if (position === "foot") {
      eye.yaw = Math.atan2(plan.lamp.y - eye.y, plan.lamp.x - eye.x);
      eye.pitch = -0.12;
      eye.wide = false;
    }
    if (position === "corner")
      Object.assign(eye, {
        x: 567,
        y: 234,
        z: 125,
        yaw: -1.02,
        pitch: -0.42,
        wide: false,
      });
  } else Object.assign(eye, currentView);
  if (currentView.entry) {
    document.querySelector(".title").firstChild.textContent = "门口";
    document.querySelector(".title span").textContent = "落地画帘 60 × 200 cm";
    return;
  }
  document.querySelector(".title").firstChild.textContent =
    currentView.z === 155 ? "眼高 155 cm" : "床宽 120 cm";
  document.querySelector(".title span").textContent =
    currentView.z === 155
      ? "层高 240 · 梁底 200 cm"
      : "床沿到窗侧帘 " + plan.gap + " cm";
}
const deskSwitch = document.createElement("button");
deskSwitch.className = "window-action";
deskSwitch.title = "切换双桌布局，比较床沿到书桌侧大帘的净距 (B)";
deskSwitch.onclick = () => {
  compactDesks = !compactDesks;
  arrange();
  paint();
};
function arrange() {
  plan = restPlan({ ...preset, open: windowOpen, position, compactDesks });
  deskSwitch.textContent = `⇄ 双桌 100 + ${compactDesks ? 80 : 100} · 桌侧帘距 ${plan.deskGap} cm`;
  if (currentView.isolated)
    plan.items = plan.items.filter(
      (f) => f.type !== "desk" && f.type !== "chair",
    );
  document.querySelector("#isolation").hidden = !currentView.isolated;
  walls = restObstacles(plan);
  if (currentView.walking) standClear(eye, walls);
  windowButton.textContent = windowOpen ? "合上窗帘" : "拉开窗帘";
  dividerButton.textContent = preset.desk ? "合上大帘" : "拉开大帘";
  render = renderer(canvas, restRoom(plan, image));
}
function startMoving() {
  if (!currentView.walking) {
    const prior = currentView;
    currentView = walkView;
    if (prior.isolated) arrange();
    if (!prior.x && !(prior.lamp && position === "corner"))
      eye.y = plan.eye.standY;
    Object.assign(eye, {
      z: 155,
      wide: false,
      seated: false,
      pitch: Math.max(-0.55, eye.pitch),
    });
    standClear(eye, walls);
    for (const button of nav.children)
      button.setAttribute("aria-pressed", button.textContent === "自由走动");
    document.body.classList.add("walking");
    aim();
  }
  return walls;
}
const controls = roam({
  canvas,
  stick: document.querySelector("#stick"),
  eye,
  startMoving,
  paint,
});
actions(
  positions,
  [
    ["左侧台灯", "left"],
    ["右侧台灯", "right"],
    ["右侧壁灯", "wall"],
    ["窗边凹位", "corner"],
    ["窗边床尾", "foot"],
  ],
  (next) => {
    position = next;
    arrange();
    aim();
  },
);
actions(nav, views, (params) => {
  controls.reset();
  const rebuild = !render || !!currentView.isolated !== !!params.isolated;
  currentView = params;
  document.body.classList.toggle("walking", !!params.walking);
  document.body.classList.remove("expanded");
  expand.textContent = "更多视角";
  expand.setAttribute("aria-expanded", "false");
  if (params.walking) Object.assign(eye, walkStart);
  if (rebuild) arrange();
  aim();
});
function jump(name) {
  nav.children[views.findIndex(([label]) => label === name)].click();
}
document.querySelector("#isolation button").onclick = () => jump("门口");
actions(choices, presets, (params) => {
  preset = params;
  arrange();
});
choices.append(deskSwitch);
dividerButton.onclick = () => choices.children[preset.desk ? 0 : 3].click();
windowButton.onclick = () => choices.children[2].click();
document.querySelector("#lie").onclick = () => jump("躺下");
document.querySelector("#home").onclick = () => jump("自由走动");
expand.onclick = () => {
  const expanded = document.body.classList.toggle("expanded");
  expand.setAttribute("aria-expanded", expanded);
  expand.textContent = expanded ? "收起设置" : "更多视角";
};
night.onclick = () => {
  eye.night = !eye.night;
  night.setAttribute("aria-pressed", eye.night);
  paint();
};
function lightSwitch(button, key) {
  function sync() {
    button.setAttribute("aria-checked", eye[key]);
    button.querySelector("span").textContent = eye[key] ? "开" : "关";
  }
  button.onclick = () => {
    eye[key] = !eye[key];
    sync();
    paint();
  };
  sync();
}
const cove = document.querySelector("#cove");
lightSwitch(lamp, "lampOn");
lightSwitch(cove, "cove");
const show = document.querySelector("#show");
function toggle() {
  show.hidden = !show.hidden;
  document.querySelector("header").hidden = !show.hidden;
  document.querySelector("footer").hidden = !show.hidden;
}
show.onclick = document.querySelector("#hide").onclick = toggle;
window.onkeydown = (e) => {
  if (!render || e.altKey || e.ctrlKey || e.metaKey) return;
  const legacyD = e.code === "KeyD" && !freePage && !currentView.walking;
  if (!legacyD && controls.keydown(e)) return;
  if (e.repeat) return;
  if (e.code === "Escape" && currentView.isolated) jump("门口");
  if (/^[1-7]$/.test(e.key)) choices.children[Number(e.key) - 1].click();
  if (e.code === "KeyH") toggle();
  if (legacyD || e.code === "KeyB") deskSwitch.click();
  if (e.code === "KeyF") dividerButton.click();
  if (e.code === "KeyN") night.click();
  if (e.code === "KeyL") lamp.click();
  if (e.code === "KeyC") cove.click();
  if (e.code === "KeyR") jump(currentView.walking ? "自由走动" : "躺下");
};
readPrint().then((art) => {
  image = art;
  window.onresize = () => paint(true);
  const startView = {
    "#lamp": "从床尾看",
    "#window": "看整窗",
    "#height": "平视层高",
    "#corner": "俯看间距",
    "#entry": "门口",
    "#desk": "书桌旁",
    "#desks": "看双桌",
    "#aisle": "看过道",
    "#print": "画帘全貌",
    "#windowpillow": "窗侧枕头",
    "#deskpillow": "桌侧枕头",
  };
  jump(walkOnLoad ? "自由走动" : (startView[location.hash] ?? "躺下"));
});
