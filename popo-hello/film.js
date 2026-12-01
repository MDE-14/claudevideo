// 포포, 첫 인사 — one crayon page world: an open picture book lying on the paper; Popo is drawn on the right page,
// gets coloured in, wakes up, leaps out of the book onto "our" paper and says hello. 1080×1920, 24 fps.
import { layer, clear, line, fill, dab, text, handCircle, ellipse, smooth, bez, CAM, BOIL, W, H, sx, sy } from './crayon.js';
import { group, clearGroup, part, erase } from './rig.js';
import { popo, heart, fuzz } from './popo.js';
import { PAL } from './pal.js';
import { clamp, lerp, hash, track, ss, eio, eo } from '/core/lib.js';
const K = PAL.crayon;
export const DUR = 22;
const BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const step12 = t => Math.floor(t * 12) / 12;        // drawn things act on 12s

// —— the book (world coords) ——
const LP = [[70, 70], [600, 96], [600, 880], [84, 862]];
const RP = [[600, 96], [1130, 66], [1118, 864], [600, 880]];
const COVER = [[40, 50], [610, 78], [1160, 44], [1150, 900], [600, 918], [52, 892]];
const FRAME = [[652, 150], [1076, 136], [1082, 604], [648, 610]];
export const HOME = [866, 596];     // Popo's spot on the hill (feet; body centre = y − 64·s)
const LAND = [560, 1620], LAND_S = 2.8;

// —— subtitles: the book's printed words ——
export const SUBS = [
  { t0: 12.4, t1: 14.6, text: '어…? 누구야?' },
  { t0: 15.0, t1: 18.2, text: '안녕! 나는 포포야!' },
  { t0: 18.8, t1: 21.8, text: '만나서 반가워!' },
];

// —— camera: centre x, y, zoom ——
const camT = track([
  [0, [866, 470, 1.72]], [2.9, [866, 470, 1.72]],
  [6.4, [866, 500, 2.6]],                       // shot 2: slow push in while he is coloured
  [6.41, [872, 560, 3.1]], [9.0, [872, 560, 3.1]], // shot 3: close (a cut)
  [10.3, [600, 960, 0.8]], [11.4, [600, 960, 0.8]],  // shot 4: pull out past the page edge
  [12.3, [560, 1420, 1.45]], [14.8, [560, 1420, 1.45]], // shot 5: medium close
  [18.4, [560, 1400, 1.75]],                    // shot 6: gentle push
  [19.4, [560, 1290, 1.3]], [22, [560, 1290, 1.3]], // shot 7: ease back for the hearts
]);
const cam = t => {   // a hard cut at 6.4: no interpolation across it
  if (t < 6.4) return camT(Math.min(t, 6.399));
  return camT(t);
};

