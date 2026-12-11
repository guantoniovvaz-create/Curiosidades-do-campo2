// "A horta que sumia de noite" (Causos do Zé, conto de suspense) — mundo do episódio.
// Quintal plano do Seu Zé: casa com varanda (x < -6), horta de canteiros (couve pelada e couve inteira), laranjeira e
// roseira peladas, cerca do Tonho atrás, cerca de arame separando o pasto (x > 3.4), a trilha limpinha das saúvas
// atravessando o pasto até o formigueiro (monte de terra fofa com olheiros, x = 8.6). Embaixo do chão, um CORTE do
// subsolo no plano z = SZ: terra em camadas, túneis, centenas de câmaras com a horta de fungo e formigas andando.
// Câmera abaixo de y = 0 vê o corte; tudo que fica na frente dele (z > SZ) some nesses planos.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, lantern, picketFence, bucket, crate, sack, barrel } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat, kale } from "../formigas/detail";
import { fillLight, moss } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const H = (_x: number, _z: number) => 0;
/** plano do corte do subsolo */
export const SZ = 3.2, SX0 = -14, SX1 = 16, SD = 7.6;
export const HOUSE = V(-8.6, 0, -2.2), MOUND = V(8.6, 0, -0.6), ORANGE = V(-4.4, 0, -2.6), ROSE = V(-3.1, 0, 1.5);
export const BED_A = { x0: -2.4, x1: -0.2, z0: -1.4, z1: 1.4 }, BED_B = { x0: 0.3, x1: 2.3, z0: -1.4, z1: 1.4 };
/** caminho das formigas: sai da couve inteira (desce o talo), cruza o canteiro, passa a cerca e vai ao formigueiro */
export const TRAIL = new THREE.CatmullRomCurve3([
  V(1.9, 0.3, 0.55), V(1.92, 0.04, 0.62), V(2.25, 0.02, 0.95), V(2.9, 0.02, 1.25), V(3.4, 0.02, 1.05), V(4.3, 0.02, 0.4), V(5.3, 0.02, 0.55),
  V(6.3, 0.02, 0.15), V(6.9, 0.02, -0.2), V(7.25, 0.08, -0.3), V(7.55, 0.24, -0.34), V(7.85, 0.31, -0.38), V(8.05, 0.33, -0.4),
], false, "catmullrom", 0.4);
/** olheiros (relativos ao centro do monte); o primeiro é a porta onde a trilha entra */
export const HOLES: [number, number][] = [[-0.55, 0.2], [0.2, 0.35], [0.6, -0.3], [-0.2, -0.5], [0.9, 0.4], [-0.9, -0.15], [0.1, -0.05], [1.1, -0.25], [-0.5, 0.7], [0.5, 0.8], [-1.0, 0.5]];
export const moundY = (x: number, z: number) => 0.36 * Math.sqrt(Math.max(0, 1 - (x / 1.5) ** 2 - (z / 1.25) ** 2));
export const TRAIL_LEN = TRAIL.getLength();

