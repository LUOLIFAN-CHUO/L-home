import {
  corner,
  column,
  pier,
  wideWall,
  clearance,
  soffit,
  returnDepth,
  doorEnd,
  hingeY,
  jambY,
} from "./measured.js";
import { walls, fixtures, clearances, bounds, frame, walk } from "./ldk.js";
// Centimetres, clockwise furniture rotation. Default 1K plan faces north.
// (0,0) is the kitchen corner of the main room. The balcony is on the right.
export const catalog = [
  ["sofa", "双人沙发", 180, 85, 82, "#90a797", "客厅"],
  ["bed", "双人床", 140, 200, 95, "#d2b99a", "卧室"],
  ["table", "圆茶几", 76, 76, 40, "#c8925f", "客厅"],
  ["desk", "电脑桌", 130, 60, 75, "#c99a6b", "办公"],
  ["chair", "办公椅", 54, 54, 90, "#545b59", "办公"],
  ["vanity", "梳妆台", 70, 40, 130, "#d5a574", "卧室"],
  ["stool", "梳妆凳", 32, 32, 43, "#c8978a", "卧室"],
  ["curtain", "窗帘（隔断帘）", 200, 8, 240, "#e3d3b9", "卧室"],
  ["wardrobe", "衣柜", 120, 58, 200, "#ddc2a0", "卧室"],
  ["tv", "电视柜", 150, 40, 48, "#b78258", "客厅"],
  ["screen", "移动电视架", 96, 45, 122, "#4b5454", "客厅"],
  ["plant", "绿植", 54, 54, 120, "#57915c", "装饰"],
  ["side", "床头柜", 42, 42, 50, "#c99b6c", "卧室"],
  ["single", "单人床", 100, 200, 85, "#91a8b9", "卧室"],
  ["fridge", "冰箱", 60, 66, 175, "#c3c8ca", "家电"],
  ["rug", "地毯", 210, 160, 1, "#e8e0ce", "装饰"],
  ["dining", "餐桌", 120, 75, 75, "#bc8960", "客厅"],
  ["shelf", "书架", 90, 34, 160, "#cda477", "办公"],
  ["lamp", "落地灯", 38, 38, 150, "#f1d6aa", "装饰"],
  ["washer", "洗衣机", 60, 60, 88, "#e0e4e3", "家电"],
  ["custom", "自定义家具", 80, 50, 75, "#88a8b9", "其他"],
].map(([type, name, w, d, h, color, category]) => ({
  type,
  name,
  w,
  d,
  h,
  color,
  category,
}));
export const uid = () => Math.random().toString(36).slice(2, 12);
export function make(type, x, y, r = 0, changes = {}) {
  return {
    ...catalog.find((f) => f.type === type),
    id: uid(),
    x,
    y,
    r,
    ...changes,
  };
}
export const demo = () => [
  make("rug", 139, 171, 0, { w: 222, d: 163, color: "#eee9da" }),
  make("sofa", 158, 284, 180, { w: 184, color: "#879e8d" }),
  make("table", 209, 191, 0, { w: 82, d: 82 }),
  make("plant", 94, 313, 0, { w: 53, d: 53 }),
  make("fridge", 226, 7),
  make("desk", 310, 7),
  make("chair", 348, 73, 180),
  make("bed", 471, 7, 0, { color: "#97adaa" }),
  make("side", 616, 119),
  make("plant", 748, 260),
  make("plant", 760, 208, 0, { w: 40, d: 40, h: 65 }),
  make("lamp", 365, 291),
];
// Fixed walls, kitchen, columns and closets, also used for distance checks.
const stepX = globalThis.L_HOME_MEASURED ? corner : 343;
const columnX = globalThis.L_HOME_MEASURED ? column : 614;
export const solid = globalThis.L_HOME_LDK
  ? walls
  : [
      [-409, -7, 1086, 14],
      [-416, -7, 14, 211],
      [-416, 296, 14, 89],
      ...(globalThis.L_HOME_MEASURED
        ? [
            [-409, 370.5, 409, 14],
            [0, wideWall, corner + 14, 14],
            [corner, 335.5, 14, wideWall - 335.5],
            pier,
          ]
        : [
            [-409, 370.5, 766, 14],
            [343, 342.5, 14, 35],
          ]),
      [stepX, 335.5, 501 - stepX, 14],
      [487, 342.5, 14, 77],
      [487, 405.5, 190, 14],
      [663, 342.5, 14, 70],
      [663, 114, 14, 13],
      [663, 331, 14, 19],
      [columnX, -7, 677 - columnX, 121],
      [0, 7, 7, globalThis.L_HOME_MEASURED ? jambY - 7 : 211],
      globalThis.L_HOME_MEASURED
        ? [-4, hingeY, 11, 371 - hingeY]
        : [-4, 303, 11, 68],
      [-267, 176, 55, 8],
      [-137, 176, 137, 8],
      [-267, 176, 8, 40],
      [-267, 287, 8, 84],
      [-260, 301, 260, 8],
      [-260, 176, 8, 37],
      [-95, 7, 8, 171],
      [-260, 7, 8, 62],
      [-260, 144, 8, 35],
      [-96, 177, 8, 36],
      [-95, 277, 8, 29],
      [670, 4, 112, 5],
      [777, 4, 6, 93],
      [777, 92, 40, 6],
      [809, 92, 8, 318],
      [670, 405, 146, 7],
    ];
