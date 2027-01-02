import { readPrint } from "./print.js";
import { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  BedDouble,
  BedSingle,
  Blinds,
  Frame,
  FoldHorizontal,
  UnfoldHorizontal,
  DoorOpen,
  Sofa,
  Armchair,
  Coffee,
  Utensils,
  PanelsTopLeft,
  Maximize,
  Minimize,
  CircleHelp,
  X,
  Mouse,
  Move,
  EyeOff,
  Eye,
  Crosshair,
} from "lucide-react";
import {
  barPlan,
  bedPlan,
  bedViews,
  sofaView,
  closetView,
  dinnerPlan,
  longPlan,
  longViews,
  views as barViews,
  dinnerViews,
  look,
  moveEye,
  canStand,
  obstacles,
} from "./plan.js";
import { room } from "./room.js";
import { renderer } from "./perspective.js";

const plan = document.documentElement.dataset.plan;
const bed = plan === "bed";
const long = plan === "long";
const closed = ["#foot", "#lying"].includes(location.hash);
const showSide =
  !closed && !["#partition", "#art", "#pillow"].includes(location.hash);
const initialOpen = [showSide, false, !closed];
const { title, size, description, views, layout } = {
  bed: {
    title: "双侧床帘",
    size: "160 × 200 cm",
    views: bedViews,
    layout: bedPlan,
    description:
      "两张 100 × 60 cm 的学习桌高 70 cm，并排放在床边。从书桌看，左边是梁下的小熊画帘，右边是米白色大帘。阳台侧是暖米色。拉开大帘后可走到阳台。点「床头」看画帘的白色棉麻背面。吧台按 120 × 40 × 98 cm 试摆，吧椅座高 68 cm。",
  },
  bar: {
    title: "双人吧台",
    size: "窗帘分区 2",
    views: barViews,
    layout: barPlan,
    description: "吧台长 120、深 40、高 98 cm，两把小椅子的座高为 68 cm。",
  },
  dinner: {
    title: "双人方桌",
    size: "70 × 70 cm",
    views: dinnerViews,
    layout: dinnerPlan,
    description:
      "方桌长宽各 70 cm，高 73 cm，餐椅座高 44 cm。窗帘侧的椅子需要从侧面入座。",
  },
  long: {
    title: "双人长桌",
    size: "120 × 50 cm",
    views: longViews,
    layout: longPlan,
    description:
      "长桌高 73 cm，餐椅座高 44 cm。点「开饭」拉出两把椅子并摆好晚餐，点「收桌」把椅子推回桌下。坐下时自动开饭。",
  },
}[plan];
const icons = [
  DoorOpen,
  bed ? PanelsTopLeft : Sofa,
  bed ? BedDouble : plan === "bar" ? Coffee : Utensils,
  bed ? Armchair : PanelsTopLeft,
  bed ? Frame : Armchair,
  Blinds,
  Coffee,
  Utensils,
  BedSingle,
];
const seatIndex = views.findIndex((view) => view.name === "坐下");