// ---------------- texturas
const dirtTex = (wet: boolean) => canvasTex(512, 512, (g) => {
  g.fillStyle = wet ? "#5a3a22" : "#7a5434"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const x = rnd(i + 11) * 512, y = rnd(i + 12) * 512, r = 20 + rnd(i + 13) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? "rgba(40,24,12,.3)" : "rgba(150,110,70,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 700; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 1 + rnd(i) * 3.5; g.fillStyle = ["#5e3c22", "#9a6c42", "#4a2e18", "#a87c50"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
  if (wet) for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(200,220,240,.18)"; g.beginPath(); g.ellipse(rnd(i + 70) * 512, rnd(i + 71) * 512, 8 + rnd(i) * 30, 3 + rnd(i + 1) * 8, 0, 0, 7); g.fill(); }
}, [2, 2]);
const trailTex = canvasTex(512, 64, (g) => {
  g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 512, 64);
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(150,110,70,0)"); gr.addColorStop(0.22, "rgba(168,126,82,.95)"); gr.addColorStop(0.5, "rgba(186,144,98,1)"); gr.addColorStop(0.78, "rgba(168,126,82,.95)"); gr.addColorStop(1, "rgba(150,110,70,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(120,84,50,.6)"; g.beginPath(); g.arc(rnd(i + 3) * 512, 18 + rnd(i + 4) * 28, 1 + rnd(i) * 1.6, 0, 7); g.fill(); }
}, [24, 1]);
const moundTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { const x = rnd(i + 5) * 512, y = rnd(i + 6) * 512, r = 1.5 + rnd(i + 7) * 4; g.fillStyle = ["#b07c4a", "#8a5a32", "#c08e5a", "#7a4e2a"][i % 4]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(40,20,8,.35)"; g.beginPath(); g.arc(x + 1, y + 1.5, r * 0.6, 0, 7); g.fill(); }
}, [3, 3]);
/** formiga vista de cima carregando um pedaço de folha (o "rio de folhas") */
const leafAntTex = (seed: number) => canvasTex(128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  // corpo (cabeça para +x)
  g.strokeStyle = "#2a120a"; g.lineWidth = 3; g.lineCap = "round";
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(58 + k * 9, 64); g.lineTo(52 + k * 14, 64 + s * 20); g.lineTo(46 + k * 16, 64 + s * 26); g.stroke(); }
  g.fillStyle = "#6e2a14"; for (const [x, r] of [[44, 10], [62, 7], [80, 9]] as number[][]) { g.beginPath(); g.ellipse(x, 64, r, r * 0.8, 0, 0, 7); g.fill(); g.stroke(); }
  // pedaço de folha erguido em cima da cabeça
  const cols = ["#4caf50", "#5cc05a", "#3f9a46", "#7ccf5a"]; g.fillStyle = cols[seed % 4];
  g.beginPath(); const cx = 70 + (rnd(seed) - 0.5) * 10, cy = 52, n = 9;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 26 + rnd(seed * 9 + i) * 16; i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85); }
  g.closePath(); g.fill(); g.strokeStyle = "#1e3a14"; g.lineWidth = 3.5; g.stroke();
  g.strokeStyle = "rgba(220,255,180,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 18, cy + 4); g.lineTo(cx + 18, cy - 6); g.stroke();
});
/** formiga de lado (para os túneis do corte) */
export const sideAntTex = (leaf: boolean) => canvasTex(128, 64, (g) => {
  g.clearRect(0, 0, 128, 64); g.strokeStyle = "#1e0c06"; g.lineWidth = 3; g.lineCap = "round";
  for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(54 + k * 10, 38); g.lineTo(46 + k * 14, 50); g.lineTo(42 + k * 16, 58); g.stroke(); }
  g.fillStyle = "#8a3418"; for (const [x, y, r] of [[36, 36, 12], [60, 34, 8], [82, 32, 11]] as number[][]) { g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(90, 26); g.lineTo(104, 14); g.stroke(); // antena
  if (leaf) { g.fillStyle = "#5cc05a"; g.beginPath(); g.moveTo(84, 26); g.lineTo(100, 2); g.lineTo(124, 8); g.lineTo(112, 30); g.closePath(); g.fill(); g.strokeStyle = "#1e3a14"; g.stroke(); }
});
/** câmara do formigueiro com a horta de fungo (esponja branca) */
const chamberTex = (seed: number, kind: "fungo" | "lixo" | "vazia") => canvasTex(1024, 640, (g) => {
  g.clearRect(0, 0, 1024, 640);
  const path = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.05 * Math.sin(a * 5 + seed) + 0.03 * Math.sin(a * 11 + seed * 2); const x = 512 + Math.cos(a) * 470 * r, y = 330 + Math.sin(a) * 290 * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  path(); g.fillStyle = "#c89a66"; g.fill(); // borda clara (parede socada)
  g.save(); g.translate(512, 330); g.scale(0.93, 0.9); g.translate(-512, -330); path(); g.restore();
  const gr = g.createRadialGradient(512, 360, 40, 512, 330, 480); gr.addColorStop(0, "#3a2010"); gr.addColorStop(1, "#1c0e06"); g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  if (kind === "fungo") {
    // esponja: massa cinza-clara no fundo com furinhos e grãos brancos (gongilídios)
    g.fillStyle = "#d8d2c0"; g.beginPath(); g.moveTo(60, 640); for (let x = 60; x <= 964; x += 30) g.lineTo(x, 300 + 60 * Math.sin(x * 0.012 + seed) + rnd(x + seed) * 40); g.lineTo(964, 640); g.closePath(); g.fill();
    for (let i = 0; i < 520; i++) { const x = 80 + rnd(i + seed * 50) * 860, y = 340 + rnd(i + 3 + seed * 50) * 290; g.fillStyle = i % 3 ? "rgba(120,110,90,.55)" : "rgba(255,255,245,.9)"; g.beginPath(); g.arc(x, y, i % 3 ? 4 + rnd(i) * 7 : 3 + rnd(i) * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = 120 + rnd(i + 900 + seed) * 780, y = 330 + rnd(i + 950 + seed) * 120; g.fillStyle = ["#5cc05a", "#3f9a46", "#8aa84a"][i % 3]; g.beginPath(); g.ellipse(x, y, 16, 8, rnd(i) * 3, 0, 7); g.fill(); }
  } else if (kind === "lixo") {
    for (let i = 0; i < 300; i++) { g.fillStyle = ["#6a5a3a", "#8a7a52", "#4a3a22"][i % 3]; g.beginPath(); g.arc(90 + rnd(i + seed) * 840, 380 + rnd(i + 7 + seed) * 240, 5 + rnd(i) * 9, 0, 7); g.fill(); }
  }
  g.restore();
  path(); g.strokeStyle = "#1a0c04"; g.lineWidth = 14; g.stroke();
});
/** o corte do subsolo inteiro: camadas, pedras, raízes e túneis desenhados nas posições do mundo */
export type Tunnel = THREE.Vector2[];
const PXM = 140; // pixels por metro
const sectionTex = (tunnels: Tunnel[]) => canvasTex(Math.round((SX1 - SX0) * PXM / 2) * 2, Math.round(SD * PXM), (g) => {
  const W = (SX1 - SX0) * PXM, Hh = SD * PXM;
  const gr = g.createLinearGradient(0, 0, 0, Hh);
  gr.addColorStop(0, "#3e2614"); gr.addColorStop(0.06, "#5a3820"); gr.addColorStop(0.1, "#7a4c2a"); gr.addColorStop(0.45, "#9a6236"); gr.addColorStop(0.5, "#a86c3c"); gr.addColorStop(0.8, "#b07848"); gr.addColorStop(1, "#8a5a36");
  g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 5000; i++) { g.fillStyle = ["rgba(30,16,8,.35)", "rgba(210,170,120,.25)", "rgba(90,60,35,.45)"][i % 3]; g.beginPath(); g.arc(rnd(i + 11) * W, rnd(i + 12) * Hh, 1 + rnd(i + 13) * 4, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { const x = rnd(i + 200) * W, y = 60 + rnd(i + 201) * (Hh - 60), r = 8 + rnd(i + 202) * 22; g.fillStyle = ["#8e887e", "#6d675e", "#a39d92"][i % 3]; g.strokeStyle = "#1a120c"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i) * 3, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = "#c9a477"; g.lineCap = "round";
  for (let k = 0; k < 60; k++) { let x = rnd(k + 300) * W, y = 0; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (rnd(k * 9 + s) - 0.5) * 50; y += 16 + rnd(k + s) * 22; g.lineTo(x, y); g.lineWidth *= 0.88; } g.stroke(); }
  const px = (p: THREE.Vector2) => [(p.x - SX0) * PXM, -p.y * PXM] as const;
  for (const [w, c] of [[34, "#d1a676"], [24, "#22110a"]] as [number, string][]) for (const tn of tunnels) {
    g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round"; g.beginPath(); tn.forEach((p, i) => { const [x, y] = px(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  }
  // faixa de grama/raiz no topo
  g.fillStyle = "#2e4a1e"; g.fillRect(0, 0, W, 10);
});

// ---------------- coruja (cartão 2D, dois quadros: olho aberto / virando a cabeça)
const owlTex = (f: number) => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.lineJoin = "round";
  const ink = (w = 7) => { g.lineWidth = w; g.strokeStyle = "#241726"; g.stroke(); };
  g.beginPath(); g.ellipse(128, 160, 62, 80, 0, 0, 7); g.fillStyle = "#8a6a4a"; g.fill(); ink();
  g.beginPath(); g.ellipse(128, 178, 40, 54, 0, 0, 7); g.fillStyle = "#e8d6b0"; g.fill();
  for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(108 + (i % 4) * 13, 150 + Math.floor(i / 4) * 16, 4, 0, Math.PI); g.strokeStyle = "#8a6a4a"; g.lineWidth = 3; g.stroke(); }
  const hx = f ? 8 : 0;
  g.beginPath(); g.ellipse(128 + hx, 92, 58, 48, 0, 0, 7); g.fillStyle = "#9a7a56"; g.fill(); ink();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + hx + s * 30, 56); g.lineTo(128 + hx + s * 50, 30); g.lineTo(128 + hx + s * 52, 62); g.closePath(); g.fillStyle = "#9a7a56"; g.fill(); ink(5); }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + hx + s * 24, 92, 20, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); ink(5); g.beginPath(); g.arc(128 + hx + s * 24 + (f ? 6 : 0), 92, 9, 0, 7); g.fillStyle = "#111"; g.fill(); }
  g.beginPath(); g.moveTo(128 + hx - 7, 104); g.lineTo(128 + hx + 7, 104); g.lineTo(128 + hx, 120); g.closePath(); g.fillStyle = "#e0a030"; g.fill(); ink(4);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 14, 236); g.lineTo(128 + s * 22, 250); g.strokeStyle = "#e0a030"; g.lineWidth = 7; g.stroke(); }
});

