import { revolve } from "./tableware.js";

const porcelain = [252, 246, 225],
  jade = [58, 118, 108],
  blue = [46, 74, 99];
const oak = "#a66940",
  dark = "#734126",
  cream = "#f7e2bb";

export function meal(g, table) {
  const { h } = table;
  const long = table.type === "longTable";
  const cx = table.x + table.d / 2,
    cy = table.y + table.w / 2;
  const box = (x, y, z, ...rest) => g.box(x, y, h + z, ...rest);
  const pottery = (x, y, z, profile, color, segments) =>
    revolve(g, x, y, h + z, profile, color, segments);
  function plate(x, y, r) {
    pottery(
      x,
      y,
      0.22,
      [
        [0, 0, 0.4],
        [r * 0.65, 0, 0.55],
        [r, 1.7, 0.86],
        [r, 2, 1],
        [r * 0.95, 2, 1],
        [r * 0.7, 0.7, 0.9],
        [0, 0.7, 0.85],
      ],
      porcelain,
    );
    pottery(
      x,
      y,
      0.22,
      [
        [r * 0.89, 1.74, 0.91],
        [r * 0.93, 1.95, 1],
      ],
      blue,
    );
  }
  function bowl(x, y, r, t, glaze) {
    pottery(
      x,
      y,
      0,
      [
        [0, 0, 0.55],
        [r * 0.5, 0, 0.55],
        [r * 0.5, 0.65, 0.68],
        [r * 0.8, t * 0.38, 0.75],
        [r * 0.96, t * 0.7, 0.9],
        [r, t, 1],
        [r - 0.32, t, 1],
      ],
      glaze,
    );
    pottery(
      x,
      y,
      0,
      [
        [r - 0.32, t, 1],
        [r - 0.6, t - 1.5, 0.77],
        [0, t - 1.5, 0.68],
      ],
      porcelain,
    );
  }
  // Small curved pieces use fewer rings than the furniture bevels.
  function piece(x, y, z, w, d, t, color, angle = 0) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    let prev;
    for (const latitude of [-1.57, -0.64, 0.13, 0.85, 1.57]) {
      const ring = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const u = (Math.cos(latitude) * Math.cos(a) * w) / 2,
          v = (Math.cos(latitude) * Math.sin(a) * d) / 2;
        const p = g.point(
          x + u * cos - v * sin,
          y + v * cos + u * sin,
          h + z + (Math.sin(latitude) * t) / 2,
        );
        p[3] =
          0.78 +
          0.24 * Math.sin(latitude) +
          0.16 * Math.cos(a + angle) * Math.cos(latitude);
        ring.push(p);
      }
      if (prev)
        for (let i = 0; i < ring.length; i++) {
          const j = (i + 1) % ring.length;
          g.faces.push(
            [prev[i], prev[j], ring[i], color],
            [ring[i], prev[j], ring[j], color],
          );
        }
      prev = ring;
    }
  }
  const green = [63, 143, 56],
    spring = [127, 181, 79];
  function scallions(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      piece(
        x + Math.cos(a) * i * 0.31,
        y + Math.sin(a) * i * 0.24,
        z + 0.15 * Math.cos(i),
        1.35,
        0.55,
        0.45,
        i % 2 ? green : spring,
        a,
      );
    }
  }
  // Tomato and egg, with a shallow pool of sauce and fresh scallions.
  if (long) g.origin(cx + 10, cy);
  plate(0, 0, 11.8);
  pottery(
    0,
    0,
    1,
    [
      [0, 0, 1],
      [8.8, 0.35, 0.85],
    ],
    [208, 66, 25],
  );
  for (let i = 0; i < 30; i++) {
    const angle = i * 2.4,
      r = 7.5 * Math.sqrt((29 - i) / 30);
    const x = r * Math.cos(angle),
      y = r * Math.sin(angle),
      z = 2.15 + i * 0.055;
    if (i % 3 === 0) {
      piece(x, y, z, 5.5, 3.8, 3.1, [208, 43, 19], angle + 1.57);
      piece(x, y, z + 1.03, 4.7, 2.6, 1.1, [250, 79, 25], angle + 1.57);
    } else {
      piece(
        x,
        y,
        z,
        4.7,
        3.4,
        2.8,
        i % 2 ? [255, 189, 41] : [245, 151, 22],
        angle,
      );
      piece(
        x + 0.8,
        y + 0.4,
        z + 0.9,
        2.6,
        2.1,
        1.4,
        [255, 207, 74],
        angle - 0.8,
      );
    }
  }
  scallions(0, 0, 5.35, 12);
  // A fan of five pleated pan-fried dumplings.
  if (long) g.origin(cx + 11, cy - 30 + 22.5);
  plate(0, -22.5, 9.6);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5 + 0.25;
    const x = 5 * Math.cos(a),
      y = -22.5 + 5 * Math.sin(a);
    piece(x, y, 2.55, 6.3, 3.85, 3.6, [246, 191, 111], a + 1.57);
    for (let j = -2; j <= 2; j++) {
      const u = j * 1.02,
        v = 0.8 - 0.2 * j * j;
      piece(
        x - u * Math.sin(a) + v * Math.cos(a),
        y + u * Math.cos(a) + v * Math.sin(a),
        4 - 0.15 * j * j,
        1.8,
        1,
        1.45,
        [251, 219, 156],
        a + j * 0.21,
      );
    }
  }
  scallions(0, -22.5, 1.3, 6);
  // Salmon with asparagus, lemon slices and cherry tomatoes.
  if (long) g.origin(cx + 11, cy + 30 - 22.5);
  plate(0, 22.5, 9.6);
  for (let j = -1; j <= 1; j++) {
    piece(j, 18 + j, 2, 11, 1.3, 1.4, green, 0.13);
    piece(j + 5, 18.65 + j, 2, 2.6, 1.7, 1.6, spring, 0.13);
  }
  box(0, 23, 1.1, 12, 5.8, 1.1, "#635046", 0.5);
  box(0, 23, 2, 12, 5.8, 2.4, "#ec763d", 1);
  for (let i = -2; i <= 2; i++)
    box(i * 1.85, 23, 4.36, 0.35, 4.35, 0.09, "#a74a21", 0.04, 23);
  for (const [x, y] of [
    [-4, 27],
    [-1, 28],
    [2, 27.5],
  ])
    piece(x, y, 2.6, 3, 3, 2.9, [213, 45, 18]);
  for (const x of [2, 4]) {
    pottery(
      x,
      24,
      4.41 + (x - 2) * 0.24,
      [
        [0, 0, 0.86],
        [2.4, 0, 0.9],
        [2.4, 0.45, 1],
        [0, 0.45, 1],
      ],
      [248, 187, 37],
      20,
    );
    pottery(
      x,
      24,
      4.87 + (x - 2) * 0.24,
      [
        [0, 0, 0.9],
        [2, 0, 1],
      ],
      [255, 232, 130],
      20,
    );
  }

  for (let i = 0; i < 3; i++) {
    piece(
      -2 + i * 0.86,
      23 + 0.7 * Math.sin(i),
      4.55,
      1.9,
      0.9,
      0.36,
      green,
      i * 1.8,
    );
  }
  for (const side of [-1, 1]) {
    // Each place setting faces its own chair.
    // Both diners face the window at the long table, 60 cm apart.
    if (long) g.origin(cx - 9 + 22, cy + side * 30, side < 0 ? 0 : 180);
    const x = side * 22;
    const rice = side * 7,
      soup = -rice;
    bowl(x, rice, 6.25, 5.6, blue);
    pottery(
      x,
      rice,
      0,
      [
        [6.18, 5, 0.88],
        [6.26, 5.4, 0.96],
      ],
      porcelain,
    );
    pottery(
      x,
      rice,
      0,
      [
        [5.87, 5.3, 0.83],
        [5.2, 6.5, 0.93],
        [3, 7.4, 0.98],
        [0, 7.6, 1],
      ],
      porcelain,
    );
    for (let i = 0; i < 42; i++) {
      const r = 5.35 * Math.sqrt(i / 42),
        a = i * 2.4;
      piece(
        x + r * Math.cos(a),
        rice + r * Math.sin(a),
        7.55 - r * r * 0.048,
        0.9,
        0.45,
        0.44,
        i % 6 ? [255, 249, 229] : [58, 46, 34],
        a,
      );
    }
    bowl(x, soup, 6, 5.7, [122, 42, 28]);
    pottery(
      x,
      soup,
      4.9,
      [
        [0, 0, 0.87],
        [5.61, 0, 1],
      ],
      [181, 103, 42],
    );
    for (const [u, v] of [
      [-2, 1],
      [1.9, -1.3],
      [1.6, 2.4],
    ])
      box(x + u, soup + v, 4.5, 2.2, 1.9, 1.1, "#ffe9bf", 0.23, u * 21);
    scallions(x, soup, 5.19, 10);
    bowl(x, side * 22, 4, 8.3, jade);
    pottery(
      x,
      side * 22,
      7.6,
      [
        [0, 0, 1],
        [3.58, 0, 0.84],
      ],
      [161, 124, 41],
    );
    plate(x, -side * 22, 5.8);
    for (let i = -2; i <= 2; i++) {
      const y = -side * 22 + 0.9 * i;
      piece(x + i, y, 2.1 + 0.35 * i, 4.4, 3.6, 1.5, [42, 106, 46], 0.6);
      piece(x + i, y, 2.54 + 0.35 * i, 3.9, 3.1, 1, [178, 205, 101], 0.6);
    }
    box(side * 31, side * 6, 0, 5, 1.8, 1.1, "#426c68", 0.5);
    for (const offset of [-0.6, 0.6]) {
      box(side * 31 + offset, 0, 1.1, 0.54, 23, 0.54, dark, 0.24);
      box(side * 31 + offset, -side * 9, 1.08, 0.6, 1, 0.6, "#d5aa58", 0.18);
    }
  }
}

