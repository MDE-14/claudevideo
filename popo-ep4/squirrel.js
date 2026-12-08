// 슈웅 (Shuung), a flying-squirrel plush: brown back, cream belly, huge eyes, a flat fluffy tail and a fur membrane
// between the legs that opens like a little cushion. Root = ground between the feet; the body centre is ~1 unit up.
import * as THREE from 'three';
import { fur } from './plush.js';

const EGG = (x, y, z) => { const k = 1 + 0.06 * (-y); return [x * k * 1.0, y * 0.98, z * 0.92 * k]; };
function eggGeo(seg = 100) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = EGG(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...v); }
  g.computeVertexNormals(); return g;
}
export function sqPoint(x, y, z, out = 0) { const d = new THREE.Vector3(x, y, z).normalize(); return new THREE.Vector3(...EGG(d.x, d.y, d.z)).addScaledVector(d, out); }

const P_BODY = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  deep = vec3(.16,.08,.035); tip = vec3(.44,.25,.11);
  float belly = smoothstep(.42,.28, length((d.xy - vec2(0.,-.38))*vec2(1.,.75))) * smoothstep(.0,.45,d.z);
  float muzzle = smoothstep(.22,.14, length((d.xy - vec2(0.,-.02))*vec2(1.,1.2))) * smoothstep(.3,.6,d.z);
  float w = max(belly, muzzle);
  deep = mix(deep, vec3(.82,.74,.62), w); tip = mix(tip, vec3(1.,.97,.9), w);
}`;
const P_EAR = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o); float inner = smoothstep(.0,.5,d.z);
  deep = mix(vec3(.16,.08,.035), vec3(.6,.42,.36), inner); tip = mix(vec3(.44,.25,.11), vec3(.9,.74,.66), inner);
}`;
const P_MEM = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  float edge = smoothstep(.62,.95, length(o.xz/vec2(1.,.62)));
  deep = mix(vec3(.17,.09,.04), vec3(.42,.27,.15), edge); tip = mix(vec3(.46,.27,.12), vec3(.86,.66,.44), edge);
}`;
const P_TAIL = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ float e = smoothstep(.55,.95, abs(o.x)/.38); deep = mix(vec3(.15,.08,.035), vec3(.3,.18,.09), e); tip = mix(vec3(.42,.24,.1), vec3(.74,.54,.32), e); }`;
const P_PAW = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.80,.70,.60); tip = vec3(1.,.94,.86); }`;

const lerp = (a, b, t) => a + (b - a) * t;
const bead = new THREE.MeshStandardMaterial({ color: 0x0b0807, roughness: 0.08 });
const noseMat = new THREE.MeshStandardMaterial({ color: 0xc77d78, roughness: 0.4 });

export function makeSquirrel() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = new THREE.Group(); torso.position.y = 1.18; body.add(torso);
  const EYE = [sqPoint(-0.4, 0.18, 0.86), sqPoint(0.4, 0.18, 0.86)], NOSE = sqPoint(0, -0.04, 1);
  torso.add(fur(eggGeo(), P_BODY, { shells: 40, len: 0.06, dens: 125, holes: [EYE[0], EYE[1], NOSE], holeR: 0.25, droop: 0.25 }));
  // round ears
  const ears = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(sqPoint(0.52 * k, 0.8, 0.05)); piv.rotation.z = -0.4 * k; torso.add(piv);
    const eg = new THREE.SphereGeometry(0.26, 32, 24); eg.scale(0.95, 1.05, 0.45); eg.translate(0, 0.12, 0);
    piv.add(fur(eg, P_EAR, { shells: 18, len: 0.04, dens: 170 })); return piv;
  });
  // huge eyes with two catchlights; happy arcs
  const hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyes = EYE.map(p => {
    const g = new THREE.Group(); g.position.copy(p).add(new THREE.Vector3(0, 0, 0.03)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()); torso.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), bead); b.scale.set(1, 1.08, 0.7); g.add(b);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), hl); c1.position.set(-0.055, 0.07, 0.115); b.add(c1);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), hl); c2.position.set(0.06, -0.05, 0.12); b.add(c2);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 24, Math.PI), bead); arc.position.y = -0.04; g.add(arc);
    return { g, b, arc };
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), noseMat); nose.scale.set(1.3, 0.85, 0.8); nose.position.copy(NOSE).add(new THREE.Vector3(0, 0, 0.05)); torso.add(nose);
  // the gliding membrane (patagium): a flat furry cushion under the body that opens wide
  const memGeo = new THREE.SphereGeometry(1, 48, 24); memGeo.scale(1.0, 0.12, 0.62);
  const mem = fur(memGeo, P_MEM, { shells: 20, len: 0.05, dens: 120, droop: 0.05 });
  const memPiv = new THREE.Group(); memPiv.position.y = -0.18; memPiv.add(mem); torso.add(memPiv);
  // four little paws at the corners of the membrane
  const paws = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([kx, kz]) => { const pg = new THREE.SphereGeometry(0.13, 18, 12); pg.scale(1, 0.75, 1.1); const m = fur(pg, P_PAW, { shells: 10, len: 0.025, dens: 200 }); torso.add(m); return { m, kx, kz }; });
  // flat bushy tail
  const tailGeo = new THREE.SphereGeometry(1, 40, 24); tailGeo.scale(0.38, 0.12, 1.0); tailGeo.translate(0, 0, -0.9);
  const tailPiv = new THREE.Group(); tailPiv.position.set(0, -0.55, -0.6); tailPiv.rotation.x = -1.0; torso.add(tailPiv);
  tailPiv.add(fur(tailGeo, P_TAIL, { shells: 24, len: 0.08, dens: 110, droop: 0.15 }));
  // badge (No.4)
  const bc = document.createElement('canvas'); bc.width = 300; bc.height = 300;
  { const g = bc.getContext('2d'); g.fillStyle = '#f2a23c'; g.beginPath(); g.arc(150, 150, 140, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff6e2'; g.stroke(); g.fillStyle = '#fff'; g.font = '800 64px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('회원', 150, 112); g.font = '800 92px NSR'; g.fillText('No.4', 150, 196); }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6, transparent: true }));
  const bp = sqPoint(0.35, -0.42, 1, 0.12); badge.position.copy(bp); badge.lookAt(bp.clone().multiplyScalar(3)); torso.add(badge);
  return { root, body, torso, ears, eyes, nose, memPiv, paws, tailPiv, badge };
}

// pose: x,y,z,s,ry, pitch (forward lean; ~-1.3 = belly down for gliding), roll, spread (0 tucked … 1 fully open),
// sqx/sqy, expr: open | happy | pout | wide, look, ear, tail (lift), badge (0–1)
export function poseSquirrel(Q, o) {
  Q.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); Q.root.scale.setScalar(o.s ?? 1); Q.root.rotation.set(0, o.ry ?? 0, 0);
  Q.body.scale.set(o.sqx ?? 1, o.sqy ?? 1, o.sqx ?? 1);
  Q.torso.rotation.set(o.pitch ?? 0, 0, o.roll ?? 0);
  const sp = o.spread ?? 0;
  Q.memPiv.scale.set(0.55 + 1.35 * sp, 1, 0.75 + 0.8 * sp); Q.memPiv.position.y = -0.18 - 0.1 * (1 - sp);
  Q.paws.forEach(({ m, kx, kz }) => m.position.set(kx * (0.62 + 0.7 * sp), lerp(kz > 0 ? -0.55 : -0.92, -0.2, sp), lerp(kz > 0 ? 0.72 : 0.42, kz * 0.62 + 0.08, sp)));   // paws sit on the membrane's corners
  Q.tailPiv.rotation.x = -1.0 + (o.tail ?? 0);
  const ex = o.expr ?? 'open';
  Q.eyes.forEach(e => { e.b.visible = ex !== 'happy'; e.arc.visible = ex === 'happy'; e.b.scale.set(ex === 'wide' ? 1.1 : 1, (ex === 'pout' ? 0.72 : ex === 'wide' ? 1.2 : 1.08), 0.7); e.b.position.set((o.look?.[0] ?? 0) * 0.02, (o.look?.[1] ?? 0) * 0.02, 0); });
  Q.ears.forEach((e, i) => e.rotation.z = (i ? -0.4 : 0.4) * (1 + (o.ear ?? 0)));
  Q.badge.visible = (o.badge ?? 0) > 0; Q.badge.scale.setScalar(Math.max(0.001, o.badge ?? 0));
}

// a squirrel gliding between trees, for the encyclopedia photo
export function makeSquirrelPhoto() {
  const g = new THREE.Group(); const Q = makeSquirrel(); poseSquirrel(Q, { s: 1, y: 1.2, pitch: 1.15, spread: 1, expr: 'wide', tail: 0.9 }); g.add(Q.root);
  const trunk = new THREE.MeshStandardMaterial({ color: 0x6f553e, roughness: 0.9 });
  [[-2.6, -1.5], [2.8, -2.2]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 9, 20), trunk); t.position.set(x, 3.5, z); g.add(t); });
  return g;
}