function start(canvas, stick, select, setServed, image) {
  let walls, render, served;
  let open = initialOpen;
  function arrange(next, curtains = open) {
    if (served === next && curtains === open) return;
    open = curtains;
    const items = bed ? layout(open) : layout(next);
    walls = obstacles(items);
    render = renderer(canvas, room(items, image));
    served = next;
    setServed(next);
  }
  const eye = {};
  const keys = new Set(),
    taps = new Set();
  let previous = 0,
    frame = 0,
    settle,
    drag,
    joystick,
    dirty = false;
  const request = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  function paint() {
    clearTimeout(settle);
    render(eye);
  }
  function jump(i, view = views[i]) {
    reset();
    if (long && i === seatIndex) arrange(true);
    else if (!render) arrange(false);
    Object.assign(eye, view, { viewIndex: i });
    select(i);
    paint();
  }
  function tick(now) {
    frame = 0;
    const dt = Math.max(0, Math.min(0.1, (now - previous) / 1000));
    previous = now;
    const held = (code) => Number(keys.has(code) || taps.has(code));
    const yaw = held("ArrowRight") - held("ArrowLeft");
    const pitch = held("ArrowUp") - held("ArrowDown");
    const forward = held("KeyW") - held("KeyS") - (joystick?.y || 0);
    const right = held("KeyD") - held("KeyA") + (joystick?.x || 0);
    const moving = yaw || pitch || forward || right;
    if (moving) {
      look(eye, yaw * dt * 1.55, pitch * dt * 1.25);
      const speed =
        (dt * (held("ShiftLeft") ? 210 : 128)) /
        Math.max(1, Math.hypot(forward, right));
      moveEye(eye, walls, forward * speed, right * speed);
      request();
    }
    taps.clear();
    if (moving || dirty) {
      dirty = false;
      select(eye.seated ? eye.viewIndex : -1);
      render(eye, true);
      clearTimeout(settle);
      settle = setTimeout(paint, 260);
    }
  }
  function resetStick() {
    joystick = null;
    stick.firstElementChild.style.transform = "";
  }
  function reset() {
    keys.clear();
    taps.clear();
    drag = null;
    resetStick();
    cancelAnimationFrame(frame);
    frame = 0;
    dirty = false;
  }
  const controller = new AbortController();
  function on(el, type, callback) {
    el.addEventListener(type, callback, { signal: controller.signal });
  }
  on(window, "keydown", (e) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      document.querySelector("dialog[open]")
    )
      return;
    if (e.repeat) return;
    if (e.code === "KeyR") return jump(0);
    if (/^Digit[1-9]$/.test(e.code) && +e.code.at(-1) <= views.length)
      return jump(+e.code.at(-1) - 1);
    if (!/^(Key[WASD]|Arrow(Left|Right|Up|Down)|ShiftLeft)$/.test(e.code))
      return;
    e.preventDefault();
    // Treat a tap shorter than a frame as one step.
    if (!frame) previous = performance.now() - 45;
    taps.add(e.code);
    keys.add(e.code);
    request();
  });
  on(window, "keyup", (e) => {
    if (keys.delete(e.code) && keys.size && !frame) {
      previous = performance.now();
      request();
    }
  });
  on(window, "blur", reset);
  on(window, "resize", paint);
  on(canvas, "pointerdown", (e) => {
    if (e.button !== 0 || document.pointerLockElement) return;
    drag = e;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas, "lostpointercapture", () => {
    drag = null;
  });
  on(document, "mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    look(eye, e.movementX * 0.0023, -e.movementY * 0.0023);
    dirty = true;
    request();
  });
  on(canvas, "pointermove", (e) => {
    if (document.pointerLockElement || drag?.pointerId !== e.pointerId) return;
    const scale = 2.4 / Math.min(innerWidth, innerHeight);
    look(
      eye,
      (e.clientX - drag.clientX) * scale,
      (drag.clientY - e.clientY) * scale,
    );
    drag = e;
    dirty = true;
    request();
  });
  function steer(e) {
    const rect = stick.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2,
      dy = e.clientY - rect.top - rect.height / 2;
    const radius = Math.max(32, Math.hypot(dx, dy));
    joystick = { x: dx / radius, y: dy / radius };
    stick.firstElementChild.style.transform =
      "translate(" + joystick.x * 30 + "px," + joystick.y * 30 + "px)";
    request();
  }
  on(stick, "pointerdown", (e) => {
    stick.setPointerCapture(e.pointerId);
    steer(e);
  });
  on(stick, "pointermove", (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e);
  });
  on(stick, "lostpointercapture", resetStick);
  function openView() {
    if (location.hash === "#seat") return jump(seatIndex);
    if (bed) {
      if (location.hash === "#closet") return jump(-1, closetView);
      if (location.hash === "#sofa") return jump(-1, sofaView);
      if (location.hash === "#bar") return jump(6);
      if (location.hash === "#lying") return jump(8);
      if (location.hash === "#partition") return jump(5);
      if (location.hash === "#pillow") return jump(3);
      if (location.hash === "#foot") return jump(2);
      return jump(!location.hash || location.hash === "#side" ? 1 : 4);
    }
    jump(location.hash === "#table" || (long && !location.hash) ? 2 : 0);
  }
  on(window, "hashchange", openView);
  openView();
  return {
    jump,
    setCurtains(next) {
      arrange(served, next);
      if (!eye.seated && !canStand(eye.x, eye.y, walls)) jump(2);
      else paint();
    },
    toggleMeal() {
      arrange(!served);
      if (eye.seated || !canStand(eye.x, eye.y, walls)) jump(2);
      else paint();
    },
    reset,
    stop: () => {
      reset();
      clearTimeout(settle);
      controller.abort();
    },
  };
}

