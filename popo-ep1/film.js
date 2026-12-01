// 억울한 이름 협회 1화 — 포포의 첫 인사. Plush fur 3D, 1080×1920, 24 fps.
import * as THREE from 'three';
import { LIGHT } from './plush.js';
import { makePopo, posePopo, drawTag, makeGiant } from './popo.js';
const W = innerWidth, H = innerHeight;
export const DUR = 23;
const BPM = 104, BEAT = 60 / BPM;
const FONT = 'NSR';

await Promise.all(['800 80px NSR', '700 80px NSR'].map(f => document.fonts.load(f, '판다포포억울')));

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ———————————————— the "photo" of a giant panda (rendered once, printed on the page) ————————————————
const PHOTO = document.createElement('canvas'); PHOTO.width = 880; PHOTO.height = 720;
{
  const ps = new THREE.Scene();
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vU;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5); }
      void main(){ vec3 c = mix(vec3(.16,.30,.12), vec3(.50,.66,.32), smoothstep(.1,.9,vU.y));
        for (int i=0;i<26;i++){ vec2 q = vec2(h(vec2(float(i),1.)), h(vec2(float(i),7.))); float r = .02+.05*h(vec2(float(i),3.));
          c += vec3(.55,.62,.35)*.35*smoothstep(r, r*.7, length((vU-q)*vec2(1.33,1.))); }
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  bg.position.z = -9; ps.add(bg);
  const bmat = new THREE.MeshStandardMaterial({ color: 0x6f9a45, roughness: 0.6 });
  [[-4.6, -5], [3.4, -4.5], [4.4, -6]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 16), bmat); b.position.set(x, 3, z); ps.add(b); });
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x5d7a35, roughness: 1 })); gnd.rotation.x = -Math.PI / 2; ps.add(gnd);
  ps.add(new THREE.HemisphereLight(0xf2f7e8, 0x4a5f2a, 1.3));
  const kl = new THREE.DirectionalLight(0xfff2dc, 2.0); kl.position.set(-3, 5, 4); ps.add(kl);
  const gp = makeGiant(); gp.rotation.y = 0.35; ps.add(gp);
  const pc = new THREE.PerspectiveCamera(28, PHOTO.width / PHOTO.height, 0.1, 100); pc.position.set(1.1, 2.0, 6.6); pc.lookAt(0.15, 1.35, 0);
  LIGHT.cam.copy(pc.position);
  renderer.setViewport(0, 0, PHOTO.width, PHOTO.height); renderer.setScissor(0, 0, PHOTO.width, PHOTO.height); renderer.setScissorTest(true);
  renderer.render(ps, pc);
  PHOTO.getContext('2d').drawImage(renderer.domElement, 0, H - PHOTO.height, PHOTO.width, PHOTO.height, 0, 0, PHOTO.width, PHOTO.height);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
}

// ———————————————— the room ————————————————
const scene = new THREE.Scene();
const BG_TOP = new THREE.Color(0xf6ead6), BG_BOT = new THREE.Color(0xefdcbf);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { uT: { value: BG_TOP }, uB: { value: BG_BOT } },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 uT,uB; varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(uB,uT,smoothstep(0.,.5,h)),1.); }' })));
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