// —— Popo's acting (keyed poses, eased; poses substitute on 12s) ——
function popoState(t) {
  const q = step12(t);
  let o = { x: HOME[0], y: HOME[1], s: 1, col: 0, expr: 'sleep', arms: [0.25, 0.25], seed: 500, lw: 6.5 };
  // shot 1: asleep, an ear twitches, breathing
  o.sqy = 1 + 0.025 * Math.sin(q * 2.6); o.sqx = 1 - 0.015 * Math.sin(q * 2.6);
  if (q > 0.95 && q < 1.35) o.ear = [0, (Math.floor(q * 12) % 2 ? 0.35 : 0.05)];
  if (q > 2.1 && q < 2.4) o.ear = [0.3, 0];
  // shot 2: coloured in (3.0–5.6), eyes open at 4.8 (a blink first)
  o.col = ss(pr(t, 3.0, 5.6));
  if (q >= 4.8) o.expr = 'open';
  if (q >= 5.25 && q < 5.42) o.expr = 'blink';
  if (q >= 4.8 && q < 6.4) o.look = [q < 5.6 ? -3 : 3, -1];
  // shot 3: stands, looks down at the frame line, dips a toe past it, looks up at us: "?"
  if (q >= 6.4) { o.sqy = 1; o.sqx = 1; o.look = [0, 3]; o.arms = [0.5, 0.5]; o.expr = 'open'; }
  if (q >= 7.3 && q < 8.3) { o.feet = [0, -12 * ss(pr(q, 7.3, 7.6))]; o.arms = [1.2, 0.6]; o.r = 0.06; }
  if (q >= 8.3) { o.look = [0, -2]; o.expr = 'surprised'; o.arms = [0.4, 0.4]; o.r = 0; }
  // shot 4: crouch (9.0–9.6), leap (9.6–11.0), land squash (11.0–11.4)
  if (q >= 9.0) {
    const c = ss(pr(q, 9.0, 9.5));
    o.sqx = 1 + 0.16 * c; o.sqy = 1 - 0.18 * c; o.arms = [lerp(0.4, 0.9, c), lerp(0.4, 0.9, c)]; o.expr = 'open'; o.look = [0, 0];
  }
  if (q >= 9.6) {
    const u = eio(pr(t, 9.6, 11.0));
    o.x = lerp(HOME[0], LAND[0], u); o.y = lerp(HOME[1], LAND[1], u) - Math.sin(Math.PI * pr(t, 9.6, 11.0)) * 420;
    o.s = lerp(1, LAND_S, u);
    o.sqx = 0.86; o.sqy = 1.16; o.arms = [2.5, 2.5]; o.feet = [10, 10]; o.expr = 'happy';
  }
  if (q >= 11.0) {
    const b = pr(q, 11.0, 11.6), k = Math.exp(-b * 4) * Math.cos(b * 14);
    o.x = LAND[0]; o.y = LAND[1]; o.s = LAND_S; o.sqx = 1 + 0.18 * k; o.sqy = 1 - 0.2 * k; o.arms = [0.6, 0.6]; o.feet = [0, 0]; o.expr = 'open';
  }
  // shot 5: fluff shake (12.0–12.7), looks around, then at us; blush at 13.4
  if (q >= 11.6) { o.look = [q < 11.9 ? -4 : 4, 0]; }
  if (q >= 12.0 && q < 12.75) { o.r = (Math.floor(q * 12) % 2 ? 0.11 : -0.11); o.expr = 'happy'; o.look = [0, 0]; }
  if (q >= 12.75) { o.r = 0; o.expr = 'surprised'; o.look = [0, 1]; o.arms = [0.4, 0.4]; }
  if (q >= 13.4) { o.expr = 'shy'; o.blush = ss(pr(q, 13.4, 13.8)); o.arms = [-0.7, -0.7]; o.look = [0, 1]; }
  // shot 6: big wave (two key drawings on the beat)
  if (q >= 14.8) {
    o.expr = 'happy'; o.blush = 0.3;
    const w = Math.floor((q - 14.8) / (BEAT / 2)) % 2;
    o.arms = [0.35, w ? 2.0 : 2.55]; o.ear = [0, w ? 0.15 : 0]; o.r = w ? 0.04 : -0.02;
  }
  // shot 7: hooray, little hops on the beat
  if (q >= 18.4) {
    const ph = ((q - 18.4) / BEAT) % 1, hop = Math.sin(Math.PI * clamp(ph * 1.6)) * (q < 21.3 ? 1 : 0);
    o.arms = [2.2, 2.2]; o.expr = 'happy'; o.r = 0; o.blush = 0.3;
    o.y = LAND[1] - 34 * hop; o.sqy = 1 + 0.06 * hop; o.sqx = 1 - 0.05 * hop;
  }
  o.lw = 6.5 * Math.pow(o.s, 0.35);
  return o;
}

// —— white-wax hearts on "our" paper around the landing spot (invisible until the rose wash) ——
const HEARTS = [];
for (let i = 0, n = 0; n < 16 && i < 200; i++) {
  const x = 150 + hash(i * 3.1) * 780, y = 1000 + hash(i * 7.7) * 900;
  if (Math.hypot(x - LAND[0], (y - (LAND[1] - 180)) / 1.2) < 270) continue;
  if (HEARTS.some(h => Math.hypot(h.x - x, h.y - y) < 120)) continue;
  HEARTS.push({ x, y, r: 26 + hash(i) * 22, rot: (hash(i + 4) - 0.5) * 0.6, seed: 1200 + i * 5 }); n++;
}

// —— events (foley / music cues) ——
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
ev(0, 'room'); ev(1.0, 'ping', { note: 'ear' }); ev(2.1, 'ping', { note: 'ear2' });
[3.0, 3.4, 3.8, 4.2, 4.6, 5.0].forEach((t, i) => ev(t, 'scribble', { dur: 0.45, pan: -0.3 + i * 0.12 }));
ev(4.8, 'eyes'); ev(5.25, 'blink'); ev(6.4, 'cut');
ev(7.45, 'toe'); ev(8.3, 'question'); ev(9.0, 'crouch'); ev(9.6, 'leap'); ev(11.0, 'land');
ev(12.0, 'shake', { dur: 0.75 }); ev(13.4, 'blush');
ev(14.8, 'wave'); ev(18.6, 'wash', { dur: 1.6 }); ev(19.8, 'title');
HEARTS.forEach(h => ev(18.6 + 1.6 * clamp((h.x - 120) / 860), 'sparkle', { pan: (h.x - 540) / 540 }));
SUBS.forEach(S => ev(S.t0, 'sub', { text: S.text }));

