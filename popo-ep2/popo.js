// 포포 (Popo), a red panda plush. Root origin = between the feet on the ground; body is an egg of radius ~1.
import * as THREE from 'three';
import { fur, PAT } from './plush.js';

const EGG = (x, y, z) => { const k = 1 + 0.08 * (-y); return [x * k * 1.02, y * 1.04, z * 0.95 * k]; };
function eggGeo(seg = 110) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = EGG(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...v); }
  g.computeVertexNormals(); return g;
}
// a point on the egg surface in direction (x,y,z)
export function eggPoint(x, y, z, out = 0) { const d = new THREE.Vector3(x, y, z).normalize(); const v = EGG(d.x, d.y, d.z); return new THREE.Vector3(...v).addScaledVector(d, out); }

function tailGeo() {
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.45, -0.05, -0.35], [0.95, 0.25, -0.5], [1.2, 0.8, -0.35], [1.15, 1.25, -0.1]].map(a => new THREE.Vector3(...a)));
  const g = new THREE.TubeGeometry(curve, 64, 0.3, 28, false); const p = g.attributes.position, uv = g.attributes.uv;
  // taper + rounded ends: pull each ring towards the curve by a radius profile
  const tmp = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i); const c = curve.getPointAt(Math.min(u, 0.999));
    tmp.set(p.getX(i), p.getY(i), p.getZ(i)).sub(c);
    let r = 0.78 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3));
    r *= Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.86) / 0.14), 2))) * 0.98 + 0.02;
    r *= Math.min(1, 0.45 + u * 6);
    tmp.multiplyScalar(r).add(c); p.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  g.computeVertexNormals(); return g;
}

const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b0807, roughness: 0.12 });
const noseMat = new THREE.MeshStandardMaterial({ color: 0x1a0f0c, roughness: 0.35 });

export function makePopo() {
  const root = new THREE.Group();          // ground pivot
  const body = new THREE.Group(); root.add(body);   // squash pivot at the feet
  const torso = new THREE.Group(); torso.position.y = 1.42; body.add(torso);
  const EYE = [eggPoint(-0.33, 0.24, 0.9), eggPoint(0.33, 0.24, 0.9)], NOSE = eggPoint(0, 0.0, 1);
  const head = fur(eggGeo(), PAT.head, { shells: 44, len: 0.075, dens: 110, holes: [EYE[0], EYE[1], NOSE], holeR: 0.2 });
  torso.add(head);
  // ears
  const ears = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(eggPoint(0.55 * k, 0.8, 0.05)); piv.rotation.z = -0.35 * k; torso.add(piv);
    const eg = new THREE.SphereGeometry(0.3, 40, 30); eg.scale(0.92, 1.12, 0.5); { const q = eg.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); const k = 1 - 0.35 * Math.max(0, y / 0.34); q.setX(i, q.getX(i) * k); } eg.computeVertexNormals(); } eg.translate(0, 0.2, 0);
    piv.add(fur(eg, PAT.ear, { shells: 24, len: 0.06, dens: 150 })); return piv;
  });
  // eyes (three looks share the slot): bead, happy arc, half (grumpy)
  const eyes = EYE.map((p, i) => {
    const g = new THREE.Group(); g.position.copy(p).add(new THREE.Vector3(0, 0, 0.04)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()); torso.add(g);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 32, 20), darkMat); g.add(bead);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 10, 24, Math.PI), darkMat); arc.position.y = -0.03; g.add(arc);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.12, 4, 10), darkMat); brow.rotation.z = Math.PI / 2 + (i ? 0.45 : -0.45); brow.position.set(0, 0.11, 0.02); g.add(brow);
    return { g, bead, arc, brow };
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), noseMat); nose.scale.set(1.25, 0.85, 0.8); nose.position.copy(NOSE).add(new THREE.Vector3(0, 0, 0.05)); torso.add(nose);
  // arms (pivot at the shoulder, hanging down)
  const arms = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(eggPoint(0.85 * k, -0.25, 0.4)); torso.add(piv);
    const ag = new THREE.CapsuleGeometry(0.15, 0.3, 8, 20); ag.translate(0, -0.22, 0);
    piv.add(fur(ag, PAT.dark, { shells: 22, len: 0.05, dens: 170, droop: 0.1 })); return piv;
  });
  // legs
  [-1, 1].forEach(k => {
    const lg = new THREE.CapsuleGeometry(0.17, 0.22, 8, 20); lg.translate(0.36 * k, 0.3, 0.12);
    body.add(fur(lg, PAT.dark, { shells: 20, len: 0.05, dens: 170, droop: 0.1 }));
  });
  // tail (behind, curling up on his left)
  const tailPiv = new THREE.Group(); tailPiv.position.set(0.15, 0.75, -0.75); body.add(tailPiv);
  tailPiv.add(fur(tailGeo(), PAT.tail, { shells: 36, len: 0.09, dens: 100, droop: 0.2 }));
  // name tag on the chest
  const tagCv = document.createElement('canvas'); tagCv.width = 512; tagCv.height = 256;
  const tagTex = new THREE.CanvasTexture(tagCv); tagTex.colorSpace = THREE.SRGBColorSpace; tagTex.anisotropy = 4;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.36), new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.85, transparent: true }));
  const tp = eggPoint(0, -0.42, 1, 0.16); tag.position.copy(tp); tag.rotation.x = -0.32; torso.add(tag);
  // a sticker ("레서") that can fly in and stick onto the tag
  const stCv = document.createElement('canvas'); stCv.width = 256; stCv.height = 160;
  const stTex = new THREE.CanvasTexture(stCv); stTex.colorSpace = THREE.SRGBColorSpace;
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.185), new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.6, transparent: true }));
  torso.add(sticker);
  const P = { root, body, torso, head, ears, eyes, nose, arms, tailPiv, tag, tagCv, tagTex, sticker, stCv, stTex, tagPos: tp };
  drawTag(P, false); drawSticker(P);
  return P;
}