export const fixed = globalThis.L_HOME_LDK
  ? fixtures
  : [
      globalThis.L_HOME_MEASURED
        ? [7, 7, pier[0] - 7, returnDepth, "kitchen"]
        : [7, 7, 214.5, 61, "kitchen"],
      [501, 342.5, 162, 63, "closet"],
      [-402, 322, 135, 48.5, "closet"],
      [-259, 309, 123, 61, "closet"],
      [-136, 309, 132, 61, "closet"],
      [-402, 7, 142, 169, "bath"],
      [-252, 7, 157, 169, "wash"],
      [-87, 7, 87, 169, "toilet"],
      [677, 39, 81, 49, "ac"],
    ];
export const blocks = [...solid, ...fixed];
export const doors = globalThis.L_HOME_LDK
  ? clearances
  : [
      globalThis.L_HOME_MEASURED
        ? [0, jambY, doorEnd, doorEnd + 2]
        : [0, 218, 85, 85],
      [501, 287, 110, 55],
      [663, 127, 14, 204],
      [-154, 211, 67, 67],
      [-212, 184, 75, 72],
    ];
export const view = globalThis.L_HOME_LDK
  ? frame
  : globalThis.L_HOME_MEASURED
    ? { x: -550, y: -97, w: 1500, h: 600 }
    : { x: -560, y: -97, w: 1460, h: 600 };
export const limits = globalThis.L_HOME_LDK
  ? bounds
  : { left: -402, right: 809, top: 7, bottom: 405 };
const placement = globalThis.L_HOME_LDK
  ? { right: 543, bottom: 775 }
  : { right: 663, bottom: 371 };
export function rect(f) {
  return [f.x, f.y, ...(f.r % 180 ? [f.d, f.w] : [f.w, f.d])];
}
// A double curtain gathers at both ends of the ceiling track. Keep the
// full width clear for closing, but allow walking through the open centre.
export const curtainGap = 0.72;
export function curtainPanels(f) {
  if (f.roller && f.open) return [];
  if (f.gather) {
    const length = f.open ? (f.drawnLength ?? f.w * 0.16) : f.w;
    return [[f.gather === "end" ? f.w - length : 0, length]];
  }
  const length = (f.w * (f.open ? 1 - curtainGap : 1)) / 2;
  return [
    [0, length],
    [f.w - length, length],
  ];
}
export function walkingObstacles(f) {
  if (f.type === "rug") return [];
  if (f.type !== "curtain" || !f.open) return [rect(f)];
  return curtainPanels(f).map(([start, length]) =>
    f.r % 180
      ? [f.x, f.y + start, f.d, length]
      : [f.x + start, f.y, length, f.d],
  );
}
export const overlap = ([x, y, w, d], [a, b, c, e]) =>
  x < a + c && x + w > a && y < b + e && y + d > b;
