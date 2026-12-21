// The top of the KEEL page: a boat that stays upright with its keel, and rolls over without it.
import { buffer, startFigure } from './figure.js';
import { program } from './points.js';
import { SHAPES, buildShape } from './shapes.js';

const SWELL = `
uniform vec2 u_res; uniform float u_time, u_level, u_rough;
float swell(float x, float back){
  float t = u_time;
  return u_rough*(sin(x*.0062 + t*.9 + back*4.)*.55 + sin(x*.0137 - t*1.25 + back*9.)*.3 + sin(x*.031 + t*1.9 - back*3.)*.12);
}`;
// a_at: across 0 to 1, row 0 (nearest) to 1 (horizon); rows below zero are under the water.
const LINE_VS = `
attribute vec2 a_at; ${SWELL} varying vec4 v_c;
void main(){
  float x = a_at.x*u_res.x, r = a_at.y, y; vec3 c; float a;
  if (r >= 0.) {
    float far = 1. - pow(1. - r, 1.7);
    y = u_level - far*u_res.y*.13 - swell(x, r)*(1. - far*.85);
    c = mix(vec3(.75,.9,1.), vec3(1.,.62,.47), r); a = mix(.75, .12, sqrt(r));
  } else {
    float d = -r;
    y = u_level + d*(u_res.y - u_level) - swell(x + d*300., d)*(1. - d)*.8;
    c = vec3(.45,.68,.88); a = .2*(1. - d);
  }
  a *= smoothstep(0., .3, a_at.x + .12);
  gl_Position = vec4(a_at.x*2.-1., 1.-y/u_res.y*2., 0., 1.);
  v_c = vec4(c*a, a);
}`;
const BODY_VS = `
attribute vec2 a_at; ${SWELL} varying vec4 v_c;
void main(){
  float x = a_at.x*u_res.x, y = mix(u_level - swell(x, 0.), u_res.y, a_at.y);
  gl_Position = vec4(a_at.x*2.-1., 1.-y/u_res.y*2., 0., 1.);
  float a = mix(.34, .0, a_at.y);
  v_c = vec4(vec3(.13,.24,.34)*a, a);
}`;
const FLAT_FS = 'precision mediump float; varying vec4 v_c; void main(){ gl_FragColor = v_c; }';
const ROWS = 15;
const DEEP = 7;
const SEG = 160;

export function startShip({ reduced }) {
  const root = document.getElementById('sea');
  const berth = document.getElementById('berth');
  const button = document.getElementById('keel-toggle');
  const state = document.getElementById('sea-state');
  const words = [button.textContent, state.textContent];
  const small = innerWidth < 1024;
  let keel = true;
  let heel = 0;
  let speed = 0;
  let held = 1;
  let rough = 1;

  const setup = (gl) => {
    const lines = [];
    for (let r = -DEEP; r < ROWS; r++) {
      const row = r < 0 ? r / (DEEP + 1) : r / (ROWS - 1);
      for (let k = 0; k < SEG; k++) lines.push(k / SEG, row, (k + 1) / SEG, row);
    }
    const body = [];
    for (let k = 0; k <= SEG; k++) body.push(k / SEG, 0, k / SEG, 1);
    return {
      lines: { ...program(gl, LINE_VS, FLAT_FS), b: buffer(gl, lines), n: lines.length / 2, mode: gl.LINES },
      body: { ...program(gl, BODY_VS, FLAT_FS), b: buffer(gl, body), n: body.length / 2, mode: gl.TRIANGLE_STRIP },
    };
  };

  const redraw = startFigure(root.querySelector('canvas'), {
    boat: buildShape(SHAPES.boat, small ? 11000 : 21000),
    keel: buildShape(SHAPES.keel, small ? 5000 : 9000),
  }, {
    reduced,
    setup,
    frame({ gl, w, h, time, step, put, extra }) {
      const box = berth.getBoundingClientRect();
      const top = box.top - root.getBoundingClientRect().top;
      const u = Math.min(box.height / 98, box.width / 80);
      const x = box.left + box.width / 2;
      const level = top + u * 60;
      const lean = keel ? 0 : 1.82;
      if (reduced) {
        heel = lean; held = keel ? 1 : 0; rough = 1;
      } else {
        // A weighted boat springs back. A boat with no keel rolls slowly and stays down.
        speed += ((lean - heel) * (keel ? 9 : 2.6) - speed * (keel ? 1.7 : 1.5)) * step;
        heel += speed * step;
        held += ((keel ? 1 : 0) - held) * Math.min(1, step * 3);
        rough += ((keel ? 1 : 2) - rough) * Math.min(1, step * 1.2);
      }
      const size = (small ? 10 : 15) * rough;
      const swell = (at) => size * (Math.sin(at * 0.0062 + time * 0.9) * 0.55 + Math.sin(at * 0.0137 - time * 1.25) * 0.3 + Math.sin(at * 0.031 + time * 1.9) * 0.12);
      const lift = swell(x);
      const slope = (swell(x - 60) - swell(x + 60)) / 120;
      const y = level - 12 * u - lift * 0.8;
      const enter = reduced ? 1 : 1 - (1 - Math.min(1, time / 1.8)) ** 3;
      const spin = heel + slope * 0.7;
      const turn = -0.42 + (reduced ? 0 : Math.sin(time * 0.35) * 0.1);
      const paint = ({ p, at, un, b, n, mode }) => {
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.enableVertexAttribArray(at.a_at);
        gl.vertexAttribPointer(at.a_at, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(un.u_res, w, h);
        gl.uniform1f(un.u_time, time);
        gl.uniform1f(un.u_level, level);
        gl.uniform1f(un.u_rough, size);
        gl.drawArrays(mode, 0, n);
      };
      // The hull is drawn over the top of the keel.
      put('keel', { x, y: y + (1 - held) * u * 34, u, turn, spin: spin * held, shown: Math.min(enter, held) });
      put('boat', { x, y: y + (1 - held) * u * 10, u, turn, spin, shown: enter, cool: 0.85 });
      paint(extra.body);
      paint(extra.lines);
    },
  });
  if (!redraw) root.classList.add('no-gl');

  button.addEventListener('click', () => {
    keel = !keel;
    if (!keel) speed = 1.2;
    root.dataset.keel = keel ? 'on' : 'off';
    button.textContent = keel ? words[0] : 'Put it back';
    state.textContent = keel ? words[1] : 'It guesses. It can’t tell who’s asking. Nobody can say what it did.';
    redraw?.();
  });
}
