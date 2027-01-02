import { column, kitchenEnd } from "../measured.js";
import { homeIdea } from "../ideas.js";
import { blocks, fixed, make, walkingObstacles } from "../layout.js";

// Reconstruct 窗帘分区 2 from the screenshot, in the original 1K coordinates.
const aisleChair = { x: 260, y: 262.5, w: 36, d: 36, h: 68 };
function sharedPlan() {
  const items = homeIdea.furniture();
  const set = (type, change) =>
    Object.assign(
      items.find((f) => f.type === type),
      change,
    );
  set("fridge", { x: 7, y: 305, d: 65.5 });
  set("sofa", { x: 98, y: 298.5 });
  set("dining", { x: 127.5, y: 246.5 });
  set("curtain", { open: true });
  return items;
}
export function barPlan() {
  const items = sharedPlan();
  items.push(
    make("custom", 302.5, 250.5, 90, {
      type: "bar",
      name: "双人吧台",
      w: 120,
      d: 40,
      h: 98,
      color: "#bd8050",
    }),
  );
  for (const y of [aisleChair.y, aisleChair.y + 60]) {
    items.push(
      make("custom", aisleChair.x, y, 270, {
        w: aisleChair.w,
        d: aisleChair.d,
        h: aisleChair.h,
        type: "barChair",
        name: "吧台椅",
        color: "#427670",
      }),
    );
  }
  return items;
}

// The short wall runs from x=343 to 487. Keep the window chair just
// inside the gathered curtain at x=456 and pull the sofa chair out farther.
const diningChair = { x: 295, y: 281.5, w: 38, d: 36, h: 44 };
export function dinnerPlan() {
  const items = sharedPlan();
  items.push(
    make("custom", 346, 265.5, 0, {
      type: "squareTable",
      name: "双人方桌",
      w: 70,
      d: 70,
      h: 73,
      color: "#bd8557",
    }),
  );
  const { x, y, w, d, h } = diningChair;
  for (const [left, angle] of [
    [x, 270],
    [419, 90],
  ]) {
    items.push(
      make("custom", left, y, angle, {
        type: "diningChair",
        name: "餐椅",
        w,
        d,
        h,
        color: "#477a71",
      }),
    );
  }
  return items;
}

const longSeat = { x: 252.5, y: 261.5, w: 38, d: 36, h: 44 };
function livingArea() {
  const items = sharedPlan();
  for (const f of items) {
    if (f.type === "sofa") f.x = 91;
    if (f.type === "dining") Object.assign(f, { x: 117, y: 216.5 });
    if (f.type === "rug") Object.assign(f, { x: 85, y: 196.5 });
    if (f.type === "chair") f.y = 74;
  }
  return items;
}
export function longPlan(served = false) {
  const items = livingArea();
  items.push(
    make("custom", 292.5, 250.5, 90, {
      type: "longTable",
      name: "双人长桌",
      w: 120,
      d: 50,
      h: 73,
      color: "#c58c59",
      served,
    }),
  );
  // The front 24 cm of each seat fits beneath the apron when tucked in.
  const { x, y, w, d, h } = longSeat;
  for (const offset of [0, 60])
    items.push(
      make("custom", x + (served ? 0 : 28), y + offset, 270, {
        type: "diningChair",
        name: "餐椅",
        w,
        d,
        h,
        color: "#527c70",
      }),
    );
  return items;
}

const stool = { x: 254.5, y: 258.5, w: 44, d: 46, h: 68 };

// From the balcony, the main track runs from the left wall to the
// soffit. A shorter, lower track continues under it to the headboard wall.
export function bedPlan(
  [main = true, lower = false, window = true] = [],
  { compactDesks = false } = {},
) {
  const items = livingArea();
  items.find((f) => f.type === "sofa").color = "#45484c";
  items.push(
    make("custom", 302.5, 250.5, 90, {
      type: "bar",
      name: "木面铁架吧台",
      w: 120,
      d: 40,
      h: 98,
      color: "#825139",
      shelf: true,
    }),
  );
  for (const offset of [0, 60])
    items.push(
      make("custom", stool.x, stool.y + offset, 270, {
        type: "barChair",
        name: "软包升降吧椅",
        w: stool.w,
        d: stool.d,
        h: stool.h,
        color: "#69554a",
      }),
    );
  // With the desks flush to the kitchen, the curtain gains 5 cm plus 20 cm
  // from the narrower second desk. Keep 4 cm clear of the pleats.
  const desks = items.filter((f) => f.type === "desk");
  const chairs = items.filter((f) => f.type === "chair");
  const [, kitchenY, , depth] = fixed.find((f) => f[4] === "kitchen");
  let end = kitchenEnd + (compactDesks ? 0 : 5);
  desks.forEach((desk, i) => {
    Object.assign(desk, {
      x: end,
      w: compactDesks && i === 1 ? 80 : 100,
      h: 70,
    });
    if (compactDesks) {
      desk.y = kitchenY + depth - desk.d;
      chairs[i].y = desk.y + desk.d + 4;
      desk.equipmentWidth = 100;
    }
    chairs[i].x = end + (desk.w - chairs[i].w) / 2;
    end += desk.w;
  });
  const bed = items.find((f) => f.type === "bed");
  const divider = items.find((f) => f.type === "curtain");
  Object.assign(bed, { x: column - 4 - 160, w: 160 });
  Object.assign(divider, {
    color: "#faf8f3",
    name: "大帘",
    x: end + 4,
    y: 67,
    w: 335.5 - 67,
    h: 240,
    gather: "end",
    open: main,
  });
  items.push(
    make("curtain", divider.x, 7, 90, {
      roller: true,
      name: "小熊画帘",
      w: 60,
      h: 200,
      open: lower,
    }),
    // Fixed track. The 120 cm trial leaves 38 cm to the pier and 50 cm to the pleats.
    make("curtain", column + 12, 114, 90, {
      color: "#e6d1ad",
      gather: "start",
      name: "阳台侧床帘",
      // Cover the full balcony glazing (127–331 cm) with overlap at both ends.
      w: 338 - 114,
      h: 240,
      open: window,
    }),
  );
  return items;
}