// ———————————————— the encyclopedia ————————————————
const book = new THREE.Group(); scene.add(book);
const PAGE_Y = 0.3, BW = 2.5, BD = 1.7;
{
  const cover = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 3.62), new THREE.MeshStandardMaterial({ color: 0x3e8c86, roughness: 0.7 }));
  cover.position.y = 0.045; book.add(cover);
  const ec = document.createElement('canvas'); ec.width = 64; ec.height = 64; const eg = ec.getContext('2d');
  eg.fillStyle = '#f4ead8'; eg.fillRect(0, 0, 64, 64); eg.strokeStyle = 'rgba(150,120,90,.35)'; for (let y = 2; y < 64; y += 4) { eg.beginPath(); eg.moveTo(0, y); eg.lineTo(64, y); eg.stroke(); }
  const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const block = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 3.4), new THREE.MeshStandardMaterial({ map: et, roughness: 0.9 }));
  block.position.y = 0.2; book.add(block);
}
const PAPER = '#fbf5e9';
function pageCanvas(draw) { const c = document.createElement('canvas'); c.width = 1100; c.height = 1500; const g = c.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1100, 1500); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function pageGeo(side) {
  const g = new THREE.PlaneGeometry(BW, BD * 2, 40, 4); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const u = (x + BW / 2) / BW; const fg = side < 0 ? 1 - u : u; p.setY(i, 0.075 * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, fg * 2.2)), 0.6) - 0.02 * fg); }
  g.translate(side * BW / 2, PAGE_Y, 0); g.computeVertexNormals(); return g;
}
const leftTex = pageCanvas(g => {
  g.fillStyle = '#9a7a5a'; g.font = `700 44px ${FONT}`; g.fillText('동물 도감 · 곰과', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = `800 210px ${FONT}`; g.fillText('판다', 80, 360);
  g.save(); g.translate(110, 470); g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(10, 14, 880, 720); g.fillStyle = '#fff'; g.fillRect(-14, -14, 908, 748); g.drawImage(PHOTO, 0, 0); g.restore();
  g.fillStyle = '#5a4030'; g.font = `800 52px ${FONT}`; g.fillText('자이언트판다', 90, 1290); g.font = `700 40px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('1869년 학계에 소개됨', 90, 1352);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('347', 90, 1440);
});
const rightTex = pageCanvas(g => {
  g.fillStyle = '#2f1a10'; g.font = `800 80px ${FONT}`; g.fillText('판다 (Panda)', 90, 220);
  g.fillStyle = '#d7c6ad'; for (let i = 0; i < 9; i++) { const w = 860 - (i % 3) * 120; g.fillRect(300, 320 + i * 70, w - 210, 22); }
  g.fillStyle = '#fff2c4'; g.fillRect(90, 1000, 920, 220); g.strokeStyle = '#d9b75c'; g.lineWidth = 6; g.strokeRect(90, 1000, 920, 220);
  g.fillStyle = '#6a4a20'; g.font = `800 48px ${FONT}`; g.fillText('※ 레서판다는 348쪽을 보세요', 130, 1125);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('348', 960, 1440);
});
[[-1, leftTex], [1, rightTex]].forEach(([s, t]) => book.add(new THREE.Mesh(pageGeo(s), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }))));

// ———————————————— the tear: paper flaps that burst open where Popo comes through ————————————————
const HOLE = new THREE.Vector3(0.05, PAGE_Y + 0.072, 0.15), HR = 0.5;
const paperTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(150,120,90,${(i % 7) * 0.008})`; g.fillRect((i * 37) % 128, (i * 91) % 128, 2, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const paperMat = new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.95, side: THREE.DoubleSide });
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function jag(a, b, n, amp, seed) { const out = []; for (let k = 0; k <= n; k++) { const u = k / n; const px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; const nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; const j = (k === 0 || k === n) ? 0 : (rnd(seed + k) - 0.5) * amp; out.push([px + nx / L * j, py + ny / L * j]); } return out; }
// hole interior (dark), in page coords x→x, y→z
const holeMesh = (() => { const sh = new THREE.Shape(); const N = 22; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = HR * (0.9 + 0.15 * rnd(i + 40)); const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.85; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0x2a1a10 })); m.rotation.x = -Math.PI / 2; m.position.copy(HOLE).add(new THREE.Vector3(0, 0.001, 0)); scene.add(m); return m; })();
const FLAPS = [];
{
  const N = 5;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2 + 0.3, a1 = ((i + 1) / N) * Math.PI * 2 + 0.3;
    const r0 = HR * (0.95 + 0.1 * rnd(i)), r1 = HR * (0.95 + 0.1 * rnd(i + 1));
    // page-plane coords (px, pz): z grows towards the camera
    const A = [Math.cos(a0) * r0, Math.sin(a0) * r0 * 0.85], B = [Math.cos(a1) * r1, Math.sin(a1) * r1 * 0.85];
    const C = [rnd(i + 9) * 0.06 - 0.03, rnd(i + 19) * 0.06 - 0.03];
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const ex = [B[0] - A[0], B[1] - A[1]]; const el = Math.hypot(...ex); ex[0] /= el; ex[1] /= el;
    let ny = [C[0] - mid[0], C[1] - mid[1]]; const d = ny[0] * ex[0] + ny[1] * ex[1]; ny = [ny[0] - d * ex[0], ny[1] - d * ex[1]]; const nl = Math.hypot(...ny); ny[0] /= nl; ny[1] /= nl;
    if (ex[0] * ny[1] - ex[1] * ny[0] > 0) { ex[0] = -ex[0]; ex[1] = -ex[1]; }   // keep (x, inward, up) right-handed: X×Y must point up
    const toL = ([x, z]) => { const dx = x - mid[0], dz = z - mid[1]; return [dx * ex[0] + dz * ex[1], dx * ny[0] + dz * ny[1]]; };
    const pts = [...jag(A, C, 7, 0.07, i * 10), ...jag(C, B, 7, 0.07, i * 10 + 50).slice(1)].map(toL);
    const sh = new THREE.Shape(); pts.forEach(([x, y], k) => k ? sh.lineTo(x, y) : sh.moveTo(x, y));
    const geo = new THREE.ShapeGeometry(sh);
    // build a frame: local x = hinge (ex), local y = inward (ny), local z = up; rotating about local x lifts the tip
    const hinge = new THREE.Group(); hinge.position.set(HOLE.x + mid[0], HOLE.y + 0.004, HOLE.z + mid[1]);
    const X = new THREE.Vector3(ex[0], 0, ex[1]), Y = new THREE.Vector3(ny[0], 0, ny[1]), Z = new THREE.Vector3().crossVectors(X, Y);
    hinge.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    // ShapeGeometry lies in local xy; we want it in the page plane spanned by X and Y — so it already is.
    const inner = new THREE.Group(); hinge.add(inner);
    inner.add(new THREE.Mesh(geo, paperMat));
    scene.add(hinge); FLAPS.push({ hinge, inner, d: rnd(i + 3), flip: 1, up: Z.y });
  }
}
const SHREDS = [];
for (let i = 0; i < 12; i++) {
  const sh = new THREE.Shape(); const n = 5, r = 0.06 + 0.05 * rnd(i + 70);
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, rr2 = r * (0.6 + 0.6 * rnd(i * 7 + k)); const x = Math.cos(a) * rr2 * 1.4, y = Math.sin(a) * rr2; k ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), paperMat); scene.add(m);
  const a = i * 2.39; SHREDS.push({ m, vx: Math.cos(a) * (0.5 + rnd(i) * 0.7), vz: Math.sin(a) * 0.5 + 0.3, vy: 2.2 + rnd(i + 5) * 1.4, sp: 2 + rnd(i + 9) * 4, ph: rnd(i + 2) * 6 });
}

