// Chiqueiro do Bolota (episódio "Não tire a lama"), estilo 2D com o acabamento do GUIA DE ESTILO (07/12/2026):
// mundo 3D cheio (nenhuma superfície vazia), texto dentro da cena (placa do chiqueiro, termômetro), luz que muda no
// mesmo plano (meio-dia -> tarde de calor), feixes de luz com poeira no telheiro, neblina de calor ao fundo.
// Longe dali, embaixo do chão, o "estúdio": fundo escuro com luz de recorte, onde ficam o raio-X do porco e o corte
// em seção da pele (água × lama).
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, crate, sack, hayBale, barrel, bucket, telhaRoof, milkCan, wheelbarrow } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat, cornPlant } from "../formigas/detail";
import { fillLight, ao, lightShafts, trough } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const at = (o: THREE.Object3D, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// ---------------- marcas do chiqueiro
export const MUD = V(-0.2, 0, -0.4);          // centro do lamaçal
export const MUD_R = [1.55, 1.05];
export const ZE = [-1.9, 0.85], GUS = [-0.55, 1.25];
export const PIG0 = V(-0.25, 0, -0.35);       // o Bolota chafurdando (gancho e loop)
export const TAP = V(-3.35, 0, 0.6);          // torneira (fora da cerca)
export const THERMO = V(2.2, 0, 0.95);        // termômetro num poste, virado para a frente do chiqueiro
export const SIGN = V(2.65, 0, 2.62);         // placa "CHIQUEIRO DO BOLOTA"
export const CAR_Z = -17;                      // estrada onde passa o carro da visita
// estúdio (raio-X e corte em seção), 60 m abaixo do chão
export const STUDIO = V(0, -60, 0);
export const XRAY = V(STUDIO.x, STUDIO.y + 1.15, STUDIO.z);          // centro do cartão do raio-X
export const SLAB_W = V(STUDIO.x - 1.0, STUDIO.y, STUDIO.z + 5);       // bloco de pele com água
export const SLAB_M = V(STUDIO.x + 1.0, STUDIO.y, STUDIO.z + 5);       // bloco de pele com lama

// ---------------- luz (troca no mesmo plano para mostrar o tempo passando)
export type LightState = {
  top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number];
  hemiS: string; hemiG: string; hemiI: number; fillI: number; tint: [number, number, number]; rim: [number, number, number, number];
};
export const LIGHTS: Record<"noon" | "hot" | "studio" | "golden", LightState> = {
  noon: { top: "#2f78d6", hor: "#d8e8f2", fog: "#dfe6dc", fogN: 50, fogF: 420, sun: "#fff1d0", sunI: 2.7, sunDir: [0.35, 0.9, 0.45], hemiS: "#dceaff", hemiG: "#a08a64", hemiI: 0.85, fillI: 0.4, tint: [1, 0.98, 0.94], rim: [1, 0.96, 0.82, 0.25] },
  hot: { top: "#4a7fc8", hor: "#ffd9a0", fog: "#f3cf9c", fogN: 26, fogF: 300, sun: "#ffc27a", sunI: 2.9, sunDir: [0.8, 0.5, 0.4], hemiS: "#ffe2bc", hemiG: "#a2744a", hemiI: 0.8, fillI: 0.35, tint: [1, 0.9, 0.78], rim: [1, 0.78, 0.45, 0.6] },
  studio: { top: "#0d0a18", hor: "#1a1430", fog: "#120e22", fogN: 30, fogF: 120, sun: "#c8d4ff", sunI: 0.9, sunDir: [-0.4, 0.8, 0.5], hemiS: "#4a4a78", hemiG: "#1a1424", hemiI: 0.7, fillI: 0.15, tint: [0.92, 0.92, 1.0], rim: [0.55, 0.8, 1, 0.9] },
  golden: { top: "#5b74c4", hor: "#ffcf92", fog: "#f2cfa2", fogN: 40, fogF: 380, sun: "#ffc480", sunI: 2.6, sunDir: [0.85, 0.38, 0.5], hemiS: "#ffe4c4", hemiG: "#8a6a4a", hemiI: 0.8, fillI: 0.4, tint: [1, 0.93, 0.84], rim: [1, 0.8, 0.5, 0.7] },
};
const C = new THREE.Color(), C2 = new THREE.Color();
const lc = (a: string, b: string, k: number) => "#" + C.set(a).lerp(C2.set(b), k).getHexString();
export const mixLight = (a: LightState, b: LightState, k: number): LightState => k <= 0 ? a : k >= 1 ? b : ({
  top: lc(a.top, b.top, k), hor: lc(a.hor, b.hor, k), fog: lc(a.fog, b.fog, k), fogN: a.fogN + (b.fogN - a.fogN) * k, fogF: a.fogF + (b.fogF - a.fogF) * k,
  sun: lc(a.sun, b.sun, k), sunI: a.sunI + (b.sunI - a.sunI) * k, sunDir: [0, 1, 2].map((i) => a.sunDir[i] + (b.sunDir[i] - a.sunDir[i]) * k) as [number, number, number],
  hemiS: lc(a.hemiS, b.hemiS, k), hemiG: lc(a.hemiG, b.hemiG, k), hemiI: a.hemiI + (b.hemiI - a.hemiI) * k, fillI: a.fillI + (b.fillI - a.fillI) * k,
  tint: [0, 1, 2].map((i) => a.tint[i] + (b.tint[i] - a.tint[i]) * k) as [number, number, number],
  rim: [0, 1, 2, 3].map((i) => a.rim[i] + (b.rim[i] - a.rim[i]) * k) as [number, number, number, number],
});

