// Model sheet: ?test=model
import { layer, clear, line, fill, text, CAM } from './crayon.js';
import { group, clearGroup } from './rig.js';
import { popo, heart } from './popo.js';
import { PAL } from './pal.js';
const K = PAL.crayon;
const G = group(), TX = layer();
export function sheet(comp, t) {
  CAM.x = 540; CAM.y = 960; CAM.s = 1;
  clearGroup(G); clear(TX);
  text(TX, '포포 POPO — model sheet', 540, 90, { size: 60, font: 'Gaegu', weight: 700, col: K.ink });
  popo(G, { x: 300, y: 430, s: 2.1, seed: 500, lw: 9 });
  popo(G, { x: 820, y: 420, s: 1.5, seed: 500, col: 0, expr: 'sleep', arms: [0.2, 0.2], lw: 8 });
  text(TX, '색칠 전 (책 속)', 820, 600, { size: 40, font: 'Gaegu', col: K.ink });
  const ex = [['open', '기본'], ['surprised', '놀람'], ['happy', '행복'], ['shy', '부끄']];
  ex.forEach(([e, n], i) => { const x = 150 + i * 260; popo(G, { x, y: 860, s: 1.25, seed: 600 + i * 7, expr: e, blush: e === 'shy' ? 1 : 0, arms: e === 'shy' ? [-0.7, -0.7] : [0.35, 0.35], look: e === 'open' ? [3, 0] : [0, 0] }); text(TX, n, x, 1000, { size: 40, font: 'Gaegu', col: K.ink }); });
  const po = [
    ['웅크림', { sqx: 1.14, sqy: 0.84, arms: [0.6, 0.6], expr: 'open' }],
    ['점프', { sqx: 0.86, sqy: 1.16, arms: [2.5, 2.5], feet: [10, 10], expr: 'happy' }],
    ['인사', { arms: [0.35, 2.4], expr: 'happy', ear: [0, 0.2] }],
    ['만세', { arms: [2.2, 2.2], expr: 'happy' }],
  ];
  po.forEach(([n, o], i) => { const x = 150 + i * 260; popo(G, { x, y: 1260, s: 1.25, seed: 700 + i * 7, ...o }); text(TX, n, x, 1420, { size: 40, font: 'Gaegu', col: K.ink }); });
  Object.entries(K).forEach(([k, c], i) => { const x = 80 + i * 98; fill(TX, [[x, 1560], [x + 70, 1560], [x + 70, 1680], [x, 1680]], { col: c, p: 0.85, seed: i + 3 }); });
  heart(TX, 540, 1800, 50, 900, K.pink, 0.9);
  comp.paperCam(540, 960, 1); comp.begin(PAL.paper);
  comp.group(G); comp.crayon(TX.c);
  comp.finish({ vig: 0.15 });
}
