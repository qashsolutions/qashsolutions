// The list of industries on the home page. One cloud of points turns into the object for whichever is chosen.
import { pointVS, program } from './points.js';
import { SHAPES, buildShape } from './shapes.js';

// This section is light, so the shaded side is ink and the lit side is coral.
const DAY_FS = `
precision mediump float; varying vec3 v_col; varying float v_a;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.2,d)*v_a; vec3 c=mix(vec3(.17,.2,.3), vec3(.93,.36,.2), smoothstep(.12,.75,v_col.r)); gl_FragColor=vec4(c*a, a); }`;

const COUNT = innerWidth < 1024 ? 11000 : 20000;

export function startTrades({ reduced }) {
  const section = document.getElementById('industries');
  const links = [...section.querySelectorAll('[data-shape]')];
  const box = document.getElementById('trade-shape');
  const canvas = box.querySelector('canvas');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return box.classList.add('no-gl');

  const cloud = program(gl, pointVS(true), DAY_FS);
  const buffers = {};
  const bufferFor = (name) => {
    if (!buffers[name]) {
      buffers[name] = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
      gl.bufferData(gl.ARRAY_BUFFER, buildShape(SHAPES[name], COUNT), gl.STATIC_DRAW);
    }
    return buffers[name];
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let from = links[0].dataset.shape;
  let to = from;
  let next = null;
  let mix = 1;
  let last = 0;
  let frame = 0;
  let seen = false;
  let chosen = false;
  const begun = performance.now();

  function show(link) {
    links.forEach((l) => l.classList.toggle('on', l === link));
    next = link.dataset.shape;
    if (reduced) { from = to = next; draw(begun); }
  }

  function draw(now) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const time = (now - begun) / 1000;
    mix = Math.min(1, mix + Math.min(0.05, (now - last) / 1000) / 1.1);
    last = now;
    if (mix === 1 && next && next !== to) {
      from = to;
      to = next;
      mix = reduced ? 1 : 0;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(cloud.p);
    for (const loc of Object.values(cloud.at)) gl.enableVertexAttribArray(loc);
    const point = (name, size, offset) => gl.vertexAttribPointer(cloud.at[name], size, gl.FLOAT, false, 32, offset * 4);
    const a = bufferFor(from);
    const b = bufferFor(to);
    gl.bindBuffer(gl.ARRAY_BUFFER, a);
    point('a_pos', 3, 0); point('a_nor', 3, 3); point('a_rnd', 2, 6);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    point('b_pos', 3, 0); point('b_nor', 3, 3);
    const u = Math.min(w, h) / 108;
    gl.uniform2f(cloud.un.u_res, w, h);
    gl.uniform3f(cloud.un.u_place, w / 2, h / 2, u);
    gl.uniform2f(cloud.un.u_turn, reduced ? -0.25 : -0.2 + Math.sin(time * 0.5) * 0.38, 0.1);
    gl.uniform1f(cloud.un.u_time, time);
    gl.uniform1f(cloud.un.u_dpr, dpr);
    gl.uniform1f(cloud.un.u_in, 1);
    gl.uniform1f(cloud.un.u_spin, 0);
    gl.uniform1f(cloud.un.u_fade, 0);
    gl.uniform1f(cloud.un.u_mix, mix * mix * (3 - 2 * mix));
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }

  const loop = (now) => {
    draw(now);
    frame = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (reduced) return seen && draw(begun);
    if (!frame && seen && !document.hidden) frame = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }, { rootMargin: '120px' }).observe(section);
  new ResizeObserver(() => { if (reduced && seen) draw(begun); }).observe(box);
  document.addEventListener('visibilitychange', wake);

  for (const link of links) {
    for (const event of ['pointerenter', 'focus']) link.addEventListener(event, () => { chosen = true; show(link); });
  }
  // The business picked in the walkthrough is the one shown here.
  document.addEventListener('trade', (e) => {
    const link = links.find((l) => l.pathname.endsWith(`/${e.detail}`));
    if (link) { chosen = true; show(link); }
  });
  if (!reduced) {
    setInterval(() => {
      if (chosen || !seen || document.hidden) return;
      show(links[(links.findIndex((l) => l.classList.contains('on')) + 1) % links.length]);
    }, 3200);
  }
}
