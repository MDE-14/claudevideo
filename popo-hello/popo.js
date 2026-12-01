// 포포 (Popo): a round, fluffy puffball. Local origin = body centre, body radius R = 60, feet touch y ≈ 64.
// o: x, y, s (scale), r (rotation), sqx/sqy (squash & stretch, pivot at the feet), col (colouring progress 0–1),
//    expr: sleep | open | surprised | happy | shy | blink, look: [dx, dy] (pupil offset), arms: [left, right] angles
//    (0 = hanging, π/2 = out, π = straight up, negative = across the belly), feet: [left, right] lift in px,
//    ear: [left, right] extra ear tilt, seed, lw (outline width), blush (0–1 extra)
import { line, fill, dab, xf, smooth, bez } from './crayon.js';
import { part, tube } from './rig.js';
import { PAL } from './pal.js';
import { hash, clamp } from '/core/lib.js';
const K = PAL.crayon;
export const R = 60;

// fluffy outline: a ring of tufts (scallops) with per-tuft size, returned closed
export function fuzz(cx, cy, r, n, amp, seed, rx = 1, ry = 1) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + hash(seed) * 0.4, a1 = ((i + 1) / n) * Math.PI * 2 + hash(seed) * 0.4;
    const A = amp * (0.7 + 0.6 * hash(seed + i * 3.7));
    for (let k = 0; k < 6; k++) {
      const u = k / 6, a = a0 + (a1 - a0) * u;
      const rr = r + A * Math.pow(Math.sin(Math.PI * u), 0.6) - A * 0.25;
      out.push([cx + Math.cos(a) * rr * rx, cy + Math.sin(a) * rr * ry]);
    }
  }
  out.push(out[0]);
  return out;
}

