// 룽지 (Rungji), a guinea pig plush: a soft cream loaf with orange patches. Root = ground between the feet.
// Also: a pink pig plush, only for the "photo" in the encyclopedia.
import * as THREE from 'three';
import { fur } from './plush.js';

// loaf: wider than tall, a little longer front-to-back, flat underside
const LOAF = (x, y, z) => { const flat = y < -0.35 ? -0.35 + (y + 0.35) * 0.35 : y; return [x * 1.12, flat * 0.86, z * 1.0]; };
function loafGeo(seg = 110) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = LOAF(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...v); }
  g.computeVertexNormals(); return g;
}
export function loafPoint(x, y, z, out = 0) { const d = new THREE.Vector3(x, y, z).normalize(); return new THREE.Vector3(...LOAF(d.x, d.y, d.z)).addScaledVector(d, out); }

const P_KYU = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  deep = vec3(.80,.70,.56); tip = vec3(1.,.96,.88);
  float wob = sin(d.x*9.+d.y*5.)*.05 + sin(d.y*11.-d.z*7.)*.04;
  // orange patch over his left eye and ear, and a saddle over the back
  float a = smoothstep(.34,.26, length(d.xy - vec2(-.42,.38)) + wob) * smoothstep(-.2,.3,d.z);
  float b = smoothstep(-.05,-.35, d.z + wob) * smoothstep(-.35,.1, d.y);
  float c = smoothstep(.26,.18, length(d.xz - vec2(.62,-.05)) + wob) * smoothstep(-.1,.3,d.y);
  float k = max(max(a,b),c);
  deep = mix(deep, vec3(.66,.32,.10), k); tip = mix(tip, vec3(.98,.62,.30), k);
}`;
const P_KEAR = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o); float inner = smoothstep(.0,.5,d.z);
  deep = mix(vec3(.62,.32,.14), vec3(.80,.52,.46), inner); tip = mix(vec3(.95,.60,.32), vec3(1.,.80,.74), inner);
}`;
const P_PAW = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.82,.66,.58); tip = vec3(1.,.90,.84); }`;
const P_CREAM = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.80,.70,.56); tip = vec3(1.,.96,.88); }`;
const P_PIG = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.80,.52,.52); tip = vec3(1.,.80,.80); }`;

const bead = new THREE.MeshStandardMaterial({ color: 0x0b0807, roughness: 0.1 });
const pinkNose = new THREE.MeshStandardMaterial({ color: 0xd98a86, roughness: 0.45 });

function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

export function makeKyu() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = new THREE.Group(); torso.position.y = 0.6; body.add(torso);
  const EYE = [loafPoint(-0.42, 0.22, 0.86), loafPoint(0.42, 0.22, 0.86)], NOSE = loafPoint(0, -0.02, 1);
  torso.add(fur(loafGeo(), P_KYU, { shells: 40, len: 0.05, dens: 135, holes: [EYE[0], EYE[1], NOSE], holeR: 0.21, droop: 0.2 }));
  // petal ears
  const ears = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(loafPoint(0.62 * k, 0.72, 0.15)); piv.rotation.z = -0.7 * k; torso.add(piv);
    const eg = new THREE.SphereGeometry(0.2, 32, 24); eg.scale(1.15, 0.85, 0.35); eg.translate(0, 0.1, 0);
    piv.add(fur(eg, P_KEAR, { shells: 18, len: 0.04, dens: 170 })); return piv;
  });
  const eyes = EYE.map(p => {
    const g = new THREE.Group(); g.position.copy(p).add(new THREE.Vector3(0, 0, 0.04)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()); torso.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 20), bead); g.add(b);
    const hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 10), hl); c1.position.set(-0.045, 0.055, 0.112); b.add(c1);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), hl); c2.position.set(0.05, -0.04, 0.12); b.add(c2);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 10, 24, Math.PI), bead); arc.position.y = -0.03; g.add(arc);
    return { g, b, arc };
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), pinkNose); nose.scale.set(1.4, 0.8, 0.8); nose.position.copy(NOSE).add(new THREE.Vector3(0, 0, 0.06)); torso.add(nose);
  // cheeks (puff for the hook)
  const cheeks = [-1, 1].map(k => { const c = fur(new THREE.SphereGeometry(0.26, 32, 24), P_CREAM, { shells: 20, len: 0.07, dens: 120 }); c.position.copy(loafPoint(0.5 * k, -0.15, 0.8, -0.08)); c.scale.setScalar(0.001); torso.add(c); return c; });
  // little front paws (pivot at the chest) and feet
  const paws = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(loafPoint(0.5 * k, -0.42, 0.82)); torso.add(piv);
    const pg = new THREE.CapsuleGeometry(0.09, 0.14, 6, 16); pg.translate(0, -0.12, 0);
    piv.add(fur(pg, P_PAW, { shells: 14, len: 0.03, dens: 200, droop: 0.05 })); return piv;
  });
  [-1, 1].forEach(k => { const fg = new THREE.SphereGeometry(0.11, 20, 14); fg.scale(1.1, 0.6, 1.4); fg.translate(0.42 * k, 0.05, 0.35); body.add(fur(fg, P_PAW, { shells: 12, len: 0.03, dens: 200 })); });
  // name tag (with tear-off halves) and a "회원 No.2" badge
  const tagCv = document.createElement('canvas'); tagCv.width = 640; tagCv.height = 256;
  const tagTex = new THREE.CanvasTexture(tagCv); tagTex.colorSpace = THREE.SRGBColorSpace; tagTex.anisotropy = 4;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.32), new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.85, transparent: true }));
  const tp = loafPoint(0, -0.42, 1, 0.2); tag.position.copy(tp); tag.rotation.x = -0.3; torso.add(tag);
  const bit = (txt) => { const c = document.createElement('canvas'); c.width = 320; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; round(g, 4, 4, 312, 248, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = '#7a3a1c'; g.stroke(); g.fillStyle = '#3a1d10'; g.font = '800 120px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 160, 136); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, transparent: true, side: THREE.DoubleSide })); m.visible = false; torso.add(m); return m; };
  const torn = { gi: bit('기니'), pig: bit('피그') };
  const badgeCv = document.createElement('canvas'); badgeCv.width = 300; badgeCv.height = 300;
  { const g = badgeCv.getContext('2d'); g.fillStyle = '#f2a23c'; g.beginPath(); g.arc(150, 150, 140, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff6e2'; g.stroke(); g.fillStyle = '#fff'; g.font = '800 64px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('회원', 150, 112); g.font = '800 92px NSR'; g.fillText('No.2', 150, 196); }
  const bt = new THREE.CanvasTexture(badgeCv); bt.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.15, 40), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6, transparent: true }));
  badge.position.copy(tp).add(new THREE.Vector3(0.46, 0.14, 0.02)); badge.rotation.x = -0.3; torso.add(badge);
  const K = { root, body, torso, ears, eyes, nose, cheeks, paws, tag, tagCv, tagTex, torn, badge, tagPos: tp, tagMode: null };
  return K;
}

// mode: full | gi (피그 torn off) | empty | named (written 0–1)
export function drawKyuTag(K, mode, write = 1) {
  const key = mode + ':' + (mode === 'named' ? Math.round(write * 20) : 0); if (K.tagMode === key) return; K.tagMode = key;
  const g = K.tagCv.getContext('2d'); g.clearRect(0, 0, 640, 256);
  const W = mode === 'gi' ? 320 : 640, x0 = 0;
  if (mode === 'gi') { g.setTransform(2, 0, 0, 1, 0, 0); g.fillStyle = '#fffaf0'; round(g, 8, 8, 304, 240, 44); g.fill(); g.lineWidth = 10; g.strokeStyle = '#7a3a1c'; g.stroke(); g.fillStyle = '#3a1d10'; g.font = '800 120px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('기니', 160, 136); g.setTransform(1, 0, 0, 1, 0, 0); }
  else {
    g.fillStyle = '#fffaf0'; round(g, 8, 8, 624, 240, 48); g.fill(); g.lineWidth = 10; g.strokeStyle = '#7a3a1c'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (mode === 'full') { g.fillStyle = '#3a1d10'; g.font = '800 120px NSR'; g.fillText('기니피그', 320, 136); }
    if (mode === 'named') { const s = '룽지'; g.save(); g.beginPath(); g.rect(0, 0, 160 + 340 * write, 256); g.clip(); g.fillStyle = '#e0612e'; g.font = '700 190px Gaegu'; g.lineWidth = 6; g.strokeStyle = '#e0612e'; g.strokeText(s, 320, 140); g.fillText(s, 320, 140); g.restore(); }
  }
  K.tagTex.needsUpdate = true;
}

// pose: x,y,z,s,ry, sqx,sqy, expr: open|happy|wide|pout, look, pawL,pawR (raise angle), pawFwd, ear, cheek (0–1), tag: {mode, write}, tornGi/tornPig (0–1 flight), badge (0–1)
export function poseKyu(K, o) {
  K.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); K.root.scale.setScalar(o.s ?? 1); K.root.rotation.y = o.ry ?? 0;
  K.body.scale.set(o.sqx ?? 1, o.sqy ?? 1, o.sqx ?? 1); K.body.rotation.z = o.lean ?? 0;
  const ex = o.expr ?? 'open';
  K.eyes.forEach(e => { e.b.visible = ex !== 'happy' && ex !== 'sleep'; e.arc.visible = ex === 'happy' || ex === 'sleep'; e.arc.rotation.z = ex === 'sleep' ? Math.PI : 0; e.arc.position.y = ex === 'sleep' ? 0.02 : -0.03; e.b.scale.set(1, ex === 'wide' ? 1.2 : ex === 'pout' ? 0.7 : ex === 'blink' ? 0.12 : 1, 1); e.b.scale.x = ex === 'wide' ? 1.2 : 1; e.b.position.set((o.look?.[0] ?? 0) * 0.02, (o.look?.[1] ?? 0) * 0.02, 0); });
  K.ears.forEach((e, i) => e.rotation.z = (i ? 0.7 : -0.7) * (1 + (o.ear ?? 0)));
  K.cheeks.forEach(c => c.scale.setScalar(Math.max(0.001, 0.75 * (o.cheek ?? 0))));
  K.paws[0].rotation.z = -(o.pawL ?? 0); K.paws[1].rotation.z = (o.pawR ?? 0); K.paws.forEach(p => p.rotation.x = -(o.pawFwd ?? 0));
  const tg = o.tag ?? { mode: 'full' }; drawKyuTag(K, tg.mode, tg.write ?? 1);
  // the tag is half-width once "피그" is gone: shift the plane so "기니" stays where it was
  K.tag.visible = tg.mode !== 'none';
  K.tag.scale.set(tg.mode === 'gi' ? 0.5 : 1, 1, 1); K.tag.position.copy(K.tagPos).add(new THREE.Vector3(tg.mode === 'gi' ? -0.2 : 0, 0, 0));
  const fly = (m, u, from, dir, spin) => { m.visible = u > 0 && u < 1; if (!m.visible) return; const p = K.tagPos.clone().add(from); p.addScaledVector(dir, u); p.y += Math.sin(Math.PI * u) * 0.6; m.position.copy(p); m.rotation.set(-0.3, u * spin * 0.4, u * spin); };
  fly(K.torn.pig, o.tornPig ?? 0, new THREE.Vector3(0.2, 0, 0.03), new THREE.Vector3(0.75, 0.25, 0.5), 1.2);
  fly(K.torn.gi, o.tornGi ?? 0, new THREE.Vector3(-0.2, 0, 0.03), new THREE.Vector3(-0.75, 0.25, 0.5), -1.2);
  K.badge.visible = (o.badge ?? 0) > 0; K.badge.scale.setScalar(Math.max(0.001, o.badge ?? 0));
}

export function makePig() {
  const root = new THREE.Group();
  const g = new THREE.SphereGeometry(1, 90, 70); g.scale(1.15, 0.95, 1); const b = fur(g, P_PIG, { shells: 30, len: 0.035, dens: 160 }); b.position.y = 1.15; root.add(b);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.25, 32), new THREE.MeshStandardMaterial({ color: 0xe79b9b, roughness: 0.55 })); snout.rotation.x = Math.PI / 2; snout.position.set(0, 1.05, 1.0); root.add(snout);
  [-0.1, 0.1].forEach(x => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshStandardMaterial({ color: 0x6a3434 })); n.scale.set(1, 1.4, 0.4); n.position.set(x, 1.05, 1.13); root.add(n); });
  [-0.38, 0.38].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), bead); e.position.set(x, 1.45, 0.88); root.add(e); });
  [-1, 1].forEach(k => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 24), new THREE.MeshStandardMaterial({ color: 0xeaa0a0, roughness: 0.6 })); ear.position.set(0.6 * k, 2.0, 0.2); ear.rotation.z = -0.5 * k; ear.rotation.x = 0.4; root.add(ear); });
  [-0.5, 0.5].forEach(x => [-0.4, 0.4].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.45, 20), new THREE.MeshStandardMaterial({ color: 0xe9a3a3, roughness: 0.6 })); l.position.set(x, 0.22, z); root.add(l); }));
  return root;
}