// ---------------- texturas
const mudTex = canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 240 * (1 + 0.06 * Math.sin(a * 5 + 1) + 0.04 * Math.cos(a * 9)); const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
  g.fillStyle = "#5c3a20"; g.fill(); g.save(); g.clip();
  for (let i = 0; i < 260; i++) { const x = rnd(i + 3) * 512, y = rnd(i + 5) * 512, r = 8 + rnd(i + 7) * 40; g.fillStyle = ["#4a2e18", "#6e4628", "#7c5230", "#553520"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.6, rnd(i) * 3, 0, 7); g.fill(); }
  // brilho molhado (reflexo do céu)
  for (let i = 0; i < 40; i++) { const x = 60 + rnd(i + 300) * 390, y = 80 + rnd(i + 340) * 340; g.strokeStyle = i % 3 ? "rgba(200,225,255,.55)" : "rgba(255,255,255,.8)"; g.lineWidth = 3 + rnd(i) * 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 30 + rnd(i + 2) * 40, y); g.stroke(); }
  const gl = g.createRadialGradient(230, 210, 10, 230, 210, 160); gl.addColorStop(0, "rgba(220,235,255,.45)"); gl.addColorStop(1, "rgba(220,235,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, 512, 512);
  g.restore();
  g.lineWidth = 14; g.strokeStyle = "#3a2412"; g.stroke();
});
const dirtTex = canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 250 * (1 + 0.05 * Math.sin(a * 7)); const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
  g.fillStyle = "#a07a4e"; g.fill(); g.save(); g.clip();
  for (let i = 0; i < 500; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 2 + rnd(i) * 9; g.fillStyle = ["#8a6640", "#b88e5c", "#7a5834", "#c49a68"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
  g.restore();
});
const penGroundTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#8f6c44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 1.5 + rnd(i) * 6; g.fillStyle = ["#7a5834", "#a07a4e", "#6a4a2a", "#b08a5a", "#6f8a3a"][i % 5]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = rnd(i + 3000) * 512, y = rnd(i + 3100) * 512; g.strokeStyle = "#d8bc6a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 * Math.cos(i), y + 14 * Math.sin(i)); g.stroke(); }
}, [3, 3]);
/** placa de madeira com texto pintado (texto dentro da cena) */
const signTex = (lines: string[], bg = "#7a4a2a", fg = "#fff3d6") => canvasTex(1024, 512, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.05)"; g.fillRect(0, i * 86, 1024, 80); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, i * 86 + 80, 1024, 6); }
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => { g.font = `900 ${i ? 96 : 130}px "NunitoBlack", "DejaVu Sans", sans-serif`; g.lineWidth = 16; g.strokeStyle = "rgba(40,20,10,.85)"; g.strokeText(l, 512, 170 + i * 170); g.fillText(l, 512, 170 + i * 170); });
  g.lineWidth = 22; g.strokeStyle = "#3a2214"; g.strokeRect(11, 11, 1002, 490);
});