function App({ image }) {
  const canvas = useRef(null),
    stick = useRef(null),
    help = useRef(null),
    controls = useRef(null);
  const [selected, select] = useState(0);
  const [served, setServed] = useState(false);
  const [open, setOpen] = useState(initialOpen);
  const [hidden, hide] = useState(false);
  const [full, fullscreen] = useState(false);
  const [locked, lock] = useState(false);
  const [notice, message] = useState("");
  useEffect(() => {
    controls.current = start(
      canvas.current,
      stick.current,
      select,
      setServed,
      image,
    );
    const key = (e) => {
      if (help.current.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (e.code === "KeyH") hide((h) => !h);
      if (e.code === "KeyF") toggleFull();
      if (
        document.pointerLockElement &&
        (e.code === "Escape" || e.code === "KeyM")
      )
        document.exitPointerLock();
      else if (e.code === "KeyM") mouseLook();
    };
    const syncFull = () => fullscreen(!!document.fullscreenElement);
    const syncMouse = () => {
      lock(!!document.pointerLockElement);
      if (!document.pointerLockElement) message("");
    };
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", syncFull);
    document.addEventListener("pointerlockchange", syncMouse);
    return () => {
      controls.current.stop();
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", syncFull);
      document.removeEventListener("pointerlockchange", syncMouse);
    };
  }, []);
  function notify(text) {
    message(text);
    setTimeout(() => message(""), 3200);
  }
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notify("浏览器未允许全屏，可按 F11 试试");
    }
  }
  async function mouseLook() {
    try {
      await canvas.current.requestPointerLock();
      notify("按 Esc 释放鼠标");
    } catch {
      notify("浏览器未允许锁定鼠标，可按住画面拖动环顾");
    }
  }
  return (
    <main className={locked ? "locked" : hidden ? "hidden" : ""}>
      <canvas
        ref={canvas}
        onDoubleClick={() => {
          if (
            !document.pointerLockElement &&
            matchMedia("(pointer:fine)").matches
          )
            mouseLook();
        }}
        aria-label="窗帘分区 2，第一人称看房。按 WASD 移动，拖动或用方向键环顾。"
      />
      <header>
        <div className="title panel">
          <Box size={22} />
          <strong>{title}</strong>
          <span>{size}</span>
        </div>
        {bed && (
          <div className="curtains panel" role="group" aria-label="床帘开合">
            {["大帘", "画帘", "窗侧帘"].map((name, i) => (
              <button
                key={name}
                onClick={() => {
                  const next = open.map((v, k) => (i === k ? !v : v));
                  controls.current.setCurtains(next);
                  setOpen(next);
                }}
              >
                {open[i] ? <FoldHorizontal /> : <UnfoldHorizontal />}
                {i === 1
                  ? open[i]
                    ? "放下"
                    : "卷起"
                  : open[i]
                    ? "合上"
                    : "拉开"}
                {name}
              </button>
            ))}
          </div>
        )}
        {long && (
          <button
            className="meal panel"
            onClick={() => controls.current.toggleMeal()}
          >
            {served ? <Coffee /> : <Utensils />}
            {served ? "收桌" : "开饭"}
          </button>
        )}
        <div className="tools panel">
          <button className="desktop" title="锁定鼠标 (M)" onClick={mouseLook}>
            <Crosshair />
          </button>
          <button
            title={hidden ? "显示界面 (H)" : "隐藏界面 (H)"}
            onClick={() => hide(!hidden)}
          >
            {hidden ? <Eye /> : <EyeOff />}
          </button>
          <button
            title="操作说明"
            onClick={() => {
              controls.current.reset();
              help.current.showModal();
            }}
          >
            <CircleHelp />
          </button>
          {document.fullscreenEnabled && (
            <button
              title={full ? "退出全屏 (F)" : "全屏 (F)"}
              onClick={toggleFull}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </header>
      <div className="center" />
      <footer>
        <nav className="panel" aria-label="切换视角">
          {views.map(({ name }, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                title={name + " (" + (i + 1) + ")"}
                aria-pressed={selected === i}
                onClick={() => controls.current.jump(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="hint desktop">
          <b>W A S D</b> {views[selected]?.seated ? "起身移动" : "移动"}
          <i />
          <Mouse size={16} /> 拖动环顾
          <i />
          <b>R</b> 回到门口
        </div>
        <div className="hint touch">
          {views[selected]?.seated ? "拨动摇杆起身" : "左侧摇杆移动"} ·
          拖动画面环顾
        </div>
      </footer>
      <div className="stick touch" ref={stick}>
        <div>
          <Move />
        </div>
      </div>
      {notice && <output>{notice}</output>}
      <dialog ref={help} aria-labelledby="how">
        <button title="关闭说明" onClick={() => help.current.close()}>
          <X />
        </button>
        <h2 id="how">第一人称看房</h2>
        <p>
          站立眼高 155 cm，坐姿眼高 {views[seatIndex].z} cm。
          {description}
          摆位按截图估算。
        </p>
        <dl className="desktop">
          {[
            ["W A S D", "前后左右移动"],
            ["拖动鼠标 / 方向键", "环顾四周"],
            ["双击或 M / Esc", "锁定 / 释放鼠标"],
            ["1 – 4", bed ? "门口、床侧、床尾、床头" : "切换站立视角"],
            [
              "5",
              bed
                ? "从书桌看挂画"
                : plan === "bar"
                  ? "坐在吧台前"
                  : "坐在餐桌前",
            ],
            ...(bed
              ? [
                  ["6", "从阳台看隔断"],
                  ["7 / 8", "看吧台 / 坐上吧椅"],
                  ["9", "躺在枕头上看向床尾"],
                ]
              : []),
            ["R", "回到门口"],
            ["H / F", "隐藏界面 / 全屏"],
          ].map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <p className="touch">
          左手拨动摇杆移动，右手拖动画面转身。点下方的「门口」回到起点。
        </p>
      </dialog>
    </main>
  );
}
async function mount() {
  const image = bed ? await readPrint() : undefined;
  createRoot(document.getElementById("root")).render(<App image={image} />);
}
mount();
