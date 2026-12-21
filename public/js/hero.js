import { buildBust } from './bust.js';

const POINT_VS = `
attribute vec3 a_pos; attribute vec3 a_nor; attribute vec2 a_rnd;
uniform vec2 u_res; uniform vec3 u_place; uniform vec2 u_turn; uniform float u_time, u_dpr, u_in;
varying vec3 v_col; varying float v_a;
void main(){
  vec3 p = a_pos - vec3(46., 48., 0.);
  float loose = a_rnd.y;
  p.x += sin(u_time*.35 + a_rnd.x*40.)*loose*5. - (1.-u_in)*(18.+60.*a_rnd.x);
  p.y += cos(u_time*.28 + a_rnd.x*70.)*loose*5. + (1.-u_in)*(a_rnd.x-.5)*50.;
  p.y += sin(u_time*.9)*.25*smoothstep(30.,60.,p.y);
  float cy=cos(u_turn.x), sy=sin(u_turn.x), cx=cos(u_turn.y), sx=sin(u_turn.y);
  mat3 ry = mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
  mat3 rx = mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
  vec3 q = rx*(ry*p); vec3 n = normalize(rx*(ry*a_nor));
  float persp = 1. + q.z*.0032;
  vec2 s = u_place.xy + q.xy*u_place.z*persp;
  gl_Position = vec4(s.x/u_res.x*2.-1., 1.-s.y/u_res.y*2., 0., 1.);
  float key  = max(dot(n, normalize(vec3(.72,-.42,.42))), 0.);
  float back = max(dot(n, normalize(vec3(-.85,-.25,.2))), 0.);
  float edge = pow(1.-max(n.z,0.), 2.2);
  float scan = smoothstep(.965,1.,sin(p.y*.045 - u_time*.7))*.35;
  vec3 warm = vec3(1.,.53,.38), hot = vec3(1.,.86,.76), cool = vec3(.62,.84,1.);
  v_col = mix(warm, hot, pow(key,3.)*.9)*(.07 + key*1.05 + edge*.12) + cool*(back*.42 + edge*back*.6) + warm*scan;
  v_a = (.92 - loose*.55)*u_in*(1.-smoothstep(38.,64.,p.y)*.75);
  gl_PointSize = max(1., u_place.z*persp*u_dpr*(.36 + .2*key)*(1.+loose*.7));
}`;
const POINT_FS = `
precision mediump float; varying vec3 v_col; varying float v_a;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.2,d)*v_a; gl_FragColor=vec4(v_col*a, a*.55); }`;

