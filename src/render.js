// Small orthographic triangle renderer. Coordinates use cm, +Z is up.
// Rounded solids use horizontal rings, with interpolated light at each vertex.
const tau = 2 * Math.PI;
export function geometry() {
  const faces = [];
  let ox = 0,
    oy = 0,
    cos = 1,
    sin = 0;
  function origin(x = 0, y = 0, r = 0) {
    ox = x;
    oy = y;
    cos = Math.cos((r * tau) / 360);
    sin = Math.sin((r * tau) / 360);
  }
  function box(
    x,
    y,
    z,
    w,
    d,
    h,
    color,
    r = 0,
    angle = 0,
    tilt = 0,
    material = null,
  ) {
    const a = (angle * tau) / 360,
      c = Math.cos(a),
      s = Math.sin(a),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const pigment = parseInt(color.slice(1), 16);
    const rgb = [pigment >> 16, (pigment >> 8) & 255, pigment & 255, material];
    const rx = Math.min(r, w / 2),
      ry = Math.min(r, d / 2),
      rz = Math.min(r, h / 2);
    const curved = rx > 0.01 && ry > 0.01,
      round = r >= Math.max(w, d) / 2;
    const steps = Math.max(w, d, h) < 14 ? (round ? 3 : 1) : round ? 6 : 3;
    function vertex(u, v, t, nx, ny, nz) {
      const vx = u * ct - t * st,
        vz = t * ct + u * st;
      const X = x + vx * c - v * s,
        Y = y + vx * s + v * c;
      const nn = nx * ct - nz * st,
        nZ = nz * ct + nx * st;
      const nX = (nn * c - ny * s) * cos - (nn * s + ny * c) * sin;
      const nY = (nn * c - ny * s) * sin + (nn * s + ny * c) * cos;
      const light =
        0.764 +
        0.226 * nZ -
        0.125 * nX +
        0.066 * nY +
        0.073 * Math.max(0, nZ * 0.85 - nX * 0.5 - nY * 0.15) ** 8;
      return [
        ox + X * cos - Y * sin,
        oy + X * sin + Y * cos,
        z + h / 2 + vz,
        light,
        u + t * 0.12,
        v + t,
      ];
    }
    // Flat parts have no bevels. Give each side a shared normal and
    // emit just two triangles instead of collapsed rings.
    if (!curved) {
      for (let axis = 0; axis < 3; axis++)
        for (const sign of [-1, 1]) {
          const normal = [0, 0, 0],
            size = [w / 2, d / 2, h / 2];
          normal[axis] = sign;
          const corners = [];
          for (const [p, q] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            const pos = normal.slice();
            pos[(axis + 1) % 3] = p;
            pos[(axis + 2) % 3] = q;
            corners.push(
              vertex(
                pos[0] * size[0],
                pos[1] * size[1],
                pos[2] * size[2],
                ...normal,
              ),
            );
          }
          const [a, b, c, last] = corners;
          faces.push([a, b, c, rgb], [a, c, last, rgb]);
        }
      return;
    }
    let prev;
    const layers =
      Math.max(w, d, h) < 14
        ? [-90, -40, 0, 0, 40, 90]
        : [-90, -55, -27, 0, 0, 27, 55, 90];
    for (let k = 0; k < layers.length; k++) {
      const b = (layers[k] * tau) / 360,
        sign = k < layers.length / 2 ? -1 : 1;
      const ring = [];
      for (let corner = 0; corner < 4; corner++)
        for (let j = 0; j <= steps; j++) {
          const theta = ((corner + j / steps) * tau) / 4;
          const xx = Math.cos(theta),
            yy = Math.sin(theta);
          const u =
            (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - rx) +
            rx * xx * Math.cos(b);
          const v =
            (corner < 2 ? 1 : -1) * (d / 2 - ry) + ry * yy * Math.cos(b);
          const t = sign * (h / 2 - rz) + rz * Math.sin(b);
          ring.push(
            vertex(u, v, t, xx * Math.cos(b), yy * Math.cos(b), Math.sin(b)),
          );
        }
      if (prev)
        for (let i = 0; i < ring.length; i++) {
          const next = (i + 1) % ring.length;
          faces.push(
            [prev[i], prev[next], ring[i], rgb],
            [ring[i], prev[next], ring[next], rgb],
          );
        }
      if (k === layers.length - 1 || k === 0) {
        const center = vertex(0, 0, (sign * h) / 2, 0, 0, sign);
        for (let i = 0; i < ring.length; i++)
          faces.push([center, ring[i], ring[(i + 1) % ring.length], rgb]);
      }
      prev = ring;
    }
  }
  function point(x, y, z) {
    return [ox + x * cos - y * sin, oy + x * sin + y * cos, z, 1];
  }
  return { box, origin, faces, point };
}
// Grain follows each board's local axes. Textile flecks are intentionally
// finer and weaker so that fabric reads as a solid colour at room scale.
function finish(kind, u, v) {
  const speck =
    Math.imul(Math.floor(u * 3.7), 374761393) ^
    Math.imul(Math.floor(v * 3.7), 668265263);
  const noise =
    (Math.imul(speck ^ (speck >>> 13), 1274126177) >>> 0) / 4294967296 - 0.5;
  if (kind === "cloth") return 1 + noise * 0.075;
  const phase =
    v +
    0.55 * Math.sin(u * 0.048 + v * 0.058) +
    0.24 * Math.sin(u * 0.142 + v * 0.38);
  return (
    1 +
    0.024 * Math.sin(phase * 1.8) +
    0.018 * Math.sin(phase * 5.1 + Math.sin(phase)) +
    0.018 * noise
  );
}

