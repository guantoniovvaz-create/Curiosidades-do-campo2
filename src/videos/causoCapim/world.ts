// "Capim no meio do milho" — piloto no estilo dos reels de referência (12/12/2026). Mundo do episódio.
// Roça do Seu Zé (x < 0): milho em linhas no sentido z, desmódio rasteiro entre as linhas e faixa de capim em volta.
// Cerca de estacas em x = 0. Roça do Tonho (x > 0): milho com terra nua entre as linhas (estraga com a lagarta).
// Carreador de grama na frente (z 0,8..4), estrada em z = 5, casas dos dois. Longe dali (x = 60) o palco macro:
// o cartucho do milho gigante, onde a lagarta come lá dentro.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, picketFence, barrel, bucket, hayBale } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, cornPlant } from "../formigas/detail";
import { fillLight } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** marcas do mundo */
export const FENCE_X = 0, ROAD_Z = 5.2;
export const ZE_ROWS = [-1.3, -2.2, -3.1, -4.0, -4.9, -5.8, -6.7, -7.6, -8.5];
export const TO_ROWS = [1.3, 2.2, 3.1, 4.0, 4.9, 5.8, 6.7, 7.6, 8.5];
export const ROW_Z0 = -11, ROW_Z1 = -0.7, ROW_DZ = 0.75;
export const ZHOUSE = V(-13.5, 0, 1.8), THOUSE = V(13.6, 0, 1.6);
export const MAC = V(60, 0, 0);          // palco macro: cartucho gigante
export const BORDER_Z = -0.15;           // faixa de capim na frente da roça do Zé

