// Fixed overhead equipment. All coordinates are in cm. The screen drops
// between the front edge of the desks and the study chairs.
export const screen = { x: 416, y: 78, w: 177, h: 99.56, bottom: 100 };
export const lens = { x: 416, y: 290, z: 203 };
// The original north-wall preset stores "up" / "down" in existing plans.
export function projectionSettings(value) {
  if (value?.side === "south")
    return {
      screen: { ...screen, x: 356, y: 300 },
      lens: { ...lens, x: 356, y: 88 },
      direction: -1,
      mode: value.mode,
    };
  return { screen, lens, direction: 1, mode: value };
}
export function toggleProjection(value) {
  const mode = projectionSettings(value).mode === "down" ? "up" : "down";
  return value?.side ? { ...value, mode } : mode;
}
export function seatEye(sofa, side) {
  const angle = (sofa.r * Math.PI) / 180;
  const [w, d] = sofa.r % 180 ? [sofa.d, sofa.w] : [sofa.w, sofa.d];
  const delta = sofa.w * (side === "left" ? -0.23 : 0.23);
  return [
    sofa.x + w / 2 - delta * Math.cos(angle),
    sofa.y + d / 2 - delta * Math.sin(angle),
    108,
  ];
}

// Target the middle of the display, accounting for its support and rotation.
export function displayTarget(items, projection) {
  if (projection) {
    const { screen } = projectionSettings(projection);
    return [screen.x, screen.y, screen.bottom + screen.h / 2];
  }
  const tv = items.find((f) => f.type === "tv" || f.type === "screen");
  if (!tv) return null;
  const [w, d] = tv.r % 180 ? [tv.d, tv.w] : [tv.w, tv.d];
  const angle = (tv.r * Math.PI) / 180;
  const offset = tv.d * (tv.type === "screen" ? 0.17 : 0.062);
  return [
    tv.x + w / 2 - offset * Math.sin(angle),
    tv.y + d / 2 + offset * Math.cos(angle),
    tv.h * (tv.type === "screen" ? 0.775 : 1.97),
  ];
}

export function addProjection(g, value) {
  const { screen, lens, direction, mode } = projectionSettings(value);
  const { x, y, w, h, bottom } = screen;
  g.origin();
  const { box } = g;
  box(x, y, 228, w + 14, 10, 10, "#ecebe5", 2);
  for (const dx of [-76, 76]) box(x + dx, y, 238, 6, 6, 2, "#777975");
  box(lens.x, lens.y + direction * 15, 211, 5, 5, 29, "#969792");
  box(lens.x, lens.y + direction * 15, 197, 30, 23, 13, "#faf9f5", 2);
  box(lens.x, lens.y + direction * 2, lens.z - 4, 9, 6, 8, "#292e31", 2);
  box(
    lens.x,
    lens.y - direction,
    lens.z - 2.5,
    5,
    1,
    5,
    mode === "down" ? "#d2eeed" : "#50595a",
    1,
  );
  if (mode !== "down") return;
  box(x, y, bottom - 3, w + 6, 1, 231 - bottom, "#28302f");
  box(x, y, bottom - 5, w + 8, 3, 3, "#404848", 1);
  // A simple projected landscape gives the eye a clear picture boundary.
  const color = (hex) => [hex >> 16, (hex >> 8) & 255, hex & 255];
  const point = (u, v, z) => [
    x + direction * (u - 0.5) * w,
    y + direction * z,
    bottom + v * h,
    1,
  ];
  function strip(u0, u1, v0, v1, base, z, c) {
    const a = point(u0, v0, z),
      b = point(u1, v1, z),
      l = point(u0, base, z),
      r = point(u1, base, z);
    g.faces.push([a, b, l, c], [l, r, b, c]);
  }
  const mix = (a, b, t) => color(a).map((n, i) => n + (color(b)[i] - n) * t);
  for (let i = 0; i < 80; i++) {
    const t = i / 80;
    const col =
      t < 0.38
        ? mix(0x135969, 0xf8ba87, t / 0.38)
        : mix(0xffbb7e, 0x355485, (t - 0.38) / 0.62);
    strip(0, 1, (i + 1) / 80, (i + 1) / 80, t, 1, col);
  }
  const sun = (a) =>
    point(0.64 + 0.056 * Math.cos(a), 0.57 + 0.1 * Math.sin(a), 1.25);
  for (let i = 0; i < 48; i++) {
    g.faces.push([
      point(0.64, 0.57, 1.25),
      sun((i * Math.PI) / 24),
      sun(((i + 1) * Math.PI) / 24),
      color(0xffefb5),
    ]);
  }
  const ranges = [
    [0.6, 0.53, 0.57, 0.5, 0.59, 0.49, 0.43, 0.4, 0.49, 0.44, 0.52, 0.46, 0.62],
    [
      0.69, 0.54, 0.51, 0.48, 0.41, 0.45, 0.39, 0.37, 0.4, 0.35, 0.46, 0.53,
      0.58,
    ],
    [
      0.53, 0.48, 0.43, 0.41, 0.37, 0.33, 0.32, 0.35, 0.37, 0.4, 0.43, 0.39,
      0.54,
    ],
  ];
  ranges.forEach((peaks, i) => {
    for (let k = 0; k < peaks.length - 1; k++)
      strip(
        k / 12,
        (k + 1) / 12,
        peaks[k],
        peaks[k + 1],
        0.37 - i * 0.035,
        1.6 + i * 0.35,
        color([0x846a79, 0x495374, 0x1f4355][i]),
      );
  });
  for (let i = 0; i < 14; i++) {
    const radius = 0.006 + (i % 4) * 0.006,
      cy = 0.29 - 0.016 * i,
      mid = 0.64 + Math.sin(i * 5) * 0.014;
    strip(mid - radius, mid + radius, cy, cy, cy - 0.005, 1.6, color(0xffd295));
  }
}
