// Plush fur test: shell-textured velvet fur on a soft blob, studio light, pastel diorama.
// ?col=brown|cream|grey|peach  &shot=hero|close
import * as THREE from 'three';
const Q = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const COLS = { brown: [0x8a5a3a, 0xc08a5c], cream: [0xd8c3a0, 0xf3e6cf], grey: [0x8d8f96, 0xc9cbd0], peach: [0xd99a72, 0xf4c9a6] };
const [cDeep, cTip] = (COLS[Q.get('col')] || COLS.brown).map(c => new THREE.Color(c));
const BG = new THREE.Color(0xcfe9dc);

const scene = new THREE.Scene();
// background: soft vertical gradient (mint) drawn on a big sphere
{
  const g = new THREE.SphereGeometry(40, 32, 16);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {},
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(.80,.91,.86), bot = vec3(.70,.86,.78); gl_FragColor = vec4(mix(bot, top, smoothstep(0.,.5,h)), 1.); }' });
  scene.add(new THREE.Mesh(g, m));
}
// ground: matte clay disc with a contact shadow baked in the shader
const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.ShaderMaterial({
  uniforms: { uSh: { value: new THREE.Vector3(0, 0, 0.9) } },
  vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }',
  fragmentShader: `varying vec3 vW; uniform vec3 uSh;
    void main(){ vec3 c = vec3(.74,.88,.80);
      float d = length((vW.xz - uSh.xy)*vec2(1.,1.25));
      float sh = exp(-d*d/(uSh.z*uSh.z*.55))*.42 + exp(-d*d/(uSh.z*uSh.z*.08))*.25;
      c *= 1. - sh; c *= .96 + .04*smoothstep(8.,1.,length(vW.xz)); c = mix(c, vec3(.70,.86,.78), smoothstep(3.,10.,-vW.z));
      gl_FragColor = vec4(c,1.); }` }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);

// —— the plush blob ——
const BODY = new THREE.SphereGeometry(1, 160, 120);
{ // egg shape: fuller at the bottom, a slightly flat belly
  const p = BODY.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.10 * (-y);          // wider low
    x *= 1.0 * k; z *= 0.92 * k; y *= 1.08;
    p.setXYZ(i, x, y, z);
  }
  BODY.computeVertexNormals();
}
const SHELLS = 56, FUR = 0.06;
const EYES = [new THREE.Vector3(-0.30, 0.25, 0.86), new THREE.Vector3(0.30, 0.25, 0.86)];
const L_KEY = new THREE.Vector3(-0.55, 0.75, 0.45).normalize(), L_RIM = new THREE.Vector3(0.6, 0.35, -0.75).normalize();
const furVS = `
uniform float uH, uFur; varying vec3 vN, vW, vO; varying float vH;
void main(){
  vec3 n = normalize(normal);
  vec3 p = position + n * uH * uFur;
  p.y -= uH*uH*uFur*.35;                       // a little gravity at the tips
  vO = position; vH = uH;
  vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*n);
  gl_Position = projectionMatrix*viewMatrix*w; }`;
