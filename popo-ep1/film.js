// 억울한 이름 협회 1화 — 포포의 첫 인사. Plush fur 3D, 1080×1920, 24 fps.
import * as THREE from 'three';
import { LIGHT } from './plush.js';
import { makePopo, posePopo, drawTag } from './popo.js';
const Q = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight;
export const DUR = 23;
const BPM = 104, BEAT = 60 / BPM;

await Promise.all(['80px Jua', '700 80px Gaegu'].map(f => document.fonts.load(f, '판다포포')));

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');

const scene = new THREE.Scene();
const BG_TOP = new THREE.Color(0xf6ead6), BG_BOT = new THREE.Color(0xefdcbf);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { uT: { value: BG_TOP }, uB: { value: BG_BOT } },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 uT,uB; varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(uB,uT,smoothstep(0.,.5,h)),1.); }' })));
// ground with baked soft shadow of the book
const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShaderMaterial({
  uniforms: { uB: { value: BG_BOT } },
  vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }',
  fragmentShader: `uniform vec3 uB; varying vec3 vW;
    float box(vec2 p, vec2 b, float r){ vec2 d = abs(p)-b; return length(max(d,0.)) + min(max(d.x,d.y),0.) - r; }
    void main(){ vec3 c = vec3(.94,.86,.75);
      float d = box(vW.xz - vec2(.08,.12), vec2(2.62,1.74), .05);
      c *= 1. - .38*exp(-max(d,0.)*4.) - .15*exp(-max(d,0.)*1.2);
      c = mix(c, uB, smoothstep(6.,20.,length(vW.xz)));
      gl_FragColor = vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
scene.add(new THREE.HemisphereLight(0xfff6ea, 0xe2c9a6, 1.25));
const key = new THREE.DirectionalLight(0xfff0dc, 2.0); key.position.copy(LIGHT.key).multiplyScalar(8); scene.add(key);
const rimL = new THREE.DirectionalLight(0xffffff, 0.9); rimL.position.copy(LIGHT.rim).multiplyScalar(8); scene.add(rimL);

// —— the encyclopedia ——
const book = new THREE.Group(); scene.add(book);
const PAGE_Y = 0.3, BW = 2.5, BD = 1.7;
{
  const cover = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 3.62), new THREE.MeshStandardMaterial({ color: 0x3e8c86, roughness: 0.7 }));
  cover.position.y = 0.045; book.add(cover);
  const ec = document.createElement('canvas'); ec.width = 64; ec.height = 64; const eg = ec.getContext('2d');
  eg.fillStyle = '#f4ead8'; eg.fillRect(0, 0, 64, 64); eg.strokeStyle = 'rgba(150,120,90,.35)'; for (let y = 2; y < 64; y += 4) { eg.beginPath(); eg.moveTo(0, y); eg.lineTo(64, y); eg.stroke(); }
  const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const block = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 3.4), new THREE.MeshStandardMaterial({ map: et, roughness: 0.9 }));
  block.position.y = 0.09 + 0.11; book.add(block);
}
function pageCanvas(draw) { const c = document.createElement('canvas'); c.width = 1100; c.height = 1500; const g = c.getContext('2d'); g.fillStyle = '#fbf5e9'; g.fillRect(0, 0, 1100, 1500); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function pageGeo(side) {   // curved page: rises out of the gutter
  const g = new THREE.PlaneGeometry(BW, BD * 2, 40, 4); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const u = (x + BW / 2) / BW; const fromGutter = side < 0 ? 1 - u : u; p.setY(i, 0.075 * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, fromGutter * 2.2)), 0.6) - 0.02 * fromGutter); }
  g.translate(side * BW / 2, PAGE_Y, 0); g.computeVertexNormals(); return g;
}
const leftTex = pageCanvas(g => {
  g.fillStyle = '#9a7a5a'; g.font = '44px Jua'; g.fillText('동물 도감 · 곰과', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = '230px Jua'; g.fillText('판다', 90, 380);
  // giant panda drawing (simple storybook shapes)
  g.save(); g.translate(560, 860);
  g.fillStyle = '#1d1a1a'; [[-190, -150], [190, -150]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 78, 0, 7); g.fill(); });
  g.fillStyle = '#fffdf7'; g.beginPath(); g.ellipse(0, 20, 270, 240, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1d1a1a'; g.stroke();
  g.fillStyle = '#1d1a1a'; [[-105, -10, -0.5], [105, -10, 0.5]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, 62, 88, r, 0, 7); g.fill(); });
  g.fillStyle = '#fff'; [[-95, -20], [95, -20]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); });
  g.fillStyle = '#1d1a1a'; g.beginPath(); g.ellipse(0, 90, 40, 28, 0, 0, 7); g.fill();
  g.restore();
  g.fillStyle = '#5a4030'; g.font = '50px Jua'; g.fillText('자이언트판다', 90, 1260); g.font = '40px Jua'; g.fillStyle = '#9a7a5a'; g.fillText('1869년 학계에 소개됨', 90, 1330);
  g.fillStyle = '#b9a58a'; g.font = '36px Jua'; g.fillText('347', 90, 1440);
});
const rightTex = pageCanvas(g => {
  g.fillStyle = '#2f1a10'; g.font = '80px Jua'; g.fillText('판다 (Panda)', 90, 220);
  g.fillStyle = '#d7c6ad'; for (let i = 0; i < 9; i++) { const w = 860 - (i % 3) * 120; g.fillRect(90, 320 + i * 70, w, 22); }
  g.fillStyle = '#fff2c4'; g.fillRect(90, 1000, 920, 220); g.strokeStyle = '#d9b75c'; g.lineWidth = 6; g.strokeRect(90, 1000, 920, 220);
  g.fillStyle = '#6a4a20'; g.font = '48px Jua'; g.fillText('※ 레서판다는 348쪽을 보세요', 130, 1125);
  g.fillStyle = '#b9a58a'; g.font = '36px Jua'; g.fillText('348', 960, 1440);
});
const pages = [[-1, leftTex], [1, rightTex]].map(([s, t]) => { const m = new THREE.Mesh(pageGeo(s), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 })); book.add(m); return m; });

// —— pop-up sign ——
const signPiv = new THREE.Group(); signPiv.position.set(0, PAGE_Y + 0.07, -1.25); book.add(signPiv);
{
  const c = document.createElement('canvas'); c.width = 1400; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#fff6e2'; rr(g, 10, 10, 1380, 620, 80); g.fill(); g.lineWidth = 18; g.strokeStyle = '#c4552b'; g.stroke();
  g.fillStyle = '#c4552b'; g.font = '96px Jua'; g.textAlign = 'center'; g.fillText('제 1 회', 700, 170);
  g.fillStyle = '#3a1d10'; g.font = '210px Jua'; g.fillText('억울한 이름', 700, 400); g.font = '150px Jua'; g.fillStyle = '#c4552b'; g.fillText('협회', 700, 570);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.19, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: t, roughness: 0.8 } : { color: 0xe8d4b0, roughness: 0.9 })));
  board.position.y = 2.15; signPiv.add(board);
  [-0.85, 0.85].forEach(x => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9bf94, roughness: 0.9 })); post.position.set(x, 0.8, 0); signPiv.add(post); });
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// —— confetti (paper bits from the gutter) ——
const CONF = []; const confCols = [0xc4552b, 0xf2c14e, 0x3e8c86, 0xfbf5e9, 0xe88a6a];
for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshStandardMaterial({ color: confCols[i % 5], side: THREE.DoubleSide, roughness: 0.8 })); const a = i * 2.4; CONF.push({ m, v: new THREE.Vector3(Math.cos(a) * (0.8 + (i % 4) * 0.35), 3.2 + (i % 5) * 0.5, Math.sin(a) * 0.6 + 0.4), spin: 3 + (i % 6) }); scene.add(m); }

// —— Popo ——
const P = makePopo(); scene.add(P.root);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { uA: { value: 0.45 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(.25,.13,.06, uA*exp(-d*d*3.)); }' }));
shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);

// —— helpers ——
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pr = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// —— subtitles & cards ——
export const SUBS = [
  { t0: 5.7, t1: 8.9, text: '안녕! 나는 포포야.' },
  { t0: 9.3, t1: 12.9, text: "사실 '판다'는…\n원래 내 이름이었어!" },
  { t0: 13.9, t1: 15.9, text: '근데 쟤가\n유명해지더니…', y: 330 },
  { t0: 16.9, t1: 19.4, text: '그래서 만들었어!' },
  { t0: 19.7, t1: 22.9, text: '너의 억울한 이름도\n알려줘!' },
];

// —— shots: camera [pos, target, fov] keyed per shot ——
const SHOTS = [
  { t0: 0, t1: 3.0, cam: t => { const u = eio(pr(t, 1.9, 3.0)); return [L3([-1.15, 8.6, 1.4], [0, 7.2, 2.6], u), L3([-1.15, 0.3, 0.05], [0, 0.4, 0.1], u), 30]; } },
  { t0: 3.0, t1: 5.5, cam: t => [[0.4, 1.7, 7.4], [0, 1.25, 0], 30] },
  { t0: 5.5, t1: 9.0, cam: t => { const u = ss(pr(t, 5.5, 9)); return [L3([0.45, 1.55, 5.6], [0.35, 1.5, 5.0], u), [0, 1.2, 0.2], 30]; } },
  { t0: 9.0, t1: 13.0, cam: t => [[-0.8, 3.3, 4.8], [-0.4, 0.6, 0.1], 36] },
  { t0: 13.0, t1: 16.0, cam: t => [[0.15, 1.45, 3.9], [0, 1.12, 0.2], 30] },
  { t0: 16.0, t1: 19.5, cam: t => { const u = eio(pr(t, 16.0, 17.6)); return [L3([0, 1.9, 6.4], [0, 2.6, 7.6], u), L3([0, 1.3, -0.3], [0, 1.6, -0.6], u), 34]; } },
  { t0: 19.5, t1: 23.1, cam: t => [[0.3, 2.3, 7.6], [0, 1.55, -0.3], 32] },
];

// —— Popo's acting ——
const S = 0.62, FEET = [0, PAGE_Y + 0.05, 0.35];
function popoState(t) {
  const o = { x: FEET[0], y: -3, z: FEET[2], s: S, ry: 0, expr: 'open', armL: 0.15, armR: 0.15, tail: 0, sticker: 0 };
  // pop out of the gutter: 3.0 → up through the page, hop, land 3.95
  if (t >= 3.0) {
    const up = pr(t, 3.0, 3.45), hop = pr(t, 3.45, 3.95);
    o.y = t < 3.45 ? lerp(-1.5, FEET[1] + 0.9, 1 - Math.pow(1 - up, 2)) : FEET[1] + 0.9 * Math.sin(Math.PI * 0.5 * (1 - hop)) * (1 - hop);
    if (t >= 3.95) o.y = FEET[1];
    o.armL = o.armR = t < 3.95 ? 2.3 : 0.2; o.expr = t < 3.95 ? 'happy' : 'open';
    if (t >= 3.95) { const b = pr(t, 3.95, 4.5), k = Math.exp(-b * 4) * Math.cos(b * 13); o.sqx = 1 + 0.16 * k; o.sqy = 1 - 0.18 * k; }
    if (t >= 4.5 && t < 5.2) { const w = Math.sin((t - 4.5) * 30) * (1 - pr(t, 4.5, 5.2)); o.ry = 0.25 * w; o.tail = 0.4 * w; o.expr = 'happy'; }
    if (t >= 5.2) o.look = [0, 0];
  }
  // hello: wave on the half-beat
  if (t >= 5.5 && t < 9.0) { o.expr = t > 5.8 ? 'happy' : 'open'; const w = Math.sin((t - 5.5) / (BEAT / 2) * Math.PI); o.armR = 2.35 + 0.35 * w; o.earR = 0.08 * w; o.tail = 0.15 * Math.sin(t * 4); o.lean = -0.04 * w; }
  // turn to the giant panda drawing and point at it
  if (t >= 9.0 && t < 13.0) { const u = ss(pr(t, 9.0, 9.5)); o.ry = -0.7 * u; o.armL = lerp(0.15, 1.45, u); o.armFwdL = 0.5 * u; o.expr = t > 10.5 ? 'grumpy' : 'open'; o.tail = 0.2 * Math.sin(t * 5); if (t > 11.6) { o.ry = lerp(-0.7, 0.1, ss(pr(t, 11.6, 12.0))); } }
  // the sticker slaps onto his name tag → grumpy, tail puffs
  if (t >= 13.0) { o.ry = 0; o.armL = o.armR = 0.2; o.sticker = eio(pr(t, 13.35, 13.8)); o.expr = t > 13.9 ? 'grumpy' : 'open'; if (t >= 13.8 && t < 14.3) { const b = pr(t, 13.8, 14.3), k = Math.exp(-b * 5) * Math.cos(b * 15); o.sqx = 1 + 0.12 * k; o.sqy = 1 - 0.13 * k; } o.tailPuff = ss(pr(t, 14.0, 14.4)); o.armL = o.armR = t > 14.2 ? 0.65 : 0.2; o.armFwdL = o.armFwdR = t > 14.2 ? 0.9 : 0; }
  // proud stomps in front of the club sign
  if (t >= 16.0) { o.sticker = 1; o.expr = t > 16.9 ? 'happy' : 'open'; o.tailPuff = 0.4; o.armFwdL = o.armFwdR = 0; const ph = ((t - 16.9) / BEAT) % 1; const hop = t > 16.9 && t < 19.0 ? Math.sin(Math.PI * clamp(ph * 1.7)) : 0; o.y = FEET[1] + 0.12 * hop; o.armL = o.armR = t > 16.9 ? 2.2 : 0.3; o.sqy = 1 + 0.05 * hop; o.sqx = 1 - 0.04 * hop; }
  // bye-bye wave, both arms
  if (t >= 19.5) { o.y = FEET[1]; o.sqx = o.sqy = 1; o.expr = 'happy'; const w = Math.sin((t - 19.5) / (BEAT / 2) * Math.PI); o.armR = 2.3 + 0.35 * w; o.armL = 2.3 - 0.35 * w; o.tail = 0.2 * Math.sin(t * 4); o.tailPuff = 0.2; }
  return o;
}

function drawOverlay(t) {
  og.clearRect(0, 0, W, H);
  const S0 = SUBS.find(s => t >= s.t0 && t < s.t1);
  if (S0) {
    const a = ss(pr(t, S0.t0, S0.t0 + 0.2)) * (1 - ss(pr(t, S0.t1 - 0.15, S0.t1)));
    const lines = S0.text.split('\n'); const sz = 84; og.font = `${sz}px Jua`; og.textAlign = 'center'; og.textBaseline = 'middle';
    const pop = 1 + 0.08 * (1 - ss(pr(t, S0.t0, S0.t0 + 0.25)));
    og.save(); og.globalAlpha = a; og.translate(W / 2, S0.y ?? 1560); og.scale(pop, pop);
    lines.forEach((ln, i) => { const y = (i - (lines.length - 1) / 2) * (sz * 1.18);
      og.lineJoin = 'round'; og.lineWidth = 16; og.strokeStyle = 'rgba(70,35,20,.85)'; og.strokeText(ln, 0, y);
      og.fillStyle = '#fffaf0'; og.fillText(ln, 0, y); });
    og.restore();
  }
  // fact chip
  if (t > 10.0 && t < 12.9) {
    const a = ss(pr(t, 10.0, 10.25)) * (1 - ss(pr(t, 12.7, 12.9))); og.save(); og.globalAlpha = a;
    const x = 90, y = 210, w = 900, h = 210; og.fillStyle = '#fff6e2'; rr(og, x, y, w, h, 40); og.fill(); og.lineWidth = 8; og.strokeStyle = '#c4552b'; og.stroke();
    og.fillStyle = '#c4552b'; og.font = '54px Jua'; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.fillText('알고 있었나요?', x + 50, y + 82);
    og.fillStyle = '#3a1d10'; og.font = '48px Jua'; og.fillText("1825년, 레서판다가 먼저 '판다'!", x + 50, y + 160);
    og.restore();
  }
  // episode badge
  if (t > 19.5) { const a = ss(pr(t, 19.5, 19.8)); og.save(); og.globalAlpha = a; og.fillStyle = '#c4552b'; rr(og, 60, 70, 300, 110, 55); og.fill(); og.fillStyle = '#fff6e2'; og.font = '58px Jua'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('EP.1 포포', 210, 128); og.restore(); }
}

let tagLesser = false;
export function frame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const [cp, ct, fov] = shot.cam(t);
  camera.position.set(...cp); camera.lookAt(...ct); camera.fov = fov; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  // book shudders before the pop
  book.rotation.z = (t > 2.2 && t < 2.45 ? 0.012 : t > 2.6 && t < 2.85 ? -0.016 : 0) * Math.sin(t * 90);
  const o = popoState(t); posePopo(P, o);
  P.root.visible = t >= 3.0;
  if (tagLesser !== (t >= 13.8)) { tagLesser = t >= 13.8; drawTag(P, tagLesser); }
  // contact shadow on the page
  const lift = Math.max(0, o.y - FEET[1]); shadow.visible = t >= 3.25; shadow.position.set(o.x, PAGE_Y + 0.085, o.z);
  shadow.scale.setScalar(0.75 * (1 + lift * 0.3)); shadow.material.uniforms.uA.value = 0.5 / (1 + lift * 2);
  // confetti
  CONF.forEach((c, i) => { const u = t - 3.02; c.m.visible = u > 0 && u < 2.2; if (!c.m.visible) return; const p = c.v.clone().multiplyScalar(u); p.y -= 4.5 * u * u; p.y = Math.max(p.y, 0.02); c.m.position.set(p.x * 0.5, PAGE_Y + 0.1 + p.y * 0.5, 0.35 + p.z * 0.5); c.m.rotation.set(u * c.spin, u * c.spin * 0.7, i); });
  // pop-up sign: hinged up from the page at 16.3
  signPiv.rotation.x = -Math.PI / 2 * (1 - back(pr(t, 16.3, 16.95), 2.2));
  signPiv.visible = t > 16.25;
  renderer.render(scene, camera);
  drawOverlay(t);
}

// model sheet views: ?test=model&v=front|q|grumpy|happy|back
export function model(v) {
  book.visible = false; CONF.forEach(c => c.m.visible = false); signPiv.visible = false; P.root.visible = true; shadow.visible = true;
  const o = { x: 0, y: 0, z: 0, s: 1, expr: 'open', armL: 0.15, armR: 0.15 };
  if (v === 'q') o.ry = 0.6;
  if (v === 'happy') { o.expr = 'happy'; o.armR = 2.5; }
  if (v === 'grumpy') { o.expr = 'grumpy'; o.tailPuff = 1; o.sticker = 1; o.armL = o.armR = 0.65; o.armFwdL = o.armFwdR = 0.9; drawTag(P, true); }
  if (v === 'back') o.ry = Math.PI * 0.85;
  posePopo(P, o); shadow.position.set(0, 0.005, 0); shadow.scale.setScalar(1.3);
  camera.position.set(0.3, 2.0, 9.0); camera.lookAt(0, 1.45, 0); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}
