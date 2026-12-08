// 억울한 이름 협회 4화 — 날다람쥐 슈웅 「이름은 날다람쥐인데, 날지는 못해요」. Plush fur 3D, 1080×1920, 24 fps.
import * as THREE from 'three';
import { LIGHT } from './plush.js';
import { makePopo, posePopo, drawTag } from './popo.js';
import { makeKyu, poseKyu } from './kyu.js';
import { makeKoala, poseKoala } from './koala.js';
import { makeSquirrel, poseSquirrel, makeSquirrelPhoto } from './squirrel.js';
const W = innerWidth, H = innerHeight;
export const DUR = 23.5;
const BPM = 104, BEAT = 60 / BPM;
const FONT = 'NSR';
await Promise.all(['800 80px NSR', '700 80px NSR', '700 80px Gaegu'].map(f => document.fonts.load(f, '날다람쥐슈웅유칼룽지비막')));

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
const PH_SQ = photo(() => { const g = makeSquirrelPhoto(); g.rotation.y = -1.25; return g; }, [0.4, 1.1, 9.5], [0, 2.3, 0], [0x6f8f5a, 0xcfe2c2, 0x5d6e3a]);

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

// ———————— the encyclopedia, open at 날다람쥐 ————————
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
const LTX = tex(pageCv(g => {
  g.fillStyle = '#9a7a5a'; g.font = `700 44px ${FONT}`; g.fillText('동물 도감 · 다람쥐과', 90, 120);
  g.fillStyle = '#2f1a10'; g.font = `800 190px ${FONT}`; g.fillText('날다람쥐', 70, 350); printPhoto(g, PH_SQ);
  g.fillStyle = '#5a4030'; g.font = `800 52px ${FONT}`; g.fillText('날다람쥐 (Flying squirrel)', 90, 1290); g.font = `700 40px ${FONT}`; g.fillStyle = '#9a7a5a'; g.fillText('나무 사이를 미끄러지듯 날아요', 90, 1352);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('402', 90, 1440);
}));
const RTX = tex(pageCv(g => {
  g.fillStyle = '#2f1a10'; g.font = `800 80px ${FONT}`; g.fillText('날개? 없어요!', 90, 210);
  // a simple diagram: body + the membrane stretched between the legs
  g.save(); g.translate(550, 600);
  g.fillStyle = '#d9c2a0'; g.beginPath(); g.moveTo(-330, -120); g.quadraticCurveTo(0, -200, 330, -120); g.quadraticCurveTo(380, 0, 330, 140); g.quadraticCurveTo(0, 210, -330, 140); g.quadraticCurveTo(-380, 0, -330, -120); g.fill();
  g.fillStyle = '#7a5434'; g.beginPath(); g.ellipse(0, 0, 120, 160, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -190, 90, 0, 7); g.fill();
  g.fillStyle = '#5a3a20'; [[-330, -120], [330, -120], [-330, 140], [330, 140]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); });
  g.strokeStyle = '#d63a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(230, 40); g.lineTo(380, 260); g.stroke();
  g.fillStyle = '#d63a2a'; g.font = `800 72px ${FONT}`; g.fillText('비막', 320, 330);
  g.restore();
  g.fillStyle = '#fff2c4'; g.fillRect(90, 1000, 920, 220); g.strokeStyle = '#d9b75c'; g.lineWidth = 6; g.strokeRect(90, 1000, 920, 220);
  g.fillStyle = '#6a4a20'; g.font = `800 46px ${FONT}`; g.fillText('※ 날갯짓은 못 하고, 비막을 펴서', 130, 1090); g.fillText('   미끄러지듯 활공해요', 130, 1160);
  g.fillStyle = '#b9a58a'; g.font = `700 36px ${FONT}`; g.fillText('403', 960, 1440);
}));
const pageL = new THREE.Mesh(pageGeo(-1), new THREE.MeshStandardMaterial({ map: LTX, roughness: 0.92 })), pageR = new THREE.Mesh(pageGeo(1), new THREE.MeshStandardMaterial({ map: RTX, roughness: 0.92 }));
book.add(pageL, pageR);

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
const Q = makeSquirrel(); scene.add(Q.root);
const mkShadow = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0.45 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(.25,.13,.06, uA*exp(-d*d*3.)); }' })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
const shP = mkShadow(), shK = mkShadow(), shA = mkShadow(), shQ = mkShadow();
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
const COL = { '포포': '#f2a23c', '룽지': '#e8806a', '유칼': '#8f99ad', '날다람쥐': '#a8774e', '슈웅': '#a8774e' };
export const SUBS = [
  { t0: 0.2, t1: 2.6, text: '보세요! 저 날고 있어요~!', who: '날다람쥐' },
  { t0: 3.3, t1: 5.1, text: '쿨…', who: '유칼' },
  { t0: 5.4, t1: 7.4, text: '뀨… 그건 떨어진 거 아니야?', who: '룽지' },
  { t0: 7.7, t1: 10.4, text: '이름은 날다람쥐인데…\n날지는 못해요…', who: '날다람쥐' },
  { t0: 14.2, t1: 17.4, text: '날지는 못해도 슈웅~ 잘 미끄러지네!\n오늘부터 넌 슈웅!', who: '포포' },
  { t0: 18.2, t1: 20.3, text: '해냈다!', who: '슈웅', top: true },
  { t0: 20.6, t1: 23.4, text: '여기 자리 좋네요~', who: '슈웅' },
];
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
SUBS.forEach(S => { [...S.text.replace(/\n/g, '')].forEach((ch, i) => { if (ch !== ' ' && i % 2 === 0) ev(S.t0 + 0.12 + i / CPS, 'blip', { i, who: S.who }); }); ev(S.t0, 'bubble'); });
ev(0, 'room'); ev(0, 'glide', { dur: 3.0 }); ev(3.0, 'flop'); ev(3.3, 'snore', { dur: 2.0 }); ev(5.4, 'squeak'); ev(10.4, 'card'); ev(17.6, 'badge'); ev(17.9, 'jump'); ev(18.0, 'glide', { dur: 1.6 }); ev(19.6, 'land'); ev(19.9, 'cheer');
ev(20.6, 'snore', { dur: 2.8 }); ev(20.5, 'ep');

