// Revolve a ceramic profile of [radius, height, light] around the vertical axis.
export function revolve(g, x, y, z, profile, color, segments = 40) {
  let prev;
  for (const [r, h, light] of profile) {
    const ring = Array.from({ length: segments }, (_, i) => {
      const angle = (2 * i * Math.PI) / segments;
      const point = g.point(
        x + r * Math.cos(angle),
        y + r * Math.sin(angle),
        z + h,
      );
      point[3] = light + 0.08 * Math.cos(angle + 0.7);
      return point;
    });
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