// ---------------- plantas peladas
const stalkMat = toon("#9ab86a");
const bareKale = (seed: number) => {
  const g = new THREE.Group(), h = 0.32 + rnd(seed) * 0.12;
  g.add(M(new THREE.CylinderGeometry(0.018, 0.026, h, 7).translate(0, h / 2, 0), stalkMat, 0, 0, 0));
  for (let k = 0; k < 5; k++) { const s = M(new THREE.CylinderGeometry(0.006, 0.01, 0.07, 5).translate(0, 0.035, 0), stalkMat, 0, 0.08 + k * h * 0.17, 0); s.rotation.set(0.9, k * 2.3 + seed, 0); g.add(s); }
  return g;
};
const bareTree = (seed: number, s = 1, fruit = true) => {
  const g = new THREE.Group(), bark = mapMat(grainTex("#6a4a32"), 1, 2);
  const branch = (p: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
    const e = p.clone().addScaledVector(dir, len), mid = p.clone().add(e).multiplyScalar(0.5);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), bark); c.position.copy(mid); c.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); c.castShadow = true; g.add(c);
    if (depth > 0) for (let k = 0; k < 3; k++) { const d2 = dir.clone().applyAxisAngle(V(0, 1, 0), k * 2.1 + rnd(seed + depth * 7 + k)).applyAxisAngle(V(1, 0, 0), 0.5 + rnd(seed + k) * 0.3).normalize(); branch(e, d2.lerp(V(0, 1, 0), 0.25).normalize(), len * 0.7, r * 0.62, depth - 1); }
    else if (fruit && rnd(seed + p.x * 99) > 0.55) g.add(M(new THREE.SphereGeometry(0.06, 10, 8), toon("#f0901e"), e.x, e.y - 0.06, e.z));
    else if (!fruit && rnd(seed + p.z * 77) > 0.6) { const rose = M(new THREE.SphereGeometry(0.05, 10, 8), toon("#c8243a"), e.x, e.y, e.z); rose.scale.y = 0.8; g.add(rose); }
  };
  branch(V(0, 0, 0), V(0, 1, 0), 0.9 * s, 0.08 * s, 3);
  return g;
};

