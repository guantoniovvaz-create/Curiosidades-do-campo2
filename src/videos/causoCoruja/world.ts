// "Agouro ou ajuda?" (Causos do Zé — "teimoso que tinha razão", 11/12/2026) — mundo do episódio.
// Terreiro do Seu Zé: paiol vermelho com a casinha da coruja no alto e a escada encostada (x < 1.6); cerca de estacas;
// paiol azul do Tonho (x > 1.6); estrada de terra da vila na frente (z = 4.6); casa do Zé, milharal e pasto atrás.
// Longe dali, dois "interiores" de paiol (sacos, milho, luz entrando): o do Zé (x = 40) e o do Tonho (x = 55).
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, picketFence, sack, crate, barrel, bucket, hayBale, lantern } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat, cornPlant } from "../formigas/detail";
import { fillLight, lightShafts } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** marcas do mundo */
export const ZP = V(-3, 0, -3), TP = V(5.6, 0, -3.6), HOUSE = V(-10.2, 0, -2.6);
export const ZP_FRONT = -1.25, TP_FRONT = TP.z + 2.5 * 0.62;
export const OWLBOX = V(-1.9, 1.95, ZP_FRONT + 0.2);          // centro da casinha
export const HOLE = V(OWLBOX.x, OWLBOX.y + 0.04, OWLBOX.z + 0.19); // buraco (virado para +z)
export const ROAD_Z = 4.6;
export const INT_Z = V(40, 0, 0), INT_T = V(55, 0, 0);          // interiores dos paiois