// ———————————————— pop-up sign ————————————————
const signPiv = new THREE.Group(); signPiv.position.set(0, PAGE_Y + 0.07, -1.25); book.add(signPiv);
{
  const c = document.createElement('canvas'); c.width = 1400; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#fff9e6'; rr(g, 10, 10, 1380, 620, 90); g.fill(); g.lineWidth = 18; g.strokeStyle = '#e0923a'; g.stroke();
  g.fillStyle = '#e0923a'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.fillText('제 1 회', 700, 165);
  g.fillStyle = '#5c4630'; g.font = `800 196px ${FONT}`; g.fillText('억울한 이름', 700, 395); g.font = `800 140px ${FONT}`; g.fillStyle = '#e0923a'; g.fillText('협회', 700, 565);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.19, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: t, roughness: 0.8 } : { color: 0xe8d4b0, roughness: 0.9 })));
  board.position.y = 2.15; signPiv.add(board);
  [-0.85, 0.85].forEach(x => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9bf94, roughness: 0.9 })); post.position.set(x, 0.8, 0); signPiv.add(post); });
}

// ———————————————— Popo ————————————————
const P = makePopo(); scene.add(P.root);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { uA: { value: 0.45 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(.25,.13,.06, uA*exp(-d*d*3.)); }' }));
shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);