/** placa com texto que muda a cada quadro (termômetro, relógio) */
export class LiveSign {
  cv = document.createElement("canvas"); tex: THREE.CanvasTexture; last = ""; mesh: THREE.Mesh;
  constructor(public draw: (g: CanvasRenderingContext2D, s: string) => void, w: number, h: number, cw = 512, ch = 1024) {
    this.cv.width = cw; this.cv.height = ch; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide }));
    this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1;
  }
  set(s: string) { if (s === this.last) return; this.last = s; this.draw(this.cv.getContext("2d")!, s); this.tex.needsUpdate = true; }
}
/** termômetro de parede: tubo com a coluna vermelha e o número grande em °C */
export const thermoDraw = (g: CanvasRenderingContext2D, s: string) => {
  const v = parseFloat(s); g.clearRect(0, 0, 512, 1024);
  g.fillStyle = "#f4ecd8"; g.strokeStyle = "#2a1a14"; g.lineWidth = 18;
  g.beginPath(); g.roundRect(40, 20, 432, 984, 60); g.fill(); g.stroke();
  // tubo
  g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(196, 260, 120, 560, 60); g.fill(); g.lineWidth = 12; g.stroke();
  g.beginPath(); g.arc(256, 860, 92, 0, 7); g.fillStyle = "#e32b2b"; g.fill(); g.stroke();
  const h = Math.max(0, Math.min(1, (v - 20) / 25)) * 520; g.fillStyle = "#e32b2b"; g.fillRect(222, 800 - h, 68, h + 20);
  for (let i = 0; i <= 5; i++) { const y = 800 - i * 104; g.fillStyle = "#2a1a14"; g.fillRect(320, y - 4, 50, 8); }
  g.fillStyle = v >= 37 ? "#d81e1e" : "#2a1a14"; g.font = `900 150px "NunitoBlack", "DejaVu Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(`${Math.round(v)}°`, 256, 150);
};
/** relógio/placa do corte em seção */
export const labelDraw = (bg: string) => (g: CanvasRenderingContext2D, s: string) => {
  g.clearRect(0, 0, 1024, 384); g.fillStyle = bg; g.strokeStyle = "#15101c"; g.lineWidth = 22; g.beginPath(); g.roundRect(14, 14, 996, 356, 60); g.fill(); g.stroke();
  g.fillStyle = "#15101c"; g.font = `900 190px "NunitoBlack", "DejaVu Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 512, 200);
};

// ---------------- cerca de tábuas do chiqueiro
const fenceMat = mapMat(grainTex("#8a5d3a"), 1, 1);
const fenceLine = (x0: number, z0: number, x1: number, z1: number, gap?: [number, number]) => {
  const g = new THREE.Group(), L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), n = Math.max(2, Math.round(L / 1.2));
  for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; const p = M(new THREE.BoxGeometry(0.14, 1.15, 0.14), fenceMat, x, 0.575, z); p.rotation.y = -ang + rnd(i + x0 * 7) * 0.1; g.add(p); }
  for (const y of [0.32, 0.66, 0.98]) {
    const segs: [number, number][] = gap ? [[0, gap[0]], [gap[1], 1]] : [[0, 1]];
    for (const [a, b] of segs) { const ka = (a + b) / 2, len = (b - a) * L; const r = M(new THREE.BoxGeometry(len, 0.17, 0.05), fenceMat, x0 + (x1 - x0) * ka, y + rnd(y * 10 + a) * 0.03, z0 + (z1 - z0) * ka + 0.06); r.rotation.y = -ang; r.rotation.z = (rnd(y * 31 + a) - 0.5) * 0.03; g.add(r); }
  }
  return g;
};

