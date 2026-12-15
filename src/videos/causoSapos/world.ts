// "Os sapos que tomaram conta da Austrália" — teste do formato "só a história" (15/12/2026). Mundo do episódio.
// Canavial em linhas no sentido z dos dois lados da cerca (x = 0); carreador de grama na frente (z 0,8..4), estrada em
// z = 5,2. Casa do Zé (varanda da noite, hoje) em x = -13,5; casa do bisavô do Tonho (1935) em x = 13,6. Açude da
// fazenda de Gordonvale em (-6,4; 2,4). Longe dali (x = 60) o palco macro: o pé de cana gigante, o besouro lá no alto.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, picketFence, barrel, bucket, hayBale, crate } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail } from "../formigas/detail";
import { fillLight } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** marcas do mundo */
export const FENCE_X = 0, ROAD_Z = 5.2;
export const ROWS = [-8.5, -7.6, -6.7, -5.8, -4.9, -4.0, -3.1, -2.2, -1.3, 1.3, 2.2, 3.1, 4.0, 4.9, 5.8, 6.7, 7.6, 8.5];
export const ROW_Z0 = -11, ROW_Z1 = -0.7, ROW_DZ = 0.75;
export const ZHOUSE = V(-13.5, 0, 1.8), THOUSE = V(13.6, 0, 1.6);
export const PORCH_Y = 0.42;
export const POND = V(-6.4, 0, 2.4);
export const CRATES = V(9.4, 0, 2.7);
export const MAC = V(60, 0, 0);          // palco macro: pé de cana gigante
export const CANE_H = 6.2;               // altura do pé gigante (o besouro mora lá em cima)

// ---------------- desenhos 2D (cartões)
const INK = "#241726";
const ink = (g: CanvasRenderingContext2D, w = 7) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); };
const heart = (g: CanvasRenderingContext2D, col: string) => {
  g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -60, 0, -28); g.bezierCurveTo(30, -60, 60, -10, 0, 30); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 7);
};
/** sapo-cururu de lado, cabeça para +x (512x384, pé em y = 370).
 *  0 sentado, 1 pulando, 2 olhando pra cima, 3 língua de fora, 4 morto (de barriga pra cima), 5 apaixonado,
 *  6 papo inflado (coaxando), 7 olho meio fechado (satisfeito) */