// ———————————————— helpers ————————————————
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pr = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const back = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ———————————————— dialogue (game-style speech bubble, typed on) ————————————————
const CPS = 16;
export const SUBS = [
  { t0: 5.7, t1: 8.9, text: '안녕! 나는 포포야.' },
  { t0: 9.3, t1: 12.9, text: "사실 '판다'는…\n원래 내 이름이었어!" },
  { t0: 13.9, t1: 15.95, text: '근데 쟤가\n유명해지더니…', top: true },
  { t0: 16.9, t1: 19.4, text: '그래서 만들었어!' },
  { t0: 19.7, t1: 22.9, text: '너의 억울한 이름도\n알려줘!' },
];
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
SUBS.forEach(S => { const chars = [...S.text.replace(/\n/g, '')]; chars.forEach((ch, i) => { if (ch !== ' ' && i % 2 === 0) ev(S.t0 + 0.12 + i / CPS, 'blip', { i }); }); ev(S.t0, 'bubble'); });
ev(0, 'room'); ev(2.2, 'thump'); ev(2.6, 'thump'); ev(3.0, 'tear'); ev(3.05, 'pop'); ev(3.95, 'land'); ev(4.5, 'shake', { dur: 0.7 });
ev(5.55, 'whoosh'); ev(10.0, 'card'); ev(13.35, 'whoosh'); ev(13.8, 'slap'); ev(14.0, 'puff'); ev(16.3, 'popup'); ev(19.5, 'badge');
[17.0, 17.58, 18.15, 18.73].forEach(t => ev(t, 'stomp'));

function bubble(S, t) {
  const a = ss(pr(t, S.t0, S.t0 + 0.18)) * (1 - ss(pr(t, S.t1 - 0.15, S.t1)));
  const sc = 0.85 + 0.15 * back(pr(t, S.t0, S.t0 + 0.28), 2.4);
  const lines = S.text.split('\n'); const sz = 66, lh = sz * 1.32;
  const bw = 940, bh = 110 + lines.length * lh, cx = W / 2, cy = S.top ? 330 : 1590;
  og.save(); og.globalAlpha = a; og.translate(cx, cy); og.scale(sc, sc);
  og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -bw / 2 + 6, -bh / 2 + 12, bw, bh, bh * 0.48); og.fill();
  og.fillStyle = '#fffaea'; rr(og, -bw / 2, -bh / 2, bw, bh, bh * 0.48); og.fill();
  og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.save(); og.translate(-bw / 2 + 150, -bh / 2 - 6); og.rotate(-0.06);
  og.fillStyle = '#f2a23c'; rr(og, -105, -40, 210, 80, 40); og.fill();
  og.fillStyle = '#fff'; og.font = `800 46px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('포포', 0, 3); og.restore();
  const n = Math.floor((t - S.t0 - 0.12) * CPS); let used = 0;
  og.font = `800 ${sz}px ${FONT}`; og.textBaseline = 'middle'; og.fillStyle = '#6b4c2f';
  lines.forEach((ln, i) => { const chars = [...ln]; const show = chars.slice(0, Math.max(0, n - used)).join(''); used += chars.length;
    const full = og.measureText(ln).width; og.textAlign = 'left'; og.fillText(show, -full / 2, (i - (lines.length - 1) / 2) * lh + 8); });
  if (n >= used && Math.floor(t * 3) % 2 === 0) { og.fillStyle = '#f2a23c'; og.beginPath(); og.moveTo(bw / 2 - 90, bh / 2 - 46); og.lineTo(bw / 2 - 58, bh / 2 - 46); og.lineTo(bw / 2 - 74, bh / 2 - 26); og.closePath(); og.fill(); }
  og.restore();
}
function drawOverlay(t) {
  og.clearRect(0, 0, W, H);
  const S0 = SUBS.find(s => t >= s.t0 && t < s.t1); if (S0) bubble(S0, t);
  if (t > 10.0 && t < 12.9) {
    const a = ss(pr(t, 10.0, 10.25)) * (1 - ss(pr(t, 12.7, 12.9))), sc = 0.9 + 0.1 * back(pr(t, 10.0, 10.3), 2.2);
    og.save(); og.globalAlpha = a; og.translate(W / 2, 330); og.scale(sc, sc);
    const w = 920, h = 290; og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -w / 2 + 6, -h / 2 + 12, w, h, 60); og.fill();
    og.fillStyle = '#fffaea'; rr(og, -w / 2, -h / 2, w, h, 60); og.fill(); og.lineWidth = 6; og.strokeStyle = '#8fc9a8'; og.stroke();
    og.fillStyle = '#8fc9a8'; rr(og, -w / 2 + 40, -h / 2 - 34, 330, 72, 36); og.fill();
    og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('알고 있었나요?', -w / 2 + 205, -h / 2 + 2);
    og.fillStyle = '#6b4c2f'; og.font = `800 54px ${FONT}`;
    og.fillText("1825년, '판다'라는 이름은", 0, -20); og.fillText('레서판다가 먼저 받았어요!', 0, 62);
    og.restore();
  }
  if (t > 19.5) { const a = ss(pr(t, 19.5, 19.8)); og.save(); og.globalAlpha = a; og.fillStyle = '#f2a23c'; rr(og, 60, 70, 300, 110, 55); og.fill(); og.fillStyle = '#fff'; og.font = `800 54px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('EP.1 포포', 210, 128); og.restore(); }
}