export function dinner(g, table, chairs) {
  const { x, y, w, d, h, color } = table;
  const b = g.box;
  const wood = (x, y, z, w, d, h, c, r = 0) =>
    b(x, y, z, w, d, h, c, r, 0, 0, "oak");
  g.origin(x + w / 2, y + d / 2);
  wood(0, 0, h - 3.5, w, d, 3.5, color, 1.45);
  wood(0, 0, h - 10, w - 9, d - 9, 6.5, oak, 0.55);
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      wood(i * (w / 2 - 5), j * (d / 2 - 5), 0, 4.5, 4.5, h - 3.5, oak, 0.65);
  b(0, 0, h, 19, d, 0.2, cream, 0, 0, 0, "cloth");
  for (const i of [-1, 1]) b(8 * i, 0, h + 0.2, 0.38, d, 0.02, "#ae6845");
  b(0, -d / 2 - 0.1, h - 13, 19, 0.28, 13.2, cream, 0, 0, 0, "cloth");
  for (let i = -8; i <= 8; i++)
    b(i, -d / 2 - 0.1, h - 15, 0.48, 0.32, 2, cream);
  meal(g, table);
  // Single flared pendant over the table, below the ceiling but clear of the window view.
  b(0, 0, 236, 11, 11, 4, dark, 2);
  b(0, 0, 178, 0.7, 0.7, 58, dark);
  b(0, 0, 173, 6, 6, 8, "#bd8c48", 2);
  revolve(
    g,
    0,
    0,
    156,
    [
      [0, 18, 1],
      [6, 18, 1],
      [9, 16, 0.88],
      [18, 4, 0.8],
      [18, 3, 0.66],
      [17, 3, 1],
      [0, 12, 1.2],
    ],
    jade,
  );
  b(0, 0, 153, 13, 13, 13, "#ffecc7", 7, 0, 0, "light");

  diningChairs(g, chairs, color);
}

export function diningChairs(g, chairs, color) {
  const b = g.box;
  const wood = (x, y, z, w, d, h, c, r = 0) =>
    b(x, y, z, w, d, h, c, r, 0, 0, "oak");
  for (const seat of chairs) {
    g.origin(seat.x + seat.d / 2, seat.y + seat.w / 2, seat.r);
    const z = seat.h;
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        wood(i * 15, j * 14, 0, 3.3, 3.3, z - 6, oak, 0.8);
      }
      wood(i * 15, -15, z - 8, 3.2, 3.2, 45, oak, 0.9);
      wood(i * 15, 0, 15, 2.3, 28, 2.3, oak, 0.5);
    }
    wood(0, 0, z - 9, seat.w, seat.d, 5, oak, 2.3);
    b(0, 1, z - 4, seat.w, seat.d - 2, 4, seat.color, 4, 0, 0, "cloth");
    wood(0, -15, z + 20, seat.w, 4, 18, color, 2);
    b(0, -12.6, z + 22, seat.w - 4, 3.2, 14, seat.color, 2, 0, 0, "cloth");
  }
}