// —— layers ——
const BK = { f: layer(), l: layer() }, POP = group(), WAX = layer(), WASH = layer(), FX = layer(), SUBK = layer(), SUBT = layer();

function drawBook(t) {
  const F = BK.f, L = BK.l;
  // cover peeking out around the pages + page-stack lines
  fill(F, COVER, { col: K.coral, p: 0.8, gap: 9, w: 11, ang: 0.4, seed: 11, boil: 0 });
  line(L, [...COVER, COVER[0], COVER[1]], { w: 6.5, seed: 12, boil: 0.6 });
  [LP, RP].forEach(pg => { erase(F, pg); erase(L, pg); });   // the pages are bare paper
  for (let k = 0; k < 3; k++) line(L, [[96 + k * 4, 876 + k * 6], [600, 892 + k * 6], [1112, 878 + k * 6]], { w: 3, p: 0.5, seed: 13 + k, col: K.wood, boil: 0.6 });
  line(L, [...LP, LP[0], LP[1]], { w: 6, seed: 14, boil: 0.6 });
  line(L, [...RP, RP[0], RP[1]], { w: 6, seed: 15, boil: 0.6 });
  line(L, [[600, 96], [602, 500], [600, 880]], { w: 4.5, p: 0.7, seed: 16, boil: 0.6 });   // the gutter
  // left page: title + a small drawing (a flower and a cloud)
  text(L, '포포의 그림책', sx(338), sy(230), { size: 70 * CAM.s, font: 'Gaegu', weight: 700, col: K.ink, seed: 21, p: 0.95, stroke: 1.5, boil: 0.6 });
  const fl = [338, 520];
  line(L, [[fl[0], fl[1] + 30], [fl[0] + 4, fl[1] + 150]], { col: K.green, w: 7, seed: 22, boil: 0.6 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; fill(F, handCircle(fl[0] + Math.cos(a) * 30, fl[1] + Math.sin(a) * 30, 22, 23 + i, 0, 16), { col: K.pink, p: 0.75, seed: 30 + i, boil: 0 }); }
  fill(F, handCircle(fl[0], fl[1], 18, 29, 0, 16), { col: K.lemon, p: 0.85, seed: 36, boil: 0 });
  line(L, handCircle(fl[0], fl[1], 52, 37), { w: 4.5, seed: 38, p: 0.6, boil: 0.6 });
  text(L, '1', sx(330), sy(830), { size: 34 * CAM.s, font: 'Gaegu', col: K.ink, seed: 39, p: 0.8, boil: 0.6 });
  // right page: the picture (frame, sky, sun, hill, flowers) + its printed line
  fill(F, [[658, 156], [1070, 142], [1076, 470], [654, 486]], { col: K.sky, p: 0.42, gap: 12, w: 13, ang: 0.15, seed: 41, boil: 0 });
  const sun = [1006, 226];
  fill(F, handCircle(sun[0], sun[1], 40, 42, 0, 24), { col: K.lemon, p: 0.9, seed: 43, boil: 0, cross: true });
  line(L, handCircle(sun[0], sun[1], 40, 44), { w: 5, seed: 45, boil: 0.6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; line(L, [[sun[0] + Math.cos(a) * 54, sun[1] + Math.sin(a) * 54], [sun[0] + Math.cos(a) * 74, sun[1] + Math.sin(a) * 74]], { w: 5, col: K.lemon, p: 0.95, seed: 46 + i, boil: 0.6 }); }
  const hill = smooth([[650, 470], [760, 430], [880, 420], [1000, 440], [1080, 470]], 8, false);
  const hillPoly = [...hill, [1082, 604], [648, 610]];
  fill(F, hillPoly, { col: K.green, p: 0.72, gap: 10, w: 12, ang: 0.3, seed: 47, boil: 0 });
  line(L, hill, { w: 5.5, seed: 48, boil: 0.6 });
  [[700, 520], [1030, 540], [760, 580]].forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; dab(F, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, { col: i % 2 ? K.lemon : K.pink, p: 0.85, seed: 50 + i * 4 + k, boil: 0 }); } });
  // a wavy cloud
  const cl = [[700, 230], [740, 200], [790, 210], [810, 240], [760, 256], [710, 254]];
  line(L, smooth(cl, 6), { w: 5, seed: 60, boil: 0.6 });
  // the picture frame (double line) — this is the line Popo dips his toe across
  line(L, [...FRAME, FRAME[0], FRAME[1]], { w: 7.5, seed: 61, boil: 0.6 });
  line(L, [[640, 142], [1084, 128], [1090, 612], [640, 618], [640, 142]], { w: 3.5, seed: 62, p: 0.7, boil: 0.6 });
  // printed line under the picture
  text(L, '포포는 그림책 속에 살아요.', sx(866), sy(700), { size: 38 * CAM.s, font: 'Gaegu', weight: 700, col: K.ink, seed: 63, p: 0.92, stroke: 1, boil: 0.6 });
  text(L, '2', sx(1060), sy(830), { size: 34 * CAM.s, font: 'Gaegu', col: K.ink, seed: 64, p: 0.8, boil: 0.6 });
  // two crayons left on the paper next to the book
  crayonStick(F, L, [930, 1080], -0.35, K.apricot, 70);
  crayonStick(F, L, [1010, 1140], -0.15, K.pink, 75);
}
function crayonStick(F, L, [x, y], r, col, sd) {
  const c = Math.cos(r), s = Math.sin(r), P = pts => pts.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  const body = P([[-70, -13], [50, -13], [50, 13], [-70, 13]]), tip = P([[50, -13], [78, 0], [50, 13]]), wrap = P([[-50, -14], [30, -14], [30, 14], [-50, 14]]);
  fill(F, body, { col, p: 0.85, gap: 6, w: 8, seed: sd, boil: 0 }); fill(F, tip, { col, p: 0.9, gap: 5, w: 6, seed: sd + 1, boil: 0 });
  fill(F, wrap, { col: K.wood, p: 0.35, gap: 7, w: 7, seed: sd + 2, ang: 1.4, boil: 0 });
  line(L, [...body, body[0]], { w: 4.5, seed: sd + 3, boil: 0.6 }); line(L, tip, { w: 4.5, seed: sd + 4, boil: 0.6 });
}