const toadTex = (f: number) => canvasTex(512, 384, (g) => {
  g.clearRect(0, 0, 512, 384);
  if (f === 4) { g.translate(512, 384); g.rotate(Math.PI); g.translate(0, 40); }
  const B = "#8f7a48", D = "#5f4e2c", W = "#efe0b4", hop = f === 1;
  const up = f === 2 ? -22 : 0;
  // pata de trás
  if (hop) { g.beginPath(); g.moveTo(170, 250); g.lineTo(70, 300); g.lineTo(18, 352); g.lineTo(60, 360); g.lineTo(96, 318); g.lineTo(180, 290); g.closePath(); g.fillStyle = B; g.fill(); ink(g, 8); }
  else { egg(g, 150, 300, 80, 62, -0.3); g.fillStyle = B; g.fill(); ink(g, 8); egg(g, 120, 352, 60, 18); g.fillStyle = D; g.fill(); ink(g, 6); }
  // corpo
  g.save(); if (hop) { g.translate(256, 230); g.rotate(-0.35); g.translate(-256, -230); }
  egg(g, 250, 250 + up * 0.3, 165, 110); g.fillStyle = B; g.fill(); ink(g, 9);
  egg(g, 280, 300 + up * 0.3, 120, 50); g.fillStyle = W; g.fill();
  // verrugas
  for (let i = 0; i < 16; i++) { const a = rnd(i + 3) * 3.0 + 3.3, r = 60 + rnd(i + 7) * 80; egg(g, 240 + Math.cos(a) * r * 1.3, 240 + Math.sin(a) * r * 0.8, 9 + rnd(i) * 7, 7 + rnd(i) * 5); g.fillStyle = D; g.fill(); }
  // cabeça
  const hx = 372, hy = 196 + up;
  egg(g, hx, hy, 105, 78, f === 2 ? -0.35 : 0); g.fillStyle = B; g.fill(); ink(g, 9);
  // glândula atrás do olho (o "cangote")
  egg(g, hx - 64, hy - 36, 44, 24, -0.25); g.fillStyle = "#a88c50"; g.fill(); ink(g, 6);
  // papo
  if (f === 6) { egg(g, hx + 20, hy + 86, 76, 62); g.fillStyle = "#f7ecc8"; g.fill(); ink(g, 7); }
  // olho (pupila horizontal dourada)
  const ex = hx + 12, ey = hy - 48;
  egg(g, ex, ey, 42, 36); g.fillStyle = B; g.fill(); ink(g, 7);
  if (f === 4) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ex - 18, ey - 16 * s); g.lineTo(ex + 18, ey + 16 * s); ink(g, 8); } }
  else if (f === 5) { g.save(); g.translate(ex, ey + 2); g.scale(0.62, 0.62); heart(g, "#ff4a7a"); g.restore(); }
  else if (f === 7) { egg(g, ex, ey + 4, 30, 24); g.fillStyle = "#e8b83a"; g.fill(); ink(g, 5); g.fillStyle = B; g.fillRect(ex - 34, ey - 30, 68, 30); g.beginPath(); g.moveTo(ex - 32, ey); g.lineTo(ex + 32, ey); ink(g, 7); }
  else { egg(g, ex, ey, 30, 26); g.fillStyle = "#e8b83a"; g.fill(); ink(g, 5);
    egg(g, ex + (f === 2 ? 4 : 8), ey + (f === 2 ? -12 : 0), 15, 6); g.fillStyle = "#120c10"; g.fill();
    egg(g, ex - 10, ey - 10, 6, 5); g.fillStyle = "#fff"; g.fill(); }
  // boca
  g.beginPath(); g.moveTo(hx + 96, hy + 24); g.quadraticCurveTo(hx + 30, hy + 52, hx - 50, hy + 22); ink(g, 7);
  if (f === 3) { g.beginPath(); g.moveTo(hx + 90, hy + 26); g.quadraticCurveTo(hx + 170, hy - 10, hx + 120, hy + 40); g.lineTo(hx + 132, hy + 20); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = "#ff6a8a"; g.stroke(); egg(g, hx + 128, hy + 6, 18, 18); g.fillStyle = "#ff6a8a"; g.fill(); ink(g, 5); }
  // pata da frente
  g.beginPath(); g.moveTo(hx - 20, hy + 60); g.lineTo(hx - 10, 340); g.lineTo(hx + 40, 352); ink(g, 26); g.strokeStyle = B; g.lineWidth = 14; g.stroke();
  g.restore();
});
/** besouro da cana (cinzento), visto de frente: 0 mastigando, 1 olhando pra baixo, 2 de óculos escuros, tranquilo */
const beetleTex = (f: number) => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(128 + s * 40, 130 + k * 30); g.lineTo(128 + s * 88, 118 + k * 40); g.lineTo(128 + s * 100, 150 + k * 40); ink(g, 9); }
  egg(g, 128, 160, 62, 76); g.fillStyle = "#8e8a84"; g.fill(); ink(g, 8);
  g.beginPath(); g.moveTo(128, 104); g.lineTo(128, 234); ink(g, 5);
  for (let i = 0; i < 14; i++) { egg(g, 90 + rnd(i) * 76, 120 + rnd(i + 4) * 100, 4, 4); g.fillStyle = "#6e6a64"; g.fill(); }
  egg(g, 128, 92, 48, 30); g.fillStyle = "#6e5a44"; g.fill(); ink(g, 7);
  egg(g, 128, 62, 32, 24); g.fillStyle = "#5a4836"; g.fill(); ink(g, 7);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 14, 44); g.lineTo(128 + s * 36, 18); ink(g, 5); }
  if (f === 2) { g.fillStyle = "#15101c"; for (const s of [-1, 1]) { egg(g, 128 + s * 17, 58, 16, 11); g.fill(); } g.fillRect(112, 54, 32, 5);
    g.beginPath(); g.arc(128, 70, 10, 0.2, Math.PI - 0.2); ink(g, 4); }
  else for (const s of [-1, 1]) { egg(g, 128 + s * 17, 56, 11, 12); g.fillStyle = "#fff"; g.fill(); ink(g, 4); egg(g, 128 + s * 17, f === 1 ? 62 : 56, 5, 6); g.fillStyle = "#120c10"; g.fill(); }
  if (f === 0) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 8, 82); g.lineTo(128 + s * 16, 92); ink(g, 5); }
});
/** cachorro caramelo de lado (cabeça para +x): 0 cheirando, 1 nocauteado deitado com a língua de fora */
const dogTex = (f: number) => canvasTex(512, 384, (g) => {
  g.clearRect(0, 0, 512, 384);
  const C = "#d39a52", L = "#f0d2a0";
  if (f === 0) {
    for (const x of [140, 190, 320, 360]) { g.beginPath(); g.moveTo(x, 230); g.lineTo(x, 360); ink(g, 30); g.strokeStyle = C; g.lineWidth = 18; g.stroke(); }
    egg(g, 240, 220, 140, 66); g.fillStyle = C; g.fill(); ink(g, 8);
    g.beginPath(); g.moveTo(110, 200); g.quadraticCurveTo(60, 150, 80, 110); ink(g, 18); g.strokeStyle = C; g.lineWidth = 8; g.stroke();
    egg(g, 400, 260, 62, 52, 0.5); g.fillStyle = C; g.fill(); ink(g, 8);
    egg(g, 452, 310, 34, 24, 0.6); g.fillStyle = L; g.fill(); ink(g, 6); egg(g, 476, 326, 12, 9); g.fillStyle = INK; g.fill();
    egg(g, 380, 228, 26, 40, -0.4); g.fillStyle = "#a8703a"; g.fill(); ink(g, 6);
    egg(g, 418, 248, 7, 9); g.fillStyle = INK; g.fill();
  } else {
    egg(g, 240, 320, 170, 50); g.fillStyle = C; g.fill(); ink(g, 8);
    for (const x of [100, 150]) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x - 50, 360); ink(g, 26); g.strokeStyle = C; g.lineWidth = 14; g.stroke(); }
    egg(g, 410, 322, 70, 44); g.fillStyle = C; g.fill(); ink(g, 8);
    egg(g, 470, 336, 30, 18); g.fillStyle = L; g.fill(); ink(g, 6);
    g.beginPath(); g.moveTo(462, 350); g.quadraticCurveTo(470, 384, 450, 380); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = "#ff6a8a"; g.stroke();
    egg(g, 380, 296, 30, 18, 0.3); g.fillStyle = "#a8703a"; g.fill(); ink(g, 6);
    g.beginPath(); for (let a = 0; a < 14; a += 0.3) g.lineTo(420 + Math.cos(a) * a * 1.2, 306 + Math.sin(a) * a * 1.2); ink(g, 4);
  }
});
const bowlTex = canvasTex(256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  for (let i = 0; i < 18; i++) { egg(g, 60 + rnd(i) * 136, 40 + rnd(i + 3) * 18, 10, 8); g.fillStyle = "#8a5a2a"; g.fill(); ink(g, 3); }
  g.beginPath(); g.moveTo(24, 50); g.lineTo(232, 50); g.lineTo(206, 120); g.lineTo(50, 120); g.closePath(); g.fillStyle = "#d8433a"; g.fill(); ink(g, 7);
});
/** grilo (0) e barata (1), de lado */
const bugTex = (f: number) => canvasTex(256, 128, (g) => {
  g.clearRect(0, 0, 256, 128); const C = f ? "#7a4a2a" : "#7a8a3a";
  for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(90 + k * 34, 80); g.lineTo(70 + k * 40, 120); ink(g, 6); }
  if (!f) { g.beginPath(); g.moveTo(80, 70); g.lineTo(30, 20); g.lineTo(20, 110); ink(g, 8); }
  egg(g, 128, 74, 70, 28); g.fillStyle = C; g.fill(); ink(g, 6);
  egg(g, 196, 70, 24, 22); g.fillStyle = C; g.fill(); ink(g, 6);
  egg(g, 204, 62, 6, 6); g.fillStyle = INK; g.fill();
  g.beginPath(); g.moveTo(214, 54); g.quadraticCurveTo(250, 10, 256, 40); ink(g, 4);
});
const heartsTex = canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (const [x, y, s] of [[90, 170, 0.9], [170, 110, 1.1], [100, 60, 0.6]] as number[][]) { g.save(); g.translate(x, y); g.scale(s, s); heart(g, "#ff5a8a"); g.restore(); }
});
const caneLeafTex = canvasTex(128, 1024, (g) => {
  g.clearRect(0, 0, 128, 1024);
  g.beginPath(); g.moveTo(64, 0); g.bezierCurveTo(124, 200, 110, 800, 70, 1024); g.lineTo(58, 1024); g.bezierCurveTo(18, 800, 4, 200, 64, 0); g.closePath();
  const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "#4f8a2a"); gr.addColorStop(0.5, "#7cb848"); gr.addColorStop(1, "#4f8a2a"); g.fillStyle = gr; g.fill(); ink(g, 6);
  g.beginPath(); g.moveTo(64, 30); g.lineTo(64, 1024); g.strokeStyle = "#d6eaa8"; g.lineWidth = 6; g.stroke();
});

