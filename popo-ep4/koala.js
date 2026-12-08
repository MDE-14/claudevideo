// The koala (club member No.3): a soft grey plush with big fluffy ears, a big glossy nose and a cream chest. Always sleepy.
// Root = ground between the feet.
import * as THREE from 'three';
import { fur } from './plush.js';

const EGG = (x, y, z) => { const k = 1 + 0.1 * (-y); return [x * k * 1.0, y * 1.0, z * 0.92 * k]; };
function eggGeo(seg = 110) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = EGG(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...v); }
  g.computeVertexNormals(); return g;
}
export function koalaPoint(x, y, z, out = 0) { const d = new THREE.Vector3(x, y, z).normalize(); return new THREE.Vector3(...EGG(d.x, d.y, d.z)).addScaledVector(d, out); }

const P_KOALA = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  deep = vec3(.30,.30,.33); tip = vec3(.62,.62,.66);
  float chest = smoothstep(.36,.26, length((d.xy - vec2(0.,-.42))*vec2(1.,.8))) * smoothstep(.1,.5,d.z);
  float muzzle = smoothstep(.24,.16, length((d.xy - vec2(0.,.0))*vec2(1.,1.2))) * smoothstep(.3,.6,d.z) * .5;
  float w = max(chest, muzzle);
  deep = mix(deep, vec3(.80,.78,.73), w); tip = mix(tip, vec3(1.,.99,.95), w);
}`;
const P_KEAR = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){
  vec3 d = normalize(o);
  float rim = smoothstep(.55,.85, length(o.xy/vec2(.38,.36)));
  float front = smoothstep(-.1,.3,d.z);
  deep = vec3(.30,.30,.33); tip = vec3(.62,.62,.66);
  float inner = front * (1. - rim);
  deep = mix(deep, vec3(.62,.56,.56), inner * .7); tip = mix(tip, vec3(.92,.86,.86), inner * .7);
  float w = rim * max(front, .6);
  deep = mix(deep, vec3(.86,.85,.82), w); tip = mix(tip, vec3(1.,1.,.98), w);
}`;
const P_LIMB = `
void pattern(vec3 o, vec2 uv, out vec3 deep, out vec3 tip){ deep = vec3(.27,.27,.30); tip = vec3(.56,.56,.60); }`;

const bead = new THREE.MeshStandardMaterial({ color: 0x0b0807, roughness: 0.1 });
const noseMat = new THREE.MeshStandardMaterial({ color: 0x1c1a1e, roughness: 0.25 });

export function makeKoala() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = new THREE.Group(); torso.position.y = 1.36; body.add(torso);
  const EYE = [koalaPoint(-0.36, 0.2, 0.9), koalaPoint(0.36, 0.2, 0.9)], NOSE = koalaPoint(0, 0.02, 1);
  torso.add(fur(eggGeo(), P_KOALA, { shells: 40, len: 0.07, dens: 120, holes: [EYE[0], EYE[1], NOSE], holeR: 0.22, droop: 0.3 }));
  // big fluffy ears
  const ears = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(koalaPoint(0.78 * k, 0.62, 0.0)); piv.rotation.z = -0.5 * k; torso.add(piv);
    const eg = new THREE.SphereGeometry(0.38, 40, 30); eg.scale(1.0, 0.95, 0.45); eg.translate(0.06 * k, 0.12, 0);
    piv.add(fur(eg, P_KEAR, { shells: 26, len: 0.09, dens: 120, droop: 0.2 })); return piv;
  });
  // eyes: bead (with catchlights), sleepy half bead, closed arcs
  const hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyes = EYE.map(p => {
    const g = new THREE.Group(); g.position.copy(p).add(new THREE.Vector3(0, 0, 0.03)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()); torso.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.112, 28, 18), bead); g.add(b);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), hl); c1.position.set(-0.038, 0.046, 0.092); b.add(c1);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 6), hl); c2.position.set(0.04, -0.035, 0.098); b.add(c2);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 10, 24, Math.PI), bead); arc.rotation.z = Math.PI; arc.position.y = 0.02; g.add(arc);
    return { g, b, arc, c1, c2 };
  });
  // the big nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), noseMat); nose.scale.set(0.95, 1.25, 0.7); nose.position.copy(NOSE).add(new THREE.Vector3(0, -0.02, 0.06)); torso.add(nose);
  // sleep bubble from the nose (grows and shrinks with each breath)
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN, vV; void main(){ float f = 1. - abs(dot(vN, vV)); vec3 c = mix(vec3(.80,.92,1.), vec3(1.), f); gl_FragColor = vec4(c, .18 + .7*pow(f, 2.)); }' }));
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(-0.12, 0.13, 0.2); bubble.add(glint);
  bubble.position.copy(NOSE).add(new THREE.Vector3(0.12, -0.2, 0.32)); bubble.visible = false; torso.add(bubble);
  // arms (pivot at the shoulder) and legs
  const arms = [-1, 1].map(k => {
    const piv = new THREE.Group(); piv.position.copy(koalaPoint(0.85 * k, -0.2, 0.35)); torso.add(piv);
    const ag = new THREE.CapsuleGeometry(0.16, 0.34, 8, 20); ag.translate(0, -0.24, 0);
    piv.add(fur(ag, P_LIMB, { shells: 20, len: 0.05, dens: 160, droop: 0.1 })); return piv;
  });
  [-1, 1].forEach(k => { const lg = new THREE.CapsuleGeometry(0.18, 0.2, 8, 20); lg.translate(0.38 * k, 0.28, 0.12); body.add(fur(lg, P_LIMB, { shells: 18, len: 0.05, dens: 160, droop: 0.1 })); });
  // "회원 No.3" badge (appears at the end)
  const bc = document.createElement('canvas'); bc.width = 300; bc.height = 300;
  { const g = bc.getContext('2d'); g.fillStyle = '#f2a23c'; g.beginPath(); g.arc(150, 150, 140, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff6e2'; g.stroke(); g.fillStyle = '#fff'; g.font = '800 64px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('회원', 150, 112); g.font = '800 92px NSR'; g.fillText('No.3', 150, 196); }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6, transparent: true }));
  const bp = koalaPoint(0.5, -0.3, 1, 0.1); badge.position.copy(bp); badge.lookAt(bp.clone().multiplyScalar(3)); torso.add(badge);
  // a toy-style fabric tag on the right ear: "KOALA BEAR" (why Rungji takes him for a teddy bear)
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 200;
  { const g = tc.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#d63a2a'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 180);
    g.fillStyle = '#5c4630'; g.font = '800 62px NSR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KOALA', 256, 70); g.fillStyle = '#d63a2a'; g.font = '800 72px NSR'; g.fillText('BEAR', 256, 140); }
  const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 4;
  const earTag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.235), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.85, side: THREE.DoubleSide }));
  earTag.position.copy(koalaPoint(0.55, 0.42, 0.75, 0.11)); earTag.rotation.set(-0.15, 0.35, -0.25); torso.add(earTag);
  // name tag "유칼" (from EP.4)
  const nc = document.createElement('canvas'); nc.width = 512; nc.height = 220;
  { const g = nc.getContext('2d'); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(8, 8, 496, 204, 46); g.fill(); g.lineWidth = 10; g.strokeStyle = '#5c6478'; g.stroke();
    g.fillStyle = '#5c6478'; g.font = '700 150px Gaegu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('유칼', 256, 118); }
  const nt = new THREE.CanvasTexture(nc); nt.colorSpace = THREE.SRGBColorSpace; nt.anisotropy = 4;
  const nameTag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.27), new THREE.MeshStandardMaterial({ map: nt, roughness: 0.85, transparent: true }));
  const np = koalaPoint(-0.08, -0.48, 1, 0.16); nameTag.position.copy(np); nameTag.rotation.x = -0.28; nameTag.visible = false; torso.add(nameTag);
  return { root, body, torso, ears, eyes, nose, arms, badge, earTag, bubble, nameTag };
}

