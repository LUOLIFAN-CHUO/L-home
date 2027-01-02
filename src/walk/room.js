import { column, kitchenEnd } from "../measured.js";
import { dinner, diningChairs, meal } from "./dinner.js";
import { shelfBar } from "./shelfBar.js";
import { revolve } from "./tableware.js";
import { geometry } from "../render.js";
import { scene } from "../models.js";
import { door, hallDoors } from "./plan.js";

const walnut = "#895434",
  brass = "#d39c52",
  iron = "#353d39",
  milk = "#fff3d8";

// At seated distance the inner rim and coffee surface are both visible.
function cup(g, x, z, glaze) {
  const rgb = glaze
    .slice(1)
    .match(/../g)
    .map((hex) => parseInt(hex, 16));
  revolve(
    g,
    x,
    3,
    z,
    [
      [0, 0, 0.6],
      [5, 0.1, 0.6],
      [8, 1, 0.84],
      [8, 1.3, 1],
      [7.7, 1.35, 1],
      [5, 0.65, 0.78],
      [0, 0.6, 0.7],
    ],
    [237, 219, 180],
  );
  revolve(
    g,
    x,
    3,
    z,
    [
      [3, 0.6, 0.38],
      [3.9, 1.3, 0.62],
      [4.2, 2.4, 0.78],
      [4.6, 8.55, 0.92],
      [4.5, 8.8, 1.2],
      [4.1, 8.8, 1.15],
      [4, 8.6, 0.72],
      [4, 7.8, 0.48],
    ],
    rgb,
  );
  revolve(
    g,
    x,
    3,
    z,
    [
      [4, 7.8, 1],
      [3.8, 7.8, 0.75],
      [0, 7.8, 0.85],
    ],
    [100, 54, 31],
  );
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) / 16 - 0.5) * Math.PI;
    g.box(
      x + 4.1 + 2.6 * Math.cos(t),
      3,
      z + 4.3 + 2.6 * Math.sin(t),
      1.4,
      1,
      1,
      glaze,
      0.45,
      0,
      t + Math.PI / 2,
    );
  }
}
function bar(g, table, chairs) {
  const { x, y, w, d, h, color } = table;
  const box = g.box;
  const wood = (x, y, z, w, d, h, c, r = 0, angle = 0, tilt = 0) =>
    box(x, y, z, w, d, h, c, r, angle, tilt, "oak");
  g.origin(x + d / 2, y + w / 2, 90);
  wood(0, 0, h - 4, w, d, 4, color, 1.6);
  wood(0, 0, h - 6, w - 4, d - 4, 2, walnut, 0.8);
  for (const i of [-1, 1]) {
    const end = i * (w / 2 - 5);
    for (const j of [-1, 1]) {
      box(end, j * 14, 0, 3, 3, h - 6, iron, 0.5);
      box(end, j * 14, 0, 3.2, 3.2, 4, brass, 0.4);
    }
    box(end, 0, 2, 3, 30, 3, iron, 0.4);
    wood(end, 0, h - 12, 3.5, 32, 6, walnut, 0.5);
    // Two matching stoneware cups and saucers.
    const a = i * 30;
    cup(g, a, h, i < 0 ? "#367069" : "#fdf3df");
    pendant(box, a);
  }
  box(0, -14, 22, w - 11, 2, 2, brass, 1);
  wood(0, -14, h - 14, w - 14, 3, 9, walnut);
  vase(g, h);
  barChairs(g, chairs, wood);
}
function pendant(box, a) {
  // Brass neck and opal glass pendant.
  box(a, 0, 236, 10, 10, 4, iron, 2);
  box(a, 0, 178, 0.8, 0.8, 58, iron);
  box(a, 0, 174, 5, 5, 8, brass, 1);
  box(a, 0, 157, 22, 22, 20, "#ffefc6", 11, 0, 0, "light");
  box(a, 0, 169, 23, 23, 2, "#ba8240", 1);
}
function vase(g, h) {
  const box = g.box;
  // A small vase with leafy stems.
  box(0, -7, h, 11, 11, 14, "#ece1c6", 5);
  box(0, -7, h + 10, 5, 5, 9, "#ece1c6", 2);
  for (let j = 0; j < 3; j++) {
    const angle = j * 120;
    const a = (angle * Math.PI) / 180;
    box(
      4 * Math.cos(a),
      -7 + 4 * Math.sin(a),
      h + 16,
      0.5,
      0.5,
      23,
      "#567344",
      0,
      angle,
      -0.37,
    );
    for (let n = 0; n < 5; n++) {
      const t = angle + n * 145,
        l = 3 + n;
      box(
        l * Math.cos(a) + 4 * Math.cos((t * Math.PI) / 180),
        -7 + l * Math.sin(a) + 4 * Math.sin((t * Math.PI) / 180),
        h + 19 + n * 4,
        11,
        5,
        1,
        ["#58794b", "#739664", "#45684d"][n % 3],
        4,
        t,
        0.48,
      );
    }
  }
}