// ---------------- cerca de arame liso
const wireFence = (x0: number, z0: number, x1: number, z1: number) => {
  const g = new THREE.Group(), L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4));
  const post = mapMat(grainTex("#7a5232"), 1, 2), wire = toon("#5c5c62"), pts: THREE.Vector3[] = [];
  for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const p = M(new THREE.CylinderGeometry(0.07, 0.09, 1.3, 8), post, x, 0.6, z); p.rotation.z = (rnd(k + x) - 0.5) * 0.06; g.add(p); g.add(moss(0.08).translateX(x).translateZ(z)); pts.push(V(x, 0, z)); }
  for (const hy of [0.35, 0.7, 1.05]) for (let k = 0; k < n; k++) {
    const a = pts[k], b = pts[k + 1], mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, len, 4), wire); w.position.set(mid.x, hy, mid.z); w.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(w);
  }
  return g;
};

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number] };
export const LIGHTS: Record<"gray" | "dusk" | "night" | "dark", LightState> = {
  gray: { top: "#6f7d8e", hor: "#c4cacd", fog: "#b4bcc2", fogN: 30, fogF: 220, sun: "#e8ecf0", sunI: 1.5, sunDir: [0.4, 0.8, 0.6], hemiS: "#d6dee8", hemiG: "#6a6050", hemiI: 1.05, fillI: 0.35, cloud: "#a8b0ba", tint: [0.88, 0.9, 0.94] },
  dusk: { top: "#2a2a5a", hor: "#e0785a", fog: "#7a5a70", fogN: 25, fogF: 200, sun: "#ff9a6a", sunI: 1.3, sunDir: [0.9, 0.25, -0.3], hemiS: "#9a88c0", hemiG: "#4a3830", hemiI: 0.8, fillI: 0.2, cloud: "#c0788a", tint: [0.85, 0.72, 0.78] },
  night: { top: "#03060f", hor: "#18264a", fog: "#101c30", fogN: 12, fogF: 95, sun: "#8aa4e0", sunI: 0.8, sunDir: [-0.4, 0.7, -0.6], hemiS: "#5a6a98", hemiG: "#1e1c1a", hemiI: 0.75, fillI: 0.06, cloud: "#1a2030", tint: [0.42, 0.48, 0.7] },
  dark: { top: "#020308", hor: "#0a1020", fog: "#070b14", fogN: 6, fogF: 60, sun: "#6a80c0", sunI: 0.22, sunDir: [-0.4, 0.7, -0.6], hemiS: "#2a3458", hemiG: "#100e0c", hemiI: 0.3, fillI: 0.0, cloud: "#10141e", tint: [0.26, 0.3, 0.46] },
};
const lerpC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
export const mixLight = (a: LightState, b: LightState, k: number): LightState => k <= 0 ? a : k >= 1 ? b : ({
  top: "#" + lerpC(a.top, b.top, k).getHexString(), hor: "#" + lerpC(a.hor, b.hor, k).getHexString(), fog: "#" + lerpC(a.fog, b.fog, k).getHexString(),
  fogN: a.fogN + (b.fogN - a.fogN) * k, fogF: a.fogF + (b.fogF - a.fogF) * k, sun: "#" + lerpC(a.sun, b.sun, k).getHexString(), sunI: a.sunI + (b.sunI - a.sunI) * k,
  sunDir: [0, 1, 2].map((i) => a.sunDir[i] + (b.sunDir[i] - a.sunDir[i]) * k) as [number, number, number],
  hemiS: "#" + lerpC(a.hemiS, b.hemiS, k).getHexString(), hemiG: "#" + lerpC(a.hemiG, b.hemiG, k).getHexString(), hemiI: a.hemiI + (b.hemiI - a.hemiI) * k,
  fillI: a.fillI + (b.fillI - a.fillI) * k, cloud: "#" + lerpC(a.cloud, b.cloud, k).getHexString(),
  tint: [0, 1, 2].map((i) => a.tint[i] + (b.tint[i] - a.tint[i]) * k) as [number, number, number],
});

export type WorldState = {
  night: number; owlOn: boolean; lantern: number; lanternPos: THREE.Vector3; torch: number; torchPos: THREE.Vector3; torchAim: THREE.Vector3;
  river: number; t: number; shutter: number; houseLit: number; under: boolean; section: number; owl: boolean;
};