// A second depth buffer looks down from the balcony side. Cache it for
// camera changes and rebuild only when the scene geometry changes.
const shadows = new WeakMap();
function windowLight(faces) {
  if (shadows.has(faces)) return shadows.get(faces);
  const width = 1600,
    height = faces.ldk ? 1120 : 640;
  const map = new Float32Array(width * height).fill(-Infinity);
  const project = ([x, y, z]) => [x + 665 - 0.53 * z, y + 65 + 0.27 * z, z];
  for (const [a, b, c] of faces) {
    if (Math.max(a[2], b[2], c[2]) <= 1) continue;
    triangle(
      project(a),
      project(b),
      project(c),
      null,
      null,
      map,
      width,
      height,
    );
  }
  const samples = [];
  for (let k = 0; k < 20; k++) {
    const r = 1 + 11 * (k / 20) ** 1.5;
    samples.push([
      Math.round(Math.cos(k * 2.4) * r) +
        Math.round(Math.sin(k * 2.4) * r) * width,
      1.7 + r * 0.7,
    ]);
  }
  const shade = (x, y, z) => {
    const at =
      Math.round(x + 665 - 0.53 * z) + Math.round(y + 65 + 0.27 * z) * width;
    let n = 0;
    for (let k = 0; k < samples.length; k++) {
      const p = samples[k];
      if (map[at + p[0]] > z + p[1]) n++;
    }
    return n / samples.length;
  };
  shadows.set(faces, shade);
  return shade;
}

export function triangle(a, b, c, color, data, depth, W, H) {
  const bx = b[0] - a[0],
    by = b[1] - a[1],
    cx = c[0] - a[0],
    cy = c[1] - a[1];
  const det = bx * cy - cx * by;
  if (Math.abs(det) < 0.00001) return;
  const minX = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))),
    maxX = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0])));
  const minY = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))),
    maxY = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1])));
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const i = y * W + x;
      const u = ((x - a[0]) * cy - (y - a[1]) * cx) / det,
        v = ((y - a[1]) * bx - (x - a[0]) * by) / det;
      if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
      const z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
      if (z < depth[i]) continue;
      depth[i] = z;
      if (!data) continue;
      let l = a[3] + u * (b[3] - a[3]) + v * (c[3] - a[3]);
      if (color[3] && a[4] !== undefined) {
        l *= finish(
          color[3],
          a[4] + u * (b[4] - a[4]) + v * (c[4] - a[4]),
          a[5] + u * (b[5] - a[5]) + v * (c[5] - a[5]),
        );
      }
      for (let k = 0; k < 3; k++) data[i * 4 + k] = color[k] * l;
      data[i * 4 + 3] = 255;
    }
}
// Darken contact edges using neighbouring depths. Scale sampling to the model.
function contact(data, depth, W, H, radius) {
  const offsets = [];
  for (let j = 0; j < 24; j++) {
    const r = 1 + radius * (j / 24) ** 2;
    offsets.push([
      Math.round(Math.cos(j * 2.4) * r) + W * Math.round(Math.sin(j * 2.4) * r),
      r,
    ]);
  }
  for (let i = 0; i < depth.length; i++) {
    if (!data[4 * i + 3]) continue;
    let n = 0;
    for (let j = 0; j < offsets.length; j++) {
      const [off, r] = offsets[j];
      const delta = depth[i + off] - depth[i];
      if (delta > r * 1.5) n += Math.min(1, (delta - r * 1.5) / (r + 1));
    }
    const f = 1 - n * 0.024;
    for (let k = i * 4; k < i * 4 + 3; k++) data[k] *= f;
  }
}
export function draw(
  canvas,
  faces,
  {
    yaw = -0.55,
    pitch = 0.47,
    padding = 0.08,
    zoom = 1,
    panX = 0,
    panY = 0,
    fast = false,
    focusRoom = false,
  } = {},
) {
  const W = canvas.width,
    H = canvas.height,
    ctx = canvas.getContext("2d");
  const frame = ctx.createImageData(W, H),
    depth = new Float32Array(W * H).fill(-Infinity);
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  const pts = new Map();
  for (const face of faces)
    for (let i = 0; i < 3; i++) {
      const v = face[i];
      if (pts.has(v)) continue;
      const [x, y, z, l] = v,
        u = x * c - y * s,
        t = x * s + y * c,
        q = t * sp - z * cp;
      pts.set(v, [u, q, t * cp + z * sp, l, fast ? undefined : v[4], v[5]]);
      // Fit the main room, leaving the entry and balcony in the scene
      // so they are still visible when the user pans past the doorway.
      if (
        focusRoom &&
        faces.room &&
        (faces.ldk ? y < 340 || y > 822 : x < 0 || x > 677)
      )
        continue;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, q);
      y1 = Math.max(y1, q);
    }
  const scale =
    Math.min(W / (x1 - x0), H / (y1 - y0)) * (1 - padding * 2) * zoom;
  for (const p of pts.values()) {
    p[0] = (p[0] - (x0 + x1) / 2) * scale + W * (0.5 + panX) - 0.5;
    p[1] = (p[1] - (y0 + y1) / 2) * scale + H * (0.5 + panY) - 0.5;
    p[2] *= scale;
  }
  for (const [a, b, c, rgb] of faces)
    triangle(pts.get(a), pts.get(b), pts.get(c), rgb, frame.data, depth, W, H);
  if (!fast) {
    if (faces.room) {
      const shade = windowLight(faces);
      const offsetX = (x0 + x1) / 2 - (W * (0.5 + panX) - 0.5) / scale;
      const offsetY = (y0 + y1) / 2 - (H * (0.5 + panY) - 0.5) / scale;
      for (let i = 0; i < depth.length; i++) {
        if (depth[i] === -Infinity) continue;
        const u = (i % W) / scale + offsetX,
          q = Math.floor(i / W) / scale + offsetY;
        const t = q * sp + (depth[i] / scale) * cp,
          z = (depth[i] / scale) * sp - q * cp;
        const shadow = shade(u * c + t * s, t * c - u * s, z);
        frame.data[4 * i] *= 1.045 - shadow * 0.25;
        frame.data[4 * i + 1] *= 1.035 - shadow * 0.226;
        frame.data[4 * i + 2] *= 1.018 - shadow * 0.172;
      }
    }
    contact(frame.data, depth, W, H, Math.min(W, H) * 0.055);
  }
  ctx.putImageData(frame, 0, 0);
}