// ---------------- desenhos 2D (cartões)
const INK = "#241726";
const ink = (g: CanvasRenderingContext2D, w = 7) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); };
const BUFF = "#d9a560", BUFFD = "#b07c3e", WHITE = "#fbf6ec";
/** suindara: 0 pousada, 1 pousada piscando/virando, 2 gritando, 3 voo asa alta, 4 voo asa baixa, 5 voo com rato, 6 só a cara no buraco */
const owlTex = (f: number) => canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const fly = f >= 3 && f <= 5, cx = 256;
  const wing = (s: number, up: boolean) => { g.beginPath(); g.moveTo(cx + s * 50, 250); g.bezierCurveTo(cx + s * 150, up ? 90 : 260, cx + s * 230, up ? 60 : 300, cx + s * 250, up ? 120 : 340);
    g.bezierCurveTo(cx + s * 200, up ? 170 : 330, cx + s * 140, up ? 220 : 320, cx + s * 60, 320); g.closePath(); g.fillStyle = BUFF; g.fill(); ink(g, 9);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + s * (110 + k * 32), up ? 150 + k * 12 : 300, 6, 0, 7); g.fillStyle = "#7a5a3a"; g.fill(); } };
  if (fly) { wing(-1, f === 3); wing(1, f === 3); }
  if (f === 2) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 60, 230); g.quadraticCurveTo(cx + s * 150, 200, cx + s * 170, 320); g.quadraticCurveTo(cx + s * 110, 330, cx + s * 70, 330); g.closePath(); g.fillStyle = BUFF; g.fill(); ink(g, 9); } }
  if (f !== 6) {
    // corpo: peito branco pintadinho
    egg(g, cx, 330, 92, 130); g.fillStyle = BUFF; g.fill(); ink(g, 10);
    egg(g, cx, 352, 64, 100); g.fillStyle = WHITE; g.fill();
    for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(cx - 40 + (i % 4) * 26 + (Math.floor(i / 4) % 2) * 12, 300 + Math.floor(i / 4) * 30, 3.5, 0, 7); g.fillStyle = "#8a6a4a"; g.fill(); }
    if (!fly) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 22, 450); g.lineTo(cx + s * 28, 492); ink(g, 12); g.strokeStyle = "#d8c8b0"; g.lineWidth = 7; g.stroke(); }
  }
  if (f === 5) { // rato pendurado nas garras
    g.save(); g.translate(cx + 10, 470); g.rotate(0.25); egg(g, 0, 0, 34, 18); g.fillStyle = "#7a6a62"; g.fill(); ink(g, 6);
    egg(g, 30, -4, 14, 10); g.fill(); ink(g, 5); g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-70, 20, -80, -10); ink(g, 5); g.strokeStyle = "#e0a0a0"; g.lineWidth = 3; g.stroke(); g.restore();
  }
  // cabeça e o rosto em coração
  const hy = f === 6 ? 300 : 175, tilt = f === 1 ? 0.18 : 0;
  g.save(); g.translate(cx, hy); g.rotate(tilt);
  egg(g, 0, 0, 98, 88); g.fillStyle = BUFF; g.fill(); ink(g, 10);
  g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(-30, -92, -102, -70, -86, -4); g.bezierCurveTo(-76, 46, -26, 70, 0, 92); g.bezierCurveTo(26, 70, 76, 46, 86, -4); g.bezierCurveTo(102, -70, 30, -92, 0, -48); g.closePath();
  g.fillStyle = WHITE; g.fill(); ink(g, 7);
  g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 30); g.strokeStyle = "rgba(200,160,110,.6)"; g.lineWidth = 6; g.stroke();
  const shut = f === 1;
  for (const s of [-1, 1]) {
    if (shut) { g.beginPath(); g.moveTo(s * 52, 0); g.quadraticCurveTo(s * 38, 10, s * 24, 0); ink(g, 8); }
    else { egg(g, s * 38, -2, 19, 22); g.fillStyle = "#120c10"; g.fill(); g.beginPath(); g.arc(s * 38 + 6, -9, 6, 0, 7); g.fillStyle = "#fff"; g.fill(); }
  }
  if (f === 2) { g.beginPath(); g.moveTo(-16, 30); g.lineTo(16, 30); g.lineTo(0, 74); g.closePath(); g.fillStyle = "#5a1a1a"; g.fill(); ink(g, 5); g.beginPath(); g.moveTo(-12, 28); g.lineTo(12, 28); g.lineTo(0, 42); g.closePath(); g.fillStyle = "#e8c8a0"; g.fill(); ink(g, 4); }
  else { g.beginPath(); g.moveTo(-9, 22); g.lineTo(9, 22); g.lineTo(0, 48); g.closePath(); g.fillStyle = "#e8c8a0"; g.fill(); ink(g, 4); }
  g.restore();
});
/** filhote: bola de penugem branca; 0 quieto, 1 chiando (bico aberto) */
const chickTex = (f: number) => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, r = 92 + (i % 2 ? 10 : 0); const x = 128 + Math.cos(a) * r * 0.9, y = 140 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fillStyle = "#f6f0e6"; g.fill(); ink(g, 7);
  g.beginPath(); g.moveTo(128, 100); g.bezierCurveTo(104, 70, 56, 92, 66, 136); g.bezierCurveTo(74, 170, 108, 186, 128, 198); g.bezierCurveTo(148, 186, 182, 170, 190, 136); g.bezierCurveTo(200, 92, 152, 70, 128, 100); g.closePath(); g.fillStyle = "#fffdf8"; g.fill(); ink(g, 4);
  for (const s of [-1, 1]) { egg(g, 128 + s * 26, 132, 10, 12); g.fillStyle = "#120c10"; g.fill(); }
  if (f) { g.beginPath(); g.moveTo(118, 158); g.lineTo(138, 158); g.lineTo(128, 186); g.closePath(); g.fillStyle = "#6a2020"; g.fill(); ink(g, 4); }
  else { g.beginPath(); g.moveTo(121, 152); g.lineTo(135, 152); g.lineTo(128, 172); g.closePath(); g.fillStyle = "#e0c8a8"; g.fill(); ink(g, 3); }
});
/** rato de lado (cabeça para +x), 2 quadros de corrida; 2 = rato roendo (sentado) */
const ratTex = (f: number) => canvasTex(256, 128, (g) => {
  g.clearRect(0, 0, 256, 128); const C = "#7c6e66";
  g.beginPath(); g.moveTo(70, 80); g.bezierCurveTo(30, 90, 20, 60, 4, 70); ink(g, 6); g.strokeStyle = "#e3a3a3"; g.lineWidth = 4; g.stroke();
  for (const [x, d] of [[100, f === 1 ? 8 : -8], [160, f === 1 ? -8 : 8]]) { g.beginPath(); g.moveTo(x, 96); g.lineTo(x + d, 118); ink(g, 9); }
  if (f === 2) { egg(g, 120, 70, 50, 40, -0.6); } else egg(g, 120, 80, 62, 32);
  g.fillStyle = C; g.fill(); ink(g, 7);
  const hx = f === 2 ? 160 : 182, hy = f === 2 ? 38 : 70;
  egg(g, hx, hy, 34, 24, f === 2 ? -0.5 : 0); g.fillStyle = C; g.fill(); ink(g, 6);
  egg(g, hx - 14, hy - 24, 14, 16); g.fillStyle = "#e3a3a3"; g.fill(); ink(g, 5);
  g.beginPath(); g.arc(hx + 6, hy - 6, 5, 0, 7); g.fillStyle = "#111"; g.fill();
  g.beginPath(); g.arc(hx + 32, hy + 2, 5, 0, 7); g.fillStyle = "#e88"; g.fill();
  if (f === 2) { egg(g, hx + 30, hy + 26, 12, 16); g.fillStyle = "#f2cf4a"; g.fill(); ink(g, 4); }
});
/** gato gordo dormindo (deitado, enrolado) com os "zzz" */
const fatCatTex = canvasTex(512, 256, (g) => {
  g.clearRect(0, 0, 512, 256); const C = "#9a9a9e", D = "#6c6c72"; /* o mesmo gato cinza rajado da porta do Tonho */
  egg(g, 250, 170, 190, 78); g.fillStyle = C; g.fill(); ink(g, 10);
  for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(140 + k * 50, 100); g.quadraticCurveTo(150 + k * 50, 130, 140 + k * 50, 150); g.strokeStyle = D; g.lineWidth = 10; g.stroke(); }
  g.beginPath(); g.moveTo(80, 200); g.bezierCurveTo(60, 250, 300, 260, 330, 230); ink(g, 26); g.strokeStyle = C; g.lineWidth = 16; g.stroke();
  egg(g, 400, 150, 72, 60); g.fillStyle = C; g.fill(); ink(g, 9);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(400 + s * 26, 104); g.lineTo(400 + s * 52, 70); g.lineTo(400 + s * 58, 118); g.closePath(); g.fillStyle = C; g.fill(); ink(g, 7); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(400 + s * 32, 106); g.lineTo(400 + s * 49, 82); g.lineTo(400 + s * 52, 112); g.closePath(); g.fillStyle = "#f2a9b6"; g.fill(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(400 + s * 34, 148); g.quadraticCurveTo(400 + s * 22, 160, 400 + s * 10, 148); ink(g, 6); }
  egg(g, 400, 172, 8, 6); g.fillStyle = "#e86e78"; g.fill();
  g.font = "900 54px sans-serif"; g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 8; for (const [x, y, s] of [[440, 60, 1], [480, 24, 0.75]]) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeText("z", 0, 0); g.fillText("z", 0, 0); g.restore(); }
});
/** sabugo roído e milho */
const cobMat = toon("#e8c878"), gnawMat = toon("#c49a62"), grainMat = toon("#f2c23a");

