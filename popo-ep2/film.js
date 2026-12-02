// 억울한 이름 협회 2화 — 룽지 「저는 돼지도 기니도 아니에요」. Plush fur 3D, 1080×1920, 24 fps.
import * as THREE from 'three';
import { LIGHT } from './plush.js';
import { makePopo, posePopo, drawTag } from './popo.js';
import { makeKyu, poseKyu, makePig } from './kyu.js';
const W = innerWidth, H = innerHeight;
export const DUR = 23;
const BPM = 104, BEAT = 60 / BPM;
const FONT = 'NSR';
await Promise.all(['800 80px NSR', '700 80px NSR', '700 80px Gaegu'].map(f => document.fonts.load(f, '룽지기니피그돼지')));

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ———————— the pig "photo" for the encyclopedia ————————
const PHOTO = document.createElement('canvas'); PHOTO.width = 880; PHOTO.height = 720;
{
  const ps = new THREE.Scene();
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vU; void main(){ vec3 c = mix(vec3(.62,.78,.45), vec3(.70,.86,.96), smoothstep(.42,.6,vU.y)); gl_FragColor = vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  bg.position.z = -9; ps.add(bg);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x7fa64a, roughness: 1 })); gnd.rotation.x = -Math.PI / 2; ps.add(gnd);
  ps.add(new THREE.HemisphereLight(0xf2f7ff, 0x6a7f3a, 1.3));
  const kl = new THREE.DirectionalLight(0xfff2dc, 2.0); kl.position.set(-3, 5, 4); ps.add(kl);
  const pig = makePig(); pig.rotation.y = 0.45; ps.add(pig);
  const pc = new THREE.PerspectiveCamera(28, PHOTO.width / PHOTO.height, 0.1, 100); pc.position.set(1.2, 2.0, 6.4); pc.lookAt(0.1, 1.15, 0);
  LIGHT.cam.copy(pc.position);
  renderer.setViewport(0, 0, PHOTO.width, PHOTO.height); renderer.setScissor(0, 0, PHOTO.width, PHOTO.height); renderer.setScissorTest(true);
  renderer.render(ps, pc);
  PHOTO.getContext('2d').drawImage(renderer.domElement, 0, H - PHOTO.height, PHOTO.width, PHOTO.height, 0, 0, PHOTO.width, PHOTO.height);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
}

// ———————— the room (same as EP.1) ————————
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

// ———————— the encyclopedia, open at 돼지 | 기니피그 ————————
const book = new THREE.Group(); scene.add(book);
const PAGE_Y = 0.3, BW = 2.5, BD = 1.7, PAPER = '#fbf5e9';
{
  const cover = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 3.62), new THREE.MeshStandardMaterial({ color: 0x3e8c86, roughness: 0.7 })); cover.position.y = 0.045; book.add(cover);
  const ec = document.createElement('canvas'); ec.width = 64; ec.height = 64; const eg = ec.getContext('2d');
  eg.fillStyle = '#f4ead8'; eg.fillRect(0, 0, 64, 64); eg.strokeStyle = 'rgba(150,120,90,.35)'; for (let y = 2; y < 64; y += 4) { eg.beginPath(); eg.moveTo(0, y); eg.lineTo(64, y); eg.stroke(); }
  const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const block = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 3.4), new THREE.MeshStandardMaterial({ map: et, roughness: 0.9 })); block.position.y = 0.2; book.add(block);
}
function pageCanvas(draw) { const c = document.createElement('canvas'); c.width = 1100; c.height = 1500; const g = c.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1100, 1500); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function pageGeo(side) {
  const g = new THREE.PlaneGeometry(BW, BD * 2, 40, 4); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const u = (x + BW / 2) / BW; const fg = side < 0 ? 1 - u : u; p.setY(i, 0.075 * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, fg * 2.2)), 0.6) - 0.02 * fg); }
  g.translate(side * BW / 2, PAGE_Y, 0); g.computeVertexNormals(); return g;
}
const leftTex = pageCanvas(g => {
  g.fillStyle = '#9a7a5a'; g.font = `700 44px ${FONT}`; g.fillText('동물 도감 · 멧돼지과', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = `800 210px ${FONT}`; g.fillText('돼지', 80, 360);
  g.save(); g.translate(110, 470); g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(10, 14, 880, 720); g.fillStyle = '#fff'; g.fillRect(-14, -14, 908, 748); g.drawImage(PHOTO, 0, 0); g.restore();
  g.fillStyle = '#5a4030'; g.font = `800 52px ${FONT}`; g.fillText('돼지 (Pig)', 90, 1290); g.font = `700 40px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('울음소리: 꿀꿀', 90, 1352);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('201', 90, 1440);
});
const rightTex = pageCanvas(g => {
  g.fillStyle = '#2f1a10'; g.font = `800 80px ${FONT}`; g.fillText('기니피그', 90, 210); g.font = `700 48px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('(Guinea pig) · 쥐목', 90, 290);
  g.fillStyle = '#d7c6ad'; for (let i = 0; i < 7; i++) { const w = 860 - (i % 3) * 120; g.fillRect(300, 380 + i * 70, w - 210, 22); }
  g.fillStyle = '#fff2c4'; g.fillRect(90, 1000, 920, 220); g.strokeStyle = '#d9b75c'; g.lineWidth = 6; g.strokeRect(90, 1000, 920, 220);
  g.fillStyle = '#6a4a20'; g.font = `800 46px ${FONT}`; g.fillText('※ 이름에 "피그(돼지)"가 있지만', 130, 1090); g.fillText('   돼지와는 남남이에요', 130, 1160);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('202', 960, 1440);
});
[[-1, leftTex], [1, rightTex]].forEach(([s, t]) => book.add(new THREE.Mesh(pageGeo(s), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }))));