// ---------------- desenhos 2D (cartões)
const INK = "#241726";
const ink = (g: CanvasRenderingContext2D, w = 7) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); };
const heart = (g: CanvasRenderingContext2D, col: string) => {
  g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -60, 0, -28); g.bezierCurveTo(30, -60, 60, -10, 0, 30); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 7);
};
/** lagarta-do-cartucho (cabeça para +x): 0/1 mastigando, 2 rindo (debochada), 3 assustada */
const larvaTex = (f: number) => canvasTex(512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  const C = "#8a7a5a", D = "#5e5038", bob = f === 1 ? -6 : 0;
  for (let i = 0; i < 7; i++) { const x = 70 + i * 48, y = 150 + Math.sin(i * 1.2 + f) * 6 + (i === 6 ? bob : 0);
    egg(g, x, y, 34, 40); g.fillStyle = i % 2 ? C : "#958562"; g.fill(); ink(g, 7);
    g.beginPath(); g.arc(x - 8, y - 22, 4, 0, 7); g.arc(x + 10, y - 22, 4, 0, 7); g.fillStyle = D; g.fill();
    if (i < 6) for (const s of [-12, 12]) { g.beginPath(); g.moveTo(x + s, y + 36); g.lineTo(x + s, y + 52); ink(g, 8); } }
  // cabeça com o "Y" invertido claro da lagarta-do-cartucho
  const hx = 410, hy = 128 + bob;
  egg(g, hx, hy, 58, 54); g.fillStyle = "#4a3a2a"; g.fill(); ink(g, 8);
  g.beginPath(); g.moveTo(hx - 6, hy - 46); g.lineTo(hx - 6, hy - 6); g.lineTo(hx - 30, hy + 22); g.moveTo(hx - 6, hy - 6); g.lineTo(hx + 18, hy + 22); g.strokeStyle = "#f2e6c0"; g.lineWidth = 7; g.stroke();
  for (const s of [-1, 1]) { egg(g, hx + 14 + s * 20, hy - 16, f === 3 ? 15 : 12, f === 3 ? 17 : 13); g.fillStyle = "#fff"; g.fill(); ink(g, 4);
    egg(g, hx + 18 + s * 20, hy - 14, f === 3 ? 5 : 6, f === 3 ? 5 : 7); g.fillStyle = "#120c10"; g.fill(); }
  if (f === 2) { g.beginPath(); g.arc(hx + 18, hy + 14, 22, 0.15, Math.PI - 0.15); g.fillStyle = "#5a1a1a"; g.fill(); ink(g, 5); g.fillStyle = "#fff"; g.fillRect(hx + 2, hy + 16, 32, 7); }
  else if (f === 3) { egg(g, hx + 20, hy + 22, 12, 15); g.fillStyle = "#5a1a1a"; g.fill(); ink(g, 5); }
  else { egg(g, hx + 24, hy + 22, f ? 16 : 10, f ? 12 : 6); g.fillStyle = "#5a1a1a"; g.fill(); ink(g, 5);
    g.beginPath(); g.moveTo(hx + 44, hy + 10); g.lineTo(hx + 62, hy + (f ? 4 : 18)); ink(g, 6); }
});
/** mariposa (vista de frente, cabeça em cima): 0 asa alta, 1 asa baixa, 2 com cara de nojo, 3 apaixonada */
const mothTex = (f: number) => canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); const cx = 256, up = f !== 1;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(cx + s * 20, 230); g.bezierCurveTo(cx + s * 120, up ? 80 : 200, cx + s * 230, up ? 110 : 240, cx + s * 220, up ? 220 : 300);
    g.bezierCurveTo(cx + s * 200, 300, cx + s * 120, 300, cx + s * 20, 270); g.closePath(); g.fillStyle = "#a88a62"; g.fill(); ink(g, 8);
    egg(g, cx + s * 130, up ? 190 : 250, 26, 18); g.fillStyle = "#6e5638"; g.fill();
    g.beginPath(); g.moveTo(cx + s * 20, 280); g.bezierCurveTo(cx + s * 110, 300, cx + s * 150, 360, cx + s * 120, 400); g.bezierCurveTo(cx + s * 80, 400, cx + s * 40, 340, cx + s * 18, 300); g.closePath(); g.fillStyle = "#c2a67a"; g.fill(); ink(g, 7);
  }
  egg(g, cx, 290, 28, 90); g.fillStyle = "#7a6044"; g.fill(); ink(g, 8);
  egg(g, cx, 190, 44, 40); g.fillStyle = "#8a6e4e"; g.fill(); ink(g, 8);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 14, 156); g.quadraticCurveTo(cx + s * 50, 90, cx + s * 80, 92); ink(g, 6); }
  for (const s of [-1, 1]) {
    if (f === 3) { g.save(); g.translate(cx + s * 18, 186); g.scale(0.32, 0.32); heart(g, "#ff4a7a"); g.restore(); }
    else if (f === 2) { g.beginPath(); g.moveTo(cx + s * 28, 178); g.lineTo(cx + s * 8, 186); g.lineTo(cx + s * 28, 194); ink(g, 6); }
    else { egg(g, cx + s * 18, 184, 11, 13); g.fillStyle = "#fff"; g.fill(); ink(g, 4); egg(g, cx + s * 18, 186, 5, 6); g.fillStyle = "#120c10"; g.fill(); }
  }
  if (f === 2) { g.beginPath(); g.moveTo(cx - 14, 212); g.quadraticCurveTo(cx, 202, cx + 14, 212); ink(g, 5); }
});
/** cheiro: 0 ondas roxas de "fedor" (desmódio), 1 coraçõezinhos rosa (capim) */
const smellTex = (f: number) => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  if (f === 0) for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const y = 230 - i * 10, x = 70 + k * 58 + Math.sin(i * 0.7 + k) * 16; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.lineWidth = 22; g.strokeStyle = INK; g.lineCap = "round"; g.stroke(); g.lineWidth = 12; g.strokeStyle = "#a35ad8"; g.stroke(); }
  else for (const [x, y, s] of [[90, 170, 0.9], [170, 110, 1.1], [100, 60, 0.6]] as number[][]) { g.save(); g.translate(x, y); g.scale(s, s); heart(g, "#ff5a8a"); g.restore(); }
});
/** vespinha parasitoide: 0/1 voando, 2 segurando a lagarta */
const waspTex = (f: number) => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); const up = f !== 1;
  for (const s of [-1, 1]) { egg(g, 128 + s * 46, up ? 80 : 112, 44, 20, s * (up ? -0.6 : -0.1)); g.fillStyle = "rgba(220,240,255,.85)"; g.fill(); ink(g, 5); }
  egg(g, 128, 150, 20, 46); g.fillStyle = "#1c1a22"; g.fill(); ink(g, 6);
  for (let k = 0; k < 3; k++) { g.fillStyle = "#f2b630"; g.fillRect(110, 140 + k * 18, 36, 7); }
  egg(g, 128, 92, 22, 20); g.fillStyle = "#1c1a22"; g.fill(); ink(g, 6);
  for (const s of [-1, 1]) { egg(g, 128 + s * 10, 88, 6, 7); g.fillStyle = "#e84a3a"; g.fill(); }
  if (f === 2) { egg(g, 128, 212, 38, 14); g.fillStyle = "#958562"; g.fill(); ink(g, 5); }
});
/** ovos da mariposa: um montinho com penugem */
const eggsTex = canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const a = rnd(i + 4) * 6.28, r = Math.sqrt(rnd(i + 9)) * 70; egg(g, 128 + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.6, 13, 13); g.fillStyle = "#e8dcc0"; g.fill(); ink(g, 3); }
  for (let i = 0; i < 18; i++) { g.beginPath(); const x = 60 + rnd(i + 30) * 140, y = 100 + rnd(i + 31) * 80; g.moveTo(x, y); g.lineTo(x + 8, y - 14); g.strokeStyle = "rgba(200,190,170,.7)"; g.lineWidth = 3; g.stroke(); }
});
/** gotinhas do veneno */
const dropTex = canvasTex(128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(80, 50, 104, 70, 104, 86); g.arc(64, 86, 40, 0, Math.PI); g.bezierCurveTo(24, 70, 48, 50, 64, 10); g.closePath(); g.fillStyle = "#9fe0ff"; g.fill(); ink(g, 6);
  egg(g, 50, 84, 8, 14, 0.3); g.fillStyle = "#e8f8ff"; g.fill();
});
/** folha gigante do cartucho: veios e, na estragada, buracos roídos */
const bigLeafTex = (bad: boolean) => canvasTex(256, 1024, (g) => {
  g.clearRect(0, 0, 256, 1024);
  g.beginPath(); g.moveTo(128, 0); g.bezierCurveTo(250, 200, 240, 800, 160, 1024); g.lineTo(96, 1024); g.bezierCurveTo(16, 800, 6, 200, 128, 0); g.closePath();
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#4f9a30"); gr.addColorStop(0.5, "#79c24a"); gr.addColorStop(1, "#4f9a30"); g.fillStyle = gr; g.fill(); ink(g, 8);
  g.beginPath(); g.moveTo(128, 20); g.lineTo(128, 1024); g.strokeStyle = "#cfe8a0"; g.lineWidth = 10; g.stroke();
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * (22 + k), 60 + k * 100); g.lineTo(128 + s * (22 + k), 120 + k * 100); g.strokeStyle = "rgba(40,90,20,.35)"; g.lineWidth = 4; g.stroke(); }
  if (bad) {
    const holes = Array.from({ length: 9 }, (_, i) => [128 + (rnd(i + 5) - 0.5) * 120, 140 + i * 95 + rnd(i) * 30]);
    for (const [x, y] of holes) { g.beginPath(); g.arc(x, y, 36, 0, 7); g.fillStyle = "rgba(170,130,60,.8)"; g.fill(); }
    g.globalCompositeOperation = "destination-out";
    holes.forEach(([x, y], i) => { g.beginPath(); for (let a = 0; a <= 12; a++) { const r = 18 + rnd(i * 13 + a) * 14; g.lineTo(x + Math.cos(a / 12 * 6.28) * r, y + Math.sin(a / 12 * 6.28) * r * 1.3); } g.closePath(); g.fill(); });
    g.globalCompositeOperation = "source-over";
  }
});

