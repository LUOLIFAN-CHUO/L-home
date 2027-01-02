import { revolve } from "./tableware.js";

const iron = "#292525",
  steel = "#c1bdb7";

// The local Z axis of a tilted cylinder points along the tube.
function tube(g, [x, y, z], [X, Y, Z], radius, color = iron) {
  const dx = X - x,
    dy = Y - y,
    dz = Z - z;
  // Overlap the rounded caps at bends.
  const length = Math.hypot(dx, dy, dz) + 2 * radius;
  g.box(
    (X + x) / 2,
    (Y + y) / 2,
    (Z + z - length) / 2,
    2 * radius,
    2 * radius,
    length,
    color,
    radius,
    (Math.atan2(dy, dx) * 180) / Math.PI,
    -Math.atan2(Math.hypot(dx, dy), dz),
  );
}

function mug(g, x, z, side) {
  const start = g.faces.length;
  revolve(
    g,
    x,
    0,
    z,
    [
      [3, 0, 0.58],
      [3.2, 0.3, 0.9],
      [4.1, 10.4, 1],
      [4, 10.75, 1.38],
      [3.7, 10.75, 1.25],
      [3.6, 10.4, 0.62],
      [3.45, 9, 0.5],
    ],
    [194, 189, 185],
    64,
  );
  // Streaks reflected along the polished steel.
  const center = g.point(x, 0, z);
  const vertices = new Set();
  for (let i = start; i < g.faces.length; i++) {
    for (const p of g.faces[i].slice(0, 3)) vertices.add(p);
  }
  for (const p of vertices) {
    const angle = Math.atan2(p[1] - center[1], center[0] - p[0]);
    p[3] *=
      0.72 +
      0.16 * Math.sin(5 * angle) +
      0.77 * Math.cos(3 * angle + 0.45) ** 12;
  }
  revolve(
    g,
    x,
    0,
    z,
    [
      [3.5, 9, 0.63],
      [0, 9, 1],
    ],
    [69, 42, 31],
  );
  let prev;
  for (let j = 0; j <= 14; j++) {
    const t = (j * Math.PI) / 14;
    const p = [
      x + side * (3.6 + 3.2 * Math.sin(t) - 0.35 * (1 - Math.cos(t))),
      0,
      z + 5.4 + 3.1 * Math.cos(t),
    ];
    if (prev) tube(g, prev, p, 0.35, steel);
    prev = p;
  }
}

// Sweep a padded cross-section from the waterfall edge up to the low back.
// Each station gives depth, height, half-width, thickness radius and side rise.
function shell(g, seat) {
  const fabric = [
    ...seat.color
      .slice(1)
      .match(/../g)
      .map((hex) => parseInt(hex, 16)),
    "cloth",
  ];
  const stations = [
    [22, -2, 21, 0, 0.2],
    [21.6, -1.8, 21.2, 1.2, 0.4],
    [20, -1.5, 21.6, 2, 0.7],
    [16, -1.5, 21.9, 2.35, 1.4],
    [9, -1.9, 22, 2.5, 2.1],
    [1, -2.4, 22, 2.5, 2.6],
    [-7, -2.6, 22, 2.5, 3],
    [-11, -2, 22, 2.45, 3.2],
    [-14, -0.6, 22, 2.4, 3.4],
    [-16, 1.8, 21.9, 2.25, 3.6],
    [-17, 5, 21.7, 2.1, 3.8],
    [-18, 10, 21.4, 2, 4],
    [-19.2, 16, 21.2, 1.95, 4.2],
    [-20.3, 22, 20.8, 1.9, 4.2],
    [-20.6, 24.6, 20.4, 1.7, 4.2],
    [-20.8, 25.8, 20.1, 1.2, 4.2],
    [-21, 26.3, 20, 0, 4.2],
  ];
  // Narrow stitched binding along the exposed edges and the seat crease.
  function seam(a, b, dx, dy, dz) {
    const p = [a[0] + dx, a[1] + dy, a[2] + dz, 1];
    const q = [b[0] + dx, b[1] + dy, b[2] + dz, 1];
    const thread = [206, 171, 132];
    g.faces.push([a, b, p, thread], [b, p, q, thread]);
  }
  const segments = 56;
  let prev;
  stations.forEach(([y, z, w, r, rise], i) => {
    const before = stations[Math.max(0, i - 1)],
      after = stations[Math.min(stations.length - 1, i + 1)];
    const angle = Math.atan2(after[1] - before[1], before[0] - after[0]);
    const ny = Math.sin(angle),
      nz = Math.cos(angle);
    const row = [];
    for (let j = 0; j < segments; j++) {
      const t = (2 * Math.PI * j) / segments;
      const u = Math.sin(t),
        v = Math.cos(t);
      const pad = Math.sign(v) * Math.abs(v) ** 0.43;
      const bend = rise * u * u + r * pad;
      const front = Math.max(0, y / 22) ** 4;
      const top = Math.max(0, z / 26.3) ** 5;
      const p = g.point(
        w * u,
        y + ny * bend - 5 * front * u ** 6,
        seat.h + z + nz * bend - 3.8 * top * u ** 8,
      );
      p[3] =
        0.86 + 0.16 * nz * pad - 0.08 * ny * pad - 0.12 * u ** 8 + 0.08 * u;
      if (i === 0 || i === stations.length - 1) p[3] = 0.77;
      row.push(p);
    }
    if (prev)
      for (let j = 0; j < segments; j++) {
        const k = (j + 1) % segments;
        g.faces.push(
          [prev[j], prev[k], row[j], fabric],
          [prev[k], row[k], row[j], fabric],
        );
      }
    if (prev)
      for (const j of [segments / 4, (3 * segments) / 4])
        seam(
          prev[j],
          row[j],
          0,
          Math.sign(row[j][1] - (seat.y + seat.w / 2)) * 0.16,
          0,
        );
    if (i === 0 || i === 9)
      for (let j = -segments / 4; j < segments / 4; j++) {
        const k = (j + segments) % segments;
        seam(row[k], row[(k + 1) % segments], 0.13, 0, 0.1);
      }
    prev = row;
  });
}