function longTable(g, table, chairs) {
  const { x, y, w, d, h, color, served } = table;
  const box = g.box;
  const cx = x + d / 2,
    cy = y + w / 2;
  g.origin(cx, cy, 90);
  box(0, 0, h - 3.5, w, d, 3.5, color, 1.6, 0, 0, "oak");
  box(0, 0, h - 9, w - 9, d - 9, 5.5, "#ae7142", 0.7, 0, 0, "oak");
  for (const i of [-1, 1]) {
    for (const j of [-1, 1])
      box(
        i * (w / 2 - 5),
        j * (d / 2 - 5),
        0,
        4,
        4,
        h - 3.5,
        "#ae7142",
        0.8,
        0,
        0,
        "oak",
      );
    const a = i * 30;
    pendant(box, a);
    if (served) {
      box(a, 1, h, 56, 44, 0.18, "#f0dfbf", 0.1, 0, 0, "cloth");
      for (const border of [-25, 25])
        box(a + border, 1, h + 0.18, 0.42, 44, 0.03, "#65887a");
    } else {
      cup(g, a, h, i < 0 ? "#367069" : "#fdf3df");
    }
  }
  if (served) meal(g, { ...table, h: h + 0.18 });
  else {
    g.origin(cx + 7, cy, 90);
    vase(g, h);
  }
  diningChairs(g, chairs, color);
}

function barChairs(g, chairs, wood) {
  const box = g.box;
  for (const seat of chairs) {
    g.origin(seat.x + seat.d / 2, seat.y + seat.w / 2, seat.r);
    const z = seat.h;
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        wood(
          i * 12.6,
          j * 12.6,
          0,
          3.6,
          3.6,
          z - 6,
          walnut,
          1.4,
          (Math.atan2(j, i) * 180) / Math.PI,
          0.105,
        );
        box(i * 14.8, j * 14.8, 0, 3.8, 3.8, 3, brass, 1.1);
      }
      wood(i * 13.5, 0, 19, 2.6, 28, 2.6, walnut, 1);
      box(0, i * 13.5, 22, 28, 2.6, 2.6, i > 0 ? brass : walnut, 1.1);
      wood(i * 13, -13.8, z - 8, 2.8, 3, 24, walnut, 1);
    }
    wood(0, 0, z - 9, 35, 34, 4.5, "#ad7444", 4);
    box(0, 0, z - 5, 36, 34, 5, seat.color, 5, 0, 0, "cloth");
    wood(0, -15, z + 9, 35, 4, 10, "#b87d4e", 2);
    box(0, -12.8, z + 10, 31, 3, 8, seat.color, 1.5, 0, 0, "cloth");
  }
}