// ---------------- adereços
const owlBox = () => {
  const g = new THREE.Group(), wood = mapMat(grainTex("#a8784a"), 1, 1), dark = toon("#120a06");
  g.add(M(box(0.42, 0.42, 0.34), wood, 0, 0, 0));
  for (const s of [-1, 1]) { const r = M(box(0.28, 0.035, 0.42), mapMat(grainTex("#6a4632"), 1, 1), s * 0.12, 0.26, 0.02); r.rotation.z = -s * 0.6; g.add(r); }
  const h = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), dark); h.position.set(0, 0.04, 0.172); g.add(h);
  g.add(M(box(0.44, 0.03, 0.14), wood, 0, -0.2, 0.2)); // poleiro (a coruja e os filhotes pisam nele)
  return g;
};
/** escada encostada embaixo da casinha: z do degrau na altura y (o topo inclina para a parede) */
export const LADDER_Z0 = ZP_FRONT + 0.62, LADDER_TILT = 0.3;
export const ladderZ = (y: number) => LADDER_Z0 - Math.tan(LADDER_TILT) * y;
const ladder = (h: number) => {
  const g = new THREE.Group(), w = mapMat(grainTex("#9a7048"), 1, 2);
  for (const s of [-1, 1]) g.add(M(box(0.05, h, 0.05), w, s * 0.2, h / 2, 0));
  for (let k = 0; k < Math.floor(h / 0.3); k++) g.add(M(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 6).rotateZ(Math.PI / 2), w, 0, 0.25 + k * 0.3, 0));
  return g;
};
const ratTrap = () => { const g = new THREE.Group(); g.add(M(box(0.26, 0.025, 0.12), mapMat(grainTex("#c09060"), 1, 1), 0, 0.012, 0)); const wire = toon("#9a9aa2");
  g.add(M(new THREE.TorusGeometry(0.06, 0.006, 5, 16, Math.PI).rotateY(Math.PI / 2), wire, 0.02, 0.026, 0)); g.add(M(box(0.03, 0.015, 0.03), toon("#f2d24a"), -0.07, 0.03, 0)); return g; };