function stool(g, seat) {
  const h = seat.h;
  g.origin(seat.x + seat.d / 2, seat.y + seat.w / 2, seat.r);
  // Flared base, telescoping column, collar and seat mount.
  revolve(
    g,
    0,
    0,
    0,
    [
      [19.6, 0, 0.52],
      [19.9, 0.35, 0.9],
      [19.9, 0.65, 1.3],
      [19.6, 0.9, 0.9],
      [13, 1.8, 1.16],
      [8, 2.9, 1.12],
      [4.5, 4.5, 0.92],
      [3.2, 5.5, 0.65],
      [3, 5.8, 1.3],
      [2.55, 6, 0.84],
      [2.55, 23, 0.78],
      [3, 23.2, 1.16],
      [3, 24, 0.72],
      [2.95, 24.3, 1.12],
      [2.95, h - 7, 0.89],
      [6, h - 6, 0.66],
      [8, h - 5, 0.8],
      [8, h - 4, 0.55],
    ],
    [34, 34, 37],
    56,
  );
  let prev = [-1.8, 0, 25];
  for (let i = 0; i <= 22; i++) {
    const t = Math.PI * 1.21 * (i / 22 - 0.5);
    const p = [14 * Math.sin(t), 9 + 10 * Math.cos(t), 25];
    tube(g, prev, p, 0.77, "#202024");
    prev = p;
  }
  tube(g, prev, [1.8, 0, 25], 0.77, "#202024");
  tube(g, [2, 0, h - 6], [10, 0, h - 9.5], 0.4);
  tube(g, [10, 0, h - 9.5], [15, 0, h - 13], 0.79);
  shell(g, seat);
}

export function shelfBar(g, table, chairs) {
  const { x, y, w, d, h, color } = table;
  g.origin(x + d / 2, y + w / 2, 90);
  g.box(0, 0, h - 2.4, w, d, 2.4, color, 0.55, 0, 0, "walnut");
  g.box(0, -7, h - 17, w - 6, 21, 1.9, "#714332", 0.35, 0, 0, "walnut");
  g.box(0, -3, h - 18.5, w - 10, 2, 1.5, iron);
  const end = w / 2 - 6;
  for (const side of [-1, 1]) {
    const a = side * end;
    for (const sign of [-1, 1]) {
      tube(g, [a, sign * 17, 1.4], [a, sign * 12, h - 16], 1.4);
      tube(g, [a, sign * 12, h - 16], [a, sign * 12, h - 3.4], 1.4);
      g.box(a, sign * 17, 0, 3.2, 3.2, 1.5, iron, 1.5);
    }
    tube(g, [a, -16, 17], [a, 16, 17], 1.05);
    mug(g, side * 27, h, side);
  }
  tube(g, [-end, -16, 17], [end, -16, 17], 1.1);
  for (const seat of chairs) stool(g, seat);
}