export const obstacles = (f, items) => [
  ...blocks,
  ...items
    .filter((o) => o.id !== f.id && o.type !== "rug" && f.type !== "rug")
    .map(rect),
];
export function warning(f, items) {
  const box = rect(f),
    [x, y, w, d] = box;
  if (
    x < limits.left ||
    x + w > limits.right ||
    y < limits.top ||
    y + d > limits.bottom ||
    (!globalThis.L_HOME_LDK && y + d > 370.5 && x < 494) ||
    (!globalThis.L_HOME_LDK && x + w > 778 && y < 97)
  )
    return "超出户型范围";
  if (obstacles(f, items).some((b) => overlap(box, b)))
    return "与墙体或家具重叠";
  if (globalThis.L_HOME_MEASURED && f.h > clearance && overlap(box, soffit))
    return "超过右侧净高 200 cm";
  if (f.type !== "rug" && doors.some((b) => overlap(box, b)))
    return "请预留开门空间";
  return "";
}
export function freeSpace(f, items) {
  const [x, y, w, d] = rect(f);
  const gaps = [Infinity, Infinity, Infinity, Infinity];
  const nearby = obstacles(f, items);
  if (globalThis.L_HOME_MEASURED) nearby.push([0, hingeY - 2, doorEnd, 4]);
  for (const [a, b, c, e] of nearby) {
    if (y < b + e && b < y + d) {
      if (a + c <= x) gaps[0] = Math.min(gaps[0], x - a - c);
      if (a >= x + w) gaps[1] = Math.min(gaps[1], a - x - w);
    }
    if (x < a + c && a < x + w) {
      if (b + e <= y) gaps[2] = Math.min(gaps[2], y - b - e);
      if (b >= y + d) gaps[3] = Math.min(gaps[3], b - y - d);
    }
  }
  return gaps;
}
export function place(f, items) {
  // On click, prefer the short wall by the curtain. Dragging still uses the drop point.
  if (
    !globalThis.L_HOME_LDK &&
    f.type === "vanity" &&
    !items.some((o) => o.type === "vanity")
  ) {
    const vanity = {
      ...f,
      x: globalThis.L_HOME_MEASURED ? corner + 24 : 348,
      y: 333 - f.d,
      r: 180,
    };
    if (!warning(vanity, items)) return vanity;
  }
  if (f.type === "stool") {
    const table = items.find((o) => o.type === "vanity");
    if (table) {
      const [x, y, w, d] = rect(table);
      const angle = (table.r * Math.PI) / 180,
        dist = (table.d + f.d) / 2 + 11;
      const [, , width, depth] = rect({ ...f, r: table.r });
      const seat = {
        ...f,
        r: table.r,
        x: Math.round(x + w / 2 - width / 2 - dist * Math.sin(angle)),
        y: Math.round(y + d / 2 - depth / 2 + dist * Math.cos(angle)),
      };
      if (!warning(seat, items)) return seat;
    }
  }
  const [, , w, d] = rect(f);
  for (const step of [10, 2]) {
    for (let y = 7; y + d <= placement.bottom; y += step)
      for (let x = 7; x + w <= placement.right; x += step) {
        const p = { ...f, x, y };
        if (!warning(p, items)) return p;
      }
  }
  return {
    ...f,
    x: Math.max(7, Math.round((placement.right + 7 - w) / 2)),
    y: Math.max(7, Math.round((placement.bottom - d) / 2)),
  };
}
export function move(f, x, y, items, snap) {
  const [, , w, d] = rect(f);
  let nx = Math.round(Math.max(limits.left, Math.min(x, limits.right - w))),
    ny = Math.round(Math.max(limits.top, Math.min(y, limits.bottom - d)));
  if (snap) {
    const [l, r, t, b] = freeSpace({ ...f, x: nx, y: ny }, items);
    if (Math.min(l, r) <= 5) nx += l < r ? -l : r;
    if (Math.min(t, b) <= 5) ny += t < b ? -t : b;
  }
  return { ...f, x: nx, y: ny };
}

// Sweep a 70 cm square from the hall into the balcony. The bedroom door is
// fully open, the closet is closed, and rugs are walkable. Rasterize expanded
// obstacles first so dragging a chair only needs a small grid search.
export function balconyRoute(items) {
  const radius = 35;
  const { leftEdge, cols, rows, startX, startY, extra, arrived } =
    globalThis.L_HOME_LDK
      ? walk
      : {
          leftEdge: -40,
          cols: 771,
          rows: 386,
          startX: -35,
          startY: 255,
          extra: [
            globalThis.L_HOME_MEASURED
              ? [0, hingeY - 2, doorEnd, 4]
              : [0, 301, 85, 4],
          ],
          arrived: (x, y) => x >= 710 && y >= 165 && y <= 295,
        };
  const point = (i) => [(i % cols) + leftEdge, Math.floor(i / cols)];
  // Each cell is 1 cm. Negative values mean unvisited (-1) or blocked (-2).
  const prev = new Int32Array(cols * rows).fill(-1);
  const obstacles = [...blocks, ...extra, ...items.flatMap(walkingObstacles)];
  for (const [x, y, w, d] of obstacles) {
    const left = Math.max(0, Math.floor(x - leftEdge - radius) + 1);
    const right = Math.min(cols, Math.ceil(x + w - leftEdge + radius));
    if (left >= right) continue;
    const top = Math.max(0, Math.floor(y - radius) + 1);
    const bottom = Math.min(rows, Math.ceil(y + d + radius));
    for (let j = top; j < bottom; j++)
      prev.fill(-2, j * cols + left, j * cols + right);
  }
  const start = startY * cols + (startX - leftEdge);
  if (prev[start] !== -1) return [];
  prev[start] = start;
  const queue = [start];
  const steps = [1, -cols, cols, -1];
  for (const current of queue) {
    const x = (current % cols) + leftEdge,
      y = Math.floor(current / cols);
    if (arrived(x, y)) {
      const path = [point(current)];
      let lastDirection = 0;
      for (let i = current; i !== start; i = prev[i]) {
        const direction = i - prev[i];
        if (lastDirection && direction !== lastDirection) path.push(point(i));
        lastDirection = direction;
      }
      return [...path, point(start)].reverse();
    }
    for (const step of steps) {
      const next = current + step;
      if (prev[next] !== -1 || Math.abs((next % cols) - (current % cols)) > 1)
        continue;
      prev[next] = current;
      queue.push(next);
    }
  }
  return [];
}