const poison = () => { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), toon("#c8302a"), 0, 0.08, 0)); g.add(M(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 12), toon("#f4f0e4"), 0, 0.09, 0)); return g; };
const cornPile = (n: number, seed: number, gnawed: boolean) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = rnd(seed + i) * 6.28, r = Math.sqrt(rnd(seed + i + 50)) * 0.7, y = 0.04 + (0.7 - r) * 0.35 * rnd(seed + i + 9);
    const c = M(new THREE.CylinderGeometry(gnawed ? 0.022 : 0.045, gnawed ? 0.02 : 0.04, 0.2, 7).rotateZ(Math.PI / 2), gnawed ? gnawMat : cobMat, Math.cos(a) * r, y, Math.sin(a) * r * 0.6);
    c.rotation.y = rnd(seed + i + 3) * 3; g.add(c); }
  if (gnawed) for (let i = 0; i < 90; i++) g.add(M(new THREE.SphereGeometry(0.014, 5, 4), grainMat, (rnd(seed + i * 2) - 0.5) * 2.4, 0.01, (rnd(seed + i * 2 + 1) - 0.5) * 1.4, false));
  return g;
};
const torn = (col: string) => { const s = sack(col); s.scale.set(1.1, 0.55, 1.1); s.rotation.z = 0.3; return s; };

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number] };
export const LIGHTS: Record<"day" | "golden" | "dusk" | "night", LightState> = {
  day: { top: "#3f8ee0", hor: "#cfe6f6", fog: "#c4dcef", fogN: 60, fogF: 480, sun: "#fff2d8", sunI: 2.1, sunDir: [0.45, 0.85, 0.55], hemiS: "#d6e8ff", hemiG: "#a08a64", hemiI: 0.95, fillI: 0.4, cloud: "#ffffff", tint: [1, 1, 1] },
  golden: { top: "#4a78c0", hor: "#ffd49a", fog: "#f0c898", fogN: 50, fogF: 420, sun: "#ffc070", sunI: 2.2, sunDir: [0.85, 0.35, 0.55], hemiS: "#ffd9b0", hemiG: "#8a6a44", hemiI: 0.85, fillI: 0.3, cloud: "#ffe0c0", tint: [1, 0.93, 0.82] },
  dusk: { top: "#2a2a5a", hor: "#e0785a", fog: "#7a5a70", fogN: 25, fogF: 200, sun: "#ff9a6a", sunI: 1.3, sunDir: [0.9, 0.25, -0.3], hemiS: "#9a88c0", hemiG: "#4a3830", hemiI: 0.8, fillI: 0.2, cloud: "#c0788a", tint: [0.85, 0.74, 0.8] },
  night: { top: "#03060f", hor: "#18264a", fog: "#101c30", fogN: 14, fogF: 110, sun: "#8aa4e0", sunI: 0.85, sunDir: [-0.4, 0.7, 0.6], hemiS: "#5a6a98", hemiG: "#1e1c1a", hemiI: 0.8, fillI: 0.08, cloud: "#1a2030", tint: [0.5, 0.56, 0.78] },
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

export type Bill = { x: number; y: number; z: number; f: number; s?: number; flip?: boolean };
export type WorldState = {
  night: number; t: number; owl: Bill | null; owl2: Bill | null; chicks: number; hiss: boolean; rats: Bill[]; cat: boolean; intLight: number;
  lantern: number; lanternPos: THREE.Vector3; houseLit: number; harvest: number;
};

export class CorujaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520);
  moon: THREE.Mesh; stars: THREE.Points; cloudMat?: THREE.MeshToonMaterial;
  owlTex = [0, 1, 2, 3, 4, 5, 6].map(owlTex); chickTex = [chickTex(0), chickTex(1)]; ratTex = [ratTex(0), ratTex(1), ratTex(2)];
  owls: THREE.Mesh[] = []; chicks: THREE.Mesh[] = []; rats: THREE.Mesh[] = []; cat: THREE.Mesh;
  intLights: THREE.PointLight[] = []; shafts: THREE.Object3D[] = [];
  lamp = lantern(); lampLight = new THREE.PointLight("#ffb050", 0, 9, 1.4);
  windowGlow: THREE.MeshBasicMaterial; corn: THREE.Group[] = [];
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- chão, estrada, terreiro
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), grassM); gr.receiveShadow = true; R.add(gr);
    const dirt = canvasTex(512, 512, (g) => { g.fillStyle = "#b08a5e"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = ["#9a7448", "#c49e70", "#8a6440", "#d0ac80"][i % 4]; g.beginPath(); g.arc(rnd(i + 3) * 512, rnd(i + 5) * 512, 1 + rnd(i) * 4, 0, 7); g.fill(); } }, [20, 1]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 1.8).rotateX(-Math.PI / 2), texToon(dirt)); road.position.set(0, 0.03, ROAD_Z); (road.material as THREE.Material).polygonOffset = true; (road.material as THREE.Material).polygonOffsetFactor = -2; (road.material as THREE.Material).polygonOffsetUnits = -4; road.receiveShadow = true; R.add(road);
    const yardT = canvasTex(512, 512, (g) => { g.fillStyle = "#a8845a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { g.fillStyle = ["#94703e", "#bc9a6c", "#7c5e3a"][i % 3]; g.beginPath(); g.arc(rnd(i + 30) * 512, rnd(i + 31) * 512, 1 + rnd(i) * 3, 0, 7); g.fill(); } for (let i = 0; i < 40; i++) { const x = rnd(i + 70) * 512, y = rnd(i + 71) * 512, r = 30 + rnd(i) * 50; const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, "rgba(90,150,60,.5)"); gg.addColorStop(1, "rgba(90,150,60,0)"); g.fillStyle = gg; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, [3, 3]);
    for (const [x, z, sx, sz] of [[-3, -0.2, 7, 3.4], [5.6, -0.9, 6, 3.2]] as number[][]) { const y = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), texToon(yardT)); y.scale.set(sx / 2, 1, sz / 2); y.position.set(x, 0.02, z); y.receiveShadow = true; const ym = y.material as THREE.Material; ym.polygonOffset = true; ym.polygonOffsetFactor = -1; ym.polygonOffsetUnits = -2; R.add(y); }

    // ---- paiol do Zé (vermelho) com a casinha da coruja e a escada
    { const b = barn("#b8392e"); b.scale.setScalar(0.7); b.rotation.y = Math.PI / 2; b.position.copy(ZP); R.add(b);
      const ob = owlBox(); ob.position.copy(OWLBOX); R.add(ob);
      const la = ladder(1.75); la.position.set(OWLBOX.x, 0, LADDER_Z0); la.rotation.x = -LADDER_TILT; R.add(la);
      R.add(sack().translateX(-4.6).translateZ(-0.7), sack("#cdb68a").translateX(-4.2).translateZ(-0.55), crate(0.45).translateX(-0.4).translateZ(-0.9));
      R.add(hayBale().translateX(-5.6).translateZ(-0.2)); }
    // ---- paiol do Tonho (azul), ratoeira e veneno na porta
    { const b = barn("#4f7aa0"); b.scale.setScalar(0.62); b.rotation.y = Math.PI / 2; b.position.copy(TP); R.add(b);
      const tr = ratTrap(); tr.position.set(TP.x - 0.55, 0, TP_FRONT + 0.45); tr.rotation.y = 0.3; R.add(tr);
      const tr2 = ratTrap(); tr2.position.set(TP.x + 0.7, 0, TP_FRONT + 0.35); tr2.rotation.y = -0.4; R.add(tr2);
      const po = poison(); po.position.set(TP.x - 0.2, 0, TP_FRONT + 0.5); R.add(po);
      R.add(barrel().translateX(TP.x + 1.6).translateZ(TP_FRONT + 0.3), bucket().translateX(TP.x - 1.4).translateZ(TP_FRONT + 0.5)); }
    // ---- cercas
    R.add(picketFence(1.6, -8, 1.6, 3.4, 0.95, "#e8e0cc"), picketFence(-14, 3.6, 12, 3.6, 0.8, "#efe8d6"));
    // ---- casa do Zé (janela acende à noite)
    { const h = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); h.position.copy(HOUSE); R.add(h);
      this.windowGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.0, 0.45), toneMapped: false, transparent: true, opacity: 0 });
      for (const x of [-4.6 * 0.3, 4.6 * 0.3]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), this.windowGlow); w.position.set(HOUSE.x + x, 0.3 + 2.5 * 0.52, HOUSE.z + 1.6 + 0.06); w.layers.set(NOINK); R.add(w); } }
    { const h2 = cottage({ w: 4.0, d: 3.0, h: 2.3, wall: "#f0c8a0", roof: "#6a4a3a", shutter: "#3a7a4a", porch: true, chimney: false }); h2.position.set(-1, 0, 9.5); h2.rotation.y = Math.PI; R.add(h2);
      const h3 = cottage({ w: 3.6, d: 2.8, h: 2.2, wall: "#a8c8e0", roof: "#b8453a", shutter: "#f2f2f2", porch: false, chimney: true }); h3.position.set(7.5, 0, 9.8); h3.rotation.y = Math.PI; R.add(h3);
      const h4 = cottage({ w: 4.0, d: 3.0, h: 2.3, wall: "#e0d0a0", roof: "#7a3a2a", shutter: "#8a3a2a", porch: true, chimney: false }); h4.position.set(13.5, 0, -1); h4.rotation.y = -Math.PI / 2; R.add(h4); }
    // ---- milharal atrás (fica dourado na colheita)
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const c = cornPlant(i * 7 + j, 1.6 + rnd(i + j * 9) * 0.3); c.position.set(-9 + i * 2.1 + rnd(i * 3 + j) * 0.6, 0, -9.5 - j * 1.1); this.corn.push(c); R.add(c); }
    for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) { const c = cornPlant(i * 5 + j + 99, 1.7); c.position.set(-20 + i * 2.1, 0, -14 - j * 1.4); this.corn.push(c); R.add(c); }
    // ---- árvores, moitas, campo
    for (const [x, z, s, c] of [[-15, -6, 1.5, "#3f8a3c"], [-14, 5, 1.4, "#4a9a45"], [11, -8, 1.4, "#3f8a3c"], [17, 2, 1.5, "#4a9a45"], [-6, -20, 1.6, "#3f8a3c"], [6, -21, 1.5, "#4a9a45"], [-20, -14, 1.4, "#3f8a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-7.2, -5.6, 1.0], [9.6, -5.5, 1.1], [-13, 1.2, 1.0], [3.6, -6.4, 0.9], [11, 6.4, 1.0]] as number[][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => Math.abs(z - ROAD_Z) > 1.2 && !(x > -13 && x < 9.5 && z > -6.5 && z < 3.7) && !(x > -4 && x < 10 && z > 7.5 && z < 12) && !(z < -8.8 && z > -18 && x > -21 && x < 22);
    R.add(meadow(900, -24, 24, -24, 16, free, 41, ["#5aa042", "#6cb050", "#4e9238"]));
    R.add(groundDetail(-16, 16, -8, 3.4, (x, z) => !(x > -5.6 && x < -0.4 && z > -5.2 && z < 0.4) && !(x > 3.2 && x < 8.2 && z > -5.6 && z < -0.2) && !(x > -13 && x < -7.4 && z > -4.6 && z < 0.5) && Math.abs(x - 1.6) > 0.3, 17, 0.6));
    R.add(landscape({ inner: 44, seed: 13 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    // ---- lua (atrás do paiol do Zé, para a silhueta da coruja) e estrelas
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false, toneMapped: false, transparent: true }));
    this.moon.position.set(-60, 120, -400); this.moon.lookAt(0, 0, 0); this.moon.layers.set(NOINK); R.add(this.moon);
    { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i + 1) * Math.PI * 2, e = 0.12 + rnd(i + 2) * 1.3; p[i * 3] = Math.cos(a) * Math.cos(e) * 600; p[i * 3 + 1] = Math.sin(e) * 600; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 600; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6e0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    { const bw = mapMat(grainTex("#8a5a34"), 2, 1), st = new THREE.Group(); st.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), bw, 0, 0.42, 0)); for (let k = 0; k < 3; k++) { const a = k * 2.1; st.add(M(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 5), bw, Math.cos(a) * 0.13, 0.21, Math.sin(a) * 0.13)); }
      st.position.set(HOUSE.x + 1.2, 0, HOUSE.z + 3.82); R.add(st); }
    // ---- lampião (Zé na varanda à noite)
    this.lampLight.castShadow = false; R.add(this.lamp, this.lampLight);

    // ---- interiores dos paiois: piso de tábua, 3 paredes, teto, sacos, milho, luz entrando pelas frestas
    for (const [P, gnawed] of [[INT_Z, false], [INT_T, true]] as [THREE.Vector3, boolean][]) {
      const g = new THREE.Group(); g.position.copy(P); R.add(g);
      const plank = mapMat(grainTex(gnawed ? "#8a6a4a" : "#9a7650"), 4, 3), wall = mapMat(grainTex(gnawed ? "#5a7a96" : "#a8443a"), 5, 2);
      g.add(M(box(6, 0.1, 5), plank, 0, -0.035, 0)); /* piso 1,5 cm acima da grama: sem briga de profundidade com o chão de fora */
      g.add(M(box(6, 3.2, 0.1), wall, 0, 1.6, -2.4)); for (const s of [-1, 1]) g.add(M(box(0.1, 3.2, 5), wall, s * 3, 1.6, 0));
      g.add(M(box(6.2, 0.1, 5.2), plank, 0, 3.2, 0));
      for (let k = 0; k < 5; k++) g.add(M(box(0.12, 0.12, 5), mapMat(grainTex("#6a4a32"), 1, 3), -2.4 + k * 1.2, 3.05, 0));
      const sh = lightShafts(4, 5, 3.1, gnawed ? 7 : 3); sh.position.set(0, 0, -0.6); g.add(sh); this.shafts.push(sh);
      const pl = new THREE.PointLight("#ffd8a0", 0, 9, 1.2); pl.position.set(0.4, 2.4, 1.2); g.add(pl); this.intLights.push(pl);
      if (!gnawed) { // sacos inteiros enfileirados e milho bom
        for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const s = sack(["#d8c39a", "#cdb68a", "#e0cca4"][(i + j) % 3]); s.position.set(-2.4 + i * 0.6 + j * 0.3, j * 0.48, -1.9 + j * 0.15); s.rotation.y = rnd(i * 3 + j) * 0.6; g.add(s); }
        for (let i = 0; i < 6; i++) { const s = sack(["#e0cca4", "#d8c39a"][i % 2]); s.position.set(-2.6 + i * 0.5, 0, -0.9 + (i % 2) * 0.2); g.add(s); }
        const c = cornPile(70, 5, false); c.position.set(1.6, 0, -0.6); g.add(c); g.add(crate(0.5).translateX(2.3).translateZ(0.6));
      } else { // sacos furados, sabugo roído, milho espalhado
        for (let i = 0; i < 6; i++) { const s = torn(["#c8b088", "#b8a07a"][i % 2]); s.position.set(-2.4 + i * 0.75, 0, -1.8 + (i % 2) * 0.3); g.add(s); }
        for (let i = 0; i < 3; i++) { const s = sack("#c8b088"); s.position.set(-0.2 + i * 0.62, 0, -0.95); g.add(s); }
        const c = cornPile(90, 9, true); c.position.set(0.8, 0, 0.1); g.add(c);
        const c2 = cornPile(50, 19, true); c2.position.set(-1.8, 0, 0.3); g.add(c2);
        g.add(ratTrap().translateX(2.0).translateZ(0.9), poison().translateX(2.4).translateZ(0.4));
      }
    }
    // gato gordo dormindo em cima de um saco no paiol do Tonho
    this.cat = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45).translate(0, 0.2, 0), new THREE.MeshBasicMaterial({ map: fatCatTex, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.cat.position.set(INT_T.x + 0.42, 0.25, INT_T.z - 0.62);
    { /* saco deitado, achatado, servindo de cama: o gato fica com a barriga encostada nele, não no ar */
      const bed = M(new THREE.SphereGeometry(0.3, 16, 10), toon("#c8b088"), INT_T.x + 0.42, 0.13, INT_T.z - 0.72); bed.scale.set(1.55, 0.55, 1.1); R.add(bed); } this.cat.layers.set(NOINK); this.cat.renderOrder = 1; R.add(this.cat);

    // ---- cartões animados: 2 corujas, 5 filhotes, 24 ratos
    const card = (w: number, h: number, ty: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, ty, 0), new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; R.add(m); return m; };
    for (let i = 0; i < 2; i++) this.owls.push(card(0.62, 0.62, 0.29));
    for (let i = 0; i < 5; i++) this.chicks.push(card(0.17, 0.17, 0.07));
    for (let i = 0; i < 24; i++) this.rats.push(card(0.26, 0.13, 0.055));
  }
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
    this.windowGlow.opacity = s.houseLit;
    for (const l of this.intLights) l.intensity = 6 * s.intLight;
    for (const sh of this.shafts) sh.visible = s.intLight > 0.3;
    // milho dourado na colheita
    for (const c of this.corn) c.traverse((o) => { const m0 = (o as THREE.Mesh).material as THREE.MeshToonMaterial | undefined, m = m0 && m0.side === THREE.DoubleSide ? m0 : undefined; if (m && m.color && !o.userData.c0) o.userData.c0 = m.color.clone(); if (m && o.userData.c0) m.color.copy(o.userData.c0 as THREE.Color).lerp(new THREE.Color("#d8b25a"), s.harvest * 0.75); });
    const tint = L.tint, face = (m: THREE.Mesh) => { m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0); };
    const put = (m: THREE.Mesh, b: Bill | null | undefined, tex: THREE.Texture) => {
      m.visible = !!b; if (!b) return; const mt = m.material as THREE.MeshBasicMaterial; if (mt.map !== tex) { mt.map = tex; mt.needsUpdate = true; }
      mt.color.setRGB(...tint.map((v) => Math.min(1, v * 1.2)) as [number, number, number]);
      m.position.set(b.x, b.y, b.z); face(m); m.scale.set((b.flip ? -1 : 1) * (b.s ?? 1), b.s ?? 1, 1);
    };
    put(this.owls[0], s.owl, this.owlTex[s.owl?.f ?? 0]); put(this.owls[1], s.owl2, this.owlTex[s.owl2?.f ?? 0]);
    // filhotes: 4 em pé no poleiro, dos dois lados da mãe, e 1 espiando no buraco
    const CH = [[-0.17, 0.215, 0.62], [-0.095, 0.235, 0.56], [0.095, 0.235, 0.58], [0.17, 0.215, 0.64]];
    this.chicks.forEach((m, i) => put(m, i < s.chicks ? (i < 4 ? { x: HOLE.x + CH[i][0], y: OWLBOX.y - 0.185, z: OWLBOX.z + CH[i][1], f: 0, s: CH[i][2] } : { x: HOLE.x, y: HOLE.y - 0.06, z: HOLE.z + 0.006, f: 0, s: 0.5 }) : null, this.chickTex[s.hiss && Math.floor(s.t * 6 + i * 1.7) % 2 ? 1 : 0]));
    this.rats.forEach((m, i) => { const b = s.rats[i]; put(m, b, this.ratTex[b ? b.f : 0]); });
    this.cat.visible = s.cat; face(this.cat); (this.cat.material as THREE.MeshBasicMaterial).color.setRGB(...tint);
    // lampião
    const lp = s.lanternPos; this.lamp.visible = s.lantern > 0.01; this.lamp.position.copy(lp);
    ((this.lamp.children[2] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setRGB(0.25 + 1.35 * s.lantern, 0.2 + 0.95 * s.lantern, 0.12 + 0.38 * s.lantern);
    this.lampLight.intensity = 7 * s.lantern * (0.93 + 0.07 * Math.sin(s.t * 23)); this.lampLight.position.set(lp.x, lp.y + 0.14, lp.z); this.lampLight.visible = s.lantern > 0.01;
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 150; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
