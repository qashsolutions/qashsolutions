// Turns flat drawings into lit clouds of points, one object per industry.
// Each shape is a stack of parts in a 92 by 96 box centered on (46, 48). A part is drawn flat, then puffed up:
// `r` is how far in from its edge it keeps rising, `k` how strongly, `z` how far forward it sits.
const TAU = Math.PI * 2;

const blade = (turn) => (c) => {
  c.translate(46, 48);
  c.rotate(turn);
  c.moveTo(3, -5);
  c.bezierCurveTo(10, -24, 26, -34, 33, -20);
  c.bezierCurveTo(36, -12, 24, -2, 5, 4);
};
// Tilts each blade, so one edge catches the light.
const pitch = (turn) => (x, y) => {
  const a = Math.atan2(y - 48, x - 46) - turn + 0.75;
  return Math.sin(a) * Math.hypot(x - 46, y - 48) * 0.42;
};
const petal = (turn, long, wide) => (c) => {
  c.translate(46, 76);
  c.rotate(turn);
  c.moveTo(0, 0);
  c.bezierCurveTo(-wide, -long * 0.3, -wide * 0.8, -long * 0.72, 0, -long);
  c.bezierCurveTo(wide * 0.8, -long * 0.72, wide, -long * 0.3, 0, 0);
};
const crease = (turn) => (x, y) => {
  const across = (x - 46) * Math.cos(turn) + (y - 76) * Math.sin(turn);
  return -2.4 * Math.exp(-((across / 1.5) ** 2));
};
const lotus = [[0, 62, 17, 9], [-0.5, 58, 16, 6], [0.5, 58, 16, 6], [-0.98, 52, 14, 3], [0.98, 52, 14, 3], [-1.42, 44, 11, 0], [1.42, 44, 11, 0]];
const heart = (c) => {
  c.moveTo(46, 86);
  c.bezierCurveTo(30, 72, 6, 56, 6, 34);
  c.bezierCurveTo(6, 8, 38, 6, 46, 26);
  c.bezierCurveTo(54, 6, 86, 8, 86, 34);
  c.bezierCurveTo(86, 56, 62, 72, 46, 86);
};

