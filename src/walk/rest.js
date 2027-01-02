import { bedPlan, bedViews, obstacles, canStand } from "./plan.js";
import { geometry } from "../render.js";
import { column } from "../measured.js";
import { revolve } from "./tableware.js";
import { room } from "./room.js";

export function restPlan({
  match = false,
  open = false,
  plain = false,
  desk = false,
  footGap = false,
  headOnly = false,
  compactDesks = true,
  position = "left",
} = {}) {
  const items = bedPlan([desk || footGap || headOnly, false, open], {
    compactDesks,
  });
  const bed = items.find((f) => f.type === "bed"),
    divider = items.find((f) => f.name === "大帘");
  bed.w = 120;
  const rightTable = position === "right";
  bed.x = column - bed.w - (rightTable ? 38 : 0);
  // Nest the folds inside the window return, just clear of the jamb at x=663.
  const curtain = items.find((f) => f.name === "阳台侧床帘");
  Object.assign(curtain, { x: column + 50, d: 6 });
  if (match) curtain.color = divider.color;
  if (footGap || headOnly) {
    divider.gather = "start";
    divider.drawnLength = headOnly ? 65 : bed.y + bed.d - divider.y;
  }
  if (plain) bed.color = "#e4e1d8";
  const eye = { ...bedViews[8], x: bed.x + bed.w / 2 };
  const lamp = {
    left: { x: (divider.x + divider.d + bed.x) / 2, y: 45 },
    right: { x: (bed.x + bed.w + column) / 2, y: 45 },
    wall: { x: column - 9, y: 38 },
    corner: { x: (column + curtain.x) / 2, y: curtain.y + 20 },
    foot: { x: column + 19, y: bed.y + bed.d - 20 },
  }[position];
  return {
    items,
    eye,
    pillows: { window: bed.x + bed.w * 0.743, desk: bed.x + bed.w * 0.257 },
    position,
    deskGap: bed.x - divider.x - divider.d,
    gap: curtain.x - bed.x - bed.w,
    lamp,
  };
}
export const walkStart = {
  x: 365,
  y: 269,
  z: 155,
  yaw: -1.08,
  pitch: -0.33,
  wide: false,
  seated: false,
};

export function restObstacles({ items, lamp, position }) {
  const walls = obstacles(items);
  if (position !== "wall") walls.push([lamp.x - 14, lamp.y - 14, 28, 28]);
  return walls;
}

// The viewer may be on the bed or on a track that has just been closed.
export function standClear(eye, walls) {
  if (canStand(eye.x, eye.y, walls)) return;
  for (let r = 2; r <= 90; r += 2) {
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const x = eye.x + r * Math.cos(a),
        y = eye.y + r * Math.sin(a);
      if (canStand(x, y, walls)) {
        Object.assign(eye, { x, y });
        return;
      }
    }
  }
  Object.assign(eye, walkStart);
}

export function restRoom({ items, lamp, position }, image) {
  const faces = room(items, image);
  if (position === "wall") wallLamp(faces, lamp.x, lamp.y);
  else addLight(faces, lamp.x, lamp.y, 28);
  return faces;
}
function wallLamp(faces, x, y) {
  const g = geometry();
  const brass = [147, 107, 62];
  g.box(column - 1.5, y, 98, 3, 11, 19, "#88593e", 1.45);
  g.box(x + 2.5, y, 103, 9, 2.2, 2.2, "#ba9059", 1);
  revolve(
    g,
    x,
    y,
    103,
    [
      [0, 0, 0.7],
      [3.5, 0, 0.8],
      [3.5, 3, 0.8],
      [0, 3, 1],
    ],
    brass,
  );
  revolve(
    g,
    x,
    y,
    106,
    [
      [0, 0, 1],
      [6.8, 0, 1],
      [7.1, 0.3, 1],
      [5.5, 12, 1],
      [5.4, 12.2, 1],
      [0, 12.2, 1],
    ],
    [255, 210, 145, "globe"],
  );
  for (const [r, h] of [
    [7.13, 106.1],
    [5.53, 117.9],
  ])
    revolve(
      g,
      x,
      y,
      h,
      [
        [r, 0, 0.8],
        [r, 0.35, 1],
      ],
      brass,
    );
  faces.push(...g.faces);
  faces.lamp = [x, y, 112];
}
function addLight(faces, x, y, d) {
  const g = geometry();
  g.origin(x, y, 0);
  const r = d / 2,
    metal = [82, 59, 43],
    wood = [185, 132, 83, "oak"];
  const ring = (profile, color) => revolve(g, 0, 0, 0, profile, color, 64);
  ring(
    [
      [0, 0, 0.55],
      [r - 1, 0, 0.64],
      [r - 1, 1.5, 0.89],
      [r - 1.5, 2, 1],
      [2.3, 2, 0.85],
      [1.6, 4, 0.91],
      [1.6, 51, 0.96],
      [5, 52, 0.66],
    ],
    metal,
  );
  ring(
    [
      [0, 52, 0.45],
      [r - 0.6, 52, 0.67],
      [r, 52.5, 0.9],
      [r, 54.5, 0.9],
      [r - 0.6, 55, 1],
      [0, 55, 1],
    ],
    wood,
  );
  ring(
    [
      [0, 55, 0.5],
      [5.8, 55, 0.69],
      [5.8, 56.5, 0.9],
      [5.4, 57, 1],
      [3.2, 57, 1],
      [3.2, 59, 1],
      [0, 59, 0.93],
    ],
    metal,
  );
  const shade = [];
  for (let k = 0; k <= 48; k++) {
    let a = (k * Math.PI) / 48;
    shade.push([Math.sin(a) * 10, 70 - 12 * Math.cos(a), 1]);
  }
  ring(shade, [255, 210, 145, "globe"]);
  for (let k = 1; k < 22; k++) {
    const z = 59 + k,
      rad = 10 * Math.sqrt(1 - ((z - 70) / 12) ** 2) + 0.025;
    ring(
      [
        [rad, z - 0.047, 1],
        [rad, z + 0.047, 1],
      ],
      [232, 181, 120, "globe"],
    );
  }
  for (let i = 0; i < g.faces.length; i++) faces.push(g.faces[i]);
  faces.lamp = [x, y, 70];
}