function bubble(S, t) {
  const a = ss(pr(t, S.t0, S.t0 + 0.18)) * (1 - ss(pr(t, S.t1 - 0.15, S.t1)));
  const sc = 0.85 + 0.15 * back(pr(t, S.t0, S.t0 + 0.28), 2.4);
  const lines = S.text.split('\n'); const bw = 940;
  // fit: every line must sit inside the bubble with side padding
  og.font = `800 66px ${FONT}`; const widest = Math.max(...lines.map(l => og.measureText(l).width));
  const sz = Math.min(66, Math.floor(66 * (bw - 150) / widest)), lh = sz * 1.32;
  const bh = 110 + lines.length * lh, cx = W / 2, cy = S.top ? 330 : 1590;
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
function drawOverlay(t, aHead, kHead, qHead) {
  og.clearRect(0, 0, W, H);
  const S0 = SUBS.find(s => t >= s.t0 && t < s.t1); if (S0) bubble(S0, t);
  if (t > 10.6 && t < 13.9) {   // fact card
    const a = ss(pr(t, 10.6, 10.85)) * (1 - ss(pr(t, 13.7, 13.9))), sc = 0.9 + 0.1 * back(pr(t, 10.6, 10.9), 2.2);
    og.save(); og.globalAlpha = a; og.translate(W / 2, 330); og.scale(sc, sc);
    const w = 920, h = 290; og.fillStyle = 'rgba(90,60,30,.18)'; rr(og, -w / 2 + 6, -h / 2 + 12, w, h, 60); og.fill();
    og.fillStyle = '#fffaea'; rr(og, -w / 2, -h / 2, w, h, 60); og.fill(); og.lineWidth = 6; og.strokeStyle = '#8fc9a8'; og.stroke();
    og.fillStyle = '#8fc9a8'; rr(og, -w / 2 + 40, -h / 2 - 34, 330, 72, 36); og.fill();
    og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('알고 있었나요?', -w / 2 + 205, -h / 2 + 2);
    og.fillStyle = '#6b4c2f'; og.font = `800 50px ${FONT}`; og.fillText('날다람쥐는 날갯짓을 못 하지만', 0, -20); og.fillText('비막으로 수십 m를 미끄러져요!', 0, 62);
    og.restore();
  }
  if (aHead) { zzz(aHead[0] + 170, aHead[1] + 60, t, 3.3, 7.5); zzz(aHead[0] + 120, aHead[1] + 60, t, 20.6, 23.5); }
  if (qHead) { sfxText('슈우웅~', W * 0.68, H * 0.5, 0.15, 2.8, t, '#a8774e', 110, -0.12); sfxText('폭!', qHead[0] + 150, qHead[1] - 100, 3.0, 3.6, t, '#d9572b', 120, 0.1); sfxText('슈우웅~!', qHead[0] - 40, qHead[1] - 160, 18.1, 19.5, t, '#a8774e', 104, -0.1); }
  if (kHead) sfxText('?', kHead[0] + 120, kHead[1] - 130, 5.4, 7.3, t, '#e0612e', 130, 0.1);
  if (t > 20.5) { const a = ss(pr(t, 20.5, 20.8)); og.save(); og.globalAlpha = a; og.fillStyle = '#f2a23c'; rr(og, W - 380, 70, 320, 110, 55); og.fill(); og.fillStyle = '#fff'; og.font = `800 54px ${FONT}`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('EP.4 슈웅', W - 220, 128); og.restore(); }
}

// ———————— positions ————————
const SIGN_TOP = [0.55, PAGE_Y + 0.07 + 2.15 + 0.6, -1.25];
const AP = [-0.45, PAGE_Y + 0.05, 0.8], KP = [-1.2, PAGE_Y + 0.05, 1.05], PP = [0.6, PAGE_Y + 0.05, 0.75];
const A_S = 0.4, Q_S = 0.3;
const A_HEAD = () => [AP[0], AP[1] + (1.36 + 0.98) * A_S - 0.04, AP[2] - 0.05];
const P_HEAD = () => [PP[0], PP[1] + (1.42 + 1.02) * 0.62 - 0.04, PP[2]];
// a glide from a to b: mostly straight, a soft sag, a little wobble
function glide(a, b, u, sag, wob) { const e = ss(u); return [lerp(a[0], b[0], e) + wob * Math.sin(u * 9) * (1 - u), lerp(a[1], b[1], e) - sag * Math.sin(Math.PI * u), lerp(a[2], b[2], e)]; }

// ———————— shots ————————
const SHOTS = [
  { t0: 0, t1: 3.0, cam: t => { const q = flyPos(t), u = ss(pr(t, 1.6, 3.0)); const follow = [q[0] - 2.1, q[1] + 1.5, q[2] + 3.3]; return [L3(follow, [-0.4, 1.45, 5.0], u), L3(q, [-0.45, 1.15, 0.8], u), 34]; } },
  { t0: 3.0, t1: 5.3, cam: t => [[-0.4, 1.45, 5.0], [-0.45, 1.15, 0.8], 30] },
  { t0: 5.3, t1: 7.5, cam: t => [[-0.9, 1.35, 5.4], [-0.8, 1.0, 0.85], 30] },
  { t0: 7.5, t1: 10.5, cam: t => { const u = ss(pr(t, 7.5, 10.5)); return [L3([-0.42, 1.8, 4.7], [-0.42, 1.78, 4.3], u), [-0.45, 1.35, 0.8], 30]; } },
  { t0: 10.5, t1: 14.0, cam: t => [[-1.2, 6.2, 2.4], [-1.2, 0.3, -0.15], 30] },
  { t0: 14.0, t1: 17.5, cam: t => [[-0.1, 1.6, 7.0], [-0.08, 1.18, 0.8], 32] },
  { t0: 17.5, t1: 20.5, cam: t => [[0.2, 2.4, 7.8], [0.05, 1.75, -0.2], 38] },
  { t0: 20.5, t1: 23.6, cam: t => [[0.02, 1.55, 7.8], [0.02, 1.28, 0.6], 32] },
];

function doze(t) { return 0.5 + 0.5 * Math.sin(t * 2.4); }
function koalaState(t) {
  const br = doze(t);
  const o = { x: AP[0], y: AP[1], z: AP[2], s: A_S, ry: 0.1, expr: 'sleep', armL: 0.35, armR: 0.35, armFwd: 0.5, breathe: br, pitch: 0.12, ear: -0.2, nameTag: true, badge: 1, bubble: 0.4 + 0.5 * br };
  if (t >= 3.0 && t < 3.6) { const k = Math.exp(-(t - 3.0) * 8) * Math.cos((t - 3.0) * 30); o.sqy = 1 - 0.12 * k; o.sqx = 1 + 0.08 * k; o.bubble = 1.3 * (1 - pr(t, 3.0, 3.6)) + 0.5; }
  if (t >= 10.5 && t < 14.0) o.z = 1.4;
  return o;
}
function kyuState(t) {
  const o = { x: KP[0], y: KP[1], z: KP[2], s: 0.45, ry: 0.5, expr: 'open', tag: { mode: 'named', write: 1 }, badge: 1, look: [0.6, -1] };
  if (t < 3.0) { const u = pr(t, 0, 3.0); o.ry = lerp(0.2, 0.9, u); o.look = [lerp(0.5, -0.3, u), lerp(-1.5, 0.5, u)]; o.expr = 'wide'; }
  if (t >= 3.0 && t < 7.5) { o.expr = t > 5.4 ? 'open' : 'wide'; o.look = [1, -0.6]; o.ry = 0.7; }
  if (t >= 10.5 && t < 14.0) o.z = 1.55;
  if (t >= 17.5 && t < 20.5) { const u = pr(t, 18.0, 19.6); o.ry = lerp(0.3, 1.1, u); o.look = [lerp(0.5, 1, u), lerp(-1.5, -0.5, u)]; o.expr = t > 19.6 ? 'happy' : 'wide'; if (t > 19.7) { const h = Math.sin(Math.PI * (((t - 19.7) / 0.4) % 1)); o.y = KP[1] + 0.12 * h; } }
  if (t >= 20.5) { o.expr = 'happy'; o.ry = 0.35; o.look = [0, 0]; }
  return o;
}
function popoState(t) {
  const o = { x: PP[0], y: PP[1], z: PP[2], s: 0.62, ry: -0.35, expr: 'open', armL: 0.15, armR: 0.15, sticker: 1, tailPuff: 0.1 };
  if (t < 3.0) { const u = pr(t, 0, 3.0); o.ry = lerp(-0.1, -0.9, u); o.look = [-1, lerp(-1, 0.3, u)]; o.expr = 'open'; }
  if (t >= 3.0 && t < 10.5) { o.ry = -0.8; o.look = [-1, 0]; o.expr = t > 7.7 ? 'pout' : 'open'; }
  if (t >= 10.5 && t < 14.0) { o.z = 1.3; o.ry = -0.9; }
  if (t >= 14.0 && t < 17.5) { const u = ss(pr(t, 14.0, 14.5)); o.x = lerp(PP[0], 0.5, u); o.ry = -0.9 * u; o.expr = t > 14.6 ? 'happy' : 'open'; o.armL = lerp(0.15, 1.6, back(pr(t, 15.8, 16.2), 1.8)); o.armFwdL = 0.6; }
  if (t >= 17.5) { o.ry = -0.15; o.expr = 'happy'; o.look = [0, -1]; if (t > 19.6) { o.armL = o.armR = 2.1 + 0.2 * Math.sin(t * 8); } }
  if (t >= 19.6 && t < 19.9) { const k = Math.exp(-(t - 19.6) * 10); o.sqy = 1 - 0.08 * k; o.sqx = 1 + 0.05 * k; }
  return o;
}
const FLY0 = [1.9, 3.0, -0.55];   // starts in front of the club sign, so the path never crosses it
function flyPos(t) { return glide(FLY0, A_HEAD(), pr(t, 0, 3.0), 0.2, 0.1); }
function squirrelState(t) {
  const o = { x: SIGN_TOP[0], y: SIGN_TOP[1], z: SIGN_TOP[2], s: Q_S, ry: 0, expr: 'open', spread: 0, tail: 0 };
  const AH = A_HEAD();
  if (t < 3.0) {   // already in the air: arms and legs spread wide, a wobbly slide down … onto Yukal's head
    const p = flyPos(t); o.x = p[0]; o.y = p[1]; o.z = p[2];
    o.ry = Math.atan2(AH[0] - FLY0[0], AH[2] - FLY0[2]) + 0.25; o.pitch = 0.62; o.roll = 0.15 * Math.sin(t * 6); o.spread = 1; o.tail = 0.9;
    o.expr = t < 1.8 ? 'happy' : 'wide';
  }
  if (t >= 3.0) { o.x = AH[0]; o.y = AH[1]; o.z = AH[2] + 0.02; o.ry = 0.15; o.pitch = 0.42; o.spread = 0.9; o.expr = 'wide'; o.tail = 0.5; }   // flopped flat on the koala's head
  if (t >= 3.0 && t < 3.4) { const k = Math.exp(-(t - 3.0) * 9) * Math.cos((t - 3.0) * 28); o.sqy = 1 - 0.25 * k; o.sqx = 1 + 0.15 * k; }
  if (t >= 7.5 && t < 10.5) { o.expr = 'pout'; o.look = [0, 0.6]; o.ear = -0.3; o.pitch = 0.4; }
  if (t >= 10.5 && t < 14.0) o.z = 1.42;
  if (t >= 14.0 && t < 17.5) { o.pitch = 0.45; o.spread = 0.5; o.expr = t > 15.6 ? 'happy' : 'open'; o.look = [1, 0]; o.ry = 0.5; o.ear = t > 15.6 ? 0.3 : 0; o.badge = back(pr(t, 17.0, 17.3), 2.4); }
  if (t >= 17.5 && t < 18.0) { o.x = SIGN_TOP[0]; o.y = SIGN_TOP[1]; o.z = SIGN_TOP[2]; o.ry = -0.2; o.pitch = 0; o.spread = 0; o.expr = 'happy'; o.badge = 1; const c = ss(pr(t, 17.6, 17.95)); o.sqy = 1 - 0.2 * c; }
  if (t >= 18.0 && t < 19.6) {   // the real glide: a graceful arc onto Popo's head
    const PH = P_HEAD(); const u = pr(t, 18.0, 19.6); const p = glide(SIGN_TOP, PH, u, -0.35, 0); o.x = p[0]; o.y = p[1]; o.z = p[2];
    o.ry = Math.atan2(PH[0] - SIGN_TOP[0], PH[2] - SIGN_TOP[2]); o.pitch = 1.1; o.roll = 0.25 * Math.sin(u * Math.PI); o.spread = 1; o.expr = 'happy'; o.tail = 1.0; o.badge = 1;
  }
  if (t >= 19.6) { const PH = P_HEAD(); o.x = PH[0]; o.y = PH[1]; o.z = PH[2]; o.ry = -0.1; o.pitch = 0.1; o.spread = 0.2; o.expr = 'happy'; o.badge = 1; o.tail = 0.4 * Math.sin(t * 5);
    if (t < 19.9) { const k = Math.exp(-(t - 19.6) * 9) * Math.cos((t - 19.6) * 28); o.sqy = 1 - 0.2 * k; o.sqx = 1 + 0.12 * k; } }
  return o;
}

export function frame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const [cp, ct, fov] = shot.cam(t);
  camera.position.set(...cp); camera.lookAt(...ct); camera.fov = fov; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  const ao = koalaState(t), ko = kyuState(t), po = popoState(t), qo = squirrelState(t);
  // the squirrel and Popo move together when he sits on Popo's head
  if (t >= 19.6) { const PH = [po.x, po.y + (1.42 + 1.02) * 0.62 * (po.sqy ?? 1) - 0.06 - 0.25 * Q_S, po.z]; qo.x = PH[0]; qo.y = PH[1]; qo.z = PH[2]; }
  if (t >= 3.0 && t < 17.5) { qo.x = ao.x; qo.y = ao.y + (1.36 + 0.98) * A_S * (ao.sqy ?? 1) - 0.06 - 0.82 * Q_S; qo.z = ao.z - 0.05; }
  poseKoala(A, ao); poseKyu(K, ko); posePopo(P, po); poseSquirrel(Q, qo);
  { const away = t >= 10.5 && t < 14.0; [A.root, K.root, P.root, Q.root, shA, shK, shP].forEach(m => m.visible = !away); signPiv.visible = !(t >= 20.5); }   // the page close-up shows only the book; the last shot drops the sign
  [[shA, ao, 0.6], [shK, ko, 0.5], [shP, po, 0.72]].forEach(([m, o, r]) => { const lift = Math.max(0, o.y - PAGE_Y - 0.05); m.position.set(o.x, PAGE_Y + 0.085, o.z); m.scale.setScalar(r * (1 + lift * 0.4)); m.material.uniforms.uA.value = 0.5 / (1 + lift * 3); });
  { const flying = (t >= 2.5 && t < 5.0) || (t >= 18.0 && t < 19.6); shQ.visible = flying; shQ.position.set(qo.x, PAGE_Y + 0.085, qo.z); shQ.scale.setScalar(0.5 + 0.2 * (qo.spread ?? 0)); shQ.material.uniforms.uA.value = 0.18; }
  renderer.render(scene, camera);
  drawOverlay(t, toScreen(new THREE.Vector3(ao.x, ao.y + 2.3 * A_S, ao.z)), toScreen(new THREE.Vector3(ko.x, ko.y + 1.4 * ko.s, ko.z)), toScreen(new THREE.Vector3(qo.x, qo.y + 1.8 * Q_S, qo.z)));
}
export function model(v) {
  book.visible = false; signPiv.visible = false; P.root.visible = K.root.visible = A.root.visible = false; shP.visible = shK.visible = shA.visible = false;
  poseSquirrel(Q, v === 'glide' ? { s: 1, y: 1.3, pitch: 1.15, spread: 1, expr: 'happy', tail: 0.9 } : { s: 1, expr: v === 'pout' ? 'pout' : v === 'happy' ? 'happy' : 'open', badge: v === 'happy' ? 1 : 0 });
  shQ.visible = true; shQ.position.set(0, 0.005, 0); shQ.scale.setScalar(1.3); shQ.material.uniforms.uA.value = 0.45;
  if (v === 'glide') { camera.position.set(0.3, 6.5, 6.0); camera.lookAt(0, 2.4, 0); } else { camera.position.set(0.2, 1.7, 7.2); camera.lookAt(0, 1.15, 0); }
  camera.fov = 30; camera.updateProjectionMatrix(); LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera); og.clearRect(0, 0, W, H);
}