// One path function shared by the threads and the signals that run along them.
// Left of the glass every thread is straight. Right of it, the tangle.
const PATH = `
uniform vec2 u_res; uniform vec4 u_from; uniform vec2 u_to; uniform float u_slab, u_time, u_amp, u_rows;
vec2 path(float t, float id, float chip, float r){
  float y0 = u_from.y + u_from.w*(id-.5);
  float y1 = u_to.y + (chip-(u_rows-1.)*.5)*u_from.z/u_rows + (r-.5)*u_from.z/u_rows*.3;
  float x = mix(u_from.x, u_to.x, t);
  float calm = u_from.y + u_from.z*.86*(id-.5);
  float y = mix(y0, calm, smoothstep(0.,.42,t));
  y = mix(y, y1, smoothstep(.52,1.,t));
  float w = smoothstep(u_slab, u_slab + u_amp*1.1, x)*(1.-smoothstep(.86,1.,t));
  float s = r*6.283, tm = u_time*.16;
  float dy = sin(t*17.+s*3.+tm)*.55 + sin(t*31.+s*7.-tm*1.4)*.38 + sin(t*9.-s*5.+tm*.6)*.5;
  float dx = cos(t*23.+s*4.+tm)*.5 + sin(t*37.-s*2.)*.3;
  return vec2(x + dx*w*u_amp*.55, y + dy*w*u_amp*1.25);
}`;
const LINE_VS = `
attribute vec4 a_line; ${PATH} varying vec4 v_c; uniform float u_in;
void main(){
  float t=a_line.x; vec2 s = path(t,a_line.y,a_line.z,a_line.w);
  gl_Position = vec4(s.x/u_res.x*2.-1., 1.-s.y/u_res.y*2., 0., 1.);
  float past = smoothstep(u_slab-20., u_slab+20., s.x);
  vec3 c = mix(mix(vec3(1.,.55,.4), vec3(1.,.82,.74), smoothstep(.1,.45,t)), vec3(.6,.76,.9), past);
  float a = mix(.42, .3, past)*smoothstep(.0,.12,t)*smoothstep(t-.1,t+.05,u_in*1.2);
  v_c = vec4(c*a, a*.4);
}`;
const LINE_FS = `precision mediump float; varying vec4 v_c; void main(){ gl_FragColor=v_c; }`;
const SIGNAL_VS = `
attribute vec4 a_line; ${PATH} varying vec4 v_c; uniform float u_dpr, u_in;
void main(){
  float speed = .035 + .03*fract(a_line.w*13.7);
  float t = 1. - fract(a_line.x + u_time*speed);
  vec2 s = path(t,a_line.y,a_line.z,a_line.w);
  gl_Position = vec4(s.x/u_res.x*2.-1., 1.-s.y/u_res.y*2., 0., 1.);
  float past = smoothstep(u_slab-20., u_slab+20., s.x);
  vec3 c = mix(vec3(1.,.72,.58), vec3(.78,.92,1.), past);
  float a = smoothstep(.02,.14,t)*(1.-smoothstep(.95,1.,t))*u_in;
  v_c = vec4(c*a, a*.6);
  gl_PointSize = mix(4.2,2.8,past)*u_dpr;
}`;
const SIGNAL_FS = `
precision mediump float; varying vec4 v_c;
void main(){ float d=length(gl_PointCoord-.5); gl_FragColor = v_c*smoothstep(.5,.1,d); }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const at = {};
  const un = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) {
    const { name } = gl.getActiveAttrib(p, i);
    at[name] = gl.getAttribLocation(p, name);
  }
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    un[name] = gl.getUniformLocation(p, name);
  }
  return { p, at, un };
}

export function startHero(root) {
  const canvas = root.querySelector('canvas');
  const slab = root.querySelector('.slab');
  const chips = [...root.querySelectorAll('.chip')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return root.classList.add('no-gl');

  const small = innerWidth < 1024;
  const points = buildBust(small ? 15000 : 30000);
  const threads = small ? 36 : 60;
  const seg = small ? 150 : 220;
  const lineData = [];
  const signalData = [];
  for (let i = 0; i < threads; i++) {
    const id = i / (threads - 1);
    const chip = Math.min(chips.length - 1, Math.floor(id * chips.length));
    const r = Math.random();
    for (let k = 0; k < seg; k++) lineData.push(k / seg, id, chip, r, (k + 1) / seg, id, chip, r);
    for (let k = 0; k < 4; k++) signalData.push(Math.random(), id, chip, r);
  }
  const buffer = (data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return b;
  };
  const bust = { ...program(gl, POINT_VS, POINT_FS), b: buffer(points), n: points.length / 8 };
  const lines = { ...program(gl, LINE_VS, LINE_FS), b: buffer(lineData), n: lineData.length / 4 };
  const signals = { ...program(gl, SIGNAL_VS, SIGNAL_FS), b: buffer(signalData), n: signalData.length / 4 };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let L = {};
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function layout() {
    const w = root.clientWidth;
    const h = root.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (w < 1024) {
      const textEnd = root.querySelector('.hero-copy').getBoundingClientRect().bottom - root.getBoundingClientRect().top;
      const top = textEnd + 30;
      const vh = h - top - 20;
      const u = Math.min(vh / 104, w / 118);
      L = { w, h, u, cx: w * 0.23, cy: top + 50 * u, band: vh * 0.94, cyT: top + vh * 0.48, x1: w - 100, min: w * 0.5, max: w - 126, amp: w * 0.12 };
    } else {
      const u = Math.min(h / 112, w / 178);
      const title = root.querySelector('h1');
      const titleEnd = title.getBoundingClientRect().left + parseFloat(getComputedStyle(title).fontSize) * 5.3;
      const cx = Math.max(w * 0.488, titleEnd + 31 * u);
      L = { w, h, u, cx, cy: h * 0.115 + 52 * u, band: h * 0.68, cyT: h * 0.52, x1: w - Math.max(128, w * 0.095), amp: w * 0.055 };
      L.min = cx + 36 * u;
      L.max = L.x1 - 74;
    }
    chips.forEach((chip, i) => {
      const y = L.cyT + ((i - (chips.length - 1) / 2) * L.band) / chips.length;
      chip.style.transform = `translate(${L.x1}px, ${y}px) translateY(-50%)`;
    });
    slab.style.top = `${L.cyT - L.band * 0.56}px`;
    slab.style.height = `${L.band * 1.12}px`;
  }

  // 0 = everything tangled, 1 = everything straight. Set by dragging, the keyboard or scrolling.
  let target = 0.34;
  let clear = reduced ? target : -0.25;
  let touched = false;
  const setTarget = (v) => {
    target = Math.max(0, Math.min(1, v));
    slab.setAttribute('aria-valuenow', Math.round(target * 100));
    slab.setAttribute('aria-valuetext', `${Math.round(target * 100)}% untangled`);
  };
  let grab = null;
  slab.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX, v: target };
    touched = true;
    root.classList.add('touched');
    slab.setPointerCapture(e.pointerId);
  });
  slab.addEventListener('pointermove', (e) => {
    if (grab) { setTarget(grab.v + (e.clientX - grab.x) / (L.max - L.min)); if (reduced) draw(); }
  });
  const drop = () => { grab = null; };
  slab.addEventListener('pointerup', drop);
  slab.addEventListener('pointercancel', drop);
  slab.addEventListener('keydown', (e) => {
    const move = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, Home: -1, End: 1 }[e.key];
    if (move === undefined) return;
    e.preventDefault();
    touched = true;
    setTarget(target + move);
    if (reduced) draw();
  });
  addEventListener('scroll', () => {
    if (touched) return;
    setTarget(0.34 + Math.min(1, scrollY / (innerHeight * 0.6)) * 0.66);
    if (reduced) draw();
  }, { passive: true });

  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  if (!reduced) addEventListener('pointermove', (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  const bind = (prog, stride, attrs) => {
    gl.useProgram(prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, prog.b);
    for (const loc of Object.values(prog.at)) gl.enableVertexAttribArray(loc);
    for (const [name, size, offset] of attrs) {
      if (prog.at[name] !== undefined) gl.vertexAttribPointer(prog.at[name], size, gl.FLOAT, false, stride * 4, offset * 4);
    }
  };

  const begun = performance.now();
  function draw(now = begun + 9000) {
    const time = reduced ? 9 : (now - begun) / 1000;
    const enter = reduced ? 1 : 1 - (1 - Math.min(1, time / 2.2)) ** 3;
    clear += (target - clear) * (reduced ? 1 : grab ? 0.35 : 0.045);
    tx += (mx - tx) * 0.04;
    ty += (my - ty) * 0.04;
    const slabX = L.min + (L.max - L.min) * Math.max(0, clear);
    slab.style.transform = `translateX(${slabX}px) translateX(-50%)`;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const from = [L.cx + 8 * L.u, L.cyT - 6 * L.u, L.band, 34 * L.u];
    for (const [prog, mode] of [[lines, gl.LINES], [signals, gl.POINTS]]) {
      bind(prog, 4, [['a_line', 4, 0]]);
      gl.uniform2f(prog.un.u_res, L.w, L.h);
      gl.uniform4f(prog.un.u_from, ...from);
      gl.uniform2f(prog.un.u_to, L.x1, L.cyT);
      gl.uniform1f(prog.un.u_slab, L.min + (L.max - L.min) * clear);
      gl.uniform1f(prog.un.u_time, time);
      gl.uniform1f(prog.un.u_amp, L.amp);
      gl.uniform1f(prog.un.u_rows, chips.length);
      gl.uniform1f(prog.un.u_in, enter);
      if (prog.un.u_dpr) gl.uniform1f(prog.un.u_dpr, dpr);
      gl.drawArrays(mode, 0, prog.n);
    }
    bind(bust, 8, [['a_pos', 3, 0], ['a_nor', 3, 3], ['a_rnd', 2, 6]]);
    gl.uniform2f(bust.un.u_res, L.w, L.h);
    gl.uniform3f(bust.un.u_place, L.cx, L.cy, L.u);
    gl.uniform2f(bust.un.u_turn, -0.2 + tx * 0.22 + Math.sin(time * 0.3) * 0.035, 0.1 + ty * 0.07);
    gl.uniform1f(bust.un.u_time, time);
    gl.uniform1f(bust.un.u_dpr, dpr);
    gl.uniform1f(bust.un.u_in, enter);
    gl.drawArrays(gl.POINTS, 0, bust.n);
  }

  let visible = true;
  let raf = 0;
  const loop = (now) => {
    draw(now);
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf && !reduced && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(root);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(() => { layout(); if (reduced) draw(); }).observe(root);
  layout();
  setTarget(target);
  root.classList.add('ready');
  if (reduced) draw();
  else wake();
}