// ———————————————— shots ————————————————
const SHOTS = [
  { t0: 0, t1: 3.0, cam: t => { const u = eio(pr(t, 1.9, 3.0)); return [L3([-1.15, 8.6, 1.4], [0.05, 6.6, 3.2], u), L3([-1.15, 0.3, 0.05], [0.05, 0.4, 0.2], u), 30]; } },
  { t0: 3.0, t1: 5.5, cam: t => [[0.4, 1.8, 7.8], [0, 1.2, 0.3], 30] },
  { t0: 5.5, t1: 9.0, cam: t => { const u = ss(pr(t, 5.5, 9)); return [L3([0.45, 1.6, 6.1], [0.35, 1.55, 5.5], u), [0, 1.2, 0.7], 30]; } },
  { t0: 9.0, t1: 13.0, cam: t => [[-0.8, 3.3, 5.3], [-0.4, 0.6, 0.45], 36] },
  { t0: 13.0, t1: 16.0, cam: t => [[0.15, 1.45, 4.4], [0, 1.12, 0.7], 30] },
  { t0: 16.0, t1: 19.5, cam: t => { const u = eio(pr(t, 16.0, 17.6)); return [L3([0, 1.9, 6.9], [0, 2.6, 8.1], u), L3([0, 1.3, -0.1], [0, 1.6, -0.4], u), 34]; } },
  { t0: 19.5, t1: 23.1, cam: t => [[0.3, 2.3, 8.0], [0, 1.55, -0.1], 32] },
];

