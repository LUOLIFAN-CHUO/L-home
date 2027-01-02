import {
  doorEnd,
  hingeY,
  jambY,
  corner,
  clearance,
  soffit,
  wideWall,
  kitchenEnd,
} from "./measured.js";
import { ldkRoom } from "./ldkRoom.js";
import { addProjection } from "./projection.js";
import { geometry, draw } from "./render.js";
import { rect, solid, fixed, curtainPanels } from "./layout.js";
const white = "#faf7ef",
  oak = "#c39769",
  dark = "#363d3d",
  metal = "#919894";
export function tint(hex, delta) {
  return (
    "#" +
    hex
      .slice(1)
      .match(/../g)
      .map((h) =>
        Math.min(255, Math.max(0, parseInt(h, 16) + delta))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
// Cross-sections along the drop give each pleat a slight twist and a
// scalloped hem. Both panels slide towards the ends of the overhead rail.
function curtain(g, f) {
  const { w, d, h, color } = f;
  const [x, y, W, D] = rect(f),
    a = (f.r * Math.PI) / 180;
  const cos = Math.cos(a),
    sin = Math.sin(a);
  const rgb = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16));
  const folds = Math.max(3, Math.round(w / (f.gather ? 14 : 25)));
  const steps = folds * 10;
  const top = h - Math.min(4, h * 0.04);
  if (f.gather) rgb.push("drape");
  g.box(0, 0, top, w, Math.min(3, d), h - top, "#dbd7cf", 0.6);
  for (const [start, length] of curtainPanels(f)) {
    let prev;
    for (const t of [0, 0.025, 0.21, 0.46, 0.72, 0.96, 1]) {
      const row = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const across = start + u * length - w / 2;
        const phase = 2 * Math.PI * folds * u + 0.44 * t * Math.sin(u * 10);
        const wave = f.gather && (i === 0 || i === steps) ? 0 : Math.sin(phase);
        const depth = wave * d * (0.34 + 0.13 * t);
        const z =
          top * (1 - t) +
          Math.min(2, h * 0.05) * t * (1 + 0.32 * Math.cos(phase));
        const light =
          0.86 +
          0.15 * Math.cos(phase) +
          0.075 * wave -
          0.065 * t -
          (t === 1 ? 0.09 : 0);
        row.push([
          x + W / 2 + across * cos - depth * sin,
          y + D / 2 + across * sin + depth * cos,
          z,
          light,
        ]);
        if (i && prev)
          g.faces.push(
            [prev[i - 1], prev[i], row[i], rgb],
            [prev[i - 1], row[i], row[i - 1], rgb],
          );
      }
      prev = row;
    }
  }
}

// Rounded, filled cushions with a pinched seam around the perimeter.
// roll tips the cushion upright, yaw turns it within the furniture footprint.
function upholstery(g, f) {
  const [x, y, w, d] = rect(f),
    angle = (f.r * Math.PI) / 180;
  return (
    cx,
    cy,
    cz,
    width,
    depth,
    height,
    color,
    roll = 0,
    yaw = 0,
    quilting = 0,
  ) => {
    const pivotX =
      x +
      w / 2 +
      Math.cos(angle) * (cx - 0.5) * f.w -
      Math.sin(angle) * (cy - 0.5) * f.d;
    const pivotY =
      y +
      d / 2 +
      Math.sin(angle) * (cx - 0.5) * f.w +
      Math.cos(angle) * (cy - 0.5) * f.d;
    const cr = Math.cos(roll),
      sr = Math.sin(roll);
    const ca = Math.cos(angle + yaw),
      sa = Math.sin(angle + yaw);
    const rgb = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16));
    rgb.push("cloth");
    const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    let prev;
    const segments = 24;
    for (const latitude of [-90, -51, -22, -4, 0, 4, 22, 42, 65, 90]) {
      const a = (latitude * Math.PI) / 180;
      const radius = latitude === 0 ? 0.978 : Math.pow(Math.cos(a), 0.39);
      const ring = [];
      for (let i = 0; i < segments; i++) {
        const b = (i * 2 * Math.PI) / segments;
        const u = pow(Math.cos(b), 0.34) * radius,
          v = pow(Math.sin(b), 0.34) * radius;
        const tuft =
          quilting * Math.cos(u * 3 * Math.PI) * Math.cos(v * 2 * Math.PI);
        const t = pow(Math.sin(a), 0.68) * (1 + tuft);
        const X = u * width * f.w * 0.5,
          Y = v * depth * f.d * 0.5,
          Z = t * height * f.h * 0.5;
        const across = cr * Y - sr * Z;
        const light =
          0.81 +
          0.17 * cr * Math.sin(a) +
          0.12 * sr * Math.sin(a) -
          0.12 * Math.cos(b) * Math.cos(a) +
          tuft * 0.42 -
          (latitude === 0 ? 0.085 : 0);
        ring.push([
          pivotX + ca * X - sa * across,
          pivotY + sa * X + ca * across,
          cz * f.h + sr * Y + cr * Z,
          light,
          X,
          Y,
        ]);
      }
      if (prev)
        for (let i = 0; i < segments; i++) {
          const n = (i + 1) % segments;
          g.faces.push(
            [prev[i], ring[i], ring[n], rgb],
            [prev[i], ring[n], prev[n], rgb],
          );
        }
      prev = ring;
    }
  };
}

