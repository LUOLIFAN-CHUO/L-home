import { walls, fixtures } from "./ldk.js";

export function ldkRoom(slab, full) {
  const oak = "#dab68d",
    metal = "#878f8d",
    white = "#faf8f2";
  slab(-7, -7, 564, 829, -15, 14, "#bbb5a9");
  for (let row = 0; row < 46; row++) {
    for (let x = -60 * (row % 3); x < 550; x += 180) {
      const left = Math.max(0, x);
      slab(
        left,
        row * 18,
        Math.min(550, x + 180) - left - 0.5,
        17.65,
        -1,
        1,
        ["#e7cba9", "#f1daba", "#eed3b1"][
          (row + Math.floor((x + 180) / 180)) % 3
        ],
        0,
        "oak",
      );
    }
  }
  slab(0, 815, 550, 99, -11, 11, "#d2cbbc");
  for (let y = 822; y < 908; y += 13) slab(0, y, 550, 12, 0, 1, "#e2d8c9");
  slab(224, 7, 82, 87, 0, 1, "#dbd9ce");
  for (const [x, y, w, d] of walls) {
    const rail = y >= 835,
      h = rail ? (full ? 100 : 25) : full ? 240 : 45;
    slab(x, y, w, d, 0, h, rail ? metal : "#f6f3ed");
    slab(x, y, w, d, h, 2, rail ? "#505855" : "#62655e");
  }
  // Show the sliding partition as a cutaway in the overview.
  const high = full ? 208 : 28;
  for (const x of [55, 163, 271, 279, 367, 455])
    slab(x, 814, 4, 4, 0, high, metal);
  for (const z of [0, high]) slab(55, 814, 403, 5, z, 3, metal);
  for (let i = 0; i < 4; i++) {
    const y = 430 + i * 87;
    slab(273, y, 4, 87, 0, high, "#e9e3d6");
    slab(272, y, 6, 3, 0, high + 1, oak);
    slab(272, y, 6, 87, high, 2, oak);
  }
  for (const [x, y, w, d, type] of fixtures) {
    if (type === "closet") {
      const h = full ? 220 : 62;
      slab(x, y, w, d, 0, h, oak, 0, "oak");
      const n = w > 150 ? 4 : 2;
      for (let j = 0; j < n; j++) {
        slab(x + (j * w) / n, y + d, w / n - 1, 2, 0, h, "#ebcfad", 0, "oak");
        slab(x + ((j + 0.5) * w) / n - 4, y + d - 5, 8, 2, h, 1, "#805e43");
      }
    } else if (type === "kitchen") {
      slab(x, y, w, d, 0, 85, oak);
      for (let i = 0; i < 6; i++) slab(x, y + i * 43, 2, 42, 6, 78, white);
      slab(x, y, w, d, 85, 5, white);
      slab(160, 16, 50, 63, 90, 2, "#505959", 2);
      for (const [a, b] of [
        [175, 32],
        [175, 62],
        [196, 47],
      ]) {
        slab(a - 10, b - 10, 20, 20, 92, 1, metal, 10);
        slab(a - 8, b - 8, 16, 16, 93, 1, "#333b3a", 8);
      }
      slab(161, 154, 45, 73, 90, 2, metal, 4);
      slab(166, 159, 35, 63, 92, 1, "#bed0cf", 4);
      slab(206, 185, 4, 4, 90, 25, metal);
      slab(191, 185, 17, 4, 113, 3, metal);
    } else if (type === "ac") {
      slab(x, y, w, d, 0, 55, white, 2);
      for (let i = 0; i < 12; i++)
        slab(x + 6 + i * 6, y + 4, 2, 30, 55, 2, metal);
    } else if (type === "shaft") {
      slab(x, y, w, d, 0, full ? 240 : 45, "#b9b9b0");
    } else {
      slab(x, y, w, d, 0, 1, "#dce2de");
      if (type === "bath") {
        slab(427, 85, 112, 73, 1, 54, white, 6);
        slab(434, 91, 98, 60, 55, 2, "#bad3d2", 14);
      } else if (type === "basin") {
        slab(x, y, w, d, 1, 80, white, 3);
        slab(315, 348, 32, 30, 81, 2, "#c5d2d1", 15);
      } else if (type === "toilet") {
        slab(514, 275, 24, 58, 1, 68, white, 3);
        slab(461, 280, 58, 48, 1, 43, white, 29);
      }
    }
  }
}
