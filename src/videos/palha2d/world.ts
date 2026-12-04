// "A palhada do Seu Zé" — mundo do episódio (modelo 2D: bonecos em cartões, mundo 3D detalhado).
// Morro com duas roças lado a lado: a do Zé (x < 0) coberta de palha de milho e a do Tonho (x > 0) gradeada morro
// abaixo, pelada. Embaixo, a faixa de palhada do Zé, a casa dele com varanda e lampião. Depois da chuva a roça do
// Tonho fica cheia de valetas e uma língua de barro para na palhada do Zé. A luz muda com a história:
// tarde dourada -> céu fechando -> noite de tempestade (chuva, raios) -> manhã rosada; e um "laboratório" flutuante
// com o corte do solo (terra pelada x palhada) para a explicação.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, lantern, crate, sack, wheelbarrow, hayBale, bucket } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat } from "../formigas/detail";
import { fillLight, ao, moss } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** altura do chão: plano embaixo (z > -2), morro subindo para -z, que volta a descer longe */
export const H = (x: number, z: number) => {
  const up = 0.16 * Math.max(0, Math.min(28, -2 - z)), down = 1 - sm(-31, -44, z);
  return up * down * (1 - sm(17, 27, Math.abs(x)));
};
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** plano subdividido seguindo o chão H (com pequena folga para cima) */
const terrain = (x0: number, x1: number, z0: number, z1: number, mat: THREE.Material, lift = 0, seg = 1.2) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / seg), Math.ceil((z1 - z0) / seg)).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setY(i, H(x, z) + lift); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; return m;
};