// Circular brass frame, recessed glass and two diagonal glints. The mirror
// shares the dressing table's local coordinate system when rotated.
function vanityMirror(g, w, d, h) {
  const radius = Math.min(w * 0.35, h * 0.185);
  const centre = h - radius;
  const point = (r, angle, front) =>
    g.point(r * Math.cos(angle), d * front, centre + r * Math.sin(angle));
  const brass = [197, 148, 81],
    rim = [251, 218, 159],
    back = [166, 118, 68],
    glass = [183, 211, 211];
  const hub = point(0, 0, -0.29),
    rear = point(0, 0, -0.38);
  for (let i = 0; i < 56; i++) {
    const a = (i * Math.PI) / 28,
      b = ((i + 1) * Math.PI) / 28;
    const p = point(radius, a, -0.38),
      q = point(radius, b, -0.38);
    const r = point(radius, a, -0.29),
      s = point(radius, b, -0.29);
    const u = point(radius * 0.918, a, -0.29),
      v = point(radius * 0.918, b, -0.29);
    u[3] = 0.92 + 0.12 * Math.sin(a);
    v[3] = 0.92 + 0.12 * Math.sin(b);
    g.faces.push(
      [rear, p, q, back],
      [p, q, r, brass],
      [r, q, s, brass],
      [r, s, u, rim],
      [s, u, v, rim],
      [u, v, hub, glass],
    );
  }
  for (const [offset, width] of [
    [-0.28, 0.12],
    [-0.06, 0.038],
  ]) {
    const corner = (x, z) =>
      g.point(x * radius, -0.286 * d, centre + radius * (z + x * 0.55));
    const a = corner(-0.55, offset),
      b = corner(0.66, offset),
      c = corner(0.66, offset + width),
      f = corner(-0.55, offset + width);
    const gleam = [219, 233, 231];
    g.faces.push([a, b, c, gleam], [a, c, f, gleam]);
  }
}

