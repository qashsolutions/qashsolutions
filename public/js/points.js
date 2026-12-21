export function program(gl, vs, fs) {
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

// The particle figures. With `morph`, each point travels between two figures as u_mix goes from 0 to 1.
export const pointVS = (morph) => `
attribute vec3 a_pos; attribute vec3 a_nor; attribute vec2 a_rnd;
${morph ? 'attribute vec3 b_pos; attribute vec3 b_nor; uniform float u_mix;' : ''}
uniform vec2 u_res; uniform vec3 u_place; uniform vec2 u_turn; uniform float u_time, u_dpr, u_in, u_spin, u_fade, u_cool;
varying vec3 v_col; varying float v_a;
void main(){
  ${morph ? `float m = smoothstep(a_rnd.x*.45, a_rnd.x*.45 + .55, u_mix), burst = m*(1.-m)*4.;
  vec3 p = mix(a_pos, b_pos, m) - vec3(46., 48., 0.);
  vec3 nor = normalize(mix(a_nor, b_nor, m) + vec3(0., 0., .001));
  p += burst*vec3(sin(a_rnd.x*91.)*16., cos(a_rnd.x*57.)*13., sin(a_rnd.x*33.)*22.);` : `vec3 p = a_pos - vec3(46., 48., 0.);
  vec3 nor = a_nor;`}
  float cs = cos(u_spin), ss = sin(u_spin);
  p.xy = mat2(cs, ss, -ss, cs)*p.xy; nor.xy = mat2(cs, ss, -ss, cs)*nor.xy;
  float loose = a_rnd.y;
  p.x += sin(u_time*.35 + a_rnd.x*40.)*loose*5. - (1.-u_in)*(18.+60.*a_rnd.x);
  p.y += cos(u_time*.28 + a_rnd.x*70.)*loose*5. + (1.-u_in)*(a_rnd.x-.5)*50.;
  p.y += sin(u_time*.9)*.25*smoothstep(30.,60.,p.y);
  float cy=cos(u_turn.x), sy=sin(u_turn.x), cx=cos(u_turn.y), sx=sin(u_turn.y);
  mat3 ry = mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
  mat3 rx = mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
  vec3 q = rx*(ry*p); vec3 n = normalize(rx*(ry*nor));
  float persp = 1. + q.z*.0032;
  vec2 s = u_place.xy + q.xy*u_place.z*persp;
  gl_Position = vec4(s.x/u_res.x*2.-1., 1.-s.y/u_res.y*2., 0., 1.);
  float key  = max(dot(n, normalize(vec3(.72,-.42,.42))), 0.);
  float back = max(dot(n, normalize(vec3(-.85,-.25,.2))), 0.);
  float edge = pow(1.-max(n.z,0.), 2.2);
  float scan = smoothstep(.965,1.,sin(p.y*.045 - u_time*.7))*.35;
  vec3 warm = vec3(1.,.53,.38), hot = vec3(1.,.86,.76), cool = vec3(.62,.84,1.);
  v_col = mix(warm, hot, pow(key,3.)*.9)*(.07 + key*1.05 + edge*.12) + cool*(back*.42 + edge*back*.6) + warm*scan;
  v_col = mix(v_col, v_col.bgr*vec3(.72,1.2,1.04), u_cool);
  v_a = (.92 - loose*.55)*u_in*(1.-smoothstep(38.,64.,p.y)*.75*u_fade);
  gl_PointSize = max(1., u_place.z*persp*u_dpr*(.36 + .2*key)*(1.+loose*.7));
}`;
export const POINT_FS = `
precision mediump float; varying vec3 v_col; varying float v_a;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.2,d)*v_a; gl_FragColor=vec4(v_col*a, a*.55); }`;