// ---------------- texturas
const strawCols = ["#e8cf8a", "#d9b86a", "#c9a25a", "#f0dca0", "#b48a4a", "#e2c27a"];
const palhaTex = canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#6e5236"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { const x = rnd(i) * 1024, y = rnd(i + 70) * 1024, r = 40 + rnd(i + 9) * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? "rgba(60,40,22,.4)" : "rgba(150,120,70,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = rnd(i * 3 + 1) * 1024, y = rnd(i * 3 + 2) * 1024, a = rnd(i * 3 + 3) * Math.PI, L = 14 + rnd(i + 5) * 46;
    g.strokeStyle = "rgba(40,26,14,.35)"; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + 2 + Math.cos(a) * L, y + 3 + Math.sin(a) * L); g.stroke();
    g.strokeStyle = strawCols[i % strawCols.length]; g.lineWidth = 3 + rnd(i + 8) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  // folhas secas de milho (fitas largas)
  for (let i = 0; i < 160; i++) {
    const x = rnd(i + 5000) * 1024, y = rnd(i + 5100) * 1024, a = rnd(i + 5200) * Math.PI, L = 50 + rnd(i) * 70;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = ["#c7a865", "#a8864c", "#dcc488"][i % 3];
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L / 2, -9, L, 0); g.quadraticCurveTo(L / 2, 7, 0, 0); g.fill();
    g.strokeStyle = "rgba(90,60,30,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(2, 0); g.lineTo(L - 4, 0); g.stroke(); g.restore();
  }
}, [7, 7]);
/** terra gradeada: sulcos descendo o morro (ao longo de v) e torrões */
const bareDraw = (g: CanvasRenderingContext2D, wet: boolean) => {
  g.fillStyle = wet ? "#6a4428" : "#94653c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = rnd(i + 11) * 512, y = rnd(i + 12) * 512, r = 20 + rnd(i + 13) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? (wet ? "rgba(40,24,12,.35)" : "rgba(90,55,28,.35)") : (wet ? "rgba(140,100,60,.25)" : "rgba(190,145,95,.3)")); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let x = 8; x < 512; x += 32) for (const [dx, col, lw] of [[0, wet ? "rgba(35,20,10,.45)" : "rgba(70,42,20,.4)", 5], [6, wet ? "rgba(150,110,70,.25)" : "rgba(205,160,110,.3)", 3]] as [number, string, number][]) {
    g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let y = 0; y <= 512; y += 16) { const xx = x + dx + Math.sin(y * 0.05 + x) * 3 + (rnd(x + y) - 0.5) * 3; y ? g.lineTo(xx, y) : g.moveTo(xx, y); } g.stroke();
  }
  for (let i = 0; i < 900; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 1.5 + rnd(i) * 5; g.fillStyle = "rgba(40,22,10,.35)"; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, 7); g.fill(); g.fillStyle = ["#7a4e2c", "#b07e4e", "#5e3c22", "#c08c5a"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
};
const bareTex = canvasTex(512, 512, (g) => bareDraw(g, false), [10, 10]);
/** depois da chuva: terra molhada, valetas ramificadas descendo, água barrenta parada */
const gullyTex = canvasTex(1024, 1024, (g) => {
  g.save(); g.scale(2, 2); bareDraw(g, true); g.restore();
  const rill = (x: number, w: number, seed: number) => {
    let px = x, py = 0; const pts: [number, number][] = [[px, py]];
    while (py < 1024) { py += 30 + rnd(seed + py) * 30; px += (rnd(seed + py * 3) - 0.5) * 40; pts.push([px, py]); }
    for (const [lw, col] of [[w + 10, "rgba(40,20,8,.55)"], [w, "#3e2412"], [w * 0.45, "#8a5a32"]] as [number, string][]) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
    }
    g.strokeStyle = "rgba(255,235,200,.55)"; g.lineWidth = 2; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a + w * 0.15, b) : g.moveTo(a + w * 0.15, b))); g.stroke();
  };
  for (let k = 0; k < 9; k++) rill(60 + k * 115 + rnd(k) * 40, 14 + rnd(k + 9) * 22, k * 31);
  for (let k = 0; k < 20; k++) rill(rnd(k + 50) * 1024, 5 + rnd(k + 60) * 6, k * 17 + 400);
}, [3, 2]);
const mudTex = canvasTex(512, 512, (g) => {
  // língua de barro (vem de cima, -z, e se espalha na palhada)
  g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 7; k++) {
    const x = 80 + k * 55 + rnd(k) * 30, w = 26 + rnd(k + 3) * 30, L = 260 + rnd(k + 7) * 220;
    const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, "rgba(110,66,34,.95)"); gr.addColorStop(0.8, "rgba(120,76,40,.75)"); gr.addColorStop(1, "rgba(120,76,40,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 0); g.bezierCurveTo(x - w * 1.6, L * 0.5, x - w * 0.4, L * 0.9, x + rnd(k) * 30, L); g.bezierCurveTo(x + w * 0.6, L * 0.8, x + w * 1.8, L * 0.4, x + w, 0); g.fill();
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? "70,40,20" : "160,110,60"},.6)`; g.beginPath(); g.arc(rnd(i + 3) * 512, rnd(i + 7) * 300, 1.5 + rnd(i + 9) * 3, 0, 7); g.fill(); }
});
/** perfil do solo (frente do bloco do corte): horizontes, pedrinhas, raízes */
const soilFace = (palha: boolean) => canvasTex(512, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#4a2c18"); gr.addColorStop(0.32, "#5e3a20"); gr.addColorStop(0.36, "#8a5a32"); gr.addColorStop(0.75, "#a06c3a"); gr.addColorStop(0.8, "#b9874e"); gr.addColorStop(1, "#c79a5e");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 500; i++) { g.fillStyle = ["rgba(30,16,8,.4)", "rgba(200,160,110,.35)", "rgba(90,60,35,.5)"][i % 3]; g.beginPath(); g.arc(rnd(i + 11) * 512, rnd(i + 12) * 384, 1 + rnd(i + 13) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = rnd(i + 200) * 512, y = 140 + rnd(i + 201) * 240, r = 6 + rnd(i + 202) * 14; g.fillStyle = ["#9a948a", "#7d776e", "#b3ada2"][i % 3]; g.strokeStyle = "#1a120c"; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i) * 3, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = "#c9a477"; g.lineCap = "round";
  for (let k = 0; k < (palha ? 9 : 4); k++) { // raízes
    let x = 30 + rnd(k + 300) * 450, y = 0; g.lineWidth = palha ? 7 : 4.5; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 8; s++) { x += (rnd(k * 9 + s) - 0.5) * 40; y += 18 + rnd(k + s) * 20; g.lineTo(x, y); g.lineWidth *= 0.9; }
    g.stroke();
  }
  g.strokeStyle = "#140c06"; g.lineWidth = 8; g.strokeRect(0, 0, 512, 384);
});
const soilTop = (pores: boolean) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#5a3820"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = ["#7a5030", "#3e2614", "#8e6038"][i % 3]; g.beginPath(); g.arc(rnd(i + 70) * 256, rnd(i + 71) * 256, 1.5 + rnd(i + 72) * 3.5, 0, 7); g.fill(); }
  if (pores) for (let i = 0; i < 90; i++) { g.fillStyle = "#140a04"; g.beginPath(); g.ellipse(rnd(i + 500) * 256, rnd(i + 501) * 256, 2.5 + rnd(i) * 2, 2 + rnd(i + 1) * 2, 0, 0, 7); g.fill(); }
});
const crustTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#7a5a40"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(40,24,12,.6)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = rnd(i + 800) * 256, y = rnd(i + 801) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i) - 0.5) * 60, y + (rnd(i + 2) - 0.5) * 60); g.stroke(); }
});
const fingersTex = canvasTex(256, 512, (g) => {
  // água entrando na terra: dedos azuis descendo
  for (let k = 0; k < 11; k++) {
    const x = 12 + k * 22 + rnd(k) * 8, L = 300 + rnd(k + 4) * 200, w = 10 + rnd(k + 2) * 8;
    const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, "rgba(90,170,240,.85)"); gr.addColorStop(0.85, "rgba(90,170,240,.55)"); gr.addColorStop(1, "rgba(90,170,240,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 0);
    for (let s = 0; s <= 10; s++) g.lineTo(x - w * (1 - s / 14) + Math.sin(s + k) * 6, (L * s) / 10);
    for (let s = 10; s >= 0; s--) g.lineTo(x + w * (1 - s / 14) + Math.sin(s + k) * 6, (L * s) / 10);
    g.fill();
  }
});
const flowTex = canvasTex(256, 64, (g) => {
  g.fillStyle = "rgba(120,170,210,.55)"; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2;
  for (let i = 0; i < 24; i++) { const y = rnd(i + 40) * 64, x = rnd(i + 41) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + rnd(i) * 30, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(110,70,36,.7)"; g.beginPath(); g.arc(rnd(i + 90) * 256, rnd(i + 91) * 64, 1.5 + rnd(i) * 2, 0, 7); g.fill(); }
}, [3, 1]);
const boltTex = canvasTex(128, 512, (g) => {
  const pts: [number, number][] = [[64, 0]]; let x = 64; for (let y = 30; y <= 512; y += 30) { x += (rnd(y) - 0.5) * 50; pts.push([x, y]); }
  for (const [w, c] of [[22, "rgba(170,190,255,.35)"], [9, "rgba(220,230,255,.9)"], [4, "#ffffff"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round"; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); }
});

// ---------------- cerca de arame liso com mourões
const wireFence = (x0: number, z0: number, x1: number, z1: number) => {
  const g = new THREE.Group(), L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4));
  const post = mapMat(grainTex("#7a5232"), 1, 2), wire = toon("#5c5c62"), pts: THREE.Vector3[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = H(x, z);
    const p = M(new THREE.CylinderGeometry(0.07, 0.09, 1.3, 8), post, x, y + 0.6, z); p.rotation.z = (rnd(k + x) - 0.5) * 0.06; g.add(p);
    g.add(moss(0.08).translateX(x).translateY(y).translateZ(z)); pts.push(V(x, y, z));
  }
  for (const hy of [0.35, 0.7, 1.05]) for (let k = 0; k < n; k++) {
    const a = pts[k], b = pts[k + 1], mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, len, 4), wire); w.position.set(mid.x, mid.y + hy - 0.03, mid.z);
    w.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(w);
  }
  return g;
};

// ---------------- luz (estados interpolados)
export type LightState = {
  top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number];
  hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number];
};
export const LIGHTS: Record<"golden" | "storm" | "night" | "morning" | "lab", LightState> = {
  golden: { top: "#5b74c4", hor: "#ffd49a", fog: "#f0cfa6", fogN: 60, fogF: 460, sun: "#ffc98a", sunI: 2.5, sunDir: [0.75, 0.42, 0.55], hemiS: "#ffe4c4", hemiG: "#8a6a4a", hemiI: 0.78, fillI: 0.4, cloud: "#fff0dc", tint: [1, 0.93, 0.84] },
  storm: { top: "#3e4858", hor: "#8a93a0", fog: "#8a93a0", fogN: 35, fogF: 260, sun: "#d4dbe6", sunI: 0.75, sunDir: [0.5, 0.7, 0.5], hemiS: "#b2bccb", hemiG: "#5a5048", hemiI: 1.0, fillI: 0.25, cloud: "#5a6270", tint: [0.8, 0.82, 0.88] },
  night: { top: "#040915", hor: "#18263f", fog: "#18263f", fogN: 18, fogF: 150, sun: "#9ab2e6", sunI: 0.95, sunDir: [-0.3, 0.8, 0.5], hemiS: "#5a6c9c", hemiG: "#2a2420", hemiI: 0.95, fillI: 0.1, cloud: "#222837", tint: [0.5, 0.56, 0.78] },
  morning: { top: "#5a8ed8", hor: "#ffd8c8", fog: "#f0d8cf", fogN: 55, fogF: 460, sun: "#ffe2c8", sunI: 2.3, sunDir: [-0.55, 0.38, 0.65], hemiS: "#e6eeff", hemiG: "#8a7a64", hemiI: 0.85, fillI: 0.4, cloud: "#fff2ee", tint: [1, 0.95, 0.94] },
  lab: { top: "#141c34", hor: "#3a4a70", fog: "#2c3858", fogN: 120, fogF: 900, sun: "#fff4e2", sunI: 2.2, sunDir: [0.35, 0.8, 0.7], hemiS: "#d6e0ff", hemiG: "#4a4040", hemiI: 1.0, fillI: 0.5, cloud: "#3a4460", tint: [1, 1, 1] },
};
const lerpC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
export const mixLight = (a: LightState, b: LightState, k: number): LightState => k <= 0 ? a : k >= 1 ? b : ({
  ...a, top: "#" + lerpC(a.top, b.top, k).getHexString(), hor: "#" + lerpC(a.hor, b.hor, k).getHexString(), fog: "#" + lerpC(a.fog, b.fog, k).getHexString(),
  fogN: a.fogN + (b.fogN - a.fogN) * k, fogF: a.fogF + (b.fogF - a.fogF) * k, sun: "#" + lerpC(a.sun, b.sun, k).getHexString(), sunI: a.sunI + (b.sunI - a.sunI) * k,
  sunDir: [0, 1, 2].map((i) => a.sunDir[i] + (b.sunDir[i] - a.sunDir[i]) * k) as [number, number, number],
  hemiS: "#" + lerpC(a.hemiS, b.hemiS, k).getHexString(), hemiG: "#" + lerpC(a.hemiG, b.hemiG, k).getHexString(), hemiI: a.hemiI + (b.hemiI - a.hemiI) * k,
  fillI: a.fillI + (b.fillI - a.fillI) * k, cloud: "#" + lerpC(a.cloud, b.cloud, k).getHexString(),
  tint: [0, 1, 2].map((i) => a.tint[i] + (b.tint[i] - a.tint[i]) * k) as [number, number, number],
});

// ---------------- o corte do solo (laboratório flutuante)
export const LAB = V(0, 20, 70);            // centro entre os dois blocos
export const BW = 2.2, BH = 1.3, BD = 1.4;  // bloco: largura, altura, profundidade
export const A_X = -1.35, B_X = 1.35;       // centros (x relativo a LAB) da terra pelada e da palhada
export const TOP_Y = LAB.y + BH / 2;

export class PalhaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.5); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520);
  porchLight = new THREE.PointLight("#ffb860", 0, 9, 1.6); windowGlow: THREE.MeshBasicMaterial;
  bolt: THREE.Mesh; cloudMat?: THREE.MeshToonMaterial; stormMat: THREE.MeshToonMaterial; stormClouds = new THREE.Group();
  before = new THREE.Group(); after = new THREE.Group(); lab = new THREE.Group();
  crust: THREE.Mesh; flow: THREE.Mesh; fall: THREE.Mesh; fingers: THREE.Mesh;
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- chão: grama (seguindo o morro), roça do Zé com palhada, roça do Tonho pelada/com valetas
    R.add(terrain(-120, 120, -130, 60, texToon(grassTex2("#74b94c", "rgba(50,130,45,.28)", "rgba(185,225,100,.32)", "rgba(45,115,40,.5)", "rgba(185,230,115,.55)", 5, 40)), -0.01, 2));
    const palhaM = texToon(palhaTex);
    R.add(terrain(-14, -0.25, -26, -1.8, palhaM, 0.012, 0.8));          // roça do Zé no morro
    R.add(terrain(-14, 14, -2.2, 5.5, palhaM.clone(), 0.012, 0.8));        // faixa de palhada embaixo, de ponta a ponta
    const bareM = texToon(bareTex);
    this.before.add(terrain(0.25, 14, -26, -2.2, bareM, 0.014, 0.8));
    this.after.add(terrain(0.25, 14, -26, -2.2, texToon(gullyTex), 0.014, 0.8));
    // sulcos da grade (cristas morro abaixo) antes da chuva
    { const n = 26, ridge = new THREE.CylinderGeometry(0.1, 0.1, 1, 8, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1.3, 0.28, 1), im = new THREE.InstancedMesh(ridge, toon("#ffffff"), n * 12); const rc = new THREE.Color(); let k = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < n; i++) for (let s = 0; s < 12; s++) { const x = 0.6 + i * 0.52 + (rnd(i * 13 + s) - 0.5) * 0.12, z0 = -2.4 - s * 2, z1 = z0 - 2, y0 = H(x, z0), y1 = H(x, z1); e.set(Math.atan2(y1 - y0, 2), 0, 0); q.setFromEuler(e); m4.compose(V(x, (y0 + y1) / 2 + 0.0, (z0 + z1) / 2), q, V(1, 1, 2.02)); im.setColorAt(k, rc.set(['#9c6c40', '#a8784a', '#8e6038'][(i + s) % 3])); im.setMatrixAt(k++, m4); }
      im.receiveShadow = true; im.castShadow = true; this.before.add(im); }
    // depois: água barrenta parada embaixo + língua de barro na palhada do Zé
    { const mud = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mudTex, transparent: true, depthWrite: false }));
      mud.position.set(4.2, 0.075, 0.3); mud.layers.set(NOINK); mud.renderOrder = 2; this.after.add(mud);
      for (const [x, z, r] of [[2.4, -1.2, 0.7], [5.6, -0.6, 0.9], [8.5, -1.4, 0.6], [3.8, 1.4, 0.5]] as number[][]) {
        const p = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: "#8a5e36", emissive: "#3a2412", emissiveIntensity: 0.3 })); p.scale.set(1.4, 1, 0.8); p.position.set(x, 0.04, z); p.layers.set(NOINK); this.after.add(p);
      } }
    R.add(this.before, this.after); this.after.visible = false;

    // ---- palha solta e tocos de milho (instanciados) na roça do Zé
    { const stick = new THREE.BoxGeometry(1, 0.01, 0.016), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
      const pts: [number, number][] = []; for (let i = 0; pts.length < 16000 && i < 60000; i++) { const x = -14 + rnd(i * 2 + 7) * 28, z = -26 + rnd(i * 2 + 8) * 31.5; const zeHill = x < -0.3 && z < -1.8, strip = z > -2.2 && z < 5.5; if (zeHill || strip) pts.push([x, z]); }
      const im = new THREE.InstancedMesh(stick, toon("#ffffff"), pts.length);
      pts.forEach(([x, z], i) => { e.set((rnd(i + 3) - 0.5) * 0.3, rnd(i + 4) * 6.28, (rnd(i + 5) - 0.5) * 0.2); q.setFromEuler(e); m4.compose(V(x, H(x, z) + 0.03 + rnd(i) * 0.03, z), q, V(0.14 + rnd(i + 6) * 0.3, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(strawCols[i % strawCols.length])); });
      im.castShadow = true; im.receiveShadow = true; R.add(im);
      const stub = new THREE.CylinderGeometry(0.025, 0.035, 0.26, 6).translate(0, 0.13, 0), sp: [number, number][] = [];
      for (let x = -13.5; x < -0.6; x += 0.8) for (let z = -25.5; z < 5; z += 0.45) if (z < -1.8 || z > -1.2) sp.push([x + (rnd(x * 7 + z) - 0.5) * 0.1, z]);
      const is = new THREE.InstancedMesh(stub, toon("#c9a868"), sp.length);
      sp.forEach(([x, z], i) => { e.set((rnd(i) - 0.5) * 0.4, 0, (rnd(i + 1) - 0.5) * 0.4); q.setFromEuler(e); m4.compose(V(x, H(x, z), z), q, V(1, 0.6 + rnd(i + 2) * 0.8, 1)); is.setMatrixAt(i, m4); });
      is.castShadow = true; R.add(is); }

    // ---- cercas: divisa morro acima e frente da roça do Tonho
    R.add(wireFence(0, -2.2, 0, -26), wireFence(0, -2.2, 14, -2.2));
    // ---- casa do Zé com varanda, lampião, janelas acesas à noite
    const house = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true });
    house.position.set(-9.5, 0, 8.2); R.add(house);
    this.windowGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.0, 0.45), toneMapped: false, transparent: true, opacity: 0 });
    for (const x of [-4.6 * 0.3, 4.6 * 0.3]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), this.windowGlow); w.position.set(-9.5 + x, 0.3 + 2.5 * 0.52, 8.2 + 1.6 + 0.055); w.layers.set(NOINK); R.add(w); }
    { const l = lantern(); l.position.set(-9.5 + 0.9, 0.42 + 1.42, 8.2 + 1.6 + 1.4); R.add(l); this.porchLight.position.set(-9.5 + 0.9, 0.42 + 1.5, 8.2 + 1.6 + 1.6); R.add(this.porchLight);
      const bench = new THREE.Group(), bw = mapMat(grainTex("#8a5a34"), 2, 1); bench.add(M(box(1.4, 0.06, 0.38), bw, 0, 0.42, 0)); for (const sx of [-0.6, 0.6]) bench.add(M(box(0.06, 0.42, 0.34), bw, sx, 0.21, 0)); bench.add(M(box(1.4, 0.36, 0.05), bw, 0, 0.62, -0.17));
      bench.position.set(-9.5 + 0.2, 0.48, 8.2 + 1.6 + 0.3); R.add(bench); }
    R.add(hayBale().translateX(-6.6).translateZ(9.4), wheelbarrow().translateX(-6.2).translateZ(7.4), crate().translateX(-12.4).translateZ(10.4), sack().translateX(-12.0).translateZ(10.9), bucket().translateX(-7.0).translateZ(10.6));
    // casa do Tonho lá em cima do morro
    { const h2 = cottage({ w: 4.0, d: 3.0, h: 2.3, wall: "#7fa6c8", roof: "#6a4a3a", shutter: "#f2f2f2", porch: true, chimney: false }); h2.position.set(9, H(9, -29), -29); h2.rotation.y = 0.15; R.add(h2); }
    // árvores, moitas, campo
    for (const [x, z, s, c] of [[-17, 4, 1.4, "#4f9a3c"], [-16, -6, 1.3, "#5aa845"], [-17, -16, 1.4, "#f2c230"], [17, 3, 1.3, "#5aa845"], [16.5, -10, 1.4, "#4f9a3c"], [-6, 13, 1.2, "#5aa845"], [5, 12, 1.3, "#f0b72a"], [-13, 14, 1.4, "#4f9a3c"], [12, 11, 1.2, "#4f9a3c"], [-4, -33, 1.6, "#4f9a3c"], [3, -34, 1.5, "#5aa845"], [15, -30, 1.4, "#4f9a3c"], [-14, -31, 1.5, "#5aa845"]] as [number, number, number, string][]) { const tr = tree(x, z, s, c); tr.position.y = H(x, z) - 0.05; R.add(tr); }
    for (const [x, z, s] of [[-15, 1, 1.1], [15, 0, 1.2], [-2, 9, 1.0], [8, 8, 1.1], [-15.5, -12, 1.2], [15.6, -18, 1.1]] as number[][]) { const b = bush(x, z, s, x * 3 + z); b.position.y = H(x, z); R.add(b); }
    const freeFlat = (x: number, z: number) => z > 5.8 && !(x > -13 && x < -6 && z < 12) && !(Math.abs(x) < 3 && z < 14);
    R.add(meadow(900, -24, 24, 5.8, 26, freeFlat, 31, ["#62ac48", "#79bd55", "#559e40"]));
    R.add(groundDetail(-24, 24, 5.8, 26, freeFlat, 13, 1.0));
    R.add(landscape({ inner: 48, seed: 11 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#6f9fb0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#8fb4c4", 900));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    // nuvens de tempestade baixas (entram com o céu fechando)
    this.stormMat = new THREE.MeshToonMaterial({ color: "#4a5260", fog: false, transparent: true, opacity: 0 });
    for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.5 + (rnd(i + 70) - 0.5) * 2.4, r = 60 + rnd(i + 71) * 90; const c = cloud(Math.cos(a) * r, 22 + rnd(i + 72) * 14, Math.sin(a) * r - 10, 10 + rnd(i + 73) * 8, i * 7 + 300); c.traverse((o) => { if ((o as THREE.Mesh).isMesh) { (o as THREE.Mesh).material = this.stormMat; o.layers.set(NOINK); } }); this.stormClouds.add(c); }
    R.add(this.stormClouds);
    // raio (cartão) lá longe
    this.bolt = new THREE.Mesh(new THREE.PlaneGeometry(14, 56), new THREE.MeshBasicMaterial({ map: boltTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(2, 2, 2.4) }));
    this.bolt.position.set(18, 30, -90); this.bolt.layers.set(NOINK); this.bolt.visible = false; R.add(this.bolt);

    // ---- laboratório: dois blocos de solo cortado flutuando (terra pelada à esquerda, palhada à direita)
    const L = this.lab; L.position.copy(LAB);
    const gm = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
    const blk = (cx: number, palha: boolean) => {
      const face = new THREE.MeshToonMaterial({ map: soilFace(palha), gradientMap: gm });
      const top = new THREE.MeshToonMaterial({ map: soilTop(!palha), gradientMap: gm });
      const side = toon("#5e3a20");
      const b = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), [side, side, top, side, face, side]); b.position.set(cx, 0, 0); b.castShadow = true; b.receiveShadow = true; L.add(b);
      if (palha) {
        const stick = new THREE.BoxGeometry(1, 0.012, 0.018), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
        const im = new THREE.InstancedMesh(stick, toon("#ffffff"), 520);
        for (let i = 0; i < 520; i++) { e.set((rnd(i + 3) - 0.5) * 0.3, rnd(i + 4) * 6.28, (rnd(i + 5) - 0.5) * 0.2); q.setFromEuler(e); const sx = 0.18 + rnd(i + 6) * 0.3; m4.compose(V(cx + (rnd(i * 2) - 0.5) * (BW - 0.3), BH / 2 + 0.015 + (i % 4) * 0.018, (rnd(i * 2 + 1) - 0.5) * (BD - 0.25)), q, V(sx, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(strawCols[i % strawCols.length])); }
        im.castShadow = true; L.add(im);
      }
      return b;
    };
    blk(A_X, false); blk(B_X, true);
    // crosta (tampa os buraquinhos), lâmina de enxurrada e cachoeirinha de barro na beira esquerda do bloco pelado
    this.crust = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.02, BD - 0.02).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: crustTex, transparent: true, opacity: 0, gradientMap: gm }));
    this.crust.position.set(A_X, BH / 2 + 0.004, 0); this.crust.layers.set(NOINK); L.add(this.crust);
    this.flow = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.04, BD - 0.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: flowTex, transparent: true, opacity: 0, depthWrite: false }));
    this.flow.position.set(A_X, BH / 2 + 0.01, 0); this.flow.layers.set(NOINK); L.add(this.flow);
    const fallTex = flowTex.clone(); fallTex.needsUpdate = true; fallTex.center.set(0.5, 0.5); fallTex.rotation = Math.PI / 2; fallTex.repeat.set(1, 2);
    this.fall = new THREE.Mesh(new THREE.PlaneGeometry(BD - 0.1, BH + 0.6).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    this.fall.position.set(A_X - BW / 2 - 0.02, -0.25, 0); this.fall.layers.set(NOINK); L.add(this.fall);
    const fg = new THREE.PlaneGeometry(BW - 0.12, BH - 0.06); fg.translate(0, -(BH - 0.06) / 2, 0);
    this.fingers = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: fingersTex, transparent: true, depthWrite: false }));
    this.fingers.position.set(B_X, BH / 2 - 0.03, BD / 2 + 0.006); this.fingers.scale.y = 0.001; this.fingers.layers.set(NOINK); L.add(this.fingers);
    R.add(L);
  }
  /** aplica a luz do momento; flash de raio 0..1 */
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, o: { storm: number; flash: number; after: boolean; porch: number; night: boolean }) {
    this.sky.position.copy(cam.position);
    const f = o.flash;
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top).lerp(new THREE.Color("#8a96c8"), f * 0.8);
    (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor).lerp(new THREE.Color("#d8e0ff"), f * 0.8);
    this.fog.color.set(L.fog).lerp(new THREE.Color("#9aa6d0"), f * 0.6); this.fog.near = L.fogN; this.fog.far = L.fogF + f * 200;
    const d = V(...L.sunDir).normalize();
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI + f * 1.5;
    this.sun.position.copy(look).addScaledVector(d, 60); this.sun.target.position.copy(look);
    this.fill.intensity = L.fillI; this.fill.position.copy(look).addScaledVector(V(-d.x, 0.35, -d.z), 40); this.fill.target.position.copy(look);
    this.hemi.color.set(L.hemiS).lerp(new THREE.Color("#c8d4ff"), f); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI + f * 2.2;
    if (this.cloudMat) this.cloudMat.color.set(L.cloud);
    this.stormMat.opacity = o.storm; this.stormMat.color.set(o.night ? "#1c2130" : "#4a5260").lerp(new THREE.Color("#9aa4d8"), f);
    this.stormClouds.visible = o.storm > 0.01;
    this.bolt.visible = f > 0.5;
    this.before.visible = !o.after; this.after.visible = o.after;
    this.porchLight.intensity = 6 * o.porch; this.windowGlow.opacity = o.porch;
    const sc = this.sun.shadow.camera, Rr = 16; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 150; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
