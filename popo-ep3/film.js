// 억울한 이름 협회 3화 — 코알라 「제 영어 이름엔 곰이 있어요…」. Plush fur 3D, 1080×1920, 24 fps.
import * as THREE from 'three';
import { LIGHT } from './plush.js';
import { makePopo, posePopo, drawTag, makeGiant } from './popo.js';
import { makeKyu, poseKyu } from './kyu.js';
import { makeKoala, poseKoala, makeKoalaPhoto } from './koala.js';
const W = innerWidth, H = innerHeight;
export const DUR = 23.5;
const BPM = 104, BEAT = 60 / BPM;
const FONT = 'NSR';
await Promise.all(['800 80px NSR', '700 80px NSR', '700 80px Gaegu'].map(f => document.fonts.load(f, '코알라룽지곰학명유칼')));

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ———————— photos for the encyclopedia (rendered once) ————————
function photo(build, camPos, look, sky) {
  const cv = document.createElement('canvas'); cv.width = 880; cv.height = 720;
  const ps = new THREE.Scene();
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({ uniforms: { uA: { value: new THREE.Color(sky[0]) }, uB: { value: new THREE.Color(sky[1]) } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uA, uB; varying vec2 vU; void main(){ gl_FragColor = vec4(mix(uA, uB, smoothstep(.3,.75,vU.y)),1.);
      #include <colorspace_fragment>
    }` }));
  bg.position.z = -9; ps.add(bg);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: sky[2], roughness: 1 })); gnd.rotation.x = -Math.PI / 2; ps.add(gnd);
  ps.add(new THREE.HemisphereLight(0xf6f8ff, 0x6a6f4a, 1.3));
  const kl = new THREE.DirectionalLight(0xfff2dc, 2.0); kl.position.set(-3, 5, 4); ps.add(kl);
  ps.add(build());
  const pc = new THREE.PerspectiveCamera(28, cv.width / cv.height, 0.1, 100); pc.position.set(...camPos); pc.lookAt(...look);
  LIGHT.cam.copy(pc.position);
  renderer.setViewport(0, 0, cv.width, cv.height); renderer.setScissor(0, 0, cv.width, cv.height); renderer.setScissorTest(true);
  renderer.render(ps, pc);
  cv.getContext('2d').drawImage(renderer.domElement, 0, H - cv.height, cv.width, cv.height, 0, 0, cv.width, cv.height);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
  return cv;
}
const PH_PANDA = photo(() => { const g = makeGiant(); g.rotation.y = 0.35; return g; }, [1.1, 2.0, 6.6], [0.15, 1.35, 0], [0x2b4a1f, 0x8fae5a, 0x5d7a35]);
const PH_KOALA = photo(() => { const g = makeKoalaPhoto(); g.rotation.y = 0.3; return g; }, [1.0, 2.1, 7.0], [0.1, 1.5, 0], [0x9ab7c9, 0xd7e8f2, 0x8c9a6a]);

// ———————— the room ————————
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

// ———————— the encyclopedia: spread A (곰과) → spread B (코알라) ————————
const book = new THREE.Group(); scene.add(book);
const PAGE_Y = 0.3, BW = 2.5, BD = 1.7, PAPER = '#fbf5e9';
{
  const cover = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 3.62), new THREE.MeshStandardMaterial({ color: 0x3e8c86, roughness: 0.7 })); cover.position.y = 0.045; book.add(cover);
  const ec = document.createElement('canvas'); ec.width = 64; ec.height = 64; const eg = ec.getContext('2d');
  eg.fillStyle = '#f4ead8'; eg.fillRect(0, 0, 64, 64); eg.strokeStyle = 'rgba(150,120,90,.35)'; for (let y = 2; y < 64; y += 4) { eg.beginPath(); eg.moveTo(0, y); eg.lineTo(64, y); eg.stroke(); }
  const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const block = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 3.4), new THREE.MeshStandardMaterial({ map: et, roughness: 0.9 })); block.position.y = 0.2; book.add(block);
}
function pageCv(draw) { const c = document.createElement('canvas'); c.width = 1100; c.height = 1500; const g = c.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1100, 1500); draw(g); return c; }
function tex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function pageGeo(side) {
  const g = new THREE.PlaneGeometry(BW, BD * 2, 40, 4); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const u = (x + BW / 2) / BW; const fg = side < 0 ? 1 - u : u; p.setY(i, 0.075 * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, fg * 2.2)), 0.6) - 0.02 * fg); }
  g.translate(side * BW / 2, PAGE_Y, 0); g.computeVertexNormals(); return g;
}
const printPhoto = (g, ph) => { g.save(); g.translate(110, 470); g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(10, 14, 880, 720); g.fillStyle = '#fff'; g.fillRect(-14, -14, 908, 748); g.drawImage(ph, 0, 0); g.restore(); };
const A_L = tex(pageCv(g => {
  g.fillStyle = '#9a7a5a'; g.font = `700 44px ${FONT}`; g.fillText('동물 도감 · 곰과', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = `800 210px ${FONT}`; g.fillText('곰과', 80, 360); printPhoto(g, PH_PANDA);
  g.fillStyle = '#5a4030'; g.font = `800 52px ${FONT}`; g.fillText('자이언트판다', 90, 1290); g.font = `700 40px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('곰과의 대표 선수', 90, 1352);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('347', 90, 1440);
}));
const A_R = tex(pageCv(g => {
  g.fillStyle = '#2f1a10'; g.font = `800 80px ${FONT}`; g.fillText('곰과 친구들', 90, 220);
  ['불곰', '반달가슴곰', '북극곰', '말레이곰', '자이언트판다'].forEach((n, i) => { const y = 380 + i * 150; g.fillStyle = '#5a4030'; g.beginPath(); g.arc(120, y - 18, 22, 0, 7); g.fill(); g.font = `800 64px ${FONT}`; g.fillText(n, 170, y); g.fillStyle = '#d7c6ad'; g.fillRect(170, y + 30, 560, 14); });
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('348', 960, 1440);
}));
const B_L = tex(pageCv(g => {
  g.fillStyle = '#9a7a5a'; g.font = `700 44px ${FONT}`; g.fillText('동물 도감 · 유대류', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = `800 210px ${FONT}`; g.fillText('코알라', 80, 360); printPhoto(g, PH_KOALA);
  g.fillStyle = '#5a4030'; g.font = `800 52px ${FONT}`; g.fillText('코알라 (Koala)', 90, 1290); g.font = `700 40px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('하루 18~22시간 잠을 자요', 90, 1352);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('512', 90, 1440);
}));
const B_RCV = document.createElement('canvas'); B_RCV.width = 1100; B_RCV.height = 1500; const B_R = tex(B_RCV);
let underline = -1;
function drawBR(u) {
  const k = Math.round(u * 20); if (k === underline) return; underline = k;
  const g = B_RCV.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1100, 1500);
  g.fillStyle = '#9a7a5a'; g.font = `800 52px ${FONT}`; g.fillText('영어 이름', 90, 190);
  g.fillStyle = '#2f1a10'; g.font = `800 150px ${FONT}`; g.fillText('Koala', 90, 370); g.fillStyle = '#d63a2a'; g.fillText('bear', 560, 370);
  if (u > 0) { g.strokeStyle = '#d63a2a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(560, 400); g.lineTo(560 + 330 * Math.min(1, u * 1.6), 404); g.stroke(); }
  if (u > 0.55) { g.globalAlpha = Math.min(1, (u - 0.55) * 3); g.fillStyle = '#d63a2a'; g.font = `800 120px ${FONT}`; g.fillText('= 곰', 600, 560); g.globalAlpha = 1; }
  g.fillStyle = '#9a7a5a'; g.font = `700 42px ${FONT}`; g.fillText('학명 Phascolarctos도', 90, 720); g.fillText('"잿빛 주머니 곰"이라는 뜻', 90, 785);
  g.fillStyle = '#fff2c4'; g.fillRect(90, 1000, 920, 220); g.strokeStyle = '#d9b75c'; g.lineWidth = 6; g.strokeRect(90, 1000, 920, 220);
  // a tiny kangaroo silhouette
  g.fillStyle = '#8a6a4a'; g.beginPath(); g.ellipse(930, 1120, 40, 55, 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(960, 1050, 24, 0, 7); g.fill(); g.fillRect(950, 1010, 10, 30); g.beginPath(); g.moveTo(900, 1160); g.lineTo(840, 1190); g.lineTo(905, 1175); g.fill();
  g.fillStyle = '#6a4a20'; g.font = `800 46px ${FONT}`; g.fillText('※ 곰이 아니라 캥거루처럼', 130, 1090); g.fillText('   주머니에서 새끼를 키워요', 130, 1160);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('513', 960, 1440);
  B_R.needsUpdate = true;
}
drawBR(0);
const pageL = new THREE.Mesh(pageGeo(-1), new THREE.MeshStandardMaterial({ map: A_L, roughness: 0.92 })), pageR = new THREE.Mesh(pageGeo(1), new THREE.MeshStandardMaterial({ map: A_R, roughness: 0.92 }));
book.add(pageL, pageR);
// a page turning over (right → left), textured with the new left page on its back
const turnPiv = new THREE.Group(); turnPiv.position.set(0, PAGE_Y + 0.08, 0); book.add(turnPiv);
// front = the old right page (A_R), back = the new left page (B_L, mirrored so it reads correctly once turned over)
const B_L_back = B_L.clone(); B_L_back.wrapS = THREE.RepeatWrapping; B_L_back.repeat.x = -1; B_L_back.offset.x = 1; B_L_back.needsUpdate = true;
const turnGeo = new THREE.PlaneGeometry(BW, BD * 2, 24, 1);
{ const p = turnGeo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + BW / 2) / BW; p.setZ(i, 0.05 * Math.sin(Math.PI * u)); } turnGeo.computeVertexNormals(); }   // a soft bow, like real paper
const turnFront = new THREE.Mesh(turnGeo, new THREE.MeshStandardMaterial({ map: A_R, roughness: 0.92, side: THREE.FrontSide }));
const turnBack = new THREE.Mesh(turnGeo, new THREE.MeshStandardMaterial({ map: B_L_back, roughness: 0.92, side: THREE.BackSide }));
[turnFront, turnBack].forEach(m => { m.rotation.x = -Math.PI / 2; m.position.x = BW / 2; turnPiv.add(m); }); turnPiv.visible = false;

// club sign (from EP.2)
const signPiv = new THREE.Group(); signPiv.position.set(0, PAGE_Y + 0.07, -1.25); book.add(signPiv);
{
  const c = document.createElement('canvas'); c.width = 1400; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#fff9e6'; rr(g, 10, 10, 1380, 620, 90); g.fill(); g.lineWidth = 18; g.strokeStyle = '#e0923a'; g.stroke();
  g.fillStyle = '#e0923a'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.fillText('회원 모집 중', 700, 165);
  g.fillStyle = '#5c4630'; g.font = `800 196px ${FONT}`; g.fillText('억울한 이름', 700, 395); g.font = `800 140px ${FONT}`; g.fillStyle = '#e0923a'; g.fillText('협회', 700, 565);
  const t = tex(c);
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.19, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: t, roughness: 0.8 } : { color: 0xe8d4b0, roughness: 0.9 })));
  board.position.y = 2.15; signPiv.add(board);
  [-0.85, 0.85].forEach(x => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9bf94, roughness: 0.9 })); post.position.set(x, 0.8, 0); signPiv.add(post); });
}

// ———————— characters ————————
const P = makePopo(); scene.add(P.root); drawTag(P, true);
const K = makeKyu(); scene.add(K.root);
const A = makeKoala(); scene.add(A.root);
const mkShadow = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0.45 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(.25,.13,.06, uA*exp(-d*d*3.)); }' })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
const shP = mkShadow(), shK = mkShadow(), shA = mkShadow();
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
const COL = { '포포': '#f2a23c', '룽지': '#e8806a', '코알라': '#8f99ad' };
export const SUBS = [
  { t0: 0.6, t1: 2.9, text: '곰 인형이다! 뀨잇!', who: '룽지', top: true },
  { t0: 3.4, t1: 5.5, text: '저… 곰 아닌데요…', who: '코알라' },
  { t0: 5.9, t1: 8.9, text: '곰이 아니면…\n어디 있지?', who: '포포' },
  { t0: 9.6, t1: 11.5, text: '캥거루 친구였구나!', who: '포포' },
  { t0: 13.5, t1: 15.4, text: '근데… 제 영어 이름엔\n곰이 있어요…', who: '코알라' },
  { t0: 17.4, t1: 19.3, text: '억울해… 쿨…', who: '코알라' },
  { t0: 20.0, t1: 23.3, text: '쉿… 오늘부터 넌 유칼이야\n회원 No.3 환영해', who: '포포' },
];
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
SUBS.forEach(S => { [...S.text.replace(/\n/g, '')].forEach((ch, i) => { if (ch !== ' ' && i % 2 === 0) ev(S.t0 + 0.12 + i / CPS, 'blip', { i, who: S.who }); }); ev(S.t0, 'bubble'); });
ev(0, 'room'); ev(0.4, 'snore', { dur: 2.0 }); ev(1.0, 'hug'); ev(1.6, 'squeak'); ev(3.2, 'yawn');
ev(8.35, 'pageturn'); ev(11.9, 'scribble'); ev(12.4, 'scribble'); ev(12.9, 'sting'); ev(15.2, 'card');
ev(16.8, 'snore', { dur: 2.6 }); ev(19.8, 'shh'); ev(20.6, 'badge'); ev(21.0, 'snore', { dur: 2.4 }); ev(20.0, 'ep');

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
  og.fillStyle = COL[S.who] || '#f2a23c'; rr(og, -pw / 2, -40, pw, 80, 40); og.fill();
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
function zzz(x, y, t, t0, t1) {
  if (t < t0 || t > t1) return;
  for (let j = 0; j < 3; j++) { const u = ((t - t0) * 0.55 + j / 3) % 1; const a = Math.sin(u * Math.PI) * (1 - ss(pr(t, t1 - 0.3, t1))) * ss(pr(t, t0, t0 + 0.3));
    const sz = 70 + 60 * u, px = x + 90 * u + 20 * Math.sin(u * 6 + j), py = y - 220 * u;
    og.save(); og.globalAlpha = a; og.translate(px, py); og.rotate(-0.2 + 0.15 * Math.sin(u * 5)); og.font = `800 ${sz}px ${FONT}`; og.textAlign = 'center'; og.lineWidth = 14; og.lineJoin = 'round'; og.strokeStyle = '#fffaea';
    og.strokeText('Z', 0, 0); og.fillStyle = '#7d89a3'; og.fillText('Z', 0, 0); og.restore(); }
}
function drawOverlay(t, aHead, kHead) {
  og.clearRect(0, 0, W, H);
  const S0 = SUBS.find(s => t >= s.t0 && t < s.t1); if (S0) bubble(S0, t);
  if (t > 15.2 && t < 17.9) {   // fact card
    const a = ss(pr(t, 15.2, 15.45)) * (1 - ss(pr(t, 17.7, 17.9))), sc = 0.9 + 0.1 * back(pr(t, 15.2, 15.5), 2.2);
    og.save(); og.globalAlpha = a; og.translate(W / 2, 330); og.scale(sc, sc);
    const w = 920, h = 290; og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -w / 2 + 6, -h / 2 + 12, w, h, 60); og.fill();
    og.fillStyle = '#fffaea'; rr(og, -w / 2, -h / 2, w, h, 60); og.fill(); og.lineWidth = 6; og.strokeStyle = '#8fc9a8'; og.stroke();
    og.fillStyle = '#8fc9a8'; rr(og, -w / 2 + 40, -h / 2 - 34, 330, 72, 36); og.fill();
    og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('알고 있었나요?', -w / 2 + 205, -h / 2 + 2);
    og.fillStyle = '#6b4c2f'; og.font = `800 50px ${FONT}`; og.fillText("영어 이름은 '코알라 베어'", 0, -20); og.fillText('하지만 곰이 아닌 유대류예요!', 0, 62);
    og.restore();
  }
  if (aHead) { zzz(aHead[0] + 130, aHead[1] + 40, t, 0, 1.0); zzz(aHead[0] + 160, aHead[1] + 120, t, 16.4, 19.4); zzz(aHead[0] + 130, aHead[1] + 40, t, 20.6, 23.5); }
  if (kHead) { sfxText('뀨잇!', kHead[0] + 160, kHead[1] - 120, 1.55, 2.4, t, '#e0612e', 104, 0.12); zzz(kHead[0] + 60, kHead[1] - 20, t, 21.6, 23.5); }
  sfxText('!?', W * 0.5, H * 0.18, 12.9, 13.45, t, '#d63a2a', 190, -0.08);
  if (t > 20.0) { const a = ss(pr(t, 20.0, 20.3)); og.save(); og.globalAlpha = a; og.fillStyle = '#f2a23c'; rr(og, W - 380, 70, 320, 110, 55); og.fill(); og.fillStyle = '#fff'; og.font = `800 54px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('EP.3 유칼', W - 220, 128); og.restore(); }
}

// ———————— shots ————————
const AP = [-0.32, PAGE_Y + 0.05, 0.75], KP = [-1.05, PAGE_Y + 0.05, 1.05], PP = [0.72, PAGE_Y + 0.05, 0.55];
const HANG = [-0.85, 0.5, -1.02];   // koala hugging the left sign post
const SHOTS = [
  { t0: 0, t1: 3.0, cam: t => { const u = ss(pr(t, 0, 3)); return [L3([0.55, 1.45, 3.7], [0.45, 1.4, 3.4], u), [-0.98, 0.88, -0.92], 30]; } },
  { t0: 3.0, t1: 5.6, cam: t => [[-0.55, 1.25, 2.25], [-0.86, 1.02, -1.02], 30] },
  { t0: 5.6, t1: 9.0, cam: t => [[-1.2, 6.2, 2.4], [-1.2, 0.3, -0.15], 30] },
  { t0: 9.0, t1: 11.7, cam: t => [[-0.2, 9.4, 0.9], [-0.2, 0.3, -0.6], 32] },
  { t0: 11.7, t1: 13.3, cam: t => { const u = ss(pr(t, 11.7, 13.3)); return [L3([1.12, 6.0, 0.45], [1.12, 5.6, 0.3], u), [1.12, 0.3, -0.6], 36]; } },
  { t0: 13.3, t1: 15.2, cam: t => [[-0.3, 1.12, 3.75], [-0.32, 0.8, 0.75], 30] },
  { t0: 15.2, t1: 19.6, cam: t => { const u = ss(pr(t, 15.2, 19.6)); return [L3([-0.3, 1.15, 4.1], [-0.3, 1.1, 3.75], u), [-0.32, 0.8, 0.75], 30]; } },
  { t0: 19.6, t1: 23.6, cam: t => [[-0.2, 1.08, 6.3], [-0.2, 0.74, 0.6], 32] },
];

// a doze: the head sinks slowly, then jerks back up (period ~1.6 s); returns the head drop 0–1
function doze(t, t0, period = 1.6) { const u = ((t - t0) / period) % 1; return u < 0.8 ? ss(u / 0.8) : 1 - back((u - 0.8) / 0.2, 1.2); }
function koalaState(t) {
  const br = 0.5 + 0.5 * Math.sin(t * 2.4);
  const o = { x: AP[0], y: AP[1], z: AP[2], s: 0.4, ry: 0, expr: 'sleepy', armL: 0.2, armR: 0.2, breathe: br };
  const snooze = (d, k = 1) => { o.pitch = 0.32 * d * k; o.lean = 0.07 * d * k; o.ear = -0.15 - 0.15 * d; o.bubble = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4)); };
  if (t < 5.6) {   // hanging on the post, fast asleep
    o.x = HANG[0]; o.y = HANG[1]; o.z = HANG[2]; o.armL = o.armR = 1.35; o.armFwd = -0.4; o.expr = 'sleep';
    if (t < 1.0) snooze(0.4);
    if (t > 1.0 && t < 3.0) { const j = Math.sin((t - 1.0) * 24) * (1 - pr(t, 1.0, 2.2)); o.lean = 0.05 * j; o.bubble = t < 1.05 ? 1.2 : 0; }   // the hug pops the bubble
    if (t > 3.2) { o.expr = t > 4.6 && t < 4.75 ? 'sleep' : 'sleepy'; o.look = [0, -0.5]; o.ear = -0.1; }
  }
  if (t >= 5.6 && t < 13.3) { o.z = 1.35; o.expr = t > 9.4 ? 'open' : 'sleepy'; o.ry = 0.25; o.look = [-0.6, -0.5];
    if (t > 6.6 && t < 8.6) { const d = doze(t, 6.6, 1.0); o.expr = d > 0.5 ? 'sleep' : 'sleepy'; o.pitch = 0.3 * d; } }   // dozes while Popo reads
  if (t >= 13.3 && t < 15.2) { o.expr = t < 14.2 ? 'wide' : 'sleepy'; o.look = [0, 0]; o.ear = -0.15; o.armFwd = 0.5; o.armL = o.armR = 0.4; }
  if (t >= 15.2) {   // nods off: two big nods with a jerk back up, then gone
    o.armFwd = 0.5; o.armL = o.armR = 0.35;
    if (t < 17.4) { const d = doze(t, 15.3, 1.05); snooze(d, 1.2); o.expr = d > 0.45 ? 'sleep' : 'sleepy'; o.bubble = d > 0.45 ? 0.5 * d : 0; }
    else { snooze(1, 1.25 + 0.06 * Math.sin(t * 2.4)); o.expr = 'sleep'; }
  }
  if (t >= 19.6) { o.expr = 'sleep'; snooze(1, 0.55 + 0.06 * Math.sin(t * 2.4)); o.ry = -0.15; o.badge = back(pr(t, 20.5, 20.8), 2.4); }
  return o;
}
function kyuState(t) {
  const o = { x: KP[0], y: KP[1], z: KP[2], s: 0.45, ry: 0.4, expr: 'open', tag: { mode: 'named', write: 1 }, badge: 1 };
  if (t < 3.0) {   // runs to the post and hugs the "teddy bear"
    const u = ss(pr(t, 0.2, 0.9)); o.x = lerp(-0.4, -1.22, u); o.z = lerp(0.2, -0.72, u); o.ry = lerp(-0.8, 2.3, u);
    o.y = KP[1] + Math.sin(Math.PI * pr(t, 0.9, 1.15)) * 0.25; o.expr = t > 0.9 ? 'happy' : 'wide';
    if (t > 1.0) { o.pawL = o.pawR = 1.5; o.pawFwd = 1.2; o.cheek = 0.3; }
  }
  if (t >= 3.0 && t < 5.6) { o.x = -1.22; o.z = -0.72; o.ry = 2.3; o.expr = 'wide'; o.look = [0, 1]; o.pawL = o.pawR = 0.9; o.pawFwd = 1.0; }
  if (t >= 5.6 && t < 13.3) { o.z = 1.5; o.look = [0.6, -0.4]; }
  if (t >= 13.3 && t < 19.6) { o.expr = t < 14.3 ? 'wide' : 'open'; o.ry = 0.6; o.look = [1, 0]; }
  if (t >= 19.6) { o.x = AP[0] - 0.58; o.z = AP[2] + 0.45; o.ry = 0.6; o.expr = t > 21.4 ? 'sleep' : 'happy'; o.lean = t > 21.4 ? -0.12 : 0; }
  return o;
}
function popoState(t) {
  const o = { x: PP[0], y: PP[1], z: PP[2], s: 0.62, ry: -0.35, expr: 'open', armL: 0.15, armR: 0.15, sticker: 1, tailPuff: 0.1 };
  if (t >= 5.6 && t < 13.3) { o.z = 1.3; }
  if (t >= 11.7 && t < 13.3) { o.x = 0.15; }   // keep his tail out of the page close-up
  if (t >= 5.6 && t < 9.0) { o.ry = -0.8; o.pitch = 0.15; o.look = [-1, -1]; o.armL = 1.2; o.armFwdL = 0.6; o.expr = 'pout'; }
  if (t >= 9.0 && t < 11.7) { o.ry = -0.8; o.pitch = 0.1; o.look = [-1, -1]; o.armL = 1.4; o.armFwdL = 0.5; o.expr = 'happy'; }
  if (t >= 13.3 && t < 15.2) { o.ry = -0.5; o.expr = t < 14.3 ? 'open' : 'pout'; o.look = [-1, 0]; o.armL = o.armR = 0.6; o.armFwdL = o.armFwdR = 0.4; o.sqy = t < 13.6 ? 1.04 : 1; }
  if (t >= 19.6) { const u = ss(pr(t, 19.6, 20.2)); o.x = lerp(PP[0], AP[0] + 1.0, u); o.z = lerp(PP[2], AP[2] + 0.05, u); o.ry = -0.8 * u; o.expr = 'happy';
    o.armR = t > 20.2 && t < 20.9 ? 0.6 : 0.3; o.armFwdR = t > 20.2 && t < 20.9 ? 1.3 : 0.2; if (t > 21.0) { o.armL = 1.9; o.armFwdL = 1.2; } }
  return o;
}

let spread = 'A';
export function frame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const [cp, ct, fov] = shot.cam(t);
  camera.position.set(...cp); camera.lookAt(...ct); camera.fov = fov; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  // the page turn 8.9–9.5
  // under the turning page: the new right page is revealed as soon as it lifts; the left page changes only once it is covered
  const wantR = t < 8.35 ? A_R : B_R, wantL = t < 8.95 ? A_L : B_L;
  if (pageR.material.map !== wantR) { pageR.material.map = wantR; pageR.material.needsUpdate = true; }
  if (pageL.material.map !== wantL) { pageL.material.map = wantL; pageL.material.needsUpdate = true; }
  turnPiv.visible = t >= 8.35 && t < 8.95; turnPiv.rotation.z = Math.PI * eio(pr(t, 8.35, 8.95));   // done before the cut, so no panda is seen in shot 4
  drawBR(pr(t, 11.9, 12.8));
  signPiv.visible = t < 19.6;   // the last shot is a quiet close two-shot: keep the badge clear of the sign text
  const ao = koalaState(t), ko = kyuState(t), po = popoState(t);
  poseKoala(A, ao); poseKyu(K, ko); posePopo(P, po);
  [[shA, ao, 0.6, t >= 5.6], [shK, ko, 0.5, true], [shP, po, 0.72, true]].forEach(([m, o, r, on]) => { m.visible = on; const lift = Math.max(0, o.y - PAGE_Y - 0.05); m.position.set(o.x, PAGE_Y + 0.085, o.z); m.scale.setScalar(r * (1 + lift * 0.4)); m.material.uniforms.uA.value = 0.5 / (1 + lift * 3); });
  renderer.render(scene, camera);
  drawOverlay(t, toScreen(new THREE.Vector3(ao.x, ao.y + 2.3 * ao.s, ao.z)), toScreen(new THREE.Vector3(ko.x, ko.y + 1.4 * ko.s, ko.z)));
}
export function model(v) {
  book.visible = false; P.root.visible = false; K.root.visible = false; shP.visible = shK.visible = false;
  poseKoala(A, { s: 1, expr: v === 'sleep' ? 'sleep' : v === 'sleepy' ? 'sleepy' : 'open', badge: v === 'sleep' ? 1 : 0 });
  shA.position.set(0, 0.005, 0); shA.scale.setScalar(1.3);
  camera.position.set(0.2, 1.8, 8.0); camera.lookAt(0, 1.35, 0); camera.fov = 30; camera.updateProjectionMatrix(); LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}