// EP.4 cover (same frame as EP.1–3): ?test=cover
export function cover() {
  frame(4.2); og.clearRect(0, 0, W, H);
  signPiv.visible = false;
  const ao = { x: -0.2, y: PAGE_Y + 0.05, z: 1.4, s: 0.5, ry: 0.1, expr: 'sleep', armL: 0.35, armR: 0.35, armFwd: 0.5, pitch: 0.1, ear: -0.2, nameTag: true, badge: 1, bubble: 0.8 };
  poseKoala(A, ao);
  poseSquirrel(Q, { x: ao.x, y: ao.y + (1.36 + 0.98) * 0.5 - 0.07 - 0.82 * 0.36 + 0.05, z: ao.z + 0.12, s: 0.36, ry: 0.1, pitch: 0.62, spread: 0.95, expr: 'wide', look: [0, 0.4], tail: 0.5, badge: 1 });
  poseKyu(K, { x: -1.05, y: PAGE_Y + 0.05, z: 0.6, s: 0.42, ry: 0.55, expr: 'open', look: [0.8, -0.8], tag: { mode: 'named', write: 1 }, badge: 1 });
  posePopo(P, { x: 0.85, y: PAGE_Y + 0.05, z: -0.1, s: 0.58, ry: -0.45, expr: 'happy', armL: 0.3, armR: 0.3, sticker: 1, tailPuff: 0.1 });
  [[shA, -0.2, 1.4, 0.7], [shK, -1.05, 0.6, 0.48], [shP, 0.85, -0.1, 0.7]].forEach(([m, x, z, r]) => { m.visible = true; m.position.set(x, PAGE_Y + 0.085, z); m.scale.setScalar(r); m.material.uniforms.uA.value = 0.5; });
  shQ.visible = false;
  camera.position.set(-0.25, 2.6, 9.4); camera.lookAt(-0.25, 1.78, 0.4); camera.fov = 30; camera.updateProjectionMatrix();
  LIGHT.cam.copy(camera.position);
  renderer.render(scene, camera);
  og.font = `800 44px ${FONT}`; const bt = 'EP.4 · 억울한 이름 협회'; const bw = og.measureText(bt).width + 70;
  og.fillStyle = '#f2a23c'; rr(og, W / 2 - bw / 2, 300, bw, 78, 39); og.fill(); og.fillStyle = '#fff'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(bt, W / 2, 341);
  const w = 860, h = 270, x = W / 2 - w / 2, y = 430;
  og.fillStyle = 'rgba(90,60,30,.14)'; rr(og, x + 6, y + 12, w, h, 120); og.fill();
  og.fillStyle = '#fffaea'; rr(og, x, y, w, h, 120); og.fill(); og.lineWidth = 4; og.strokeStyle = 'rgba(214,190,150,.9)'; og.stroke();
  og.beginPath(); og.moveTo(W / 2 - 80, y + h - 2); og.lineTo(W / 2 - 100, y + h + 52); og.lineTo(W / 2 - 20, y + h - 2); og.closePath(); og.fillStyle = '#fffaea'; og.fill();
  og.save(); og.translate(x + 165, y - 4); og.rotate(-0.06); og.fillStyle = COL['날다람쥐']; rr(og, -125, -36, 250, 72, 36); og.fill(); og.fillStyle = '#fff'; og.font = `800 42px ${FONT}`; og.fillText('날다람쥐', 0, 3); og.restore();
  og.font = `800 76px ${FONT}`; og.fillStyle = '#6b4c2f'; og.fillText('이름은 날다람쥐인데', W / 2, y + 100); og.fillStyle = '#d9572b'; og.fillText('날지는 못해요', W / 2, y + 190);
}