// ---------------- touceira de cana (instância): colmos com nós + folhas compridas arqueadas
const caneGeos = (() => {
  const st: THREE.BufferGeometry[] = [], nodes: THREE.BufferGeometry[] = [], lv: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 5; k++) {
    const h = 0.82 + rnd(k + 2) * 0.18, x = (rnd(k + 9) - 0.5) * 0.22, z = (rnd(k + 11) - 0.5) * 0.22, lean = (rnd(k + 5) - 0.5) * 0.08;
    const c = new THREE.CylinderGeometry(0.022, 0.028, h, 6); c.translate(0, h / 2, 0); c.rotateZ(lean); c.translate(x, 0, z); st.push(c.toNonIndexed());
    for (let n = 1; n < 7; n++) { const r = new THREE.CylinderGeometry(0.032, 0.032, 0.012, 6); r.translate(0, (h * n) / 7, 0); r.rotateZ(lean); r.translate(x, 0, z); nodes.push(r.toNonIndexed()); }
    for (let j = 0; j < 4; j++) { // folha: tira que sai do topo e arqueia para fora
      const a = j * 1.6 + k, L = 0.5 + rnd(k * 5 + j) * 0.25, geo = new THREE.PlaneGeometry(0.06, L, 1, 8), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const u = pos.getX(i), s = pos.getY(i) / L + 0.5; const out = s * L * 0.8, y = h * 0.78 + Math.sin(s * 2.2) * L * 0.45 - s * s * L * 0.35;
        pos.setXYZ(i, x + Math.cos(a) * out - Math.sin(a) * u, y, z + Math.sin(a) * out + Math.cos(a) * u); }
      geo.computeVertexNormals(); lv.push(geo.toNonIndexed()); }
  }
  return { stalk: mergeGeometries(st), nodes: mergeGeometries(nodes), leaves: mergeGeometries(lv) };
})();

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number]; night?: number };
export const LIGHTS: Record<"day" | "golden" | "dusk" | "porch", LightState> = {
  day: { top: "#3f8ee0", hor: "#cfe6f6", fog: "#c4dcef", fogN: 60, fogF: 480, sun: "#fff2d8", sunI: 2.1, sunDir: [0.45, 0.85, 0.55], hemiS: "#d6e8ff", hemiG: "#a08a64", hemiI: 0.95, fillI: 0.4, cloud: "#ffffff", tint: [1, 1, 1] },
  golden: { top: "#4a78c0", hor: "#ffd49a", fog: "#f0c898", fogN: 50, fogF: 420, sun: "#ffc070", sunI: 2.2, sunDir: [0.85, 0.35, 0.55], hemiS: "#ffd9b0", hemiG: "#8a6a44", hemiI: 0.85, fillI: 0.3, cloud: "#ffe0c0", tint: [1, 0.93, 0.82] },
  dusk: { top: "#2a2a5a", hor: "#e0785a", fog: "#7a5a70", fogN: 25, fogF: 200, sun: "#ff9a6a", sunI: 1.3, sunDir: [0.9, 0.25, -0.3], hemiS: "#9a88c0", hemiG: "#4a3830", hemiI: 0.8, fillI: 0.2, cloud: "#c0788a", tint: [0.85, 0.74, 0.8] },
  // noite na varanda: céu de lua, mas o lampião esquenta os rostos (tinta clara para o boneco não sumir no escuro)
  porch: { top: "#03060f", hor: "#16244a", fog: "#0c1424", fogN: 12, fogF: 90, sun: "#7a90d0", sunI: 0.32, sunDir: [0.7, 0.6, 0.3], hemiS: "#3a4a78", hemiG: "#1a140e", hemiI: 0.32, fillI: 0.05, cloud: "#141a28", tint: [0.82, 0.76, 0.74], night: 1 },
};