// ———————————————— Popo's acting ————————————————
const S = 0.62, FEET = [0, PAGE_Y + 0.05, 0.85];
const blinkAt = [6.2, 8.1, 12.2, 15.2, 21.6];
function popoState(t) {
  const o = { x: FEET[0], y: -3, z: FEET[2], s: S, ry: 0, expr: 'open', armL: 0.15, armR: 0.15, tail: 0, sticker: 0 };
  if (t >= 3.0) {
    const up = pr(t, 3.0, 3.45), hop = pr(t, 3.45, 3.95);
    if (t < 3.45) { o.y = lerp(-1.5, FEET[1] + 0.9, 1 - Math.pow(1 - up, 2)); o.z = HOLE.z; }
    else { o.y = lerp(FEET[1] + 0.9, FEET[1], hop * hop) + Math.sin(Math.PI * hop) * 0.25; o.z = lerp(HOLE.z, FEET[2], ss(hop)); }
    if (t >= 3.95) { o.y = FEET[1]; o.z = FEET[2]; }
    o.armL = o.armR = t < 3.95 ? 2.3 : 0.2; o.expr = t < 3.95 ? 'happy' : 'open';
    if (t >= 3.95) { const b = pr(t, 3.95, 4.5), k = Math.exp(-b * 4) * Math.cos(b * 13); o.sqx = 1 + 0.16 * k; o.sqy = 1 - 0.18 * k; }
    if (t >= 4.5 && t < 5.2) { const w = Math.sin((t - 4.5) * 30) * (1 - pr(t, 4.5, 5.2)); o.ry = 0.25 * w; o.tail = 0.4 * w; o.expr = 'happy'; }
  }
  if (t >= 5.5 && t < 9.0) {
    const lift = back(pr(t, 5.5, 5.85), 2.0);
    const w = t > 5.85 ? Math.sin((t - 5.85) / (BEAT / 2) * Math.PI) : 0;
    o.expr = t > 5.75 ? 'happy' : 'open';
    o.armR = lerp(0.15, 2.45, lift) + 0.38 * w; o.armFwdR = 0.25 * lift;
    o.lean = -0.05 * lift - 0.03 * w; o.earR = 0.12 * Math.abs(w); o.earL = 0.06 * Math.abs(w);
    o.tail = 0.25 * Math.sin(t * 5); o.sqy = 1 + 0.02 * Math.abs(w); o.sqx = 1 - 0.015 * Math.abs(w);
  }
  if (t >= 9.0 && t < 13.0) {
    const u = ss(pr(t, 9.0, 9.5)); o.ry = -0.7 * u; o.armL = lerp(0.15, 1.45, back(pr(t, 9.1, 9.6), 1.6)); o.armFwdL = 0.5 * u; o.expr = t > 10.5 ? 'grumpy' : 'open'; o.tail = 0.2 * Math.sin(t * 5);
    if (t > 10.5 && t < 11.4) { const st = Math.sin((t - 10.5) * 28) * (1 - pr(t, 10.5, 11.4)); o.sqy = 1 - 0.04 * Math.abs(st); }
    if (t > 11.6) o.ry = lerp(-0.7, 0.1, ss(pr(t, 11.6, 12.0)));
  }
  if (t >= 13.0) { o.ry = 0; o.armL = o.armR = 0.2; o.sticker = eio(pr(t, 13.35, 13.8)); o.expr = t > 13.9 ? 'grumpy' : 'open'; if (t >= 13.8 && t < 14.3) { const b = pr(t, 13.8, 14.3), k = Math.exp(-b * 5) * Math.cos(b * 15); o.sqx = 1 + 0.12 * k; o.sqy = 1 - 0.13 * k; } o.tailPuff = ss(pr(t, 14.0, 14.4)); o.armL = o.armR = t > 14.2 ? 0.65 : 0.2; o.armFwdL = o.armFwdR = t > 14.2 ? 0.9 : 0; }
  if (t >= 16.0) { o.sticker = 1; o.expr = t > 16.9 ? 'happy' : 'open'; o.tailPuff = 0.4; o.armFwdL = o.armFwdR = 0; const ph = ((t - 16.9) / BEAT) % 1; const hop = t > 16.9 && t < 19.0 ? Math.sin(Math.PI * clamp(ph * 1.7)) : 0; o.y = FEET[1] + 0.12 * hop; o.armL = o.armR = t > 16.9 ? 2.2 : 0.3; o.sqy = 1 + 0.05 * hop; o.sqx = 1 - 0.04 * hop; }
  if (t >= 19.5) { o.y = FEET[1]; o.sqx = o.sqy = 1; o.expr = 'happy'; const w = Math.sin((t - 19.5) / (BEAT / 2) * Math.PI); o.armR = 2.3 + 0.35 * w; o.armL = 2.3 - 0.35 * w; o.tail = 0.2 * Math.sin(t * 4); o.tailPuff = 0.2; o.lean = 0.03 * w; }
  if (o.expr === 'open' && blinkAt.some(b => t > b && t < b + 0.1)) o.expr = 'blink';
  return o;
}