export function drawTag(P, lesser) {
  const g = P.tagCv.getContext('2d'); g.clearRect(0, 0, 512, 256);
  g.fillStyle = '#fffaf0'; round(g, 8, 8, 496, 240, 48); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#7a3a1c'; g.stroke();
  g.fillStyle = '#3a1d10'; g.font = '800 140px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (lesser) { g.font = '800 118px NSR'; g.fillText('판다', 372, 140); } else g.fillText('판다', 256, 140);
  P.tagTex.needsUpdate = true;
}
function drawSticker(P) {
  const g = P.stCv.getContext('2d'); g.clearRect(0, 0, 256, 160);
  g.fillStyle = '#ffd84a'; round(g, 6, 6, 244, 148, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = '#c98a00'; g.stroke();
  g.fillStyle = '#3a1d10'; g.font = '800 92px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('레서', 128, 86);
  P.stTex.needsUpdate = true;
}
function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// pose: { x, y, z, s, ry, sqx, sqy, armL, armR, armFwdR, earL, earR, tail, tailPuff, expr: open|happy|grumpy|blink, look:[x,y], lean, sticker: 0–1 (0 = away, 1 = stuck) }
export function posePopo(P, o) {
  P.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); P.root.scale.setScalar(o.s ?? 1); P.root.rotation.y = o.ry ?? 0;
  P.body.scale.set(o.sqx ?? 1, o.sqy ?? 1, o.sqx ?? 1); P.body.rotation.z = o.lean ?? 0; P.body.rotation.x = o.pitch ?? 0;
  P.arms[0].rotation.z = -(o.armL ?? 0.15); P.arms[1].rotation.z = (o.armR ?? 0.15);
  P.arms[1].rotation.x = -(o.armFwdR ?? 0); P.arms[0].rotation.x = -(o.armFwdL ?? 0);
  P.ears[0].rotation.z = 0.35 + (o.earL ?? 0); P.ears[1].rotation.z = -0.35 - (o.earR ?? 0);
  P.tailPiv.rotation.y = o.tail ?? 0; P.tailPiv.scale.setScalar(1 + (o.tailPuff ?? 0) * 0.18);
  const ex = o.expr ?? 'open';
  P.eyes.forEach((e, i) => {
    e.bead.visible = ex === 'open' || ex === 'grumpy' || ex === 'blink' || ex === 'pout';
    e.bead.scale.set(1, ex === 'blink' ? 0.12 : ex === 'grumpy' ? 0.55 : ex === 'pout' ? 0.7 : 1, 1);
    e.bead.position.set((o.look?.[0] ?? 0) * 0.02, (o.look?.[1] ?? 0) * 0.02 + (ex === 'grumpy' ? -0.02 : 0), 0);
    e.arc.visible = ex === 'happy'; e.brow.visible = ex === 'grumpy';
  });
  // sticker flight: from off to the upper right onto the left half of the tag
  const u = o.sticker ?? 0;
  P.sticker.visible = u > 0;
  if (u > 0) {
    const end = P.tagPos.clone().add(new THREE.Vector3(-0.18, 0, 0)).addScaledVector(new THREE.Vector3(0, Math.sin(0.32), Math.cos(0.32)), 0.008), start = end.clone().add(new THREE.Vector3(1.6, 1.4, 1.2));   // flat on the tag, inside its left half
    P.sticker.position.lerpVectors(start, end, u); P.sticker.rotation.set(-0.32, 0, (1 - u) * 2.5 - 0.04);
    const sc = u >= 1 ? 0.9 : 1.25 - 0.35 * u; P.sticker.scale.setScalar(sc);
  }
}

// a giant panda (only for the "photo" printed in the encyclopedia)
export function makeGiant() {
  const root = new THREE.Group(); const torso = new THREE.Group(); torso.position.y = 1.42; root.add(torso);
  const EYE = [eggPoint(-0.31, 0.2, 0.92), eggPoint(0.31, 0.2, 0.92)], NOSE = eggPoint(0, -0.02, 1);
  torso.add(fur(eggGeo(), PAT.giant, { shells: 44, len: 0.08, dens: 110, holes: [EYE[0], EYE[1], NOSE], holeR: 0.14 }));
  [-1, 1].forEach(k => { const eg = new THREE.SphereGeometry(0.26, 32, 24); eg.scale(1, 1, 0.6); const e = fur(eg, PAT.black, { shells: 22, len: 0.06, dens: 150 }); e.position.copy(eggPoint(0.6 * k, 0.78, 0.05)); torso.add(e); });
  EYE.forEach(p => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.05 })); b.position.copy(p).add(new THREE.Vector3(0, 0, 0.05)); torso.add(b); });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 16), noseMat); nose.scale.set(1.3, 0.85, 0.8); nose.position.copy(NOSE).add(new THREE.Vector3(0, 0, 0.05)); torso.add(nose);
  [-1, 1].forEach(k => { const ag = new THREE.CapsuleGeometry(0.2, 0.42, 8, 20); ag.translate(0, -0.25, 0); const a = fur(ag, PAT.black, { shells: 22, len: 0.06, dens: 150 }); a.position.copy(eggPoint(0.8 * k, -0.2, 0.45)); a.rotation.z = -0.9 * k; a.rotation.x = -0.9; torso.add(a);
    const lg = new THREE.CapsuleGeometry(0.22, 0.25, 8, 20); lg.translate(0.38 * k, 0.32, 0.15); root.add(fur(lg, PAT.black, { shells: 20, len: 0.06, dens: 150 })); });
  return root;
}
