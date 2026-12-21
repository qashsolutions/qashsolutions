// Turns a hand-drawn profile into a lit, three-dimensional cloud of points.
// Units: the head is about 65 units tall. x runs right (toward the face), y runs down, z faces the viewer.

const PROFILE = [
  [46, 3.5], [55, 5], [62.5, 9.5], [67.5, 16], [69.8, 23], [71.2, 28], [70.3, 31.5], [72, 35.5], [74.8, 40],
  [77, 43], [76.2, 45.4], [72.4, 47], [72.8, 49.2], [74.4, 51.2], [72.6, 53], [73.7, 55.4], [71.2, 58.2],
  [71.4, 61.5], [70.2, 65.3], [65.5, 67.6], [59, 68.6], [55.2, 71.5], [54, 77], [54.6, 83], [58.5, 88.5],
  [66, 93], [73, 98.5], [77, 106], [79, 116], [-8, 116], [-5, 104], [3, 96], [14, 90.5], [23, 86], [27.5, 79],
  [27.4, 71], [24, 63], [18.6, 54.5], [15.6, 44], [15.8, 32], [20, 19], [29, 8.6], [38, 4.4],
];
const RES = 3; // field cells per unit
const X0 = -14;
const Y0 = -4;
const W = 100 * RES;
const H = 124 * RES;

function outline(ctx) {
  const n = PROFILE.length;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => PROFILE[(i + k + n) % n]);
    if (i === 0) ctx.moveTo(p1[0], p1[1]);
    ctx.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
      p2[0], p2[1],
    );
  }
  ctx.closePath();
}

// Two-pass chamfer distance to the edge of the silhouette.
function distanceField(inside) {
  const d = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = inside[i] ? 1e6 : 0;
  const relax = (i, j, cost) => { if (d[j] + cost < d[i]) d[i] = d[j] + cost; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    relax(i, i - 1, 1); relax(i, i - W, 1); relax(i, i - W - 1, 1.414); relax(i, i - W + 1, 1.414);
  }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x;
    relax(i, i + 1, 1); relax(i, i + W, 1); relax(i, i + W + 1, 1.414); relax(i, i + W - 1, 1.414);
  }
  return d;
}

const bump = (x, y, cx, cy, rx, ry, h) => h * Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
const ring = (x, y, cx, cy, rx, ry, w, h) => {
  const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
  return h * Math.exp(-(((r - 1) / w) ** 2));
};

function relief(x, y) {
  let z = 0;
  z += bump(x, y, 66.5, 33.5, 4.2, 3, -3); // eye socket
  z += bump(x, y, 66.6, 34, 2.4, 1.5, 2.6); // eyelid
  z += bump(x, y, 66.4, 35.3, 2.6, 0.5, -1); // closed lash line
  z += bump(x, y, 66, 28.6, 5, 1.5, 1.3); // brow
  z += bump(x, y, 60, 42, 6, 3.6, 1.7); // cheekbone
  z += bump(x, y, 61, 51, 5, 5, -1.5); // hollow of the cheek
  z += bump(x, y, 71.5, 44.6, 2, 1.5, 1.2); // nostril wing
  z += bump(x, y, 69.6, 53, 1.6, 1.4, -0.9); // corner of the mouth
  z += ring(x, y, 42, 40, 3.5, 5.8, 0.26, 1.5); // ear rim
  z += bump(x, y, 43.2, 41, 1.5, 2.6, -0.9); // inside the ear
  z += ring(x, y, 42.6, 39.4, 1.9, 3.4, 0.3, 0.5); // inner fold
  z += bump(x, y, 42.4, 46.6, 1.6, 1.6, 0.9); // ear lobe
  const jaw = 66 - (66 - x) * 0.1 - Math.max(0, 52 - x) ** 1.5 * 0.42;
  if (x > 40 && x < 68) z += 1.5 * Math.exp(-(((y - jaw + 3) / 2.4) ** 2)); // jaw line
  return z;
}

export function buildBust(count) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.scale(RES, RES);
  ctx.translate(-X0, -Y0);
  outline(ctx);
  ctx.fill();
  const alpha = ctx.getImageData(0, 0, W, H).data;
  const inside = new Uint8Array(W * H);
  for (let i = 0; i < inside.length; i++) inside[i] = alpha[i * 4 + 3] > 127 ? 1 : 0;
  const dist = distanceField(inside);

  const depth = (x, y) => {
    const i = Math.round((y - Y0) * RES) * W + Math.round((x - X0) * RES);
    const d = (dist[i] ?? 0) / RES;
    if (d <= 0) return -1;
    const R = 25;
    const k = Math.min(d, R);
    const round = Math.sqrt(R * R - (R - k) ** 2) * 0.82;
    return round + relief(x, y) * Math.min(1, d / 3);
  };

  const out = [];
  const row = 0.62;
  const step = Math.sqrt((62 * 100) / count / row) * 0.62;
  const e = 0.7;
  for (let y = 2; y < 112; y += row) {
    const shift = (Math.random() - 0.5) * step;
    for (let x = -10; x < 82; x += step) {
      const px = x + shift + (Math.random() - 0.5) * step * 0.5;
      const z = depth(px, y);
      if (z < 0) continue;
      const fadeY = Math.max(0, (y - 84) / 28);
      const fadeBack = Math.max(0, (34 - px) / 44);
      if (Math.random() < fadeY ** 1.1 + fadeBack ** 1.6) continue;
      const zx = depth(px + e, y);
      const zy = depth(px, y + e);
      const zx0 = depth(px - e, y);
      const zy0 = depth(px, y - e);
      let nx = -((zx < 0 ? 0 : zx) - (zx0 < 0 ? 0 : zx0)) / (2 * e);
      let ny = -((zy < 0 ? 0 : zy) - (zy0 < 0 ? 0 : zy0)) / (2 * e);
      const l = Math.hypot(nx, ny, 1);
      nx /= l; ny /= l;
      // Loose points drift off the back of the head and the shoulders.
      const loose = Math.random() < 0.05 + fadeBack * 0.4 + fadeY * 0.25 ? Math.random() ** 2 : 0;
      out.push(px - loose * 26 * (0.3 + fadeBack), y + (Math.random() - 0.5) * loose * 16, z - 8, nx, ny, 1 / l, Math.random(), loose);
    }
  }
  return new Float32Array(out); // 8 floats per point
}