let tagLesser = false;
export function frame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const [cp, ct, fov] = shot.cam(t);
  camera.position.set(...cp); camera.lookAt(...ct); camera.fov = fov; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  book.rotation.z = (t > 2.2 && t < 2.45 ? 0.012 : t > 2.6 && t < 2.85 ? -0.016 : 0) * Math.sin(t * 90);
  const o = popoState(t); posePopo(P, o);
  P.root.visible = t >= 3.0;
  if (tagLesser !== (t >= 13.8)) { tagLesser = t >= 13.8; drawTag(P, tagLesser); }
  const lift = Math.max(0, o.y - FEET[1]); shadow.visible = t >= 3.95; shadow.position.set(o.x, PAGE_Y + 0.085, o.z);
  shadow.scale.setScalar(0.75 * (1 + lift * 0.3)); shadow.material.uniforms.uA.value = 0.5 / (1 + lift * 2);
  const bump = (t > 2.2 && t < 2.45 ? Math.sin(pr(t, 2.2, 2.45) * Math.PI) * 0.15 : 0) + (t > 2.6 && t < 2.85 ? Math.sin(pr(t, 2.6, 2.85) * Math.PI) * 0.25 : 0);
  const open = t < 3.0 ? bump : 1.95 * back(pr(t, 3.0, 3.3), 1.4);
  FLAPS.forEach(f => { f.hinge.visible = t >= 2.98; f.inner.rotation.x = f.flip * open * (0.9 + 0.2 * f.d); });
  holeMesh.visible = t >= 2.98;
  SHREDS.forEach((s, i) => { const u = t - 3.02; s.m.visible = u > 0 && u < 3.0; if (!s.m.visible) return;
    const up = Math.min(u, 0.6), fall = Math.max(0, u - 0.6);
    const yy = Math.max(PAGE_Y + 0.09, PAGE_Y + 0.1 + s.vy * up - 2.6 * up * up - fall * 0.55);
    s.m.position.set(HOLE.x + s.vx * eo(u / 1.6) * 0.9 + Math.sin(u * s.sp + s.ph) * 0.08, yy, HOLE.z + s.vz * eo(u / 1.6) * 0.9);
    s.m.rotation.set(-Math.PI / 2 + Math.sin(u * s.sp + s.ph) * (yy > PAGE_Y + 0.1 ? 0.9 : 0.05), u * 1.5, i); });
  signPiv.rotation.x = -Math.PI / 2 * (1 - back(pr(t, 16.3, 16.95), 2.2));
  signPiv.visible = t > 16.25;
  renderer.render(scene, camera);
  drawOverlay(t);
}

export function model(v) {
  book.visible = false; signPiv.visible = false; FLAPS.forEach(f => f.hinge.visible = false); holeMesh.visible = false; SHREDS.forEach(s => s.m.visible = false);
  P.root.visible = true; shadow.visible = true;
  const o = { x: 0, y: 0, z: 0, s: 1, expr: 'open', armL: 0.15, armR: 0.15 };
  if (v === 'q') o.ry = 0.6;
  if (v === 'happy') { o.expr = 'happy'; o.armR = 2.5; }
  if (v === 'grumpy') { o.expr = 'grumpy'; o.tailPuff = 1; o.sticker = 1; o.armL = o.armR = 0.65; o.armFwdL = o.armFwdR = 0.9; drawTag(P, true); }
  posePopo(P, o); shadow.position.set(0, 0.005, 0); shadow.scale.setScalar(1.3);
  camera.position.set(0.3, 2.0, 9.0); camera.lookAt(0, 1.45, 0); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}

// Instagram profile picture: ?test=profile&bg=cream|mint|orange  (render at 1080x1080; the circle crop keeps the face)
export function profile(bgName) {
  book.visible = false; signPiv.visible = false; FLAPS.forEach(f => f.hinge.visible = false); holeMesh.visible = false; SHREDS.forEach(s => s.m.visible = false);
  ground.visible = false; shadow.visible = false; P.root.visible = true;
  const BGS = { cream: [0xfff1cf, 0xffe2a8], mint: [0xd9f2e4, 0xb9e3cc], orange: [0xffd29a, 0xf6b46a] };
  const [a, b] = BGS[bgName] || BGS.cream; BG_TOP.set(a); BG_BOT.set(b);
  drawTag(P, true);
  posePopo(P, { x: 0, y: 0, z: 0, s: 1, expr: 'happy', armL: 0.25, armR: 2.45, armFwdR: 0.25, earR: 0.1, lean: -0.05, sticker: 1, tailPuff: 0.3 });
  camera.position.set(0.15, 2.05, 6.4); camera.lookAt(0.05, 1.62, 0); camera.fov = 30; camera.aspect = W / H; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}

