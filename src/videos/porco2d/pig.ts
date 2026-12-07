// O Bolota (porco do episódio "Não tire a lama") em 2D, no mesmo traço dos bonecos: contorno ameixa grosso, cores
// chapadas com meia-sombra. Cartão virado para a câmera, de perfil para a direita, com quadros pré-desenhados:
//   pose "stand" (2 passos) ou "lie" (deitado chafurdando), rosto "happy" | "hot" (ofegante, língua de fora) |
//   "shock" | "bliss" (olhos fechados de alegria), e quanto de lama tem no corpo (0 limpo, 1 enlameado, 2 molhado).
// Também o "raio-X" do calor (silhueta com o calor preso dentro) usado no palco de estúdio.
import * as THREE from "three";
import { NOINK } from "../pisa/ink";

const INK = "#241726";
type G = CanvasRenderingContext2D;
const N = 1024; // quadro 1024 x 1024, "pé" em y = 1000
const ink = (g: G, w = 20) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: G, cx: number, cy: number, rx: number, ry: number, rot = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export type PigFace = "happy" | "hot" | "shock" | "bliss";
export type PigLook = { pose: "stand" | "lie"; step?: number; face: PigFace; mud: number };
const PINK = "#f4a6b4", PINK2 = "#e8879a", PINKD = "#c9607a", MUD = "#6b4527", MUDL = "#8a5e36";