function model(g, f) {
  const { w, d, h, color: c, type } = f;
  const [x, y, W, D] = rect(f);
  g.origin(x + W / 2, y + D / 2, f.r);
  // Position by midpoint in the footprint. Heights start at the bottom.
  const b = (
    X,
    Y,
    Z,
    A,
    B,
    H,
    col = c,
    r = 0,
    angle = 0,
    tilt = 0,
    material = null,
  ) =>
    g.box(
      (X - 0.5) * w,
      (Y - 0.5) * d,
      Z * h,
      A * w,
      B * d,
      H * h,
      col,
      r,
      angle,
      tilt,
      material,
    );
  const pillow = upholstery(g, f);
  const wood = (x, y, z, w, d, h, color = c, r = 0, angle = 0) =>
    b(x, y, z, w, d, h, color, r, angle, 0, "oak");
  const cloth = (x, y, z, w, d, h, color = c, r = 0, angle = 0) =>
    b(x, y, z, w, d, h, color, r, angle, 0, "cloth");
  function legs(height, col = oak, thickness = 0.05) {
    for (const X of [0.09, 0.91])
      for (const Y of [0.12, 0.88])
        b(X, Y, 0, thickness, thickness * 1.4, height, col);
  }
  function greenery(X, Y, z, size) {
    b(X, Y, z, size, (size * w) / d, 0.13, "#fff1d9", 12);
    b(
      X,
      Y,
      z + 0.125,
      size * 0.88,
      ((size * w) / d) * 0.88,
      0.01,
      "#866145",
      12,
    );
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4;
      b(
        X + size * 0.4 * Math.cos(a),
        Y + ((size * w) / d) * 0.4 * Math.sin(a),
        z + 0.14 + j * 0.009,
        size * 1.05,
        ((size * w) / d) * 0.45,
        0.026,
        ["#62876b", "#809967", "#446e5b"][j % 3],
        8,
        j * 137.5,
        0.36 + j * 0.105,
      );
    }
  }
  function mug(X, Y, z) {
    b(X, Y, z, 0.15, (0.15 * w) / d, 0.016, "#b28a58", 10);
    b(X, Y, z + 0.016, 0.108, (0.108 * w) / d, 0.17, "#fff7e6", 10);
    b(X, Y, z + 0.186, 0.086, (0.086 * w) / d, 0.006, "#744b35", 10);
    b(X + 0.062, Y, z + 0.08, 0.044, 0.028, 0.058, "#f8e9d8", 1);
  }
  function monitor() {
    // Carry the same computer and peripherals over to the smaller desk.
    const scale = (f.equipmentWidth ?? w) / w;
    b(0.5, 0.25, 1, 0.206 * scale, 0.24, 0.017, "#57534c", 1);
    b(0.5, 0.23, 1, 0.034 * scale, 0.058, 0.275, dark);
    b(0.5, 0.22, 1.137, 0.51 * scale, 0.049, 0.45, "#232c32", 1);
    // Small landscape prints on the screens share the room's palette.
    const cool = f.color === "#dbbd98" || f.name.endsWith("B");
    const point = (u, v) =>
      g.point(
        (u - 0.5) * w * scale * 0.485,
        -0.249 * d,
        (1.165 + v * 0.401) * h,
      );
    const palette = cool
      ? [
          [154, 192, 196],
          [231, 220, 188],
          [106, 146, 141],
          [59, 99, 110],
          [29, 62, 72],
        ]
      : [
          [120, 144, 171],
          [255, 198, 142],
          [178, 113, 102],
          [123, 88, 106],
          [55, 68, 92],
        ];
    // Only one depth plane is needed because the strips meet edge to edge.
    for (let k = 0; k < 18; k++) {
      const column = (u) => [
        0,
        0.18 + 0.072 * Math.sin(u * 7),
        0.3 + 0.113 * Math.cos(u * 8 + 1),
        0.51 + 0.09 * Math.cos(u * 13) + 0.07 * Math.sin(u * 28),
        0.66,
        1,
      ];
      const u = k / 18,
        v = (k + 1) / 18,
        left = column(u),
        right = column(v);
      for (let band = 0; band < 5; band++) {
        const rgb = palette[4 - band];
        const a = point(u, left[band]),
          b = point(v, right[band]),
          c = point(u, left[band + 1]),
          d = point(v, right[band + 1]);
        g.faces.push([a, b, c, rgb], [b, d, c, rgb]);
      }
    }
    cloth(
      0.54,
      0.665,
      1,
      0.588 * scale,
      0.456,
      0.009,
      cool ? "#697b74" : "#766558",
      1.2,
    );
    b(0.485, 0.677, 1.01, 0.344 * scale, 0.206, 0.027, "#f6f1e4", 1);
    for (let j = 0; j < 4; j++)
      b(0.485, 0.61 + j * 0.043, 1.037, 0.305 * scale, 0.014, 0.004, "#a29e93");
    b(0.485 + 0.249 * scale, 0.66, 1.01, 0.062 * scale, 0.163, 0.043, white, 5);
  }
  switch (type) {
    case "vanity": {
      const brass = "#bc9055";
      legs(0.49, tint(c, -23), 0.052);
      wood(0.5, 0.5, 0.465, 0.96, 0.94, 0.09, tint(c, -18), 1.5);
      wood(0.5, 0.5, 0.544, 1, 1, 0.031, c, 2);
      for (const x of [0.265, 0.735]) {
        wood(x, 0.969, 0.47, 0.454, 0.05, 0.07, tint(c, 14), 1);
        b(x, 1, 0.505, 0.112, 0.022, 0.012, brass, 0.6);
      }
      b(0.5, 0.167, 0.575, 0.043, 0.052, 0.255, brass);
      b(0.5, 0.167, 0.575, 0.29, 0.18, 0.014, brass, 1);
      vanityMirror(g, w, d, h);
      // Perfume bottles on a tray and a small brush holder.
      b(0.197, 0.55, 0.575, 0.285, 0.36, 0.014, "#f1e4d1", 3);
      for (const [x, y, height, color] of [
        [0.15, 0.5, 0.09, "#ce8e83"],
        [0.25, 0.56, 0.068, "#9eb9b1"],
        [0.164, 0.662, 0.042, "#f1d3a2"],
      ]) {
        b(x, y, 0.589, 0.078, 0.123, height, color, 1.2);
        b(x, y, 0.589 + height, 0.052, 0.085, 0.019, brass, 1);
      }
      b(0.845, 0.49, 0.575, 0.126, 0.22, 0.074, "#faf0df", 6);
      for (let i = -1; i <= 1; i++) {
        b(0.845 + i * 0.031, 0.49, 0.64, 0.014, 0.026, 0.081, brass);
        b(0.845 + i * 0.031, 0.49, 0.714, 0.032, 0.062, 0.025, "#825c4c", 1);
      }
      b(0.745, 0.718, 0.575, 0.135, 0.238, 0.026, "#bb837b", 8);
      b(0.745, 0.718, 0.601, 0.127, 0.223, 0.008, "#edd8b4", 8);
      break;
    }
    case "stool":
      legs(0.79, "#b5895f", 0.095);
      wood(0.5, 0.5, 0.7, 0.95, 0.95, 0.104, "#b98c55", 4);
      cloth(0.5, 0.5, 0.786, 1, 1, 0.214, c, 5);
      break;
    case "curtain":
      curtain(g, f);
      break;
    case "screen":
      for (const x of [0.24, 0.76]) {
        for (const y of [0.08, 0.92]) b(x, y, 0, 0.055, 0.12, 0.046, dark, 2);
        b(x, 0.5, 0.046, 0.065, 1, 0.04, c, 1);
      }
      b(0.5, 0.48, 0.047, 0.52, 0.13, 0.04, c);
      b(0.5, 0.48, 0.08, 0.082, 0.12, 0.69, c);
      b(0.5, 0.6, 0.55, 1, 0.13, 0.45, dark, 1);
      b(0.5, 0.67, 0.564, 0.97, 0.02, 0.422, "#53666c");
      break;
    case "sofa": {
      const count = w >= 165 ? 3 : 2;
      legs(0.145, "#855b3a", 0.032);
      wood(0.5, 0.5, 0.115, 0.96, 0.94, 0.074, "#b78555", 3);
      cloth(0.5, 0.5, 0.174, 0.992, 0.97, 0.223, tint(c, -18), 6);
      cloth(0.5, 0.135, 0.29, 0.978, 0.24, 0.65, tint(c, -9), 7);
      for (let i = 0; i < count; i++) {
        const X = 0.5 + 0.84 * ((i + 0.5) / count - 0.5);
        pillow(
          X,
          0.593,
          0.438,
          0.84 / count - 0.005,
          0.794,
          0.205,
          tint(c, 4),
          0,
          0,
          0.043,
        );
        pillow(
          X,
          0.21,
          0.698,
          0.845 / count - 0.008,
          0.605,
          0.248,
          tint(c, 7),
          -1.37,
          0,
          0.064,
        );
      }
      for (const X of [0.046, 0.954]) {
        cloth(X, 0.5, 0.21, 0.092, 0.97, 0.52, c, 6);
        cloth(X, 0.5, 0.686, 0.093, 0.932, 0.061, tint(c, 8), 3);
      }
      pillow(
        0.219,
        0.424,
        0.698,
        0.235,
        0.42,
        0.18,
        "#e6b36f",
        -1.13,
        -0.19,
        0.08,
      );
      pillow(
        0.776,
        0.438,
        0.716,
        0.227,
        0.44,
        0.182,
        "#fff3d7",
        -1.15,
        0.21,
        0.095,
      );
      pillow(0.637, 0.52, 0.62, 0.224, 0.203, 0.142, "#9eb1a1", -0.96, 0.12);
      break;
    }
    case "single":
    case "bed": {
      legs(0.145, "#966647", 0.056);
      wood(0.5, 0.5, 0.094, 0.98, 0.986, 0.245, "#bd8e63", 4);
      wood(0.5, 0.51, 0.29, 1, 0.98, 0.055, "#dfb480", 2);
      wood(0.5, 0.03, 0.044, 1, 0.06, 0.93, "#b6845c", 4);
      const double = type === "bed";
      for (const X of double ? [0.262, 0.738] : [0.5]) {
        cloth(X, 0.066, 0.43, double ? 0.466 : 0.92, 0.061, 0.48, "#d7c0a0", 4);
      }
      wood(0.5, 0.035, 0.952, 0.995, 0.072, 0.048, "#d8a876", 2);
      cloth(0.5, 0.532, 0.31, 0.975, 0.914, 0.213, white, 9);
      cloth(0.5, 0.644, 0.407, 1, 0.69, 0.157, c, 7);
      pillow(0.5, 0.652, 0.551, 0.998, 0.68, 0.133, tint(c, 4), 0, 0, 0.055);
      for (const X of double ? [0.257, 0.743] : [0.5]) {
        const sign = X < 0.5 ? -1 : 1;
        pillow(
          X,
          0.2,
          0.584,
          double ? 0.439 : 0.74,
          0.216,
          0.18,
          "#fff9ec",
          -0.24,
          sign * 0.055,
          0.058,
        );
        pillow(
          X,
          0.281,
          0.609,
          double ? 0.337 : 0.52,
          0.152,
          0.146,
          tint(c, 36),
          -0.35,
          sign * 0.065,
          0.05,
        );
      }
      cloth(0.5, 0.372, 0.575, 0.998, 0.12, 0.082, tint(c, 21), 4);
      cloth(0.5, 0.421, 0.64, 0.969, 0.008, 0.01, "#f5edd6", 0.5);
      // A woven throw folded across the foot with contrasting selvedges.
      cloth(0.5, 0.831, 0.588, 1, 0.218, 0.058, "#eedcc0", 2.7);
      for (const Y of [0.747, 0.766, 0.897, 0.916])
        cloth(0.5, Y, 0.646, 0.992, 0.008, 0.005, "#ad744d");
      for (const X of [0.009, 0.991])
        cloth(X, 0.83, 0.36, 0.018, 0.211, 0.261, "#e6cfac", 1);
      for (let i = 0; i < 12; i++)
        cloth(0.04 + i * 0.083, 0.945, 0.62, 0.012, 0.018, 0.023, "#f5e4cc");
      break;
    }
    case "table":
      for (const [X, Y] of [
        [0.23, 0.35],
        [0.77, 0.35],
        [0.5, 0.84],
      ])
        b(X, Y, 0, 0.07, 0.07, 0.94, tint(c, -30));
      b(0.5, 0.5, 0.88, 1, 1, 0.12, c, 500);
      b(0.38, 0.54, 1, 0.285, 0.325, 0.04, "#7d877b", 0, 15);
      b(0.395, 0.527, 1.04, 0.24, 0.312, 0.04, white, 0, 7);
      b(0.68, 0.39, 1, 0.155, 0.155, 0.21, "#f6efe2", 30);
      b(0.68, 0.39, 1.21, 0.117, 0.117, 0.01, "#72533a", 30);
      break;
    case "desk":
    case "dining": {
      const desk = type === "desk",
        coffee = !desk && h <= 55;
      const frame = desk ? "#605448" : tint(c, -27);
      legs(0.947, frame, desk ? 0.036 : 0.051);
      wood(0.5, 0.5, 0.84, 0.897, 0.78, 0.105, tint(c, -17), 1);
      wood(0.5, 0.5, 0.924, 1, 1, 0.076, c, coffee ? 8 : 2.6);
      if (desk) {
        monitor();
        // Side cabinet with recessed drawer pulls and a brass reading light.
        wood(0.136, 0.4, 0.103, 0.216, 0.58, 0.79, tint(c, -18), 2);
        for (let j = 0; j < 3; j++) {
          wood(
            0.136,
            0.698,
            0.13 + j * 0.252,
            0.212,
            0.045,
            0.233,
            tint(c, 2),
            1.1,
          );
          b(0.136, 0.724, 0.288 + j * 0.252, 0.084, 0.018, 0.015, "#735638");
        }
        b(0.13, 0.202, 1, 0.126, 0.23, 0.022, "#aa8455", 6);
        b(0.13, 0.202, 1.02, 0.02, 0.04, 0.275, "#aa8455");
        b(0.13, 0.202, 1.27, 0.159, (0.159 * w) / d, 0.047, "#efd39c", 12);
        b(0.13, 0.202, 1.301, 0.151, (0.151 * w) / d, 0.084, "#fff1ce", 12);
        const booksX = f.equipmentWidth > w ? 0.09 : 0.15;
        b(booksX, 0.64, 1, 0.122, 0.263, 0.03, "#527671", 0, -9);
        b(booksX, 0.64, 1.03, 0.11, 0.245, 0.018, "#f4ead5", 0, -9);
        greenery(0.878, 0.222, 1, 0.094);
      } else if (coffee) {
        b(0.292, 0.515, 1, 0.3, 0.468, 0.048, "#4a6a62", 0.5, -10);
        b(0.292, 0.515, 1.048, 0.286, 0.445, 0.034, white, 0.5, -10);
        b(0.281, 0.508, 1.082, 0.243, 0.404, 0.038, "#d8b482", 0.5, 8);
        b(0.27, 0.46, 1.12, 0.166, 0.062, 0.006, "#f9efdd", 0, 8);
        mug(0.716, 0.67, 1);
        greenery(0.723, 0.28, 1, 0.102);
      } else {
        b(0.5, 0.5, 1, 0.244, 0.985, 0.008, "#e7d5b7");
        greenery(0.5, 0.52, 1.008, 0.089);
      }
      break;
    }
    case "chair":
      for (let j = 0; j < 5; j++) {
        const a = (j * 2 * Math.PI) / 5;
        b(
          0.5 + 0.208 * Math.cos(a),
          0.5 + 0.208 * Math.sin(a),
          0.04,
          0.49,
          0.064,
          0.047,
          dark,
          2,
          j * 72,
        );
        b(
          0.5 + 0.417 * Math.cos(a),
          0.5 + 0.417 * Math.sin(a),
          0,
          0.1,
          0.1,
          0.078,
          dark,
          5,
        );
      }
      b(0.5, 0.5, 0.06, 0.142, 0.142, 0.4, metal, 18);
      b(0.5, 0.52, 0.406, 0.84, 0.83, 0.082, tint(c, -25), 6);
      pillow(0.5, 0.544, 0.504, 0.88, 0.882, 0.124, tint(c, 8));
      b(0.5, 0.073, 0.45, 0.116, 0.08, 0.28, "#3d4843", 2);
      pillow(0.5, 0.132, 0.791, 0.892, 0.406, 0.181, c, -1.45);
      b(0.5, 0.038, 0.71, 0.615, 0.054, 0.044, "#b99468", 1);
      b(0.5, 0.16, 0.574, 0.716, 0.21, 0.096, tint(c, 14), 5);
      for (const X of [0.05, 0.95]) {
        b(X, 0.52, 0.46, 0.06, 0.08, 0.238, dark);
        b(X, 0.52, 0.68, 0.1, 0.55, 0.056, c, 3);
      }
      break;
    case "plant":
      b(0.5, 0.5, 0, 0.5, 0.5, 0.33, "#dfd2b9", 100);
      b(0.5, 0.5, 0.313, 0.425, 0.425, 0.02, "#756044", 100);
      b(0.5, 0.5, 0.32, 0.037, 0.037, 0.48, "#62573b");
      for (let i = 0; i < 24; i++) {
        const a = i * 2.4,
          R = 0.24 - (i % 6) * 0.018;
        b(
          0.5 + R * Math.cos(a),
          0.5 + R * Math.sin(a),
          0.34 + i * 0.025,
          0.54 - i * 0.006,
          0.19,
          0.058,
          tint(c, ((i * 37) % 55) - 28),
          100,
          i * 137.51,
          0.44 + Math.sin(i) * 0.36,
        );
      }
      break;
    case "wardrobe":
    case "side":
    case "tv":
    case "shelf": {
      legs(0.12, tint(c, -36));
      b(0.5, 0.469, 0.09, 1, 0.938, 0.91, c, 1);
      if (type === "shelf") {
        for (let j = 0; j < 4; j++) {
          b(0.5, 0.94, 0.11 + j * 0.222, 0.94, 0.02, 0.208, tint(c, -62));
          for (let k = 0; k < 6; k++)
            b(
              0.12 + k * 0.083 + (j % 2) * 0.27,
              0.957,
              0.11 + j * 0.222,
              0.074,
              0.074,
              0.13 + (k % 3) * 0.027,
              [dark, white, "#999d7d", "#bb7353"][k % 4],
            );
        }
      } else {
        const n = type === "side" ? 1 : type === "tv" ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const X = (i + 0.5) / n;
          b(X, 0.969, 0.1, 0.983 / n, 0.062, 0.89, tint(c, 6), 1);
          if (n === 2)
            b(X + (i ? -0.21 : 0.21), 1, 0.44, 0.016, 0.04, 0.17, dark);
          else b(X, 1, 0.68, 0.22 / n, 0.04, 0.045, dark);
        }
      }
      if (type === "tv") {
        b(0.5, 0.49, 1, 0.38, 0.42, 0.065, dark, 1);
        b(0.5, 0.49, 1, 0.05, 0.07, 0.35, dark);
        b(0.5, 0.49, 1.24, 0.83, 0.125, 1.47, dark, 2);
        b(0.5, 0.562, 1.28, 0.802, 0.035, 1.38, "#515f64");
      }
      if (type === "side") {
        b(0.5, 0.44, 1, 0.39, 0.39, 0.074, metal, 50);
        b(0.5, 0.44, 1, 0.066, 0.066, 0.5, oak);
        b(0.5, 0.44, 1.36, 0.577, 0.577, 0.404, "#fff4d8", 60);
      }
      break;
    }
    case "lamp":
      b(0.5, 0.5, 0, 0.73, 0.73, 0.035, dark, 60);
      b(0.5, 0.5, 0, 0.076, 0.076, 0.91, oak);
      b(0.5, 0.5, 0.79, 1, 1, 0.21, c, 60);
      b(0.5, 0.5, 0.997, 0.86, 0.86, 0.006, "#fff7de", 60);
      break;
    case "fridge":
      if (globalThis.L_HOME_MEASURED && f.model === "NR-B16C1-W") {
        b(0.5, 0.46, 0, 1, 0.92, 1, c, 2);
        b(0.5, 0.96, 0.015, 1, 0.08, 0.37, c, 1.5);
        b(0.5, 0.96, 0.39, 1, 0.08, 0.017, "#838786");
        b(0.5, 0.96, 0.41, 1, 0.08, 0.59, c, 1.5);
        return;
      }
      b(0.5, 0.5, 0, 0.934, 0.91, 0.988, "#737975", 3);
      for (const [z, ht] of [
        [0.018, 0.297],
        [0.324, 0.17],
        [0.505, 0.495],
      ]) {
        b(0.5, 0.454, z, 1, 0.907, ht, c, 3);
        b(0.5, 0.952, z, 0.992, 0.096, ht, tint(c, 8), 2.5);
        b(0.5, 1.002, z + 0.015, 0.798, 0.006, 0.017, tint(c, -51));
      }
      b(0.16, 1, 0.655, 0.065, 0.012, 0.209, "#464f4b", 1);
      b(0.16, 1.008, 0.807, 0.04, 0.004, 0.018, "#c8ebd2");
      return;
    case "washer":
      b(0.5, 0.46, 0, 1, 0.92, 1, c, 3);
      b(0.5, 0.945, 0.2, 0.7, 0.12, 0.5, dark, 12);
      b(0.5, 0.96, 0.76, 0.86, 0.09, 0.16, metal);
      break;
    case "rug":
      cloth(0.5, 0.5, 0, 1, 1, 0.82, c, 2);
      for (const X of [0.037, 0.963])
        b(X, 0.5, 0.82, 0.009, 0.913, 0.05, tint(c, -27));
      for (const Y of [0.052, 0.948])
        b(0.5, Y, 0.82, 0.93, 0.012, 0.05, tint(c, -27));
      for (let i = 1; i <= 21; i++)
        b(i / 22, 0.5, 0.84, 0.002, 0.89, 0.05, tint(c, -9));
      for (const x of [0.011, 0.989])
        for (let j = 1; j <= 24; j++)
          b(x, j / 25, 0.82, 0.022, 0.011, 0.09, tint(c, 15));
      break;
    default:
      b(0.5, 0.5, 0, 1, 1, 1, c, 2);
  }
}
const pictures = new Map();
export function picture(f, top = false) {
  const key = [f.type, f.color, f.w, f.d, f.h, top, f.open, f.model].join();
  if (pictures.has(key)) return pictures.get(key);
  const canvas = document.createElement("canvas");
  const scale = Math.min(3, 880 / Math.max(f.w, f.d));
  canvas.width = top ? Math.ceil(f.w * scale) : 336;
  canvas.height = top ? Math.ceil(f.d * scale) : 234;
  const g = geometry();
  model(g, { ...f, x: 0, y: 0, r: 0 });
  draw(
    canvas,
    g.faces,
    top
      ? { pitch: Math.PI / 2, yaw: 0, padding: 0 }
      : { yaw: -0.56, pitch: 0.47, padding: 0.06 },
  );
  const url = canvas.toDataURL();
  if (pictures.size > 80) pictures.delete(pictures.keys().next().value);
  pictures.set(key, url);
  return url;
}