// EP.3 cover (same frame as EP.1/EP.2): ?test=cover
export function cover() {
  frame(14.0); og.clearRect(0, 0, W, H);
  signPiv.visible = false; turnPiv.visible = false;
  pageL.material.map = B_L; pageR.material.map = B_R; pageL.material.needsUpdate = pageR.material.needsUpdate = true; drawBR(1);
  poseKoala(A, { x: -0.2, y: PAGE_Y + 0.05, z: 1.55, s: 0.5, ry: 0.12, expr: 'sleepy', armL: 0.35, armR: 0.35, armFwd: 0.5, pitch: 0.08, ear: -0.15, bubble: 0.9 });
  poseKyu(K, { x: -0.95, y: PAGE_Y + 0.05, z: 0.75, s: 0.42, ry: 0.55, expr: 'wide', look: [0.8, 0], tag: { mode: 'named', write: 1 }, badge: 1 });
  posePopo(P, { x: 0.8, y: PAGE_Y + 0.05, z: -0.1, s: 0.58, ry: -0.45, expr: 'open', look: [-1, 0], armL: 0.3, armR: 0.3, sticker: 1, tailPuff: 0.1 });
  [[shA, -0.2, 1.55, 0.7], [shK, -0.95, 0.75, 0.48], [shP, 0.8, -0.1, 0.7]].forEach(([m, x, z, r]) => { m.visible = true; m.position.set(x, PAGE_Y + 0.085, z); m.scale.setScalar(r); m.material.uniforms.uA.value = 0.5; });
  camera.position.set(-0.25, 2.5, 9.4); camera.lookAt(-0.25, 1.64, 0.4); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera);
  og.font = `800 44px ${FONT}`; const bt = 'EP.3 · 억울한 이름 협회'; const bw = og.measureText(bt).width + 70;
  og.fillStyle = '#f2a23c'; rr(og, W / 2 - bw / 2, 300, bw, 78, 39); og.fill(); og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(bt, W / 2, 341);
  const w = 860, h = 270, x = W / 2 - w / 2, y = 430;
  og.fillStyle = 'rgba(90,60,30,.14)'; rr(og, x + 6, y + 12, w, h, 120); og.fill();
  og.fillStyle = '#fffaea'; rr(og, x, y, w, h, 120); og.fill(); og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.beginPath(); og.moveTo(W / 2 - 80, y + h - 2); og.lineTo(W / 2 - 100, y + h + 52); og.lineTo(W / 2 - 20, y + h - 2); og.closePath(); og.fillStyle = '#fffaea'; og.fill();
  og.save(); og.translate(x + 150, y - 4); og.rotate(-0.06); og.fillStyle = COL['코알라']; rr(og, -110, -36, 220, 72, 36); og.fill(); og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.fillText('코알라', 0, 3); og.restore();
  og.font = `800 76px ${FONT}`; og.fillStyle = '#6b4c2f'; og.fillText('제 영어 이름엔', W / 2, y + 100); og.fillStyle = '#d9572b'; og.fillText('곰이 있어요…', W / 2, y + 190);
  zzz(250, 1060, 0.8, 0, 99);
}