// Camera aimed at the screen from a seat. Clip each face against the near
// plane before dividing by depth, including large floor and wall triangles.
export function drawSeat(canvas, faces, eye, target) {
  const W = canvas.width,
    H = canvas.height,
    ctx = canvas.getContext("2d");
  const frame = ctx.createImageData(W, H),
    depth = new Float32Array(W * H).fill(-Infinity);
  const [dx, dy, dz] = target.map((a, i) => a - eye[i]);
  const ground = Math.hypot(dx, dy),
    distance = Math.hypot(ground, dz);
  const fx = dx / ground,
    fy = dy / ground,
    cos = ground / distance,
    sin = dz / distance;
  const focal = Math.min(W / 1.53, H / 1.04);
  const points = new Map();
  function camera(p) {
    if (points.has(p)) return points.get(p);
    const x = p[0] - eye[0],
      y = p[1] - eye[1],
      z = p[2] - eye[2],
      horizontal = x * fx + y * fy;
    const q = [
      y * fx - x * fy,
      horizontal * sin - z * cos,
      horizontal * cos + z * sin,
      p[3],
      p[4] ?? 0,
      p[5] ?? 0,
    ];
    points.set(p, q);
    return q;
  }
  function project([x, y, z, l, s, t]) {
    return [
      W / 2 + (x * focal) / z,
      H / 2 + (y * focal) / z,
      50000 / z,
      l,
      s,
      t,
    ];
  }
  for (const [a, b, c, rgb] of faces) {
    const vertices = [camera(a), camera(b), camera(c)];
    const polygon = [];
    for (let i = 0; i < 3; i++) {
      const v = vertices[i],
        prev = vertices[(i + 2) % 3];
      if (prev[2] >= 3 !== v[2] >= 3) {
        const t = (3 - prev[2]) / (v[2] - prev[2]);
        polygon.push(project(prev.map((n, j) => n + t * (v[j] - n))));
      }
      if (v[2] >= 3) polygon.push(project(v));
    }
    for (let i = 2; i < polygon.length; i++) {
      triangle(
        polygon[0],
        polygon[i - 1],
        polygon[i],
        rgb,
        frame.data,
        depth,
        W,
        H,
      );
    }
  }
  for (let i = 0; i < depth.length; i++) {
    if (frame.data[i * 4 + 3]) continue;
    frame.data.set([239, 235, 225, 255], i * 4);
  }
  ctx.putImageData(frame, 0, 0);
}