// pose: x,y,z,s,ry, sqx,sqy, lean, expr: open | sleepy | sleep | wide, look, armL/armR (raise), armFwd, ear, badge (0–1), breathe (0–1)
export function poseKoala(A, o) {
  A.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); A.root.scale.setScalar(o.s ?? 1); A.root.rotation.y = o.ry ?? 0;
  const br = (o.breathe ?? 0); A.body.scale.set((o.sqx ?? 1) * (1 + 0.02 * br), (o.sqy ?? 1) * (1 - 0.015 * br), (o.sqx ?? 1));
  A.body.rotation.z = o.lean ?? 0; A.body.rotation.x = o.pitch ?? 0;
  const ex = o.expr ?? 'open';
  A.eyes.forEach(e => {
    e.b.visible = ex !== 'sleep'; e.arc.visible = ex === 'sleep'; e.c1.visible = e.c2.visible = ex !== 'sleepy';
    e.b.scale.set(ex === 'wide' ? 1.2 : 1, ex === 'sleepy' ? 0.38 : ex === 'wide' ? 1.25 : 1, 1);
    e.b.position.set((o.look?.[0] ?? 0) * 0.02, (o.look?.[1] ?? 0) * 0.02 - (ex === 'sleepy' ? 0.02 : 0), 0);
  });
  A.ears.forEach((e, i) => e.rotation.z = (i ? -0.5 : 0.5) * (1 + (o.ear ?? 0)));
  A.arms[0].rotation.z = -(o.armL ?? 0.2); A.arms[1].rotation.z = (o.armR ?? 0.2);
  A.arms.forEach(a => a.rotation.x = -(o.armFwd ?? 0));
  const bb = o.bubble ?? 0; A.bubble.visible = bb > 0.03; A.bubble.scale.setScalar(Math.max(0.001, bb));
  A.nameTag.visible = !!o.nameTag;
  A.badge.visible = (o.badge ?? 0) > 0; A.badge.scale.setScalar(Math.max(0.001, o.badge ?? 0));
}

// a koala plush on a eucalyptus branch, for the encyclopedia photo
export function makeKoalaPhoto() {
  const g = new THREE.Group(); const A = makeKoala(); poseKoala(A, { s: 1, expr: 'sleepy', armL: 1.2, armR: 1.2, armFwd: 0.8 }); g.add(A.root);
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 8, 20), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.9 })); branch.rotation.z = 0.35; branch.position.set(0.3, 1.0, -0.6); g.add(branch);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x7c9a7a, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), leafMat); l.scale.set(0.45, 1.3, 1); l.position.set(-1.6 + (i % 7) * 0.55, 2.6 + Math.floor(i / 7) * 0.5 + (i % 3) * 0.1, -0.9); l.rotation.set(0.2, 0.3 * (i % 4), 0.6 * (i % 5)); g.add(l); }
  return g;
}