export class ChiqueiroWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; sun = new THREE.DirectionalLight("#fff0d4", 2.6); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.9); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); skyM = skyMat.clone();
  cover: THREE.Mesh; mudM: THREE.Mesh; car = new THREE.Group(); hoseCurve: THREE.Mesh; thermo: LiveSign; clock: LiveSign; slabW: THREE.Group; slabM: THREE.Group;
  waterFilm: THREE.Mesh; mudFilm: THREE.Mesh; xrayCv = document.createElement("canvas"); xrayTex: THREE.CanvasTexture; xray: THREE.Mesh; xrayRim: THREE.Mesh;
  shafts: THREE.Group; haze: THREE.Mesh[] = []; studio = new THREE.Group(); slabThermoW: LiveSign; slabThermoM: LiveSign;
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.01;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    R.add(M(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#86c04f", "rgba(60,130,45,.28)", "rgba(205,225,110,.36)", "rgba(55,115,40,.5)", "rgba(205,230,120,.55)", 4, 30)), 0, 0, -60, false));

    // ---- chão do chiqueiro (terra batida), lamaçal brilhando e a terra que o Zé jogou por cima
    const pg = M(new THREE.PlaneGeometry(7, 5.6).rotateX(-Math.PI / 2), texToon(penGroundTex), 0, 0.006, 0, false); pg.layers.set(NOINK); R.add(pg);
    this.mudM = new THREE.Mesh(new THREE.PlaneGeometry(MUD_R[0] * 2.1, MUD_R[1] * 2.1).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: mudTex, transparent: true, depthWrite: false, emissive: "#2a1a10", emissiveIntensity: 0.2 }));
    this.mudM.position.set(MUD.x, 0.016, MUD.z); this.mudM.receiveShadow = true; this.mudM.layers.set(NOINK); this.mudM.renderOrder = 0.6; R.add(this.mudM);
    this.cover = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), texToon(dirtTex));
    this.cover.scale.set(MUD_R[0] * 1.05, 0.12, MUD_R[1] * 1.05); this.cover.position.set(MUD.x, 0, MUD.z); this.cover.castShadow = true; this.cover.receiveShadow = true; R.add(this.cover);
    // cerca de tábuas (porteira aberta na frente, à direita, por onde o Gustavo entra)
    R.add(fenceLine(-3.1, -2.6, 3.1, -2.6), fenceLine(-3.1, -2.6, -3.1, 2.6), fenceLine(3.1, -2.6, 3.1, 2.6), fenceLine(-3.1, 2.6, 3.1, 2.6, [0.62, 0.86]));
    // telheiro de telha colonial no fundo à direita, com feixes de luz e poeira
    for (const [x, z] of [[0.9, -2.5], [3.0, -2.5], [0.9, -1.0], [3.0, -1.0]]) R.add(M(new THREE.BoxGeometry(0.16, 2.1, 0.16), fenceMat, x, 1.05, z));
    const roof = telhaRoof(2.6, 2.0); roof.position.set(1.95, 2.12, -1.75); roof.rotation.x = 0.12; R.add(roof);
    this.shafts = lightShafts(4, 2.0, 2.0, 11); this.shafts.position.set(1.95, 0, -1.75); R.add(this.shafts);
    R.add(at(hayBale(), 2.4, 0, -2.0, 0.2), at(trough(), -1.5, 0, -2.1), at(bucket("#4f8fc9"), 2.6, 0, 0.5), at(sack(), 0.9, 0, -2.2), at(crate(0.45), 2.6, 0, -0.6));
    R.add(at(barrel(), -2.6, 0, -2.2), at(milkCan(), -3.6, 0, -0.4), at(wheelbarrow(), 4.2, 0, 1.6, -0.7), at(crate(0.5), -3.7, 0, 1.8), at(sack("#c9b28a"), 4.1, 0, -1.2));
    R.add(ao(1.6, 1.2).translateX(MUD.x).translateZ(MUD.z));
    // placa "CHIQUEIRO DO BOLOTA" pregada na cerca da frente
    const sign = M(new THREE.PlaneGeometry(1.3, 0.65), new THREE.MeshToonMaterial({ map: signTex(["BOLOTA", "CHIQUEIRO"]) }), SIGN.x, 0.82, SIGN.z + 0.1, false); R.add(sign);
    // termômetro na cerca da direita (o número muda com a cena)
    this.thermo = new LiveSign(thermoDraw, 0.42, 0.84); this.thermo.mesh.position.set(THERMO.x, 1.2, THERMO.z);  R.add(this.thermo.mesh); this.thermo.set("34");
    R.add(M(new THREE.BoxGeometry(0.14, 1.7, 0.14), fenceMat, THERMO.x, 0.85, THERMO.z - 0.09));
    // torneira com a mangueira verde enrolada até a mão do Zé
    R.add(M(new THREE.BoxGeometry(0.16, 0.9, 0.16), fenceMat, TAP.x, 0.45, TAP.z), M(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10).rotateZ(Math.PI / 2), toon("#b8bcc4"), TAP.x + 0.12, 0.78, TAP.z));
    this.hoseCurve = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(1, 0, 0)]), 8, 0.03, 6), toon("#3aa04a")); this.hoseCurve.castShadow = true; R.add(this.hoseCurve);
    for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.28 - k * 0.04, 0.03, 6, 22).rotateX(Math.PI / 2), toon("#3aa04a")); r.position.set(TAP.x - 0.1, 0.04 + k * 0.05, TAP.z + 0.5); r.castShadow = true; R.add(r); }

    // ---- fazenda em volta: casa, celeiro, milharal, árvores, moitas, estrada com o carro da visita
    const house = cottage({ w: 4.8, d: 3.4, h: 2.6, wall: "#f0e2c2", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); house.position.set(-8.5, 0, -9); house.rotation.y = 0.4; R.add(house);
    const bn = barn(); bn.position.set(9.5, 0, -10); bn.rotation.y = -0.5; R.add(bn);
    R.add(at(hayBale(), 7.2, 0, -7.4), at(hayBale(), 8.0, 0, -7.0), at(barrel(), -6, 0, -6.6), at(crate(), -5.6, 0, -6.2));
    for (let i = 0; i < 16; i++) { const c = cornPlant(i * 7 + 3, 1.8 + rnd(i) * 0.4); c.position.set(-13 + (i % 8) * 0.7, 0, -4.5 - Math.floor(i / 8) * 0.8); R.add(c); }
    for (const [x, z, s, c] of [[-5.5, -3.5, 1.3, "#4f9a3c"], [6.2, -4.2, 1.4, "#f2c230"], [-9, 3, 1.2, "#4f9a3c"], [9, 4, 1.4, "#5aa845"], [-4, -14, 1.4, "#4f9a3c"], [3, -12.5, 1.5, "#f0b72a"], [15, -6, 1.4, "#5aa845"], [-15, -6, 1.5, "#4f9a3c"], [-11, 10, 1.3, "#5aa845"], [12, 11, 1.2, "#4f9a3c"], [-2, 9, 1.4, "#5aa845"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-4.8, 3.2, 1.0], [5.2, 3.0, 1.1], [-5.6, -6.8, 1.2], [5.8, -7.5, 1.1], [4.6, -2.8, 0.9]] as [number, number, number][]) R.add(bush(x, z, s, x * 3 + z));
    // estrada de terra que passa atrás da casa
    const road = M(new THREE.PlaneGeometry(160, 3.2).rotateX(-Math.PI / 2), texToon(canvasTex(512, 64, (g) => { g.fillStyle = "#c9a26e"; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 300; i++) { g.fillStyle = ["#b48e5c", "#dcb886", "#a88050"][i % 3]; g.fillRect(rnd(i) * 512, rnd(i + 7) * 64, 3, 2); } g.fillStyle = "rgba(120,90,50,.35)"; g.fillRect(0, 18, 512, 6); g.fillRect(0, 42, 512, 6); }, [20, 1])), 0, 0.012, CAR_Z, false);
    road.layers.set(NOINK); R.add(road);
    // carro da visita (figurante): carroceria, cabine, rodas, faróis
    { const c = this.car, body = toon("#3d7fd0"), win = toon("#bfe3f5");
      c.add(M(new THREE.BoxGeometry(2.3, 0.5, 1.15), body, 0, 0.55, 0), M(new THREE.BoxGeometry(1.25, 0.45, 1.05), body, -0.15, 1.02, 0), M(new THREE.BoxGeometry(1.15, 0.36, 1.08), win, -0.15, 1.02, 0, false));
      for (const [x, z] of [[-0.75, 0.56], [0.75, 0.56], [-0.75, -0.56], [0.75, -0.56]]) c.add(M(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 14).rotateX(Math.PI / 2), toon("#2a2a30"), x, 0.27, z));
      c.add(M(new THREE.BoxGeometry(0.05, 0.12, 0.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.9, 1.4), toneMapped: false }), 1.16, 0.62, 0.35, false));
      R.add(c); }
    const free = (x: number, z: number) => !(Math.abs(x) < 4.8 && Math.abs(z) < 3.6) && Math.hypot(x + 8.5, z + 9) > 3.8 && Math.hypot(x - 9.5, z + 10) > 4.2 && Math.abs(z - CAR_Z) > 2.4 && !(x > 2 && x < 9 && z > -1 && z < 4);
    R.add(meadow(900, -18, 18, -15, 14, free, 29, ["#6cb04a", "#82c256", "#5aa243"]));
    R.add(groundDetail(-18, 18, -15, 14, free, 13, 1.1));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#6f9fb0", 700), range(0, -40, 330, -Math.PI * 1.2, Math.PI * 1.2, 22, "#8fb4c4", 900), landscape({ inner: 24, seed: 8 }));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; R.add(cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4)); }
    // neblina de calor ao fundo: cartões claros e largos que dão profundidade (some ao meio-dia, cresce no calor)
    const hz = canvasTex(256, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,240,215,0)"); gr.addColorStop(0.6, "rgba(255,236,205,.55)"); gr.addColorStop(1, "rgba(255,236,205,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); });
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5, r = 40 + i * 6; const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshBasicMaterial({ map: hz, transparent: true, depthWrite: false, opacity: 0.5, fog: false })); m.position.set(Math.cos(a) * r, 3.2, Math.sin(a) * r); m.lookAt(0, 3.2, 0); m.layers.set(NOINK); this.haze.push(m); R.add(m); }

    // ---- estúdio (raio-X e corte em seção): piso escuro, fundo infinito, luzes de recorte coloridas
    const S = this.studio; S.position.copy(STUDIO);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 22, 40, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: "#120d22", fog: false })); back.position.y = 8; back.layers.set(NOINK); S.add(back);
    const floorTex = canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, "#3a2e5a"); gr.addColorStop(0.6, "#1e1834"); gr.addColorStop(1, "#120d22"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(160,190,255,.08)"; g.lineWidth = 2; for (let i = 0; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
    const fl = new THREE.Mesh(new THREE.CircleGeometry(16, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: floorTex, fog: false })); fl.layers.set(NOINK); S.add(fl);
    const key = new THREE.PointLight("#9fc4ff", 30, 14, 1.6); key.position.set(-3, 4, 4); const warm = new THREE.PointLight("#ffb070", 22, 14, 1.6); warm.position.set(3.5, 3, 2); S.add(key, warm);
    // raio-X: cartão com canvas redesenhado a cada quadro, com recorte azul atrás
    this.xrayCv.width = this.xrayCv.height = 1024; this.xrayTex = new THREE.CanvasTexture(this.xrayCv); this.xrayTex.colorSpace = THREE.SRGBColorSpace;
    this.xray = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: this.xrayTex, transparent: true, side: THREE.DoubleSide, toneMapped: false })); this.xray.position.set(0, 1.15, 0); this.xray.layers.set(NOINK); this.xray.renderOrder = 2;
    const glowT = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(120,170,255,.65)"); gr.addColorStop(1, "rgba(120,170,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    this.xrayRim = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.xrayRim.position.set(0, 1.15, -0.3); this.xrayRim.layers.set(NOINK);
    S.add(this.xrayRim, this.xray);
    // corte em seção da pele: dois blocos (gordura, pele) e por cima a película de água (esq.) e de lama (dir.)
    const slab = (x: number) => {
      const g = new THREE.Group(); g.position.set(x, 0, 5);
      g.add(M(new THREE.BoxGeometry(1.5, 0.7, 1.1), toon("#f6e2b8"), 0, 0.35, 0), M(new THREE.BoxGeometry(1.5, 0.18, 1.1), toon("#f29bb0"), 0, 0.79, 0));
      g.add(M(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), toon("#e07070"), -0.4, 0.35, 0.56), M(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), toon("#7090e0"), 0.3, 0.35, 0.56));
      return g;
    };
    this.slabW = slab(-1.0); this.slabM = slab(1.0); S.add(this.slabW, this.slabM);
    this.waterFilm = M(new THREE.BoxGeometry(1.5, 1, 1.1), new THREE.MeshToonMaterial({ color: "#5ab4f0", transparent: true, opacity: 0.85, emissive: "#1f5a8a", emissiveIntensity: 0.4 }), 0, 0.88, 0); this.slabW.add(this.waterFilm);
    this.mudFilm = M(new THREE.BoxGeometry(1.5, 1, 1.1), texToon(canvasTex(256, 256, (g) => { g.fillStyle = "#6b4527"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 200; i++) { g.fillStyle = ["#5a381e", "#7c5230"][i % 2]; g.beginPath(); g.arc(rnd(i) * 256, rnd(i + 3) * 256, 3 + rnd(i + 5) * 9, 0, 7); g.fill(); } })), 0, 0.88, 0); this.slabM.add(this.mudFilm);
    const lab = (txt: string, bg: string, x: number) => { const s = new LiveSign(labelDraw(bg), 1.3, 0.49, 1024, 384); s.set(txt); s.mesh.position.set(x, 2.05, 5.2); S.add(s.mesh); };
    lab("ÁGUA", "#7cc8ff", -1.0); lab("LAMA", "#c08a52", 1.0);
    this.clock = new LiveSign(labelDraw("#ffd23a"), 1.3, 0.49, 1024, 384); this.clock.mesh.position.set(0, 2.75, 4.9); S.add(this.clock.mesh); this.clock.set("0 MIN");
    this.slabThermoW = new LiveSign(thermoDraw, 0.3, 0.6); this.slabThermoW.mesh.position.set(-1.95, 0.75, 5.3); S.add(this.slabThermoW.mesh);
    this.slabThermoM = new LiveSign(thermoDraw, 0.3, 0.6); this.slabThermoM.mesh.position.set(1.95, 0.75, 5.3); S.add(this.slabThermoM.mesh);
    R.add(S);
  }
  /** lightK: estado da luz já misturado; coverK: 0 lamaçal aberto, 1 coberto de terra; carX: posição do carro */
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, o: { cover: number; carX: number; hand: THREE.Vector3; hose: boolean; thermo: number; heat: number }) {
    this.sky.position.copy(cam.position);
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top); (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor);
    const sunDir = V(...L.sunDir).normalize();
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI; this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI; this.fill.intensity = L.fillI;
    this.sun.position.copy(look).addScaledVector(sunDir, 60); this.sun.target.position.copy(look);
    this.fill.position.copy(look).addScaledVector(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z), 40); this.fill.target.position.copy(look);
    const sc = this.sun.shadow.camera, Rr = 12; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 140; sc.updateProjectionMatrix();
    this.fog.color.set(L.fog); this.fog.near = L.fogN; this.fog.far = L.fogF; scene.fog = this.fog; scene.background = null;
    this.cover.visible = o.cover > 0.01; this.cover.scale.y = 0.13 * o.cover; this.mudM.visible = o.cover < 0.99;
    this.car.position.set(o.carX, 0, CAR_Z + 0.6);
    for (const m of this.haze) (m.material as THREE.MeshBasicMaterial).opacity = 0.15 + 0.55 * o.heat;
    // mangueira: da torneira, pelo chão, até a mão do Zé
    this.hoseCurve.visible = o.hose;
    if (o.hose) { const h = o.hand, pts = [V(TAP.x + 0.2, 0.75, TAP.z), V(TAP.x + 0.35, 0.04, TAP.z + 0.3), V((TAP.x + h.x) / 2, 0.04, (TAP.z + h.z) / 2 + 0.5), V(h.x - 0.1, 0.05, h.z + 0.25), h.clone()];
      this.hoseCurve.geometry.dispose(); this.hoseCurve.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 8); }
    this.thermo.set(o.thermo.toFixed(0));
  }
}