// ---------------- plantas em instância: capim (touceira alta) e desmódio (moita rasteira com florzinha roxa)
const tuftGeo = (() => {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 9; k++) { const h = 0.75 + rnd(k + 3) * 0.35, b = new THREE.ConeGeometry(0.025, h, 3); b.translate(0, h / 2, 0);
    b.rotateZ((rnd(k) - 0.5) * 0.7); b.rotateY(k * 0.7); b.translate((rnd(k + 9) - 0.5) * 0.12, 0, (rnd(k + 11) - 0.5) * 0.12); parts.push(b.toNonIndexed()); }
  return mergeGeometries(parts);
})();
const desmoGeo = (() => {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 7; k++) { const s = new THREE.SphereGeometry(0.07, 6, 4); s.scale(1.3, 0.45, 0.9); s.rotateY(k); s.translate(Math.cos(k * 0.9) * 0.1, 0.06 + rnd(k) * 0.08, Math.sin(k * 0.9) * 0.1); parts.push(s.toNonIndexed()); }
  return mergeGeometries(parts);
})();
const flowerGeo = new THREE.SphereGeometry(0.012, 5, 4);

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number] };
export const LIGHTS: Record<"day" | "golden" | "dusk" | "night", LightState> = {
  day: { top: "#3f8ee0", hor: "#cfe6f6", fog: "#c4dcef", fogN: 60, fogF: 480, sun: "#fff2d8", sunI: 2.1, sunDir: [0.45, 0.85, 0.55], hemiS: "#d6e8ff", hemiG: "#a08a64", hemiI: 0.95, fillI: 0.4, cloud: "#ffffff", tint: [1, 1, 1] },
  golden: { top: "#4a78c0", hor: "#ffd49a", fog: "#f0c898", fogN: 50, fogF: 420, sun: "#ffc070", sunI: 2.2, sunDir: [0.85, 0.35, 0.55], hemiS: "#ffd9b0", hemiG: "#8a6a44", hemiI: 0.85, fillI: 0.3, cloud: "#ffe0c0", tint: [1, 0.93, 0.82] },
  dusk: { top: "#2a2a5a", hor: "#e0785a", fog: "#7a5a70", fogN: 25, fogF: 200, sun: "#ff9a6a", sunI: 1.3, sunDir: [0.9, 0.25, -0.3], hemiS: "#9a88c0", hemiG: "#4a3830", hemiI: 0.8, fillI: 0.2, cloud: "#c0788a", tint: [0.85, 0.74, 0.8] },
  night: { top: "#03060f", hor: "#18264a", fog: "#101c30", fogN: 14, fogF: 110, sun: "#8aa4e0", sunI: 0.85, sunDir: [-0.4, 0.7, 0.6], hemiS: "#5a6a98", hemiG: "#1e1c1a", hemiI: 0.8, fillI: 0.08, cloud: "#1a2030", tint: [0.5, 0.56, 0.78] },
};