// Reels cover: ?test=cover&v=hook|title  (1080x1920; text kept inside the 3:4 grid crop, y 240–1680)
export function cover(v) {
  const t = v === 'title' ? 7.0 : 14.8;
  frame(t); og.clearRect(0, 0, W, H);
  const pill = (x, y, txt, bg, fg, sz) => { og.font = `800 ${sz}px ${FONT}`; const w = og.measureText(txt).width + sz * 1.1, h = sz * 1.7; og.fillStyle = bg; rr(og, x - w / 2, y - h / 2, w, h, h / 2); og.fill(); og.fillStyle = fg; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(txt, x, y + sz * 0.05); };
  const big = (txt, y, sz, col) => { og.font = `800 ${sz}px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = sz * 0.28; og.strokeStyle = '#fffaea'; og.strokeText(txt, W / 2, y); og.lineWidth = sz * 0.12; og.strokeStyle = 'rgba(107,76,47,.35)'; og.fillStyle = col; og.fillText(txt, W / 2, y); };
  // soft top wash so text reads over fur
  const gr = og.createLinearGradient(0, 0, 0, 820); gr.addColorStop(0, 'rgba(255,248,232,.9)'); gr.addColorStop(.55, 'rgba(255,248,232,.55)'); gr.addColorStop(1, 'rgba(255,248,232,0)'); og.fillStyle = gr; og.fillRect(0, 0, W, 820);
  if (v === 'title') {
    pill(W / 2, 320, 'EP.1 · 억울한 이름 협회', '#f2a23c', '#fff', 46);
    big('원조 판다의', 450, 104, '#6b4c2f'); big('첫 인사 🐾'.replace(' 🐾',''), 575, 104, '#d9572b');
  } else {
    pill(W / 2, 320, 'EP.1 · 억울한 이름 협회', '#f2a23c', '#fff', 46);
    big("'판다'는 원래", 440, 100, '#6b4c2f');
    big('내 이름이었어!', 560, 100, '#d9572b');
  }
}

// gentle cover: medium shot, sulky (no eyebrows), the line in a speech bubble, no white wash
export function coverSoft() {
  frame(14.8); og.clearRect(0, 0, W, H);
  FLAPS.forEach(f => f.hinge.visible = false); holeMesh.visible = false; SHREDS.forEach(s => s.m.visible = false);
  posePopo(P, { x: 0, y: PAGE_Y + 0.05, z: 0.85, s: 0.62, expr: 'pout', look: [0, -0.5], armL: 0.55, armR: 0.55, armFwdL: 0.8, armFwdR: 0.8, sticker: 1, tailPuff: 0.2, lean: 0.06, earL: -0.12, earR: -0.12 });
  shadow.visible = true; shadow.position.set(0, PAGE_Y + 0.085, 0.85); shadow.scale.setScalar(0.75); shadow.material.uniforms.uA.value = 0.5;
  camera.position.set(0.4, 2.6, 10.2); camera.lookAt(0, 1.75, 0.4); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera);
  // badge
  og.font = `800 44px ${FONT}`; const bt = 'EP.1 · 억울한 이름 협회'; const bw = og.measureText(bt).width + 70;
  og.fillStyle = '#f2a23c'; rr(og, W / 2 - bw / 2, 300, bw, 78, 39); og.fill(); og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(bt, W / 2, 341);
  // speech bubble with the line
  const w = 860, h = 270, x = W / 2 - w / 2, y = 430;
  og.fillStyle = 'rgba(90,60,30,.14)'; rr(og, x + 6, y + 12, w, h, 120); og.fill();
  og.fillStyle = '#fffaea'; rr(og, x, y, w, h, 120); og.fill(); og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.beginPath(); og.moveTo(W / 2 - 34, y + h - 2); og.lineTo(W / 2 + 6, y + h + 52); og.lineTo(W / 2 + 40, y + h - 2); og.closePath(); og.fillStyle = '#fffaea'; og.fill();
  og.save(); og.translate(x + 140, y - 4); og.rotate(-0.06); og.fillStyle = '#f2a23c'; rr(og, -95, -36, 190, 72, 36); og.fill(); og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.fillText('포포', 0, 3); og.restore();
  og.font = `800 76px ${FONT}`; og.fillStyle = '#6b4c2f'; og.fillText("'판다'는 원래", W / 2, y + 100); og.fillStyle = '#d9572b'; og.fillText('내 이름이었어…', W / 2, y + 190);
}
