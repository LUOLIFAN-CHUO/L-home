import { triangle } from "../render.js";
import { column } from "../measured.js";

// The sun projects along the length of the room, through the balcony doors.
// Store the nearest X at a fixed point on the window plane. One map per room.
function daylight(faces) {
  const width = 1600,
    height = 960;
  const map = new Float32Array(width * height).fill(-Infinity);
  const project = ([x, y, z]) => [
    2 * (y + 0.24 * x + 90),
    2 * (z - 0.32 * x + 300),
    x,
  ];
  for (const [a, b, c] of faces) {
    if (Math.min(a[0], b[0], c[0]) >= 806) continue;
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
  return (x, y, z) => {
    if (x < 0 || x > 806) return 0;
    const u = Math.round(2 * (y + 0.24 * x + 90)),
      v = Math.round(2 * (z - 0.32 * x + 300));
    const p = v * width + u;
    const bias = x + 4;
    return (
      ((map[p] < bias) +
        (map[p + 2] < bias) +
        (map[p - 2] < bias) +
        (map[p + 2 * width] < bias) +
        (map[p - 2 * width] < bias)) *
      0.2
    );
  };
}

// Shared indexed positions and packed surface colours keep the moving frame
// independent of allocation-heavy model construction.
function mesh(faces) {
  const ids = new Map(),
    xyz = [],
    indices = [],
    colors = [];
  const materials = {
    oak: 1,
    cloth: 2,
    light: 3,
    print: 4,
    drape: 5,
    walnut: 6,
    linen: 7,
    globe: 8,
  };
  for (const [a, b, c, [r, g, blue, material]] of faces) {
    for (const p of [a, b, c]) {
      if (!ids.has(p)) {
        ids.set(p, ids.size);
        xyz.push(p[0], p[1], p[2], p[3]);
      }
      indices.push(ids.get(p));
    }
    const kind = materials[material] || 0;
    colors.push(r | (g << 8) | (blue << 16) | (kind << 24));
  }
  return {
    world: new Float32Array(xyz),
    ids: new Uint32Array(indices),
    colors: new Uint32Array(colors),
  };
}

const near = 3;
function intersect(a, b) {
  const t = (near - a[2]) / (b[2] - a[2]);
  return [
    a[0] + t * (b[0] - a[0]),
    a[1] + t * (b[1] - a[1]),
    near,
    a[3] + t * (b[3] - a[3]),
  ];
}

// A triangle is covered by a horizontal span between its long edge and
// one of its short edges. Interpolate reciprocal depth and light / depth.
function raster(frame, p, q, r, color) {
  const { W, H, depth, pigment, light } = frame;
  if (p[1] > q[1]) {
    const s = p;
    p = q;
    q = s;
  }
  if (q[1] > r[1]) {
    const s = r;
    r = q;
    q = s;
  }
  if (p[1] > q[1]) {
    const s = p;
    p = q;
    q = s;
  }
  const start = Math.max(0, Math.ceil(p[1])),
    end = Math.min(H, Math.ceil(r[1]));
  if (start >= end) return;
  const dy = r[1] - p[1],
    dx = (r[0] - p[0]) / dy;
  const span = q[0] - p[0] - dx * (q[1] - p[1]);
  if (Math.abs(span) < 0.00001) return;
  const dz = (r[2] - p[2]) / dy,
    dl = (r[3] - p[3]) / dy;
  const zx = (q[2] - p[2] - dz * (q[1] - p[1])) / span;
  const lx = (q[3] - p[3] - dl * (q[1] - p[1])) / span;
  const before = (q[0] - p[0]) / (q[1] - p[1]),
    after = (r[0] - q[0]) / (r[1] - q[1]);
  for (let y = start; y < end; y++) {
    const t = y - p[1],
      a = p[0] + t * dx;
    const b = y < q[1] ? p[0] + t * before : q[0] + (y - q[1]) * after;
    const left = Math.max(0, Math.ceil(Math.min(a, b))),
      right = Math.min(W, Math.ceil(Math.max(a, b)));
    let z = p[2] + dz * t + zx * (left - a),
      l = p[3] + dl * t + lx * (left - a);
    for (
      let i = y * W + left, last = y * W + right;
      i < last;
      i++, z += zx, l += lx
    ) {
      if (z <= depth[i]) continue;
      depth[i] = z;
      light[i] = l;
      pigment[i] = color;
    }
  }
}

function buffer(W, H) {
  return {
    W,
    H,
    depth: new Float32Array(W * H),
    light: new Float32Array(W * H),
    pigment: new Uint32Array(W * H),
    image: new ImageData(W, H),
  };
}

// A blurred top-down footprint anchors the furniture even while walking.
function floorShade(faces) {
  const w = 1280,
    h = 448;
  const mask = new Float32Array(w * h),
    sat = new Int32Array(w * h);
  const project = ([x, y]) => [x + 430, y + 28, 1];
  for (const [a, b, c] of faces) {
    if (Math.min(a[2], b[2], c[2]) > 114 || Math.max(a[2], b[2], c[2]) < 2)
      continue;
    triangle(project(a), project(b), project(c), null, null, mask, w, h);
  }
  for (let i = w; i < mask.length; i++)
    sat[i] = sat[i - w] + sat[i - 1] - sat[i - w - 1] + mask[i];
  mask.fill(0);
  const avg = (i, r) =>
    (sat[i + r + r * w] +
      sat[i - r - r * w] -
      sat[i + r - r * w] -
      sat[i - r + r * w]) /
    (4 * r * r);
  for (let i = 26 * w; i < mask.length - 26 * w; i++)
    mask[i] = 0.12 * avg(i, 25) + 0.07 * avg(i, 10) + 0.06 * avg(i, 4);
  return mask;
}

// Sample both sides of a pixel so a receding flat wall doesn't cast a
// shadow on itself. Estimate at reduced resolution and filter between cells.
function contact({ depth, W, H }, focal) {
  const stride = Math.ceil(W / 3) + 1;
  const ao = new Float32Array(stride * (Math.ceil(H / 3) + 1));
  for (let y = 0; y < H; y += 3) {
    for (let x = 0; x < W; x += 3) {
      const i = y * W + x;
      if (!depth[i]) continue;
      const z = 1 / depth[i],
        radius = Math.min(84, (focal * 18) / z);
      let shadow = 0;
      for (let k = 0; k < 12; k++) {
        const r = 0.05 + (k * k) / 144,
          angle = k * 2.4 + ((x ^ y) % 7) * 0.43;
        const dx = Math.round(radius * r * Math.cos(angle)),
          dy = Math.round(radius * r * Math.sin(angle));
        if (
          x < Math.abs(dx) ||
          x + Math.abs(dx) >= W ||
          y < Math.abs(dy) ||
          y + Math.abs(dy) >= H
        )
          continue;
        const offset = dy * W + dx;
        const a = z - 1 / depth[i + offset],
          b = z - 1 / depth[i - offset];
        const amount = (t) =>
          Math.max(-1, Math.min(1, t / (r * 22))) *
          Math.max(0, 1 - Math.abs(t) * 0.016);
        shadow += Math.max(0, amount(a) + amount(b) - 0.08);
      }
      ao[(y / 3) * stride + x / 3] = Math.min(0.44, shadow * 0.039);
    }
  }
  const smooth = ao.slice();
  for (let i = stride + 1; i < ao.length - stride - 1; i++) {
    smooth[i] =
      (ao[i] * 4 + ao[i - 1] + ao[i + 1] + ao[i - stride] + ao[i + stride]) / 8;
  }
  return (x, y) => {
    const i = Math.floor(y / 3) * stride + Math.floor(x / 3),
      u = (x % 3) / 3,
      v = (y % 3) / 3;
    return (
      (1 - v) * (smooth[i] + u * (smooth[i + 1] - smooth[i])) +
      v *
        (smooth[i + stride] + u * (smooth[i + stride + 1] - smooth[i + stride]))
    );
  };
}

function skyline(out, j, angle, up, night) {
  const sky = Math.max(0, Math.min(1, up * 2 + 0.1));
  let r = 255 - sky * 114,
    g = 245 - sky * 41,
    b = 221 + sky * 24;
  if (
    up <
    0.038 + 0.024 * Math.cos(angle * 20) + 0.009 * Math.sin(angle * 53)
  ) {
    r = 186;
    g = 205;
    b = 209;
  }
  if (
    up <
    0.004 + 0.023 * Math.cos(angle * 25 + 1) + 0.004 * Math.sin(angle * 87)
  ) {
    r = 149;
    g = 180;
    b = 185;
  }
  const block = Math.floor(angle * 24),
    level = -0.047 + 0.035 * Math.sin(8 * block);
  if (up < level) {
    const pane =
      (((angle * 146) % 1) + 1) % 1 > 0.5 && ((level - up) * 107) % 1 > 0.42;
    r = pane ? 162 : 229;
    g = pane ? 184 : 222;
    b = pane ? 190 : 207;
  }
  out[j] = night ? r * 0.12 : r;
  out[j + 1] = night ? g * 0.18 : g;
  out[j + 2] = night ? b * 0.29 : b;
}

const tone = new Uint8Array(768);
for (let k = 0; k < tone.length; k++)
  tone[k] = k < 206 ? k : Math.round(255 - 49 * Math.exp((206 - k) / 49));
function shade(frame, eye, focal, sun, floor, fast, [lx, ly, lz], print) {
  const lampOn = eye.lampOn !== false;
  const { depth, light, pigment, image, W, H } = frame;
  const out = image.data;
  const ao = fast ? null : contact(frame, focal);
  const c = Math.cos(eye.yaw),
    s = Math.sin(eye.yaw),
    cp = Math.cos(eye.pitch),
    sp = Math.sin(eye.pitch);
  for (let y = 0, i = 0; y < H; y++) {
    const v = (H / 2 - y) / focal,
      along = cp - v * sp,
      up = sp + v * cp;
    for (let x = 0; x < W; x++, i++) {
      const u = (x - W / 2) / focal;
      const inv = depth[i],
        j = i * 4;
      out[j + 3] = 255;
      if (!inv) {
        skyline(out, j, eye.yaw + Math.atan2(u, along), up, eye.night);
        continue;
      }
      const dist = 1 / inv;
      const X = eye.x + (c * along - u * s) * dist,
        Y = eye.y + (s * along + u * c) * dist,
        Z = eye.z + up * dist;
      let col = pigment[i];
      let kind = col >>> 24;
      if (kind === 8 && !lampOn) {
        // The unlit paper diffuser reflects the room light.
        col = (col & 255) === 255 ? 0xdcebf0 : 0xb5c6d0;
        kind = 0;
      }
      if (kind === 4) {
        const { image, left, top, width, height } = print;
        const along = Y - left;
        const px = Math.min(
          image.width - 1,
          Math.max(0, Math.floor((along * image.width) / width)),
        );
        const py = Math.min(
          image.height - 1,
          Math.max(0, Math.floor(((top - Z) * image.height) / height)),
        );
        const k = 4 * (py * image.width + px);
        col =
          image.data[k] | (image.data[k + 1] << 8) | (image.data[k + 2] << 16);
      }
      const daylight = 0.91 + Math.min(0.205, Math.max(0, X + 50) * 0.00029);
      let lamp = lampOn
        ? 1 / (1 + ((X - lx) ** 2 + (Y - ly) ** 2 + (Z - lz) ** 2) / 5500)
        : 0;
      // The pier shades the pillow from the window-side lamp.
      if (lx > column && Y < 113.99) {
        const crossing = lx + (X - lx) * ((ly - 114) / (ly - Y));
        lamp *=
          0.2 + 0.8 * Math.max(0, Math.min(1, (column + 8 - crossing) / 16));
      }
      let sunlit = eye.night ? 0 : sun(X, Y, Z);
      let l = (light[i] * dist * 0.75 + 0.25) * daylight;
      if (Z < 2)
        l *= 1 - floor[Math.round(X + 430) + 1280 * Math.round(Y + 28)];
      // Diffuse daylight through the unprinted linen backing.
      if (kind === 7) l = 0.62 * l + 0.4;
      if (ao) {
        l *= 1 - ao(x, y);
        const n = (Math.imul(i ^ (i >>> 9), 15485863) & 255) / 255 - 0.5;
        if (kind === 7) {
          // Irregular warp and weft, softened when the weave is far away.
          const warp = Y * 3.6 + 0.2 * Math.sin(Z * 0.5);
          const weft = Z * 3 + 0.15 * Math.sin(Y * 0.7);
          const yarn = (v) => {
            const id = Math.floor(v);
            const thread =
              (Math.imul(id * id + 13 * id, 15485863) >>> 24) / 128 - 1;
            return thread + 0.5 * Math.cos(2 * Math.PI * v);
          };
          const detail = Math.min(1, focal / (dist * 6));
          l *= 1 + 0.12 * n + detail * 0.045 * (yarn(warp) + yarn(weft));
        } else if (kind === 6) {
          const cross =
            X +
            0.5 * Math.sin(0.11 * Y + X * 0.2) +
            0.13 * Math.sin(Y * 0.4 + X);
          const knot = Math.sin(X * 0.61 + 0.7) * Math.sin(Y * 0.17);
          const grain =
            cross + Z + 0.4 * Math.sin(cross * 1.35) + 1.2 * knot ** 6;
          l *=
            0.98 -
            0.25 * knot ** 10 +
            0.1 * Math.sin(grain * 1.7) +
            0.07 * Math.sin(grain * 6.3) +
            0.05 * Math.sin(cross * 13.8) +
            0.12 * n;
        } else if (kind === 1) {
          const a =
            (X > 302 && X < 343 && Z > 92 && Z < 99 ? X : Y) +
            Z +
            Math.sin(X * 0.07 + Y * 0.065) * 0.68;
          l *=
            1 +
            0.025 * Math.sin(a * 2) +
            0.018 * Math.sin(4.6 * a + Math.sin(X * 0.12)) +
            0.038 * n;
        } else l *= 1 + n * (kind === 2 || kind === 5 ? 0.105 : 0.024);
      }
      // Diffuse bounce from an optional concealed strip over the wardrobe.
      if (eye.cove && X < 665) {
        const end = Math.max(0, Math.abs(X - 582) - 70);
        const distance = end ** 2 + (Y - 340) ** 2 + (Z - 232) ** 2;
        lamp +=
          (eye.night ? 0.72 : 0.45) *
          (0.65 / (1 + distance / 1200) + 0.46 / (1 + distance / 12500));
      }
      if (eye.night) {
        const globe = kind === 8;
        const warm = X > 665 ? 0 : lamp * l;
        const ambient = l * (X > 665 ? 0.55 : 1);
        out[j] =
          tone[
            ((col & 255) * (globe ? 1.4 : ambient * 0.28 + warm * 1.42)) | 0
          ];
        out[j + 1] =
          tone[
            (((col >> 8) & 255) *
              (globe ? 1.11 : ambient * 0.31 + warm * 0.92)) |
              0
          ];
        out[j + 2] =
          tone[
            (((col >> 16) & 255) * (globe ? 1 : ambient * 0.39 + warm * 0.48)) |
              0
          ];
        continue;
      }
      // Diffuse light through the off-white weave, retaining a little warmth.
      if (kind === 5 || kind === 7) {
        l += sunlit * 0.085 + lamp * 0.15;
        sunlit *= 0.1;
        lamp *= 0.2;
      }
      const fill =
        kind === 3 || kind === 8
          ? 1.15
          : l * (0.93 + 0.07 * Math.min(1, Z / 72));
      out[j] = tone[((col & 255) * (fill + sunlit * 0.38 + lamp * 0.34)) | 0];
      out[j + 1] =
        tone[(((col >> 8) & 255) * (fill + sunlit * 0.28 + lamp * 0.2)) | 0];
      out[j + 2] =
        tone[(((col >> 16) & 255) * (fill + sunlit * 0.17 + lamp * 0.08)) | 0];
    }
  }
}

export function renderer(canvas, faces) {
  const lamp = faces.lamp;
  const ctx = canvas.getContext("2d", { alpha: false });
  const { world, ids, colors } = mesh(faces);
  const sun = daylight(faces),
    floor = floorShade(faces);
  const points = Array.from({ length: world.length / 4 }, () => [0, 0, 0, 0]);
  const flags = new Uint8Array(points.length);
  const buffers = [];
  return (eye, fast = false) => {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const scale = Math.min(
      Math.max(1.3, devicePixelRatio),
      Math.sqrt((fast ? 192000 : 1800000) / (width * height)),
    );
    const W = Math.max(1, Math.round(width * scale)),
      H = Math.max(1, Math.round(height * scale));
    const key = fast ? 1 : 0;
    if (buffers[key]?.W !== W || buffers[key]?.H !== H)
      buffers[key] = buffer(W, H);
    const frame = buffers[key];
    frame.depth.fill(0);
    const c = Math.cos(eye.yaw),
      s = Math.sin(eye.yaw),
      cp = Math.cos(eye.pitch),
      sp = Math.sin(eye.pitch);
    const focal = eye.wide
      ? Math.min(W * 0.45, H * 0.58)
      : Math.min(Math.max(H * 0.77, W * 0.44), W * 0.82);
    function project(p) {
      const inv = 1 / p[2];
      p[0] = W / 2 + p[0] * inv * focal;
      p[1] = H / 2 - p[1] * inv * focal;
      p[2] = inv;
      p[3] *= inv;
      return p;
    }
    for (let i = 0, j = 0; i < points.length; i++, j += 4) {
      const p = points[i],
        x = world[j] - eye.x,
        y = world[j + 1] - eye.y,
        z = world[j + 2] - eye.z;
      const forward = x * c + y * s;
      p[0] = y * c - x * s;
      p[1] = z * cp - forward * sp;
      p[2] = forward * cp + z * sp;
      p[3] = world[j + 3];
      if (p[2] < near) {
        flags[i] = 16;
        continue;
      }
      project(p);
      flags[i] =
        (p[0] < 0 ? 1 : p[0] >= W ? 2 : 0) | (p[1] < 0 ? 4 : p[1] >= H ? 8 : 0);
    }
    // Only triangles straddling the camera's near plane need clipping.
    const cameraPoint = (id) => {
      const p = points[id];
      return flags[id] === 16
        ? p
        : [
            (p[0] - W / 2) / (focal * p[2]),
            (H / 2 - p[1]) / (focal * p[2]),
            1 / p[2],
            p[3] / p[2],
          ];
    };
    for (let i = 0, k = 0; i < ids.length; i += 3, k++) {
      const a = ids[i],
        b = ids[i + 1],
        d = ids[i + 2];
      if (flags[a] & flags[b] & flags[d]) continue;
      if (!((flags[a] | flags[b] | flags[d]) & 16)) {
        raster(frame, points[a], points[b], points[d], colors[k]);
        continue;
      }
      const polygon = [];
      let prev = cameraPoint(d);
      for (const id of [a, b, d]) {
        const p = cameraPoint(id);
        if (prev[2] < near !== p[2] < near)
          polygon.push(project(intersect(prev, p)));
        if (p[2] >= near) polygon.push(points[id]);
        prev = p;
      }
      for (let n = 2; n < polygon.length; n++)
        raster(frame, polygon[0], polygon[n - 1], polygon[n], colors[k]);
    }
    shade(frame, eye, focal, sun, floor, fast, lamp, faces.print);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    ctx.putImageData(frame.image, 0, 0);
  };
}