function interior(g) {
  const b = g.box;
  const slab = (x, y, z, w, d, h, c, r = 0, mat = null) =>
    b(x + w / 2, y + d / 2, z, w, d, h, c, r, 0, 0, mat);
  const trim = "#976b46";
  slab(-415, 0, 240, 1085, 412, 4, "#fffbf0");
  slab(663, 127, 213, 14, 204, 27, "#eeeae1");
  slab(0, 218, 205, 7, 85, 35, "#eeeae1");
  // Open door, jambs and hall.
  const [x, y, w, d] = door;
  slab(x, y, 0, w, d, 205, "#865638", 0, "oak");
  for (const X of [7, 45]) {
    slab(X, y - 0.6, 103, 32, 1, 94, "#b5ced0");
    slab(X, y - 0.6, 10, 32, 1, 80, "#a97148", 0, "oak");
  }
  slab(73, 294, 94, 5, 8, 5, brass, 1);
  slab(62, 293, 95, 16, 2, 2, brass, 1);
  for (const Y of [214, 301]) slab(-3, Y, 0, 13, 5, 206, trim, 0, "oak");
  slab(-3, 214, 204, 13, 92, 5, trim, 0, "oak");
  slab(-1, 218, 0, 10, 83, 0.8, trim);
  for (const [x, y, w, d] of hallDoors) {
    slab(x, y, 0, w, d, 206, "#c79b70", 0, "oak");
    slab(x, y, 206, w, d, 34, "#f2ecdf");
  }
  for (const [x, y, w, d] of [
    [7, 68, 1.5, 146],
    [7, 369, 336, 1.5],
    [343, 342, 144, 1.5],
    [221, 7, 393, 1.5],
    [614, 113, 49, 1.5],
    [-267, 299, 267, 2],
  ])
    slab(x, y, 0, w, d, 7, trim);
  // Cabinet doors, under-cabinet lighting and backsplash.
  for (let i = 0; i < 5; i++) {
    slab(8 + i * 42.6, 7, 154, 42, 33, 85, "#e7c79e", 0, "oak");
    slab(25 + i * 42.6, 40, 159, 10, 1, 1.4, brass);
  }
  slab(8, 10, 152, 212, 26, 2, "#ffe6ae", 0, "light");
  for (let i = 0; i < 7; i++) slab(8, 7, 92 + 9 * i, 212, 0.6, 0.45, "#c8c1af");
  for (let i = 0; i < 12; i++)
    slab(8 + 18 * i, 7, 92, 0.45, 0.6, 62, "#c8c1af");
  slab(8, 178, 106, 1.4, 8, 12, "#fffbef");
  slab(9.4, 179, 110, 0.6, 6, 6, "#e4e0d3");
  for (const X of [120, 380, 564]) {
    b(X, 182, 237, 30, 30, 3, "#d5c4a5", 3);
    b(X, 182, 235, 28, 28, 2, milk, 2, 0, 0, "light");
  }
  // Framed landscape over the sofa.
  b(167, 368, 111, 96, 4, 62, walnut);
  b(167, 365.8, 113, 92, 0.5, 58, "#fff9e9");
  b(167, 365.35, 118, 82, 0.5, 48, "#f5d9ae");
  const point = (x, z) => [x, 365, z, 1];
  for (let i = 0; i < 48; i++) {
    const sun = (j) =>
      point(
        183 + 10 * Math.cos((j * Math.PI) / 24),
        152 + 10 * Math.sin((j * Math.PI) / 24),
      );
    g.faces.push([point(183, 152), sun(i), sun(i + 1), [217, 95, 55]]);
    const hill = (j, n) => [
      126 + (j * 82) / 48,
      364.9 - n * 0.1,
      146 - n * 8 + 4 * Math.cos(j * 0.13 + n * 2) + 2 * Math.sin(j * 0.31 + n),
      1,
    ];
    [
      [188, 135, 101],
      [97, 136, 126],
      [47, 89, 88],
    ].forEach((color, n) => {
      const p = hill(i, n),
        q = hill(i + 1, n),
        a = [p[0], p[1], 118, 1],
        c = [q[0], q[1], 118, 1];
      g.faces.push([p, a, q, color], [q, a, c, color]);
    });
  }
}

// The print hangs from the low soffit between the second desk and the bed.
function pictureBlind(g, blind, image) {
  const { x, y, w, h, d, open } = blind;
  const center = x + d / 2,
    mid = y + w / 2;
  g.box(
    (kitchenEnd + column) / 2,
    mid,
    h,
    column - kitchenEnd,
    w,
    240 - h,
    "#eeeae1",
  );
  // Extend the original walk-through pier to the measured window face.
  g.box((column + 614) / 2, 60.5, 0, 614 - column, 107, 240, "#eeeae1");
  if (open) {
    g.box(center, mid, h - 4, 5, w, 4, "#d6c7b0", 1);
    g.box(center, mid, h - 7, 2.2, w, 3, "#b4895e", 0.6, 0, 0, "oak");
    return;
  }
  g.box(center, mid, 0, 0.4, w, h, "#f7f3e9", 0, 0, 0, "linen");
  if (!image) return;
  // Anchor the artwork at the floor. The 3:10 print fills the entire panel.
  const height = (w * image.height) / image.width;
  const paper = [255, 255, 255, "print"];
  // Only the desk face carries ink. The opaque fabric faces the pillows.
  const point = (along, z) => [center - 0.25, along, z, 0.98];
  const a = point(y, h),
    b = point(y + w, h),
    c = point(y + w, 0),
    e = point(y, 0);
  g.faces.push([a, b, c, paper], [a, c, e, paper]);
  return { image, center, left: y, top: height, width: w, height };
}

export function room(items, image) {
  const table = items.find((f) =>
    ["squareTable", "bar", "longTable"].includes(f.type),
  );
  const chairs = items.filter(
    (f) => f.type === "diningChair" || f.type === "barChair",
  );
  const blind = items.find((f) => f.roller);
  const faces = scene(
    items.filter((f) => f !== table && !chairs.includes(f) && f !== blind),
    true,
    null,
    false,
    blind && "#50799d",
  );
  const g = geometry();
  interior(g);
  const print = blind && pictureBlind(g, blind, image);
  if (table.type === "squareTable") dinner(g, table, chairs);
  else if (table.type === "longTable") longTable(g, table, chairs);
  else if (table.shelf) {
    shelfBar(g, table, chairs);
    g.origin(table.x + table.d / 2, table.y + table.w / 2, 90);
    for (const x of [-30, 30]) pendant(g.box, x);
  } else bar(g, table, chairs);
  const result = faces.concat(g.faces);
  result.print = print;
  result.lamp =
    table.type === "squareTable"
      ? [table.x + table.w / 2, table.y + table.d / 2, 145]
      : [table.x + table.d / 2, table.y + table.w / 2, 150];
  return result;
}
