// Plush fur: shell texturing. One geometry is drawn N times, each shell pushed out along the normal; strands are
// 3D-cell points on the base surface that taper with height. Colour per part comes from a GLSL pattern function.
import * as THREE from 'three';

export const LIGHT = {
  key: new THREE.Vector3(-0.55, 0.8, 0.5).normalize(),
  rim: new THREE.Vector3(0.65, 0.35, -0.7).normalize(),
  bg: new THREE.Color(0xf3e4c8),
  cam: new THREE.Vector3(),
};

const VS = `
uniform float uH, uFur, uDroop; varying vec3 vN, vW, vO; varying vec2 vUv;
void main(){
  vec3 n = normalize(normal);
  vec3 p = position + n * uH * uFur;
  vO = position; vUv = uv;
  vec4 w = modelMatrix*vec4(p,1.);
  w.y -= uH*uH*uFur*uDroop;
  vW = w.xyz; vN = normalize(mat3(modelMatrix)*n);
  gl_Position = projectionMatrix*viewMatrix*w; }`;

const FS = (pattern) => `
uniform float uH, uDens, uFurMask; uniform vec3 uKey, uRim, uBg, uCam;
uniform vec3 uHole0, uHole1, uHole2; uniform float uHoleR;
varying vec3 vN, vW, vO; varying vec2 vUv;
float h31(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float strand(vec3 p, float dens, out float rnd){
  vec3 q = p*dens; vec3 i = floor(q); float best = 9.; rnd = 0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 c = i+vec3(x,y,z); vec3 o = h33(c); float d = length(q-(c+o));
    if(d<best){ best=d; rnd=h31(c+7.1); } }
  return best; }
${pattern}
void main(){
  float r1, r2;
  float d1 = strand(vO, uDens, r1), d2 = strand(vO+3.7, uDens*1.4, r2);
  float len1 = .55+.45*r1, len2 = .35+.5*r2;
  float a = max(step(uH, len1)*step(d1, .6*pow(max(1.-uH/len1,0.),.55)+.09), step(uH, len2)*step(d2, .55*pow(max(1.-uH/len2,0.),.55)+.09));
  float dh = min(min(length(vO-uHole0), length(vO-uHole1)), length(vO-uHole2));
  a *= step(uH, mix(.3, 1.05, smoothstep(uHoleR*.55, uHoleR, dh)));
  if (uH < .001) a = 1.;
  if (a < .5) discard;
  vec3 deep, tip; pattern(vO, vUv, deep, tip);
  vec3 N = normalize(vN), V = normalize(uCam - vW);
  float pt = vn(vO*3.)*.5 + vn(vO*9.)*.5;
  vec3 c = mix(deep, tip, smoothstep(0., 1., uH)) * (.92 + .16*pt);
  float ao = mix(.5, 1., pow(uH, .6));
  float key = pow(clamp(dot(N, uKey)*.6+.4, 0., 1.), 1.3);
  float occ = mix(.6, 1., smoothstep(-.9, .2, N.y));
  float fill = clamp(dot(N, vec3(.3,-.2,.9))*.5+.5, 0., 1.)*.35;
  float rim = pow(1.-clamp(dot(N,V),0.,1.), 2.5) * clamp(dot(N, uRim)*.5+.5,0.,1.) * uH;
  vec3 col = c*ao*occ*(key*vec3(1.15,1.05,.95)*1.1 + fill*vec3(.8,.92,1.)) + c*.08*(1.-key) + rim*mix(tip, vec3(1.), .45)*.8;
  col += pow(1.-clamp(dot(N,V),0.,1.), 4.) * uBg * .22 * uH;
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

// make a fur object: returns a Group with SHELLS+1 meshes sharing one geometry
export function fur(geo, pattern, { shells = 40, len = 0.06, dens = 120, droop = 0.35, holes = [], holeR = 0.2 } = {}) {
  const g = new THREE.Group();
  const H = [0, 1, 2].map(i => holes[i] ? holes[i].clone() : new THREE.Vector3(99, 99, 99));
  const common = { uFur: { value: len }, uDens: { value: dens }, uDroop: { value: droop }, uKey: { value: LIGHT.key }, uRim: { value: LIGHT.rim }, uBg: { value: LIGHT.bg }, uCam: { value: LIGHT.cam },
    uHole0: { value: H[0] }, uHole1: { value: H[1] }, uHole2: { value: H[2] }, uHoleR: { value: holeR } };
  const fs = FS(pattern);
  for (let l = 0; l <= shells; l++) {
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: { ...common, uH: { value: l / shells } } });
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; g.add(mesh);
  }
  g.userData.common = common;
  return g;
}

// colour patterns (object space). Red panda palette.
const P_HEAD = `
const vec3 RUST_D = vec3(.50,.17,.07), RUST_T = vec3(.90,.42,.18);
const vec3 WHITE_D = vec3(.84,.79,.72), WHITE_T = vec3(1.,.98,.94);
const vec3 DARK_D = vec3(.13,.06,.04), DARK_T = vec3(.32,.16,.10);
float segd(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o); float fr = smoothstep(.15,.45,d.z);
  deep = RUST_D; tip = RUST_T;
  // dark underside
  float bel = smoothstep(-.32,-.62,d.y);
  deep = mix(deep, DARK_D, bel); tip = mix(tip, DARK_T, bel);
  // white muzzle, eyebrow spots, cheeks
  float w = smoothstep(.27,.2, length((d.xy-vec2(0.,-.04))*vec2(1.,1.3)))*fr;
  for (int s=-1; s<=1; s+=2){ float k=float(s);
    w = max(w, smoothstep(.10,.06, length(d.xy-vec2(.26*k,.50)))*fr);
    w = max(w, smoothstep(.20,.13, length((d.xy-vec2(.55*k,.06))*vec2(1.,.8)))*smoothstep(.0,.3,d.z));
  }
  w *= 1.-bel;
  deep = mix(deep, WHITE_D, w); tip = mix(tip, WHITE_T, w);
}`;
const P_EAR = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  float rim = smoothstep(.6,.85, length(o.xy/vec2(.3,.32)));
  float front = smoothstep(-.1,.3,d.z);
  float inner = front*(1.-rim);
  deep = vec3(.46,.15,.06); tip = vec3(.85,.38,.16);
  deep = mix(deep, vec3(.30,.10,.05), inner*.6); tip = mix(tip, vec3(.62,.24,.10), inner*.6);
  float w = rim*max(front, .55);
  deep = mix(deep, vec3(.86,.80,.72), w); tip = mix(tip, vec3(1.,.98,.94), w);
}`;
const P_TAIL = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  float r = smoothstep(.35,.5, abs(fract(uv.x*5.5)-.5)*2.);
  vec3 a = vec3(.52,.18,.07), at = vec3(.92,.45,.20), b = vec3(.75,.52,.32), bt = vec3(.98,.78,.55);
  deep = mix(a, b, r); tip = mix(at, bt, r);
  float end = smoothstep(.88,.97,uv.x); deep = mix(deep, vec3(.18,.07,.04), end); tip = mix(tip, vec3(.40,.16,.08), end);
}`;
const P_DARK = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.12,.055,.04); tip = vec3(.30,.15,.09); }`;
const P_GIANT = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  deep = vec3(.80,.78,.73); tip = vec3(.99,.98,.95);
  float k = 0.;
  for (int s=-1; s<=1; s+=2){ float sx=float(s);
    vec2 q = d.xy - vec2(.29*sx, .17); float c = cos(.6*sx), sn = sin(.6*sx); q = vec2(c*q.x - sn*q.y, sn*q.x + c*q.y);
    k = max(k, smoothstep(1.05,.75, length(q/vec2(.16,.25)))*smoothstep(.05,.35,d.z)); }
  k = max(k, smoothstep(-.38,-.55,d.y));
  k = max(k, smoothstep(.18,.08, abs(d.y+.1))*smoothstep(.2,-.3,d.z)*0.);
  deep = mix(deep, vec3(.05,.045,.045), k); tip = mix(tip, vec3(.17,.16,.16), k);
}`;
const P_BLACK = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.012,.011,.011); tip = vec3(.07,.065,.065); }`;
export const PAT = { head: P_HEAD, ear: P_EAR, tail: P_TAIL, dark: P_DARK, giant: P_GIANT, black: P_BLACK };