export const door = [0, 301, 85, 4];
export const hallDoors = [
  [-409, 204, 7, 92],
  [-212, 176, 75, 8],
  [-95, 213, 8, 64],
  [-267, 216, 8, 71],
];
export function obstacles(items) {
  return [
    ...blocks,
    ...(items.some((f) => f.roller) ? [[column, 7, 614 - column, 107]] : []),
    door,
    ...hallDoors,
    [665, 224, 3, 10],
    ...items.flatMap(walkingObstacles),
  ];
}

const standingHeight = 155;
function seatedView(chair, yaw, pitch) {
  return {
    name: "坐下",
    x: chair.x + chair.d / 2,
    y: chair.y + chair.w / 2,
    z: chair.h + 72,
    yaw,
    pitch,
    seated: true,
    standY: chair.y - 34,
  };
}
function viewpoints(table, seat) {
  return [
    { name: "门口", x: -34, y: 257, yaw: -0.216, pitch: -0.2 },
    { name: "客厅", x: 116, y: 148, yaw: 0.37, pitch: -0.31 },
    table,
    { name: "窗边", x: 624, y: 228, yaw: Math.PI + 0.04, pitch: -0.24 },
    seat,
  ].map((view) => ({ z: standingHeight, seated: false, ...view }));
}
export const views = viewpoints(
  { name: "吧台", x: 177, y: 148, yaw: 0.864, pitch: -0.386 },
  seatedView(aisleChair, -0.12, -0.49),
);
export const dinnerViews = viewpoints(
  { name: "餐桌", x: 250, y: 156, yaw: 0.831, pitch: -0.466 },
  seatedView(diningChair, -0.04, -0.585),
);
export const longViews = viewpoints(
  { name: "长桌", x: 172, y: 146, yaw: 0.87, pitch: -0.39 },
  seatedView(longSeat, 0.18, -0.69),
);
// The coffee table now extends into the old straight path from the doorway.
longViews[0].yaw = -0.37;
longViews[1] = { ...longViews[1], x: 72, y: 135, yaw: 0.63, pitch: -0.31 };
export const closetView = {
  x: 388,
  y: 176,
  z: 142,
  yaw: 0.84,
  pitch: -0.14,
  wide: false,
  seated: false,
};
export const sofaView = {
  x: 186,
  y: 106,
  z: 132,
  yaw: 1.48,
  pitch: -0.31,
  wide: false,
  seated: false,
};
export const bedViews = [
  longViews[0],
  {
    name: "床侧",
    x: 380,
    y: 315,
    z: 158,
    yaw: -1.39,
    pitch: -0.23,
    wide: true,
  },
  { name: "床尾", x: 522.5, y: 322, z: 139, yaw: -Math.PI / 2, pitch: -0.23 },
  {
    name: "床头",
    x: 586,
    y: 152,
    z: 127,
    yaw: -2.34,
    pitch: -0.01,
    standY: 235,
    seated: true,
  },
  { name: "挂画", x: 279, y: 148, z: 143, yaw: -0.32, pitch: -0.09 },
  {
    name: "阳台",
    x: 644,
    y: 174,
    z: 139,
    yaw: Math.PI + 0.01,
    pitch: -0.065,
    wide: true,
  },
  { name: "吧台", x: 139, y: 189, z: 115, yaw: 0.652, pitch: -0.23 },
  seatedView(stool, 0.2, -0.58),
  {
    name: "躺下",
    x: 511,
    y: 43,
    z: 89,
    yaw: Math.PI / 2,
    pitch: 0.055,
    wide: true,
    seated: true,
    standY: 235,
  },
].map((v) => ({ wide: false, seated: false, ...v }));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function look(eye, dx, dy) {
  eye.yaw += dx;
  eye.pitch = clamp(eye.pitch + dy, -1.38, 1.38);
}

export function canStand(x, y, solids) {
  const radius = 17;
  return !solids.some(
    ([a, b, w, h]) =>
      (x - clamp(x, a, a + w)) ** 2 + (y - clamp(y, b, b + h)) ** 2 <
      radius * radius,
  );
}

// Slide along walls and split long moves so a slow frame can't skip a door.
export function moveEye(eye, solids, forward, right) {
  if (!forward && !right) return;
  if (eye.seated) {
    // Stand in the clear aisle before resuming collision checks.
    eye.y = eye.standY;
    eye.z = standingHeight;
    eye.seated = false;
  }
  const steps = Math.ceil(Math.hypot(forward, right) / 5);
  const c = Math.cos(eye.yaw),
    s = Math.sin(eye.yaw);
  const dx = (forward * c - right * s) / steps,
    dy = (forward * s + right * c) / steps;
  for (let i = 0; i < steps; i++) {
    if (canStand(eye.x + dx, eye.y, solids)) eye.x += dx;
    if (canStand(eye.x, eye.y + dy, solids)) eye.y += dy;
  }
}