export type Bill = { x: number; y: number; z: number; f: number; s?: number; flip?: boolean; rot?: number };
export type WorldState = {
  t: number; crates: number; toads: Bill[]; beetles: Bill[]; dogs: Bill[]; bowls: Bill[]; bugs: Bill[]; hearts: Bill[];
};
export const N_TOADS = 90, N_HEARTS = 10;

export class SaposWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  lamp = new THREE.PointLight("#ffb860", 0, 9, 1.6); lampBulb: THREE.Mesh;
  fog = new THREE.Fog("#bcd6f0", 70, 520);
  moon: THREE.Mesh; stars: THREE.Points; cloudMat?: THREE.MeshToonMaterial;
  toadTex = [0, 1, 2, 3, 4, 5, 6, 7].map(toadTex); beetleTex = [0, 1, 2].map(beetleTex); dogTex = [0, 1].map(dogTex); bugTex = [0, 1].map(bugTex);
  toads: THREE.Mesh[] = []; beetles: THREE.Mesh[] = []; dogs: THREE.Mesh[] = []; bowls: THREE.Mesh[] = []; bugs: THREE.Mesh[] = []; hearts: THREE.Mesh[] = [];
  crateList: THREE.Object3D[] = [];
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- chão, estrada, terra do canavial
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), grassM); gr.receiveShadow = true; R.add(gr);
    const dirtT = (base: string, cols: string[], rep: [number, number]) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(rnd(i + 3) * 512, rnd(i + 5) * 512, 1 + rnd(i) * 4, 0, 7); g.fill(); } }, rep);
    const flat = (w: number, d: number, m: THREE.Material, x: number, z: number, off: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(x, 0.01 * off, z); m.polygonOffset = true; m.polygonOffsetFactor = -off; m.polygonOffsetUnits = -2 * off; p.receiveShadow = true; R.add(p); return p; };
    flat(90, 1.8, texToon(dirtT("#b08a5e", ["#9a7448", "#c49e70", "#8a6440", "#d0ac80"], [20, 1])), 0, ROAD_Z, 2);
    const cDirt = texToon(dirtT("#8a6a44", ["#a8884e", "#6a4a2e", "#c0a060", "#7a5a34"], [4, 5]));
    flat(9.4, 11.4, cDirt, 4.9, -5.85, 1); flat(9.4, 11.4, cDirt, -4.9, -5.85, 1);

    // ---- canavial (touceiras em instância)
    const pos: THREE.Matrix4[] = [];
    ROWS.forEach((x, i) => { for (let z = ROW_Z0, j = 0; z <= ROW_Z1 + 0.01; z += ROW_DZ, j++) { const h = 2.7 + rnd(i * 7 + j) * 0.6;
      pos.push(new THREE.Matrix4().compose(V(x + (rnd(i + j * 3) - 0.5) * 0.12, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rnd(j * 5 + i) * 6), V(1.25, h, 1.25))); } });
    const inst = (geo: THREE.BufferGeometry, m: THREE.Material, shadow = true) => { const im = new THREE.InstancedMesh(geo, m, pos.length); pos.forEach((p, i) => im.setMatrixAt(i, p)); im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; R.add(im); return im; };
    inst(caneGeos.stalk, toon("#a8b84e")); inst(caneGeos.nodes, toon("#7a6a3a"), false);
    inst(caneGeos.leaves, new THREE.MeshToonMaterial({ color: "#ffffff", map: caneLeafTex, side: THREE.DoubleSide, alphaTest: 0.5 }));

    // ---- açude da fazenda de Gordonvale (pedras em volta, taboa)
    { const w = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: "#4a8ab0" })); w.position.set(POND.x, 0.035, POND.z); w.receiveShadow = true; R.add(w);
      const rim = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.25, 40).rotateX(-Math.PI / 2), toon("#7a6a52")); rim.position.set(POND.x, 0.03, POND.z); R.add(rim);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + rnd(i) * 0.06), toon(["#8a8478", "#a09888", "#6e6a60"][i % 3])); s.position.set(POND.x + Math.cos(a) * 1.15, 0.05, POND.z + Math.sin(a) * 1.15); s.castShadow = true; R.add(s); }
      for (let i = 0; i < 9; i++) { const a = 3.4 + i * 0.16, h = 0.7 + rnd(i + 3) * 0.3, r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, h, 5), toon("#5f8a2e")); r.position.set(POND.x + Math.cos(a) * 1.05, h / 2, POND.z + Math.sin(a) * 1.05); R.add(r);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 6), toon("#6a4a2a")); top.position.set(r.position.x, h - 0.05, r.position.z); R.add(top); } }

    // ---- caixotes de sapo do bisavô (pirâmide de 10: 4 + 3 + 2 + 1), aparecem um a um
    { let n = 0; for (const [row, cnt] of [[0, 4], [1, 3], [2, 2], [3, 1]] as number[][]) for (let k = 0; k < cnt; k++) { const c = crate(0.5, n % 2 ? "#b8834a" : "#a8743c");
      c.position.set(CRATES.x, row * 0.5, CRATES.z + (k - (cnt - 1) / 2) * 0.54); c.rotation.y = (rnd(n) - 0.5) * 0.12; c.visible = false; R.add(c); this.crateList.push(c); n++; } }

    // ---- cerca, casas, adereços
    R.add(picketFence(FENCE_X, -12, FENCE_X, -0.6, 0.95, "#e8e0cc"), picketFence(-16, 11.5, 16, 11.5, 0.8, "#efe8d6"));
    { const h = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); h.position.copy(ZHOUSE); h.rotation.y = Math.PI / 2; R.add(h);
      const h2 = cottage({ w: 4.2, d: 3.0, h: 2.4, wall: "#d8c8a0", roof: "#6a4a3a", shutter: "#5a7a4a", porch: true, chimney: true }); h2.position.copy(THOUSE); h2.rotation.y = -Math.PI / 2; R.add(h2);
      R.add(hayBale().translateX(-11).translateZ(-1.2), barrel().translateX(11.2).translateZ(-0.9), bucket().translateX(10.6).translateZ(-0.6)); }
    // lampião na varanda do Zé
    this.lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.1), toneMapped: false }));
    this.lampBulb.position.set(ZHOUSE.x + 2.95, 2.05, ZHOUSE.z - 1.6); this.lampBulb.layers.set(NOINK); R.add(this.lampBulb);
    this.lamp.position.set(ZHOUSE.x + 4.6, 2.1, ZHOUSE.z); R.add(this.lamp);
    for (const [x, z, s, c] of [[-17, -6, 1.5, "#3f8a3c"], [-16.5, 7, 1.4, "#4a9a45"], [17, -7, 1.4, "#3f8a3c"], [18, 5, 1.5, "#4a9a45"], [-6, -18, 1.6, "#3f8a3c"], [6, -19, 1.5, "#4a9a45"], [0, -22, 1.7, "#3f8a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-11.2, -3.5, 1.0], [11, -4, 1.1], [-12, -9, 1.0], [11.8, -10, 0.9]] as number[][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => Math.abs(z - ROAD_Z) > 1.2 && !(x > -16 && x < 16 && z > -12.5 && z < 4.3);
    R.add(meadow(900, -26, 26, -26, 14, free, 41, ["#5aa042", "#6cb050", "#4e9238"]));
    R.add(groundDetail(-16, 16, 0.9, 3.9, (x, z) => Math.abs(x - FENCE_X) > 0.3 && Math.hypot(x - POND.x, z - POND.z) > 2.8 && !(x < -8.0 && x > -12.2) && !(x > 10.2 && x < 12.4) && !(x > 7.6 && x < 10.0), 17, 0.5));
    R.add(landscape({ inner: 44, seed: 21 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false, toneMapped: false, transparent: true }));
    this.moon.position.set(300, 160, 260); this.moon.lookAt(0, 0, 0); this.moon.layers.set(NOINK); R.add(this.moon);
    { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i + 1) * Math.PI * 2, e = 0.12 + rnd(i + 2) * 1.3; p[i * 3] = Math.cos(a) * Math.cos(e) * 600; p[i * 3 + 1] = Math.sin(e) * 600; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 600; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6e0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }

    // ---- palco macro: pé de cana gigante (o sapo embaixo, o besouro lá em cima)
    { const g = new THREE.Group(); g.position.copy(MAC); R.add(g);
      const stalkM = toon("#b4c25a"), nodeM = toon("#7a6a3a");
      const main = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, CANE_H, 16), stalkM); main.position.set(0, CANE_H / 2, -0.4); main.castShadow = true; main.receiveShadow = true; g.add(main);
      for (let n = 1; n < 9; n++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 8, 20).rotateX(Math.PI / 2), nodeM); r.position.set(0, (CANE_H * n) / 9, -0.4); g.add(r); }
      const lm = new THREE.MeshToonMaterial({ color: "#ffffff", map: caneLeafTex, side: THREE.DoubleSide, alphaTest: 0.5 });
      for (let k = 0; k < 6; k++) { const a = [0.2, -0.6, -1.4, -2.2, -3.0, 2.8][k], L = 3.2, geo = new THREE.PlaneGeometry(0.5, L, 1, 12), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = p.getY(i) / L + 0.5, out = s * L * 0.8, y = CANE_H - 1.2 + k * 0.12 + Math.sin(s * 2.0) * 1.2 - s * s * 1.1;
          p.setXYZ(i, Math.cos(a) * out - Math.sin(a) * u, y, -0.4 + Math.sin(a) * out + Math.cos(a) * u); }
        geo.computeVertexNormals(); const l = new THREE.Mesh(geo, lm); l.castShadow = true; g.add(l); }
      // colmos de fundo e chão de palha
      for (let k = 0; k < 14; k++) { const a = Math.PI * (1.02 + 0.96 * k / 13), r = 3.4 + rnd(k) * 1.4, h = 5 + rnd(k + 2) * 2.5, b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, h, 10), stalkM); b.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r - 1.2); g.add(b);
        for (let n = 1; n < 6; n++) { const ri = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 14).rotateX(Math.PI / 2), nodeM); ri.position.set(b.position.x, (h * n) / 6, b.position.z); g.add(ri); } }
      const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2), texToon(dirtT("#8a6a44", ["#c0a060", "#6a4a2e", "#d8bc78"], [3, 3]))); ground.receiveShadow = true; g.add(ground);
      for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 0.06), toon(["#d8bc78", "#c0a060", "#a8884e"][i % 3])); const a = rnd(i + 2) * 6.28, r = 0.6 + rnd(i + 5) * 4; s.position.set(Math.cos(a) * r, 0.01 + i * 0.0005, Math.sin(a) * r); s.rotation.y = rnd(i) * 6.28; g.add(s); } }

    // ---- cartões animados
    const card = (w: number, h: number, ty: number, n: number, out: THREE.Mesh[], map?: THREE.Texture) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, ty, 0), new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, map })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; R.add(m); out.push(m); } };
    card(0.4, 0.3, 0.135, N_TOADS, this.toads); card(0.3, 0.3, 0, 2, this.beetles); card(0.8, 0.6, 0.29, 1, this.dogs); card(0.36, 0.18, 0.08, 1, this.bowls, bowlTex);
    card(0.2, 0.1, 0.04, 3, this.bugs); card(0.4, 0.4, 0.2, N_HEARTS, this.hearts, heartsTex);
  }
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, s: WorldState) {
    this.sky.position.copy(cam.position);
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top); (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor);
    this.fog.color.set(L.fog); this.fog.near = L.fogN; this.fog.far = L.fogF;
    const d = V(...L.sunDir).normalize(), night = L.night ?? 0;
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI; this.sun.position.copy(look).addScaledVector(d, 60); this.sun.target.position.copy(look);
    this.fill.intensity = L.fillI; this.fill.position.copy(look).addScaledVector(V(-d.x, 0.35, -d.z), 40); this.fill.target.position.copy(look);
    this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI;
    this.lamp.intensity = night * 6; this.lampBulb.visible = night > 0.5;
    if (this.cloudMat) this.cloudMat.color.set(L.cloud);
    (this.moon.material as THREE.MeshBasicMaterial).opacity = night; this.moon.visible = night > 0.01;
    (this.stars.material as THREE.PointsMaterial).opacity = night; this.stars.visible = night > 0.01;
    this.crateList.forEach((c, i) => { c.visible = i < s.crates; });
    const tint = L.tint;
    const put = (m: THREE.Mesh, b: Bill | null | undefined, tex?: THREE.Texture) => {
      m.visible = !!b; if (!b) return; const mt = m.material as THREE.MeshBasicMaterial; if (tex && mt.map !== tex) { mt.map = tex; mt.needsUpdate = true; }
      mt.color.setRGB(...tint.map((v) => Math.min(1, v * 1.15)) as [number, number, number]);
      m.position.set(b.x, b.y, b.z); m.rotation.set(0, Math.atan2(cam.position.x - b.x, cam.position.z - b.z), 0); m.rotateZ(b.rot ?? 0);
      m.scale.set((b.flip ? -1 : 1) * (b.s ?? 1), b.s ?? 1, 1);
    };
    this.toads.forEach((m, i) => put(m, s.toads[i], this.toadTex[s.toads[i]?.f ?? 0]));
    this.beetles.forEach((m, i) => put(m, s.beetles[i], this.beetleTex[s.beetles[i]?.f ?? 0]));
    this.dogs.forEach((m, i) => put(m, s.dogs[i], this.dogTex[s.dogs[i]?.f ?? 0]));
    this.bowls.forEach((m, i) => put(m, s.bowls[i]));
    this.bugs.forEach((m, i) => put(m, s.bugs[i], this.bugTex[s.bugs[i]?.f ?? 0]));
    this.hearts.forEach((m, i) => put(m, s.hearts[i]));
    const scm = this.sun.shadow.camera, Rr = 16; scm.left = -Rr; scm.right = Rr; scm.top = Rr; scm.bottom = -Rr; scm.near = 5; scm.far = 150; scm.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