const furFS = `
uniform float uH; uniform vec3 uDeep, uTip, uBg, uKey, uRim, uCam; uniform vec3 uEye0, uEye1;
varying vec3 vN, vW, vO; varying float vH;
float h31(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
// distance to the nearest strand centre (3D cells on the base surface)
float strand(vec3 p, float dens, out float rnd){
  vec3 q = p*dens; vec3 i = floor(q); float best = 9.; rnd = 0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 c = i+vec3(x,y,z); vec3 o = h33(c); float d = length(q-(c+o));
    if(d<best){ best=d; rnd=h31(c+7.1); } }
  return best; }
void main(){
  float r1, r2;
  float d1 = strand(vO, 120., r1), d2 = strand(vO+3.7, 170., r2);
  float len1 = .55+.45*r1, len2 = .35+.5*r2;                // each strand has its own length
  // strands taper towards the tip
  float a1 = step(vH, len1) * step(d1, .55*(1.-vH/len1)+.05);
  float a2 = step(vH, len2) * step(d2, .5*(1.-vH/len2)+.05);
  float a = max(a1, a2);
  // shorter fur around the eyes (keeps them readable)
  float de = min(length(vO-uEye0), length(vO-uEye1));
  a *= step(vH, mix(.35, 1.05, smoothstep(.09, .2, de)));
  if (vH < .001) a = 1.;
  if (a < .5) discard;
  vec3 N = normalize(vN), V = normalize(uCam - vW);
  // colour: deep at the roots, light at the tips, slow patches
  float pt = vn(vO*3.)*.5 + vn(vO*9.)*.5;
  vec3 c = mix(uDeep, uTip, smoothstep(.0, 1., vH)) * (.9 + .2*pt);
  float ao = mix(.5, 1., pow(vH, .6));                      // self-shadowing in the coat
  float key = pow(clamp(dot(N, uKey)*.6+.4, 0., 1.), 1.4); float occ = mix(.55, 1., smoothstep(-.9, .2, N.y));           // wrapped diffuse: soft, no hard terminator
  float fill = clamp(dot(N, vec3(.3,-.2,.9))*.5+.5, 0., 1.)*.35;
  float rim = pow(1.-clamp(dot(N,V),0.,1.), 2.5) * (clamp(dot(N, uRim)*.5+.5,0.,1.)) * vH;
  vec3 col = c*ao*occ*(key*vec3(1.15,1.05,.95)*1.1 + fill*vec3(.8,.95,1.)) + c*.10*(1.-key)*vec3(.7,.95,.85) + rim*mix(uTip, vec3(1.), .4)*.85;
  col += pow(1.-clamp(dot(N,V),0.,1.), 4.) * uBg * .25 * vH;   // a breath of the background on the silhouette
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;
const blob = new THREE.Group(); scene.add(blob);
const uniCommon = { uDeep: { value: cDeep }, uTip: { value: cTip }, uBg: { value: BG }, uKey: { value: L_KEY }, uRim: { value: L_RIM }, uCam: { value: new THREE.Vector3() }, uFur: { value: FUR }, uEye0: { value: EYES[0] }, uEye1: { value: EYES[1] } };
for (let l = 0; l <= SHELLS; l++) {
  const m = new THREE.ShaderMaterial({ vertexShader: furVS, fragmentShader: furFS, uniforms: { ...uniCommon, uH: { value: l / SHELLS } } });
  const mesh = new THREE.Mesh(BODY, m); mesh.renderOrder = l; blob.add(mesh);
}
// eyes: glossy black beads
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0c0a0a, roughness: 0.12, metalness: 0 });
EYES.forEach(e => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 16), eyeMat); s.position.copy(e).multiplyScalar(1.0); s.position.z += 0.02; blob.add(s); });
// legs: little clay sticks
const legMat = new THREE.MeshStandardMaterial({ color: 0x5b3a2a, roughness: 0.75 });
[-0.32, 0.32].forEach(x => {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 8, 16), legMat); leg.position.set(x, -1.2, 0.05); blob.add(leg);
  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 8, 16), legMat); foot.rotation.x = Math.PI / 2; foot.position.set(x, -1.42, 0.14); blob.add(foot);
});
blob.position.y = 1.47;
ground.material.uniforms.uSh.value.set(0, 0, 1.0);
// lights (for the standard materials: eyes, legs)
scene.add(new THREE.HemisphereLight(0xffffff, 0xa8d8c0, 1.1));
const key = new THREE.DirectionalLight(0xfff3e6, 2.2); key.position.copy(L_KEY).multiplyScalar(5); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.copy(L_RIM).multiplyScalar(5); scene.add(rim);
// a few clay props for scale
const propMat = new THREE.MeshStandardMaterial({ color: 0x9ccf8a, roughness: 0.9 });
[[-1.6, -0.6], [1.7, -1.2], [-2.2, -2.4]].forEach(([x, z], i) => { for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5 + 0.2 * (k % 2), 6, 12), propMat); b.position.set(x + (k - 2) * 0.09, 0.3, z); b.rotation.z = (k - 2) * 0.18; scene.add(b); } });

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
const shot = Q.get('shot') || 'hero';
function render(t) {
  if (shot === 'close') { camera.fov = 22; camera.position.set(1.2, 2.0, 5.6); camera.lookAt(0.1, 1.6, 0); }
  else { camera.fov = 28; camera.position.set(0.6, 2.4, 8.8); camera.lookAt(0, 1.3, 0); }
  camera.updateProjectionMatrix();
  blob.rotation.y = -0.25 + 0.15 * Math.sin(t * 1.3);
  uniCommon.uCam.value.copy(camera.position);
  renderer.render(scene, camera);
}
window.render = render; window.DUR = 4; window.READY = true;
