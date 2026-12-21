// The agent's body: a soft, moving drop of light. It swells warm when you speak and cool when the agent does.
import { program } from './points.js';

const VS = 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }';
const FS = `
precision highp float; varying vec2 v; uniform float t, you, it, busy;
float wave(vec3 p){
  return sin(p.x*2.1 + t*.9)*sin(p.y*2.4 - t*.7)*.5 + sin(p.z*3.1 + p.x*1.7 + t*1.1)*.3 + sin(p.y*4.3 + p.z*2.2 - t*1.6)*.2;
}
float swell(){ return .1 + you*.2 + it*.2 + busy*.05; }
float field(vec3 p){ return length(p) - .7 - wave(p*1.6)*swell(); }
void main(){
  vec3 eye = vec3(v*1.08, 2.), dir = vec3(0., 0., -1.);
  float far = 0., near = 9.; bool hit = false; vec3 p;
  for (int i = 0; i < 34; i++) {
    p = eye + dir*far; float d = field(p); near = min(near, d);
    if (d < .004) { hit = true; break; }
    far += d*.7; if (far > 3.4) break;
  }
  vec3 warm = vec3(1., .5, .34), cool = vec3(.6, .85, 1.), night = vec3(.1, .07, .09);
  vec3 c = vec3(0.); float a = 0.;
  if (hit) {
    vec2 e = vec2(.01, 0.);
    vec3 n = normalize(vec3(field(p+e.xyy)-field(p-e.xyy), field(p+e.yxy)-field(p-e.yxy), field(p+e.yyx)-field(p-e.yyx)));
    float rim = pow(1. - max(n.z, 0.), 2.);
    float key = max(dot(n, normalize(vec3(-.55, .7, .6))), 0.);
    float side = smoothstep(-.8, .8, n.x*.8 - n.y*.5 + wave(p*2.4)*.6 + it*.7 - you*.7);
    vec3 skin = mix(warm, cool, side);
    c = night + skin*(.34 + .55*key) + skin*rim*.95 + vec3(1., .95, .92)*pow(key, 26.)*.8;
    a = 1.;
  }
  float halo = (hit ? 0. : 1.)*exp(-max(near, 0.)*11.)*(.42 + you*.4 + it*.4);
  c += mix(warm, cool, smoothstep(-.6, .6, v.x - v.y))*halo; a = max(a, halo*.7);
  gl_FragColor = vec4(c*max(a, step(.001, halo)), a);
}`;

// `level` returns how loud each side is, from 0 to 1, and whether the agent is thinking.
export function startBlob(canvas, { reduced, level }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return canvas.classList.add('no-gl');
  const drop = program(gl, VS, FS);
  gl.useProgram(drop.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(drop.at.a);
  gl.vertexAttribPointer(drop.at.a, 2, gl.FLOAT, false, 0, 0);
  let you = 0;
  let it = 0;
  let busy = 0;
  const draw = (now) => {
    const now2 = level();
    you += (now2.you - you) * 0.2;
    it += (now2.it - it) * 0.2;
    busy += ((now2.busy ? 1 : 0) - busy) * 0.08;
    gl.uniform1f(drop.un.t, reduced ? 2 : now / 1000);
    gl.uniform1f(drop.un.you, Math.min(1, you * 1.8));
    gl.uniform1f(drop.un.it, Math.min(1, it * 1.8));
    gl.uniform1f(drop.un.busy, busy);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (reduced) return draw(0);
  let frame = 0;
  const loop = (now) => {
    draw(now);
    frame = document.hidden ? 0 : requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { if (!frame && !document.hidden) loop(performance.now()); });
  loop(performance.now());
}