export function frame(comp, t) {
  [CAM.x, CAM.y, CAM.s] = cam(t);
  BOIL.amp = 1;
  [BK.f, BK.l, WAX, WASH, FX, SUBK, SUBT].forEach(clear); clearGroup(POP);
  drawBook(t);
  // white-wax hearts (there from the first frame)
  HEARTS.forEach(h => heart(WAX, h.x, h.y, h.r, h.seed, K.white, 0.42, h.rot));
  // Popo
  const o = popoState(t);
  if (t > 11.0) { const sh = ellipse(o.x, LAND[1] + 4, 70 * LAND_S * 0.75, 12 * LAND_S * 0.75, 30); fill(BK.f, sh, { col: K.ink, p: 0.22, gap: 7, w: 8, seed: 90, boil: 0.5 }); }
  popo(POP, o);
  // zz while asleep
  if (t < 3.6) for (let j = 0; j < 2; j++) { const u = ((t + j * 1.1) % 2.2) / 2.2; text(FX, 'z', sx(HOME[0] + 54 + 30 * u), sy(HOME[1] - 150 - 60 * u), { size: (26 + 16 * u) * CAM.s, font: 'Gaegu', weight: 700, col: K.ink, p: (1 - pr(u, 0.6, 1)) * (1 - pr(t, 2.9, 3.4)), seed: 80 + j }); }
  // "?" above his head
  if (t >= 8.3 && t < 9.0) text(FX, '?', sx(HOME[0] + 74), sy(HOME[1] - 150), { size: 58 * CAM.s, font: 'Gaegu', weight: 700, col: K.ink, reveal: pr(t, 8.3, 8.45), seed: 85, stroke: 1.5 });
  // speed scribbles behind the leap
  if (t > 9.7 && t < 11.0) for (let k = 0; k < 3; k++) { const tt = t - 0.08 * (k + 1); const a = popoState(tt); line(FX, [[a.x - 30 * a.s + k * 20, a.y + 20 * a.s], [a.x - 70 * a.s + k * 20, a.y + 60 * a.s]], { col: K.ink, w: 5, p: 0.5, seed: 87 + k }); }
  // fluff flying off during the shake
  if (t > 12.0 && t < 13.2) for (let k = 0; k < 7; k++) { const u = pr(t, 12.0 + k * 0.05, 13.1); if (u <= 0 || u >= 1) continue; const a = -0.3 - k * 0.48; const r = 200 + 160 * eo(u); dab(FX, LAND[0] + Math.cos(a) * r, LAND[1] - 180 + Math.sin(a) * r * 0.9 + 60 * u * u, 9 * (1 - u * 0.6), { col: k % 2 ? K.cream : K.apricot, p: 0.9 * (1 - u), seed: 300 + k }); }
  // little sparkle ticks while waving
  if (t > 14.8 && t < 18.4) for (let k = 0; k < 3; k++) { const ph = ((t - 14.8) * 1.2 + k / 3) % 1; const x = LAND[0] + 260 + 30 * k, y = LAND[1] - 480 + 90 * k; const a = Math.sin(ph * Math.PI); line(FX, [[x - 18 * a, y], [x + 18 * a, y]], { col: K.lemon, w: 5, p: a, seed: 310 + k }); line(FX, [[x, y - 18 * a], [x, y + 18 * a]], { col: K.lemon, w: 5, p: a, seed: 320 + k }); }
  // title, hand-lettered above him
  if (t > 19.8) text(FX, '포포', sx(LAND[0]), sy(LAND[1] - 64 * LAND_S - 300), { size: 120 * CAM.s, font: 'Gaegu', weight: 700, col: K.coral, reveal: pr(t, 19.8, 20.4), seed: 95, stroke: 3 });
  // rose wash sweeping left → right over our paper (below the book)
  if (t > 18.6) drawWash(t);
  subTo(t);
  comp.paperCam(CAM.x * 0.6, CAM.y * 0.6, CAM.s / 0.6);
  comp.begin(PAL.paper);
  comp.crayon(WAX.c);
  comp.crayon(BK.f.c); comp.crayon(BK.l.c);
  if (t > 18.6) comp.wash(WASH.c, { color: PAL.wash, edge: 1.2, gran: 0.5 });
  const go = [hash(BOIL.step) * 300, hash(BOIL.step + 7) * 300];
  comp.group(POP, { goff: go });     // after the wash: Popo stays clean
  comp.crayon(FX.c, { goff: go });
  comp.knock(SUBK.c); comp.crayon(SUBT.c);
  comp.finish({ vig: 0.22 });
}