const pig = (g: G, o: PigLook) => {
  const lie = o.pose === "lie", st = o.step ?? 0;
  const by = lie ? 820 : 610, bodyRx = 330, bodyRy = lie ? 175 : 205, bx = 470;
  // pernas (atrás do corpo): curtas e grossas, casco escuro
  const legs: [number, number][] = lie ? [[300, 0], [380, 0], [600, 0], [680, 0]] : [[300, st ? 26 : -16], [380, st ? -18 : 22], [590, st ? -22 : 18], [670, st ? 20 : -14]];
  for (const [x, dx] of legs) {
    if (lie) { egg(g, x + 30, 960, 70, 34); g.fillStyle = PINK2; g.fill(); ink(g, 14); continue; }
    g.beginPath(); g.moveTo(x - 46, 700); g.lineTo(x - 42 + dx, 930); g.lineTo(x + 42 + dx, 930); g.lineTo(x + 46, 700); g.closePath(); g.fillStyle = PINK2; g.fill(); ink(g, 16);
    g.beginPath(); g.moveTo(x - 44 + dx, 925); g.lineTo(x - 48 + dx, 990); g.lineTo(x + 48 + dx, 990); g.lineTo(x + 44 + dx, 925); g.closePath(); g.fillStyle = "#5a3a3e"; g.fill(); ink(g, 14);
    g.beginPath(); g.moveTo(x + dx, 950); g.lineTo(x + dx, 990); ink(g, 8);
  }
  // rabinho enrolado
  g.beginPath(); g.moveTo(150, by - 60); g.bezierCurveTo(70, by - 120, 60, by - 10, 110, by - 30); g.bezierCurveTo(150, by - 50, 120, by - 110, 90, by - 90);
  g.lineWidth = 34; g.strokeStyle = INK; g.lineCap = "round"; g.stroke(); g.lineWidth = 16; g.strokeStyle = PINK; g.stroke();
  // tronco
  const torso = () => egg(g, bx, by, bodyRx, bodyRy);
  torso(); g.fillStyle = PINK; g.fill();
  g.save(); torso(); g.clip();
  const gr = g.createLinearGradient(0, by - bodyRy, 0, by + bodyRy); gr.addColorStop(0, "rgba(255,240,240,.35)"); gr.addColorStop(0.45, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(120,30,70,.32)");
  g.fillStyle = gr; g.fillRect(0, 0, N, N);
  mudCoat(g, o.mud, by, bodyRy, 1);
  g.restore(); torso(); ink(g, 20);
  // cabeça
  const hx = lie ? 790 : 800, hy = lie ? 740 : 520;
  g.beginPath(); g.moveTo(hx - 70, hy - 110); g.lineTo(hx - 120, hy - 230); g.lineTo(hx - 10, hy - 140); g.closePath(); g.fillStyle = PINKD; g.fill(); ink(g, 14);
  const head = () => egg(g, hx, hy, 170, 150);
  head(); g.fillStyle = PINK; g.fill();
  g.save(); head(); g.clip(); const gh = g.createLinearGradient(0, hy - 150, 0, hy + 150); gh.addColorStop(0.5, "rgba(0,0,0,0)"); gh.addColorStop(1, "rgba(120,30,70,.3)"); g.fillStyle = gh; g.fillRect(0, 0, N, N); mudCoat(g, o.mud, hy + 40, 150, 0.6); g.restore();
  head(); ink(g, 20);
  // orelha da frente (caída para a frente)
  g.beginPath(); g.moveTo(hx - 20, hy - 120); g.quadraticCurveTo(hx + 10, hy - 250, hx + 90, hy - 190); g.quadraticCurveTo(hx + 60, hy - 130, hx + 50, hy - 90); g.closePath(); g.fillStyle = PINK2; g.fill(); ink(g, 14);
  g.beginPath(); g.moveTo(hx + 5, hy - 140); g.quadraticCurveTo(hx + 25, hy - 200, hx + 65, hy - 180); g.lineWidth = 9; g.strokeStyle = "#f8c8d2"; g.stroke();
  // focinho
  const sx = hx + 150, sy = hy + 40;
  egg(g, sx, sy, 62, 70); g.fillStyle = PINK2; g.fill(); ink(g, 16);
  egg(g, sx + 4, sy - 18, 13, 20); g.fillStyle = "#7a2a40"; g.fill(); egg(g, sx + 6, sy + 22, 13, 20); g.fillStyle = "#7a2a40"; g.fill();
  egg(g, hx + 30, hy + 60, 46, 28); g.fillStyle = "rgba(240,90,120,.45)"; g.fill();
  face(g, o.face, hx, hy, sx, sy);
  if (o.mud >= 2) wet(g, bx, by, bodyRy);
};
/** lama: faixa grossa na metade de baixo + manchas e pingos; k = escala das manchas */
const mudCoat = (g: G, mud: number, cy: number, ry: number, k: number) => {
  if (mud <= 0 || mud >= 2) return;
  g.globalAlpha = Math.min(1, mud);
  g.beginPath(); g.moveTo(0, N); g.lineTo(0, cy + ry * 0.05);
  for (let x = 0; x <= N; x += 32) g.lineTo(x, cy + ry * (0.02 + 0.12 * Math.sin(x * 0.03) + 0.08 * Math.sin(x * 0.011 + 2)));
  g.lineTo(N, N); g.closePath(); g.fillStyle = MUD; g.fill();
  for (let i = 0; i < 26 * k; i++) { const x = rnd(i) * N, y = cy - ry * 0.9 + rnd(i + 9) * ry * 1.3, r = 14 + rnd(i + 3) * 46 * k; egg(g, x, y, r, r * 0.7, rnd(i + 5) * 3); g.fillStyle = i % 3 ? MUD : MUDL; g.fill(); }
  for (let i = 0; i < 10; i++) { const x = 180 + rnd(i + 40) * 600, y = cy + ry * 0.05; g.beginPath(); g.moveTo(x - 10, y); g.quadraticCurveTo(x - 8, y + 40, x, y + 52); g.quadraticCurveTo(x + 8, y + 40, x + 10, y); g.fillStyle = MUD; g.fill(); }
  g.strokeStyle = "rgba(255,240,210,.45)"; g.lineWidth = 7; for (let i = 0; i < 8; i++) { const x = 200 + rnd(i + 70) * 560, y = cy + ry * 0.25 + rnd(i + 80) * ry * 0.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40, y); g.stroke(); }
  g.globalAlpha = 1;
};
/** molhado de mangueira (mud = 2): gotas brilhando no corpo */
const wet = (g: G, bx: number, by: number, ry: number) => {
  for (let i = 0; i < 22; i++) { const x = bx - 260 + rnd(i + 200) * 520, y = by - ry * 0.85 + rnd(i + 230) * ry * 1.4; egg(g, x, y, 9, 13); g.fillStyle = "#cfeeff"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#4a8fc2"; g.stroke(); egg(g, x - 3, y - 4, 3, 4); g.fillStyle = "#fff"; g.fill(); }
};
const face = (g: G, f: PigFace, hx: number, hy: number, sx: number, sy: number) => {
  const ex = hx + 50, ey = hy - 30;
  if (f === "bliss") { g.beginPath(); g.moveTo(ex - 24, ey + 4); g.quadraticCurveTo(ex, ey - 22, ex + 24, ey + 4); ink(g, 11); }
  else if (f === "hot") { // pálpebra caída, olho cansado
    egg(g, ex, ey, 22, 24); g.fillStyle = "#fff"; g.fill(); ink(g, 8); egg(g, ex + 6, ey + 6, 11, 12); g.fillStyle = INK; g.fill();
    g.beginPath(); g.moveTo(ex - 26, ey - 4); g.lineTo(ex + 26, ey - 8); g.lineTo(ex + 26, ey - 30); g.lineTo(ex - 26, ey - 30); g.closePath(); g.fillStyle = PINK; g.fill();
    g.beginPath(); g.moveTo(ex - 26, ey - 4); g.lineTo(ex + 26, ey - 8); ink(g, 9);
  } else { const r = f === "shock" ? 28 : 22; egg(g, ex, ey, r, r + 2); g.fillStyle = "#fff"; g.fill(); ink(g, 8); egg(g, ex + 6, ey, f === "shock" ? 8 : 12, f === "shock" ? 8 : 13); g.fillStyle = INK; g.fill(); egg(g, ex + 10, ey - 6, 4, 4); g.fillStyle = "#fff"; g.fill(); }
  g.beginPath();
  if (f === "hot") { // boca aberta ofegante com a língua de fora
    g.moveTo(sx - 70, sy + 50); g.quadraticCurveTo(sx - 20, sy + 120, sx + 10, sy + 70); g.closePath(); g.fillStyle = "#7a2030"; g.fill(); ink(g, 10);
    g.beginPath(); g.moveTo(sx - 40, sy + 85); g.quadraticCurveTo(sx - 20, sy + 160, sx + 10, sy + 140); g.quadraticCurveTo(sx + 10, sy + 100, sx - 5, sy + 78); g.closePath(); g.fillStyle = "#ff6f86"; g.fill(); ink(g, 9);
  } else if (f === "shock") { egg(g, sx - 40, sy + 85, 22, 26); g.fillStyle = "#7a2030"; g.fill(); ink(g, 9); }
  else { g.moveTo(sx - 80, sy + 55); g.quadraticCurveTo(sx - 40, sy + 100, sx - 5, sy + 70); ink(g, 10); }
};

/** desenho do porco num canvas 1024x1024 (pé em y = 1000) — usado também pela capa */
export const drawPig = (g: G, o: PigLook) => pig(g, o);

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, draw: (g: G) => void) => {
  let t = cache.get(key);
  if (!t) { const cv = document.createElement("canvas"); cv.width = cv.height = N; draw(cv.getContext("2d")!); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); }
  return t;
};
const q = (m: number) => (m >= 2 ? 2 : Math.round(m * 4) / 4);
export const pigTex = (o: PigLook) => tex(`${o.pose}|${o.step ?? 0}|${o.face}|${q(o.mud)}`, (g) => pig(g, { ...o, mud: q(o.mud) }));