// club sign (already standing: this is the club's office now)
const signPiv = new THREE.Group(); signPiv.position.set(0, PAGE_Y + 0.07, -1.25); book.add(signPiv);
{
  const c = document.createElement('canvas'); c.width = 1400; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#fff9e6'; rr(g, 10, 10, 1380, 620, 90); g.fill(); g.lineWidth = 18; g.strokeStyle = '#e0923a'; g.stroke();
  g.fillStyle = '#e0923a'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.fillText('회원 모집 중', 700, 165);
  g.fillStyle = '#5c4630'; g.font = `800 196px ${FONT}`; g.fillText('억울한 이름', 700, 395); g.font = `800 140px ${FONT}`; g.fillStyle = '#e0923a'; g.fillText('협회', 700, 565);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.19, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: t, roughness: 0.8 } : { color: 0xe8d4b0, roughness: 0.9 })));
  board.position.y = 2.15; signPiv.add(board);
  [-0.85, 0.85].forEach(x => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9bf94, roughness: 0.9 })); post.position.set(x, 0.8, 0); signPiv.add(post); });
}

// application form lying on the page, and the approval stamp
const formCv = document.createElement('canvas'); formCv.width = 700; formCv.height = 900;
const formTex = new THREE.CanvasTexture(formCv); formTex.colorSpace = THREE.SRGBColorSpace; formTex.anisotropy = 8;
function drawForm(stamp) {
  const g = formCv.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 700, 900); g.strokeStyle = '#e0923a'; g.lineWidth = 14; g.strokeRect(20, 20, 660, 860);
  g.fillStyle = '#e0923a'; g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillText('회원 신청서', 350, 130); g.font = `800 44px ${FONT}`; g.fillText('No.2', 350, 195);
  g.textAlign = 'left'; g.fillStyle = '#5c4630'; g.font = `800 40px ${FONT}`;
  g.fillText('이름: 기니피그', 70, 320); g.fillText('억울한 점:', 70, 420); g.font = `700 38px ${FONT}`; g.fillText('돼지도 아니고', 90, 490); g.fillText('기니도 아니에요…', 90, 550);
  g.fillStyle = '#d7c6ad'; g.fillRect(70, 640, 560, 6); g.fillRect(70, 720, 560, 6);
  if (stamp > 0) { g.save(); g.translate(500, 740); g.rotate(-0.25); g.scale(stamp, stamp); g.globalAlpha = 0.9; g.strokeStyle = '#d63a2a'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke(); g.fillStyle = '#d63a2a'; g.font = `800 86px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('승인', 0, 6); g.restore(); }
  formTex.needsUpdate = true;
}
const form = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: formTex, roughness: 0.9 }));
form.rotation.x = -Math.PI / 2; form.rotation.z = 0.12; form.position.set(0.0, PAGE_Y + 0.085, 1.3); scene.add(form);

// ———————— characters ————————
const P = makePopo(); scene.add(P.root); drawTag(P, true);
const K = makeKyu(); scene.add(K.root);
// a big crayon spanning Popo's paw → the point on Kyu's tag being written (placed every frame)
const crayon = new THREE.Group(); scene.add(crayon);
{ const mat = new THREE.MeshStandardMaterial({ color: 0xe0612e, roughness: 0.6 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.88, 16), mat); b.position.y = 0.56; crayon.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 16), mat); tip.position.y = 0.06; crayon.add(tip); const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0xfff6e2, roughness: 0.8 })); wrap.position.y = 0.66; crayon.add(wrap); }
const mkShadow = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0.45 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(.25,.13,.06, uA*exp(-d*d*3.)); }' })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
const shP = mkShadow(), shK = mkShadow();
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);

// ———————— helpers ————————
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pr = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const toScreen = v => { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; };

// ———————— dialogue ————————
const CPS = 16;
export const SUBS = [
  { t0: 0.15, t1: 2.0, text: '저 돼지 아니에요!', who: '기니피그', top: true },
  { t0: 2.4, t1: 4.9, text: '억울한 사연 접수합니다~\n누가 그렇게 억울해?', who: '포포' },
  { t0: 7.3, t1: 9.0, text: '저는 돼지가 아니라…\n햄스터 친구예요!', who: '기니피그' },
  { t0: 12.1, t1: 14.0, text: '돼지도 기니도 아니면…\n저는 누구죠?', who: '기니피그' },
  { t0: 15.6, t1: 17.2, text: '오늘부터 넌 룽지야!', who: '포포' },
  { t0: 17.6, t1: 19.9, text: '억울한 이름 협회에\n온 걸 환영해!', who: '포포' },
  { t0: 20.2, t1: 22.9, text: '다음 억울한 동물은\n누구?!', who: '룽지' },
];
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
SUBS.forEach(S => { [...S.text.replace(/\n/g, '')].forEach((ch, i) => { if (ch !== ' ' && i % 2 === 0) ev(S.t0 + 0.12 + i / CPS, 'blip', { i, who: S.who }); }); ev(S.t0, 'bubble'); });
ev(0, 'room'); ev(0.1, 'squeak'); ev(2.0, 'whoosh'); ev(6.0, 'oink'); ev(6.6, 'squeak'); ev(7.2, 'card');
ev(9.8, 'rip'); ev(11.2, 'rip'); ev(14.0, 'whoosh'); [14.6, 14.9, 15.2, 15.5].forEach(t => ev(t, 'scribble'));
ev(17.3, 'stamp'); ev(17.8, 'badge'); [18.1, 18.65, 19.2, 19.75].forEach(t => ev(t, 'hop')); ev(20.0, 'badge');

function bubble(S, t) {
  const a = ss(pr(t, S.t0, S.t0 + 0.18)) * (1 - ss(pr(t, S.t1 - 0.15, S.t1)));
  const sc = 0.85 + 0.15 * back(pr(t, S.t0, S.t0 + 0.28), 2.4);
  const lines = S.text.split('\n'); const sz = 66, lh = sz * 1.32;
  const bw = 940, bh = 110 + lines.length * lh, cx = W / 2, cy = S.top ? 330 : 1590;
  og.save(); og.globalAlpha = a; og.translate(cx, cy); og.scale(sc, sc);
  og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -bw / 2 + 6, -bh / 2 + 12, bw, bh, bh * 0.48); og.fill();
  og.fillStyle = '#fffaea'; rr(og, -bw / 2, -bh / 2, bw, bh, bh * 0.48); og.fill(); og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.font = `800 46px ${FONT}`; const pw = og.measureText(S.who).width + 80;
  og.save(); og.translate(-bw / 2 + 60 + pw / 2, -bh / 2 - 6); og.rotate(-0.06);
  og.fillStyle = S.who === '포포' ? '#f2a23c' : '#e8806a'; rr(og, -pw / 2, -40, pw, 80, 40); og.fill();
  og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(S.who, 0, 3); og.restore();
  const n = Math.floor((t - S.t0 - 0.12) * CPS); let used = 0;
  og.font = `800 ${sz}px ${FONT}`; og.textBaseline = 'middle'; og.fillStyle = '#6b4c2f';
  lines.forEach((ln, i) => { const chars = [...ln]; const show = chars.slice(0, Math.max(0, n - used)).join(''); used += chars.length; const full = og.measureText(ln).width; og.textAlign = 'left'; og.fillText(show, -full / 2, (i - (lines.length - 1) / 2) * lh + 8); });
  if (n >= used && Math.floor(t * 3) % 2 === 0) { og.fillStyle = '#f2a23c'; og.beginPath(); og.moveTo(bw / 2 - 90, bh / 2 - 46); og.lineTo(bw / 2 - 58, bh / 2 - 46); og.lineTo(bw / 2 - 74, bh / 2 - 26); og.closePath(); og.fill(); }
  og.restore();
}
function sfxText(txt, x, y, t0, t1, t, col, sz, rot) {
  if (t < t0 || t > t1) return; const a = 1 - ss(pr(t, t1 - 0.15, t1)), sc = back(pr(t, t0, t0 + 0.2), 2.6);
  og.save(); og.globalAlpha = a; og.translate(x, y); og.rotate(rot); og.scale(sc, sc); og.font = `800 ${sz}px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle';
  og.lineJoin = 'round'; og.lineWidth = sz * 0.22; og.strokeStyle = '#fffaea'; og.strokeText(txt, 0, 0); og.fillStyle = col; og.fillText(txt, 0, 0); og.restore();
}
function drawOverlay(t, kyuHead) {
  og.clearRect(0, 0, W, H);
  const S0 = SUBS.find(s => t >= s.t0 && t < s.t1); if (S0) bubble(S0, t);
  if (t > 7.2 && t < 9.0) {
    const a = ss(pr(t, 7.2, 7.45)) * (1 - ss(pr(t, 8.8, 9.0))), sc = 0.9 + 0.1 * back(pr(t, 7.2, 7.5), 2.2);
    og.save(); og.globalAlpha = a; og.translate(W / 2, 330); og.scale(sc, sc);
    const w = 920, h = 290; og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -w / 2 + 6, -h / 2 + 12, w, h, 60); og.fill();
    og.fillStyle = '#fffaea'; rr(og, -w / 2, -h / 2, w, h, 60); og.fill(); og.lineWidth = 6; og.strokeStyle = '#8fc9a8'; og.stroke();
    og.fillStyle = '#8fc9a8'; rr(og, -w / 2 + 40, -h / 2 - 34, 330, 72, 36); og.fill();
    og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('알고 있었나요?', -w / 2 + 205, -h / 2 + 2);
    og.fillStyle = '#6b4c2f'; og.font = `800 54px ${FONT}`; og.fillText('기니피그는 돼지가 아니라', 0, -20); og.fillText('쥐·햄스터와 같은 설치류!', 0, 62);
    og.restore();
  }
  if (kyuHead) {
    sfxText('꿀꿀?', kyuHead[0] + 170, kyuHead[1] - 170, 5.95, 6.55, t, '#e88a9a', 96, -0.12);
    sfxText('뀨잇!!', kyuHead[0] + 150, kyuHead[1] - 200, 6.6, 7.25, t, '#e0612e', 130, 0.1);
    sfxText('뀨잇!', kyuHead[0] + 180, kyuHead[1] - 160, 0.05, 1.9, t, '#e0612e', 110, 0.12);
    sfxText('쾅!', W * 0.72, H * 0.6, 17.3, 17.9, t, '#d63a2a', 140, -0.1);
  }
  if (t > 20.0) { const a = ss(pr(t, 20.0, 20.3)); og.save(); og.globalAlpha = a; og.fillStyle = '#f2a23c'; rr(og, W - 360, 70, 300, 110, 55); og.fill(); og.fillStyle = '#fff'; og.font = `800 54px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('EP.2 룽지', W - 210, 128); og.restore(); }
}

// ———————— shots ————————
const KP = [-0.72, PAGE_Y + 0.05, 0.85], PP = [0.62, PAGE_Y + 0.05, 0.6];
const SHOTS = [
  { t0: 0, t1: 2.0, cam: t => [[-0.62, 0.92, 3.75], [-0.72, 0.66, 0.85], 30] },
  { t0: 2.0, t1: 5.0, cam: t => { const u = ss(pr(t, 2, 5)); return [L3([-0.3, 1.9, 7.4], [-0.3, 1.8, 6.9], u), [-0.22, 0.95, 0.45], 30]; } },
  { t0: 5.0, t1: 9.0, cam: t => [[-0.15, 2.5, 4.9], [-1.05, 0.45, 0.3], 36] },
  { t0: 9.0, t1: 14.0, cam: t => [[-0.64, 0.86, 3.6], [-0.72, 0.58, 0.85], 30] },
  { t0: 14.0, t1: 17.0, cam: t => [[-0.38, 1.35, 5.6], [-0.33, 0.7, 0.85], 34] },
  { t0: 17.0, t1: 20.0, cam: t => [[-0.3, 1.5, 6.1], [-0.22, 0.78, 0.5], 32] },
  { t0: 20.0, t1: 23.1, cam: t => [[-0.3, 1.55, 6.4], [-0.22, 0.82, 0.45], 32] },
];

function kyuState(t) {
  const o = { x: KP[0], y: KP[1], z: KP[2], s: 0.45, ry: 0.15, expr: 'open', tag: { mode: 'full' } };
  if (t < 2.0) { o.cheek = 0.8 * ss(pr(t, 0.05, 0.3)) * (1 - ss(pr(t, 1.6, 1.95))); o.expr = 'wide'; o.look = [0, 1]; o.ry = 0; const b = Math.sin(t * 40) * (1 - pr(t, 0.05, 0.5)); o.sqx = 1 + 0.06 * Math.abs(b); o.sqy = 1 - 0.05 * Math.abs(b); o.ear = 0.3; }
  if (t >= 2.0 && t < 5.0) { o.ry = 0.35; o.look = [1, 0]; }
  if (t >= 5.0 && t < 9.0) { o.ry = -0.55; o.look = [-1, -0.5];
    if (t > 5.95 && t < 6.6) { o.cheek = 0.5; o.sqy = 1.04; }
    if (t >= 6.6 && t < 7.25) { o.expr = 'wide'; const j = Math.sin((t - 6.6) * 30) * (1 - pr(t, 6.6, 7.2)); o.y = KP[1] + 0.08 * Math.abs(j); o.ear = 0.5; }
    if (t >= 7.25) { o.ry = lerp(-0.55, 0.05, ss(pr(t, 7.25, 7.6))); o.look = [0, 0]; o.expr = 'pout'; }
  }
  if (t >= 9.0) { o.ry = 0; o.look = [0, 1.5]; o.pawFwd = 0.9; o.pawL = 0.3; o.pawR = 0.3; }
  if (t >= 9.0 && t < 14.0) {
    const tug1 = ss(pr(t, 9.3, 9.8)), tug2 = ss(pr(t, 10.7, 11.2));
    o.pawR = 0.3 + 0.5 * tug1 * (1 - pr(t, 9.8, 10.2)); o.pawL = 0.3 + 0.5 * tug2 * (1 - pr(t, 11.2, 11.6));
    o.tornPig = pr(t, 9.8, 10.7); o.tornGi = pr(t, 11.2, 12.1);
    o.tag = { mode: t < 9.8 ? 'full' : t < 11.2 ? 'gi' : 'empty' };
    o.expr = t > 11.6 ? 'pout' : 'open'; if (t > 12.1) { o.look = [0, 0]; o.ear = -0.2; }
  }
  if (t >= 14.0) { o.tag = { mode: t < 14.6 ? 'empty' : 'named', write: pr(t, 14.6, 15.6) }; o.look = [0.8, 0.5]; if (t < 17.0) o.ry = 0.75; o.expr = t > 15.7 ? 'happy' : 'open'; o.pawFwd = 0.4; }
  if (t >= 17.0) { o.badge = back(pr(t, 17.8, 18.05), 2.4); o.expr = 'happy'; o.look = [0, 0];
    if (t > 18.0 && t < 20.2) { const ph = ((t - 18.0) / (BEAT)) % 1; const hop = Math.sin(Math.PI * clamp(ph * 1.6)); o.y = KP[1] + 0.32 * hop; o.ry = 0.25 * Math.sin((t - 18) * 6); o.sqy = 1 + 0.08 * hop; o.sqx = 1 - 0.06 * hop; o.pawL = o.pawR = 0.4 * hop; o.ear = 0.4 * hop; } }
  if (t >= 20.2) { o.y = KP[1]; o.ry = 0.1; const w = Math.sin((t - 20.2) / (BEAT / 2) * Math.PI); o.pawR = 1.6 + 0.3 * w; o.pawFwd = 0.2; o.sqx = o.sqy = 1; }
  return o;
}
function popoState(t) {
  const o = { x: PP[0], y: PP[1], z: PP[2], s: 0.62, ry: -0.2, expr: 'open', armL: 0.15, armR: 0.15, sticker: 1, tailPuff: 0.1 };
  crayon.visible = false;
  if (t < 5.0) { o.pitch = 0.12; o.look = [-0.5, -1]; o.armL = o.armR = 0.7; o.armFwdL = o.armFwdR = 0.9; if (t > 3.6) { o.pitch = 0; o.look = [-1, 0]; o.armR = 0.7 + 1.4 * ss(pr(t, 3.6, 3.9)); o.armFwdR = 0.4; o.expr = 'happy'; } }
  if (t >= 5.0 && t < 14.0) { o.ry = -0.5; o.look = [-1, 0]; if (t > 12.3) { o.expr = 'pout'; } }
  if (t >= 14.0 && t < 17.0) { const u = ss(pr(t, 14.0, 14.5)); o.x = lerp(PP[0], 0.32, u); o.z = lerp(PP[2], 1.45, u); o.ry = -1.25 * u; crayon.visible = true; o.armR = lerp(0.15, 0.45, u) + 0.08 * Math.sin(t * 30) * (t > 14.6 && t < 15.6 ? 1 : 0); o.armFwdR = 1.15 * u; o.expr = t > 15.6 ? 'happy' : 'open'; o.look = [-1, 0.5]; }
  if (t >= 17.0) { const u = ss(pr(t, 17.0, 17.15)); o.x = PP[0]; o.ry = -0.1; o.expr = 'happy'; o.armR = t < 17.35 ? lerp(2.2, 0.9, pr(t, 17.0, 17.3)) : 0.6; o.armFwdR = t < 17.5 ? 1.2 : 0.3; if (t > 17.5) { o.armL = o.armR = 2.0 + 0.2 * Math.sin(t * 8); o.armFwdR = 0; } }
  if (t >= 20.2) { const w = Math.sin((t - 20.2) / (BEAT / 2) * Math.PI); o.armR = 2.3 + 0.35 * w; o.armL = 2.3 - 0.35 * w; o.ry = -0.1; }
  return o;
}

let stampState = -1;
export function frame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const [cp, ct, fov] = shot.cam(t);
  camera.position.set(...cp); camera.lookAt(...ct); camera.fov = fov; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  const ko = kyuState(t), po = popoState(t);
  poseKyu(K, ko); posePopo(P, po);
  if (crayon.visible) {
    scene.updateMatrixWorld(true);
    const w = ko.tag?.write ?? 0, wig = (t > 14.6 && t < 15.6) ? Math.sin(t * 42) * 0.035 : 0;
    const lift = ss(pr(t, 15.7, 16.0)) * 0.22;
    const a = K.tag.localToWorld(new THREE.Vector3(-0.3 + 0.425 * w, wig + lift, 0.02 + lift * 0.6));
    const b = P.arms[1].localToWorld(new THREE.Vector3(0.0, -0.4, 0.12));
    const d = b.clone().sub(a), L = d.length();
    crayon.position.copy(a); crayon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); crayon.scale.set(1, L, 1);
  }
  const st = t >= 17.3 ? back(pr(t, 17.3, 17.5), 2.0) : 0; const sk = Math.round(st * 10); if (sk !== stampState) { stampState = sk; drawForm(st); }
  [[shK, ko, 0.5], [shP, po, 0.72]].forEach(([m, o, r]) => { const lift = Math.max(0, o.y - KP[1]); m.position.set(o.x, PAGE_Y + 0.085, o.z); m.scale.setScalar(r * (1 + lift * 0.4)); m.material.uniforms.uA.value = 0.5 / (1 + lift * 3); });
  renderer.render(scene, camera);
  const head = toScreen(new THREE.Vector3(ko.x, ko.y + 1.3 * ko.s, ko.z));
  drawOverlay(t, head);
}
export function model(v) {
  book.visible = false; form.visible = false; P.root.visible = false; shP.visible = false;
  poseKyu(K, { x: 0, y: 0, z: 0, s: 1, expr: v === 'happy' ? 'happy' : v === 'pout' ? 'pout' : 'open', ry: v === 'q' ? 0.6 : 0, tag: { mode: v === 'named' ? 'named' : 'full' }, badge: v === 'named' ? 1 : 0, cheek: v === 'pout' ? 1 : 0 });
  shK.position.set(0, 0.005, 0); shK.scale.setScalar(1.1);
  camera.position.set(0.2, 1.4, 6.5); camera.lookAt(0, 0.6, 0); camera.fov = 30; camera.updateProjectionMatrix(); LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}

// EP.2 cover (same frame as the EP.1 gentle cover): ?test=cover
export function cover() {
  frame(4.5); og.clearRect(0, 0, W, H);
  crayon.visible = false; form.visible = true; signPiv.visible = false;
  poseKyu(K, { x: KP[0] + 0.38, y: KP[1], z: KP[2] + 0.75, s: 0.58, ry: 0.12, expr: 'wide', look: [0, 0.6], cheek: 0.5, ear: 0.2, tag: { mode: 'full' }, pawFwd: 0.6, pawL: 0.3, pawR: 0.3 });
  posePopo(P, { x: 0.8, y: PP[1], z: -0.2, s: 0.62, ry: -0.4, expr: 'pout', look: [-1, 0], armL: 0.3, armR: 0.3, sticker: 1, tailPuff: 0.1 });
  [[shK, -0.34, 1.6, 0.65], [shP, 0.8, -0.2, 0.72]].forEach(([m, x, z, r]) => { m.position.set(x, PAGE_Y + 0.085, z); m.scale.setScalar(r); m.material.uniforms.uA.value = 0.5; });
  camera.position.set(-0.05, 2.5, 9.4); camera.lookAt(-0.05, 1.64, 0.4); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera);
  og.font = `800 44px ${FONT}`; const bt = 'EP.2 · 억울한 이름 협회'; const bw = og.measureText(bt).width + 70;
  og.fillStyle = '#f2a23c'; rr(og, W / 2 - bw / 2, 300, bw, 78, 39); og.fill(); og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(bt, W / 2, 341);
  const w = 860, h = 270, x = W / 2 - w / 2, y = 430;
  og.fillStyle = 'rgba(90,60,30,.14)'; rr(og, x + 6, y + 12, w, h, 120); og.fill();
  og.fillStyle = '#fffaea'; rr(og, x, y, w, h, 120); og.fill(); og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.beginPath(); og.moveTo(W / 2 - 120, y + h - 2); og.lineTo(W / 2 - 150, y + h + 52); og.lineTo(W / 2 - 60, y + h - 2); og.closePath(); og.fillStyle = '#fffaea'; og.fill();
  og.save(); og.translate(x + 165, y - 4); og.rotate(-0.06); og.fillStyle = '#e8806a'; rr(og, -120, -36, 240, 72, 36); og.fill(); og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.fillText('기니피그', 0, 3); og.restore();
  og.font = `800 76px ${FONT}`; og.fillStyle = '#6b4c2f'; og.fillText('저는 돼지도', W / 2, y + 100); og.fillStyle = '#d9572b'; og.fillText('기니도 아니에요…', W / 2, y + 190);
}
