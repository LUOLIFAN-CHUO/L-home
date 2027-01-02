// Drawing 20267. The origin is the upper left wall centre, in cm.
// Build this floor separately so its geometry stays out of the public demo.
export const partition = [271, 430, 8, 378];
export const walls = [
  [-7, -7, 235, 14],
  [308, -7, 249, 14],
  [-7, 0, 14, 822],
  [543, 0, 14, 822],
  [-28, -16, 97, 72],
  [520, -16, 66, 72],
  [-28, 775, 83, 65],
  [525, 775, 61, 65],
  [0, 808, 55, 14],
  [271, 779, 8, 43],
  [458, 808, 92, 14],
  [215, 7, 9, 262],
  [306, 88, 40, 8],
  [306, 7, 8, 81],
  [306, 96, 8, 50],
  [306, 220, 8, 53],
  [300, 291, 8, 101],
  [415, 80, 8, 87],
  [415, 247, 8, 20],
  [415, 261, 128, 8],
  [415, 331, 8, 11],
  [353, 340, 190, 8],
  [271, 388, 90, 8],
  [271, 396, 8, 34],
  [353, 348, 8, 82],
  [279, 422, 264, 8],
  [0, 835, 6, 73],
  [544, 835, 6, 73],
  [0, 908, 550, 6],
];
export const fixtures = [
  [155, 7, 60, 262, "kitchen"],
  [314, 7, 101, 81, "closet"],
  [415, 7, 128, 73, "shaft"],
  [306, 96, 109, 244, "wash"],
  [308, 340, 45, 48, "basin"],
  [423, 80, 120, 181, "bath"],
  [423, 269, 120, 71, "toilet"],
  [279, 396, 74, 26, "closet"],
  [361, 348, 182, 74, "closet"],
  [58, 840, 80, 38, "ac"],
];
export const clearances = [
  [215, 269, 85, 109],
  [295, 430, 58, 60],
  [361, 430, 182, 60],
  [55, 808, 403, 14],
  partition,
];
export const bounds = { left: 7, right: 543, top: 7, bottom: 908 };
export const frame = { x: -90, y: -114, w: 730, h: 1154 };
export const walk = {
  leftEdge: 0,
  cols: 551,
  rows: 909,
  startX: 264,
  startY: 49,
  // Keep the bedroom independent, with the right leaf of the living room slider open.
  extra: [
    partition,
    [55, 808, 108, 14],
    [280, 808, 178, 14],
    [295, 292, 5, 90],
  ],
  arrived: (x, y) => y >= 860 && x < 271,
};