export const SHAPES = {
  fan: {
    spin: 0.5,
    parts: [
      { draw: (c) => { c.arc(46, 48, 43, 0, TAU); c.arc(46, 48, 37.5, 0, TAU, true); }, r: 3, k: 1.6 },
      ...[0, 1, 2, 3, 4].map((i) => ({ draw: blade((i * TAU) / 5), r: 2.5, k: 1, z: 2, relief: pitch((i * TAU) / 5) })),
      { draw: (c) => c.arc(46, 48, 8.5, 0, TAU), r: 8.5, k: 0.8, z: 14 },
    ],
  },
  bulb: {
    parts: [
      {
        draw: (c) => {
          c.moveTo(35, 70);
          c.bezierCurveTo(35, 58, 17, 53, 17, 32);
          c.bezierCurveTo(17, -7, 75, -7, 75, 32);
          c.bezierCurveTo(75, 53, 57, 58, 57, 70);
        },
        r: 26, k: 0.8,
      },
      { draw: (c) => c.roundRect(34, 72, 24, 15, 4), r: 11, k: 0.9, relief: (x, y) => Math.sin((y - 72) * 1.26 + (x - 46) * 0.06) * 1.7 },
      { draw: (c) => c.roundRect(40, 88, 12, 5, 2.5), r: 6, k: 0.8 },
      {
        draw: (c) => [[51, 13], [34, 36], [44, 36], [39, 55], [58, 29], [48, 29]].forEach(([x, y]) => c.lineTo(x, y)),
        r: 3, k: 1.8, z: 24, bright: true,
      },
    ],
  },
  tap: {
    parts: [
      { stroke: 13, draw: (c) => { c.moveTo(24, 82); c.lineTo(24, 46); c.bezierCurveTo(24, 22, 66, 20, 67, 50); }, r: 6.5, k: 1 },
      { draw: (c) => c.roundRect(59, 47, 16, 7, 2), r: 7, k: 1, z: 1 },
      { draw: (c) => c.roundRect(11, 80, 26, 8, 3), r: 8, k: 1, z: 1 },
      { stroke: 5, draw: (c) => { c.moveTo(34, 29); c.lineTo(34, 12); }, r: 2.5, k: 1.2, z: 3 },
      { stroke: 7, draw: (c) => { c.moveTo(20, 10); c.lineTo(48, 10); }, r: 3.5, k: 1.2, z: 5 },
      {
        draw: (c) => { c.moveTo(67, 60); c.bezierCurveTo(70, 68, 77, 73, 77, 80); c.arc(67, 80, 10, 0, Math.PI); c.bezierCurveTo(57, 73, 64, 68, 67, 60); },
        r: 10, k: 1, bright: true,
      },
    ],
  },
  lotus: {
    parts: [
      ...lotus.map(([turn, long, wide, z]) => ({ draw: petal(turn, long, wide), r: 11, k: 0.62, z: z * 1.6, relief: crease(turn) })),
      { stroke: 2.4, draw: (c) => { c.moveTo(14, 84); c.quadraticCurveTo(46, 94, 78, 84); }, r: 1.2, k: 1.5, z: 4 },
    ],
  },
  heart: {
    parts: [
      { draw: heart, r: 24, k: 0.82 },
      {
        stroke: 3.4,
        draw: (c) => [[2, 45], [26, 45], [32, 38], [39, 45], [44, 45], [49, 24], [56, 63], [61, 45], [90, 45]].forEach(([x, y]) => c.lineTo(x, y)),
        r: 1.7, k: 1.8, z: 24, bright: true,
      },
    ],
  },
  boat: {
    parts: [
      { stroke: 1.8, draw: (c) => { c.moveTo(48, 1); c.lineTo(48, 55); }, r: 0.9, k: 1.4, z: 2 },
      { draw: (c) => { c.moveTo(46, 3); c.bezierCurveTo(36, 18, 20, 34, 11, 49); c.quadraticCurveTo(30, 52.5, 46, 50); }, r: 14, k: 0.7, z: 1 },
      { draw: (c) => { c.moveTo(51, 9); c.bezierCurveTo(66, 20, 76, 34, 83, 48.5); c.quadraticCurveTo(64, 51.5, 51, 49); }, r: 12, k: 0.75, z: 3 },
      { draw: (c) => { c.moveTo(6, 53); c.quadraticCurveTo(46, 57, 90, 51); c.bezierCurveTo(82, 62, 70, 67, 48, 67); c.bezierCurveTo(26, 67, 12, 63, 6, 53); }, r: 9, k: 1.2, z: 3 },
    ],
  },
  keel: {
    parts: [
      { draw: (c) => { c.moveTo(34, 60); c.lineTo(62, 60); c.bezierCurveTo(59, 68, 57, 78, 57, 90); c.lineTo(44, 90); c.bezierCurveTo(43, 80, 40, 68, 34, 60); }, r: 7, k: 0.8, z: 2, bright: true },
      { draw: (c) => c.ellipse(47, 90.5, 18, 4.8, 0, 0, TAU), r: 5.4, k: 1.3, z: 4, bright: true },
    ],
  },
  home: {
    parts: [
      { draw: (c) => c.rect(63, 12, 9, 22), r: 2, k: 1.2, z: -2 },
      { draw: (c) => c.rect(14, 42, 64, 47), r: 2, k: 1 },
      { draw: (c) => { c.moveTo(46, 7); c.lineTo(88, 43); c.lineTo(83, 48); c.lineTo(46, 17); c.lineTo(9, 48); c.lineTo(4, 43); }, r: 3.6, k: 1.3, z: 7 },
      { draw: (c) => { c.moveTo(46, 17); c.lineTo(76, 42); c.lineTo(16, 42); }, r: 2, k: 1 },
      { draw: (c) => c.arc(46, 32, 5, 0, TAU), r: 2.5, k: 1.2, z: 4, bright: true },
      { draw: (c) => c.roundRect(21, 53, 19, 19, 1), r: 2, k: 1.4, z: 4, bright: true, relief: (x, y) => (Math.abs(x - 30.5) < 0.8 || Math.abs(y - 62.5) < 0.8 ? -6 : 0) },
      { draw: (c) => c.roundRect(52, 53, 17, 36, 1), r: 3, k: 1.4, z: 4, bright: true },
      { draw: (c) => c.rect(8, 88, 76, 4), r: 2, k: 1.4, z: 8 },
    ],
  },
  gear: {
    parts: [
      {
        draw: (c) => {
          for (let i = 0; i < 10; i++) {
            const a = (i * TAU) / 10;
            for (const [turn, far] of [[-0.2, 33], [-0.13, 43], [0.13, 43], [0.2, 33]]) c.lineTo(46 + Math.cos(a + turn) * far, 48 + Math.sin(a + turn) * far);
          }
          c.closePath();
          c.moveTo(68, 48);
          c.arc(46, 48, 22, 0, TAU, true);
        },
        r: 5, k: 1.3,
      },
      { draw: (c) => { c.arc(46, 48, 17, 0, TAU); c.moveTo(53, 48); c.arc(46, 48, 7, 0, TAU, true); }, r: 5, k: 1.5, z: 6, bright: true },
    ],
  },
  crates: {
    parts: [[5, 49, 40, 40], [48, 49, 40, 40], [27, 7, 40, 40]].flatMap(([x, y, w, h], i) => [
      { draw: (c) => c.roundRect(x, y, w, h, 2), r: 3, k: 1.4, z: i === 2 ? 4 : 0 },
      { draw: (c) => c.rect(x + w / 2 - 4, y, 8, h * 0.45), r: 2, k: 1.4, z: i === 2 ? 9 : 5, bright: true },
      { draw: (c) => c.roundRect(x + 5, y + h - 12, 12, 7, 1), r: 2, k: 1.4, z: i === 2 ? 9 : 5 },
    ]),
  },
  shop: {
    parts: [
      { draw: (c) => c.rect(10, 38, 72, 50), r: 2, k: 1 },
      { draw: (c) => c.rect(6, 86, 80, 5), r: 2.5, k: 1.4, z: 5 },
      { draw: (c) => c.roundRect(17, 50, 32, 27, 1), r: 2, k: -2.4, z: -1, relief: (x, y) => (Math.abs(x - 33) < 0.8 || Math.abs(y - 60) < 0.8 ? 5 : 0) },
      { draw: (c) => c.roundRect(56, 49, 19, 38, 1), r: 3, k: 1.4, z: 3, bright: true },
      { draw: (c) => c.arc(71, 69, 1.7, 0, TAU), r: 1.7, k: 2, z: 9 },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({
        draw: (c) => {
          const top = 14 + i * (64 / 6);
          const low = 4 + i * 14;
          c.moveTo(top, 12); c.lineTo(top + 64 / 6, 12); c.lineTo(low + 14, 34);
          c.arc(low + 7, 34, 7, 0, Math.PI);
        },
        r: 5, k: 1.1, z: i % 2 ? 9 : 4, relief: (x, y) => (y - 12) * 0.35, bright: i % 2 === 1,
      })),
    ],
  },
};