/** tamanho do cartão (m): o porco tem ~1,45 m de focinho a rabo */
export const PIG_W = 1.7;
const GEO = (() => { const g = new THREE.PlaneGeometry(PIG_W, PIG_W); g.translate(0, PIG_W * (0.5 - 24 / N), 0); return g; })();

export type PigSet = PigLook & { dir?: number; scale?: number; tint?: [number, number, number]; rim?: [number, number, number, number]; visible?: boolean; roll?: number; lift?: number };
export class Pig {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; shadow: THREE.Mesh; rim: THREE.Mesh; rimMat: THREE.MeshBasicMaterial; depth: THREE.MeshDepthMaterial;
  constructor(parent: THREE.Object3D) {
    const t0 = pigTex({ pose: "stand", face: "happy", mud: 1 });
    this.mat = new THREE.MeshBasicMaterial({ map: t0, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(GEO, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1;
    // sombra de verdade no chão (a silhueta do cartão), além da sombra de contato
    this.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t0, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh.castShadow = true; this.mesh.customDepthMaterial = this.depth;
    // luz de recorte: a mesma silhueta, um pouco maior, atrás do cartão
    this.rimMat = new THREE.MeshBasicMaterial({ map: t0, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    this.rim = new THREE.Mesh(GEO, this.rimMat); this.rim.layers.set(NOINK); this.rim.renderOrder = 0.9;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a1a20", transparent: true, opacity: 0.35, depthWrite: false }));
    this.shadow.layers.set(NOINK);
    parent.add(this.rim, this.mesh, this.shadow);
  }
  set(cam: THREE.Camera, pos: THREE.Vector3, o: PigSet) {
    const vis = o.visible !== false; this.mesh.visible = this.shadow.visible = this.rim.visible = vis; if (!vis) return;
    const t = pigTex(o); if (this.mat.map !== t) { for (const m of [this.mat, this.rimMat, this.depth]) { m.map = t; m.needsUpdate = true; } }
    const s = o.scale ?? 1, d = o.dir ?? 1;
    this.mesh.position.copy(pos); this.mesh.position.y += o.lift ?? 0;
    const yaw = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z);
    this.mesh.rotation.set(0, yaw, 0); if (o.roll) this.mesh.rotateZ(o.roll); this.mesh.scale.set(s * d, s, 1);
    this.mat.color.setRGB(...(o.tint ?? [1, 1, 1]));
    const r = o.rim ?? [1, 0.95, 0.8, 0];
    this.rim.visible = r[3] > 0.01;
    if (this.rim.visible) {
      const back = new THREE.Vector3().subVectors(pos, cam.position).setY(0).normalize();
      this.rim.position.copy(this.mesh.position).addScaledVector(back, 0.02); this.rim.position.y -= 0.012 * s;
      this.rim.rotation.copy(this.mesh.rotation); this.rim.scale.set(s * d * 1.04, s * 1.04, 1);
      this.rimMat.color.setRGB(r[0] * r[3] * 2.2, r[1] * r[3] * 2.2, r[2] * r[3] * 2.2);
    }
    this.shadow.position.set(pos.x, pos.y + 0.012, pos.z); this.shadow.scale.set(0.72 * s, 1, 0.3 * s);
  }
}

// ---------------- raio-X do calor (palco de estúdio): silhueta do porco, calor preso dentro e, com lama, saindo
/** time em s (anima as setas), mud = 0..1 lama subindo pela pele, heat = 0..1 calor preso */
export const drawXray = (g: G, time: number, mud: number, heat: number) => {
  g.clearRect(0, 0, N, N);
  const sil = () => {
    g.beginPath(); g.ellipse(470, 610, 330, 205, 0, 0, Math.PI * 2); g.moveTo(970, 520); g.ellipse(800, 520, 170, 150, 0, 0, Math.PI * 2); g.moveTo(1012, 560); g.ellipse(950, 560, 62, 70, 0, 0, Math.PI * 2);
    for (const x of [300, 380, 590, 670]) { g.moveTo(x - 46, 700); g.lineTo(x + 46, 700); g.lineTo(x + 46, 990); g.lineTo(x - 46, 990); g.closePath(); }
    g.moveTo(730, 410); g.lineTo(680, 290); g.lineTo(790, 380); g.closePath(); g.moveTo(780, 400); g.lineTo(830, 300); g.lineTo(890, 360); g.closePath();
    g.moveTo(140, 560); g.quadraticCurveTo(80, 520, 110, 480); g.lineTo(130, 500); g.quadraticCurveTo(110, 530, 160, 560); g.closePath();
  };
  g.save(); sil(); g.clip();
  g.fillStyle = "#2a1630"; g.fillRect(0, 0, N, N);
  const hr = g.createRadialGradient(520, 580, 40, 520, 600, 520);
  hr.addColorStop(0, `rgba(255,${Math.round(220 - 120 * heat)},80,${0.5 + 0.5 * heat})`); hr.addColorStop(0.55, `rgba(255,${Math.round(110 - 60 * heat)},40,${0.35 + 0.5 * heat})`); hr.addColorStop(1, "rgba(120,20,40,.25)");
  g.fillStyle = hr; g.fillRect(0, 0, N, N);
  g.strokeStyle = "rgba(255,255,255,.07)"; g.lineWidth = 3; for (let x = 0; x < N; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); } for (let y = 0; y < N; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); }
  if (mud > 0) { const top = 830 - 420 * mud; g.fillStyle = "rgba(107,69,39,.92)"; g.beginPath(); g.moveTo(0, N); for (let x = 0; x <= N; x += 32) g.lineTo(x, top + 14 * Math.sin(x * 0.03 + time * 3)); g.lineTo(N, N); g.closePath(); g.fill(); }
  g.restore();
  sil(); g.lineWidth = 16; g.strokeStyle = "#ffd9e2"; g.stroke();
  const arrow = (x: number, y: number, a: number, col: string, s = 1) => {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.beginPath(); g.moveTo(-50, 0); for (let k = 0; k <= 10; k++) g.lineTo(-50 + k * 8, 9 * Math.sin(k * 1.4 + time * 10)); g.lineWidth = 12; g.strokeStyle = col; g.lineCap = "round"; g.stroke();
    g.beginPath(); g.moveTo(44, -20); g.lineTo(70, 0); g.lineTo(44, 20); g.closePath(); g.fillStyle = col; g.fill(); g.restore();
  };
  for (let i = 0; i < 7; i++) {
    const cx = 300 + (i % 4) * 140, cy = 520 + Math.floor(i / 4) * 150;
    if (mud < 0.5) { const ph = (time * 0.8 + i * 0.37) % 1, b = Math.sin(ph * Math.PI); arrow(cx + 40 * Math.cos(i * 2.1), cy - 60 + 80 * b, i % 2 ? -Math.PI / 2 : Math.PI / 2 - 0.4, `rgba(255,${120 + i * 12},60,${0.6 + 0.4 * heat})`); }
    else { const ph = (time * 0.35 + i * 0.29) % 1; arrow(cx, 760 - ph * 620, -Math.PI / 2, `rgba(110,200,255,${Math.sin(ph * Math.PI)})`, 0.9); }
  }
};