export function scene(items, full, projection, interior = false, closetColor) {
  const g = geometry(),
    box = g.box;
  g.faces.room = true;
  const slab = (x, y, w, d, z, h, col, r = 0, material = null) =>
    box(x + w / 2, y + d / 2, z, w, d, h, col, r, 0, 0, material);
  if (globalThis.L_HOME_LDK) {
    g.faces.ldk = true;
    ldkRoom(slab, full);
    model(g, { ...makeWasher, x: 346, y: 103 });
  } else defaultRoom(g, slab, full, closetColor);
  if (globalThis.L_HOME_MEASURED && interior) {
    // Only close the ceiling for the perspective from the window.
    slab(-415, 0, 1085, 412, 240, 4, "#f5f0e8");
    slab(0, jambY, 7, doorEnd, 200, 40, "#eeeae1");
    slab(-409, 204, 7, 92, 0, 230, "#374549");
    slab(7, 67, 1, jambY - 67, 0, 6, "#365664");
    slab(7, hingeY, 1, wideWall - hingeY, 0, 6, "#365664");
    slab(7, jambY - 2, 2, doorEnd + 4, 199, 3, "#b6afa4");
    slab(7, jambY - 2, 2, 2, 0, 200, "#b6afa4");
    slab(7, 146, 3, 12, 128, 19, "#cec9b8");
    slab(10, 148, 1, 8, 138, 6, "#667776");
    slab(7, 180, 1, 7, 104, 12, "#b4ac99");
    slab(7, 148, 1, 9, 22, 10, white);
    slab(130, 175, 12, 12, 237, 3, "#dad6cd", 1);
    slab(133, 178, 6, 6, 228, 10, white, 2);
    const trim = "#365664";
    slab(0, hingeY - 2, doorEnd, 4, 0, 200, trim);
    for (const x of [9, 45]) {
      slab(x, hingeY - 2.2, 30, 4, 102, 88, "#8ea6a7");
      slab(x, hingeY - 2.2, 30, 4, 12, 74, "#436677");
    }
    slab(doorEnd - 12, hingeY - 8, 11, 6, 93, 3, metal);
    slab(kitchenEnd, 7, soffit[2], 1, 0, 6, trim);
    slab(7, wideWall - 1, corner - 7, 1, 0, 6, trim);

    slab(kitchenEnd, 7, 1, soffit[3], 0, 6, trim);
    slab(kitchenEnd, 50, 1, 8, 95, 13, "#c3bba7");
    slab(kitchenEnd, 47, 1, 12, 20, 9, white);
  }
  for (const f of items) model(g, f);
  if (projection) addProjection(g, projection);
  return g.faces;
}
function defaultRoom(g, slab, full, closetColor) {
  slab(-416, -7, 1093, 355, -15, 14, "#b5ac9f");
  if (globalThis.L_HOME_MEASURED) {
    slab(-416, 348, 416, 36.5, -15, 14, "#b5ac9f");
    slab(0, 348, corner + 14, wideWall + 14 - 348, -15, 14, "#b5ac9f");
    if (full) slab(...soffit, clearance, 240 - clearance, "#e9dfd1");
  } else slab(-416, 348, 773, 36.5, -15, 14, "#b5ac9f");
  slab(487, 348, 190, 71.5, -15, 14, "#b5ac9f");
  slab(670, 4, 113, 408, -11, 11, "#dfdbd0");
  slab(783, 92, 34, 320, -11, 11, "#dfdbd0");
  for (let i = 0; i < 10; i++) {
    const y = i < 7 ? 10 : 98;
    slab(
      677 + 13 * i,
      y,
      12.2,
      405 - y,
      0,
      0.65,
      i % 2 ? "#d9cbba" : "#dfd3c5",
    );
  }
  for (let i = 0; i < 21; i++) {
    const y = i * 18;
    const end =
      i < 19
        ? 670
        : globalThis.L_HOME_MEASURED
          ? y >= wideWall
            ? 0
            : corner
          : 350;
    for (let x = -409 - (i % 3) * 60; x < end; x += 180) {
      const from = Math.max(-409, x);
      slab(
        from,
        y,
        Math.min(x + 180, end) - from - 0.45,
        17.7,
        -1,
        1,
        ["#e9cfac", "#ebd4b5", "#e5c7a5", "#efd9b8"][
          (i + Math.floor((x + 550) / 180)) % 4
        ],
        0,
        "oak",
      );
    }
  }
  slab(-402, 180, 135, 142, 0, 1, "#e1dbce");
  slab(494, 342, 169, 70, -1, 1, oak);
  for (const [x, y, w, d] of solid) {
    const rail = x >= 670;
    const height = full ? (rail ? 100 : 240) : rail ? 28 : 50;
    slab(x, y, w, d, 0, height, rail ? metal : "#eeeae1");
    slab(x, y, w, d, height, 2, rail ? dark : "#676760");
  }
  // Balcony sliding door track and frames
  for (const y of [127, 224, 231, 328])
    slab(665, y, 3, 3, 0, full ? 210 : 32, metal);
  for (const z of [0, full ? 210 : 32]) slab(665, 127, 4, 204, z, 3, metal);
  for (const [x, y, w, d, type] of fixed) {
    g.origin();
    if (type === "closet") {
      const h = full ? 220 : 61;
      const paint = x > 0 && closetColor;
      slab(x, y, w, d, 0, h, paint ? tint(paint, -32) : "#cba77c", 0, "oak");
      for (let i = 0; i < 3; i++) {
        slab(
          x + (i * w) / 3,
          y - 1,
          w / 3 - 1,
          3,
          1,
          h - 2,
          paint || "#eed6b8",
          0,
          paint ? null : "oak",
        );
        slab(
          x + ((i + 0.5) * w) / 3 - 4,
          y + 3,
          (w / 3) * 0.19,
          1.2,
          h - 1,
          1,
          "#7d654d",
        );
      }
    } else if (type === "kitchen") {
      slab(x, y, w, d, 0, 85, "#cda77f");
      for (let i = 0; i < 5; i++) {
        slab(x + (i * w) / 5, y + d - 1, w / 5 - 1, 2, 7, 76, "#f4eddf");
        slab(
          x + ((i + 0.5) * w) / 5 - 6,
          y + d + 1,
          12,
          1.8,
          74,
          1.8,
          "#a68151",
        );
      }
      slab(x, y, w, d, 85, 5, white);
      slab(30, 15, 64, 43, 90, 2, metal, 3);
      slab(39, 19, 48, 33, 92, 1, "#b9c4c4", 4);
      slab(58, 31, 6, 6, 93, 1, "#859394", 3);
      slab(60, 12, 4, 4, 91, 26, metal, 2);
      slab(60, 12, 4, 18, 116, 3, "#a6ada9", 1.5);
      slab(60, 27, 4, 4, 111, 6, metal, 1);
      slab(159, 14, 53, 48, 90, 2, dark, 2);
      for (const X of [164, 187]) {
        slab(X, 24, 19, 19, 92, 1, "#a8aaa3", 14);
        slab(X + 1.5, 25.5, 16, 16, 93, 0.8, "#444949", 10);
        slab(X + 7, 50, 5, 5, 92, 2, metal, 4);
      }
    } else if (type === "ac") {
      slab(x, y, w, d, 0, 58, white, 2);
      for (let i = 0; i < 12; i++)
        slab(x + 6 + i * 5, y + 5, 2, 36, 58, 1, metal);
    } else {
      slab(x, y, w, d, 0, 1, "#dbdeda");
      if (type === "bath") {
        slab(x + 8, y + 6, w - 16, 74, 0, 55, white, 7);
        slab(x + 17, y + 13, w - 34, 60, 55, 2, "#b1cccd", 18);
      } else if (type === "wash") {
        model(g, makeWasher);
        g.origin();
        slab(-168, 8, 68, 55, 0, 80, white, 2);
        slab(-158, 14, 48, 40, 80, 5, "#c6d2d2", 25);
      } else {
        slab(-80, 12, 68, 24, 0, 68, white, 4);
        slab(-72, 26, 52, 69, 0, 43, white, 45);
      }
    }
  }
}
const makeWasher = {
  type: "washer",
  x: -239,
  y: 9,
  w: 64,
  d: 60,
  h: 88,
  r: 0,
  color: "#e2e6e4",
};