export function popo(C, o = {}) {
  const s = o.s ?? 1, sd = o.seed ?? 500, col = o.col ?? 1, lw = o.lw ?? 7;
  const T = pts => xf(pts, { x: o.x ?? 0, y: (o.y ?? 0) - 64, s, r: o.r ?? 0, sx: o.sqx ?? 1, sy: o.sqy ?? 1, ox: 0, oy: 64 });
  const P = pts => T(pts);
  const ex = o.expr ?? 'open', look = o.look ?? [0, 0];
  const arms = o.arms ?? [0.35, 0.35], feet = o.feet ?? [0, 0], ear = o.ear ?? [0, 0];
  const LO = (k, ex2 = {}) => ({ col: K.ink, w: lw, seed: sd + k, ...ex2 });
  const furF = (k, ex2 = {}) => col > 0 ? { col: K.apricot, p: 0.8, gap: 8.5, w: 10, ang: 0.9, over: 5, seed: sd + k, draw: col, cross: true, crossP: 0.55, ...ex2 } : null;
  const ks = s;   // dab radii are in world units

  // 1) feet (behind the body)
  [-1, 1].forEach((k, i) => {
    const fx = k * 24, fy = 58 - feet[i];
    const foot = fuzz(fx, fy, 15, 7, 3.5, sd + 10 + i, 1.25, 0.85);
    part(C, P(foot), furF(11 + i), LO(13 + i, { w: lw * 0.85 }));
  });
  // 2) ears
  [-1, 1].forEach((k, i) => {
    const a = k * (0.38 + ear[i]);
    const ec = [k * 30 + Math.sin(a) * 30, -38 - Math.cos(a) * 30];
    const e = fuzz(ec[0], ec[1], 19, 8, 4, sd + 20 + i);
    part(C, P(e), furF(21 + i), LO(23 + i));
    if (col > 0.5) dab(C.f, ...P([[ec[0], ec[1] + 1]])[0], 8.5 * ks, { col: K.pink, p: 0.85 * clamp((col - 0.5) * 3), seed: sd + 25 + i, sq: 1.1 });
  });
  // 3) body: one fluffy ball
  const body = fuzz(0, 0, R, 19, 7, sd + 30, 1.04, 1);
  part(C, P(body), furF(31), LO(32, { w: lw * 1.05 }));
  // stray fur flicks just outside the edge (only some tufts; they boil, so the fur shimmers)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2 + hash(sd + i) * 0.2; if (Math.sin(a) > 0.6) continue;
    const r0 = R + 4, r1 = R + 11 + 5 * hash(sd + i * 2.3);
    const bend = 0.12 * (hash(sd + i * 5.1) - 0.5);
    line(C.l, P([[Math.cos(a) * r0 * 1.04, Math.sin(a) * r0], [Math.cos(a + bend) * r1 * 1.04, Math.sin(a + bend) * r1]]), LO(40 + i, { w: lw * 0.55, p: 0.75, taper: 0.5, streak: 1 }));
  }
  if (col > 0.55) {
    const q = clamp((col - 0.55) * 2.5);
    // cream belly fluff (no outline: a fuzzy patch)
    const bel = fuzz(0, 22, 30, 12, 4, sd + 60, 1.05, 0.82);
    fill(C.f, P(bel), { col: K.cream, p: 0.95 * q, gap: 5.5, w: 8, ang: -0.5, over: 2, seed: sd + 61, cross: true });
    // fur strands inside the body: short coral flicks following the roundness
    for (let i = 0; i < 26; i++) {
      const a = hash(sd + i * 1.7) * Math.PI * 2, rr = R * (0.45 + 0.5 * hash(sd + i * 2.9));
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (Math.hypot(px, (py - 22) / 0.82) < 32 || (py < 10 && py > -24 && Math.abs(px) < 44)) continue;   // keep belly and face clear
      const t = a + Math.PI / 2, L = 7 + 4 * hash(sd + i);
      line(C.f, P([[px - Math.cos(t) * L * 0.5, py - Math.sin(t) * L * 0.5], [px + Math.cos(t) * L * 0.5 + Math.cos(a) * 3, py + Math.sin(t) * L * 0.5 + Math.sin(a) * 3]]), { col: K.coral, w: 3.2, p: 0.6 * q, seed: sd + 70 + i, taper: 0.5, streak: 0 });
    }
    // head-top tuft (a little curl)
    line(C.l, P(bez([[-6, -60], [-14, -76], [6, -82], [4, -70]], 10)), LO(98, { w: lw * 0.8 }));
  }
  // 4) face
  const eyeY = -8, eyeX = 21, fx = look[0], fy = look[1];
  if (ex === 'sleep' || ex === 'blink') {
    [-1, 1].forEach((k, i) => line(C.l, P(bez([[k * eyeX - 9, eyeY], [k * eyeX - 4, eyeY + 6], [k * eyeX + 4, eyeY + 6], [k * eyeX + 9, eyeY]], 8)), LO(100 + i, { w: lw * 0.85 })));
  } else if (ex === 'happy') {
    [-1, 1].forEach((k, i) => line(C.l, P(bez([[k * eyeX - 9, eyeY + 3], [k * eyeX - 4, eyeY - 6], [k * eyeX + 4, eyeY - 6], [k * eyeX + 9, eyeY + 3]], 8)), LO(100 + i, { w: lw * 0.9 })));
  } else {
    const er = ex === 'surprised' ? 9.5 : 8.2;
    [-1, 1].forEach((k, i) => {
      const [ex0, ey0] = P([[k * eyeX + fx, eyeY + fy]])[0];
      dab(C.l, ex0, ey0, er * ks * (ex === 'surprised' ? 1 : 1), { col: K.ink, p: 1, seed: sd + 102 + i, gap: 3.2, w: 5, sq: 1.12 });
      const [cx, cy] = P([[k * eyeX + fx - 2.6, eyeY + fy - 3.4]])[0];
      dab(C.l, cx, cy, 2.9 * ks, { col: K.white, p: 1, seed: sd + 104 + i, gap: 2, w: 3 });
    });
  }
  // cheeks
  if (col > 0.7 || ex === 'shy') {
    const q = Math.max(clamp((col - 0.7) * 3.3), 0);
    const br = 1 + 0.45 * (o.blush ?? 0);
    [-1, 1].forEach((k, i) => {
      const [cx, cy] = P([[k * 37, 8]])[0];
      dab(C.f, cx, cy, 10.5 * br * ks, { col: K.pink, p: 0.9 * q, seed: sd + 110 + i, sq: 0.62 });
      if ((o.blush ?? 0) > 0.4) for (let j = 0; j < 3; j++) line(C.l, P([[k * 37 - 9 + j * 7, 2], [k * 37 - 13 + j * 7, 13]]), LO(115 + i * 3 + j, { w: lw * 0.45, col: K.pink, p: 0.95 }));
    });
  }
  // mouth
  if (ex === 'surprised') line(C.l, P(smooth([[0, 8], [5, 12], [0, 17], [-5, 12]], 6)), LO(120, { w: lw * 0.7 }));
  else if (ex === 'happy') {
    const m = smooth([[-11, 7], [0, 9], [11, 7], [7, 18], [0, 21], [-7, 18]], 5);
    fill(C.l, P(m), { col: K.coral, p: 0.95, gap: 3, w: 4, over: 0.5, seed: sd + 121 });
    line(C.l, P(m), LO(122, { w: lw * 0.6 }));
  } else if (ex !== 'sleep') {   // a tiny "ω"
    line(C.l, P(bez([[-9, 7], [-8, 13], [-1, 13], [0, 8], [1, 13], [8, 13], [9, 7]], 6)), LO(123, { w: lw * 0.6 }));
  } else line(C.l, P(bez([[-4, 10], [-2, 13], [2, 13], [4, 10]], 6)), LO(123, { w: lw * 0.55 }));
  // 5) arms: small mitten tubes in front of the body
  [-1, 1].forEach((k, i) => {
    const a = arms[i], sh = [k * 46, 10];
    const d = [k * Math.sin(a), Math.cos(a)], L = 36;
    const mid = [sh[0] + d[0] * L * 0.5, sh[1] + d[1] * L * 0.5], tip = [sh[0] + d[0] * L, sh[1] + d[1] * L];
    const arm = tube([sh, mid, tip], 20, 23);
    part(C, P(arm), furF(130 + i, { gap: 6, w: 8 }), LO(132 + i, { w: lw * 0.85 }));
    if (col > 0.6) { const [px, py] = P([[tip[0] - d[0] * 2, tip[1] - d[1] * 2]])[0]; dab(C.f, px, py, 7.5 * ks, { col: K.cream, p: 0.95, seed: sd + 135 + i, gap: 3.5, w: 5 }); }
  });
}

// a crayon heart (white wax by default: invisible until the wash)
export function heart(L, x, y, r, seed, col = K.white, p = 1, rot = 0) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([hx / 16, hy / 16]);
  }
  const P = xf(pts, { x, y, s: r, r: rot });
  fill(L, P, { col, p, gap: 4.5, w: 7, over: 1.5, seed, ang: 0.7 });
  line(L, P, { col, w: 5, p, seed: seed + 1, wob: 0.4 });
}