export class HortaWorld {
  root = new THREE.Group(); front = new THREE.Group(); section = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520);
  lamp = lantern(); lampLight = new THREE.PointLight("#ffb050", 0, 11, 1.4); lampGlow: THREE.Mesh;
  torch = new THREE.SpotLight("#fff4d8", 0, 16, 0.32, 0.5, 1.2); torchBody = new THREE.Group();
  windowGlow: THREE.MeshBasicMaterial; shutters: THREE.Object3D[] = []; porchLight = new THREE.PointLight("#ffb860", 0, 7, 1.6);
  moon: THREE.Mesh; stars: THREE.Points; cloudMat?: THREE.MeshToonMaterial; mist: THREE.Mesh[] = [];
  rivers: THREE.InstancedMesh[] = []; riverN = 0;
  owl: THREE.Mesh; owlTex = [owlTex(0), owlTex(1)];
  sectionMat: THREE.MeshBasicMaterial; chamberMats: THREE.MeshBasicMaterial[] = []; tunnels: Tunnel[] = []; chambers: { x: number; y: number; w: number; kind: number }[] = [];
  sectionAnts: THREE.InstancedMesh; sectionAntsLeaf: THREE.InstancedMesh;
  constructor() {
    const R = this.root, F = this.front;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, F);

    // ---- chão: grama atrás do corte e na frente (some quando a câmera desce)
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const gb = new THREE.Mesh(new THREE.PlaneGeometry(240, 200 - 0).rotateX(-Math.PI / 2), grassM); gb.position.set(0, 0, SZ - 100); gb.receiveShadow = true; R.add(gb);
    const gf = new THREE.Mesh(new THREE.PlaneGeometry(240, 60).rotateX(-Math.PI / 2), grassM.clone()); gf.position.set(0, 0, SZ + 30); gf.receiveShadow = true; F.add(gf);
    // pasto (capim mais alto e escuro) do outro lado da cerca de arame
    const pastoM = texToon(grassTex2("#5e9a40", "rgba(40,100,35,.35)", "rgba(160,200,90,.3)", "rgba(40,95,35,.55)", "rgba(165,205,100,.5)", 9, 30));
    const pa = new THREE.Mesh(new THREE.PlaneGeometry(14, 30).rotateX(-Math.PI / 2), pastoM); pa.position.set(10.4, 0.02, SZ - 15); Object.assign(pastoM, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); /* sem piscar contra a grama */ pa.receiveShadow = true; R.add(pa);
    // canteiros da horta (terra fofa elevada)
    const dirtM = texToon(dirtTex(false)), wetM = texToon(dirtTex(true));
    for (const b of [BED_A, BED_B]) { R.add(M(box(b.x1 - b.x0, 0.16, b.z1 - b.z0), dirtM, (b.x0 + b.x1) / 2, 0.08, (b.z0 + b.z1) / 2)); const wood = mapMat(grainTex("#7a5232"), 2, 1);
      for (const s of [-1, 1]) { R.add(M(box(b.x1 - b.x0 + 0.08, 0.2, 0.05), wood, (b.x0 + b.x1) / 2, 0.1, s > 0 ? b.z1 + 0.02 : b.z0 - 0.02)); R.add(M(box(0.05, 0.2, b.z1 - b.z0), wood, s > 0 ? b.x1 + 0.02 : b.x0 - 0.02, 0.1, (b.z0 + b.z1) / 2)); } }
    // barro liso na frente dos canteiros (sem pegada nenhuma)
    { const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), wetM); mud.scale.set(2.6, 1, 0.9); mud.position.set(0, 0.025, 2.25); Object.assign(wetM, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); mud.receiveShadow = true; R.add(mud); }
    // couve pelada no canteiro A, couve inteira no B
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = bareKale(i * 4 + j); k.position.set(BED_A.x0 + 0.3 + i * 0.55, 0.16, BED_A.z0 + 0.35 + j * 0.7); R.add(k); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const k = kale(i * 4 + j + 30); k.scale.setScalar(1.25); k.position.set(BED_B.x0 + 0.35 + i * 0.65, 0.16, BED_B.z0 + 0.35 + j * 0.7); R.add(k); }
    // laranjeira e roseira peladas (folhas sumiram)
    { const o = bareTree(7, 1.3, true); o.position.copy(ORANGE); R.add(o); const r = bareTree(19, 0.55, false); r.position.copy(ROSE); R.add(r); }
    // cercas: estacas do Tonho atrás, arame do pasto
    R.add(picketFence(-12, -5.2, 3.4, -5.2, 0.95, "#e8e0cc"), wireFence(3.4, -5.2, 3.4, SZ - 0.2));
    { const h2 = cottage({ w: 4.0, d: 3.0, h: 2.3, wall: "#7fa6c8", roof: "#6a4a3a", shutter: "#f2f2f2", porch: true, chimney: false }); h2.position.set(-2, 0, -13); h2.rotation.y = 0.12; R.add(h2); }
    // trilha limpinha (fita de terra seguindo a curva)
    { const n = 240, pos: number[] = [], uv: number[] = [], idx: number[] = [], w = 0.16;
      for (let i = 0; i <= n; i++) { const u = i / n, p = TRAIL.getPointAt(u), tg = TRAIL.getTangentAt(u); const nx = -tg.z, nz = tg.x, l = Math.hypot(nx, nz) || 1; const y = Math.max(0.012, p.y < 0.1 ? 0.012 : p.y);
        pos.push(p.x + (nx / l) * w, y, p.z + (nz / l) * w, p.x - (nx / l) * w, y, p.z - (nz / l) * w); uv.push(u, 1, u, 0);
        if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const tr = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: trailTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, gradientMap: (toon("#fff") as THREE.MeshToonMaterial).gradientMap }));
      tr.layers.set(NOINK); tr.renderOrder = 2; tr.receiveShadow = true; R.add(tr); }
    // formigueiro: monte de terra fofa com olheiros
    { const g = new THREE.Group(); g.position.copy(MOUND);
      const geo = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2); const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) * (1 + 0.06 * Math.sin(x * 9) * Math.cos(z * 7))); } geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, texToon(moundTex)); m.scale.set(1.5, 0.36, 1.25); m.castShadow = true; m.receiveShadow = true; g.add(m);
      const holeM = new THREE.MeshBasicMaterial({ color: "#0e0602" }), rimM = texToon(moundTex);
      for (const [x, z] of HOLES) { const y = moundY(x, z) - 0.01;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.035, 8, 18).rotateX(Math.PI / 2), rimM); rim.position.set(x, y + 0.01, z); rim.castShadow = true; g.add(rim);
        const h = new THREE.Mesh(new THREE.CircleGeometry(0.065, 18).rotateX(-Math.PI / 2), holeM); h.position.set(x, y + 0.025, z); h.layers.set(NOINK); g.add(h); }
      for (let k = 0; k < 160; k++) { const a = rnd(k + 500) * 6.28, r = 1.3 + rnd(k + 501) * 0.6; g.add(M(new THREE.SphereGeometry(0.02 + rnd(k) * 0.03, 6, 4), toon(["#a8784a", "#8a5a32"][k % 2]), Math.cos(a) * r * 1.2, 0.01, Math.sin(a) * r, false)); }
      R.add(g); }
    // casa do Zé com varanda; janelas acesas e postigos que fecham no fim
    const house = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); house.position.copy(HOUSE); R.add(house);
    this.windowGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.0, 0.45), toneMapped: false, transparent: true, opacity: 0 });
    for (const x of [-4.6 * 0.3, 4.6 * 0.3]) {
      const cx = HOUSE.x + x, cy = 0.3 + 2.5 * 0.52, cz = HOUSE.z + 1.6 + 0.055;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), this.windowGlow); w.position.set(cx, cy, cz); w.layers.set(NOINK); R.add(w);
      for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(cx + s * 0.36, cy, cz + 0.03); const sh = M(box(0.36, 0.9, 0.04), mapMat(grainTex("#2f6f8f"), 1, 2), -s * 0.18, 0, 0); piv.add(sh); piv.userData.s = s; this.shutters.push(piv); R.add(piv); }
    }
    this.porchLight.position.set(HOUSE.x + 0.9, 1.9, HOUSE.z + 1.6 + 1.6); R.add(this.porchLight);
    { const bw = mapMat(grainTex("#8a5a34"), 2, 1), st = new THREE.Group(); st.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), bw, 0, 0.42, 0)); for (let k = 0; k < 3; k++) { const a = k * 2.1; const l = M(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 5), bw, Math.cos(a) * 0.13, 0.21, Math.sin(a) * 0.13); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); st.add(l); }
      st.position.set(2.7, 0, 2.1); R.add(st); } // banquinho da vigília
    R.add(bucket().translateX(-5.6).translateZ(1.0), crate().translateX(-6.2).translateZ(-0.4), sack().translateX(-5.9).translateZ(0.2), barrel().translateX(-11.3).translateZ(0.8));
    // árvores, moitas, campo
    for (const [x, z, s, c] of [[-14, -4, 1.4, "#3f8a3c"], [-13, -12, 1.5, "#4a9a45"], [14, -9, 1.4, "#3f8a3c"], [12.5, -16, 1.5, "#4a9a45"], [-6, -18, 1.6, "#3f8a3c"], [5, -20, 1.5, "#4a9a45"], [17, -2, 1.3, "#3f8a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s, c] of [[-12, 9, 1.3, "#4a9a45"], [9, 10, 1.3, "#3f8a3c"], [-3, 13, 1.2, "#4a9a45"]] as [number, number, number, string][]) F.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-12.5, -6, 1.1], [13, -4, 1.2], [5.6, -6, 1.0], [-11, 2.4, 1.0]] as number[][]) { const b = bush(x, z, s, x * 3 + z); R.add(b); }
    const freeBack = (x: number, z: number) => z < SZ - 0.2 && !(x > -12 && x < -5.5 && z > -4.5 && z < 1.6) && !(x > -3 && x < 3.2 && z > -5 && z < SZ) && !(x > -5.5 && x < -2.8 && z > -3.5 && z < 2.2) && distTrail(x, z) > 0.35 && !(Math.hypot(x - MOUND.x, z - MOUND.z) < 2.2) && !(x > 1.8 && x < 3.4 && z > 1.4);
    R.add(meadow(700, -18, 18, -14, SZ - 0.2, freeBack, 41, ["#5aa042", "#6cb050", "#4e9238"]));
    R.add(groundDetail(-18, 18, -14, SZ - 0.2, freeBack, 17, 0.8));
    F.add(meadow(500, -18, 18, SZ + 0.6, 22, (x, z) => !(Math.abs(x) < 6 && z < 9), 43, ["#5aa042", "#6cb050", "#4e9238"]));
    R.add(landscape({ inner: 44, seed: 13 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    // lua e estrelas
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false, toneMapped: false, transparent: true }));
    this.moon.position.set(-160, 190, -420); this.moon.lookAt(0, 0, 0); this.moon.layers.set(NOINK); R.add(this.moon);
    { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i + 1) * Math.PI * 2, e = 0.12 + rnd(i + 2) * 1.3; p[i * 3] = Math.cos(a) * Math.cos(e) * 600; p[i * 3 + 1] = Math.sin(e) * 600; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 600; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6e0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    // neblina rasteira (cartões grandes e moles)
    { const mt = canvasTex(512, 256, (g) => { g.clearRect(0, 0, 512, 256); for (let i = 0; i < 40; i++) { const x = rnd(i + 3) * 512, y = 90 + rnd(i + 4) * 90, r = 50 + rnd(i + 5) * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(200,215,240,.22)"); gr.addColorStop(1, "rgba(200,215,240,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
      for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.4), new THREE.MeshBasicMaterial({ map: mt, transparent: true, depthWrite: false, opacity: 0 })); m.position.set(-6 + k * 3.2, 0.5, -6 + (k % 3) * 2.6); m.layers.set(NOINK); m.renderOrder = 4; this.mist.push(m); R.add(m); } }
    // coruja no mourão da cerca de arame
    this.owl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42).translate(0, 0.2, 0), new THREE.MeshBasicMaterial({ map: this.owlTex[0], alphaTest: 0.5, side: THREE.DoubleSide }));
    this.owl.position.set(3.4, 1.27, 0.27); this.owl.layers.set(NOINK); R.add(this.owl);
    // lampião do Zé (posicionado a cada quadro) e lanterna do Gustavo
    this.lampLight.castShadow = true; this.lampLight.shadow.mapSize.set(1024, 1024); this.lampLight.shadow.bias = -0.002;
    this.lampGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,200,120,.9)"); gr.addColorStop(0.25, "rgba(255,170,80,.35)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.lampGlow.layers.set(NOINK); this.lampGlow.renderOrder = 5;
    R.add(this.lamp, this.lampLight, this.lampGlow);
    this.torch.castShadow = true; this.torch.shadow.mapSize.set(1024, 1024); R.add(this.torch, this.torch.target);
    { const b = this.torchBody; b.add(M(new THREE.CylinderGeometry(0.035, 0.03, 0.22, 10).rotateZ(Math.PI / 2), toon("#2f6b45"), 0, 0, 0, false)); b.add(M(new THREE.CircleGeometry(0.04, 12).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.9, 1.6), toneMapped: false }), 0.112, 0, 0, false)); R.add(b); }

    // ---- rio de folhas: formigas carregando pedaços de folha pela trilha (instâncias; 4 variações de folha)
    { const N = 900, geo = new THREE.PlaneGeometry(0.085, 0.085).rotateX(-Math.PI / 2);
      const mats = [0, 1, 2, 3].map((s) => new THREE.MeshToonMaterial({ map: leafAntTex(s), alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#183a14", emissiveIntensity: 0.6, gradientMap: (toon("#fff") as THREE.MeshToonMaterial).gradientMap }));
      for (const m of mats) { const im = new THREE.InstancedMesh(geo, m, N / 4); im.layers.set(NOINK); im.frustumCulled = false; im.count = 0; im.castShadow = true; this.rivers.push(im); R.add(im); }
      this.riverN = N; }

    // ---- corte do subsolo
    { const S = this.section; R.add(S);
      // câmaras: muitas debaixo do monte, várias espalhadas debaixo do quintal todo
      let k = 0; const add = (x: number, y: number, w: number) => this.chambers.push({ x, y, w, kind: k++ % 7 === 6 ? 1 : 0 });
      for (let i = 0; i < 70; i++) { const x = 4.6 + rnd(i + 1000) * 8.4, y = -0.7 - rnd(i + 1001) * 6.3, w = 0.55 + rnd(i + 1002) * 0.6; if (this.chambers.every((c) => Math.hypot((c.x - x) / ((c.w + w) * 0.55), (c.y - y) / ((c.w + w) * 0.38)) > 1)) add(x, y, w); }
      for (let i = 0; i < 90; i++) { const x = SX0 + 1 + rnd(i + 2000) * (4.4 - SX0 - 1), y = -0.9 - rnd(i + 2001) * 5.8, w = 0.5 + rnd(i + 2002) * 0.5; if (this.chambers.every((c) => Math.hypot((c.x - x) / ((c.w + w) * 0.6), (c.y - y) / ((c.w + w) * 0.42)) > 1)) add(x, y, w); }
      // a câmara do close (fungo) fica num lugar fixo
      this.chambers.push({ x: 7.1, y: -1.35, w: 1.0, kind: 0 });
      // túneis: de cada câmara até a vizinha mais alta; do topo até os olheiros
      const byY = [...this.chambers].sort((a, b) => b.y - a.y);
      for (const c of byY) { const up = byY.filter((d) => d.y > c.y + 0.3 && Math.abs(d.x - c.x) < 2.2).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
        const top = up ? new THREE.Vector2(up.x, up.y - up.w * 0.25) : new THREE.Vector2(c.x + (rnd(c.x * 7) - 0.5) * 0.6, 0);
        const a = new THREE.Vector2(c.x, c.y + c.w * 0.25), m = new THREE.Vector2((a.x + top.x) / 2 + (rnd(c.y * 13) - 0.5) * 0.5, (a.y + top.y) / 2); this.tunnels.push([a, m, top]); }
      this.sectionMat = new THREE.MeshBasicMaterial({ map: sectionTex(this.tunnels), fog: false });
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(SX1 - SX0, SD), this.sectionMat); sp.position.set((SX0 + SX1) / 2, -SD / 2 - 0.001, SZ); sp.layers.set(NOINK); S.add(sp);
      const tx = [chamberTex(1, "fungo"), chamberTex(2, "fungo"), chamberTex(3, "fungo"), chamberTex(4, "lixo")];
      this.chamberMats = tx.map((m) => new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, fog: false }));
      this.chambers.forEach((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.w * 0.625), this.chamberMats[c.kind ? 3 : i % 3]); m.position.set(c.x, c.y, SZ + 0.01); m.layers.set(NOINK); m.renderOrder = 2; S.add(m); });
      const ag = new THREE.PlaneGeometry(0.11, 0.055);
      this.sectionAnts = new THREE.InstancedMesh(ag, new THREE.MeshBasicMaterial({ map: sideAntTex(false), alphaTest: 0.5, side: THREE.DoubleSide, fog: false }), 400);
      this.sectionAntsLeaf = new THREE.InstancedMesh(ag, new THREE.MeshBasicMaterial({ map: sideAntTex(true), alphaTest: 0.5, side: THREE.DoubleSide, fog: false }), 200);
      for (const a of [this.sectionAnts, this.sectionAntsLeaf]) { a.layers.set(NOINK); a.frustumCulled = false; a.renderOrder = 3; S.add(a); }
      S.visible = false; }
  }
  /** aplica luz e estado do quadro */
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
    this.mist.forEach((m, k) => { (m.material as THREE.MeshBasicMaterial).opacity = s.night * 0.28; (m.material as THREE.MeshBasicMaterial).color.setRGB(...L.tint); m.position.x = -6 + k * 3.2 + Math.sin(s.t * 0.15 + k) * 1.2; m.lookAt(cam.position.x, m.position.y, cam.position.z); });
    // lampião
    const lp = s.lanternPos, fl = s.lantern * (0.93 + 0.07 * Math.sin(s.t * 23) * Math.sin(s.t * 7.3));
    this.lamp.visible = s.lantern >= 0 && lp.y > -50; this.lamp.position.copy(lp);
    ((this.lamp.children[2] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setRGB(0.25 + 1.35 * s.lantern, 0.2 + 0.95 * s.lantern, 0.12 + 0.38 * s.lantern);
    this.lampLight.intensity = 9 * fl; this.lampLight.position.set(lp.x, lp.y + 0.14, lp.z); this.lampLight.visible = s.lantern > 0.01;
    this.lampGlow.visible = s.lantern > 0.01; this.lampGlow.position.set(lp.x, lp.y + 0.13, lp.z); this.lampGlow.lookAt(cam.position); this.lampGlow.scale.setScalar(0.35 + 0.65 * fl);
    // lanterna do Gustavo
    this.torch.intensity = 14 * s.torch; this.torch.visible = s.torch > 0.01; this.torchBody.visible = s.torch > 0.01;
    this.torch.position.copy(s.torchPos); this.torch.target.position.copy(s.torchAim);
    this.torchBody.position.copy(s.torchPos); this.torchBody.lookAt(s.torchAim); this.torchBody.rotateY(-Math.PI / 2);
    // casa
    this.windowGlow.opacity = s.houseLit; this.porchLight.intensity = 5 * s.houseLit;
    for (const p of this.shutters) p.rotation.y = (p.userData.s as number) * (Math.PI * 0.62) * (1 - s.shutter) * -1;
    // coruja
    this.owl.visible = s.owlOn; (this.owl.material as THREE.MeshBasicMaterial).map = this.owlTex[s.owl ? 1 : 0];
    this.owl.rotation.y = Math.atan2(cam.position.x - this.owl.position.x, cam.position.z - this.owl.position.z);
    (this.owl.material as THREE.MeshBasicMaterial).color.setRGB(...L.tint.map((v) => Math.min(1, v * 1.25)) as [number, number, number]);
    // frente some quando a câmera está debaixo da terra; corte só aparece aí
    this.front.visible = !s.under; this.section.visible = s.under;
    if (s.under) { const b = s.section; this.sectionMat.color.setRGB(b, b * 0.97, b * 0.92); for (const m of this.chamberMats) m.color.setRGB(Math.min(1.2, b * 1.12), b * 1.05, b * 0.95); }
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 150; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
/** distância (no chão) até a trilha */
const TP = TRAIL.getSpacedPoints(120);
export function distTrail(x: number, z: number) { let d = 1e9; for (const p of TP) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; }
