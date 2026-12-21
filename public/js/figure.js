// Draws clouds of lit points on a canvas, only while it is on screen.
import { POINT_FS, pointVS, program } from './points.js';

export const buffer = (gl, data) => {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  return b;
};

// `clouds` holds named sets of points. `frame` runs for every picture and places them with put().
export function startFigure(canvas, clouds, { reduced, frame, setup }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const { p, at, un } = program(gl, pointVS(false), POINT_FS);
  const sets = Object.fromEntries(Object.entries(clouds).map(([name, points]) => [name, { b: buffer(gl, points), n: points.length / 8 }]));
  const extra = setup?.(gl);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const begun = performance.now();
  let last = begun;

  function draw(now) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const time = reduced ? 9 : (now - begun) / 1000;
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const put = (name, { x, y, u, turn = 0, tip = 0.08, spin = 0, shown = 1, cool = 0, fade = 0 }) => {
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, sets[name].b);
      for (const [attr, size, offset] of [['a_pos', 3, 0], ['a_nor', 3, 3], ['a_rnd', 2, 6]]) {
        gl.enableVertexAttribArray(at[attr]);
        gl.vertexAttribPointer(at[attr], size, gl.FLOAT, false, 32, offset * 4);
      }
      gl.uniform2f(un.u_res, w, h);
      gl.uniform3f(un.u_place, x, y, u);
      gl.uniform2f(un.u_turn, turn, tip);
      gl.uniform1f(un.u_time, time);
      gl.uniform1f(un.u_dpr, dpr);
      gl.uniform1f(un.u_in, shown);
      gl.uniform1f(un.u_spin, spin);
      gl.uniform1f(un.u_fade, fade);
      gl.uniform1f(un.u_cool, cool);
      gl.drawArrays(gl.POINTS, 0, sets[name].n);
    };
    frame({ gl, w, h, time, step, put, extra });
  }

  let seen = false;
  let raf = 0;
  const loop = (now) => {
    draw(now);
    raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (!seen || document.hidden) return;
    if (reduced) draw(performance.now());
    else if (!raf) raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }, { rootMargin: '100px' }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(wake).observe(canvas);
  return wake; // call it after a change, so the still picture is redrawn when motion is off
}