// Two-pass chamfer distance to the edge of the silhouette.
export function distanceField(inside, W, H) {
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

const RES = 3; // field cells per unit
const W = 92 * RES;
const H = 96 * RES;

export function buildShape({ parts }, count) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const top = new Float32Array(W * H).fill(-1e6); // the front-most surface at each cell
  const glow = new Uint8Array(W * H);
  for (const { draw, stroke, r, k, z = 0, relief, bright } of parts) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.scale(RES, RES);
    ctx.beginPath();
    draw(ctx);
    if (stroke) {
      ctx.lineWidth = stroke;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fill();
    }
    const alpha = ctx.getImageData(0, 0, W, H).data;
    const inside = new Uint8Array(W * H);
    for (let i = 0; i < inside.length; i++) inside[i] = alpha[i * 4 + 3] > 127 ? 1 : 0;
    const dist = distanceField(inside, W, H);
    for (let i = 0; i < inside.length; i++) {
      if (!inside[i]) continue;
      const d = Math.min(dist[i] / RES, r);
      const height = z + Math.sqrt(r * r - (r - d) ** 2) * k + (relief ? relief((i % W) / RES, Math.floor(i / W) / RES) * Math.min(1, d / 2) : 0);
      if (height > top[i]) {
        top[i] = height;
        glow[i] = bright ? 1 : 0;
      }
    }
  }

  // An even scatter that is the same on every visit.
  const out = new Float32Array(count * 8);
  let n = 0;
  for (let i = 1; n < count; i++) {
    const x = 1 + ((i * 0.7548776662466927) % 1) * (W - 3);
    const y = 1 + ((i * 0.5698402909980532) % 1) * (H - 3);
    const at = Math.floor(y) * W + Math.floor(x);
    if (top[at] < -1e5) continue;
    const h = (j) => (top[j] < -1e5 ? top[at] - 3 : top[j]);
    const nx = ((h(at - 1) - h(at + 1)) * RES) / 2 + (glow[at] ? 0.9 : 0);
    const ny = ((h(at - W) - h(at + W)) * RES) / 2 - (glow[at] ? 0.5 : 0);
    const l = Math.hypot(nx, ny, 1);
    const loose = Math.random() < 0.06 ? Math.random() ** 2 : 0;
    const drift = (Math.random() - 0.5) * loose * 34;
    out.set([x / RES + drift, y / RES + (Math.random() - 0.5) * loose * 34, top[at] - 6 + drift, nx / l, ny / l, 1 / l, Math.random(), loose], n * 8);
    n++;
  }
  return out; // 8 floats per point: position, normal, random, loose
}