export type Bill = { x: number; y: number; z: number; f: number; s?: number; flip?: boolean; rot?: number };
export type WorldState = {
  night: number; t: number; grow: number; capim: number; desmo: number; damage: number; macroBad: number;
  larvae: Bill[]; moths: Bill[]; smells: Bill[]; wasps: Bill[]; drops: Bill[]; eggs: Bill[];
};
export const N_DROPS = 40, N_SMELLS = 16;

export class CapimWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520);
  moon: THREE.Mesh; stars: THREE.Points; cloudMat?: THREE.MeshToonMaterial;
  larvaTex = [0, 1, 2, 3].map(larvaTex); mothTex = [0, 1, 2, 3].map(mothTex); smellTex = [0, 1].map(smellTex); waspTex = [0, 1, 2].map(waspTex);
  larvae: THREE.Mesh[] = []; moths: THREE.Mesh[] = []; smells: THREE.Mesh[] = []; wasps: THREE.Mesh[] = []; drops: THREE.Mesh[] = []; eggs: THREE.Mesh[] = [];
  zeCorn: THREE.Group[] = []; toCorn: THREE.Group[] = [];
  capim: THREE.InstancedMesh; capimPos: THREE.Vector4[] = []; desmo: THREE.InstancedMesh; desmoPos: THREE.Vector4[] = []; flowers: THREE.InstancedMesh;
  macroGood: THREE.Group; macroBad: THREE.Group;
  private lastDamage = -1;
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- chão, estrada, terra das roças
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), grassM); gr.receiveShadow = true; R.add(gr);
    const dirtT = (base: string, cols: string[], rep: [number, number]) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(rnd(i + 3) * 512, rnd(i + 5) * 512, 1 + rnd(i) * 4, 0, 7); g.fill(); } }, rep);
    const flat = (w: number, d: number, m: THREE.Material, x: number, z: number, off: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(x, 0.01 * off, z); m.polygonOffset = true; m.polygonOffsetFactor = -off; m.polygonOffsetUnits = -2 * off; p.receiveShadow = true; R.add(p); return p; };
    flat(90, 1.8, texToon(dirtT("#b08a5e", ["#9a7448", "#c49e70", "#8a6440", "#d0ac80"], [20, 1])), 0, ROAD_Z, 2);
    flat(9.4, 11.4, texToon(dirtT("#8a5a3a", ["#7a4a2e", "#9a6a46", "#6a4026"], [4, 5])), 4.9, -5.85, 1);   // terra nua do Tonho
    flat(9.4, 11.4, texToon(dirtT("#7a5a3a", ["#5e7a34", "#6a4a2e", "#8a6a44"], [4, 5])), -4.9, -5.85, 1);  // terra do Zé

    // ---- milho: as duas roças
    for (const [rows, list, seed] of [[ZE_ROWS, this.zeCorn, 0], [TO_ROWS, this.toCorn, 500]] as [number[], THREE.Group[], number][])
      rows.forEach((x, i) => { for (let z = ROW_Z0, j = 0; z <= ROW_Z1 + 0.01; z += ROW_DZ, j++) { const c = cornPlant(seed + i * 31 + j, 1.75 + rnd(seed + i * 7 + j) * 0.25); c.position.set(x + (rnd(seed + i + j * 3) - 0.5) * 0.12, 0, z); c.rotation.y = rnd(seed + j * 5 + i) * 6; list.push(c); R.add(c); } });
    // materiais do milho do Tonho: um clone por cor original (para amarelar sem mexer no do Zé)
    const clones = new Map<THREE.Material, THREE.MeshToonMaterial>();
    for (const c of this.toCorn) c.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const src = m.material as THREE.MeshToonMaterial;
      if (!clones.has(src)) { const k = src.clone(); k.userData.c0 = src.color.clone(); clones.set(src, k); } m.material = clones.get(src)!; });
    this.toMats = [...clones.values()];

    // ---- capim na beirada da roça do Zé (frente, fundo, lado esquerdo e ao longo da cerca)
    const cap: THREE.Vector4[] = [];
    for (let x = -9.4; x <= -0.5; x += 0.32) { cap.push(new THREE.Vector4(x + (rnd(x * 7) - 0.5) * 0.1, 0, BORDER_Z + (rnd(x * 3) - 0.5) * 0.18, 0.9 + rnd(x) * 0.3)); cap.push(new THREE.Vector4(x, 0, -11.6, 1.0)); }
    for (let z = -11.4; z <= -0.4; z += 0.35) { cap.push(new THREE.Vector4(-9.4, 0, z, 1.0)); cap.push(new THREE.Vector4(-0.45, 0, z, 0.95 + rnd(z) * 0.2)); }
    this.capimPos = cap;
    this.capim = new THREE.InstancedMesh(tuftGeo, toon("#9cc84e"), cap.length); this.capim.castShadow = true; this.capim.receiveShadow = true; this.capim.frustumCulled = false; R.add(this.capim);
    // ---- desmódio entre as linhas do Zé
    const des: THREE.Vector4[] = [];
    for (let i = 0; i < ZE_ROWS.length - 1; i++) for (let z = ROW_Z0 + 0.2; z <= ROW_Z1; z += 0.42) des.push(new THREE.Vector4((ZE_ROWS[i] + ZE_ROWS[i + 1]) / 2 + (rnd(i * 9 + z) - 0.5) * 0.25, 0, z + (rnd(z * 5 + i) - 0.5) * 0.2, 0.9 + rnd(z + i) * 0.4));
    this.desmoPos = des;
    this.desmo = new THREE.InstancedMesh(desmoGeo, toon("#3f8a3a"), des.length); this.desmo.receiveShadow = true; this.desmo.frustumCulled = false; R.add(this.desmo);
    this.flowers = new THREE.InstancedMesh(flowerGeo, toon("#b45ad8"), des.length); this.flowers.frustumCulled = false; R.add(this.flowers);

    // ---- cerca entre as roças, casas, adereços
    R.add(picketFence(FENCE_X, -12, FENCE_X, 2.6, 0.95, "#e8e0cc"), picketFence(-16, 4.1, 16, 4.1, 0.8, "#efe8d6"));
    { const h = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); h.position.copy(ZHOUSE); h.rotation.y = Math.PI / 2; R.add(h);
      const h2 = cottage({ w: 4.2, d: 3.0, h: 2.4, wall: "#a8c8e0", roof: "#6a4a3a", shutter: "#f2f2f2", porch: true, chimney: false }); h2.position.copy(THOUSE); h2.rotation.y = -Math.PI / 2; R.add(h2);
      R.add(hayBale().translateX(-11).translateZ(3.0), barrel().translateX(10.8).translateZ(2.6), bucket().translateX(10.2).translateZ(3.0)); }
    for (const [x, z, s, c] of [[-17, -6, 1.5, "#3f8a3c"], [-16, 6, 1.4, "#4a9a45"], [17, -7, 1.4, "#3f8a3c"], [18, 5, 1.5, "#4a9a45"], [-6, -18, 1.6, "#3f8a3c"], [6, -19, 1.5, "#4a9a45"], [0, -22, 1.7, "#3f8a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-11.2, -3, 1.0], [11, -4, 1.1], [-12, -9, 1.0], [11.8, -10, 0.9]] as number[][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => Math.abs(z - ROAD_Z) > 1.2 && !(x > -16 && x < 16 && z > -12.5 && z < 4.3);
    R.add(meadow(900, -26, 26, -26, 14, free, 41, ["#5aa042", "#6cb050", "#4e9238"]));
    R.add(groundDetail(-16, 16, 0.9, 3.9, (x) => Math.abs(x - FENCE_X) > 0.3, 17, 0.5));
    R.add(landscape({ inner: 44, seed: 21 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false, toneMapped: false, transparent: true }));
    this.moon.position.set(-60, 120, -400); this.moon.lookAt(0, 0, 0); this.moon.layers.set(NOINK); R.add(this.moon);
    { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i + 1) * Math.PI * 2, e = 0.12 + rnd(i + 2) * 1.3; p[i * 3] = Math.cos(a) * Math.cos(e) * 600; p[i * 3 + 1] = Math.sin(e) * 600; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 600; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6e0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }

    // ---- palco macro: o cartucho gigante (folhas enroladas em funil), bom e estragado
    const mk = (bad: boolean) => {
      const g = new THREE.Group(); g.position.copy(MAC); R.add(g);
      const mat = new THREE.MeshToonMaterial({ map: bigLeafTex(bad), alphaTest: 0.5, side: THREE.DoubleSide });
      // funil: 9 folhas que saem do miolo e abrem para fora em cima (vértices montados direto, sem girar plano)
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + (k % 2) * 0.2, H = 1.6 - (k % 3) * 0.15, geo = new THREE.PlaneGeometry(0.62, H, 1, 10), pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) { const u = pos.getX(i), y = pos.getY(i) + H / 2, d = 0.13 + 0.42 * (y / H) ** 2;
          pos.setXYZ(i, Math.cos(a) * d - Math.sin(a) * u, y - 0.4, Math.sin(a) * d + Math.cos(a) * u); }
        geo.computeVertexNormals(); const l = new THREE.Mesh(geo, mat); l.castShadow = true; l.receiveShadow = true; g.add(l); }
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 1.32, 14), toon(bad ? "#9aa04a" : "#bfe07a")); core.position.y = 0.26; g.add(core);
      if (bad) for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 5, 4), toon("#7a5a2a")); const a = rnd(i) * 6.28, r = rnd(i + 3) * 0.11; b.position.set(Math.cos(a) * r, 0.925, Math.sin(a) * r); g.add(b); }
      const ground = new THREE.Mesh(new THREE.CircleGeometry(8, 40).rotateX(-Math.PI / 2), toon("#4a7a2e")); ground.position.y = -0.4; g.add(ground);
      const bm = new THREE.MeshToonMaterial({ map: bigLeafTex(false), alphaTest: 0.5, side: THREE.DoubleSide });
      for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4.5), bm); const a = k / 14 * 6.28; b.position.set(Math.cos(a) * 3.6, 1.6, Math.sin(a) * 3.6); b.rotation.y = -a + Math.PI / 2; b.rotation.z = (rnd(k) - 0.5) * 0.4; g.add(b); }
      return g;
    };
    this.macroGood = mk(false); this.macroBad = mk(true);

    // ---- cartões animados
    const card = (w: number, h: number, ty: number, n: number, out: THREE.Mesh[], map?: THREE.Texture) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, ty, 0), new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, map })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; R.add(m); out.push(m); } };
    card(0.5, 0.25, 0.125, 3, this.larvae); card(0.5, 0.5, 0, 4, this.moths); card(0.4, 0.4, 0.2, N_SMELLS, this.smells); card(0.3, 0.3, 0, 3, this.wasps);
    card(0.06, 0.06, 0, N_DROPS, this.drops, dropTex); card(0.3, 0.3, 0, 3, this.eggs, eggsTex);
  }
  toMats: THREE.MeshToonMaterial[] = [];
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, s: WorldState) {
    this.sky.position.copy(cam.position);
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top); (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor);
    this.fog.color.set(L.fog); this.fog.near = L.fogN; this.fog.far = L.fogF;
    const d = V(...L.sunDir).normalize();
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI; this.sun.position.copy(look).addScaledVector(d, 60); this.sun.target.position.copy(look);
    this.fill.intensity = L.fillI; this.fill.position.copy(look).addScaledVector(V(-d.x, 0.35, -d.z), 40); this.fill.target.position.copy(look);
    this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI;
    if (this.cloudMat) this.cloudMat.color.set(L.cloud);
    (this.moon.material as THREE.MeshBasicMaterial).opacity = s.night; this.moon.visible = s.night > 0.01;
    (this.stars.material as THREE.PointsMaterial).opacity = s.night; this.stars.visible = s.night > 0.01;
    // milho crescendo; o do Tonho amarela e murcha com a lagarta
    for (const c of this.zeCorn) c.scale.set(1, s.grow, 1);
    const sag = 1 - 0.14 * s.damage;
    for (const c of this.toCorn) c.scale.set(1, s.grow * sag, 1);
    if (s.damage !== this.lastDamage) { this.lastDamage = s.damage; const brown = new THREE.Color("#b49a4a"); for (const m of this.toMats) m.color.copy(m.userData.c0 as THREE.Color).lerp(brown, 0.72 * s.damage); }
    // capim e desmódio brotando (cada touceira na sua vez)
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const grow = (k: number, i: number, n: number) => Math.max(0, Math.min(1, k * 1.6 - (i / n) * 0.6));
    this.capimPos.forEach((v, i) => { const g = grow(s.capim, i, this.capimPos.length), e = g <= 0 ? 0.0001 : g < 1 ? g * (1.15 - 0.15 * g) : 1;
      q.setFromAxisAngle(Y, i * 1.7); sc.set(v.w * Math.max(0.0001, Math.min(1, g * 3)), v.w * e, v.w * Math.max(0.0001, Math.min(1, g * 3))); p.set(v.x, 0, v.z); m4.compose(p, q, sc); this.capim.setMatrixAt(i, m4); });
    this.capim.instanceMatrix.needsUpdate = true;
    this.desmoPos.forEach((v, i) => { const e = Math.max(0.0001, grow(s.desmo, i, this.desmoPos.length)); q.setFromAxisAngle(Y, i * 2.3);
      sc.setScalar(v.w * e); p.set(v.x, 0, v.z); m4.compose(p, q, sc); this.desmo.setMatrixAt(i, m4);
      p.set(v.x + 0.05, 0.16 * v.w * e, v.z); sc.setScalar(e); m4.compose(p, q, sc); this.flowers.setMatrixAt(i, m4); });
    this.desmo.instanceMatrix.needsUpdate = true; this.flowers.instanceMatrix.needsUpdate = true;
    this.macroGood.visible = s.macroBad < 0.5; this.macroBad.visible = s.macroBad >= 0.5;
    // cartões
    const tint = L.tint;
    const put = (m: THREE.Mesh, b: Bill | null | undefined, tex?: THREE.Texture) => {
      m.visible = !!b; if (!b) return; const mt = m.material as THREE.MeshBasicMaterial; if (tex && mt.map !== tex) { mt.map = tex; mt.needsUpdate = true; }
      mt.color.setRGB(...tint.map((v) => Math.min(1, v * 1.15)) as [number, number, number]);
      m.position.set(b.x, b.y, b.z); m.rotation.set(0, Math.atan2(cam.position.x - b.x, cam.position.z - b.z), 0); m.rotateZ(b.rot ?? 0);
      m.scale.set((b.flip ? -1 : 1) * (b.s ?? 1), b.s ?? 1, 1);
    };
    this.larvae.forEach((m, i) => put(m, s.larvae[i], this.larvaTex[s.larvae[i]?.f ?? 0]));
    this.moths.forEach((m, i) => put(m, s.moths[i], this.mothTex[s.moths[i]?.f ?? 0]));
    this.smells.forEach((m, i) => put(m, s.smells[i], this.smellTex[s.smells[i]?.f ?? 0]));
    this.wasps.forEach((m, i) => put(m, s.wasps[i], this.waspTex[s.wasps[i]?.f ?? 0]));
    this.drops.forEach((m, i) => put(m, s.drops[i]));
    this.eggs.forEach((m, i) => put(m, s.eggs[i]));
    const scm = this.sun.shadow.camera, Rr = 16; scm.left = -Rr; scm.right = Rr; scm.top = Rr; scm.bottom = -Rr; scm.near = 5; scm.far = 150; scm.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