function drawWash(t) {
  const g = WASH.g, u = eio(pr(t, 18.6, 20.2));
  const x0 = sx(60), x1 = sx(60 + 1000 * u), y0 = sy(950), y1 = sy(2200);
  g.save(); g.fillStyle = '#000'; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(x0, y0);
  for (let k = 0; k <= 40; k++) { const yy = lerp(y0, y1, k / 40); g.lineTo(x1 - 0.08 * (x1 - x0) * Math.sin(k / 40 * Math.PI) + 7 * Math.sin(k * 1.9), yy); }
  g.lineTo(x0, y1); g.closePath(); g.fill(); g.restore();
}

function subTo(t) {
  const S = SUBS.find(s => t >= s.t0 && t < s.t1); if (!S) return;
  const rv = pr(t, S.t0, S.t0 + 0.35);
  const size = 76, cx = 540, cy = 1712;
  const g = SUBK.g; g.save(); g.font = `400 ${size}px Gaegu`; const tw = g.measureText(S.text).width; g.restore();
  const hw = tw / 2 + 56, hh = 58;
  g.save(); g.fillStyle = '#000'; g.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; const px = Math.cos(a), py = Math.sin(a); const sq = Math.pow(Math.abs(px), 0.3) * Math.sign(px); const n = 1 + 0.06 * Math.sin(a * 7 + 1.3) + 0.03 * Math.sin(a * 17); const X = cx + sq * hw * n, Y = cy + py * hh * n; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
  g.closePath(); g.fill(); g.restore();
  // subtitles are in screen space: draw with an identity camera
  const sv = [CAM.x, CAM.y, CAM.s]; CAM.x = 540; CAM.y = 960; CAM.s = 1;
  text(SUBT, S.text, cx, cy + 24, { size, font: 'Gaegu', weight: 700, col: K.ink, reveal: rv, seed: 11 + S.t0 * 3, p: 1, stroke: 1.2 });
  [CAM.x, CAM.y, CAM.s] = sv;
}
