// Bichos da roça em 2D (mesmo traço dos bonecos: contorno ameixa grosso, cores chapadas com meia-sombra), em cartões
// virados para a câmera com quadros de animação pré-desenhados: galinha ciscando, pintinho, cachorro caramelo deitado
// abanando o rabo, gato no mourão mexendo o rabo, bem-te-vi na cerca e borboletas batendo asa em voo.
import * as THREE from "three";
import { NOINK } from "../pisa/ink";

const INK = "#241726";
type G = CanvasRenderingContext2D;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const S = 512; // cada quadro é 512 x 512, pé no meio de baixo (y = 500)
const ink = (g: G, w = 9) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: G, cx: number, cy: number, rx: number, ry: number, rot = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); };
const shadeLow = (g: G, cx: number, cy: number, rx: number, ry: number, rot = 0) => { g.save(); egg(g, cx, cy, rx, ry, rot); g.clip(); const gr = g.createLinearGradient(0, cy - ry, 0, cy + ry); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(60,40,90,.22)"); g.fillStyle = gr; g.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry); g.restore(); };
const eye = (g: G, x: number, y: number, r = 9) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + r * 0.35, y - r * 0.35, r * 0.35, 0, 7); g.fillStyle = "#fff"; g.fill(); };

type Kind = "hen" | "henB" | "chick" | "dog" | "cat" | "bird" | "fly";
/** desenha o quadro f de cada bicho */
const DRAW: Record<Kind, { n: number; size: number; draw: (g: G, f: number) => void }> = {
  hen: { n: 4, size: 0.5, draw: (g, f) => hen(g, f, "#fbf6ec", "#e8dcc4") },
  henB: { n: 4, size: 0.5, draw: (g, f) => hen(g, f, "#b8642e", "#8f4a22") },
  chick: { n: 3, size: 0.16, draw: (g, f) => {
    const bob = [0, 6, 2][f];
    for (const x of [235, 275]) { g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 495); ink(g, 10); g.strokeStyle = "#f0a020"; g.lineWidth = 6; g.stroke(); }
    egg(g, 256, 340 + bob, 120, 100); g.fillStyle = "#ffd94a"; g.fill(); shadeLow(g, 256, 340 + bob, 120, 100); egg(g, 256, 340 + bob, 120, 100); ink(g, 11);
    egg(g, 230, 350 + bob, 50, 30, -0.4); g.fillStyle = "#f5c52e"; g.fill(); ink(g, 7);
    eye(g, 320, 300 + bob, 13); g.beginPath(); g.moveTo(370, 315 + bob); g.lineTo(410, 330 + bob); g.lineTo(368, 342 + bob); g.closePath(); g.fillStyle = "#f08a20"; g.fill(); ink(g, 6);
  } },
  dog: { n: 4, size: 1.0, draw: (g, f) => { // deitado de lado, cabeça erguida, rabo abanando
    const wag = [-0.5, 0, 0.5, 0][f], C = "#d9913f", D = "#b8702a";
    g.save(); g.translate(120, 400); g.rotate(-0.9 + wag); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-40, -60, -10, -120); ink(g, 26); g.strokeStyle = C; g.lineWidth = 16; g.stroke(); g.restore();
    egg(g, 250, 420, 140, 62); g.fillStyle = C; g.fill(); shadeLow(g, 250, 420, 140, 62); egg(g, 250, 420, 140, 62); ink(g, 10);
    egg(g, 270, 452, 70, 22); g.fillStyle = "#f2d6a4"; g.fill();
    for (const x of [330, 370]) { g.beginPath(); g.moveTo(x, 455); g.lineTo(x + 55, 485); ink(g, 30); g.strokeStyle = C; g.lineWidth = 20; g.stroke(); egg(g, x + 62, 488, 18, 12); g.fillStyle = "#f2d6a4"; g.fill(); ink(g, 6); }
    egg(g, 380, 330, 80, 70); g.fillStyle = C; g.fill(); shadeLow(g, 380, 330, 80, 70); egg(g, 380, 330, 80, 70); ink(g, 10);
    egg(g, 440, 350, 45, 32); g.fillStyle = "#f2d6a4"; g.fill(); ink(g, 7); egg(g, 478, 340, 14, 11); g.fillStyle = INK; g.fill();
    g.beginPath(); g.moveTo(455, 372); g.quadraticCurveTo(445, 385, 430, 378); ink(g, 5);
    eye(g, 405, 315, 10); g.beginPath(); g.moveTo(330, 280); g.quadraticCurveTo(300, 300, 318, 360); g.quadraticCurveTo(345, 330, 345, 290); g.closePath(); g.fillStyle = D; g.fill(); ink(g, 8);
    if (f % 2 === 1) { egg(g, 462, 392, 12, 18); g.fillStyle = "#e86e78"; g.fill(); ink(g, 4); } // língua de fora
  } },
  cat: { n: 4, size: 0.45, draw: (g, f) => { // sentado, rabo balançando
    const sw = [0, 0.3, 0.55, 0.3][f], C = "#9a9a9e", D = "#6c6c72";
    g.save(); g.translate(300, 460); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(80, 20, 120 - sw * 60, -60, 90 - sw * 90, -150); ink(g, 30); g.strokeStyle = C; g.lineWidth = 20; g.stroke(); g.restore();
    egg(g, 256, 400, 95, 105); g.fillStyle = C; g.fill(); shadeLow(g, 256, 400, 95, 105); g.save(); egg(g, 256, 400, 95, 105); g.clip(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(170, 330 + k * 40); g.quadraticCurveTo(210, 345 + k * 40, 230, 330 + k * 40); g.strokeStyle = D; g.lineWidth = 9; g.stroke(); } g.restore(); egg(g, 256, 400, 95, 105); ink(g, 10);
    for (const x of [225, 285]) { egg(g, x, 495, 26, 14); g.fillStyle = C; g.fill(); ink(g, 7); }
    egg(g, 256, 250, 85, 72); g.fillStyle = C; g.fill(); shadeLow(g, 256, 250, 85, 72); egg(g, 256, 250, 85, 72); ink(g, 10);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 30, 190); g.lineTo(256 + s * 70, 150); g.lineTo(256 + s * 80, 215); g.closePath(); g.fillStyle = C; g.fill(); ink(g, 8); g.beginPath(); g.moveTo(256 + s * 45, 192); g.lineTo(256 + s * 66, 168); g.lineTo(256 + s * 70, 205); g.closePath(); g.fillStyle = "#f2a9b6"; g.fill(); }
    for (const s of [-1, 1]) { egg(g, 256 + s * 30, 245, 11, f === 3 ? 2 : 15); g.fillStyle = f === 3 ? INK : "#7fc24a"; g.fill(); if (f !== 3) { egg(g, 256 + s * 30, 245, 4, 13); g.fillStyle = INK; g.fill(); } }
    g.beginPath(); g.moveTo(248, 270); g.lineTo(264, 270); g.lineTo(256, 280); g.closePath(); g.fillStyle = "#e88a9a"; g.fill();
    for (const s of [-1, 1]) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 25, 280 + k * 4); g.lineTo(256 + s * 75, 275 + k * 10); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); }
  } },
  bird: { n: 3, size: 0.22, draw: (g, f) => { // bem-te-vi: costas marrom, barriga amarela, faixa branca e preta na cabeça
    const tilt = [0, 0.15, -0.1][f];
    g.beginPath(); g.moveTo(170, 330); g.lineTo(80, 400); g.lineTo(110, 300); g.closePath(); g.fillStyle = "#6e5636"; g.fill(); ink(g, 8);
    egg(g, 250, 330, 110, 85, -0.2); g.fillStyle = "#ffd23f"; g.fill(); g.save(); egg(g, 250, 330, 110, 85, -0.2); g.clip(); egg(g, 215, 290, 110, 70, -0.3); g.fillStyle = "#7a6040"; g.fill(); g.restore(); egg(g, 250, 330, 110, 85, -0.2); ink(g, 10);
    for (const x of [235, 270]) { g.beginPath(); g.moveTo(x, 405); g.lineTo(x, 470); ink(g, 9); }
    g.save(); g.translate(330, 230); g.rotate(tilt);
    egg(g, 0, 0, 70, 62); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, -5, 64, 14, -0.1, 0, 7); g.fillStyle = "#fff"; g.fill(); egg(g, -10, 30, 50, 22); g.fillStyle = "#fff"; g.fill(); egg(g, 0, 0, 70, 62); ink(g, 10);
    eye(g, 22, 8, 9); g.beginPath(); g.moveTo(62, 10); g.lineTo(118, 18); g.lineTo(62, 30); g.closePath(); g.fillStyle = INK; g.fill(); g.restore();
  } },
  fly: { n: 4, size: 0.12, draw: (g, f) => { // borboleta azul (morpho) batendo asa
    const k = [1, 0.6, 0.15, 0.6][f];
    for (const s of [-1, 1]) {
      egg(g, 256 + s * 120 * k, 220, 110 * k + 8, 120, s * 0.2); g.fillStyle = "#3f8fe0"; g.fill(); g.save(); egg(g, 256 + s * 120 * k, 220, 110 * k + 8, 120, s * 0.2); g.clip(); egg(g, 256 + s * 160 * k, 180, 50 * k + 4, 60); g.fillStyle = "#7fc4ff"; g.fill(); g.restore(); egg(g, 256 + s * 120 * k, 220, 110 * k + 8, 120, s * 0.2); ink(g, 9);
      egg(g, 256 + s * 80 * k, 360, 70 * k + 6, 80, s * 0.3); g.fillStyle = "#2f6fc0"; g.fill(); ink(g, 8);
    }
    egg(g, 256, 280, 18, 110); g.fillStyle = INK; g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 175); g.quadraticCurveTo(256 + s * 30, 110, 256 + s * 60, 100); ink(g, 5); }
  } },
};
function hen(g: G, f: number, C: string, D: string) {
  const peck = [0, 1, 0.4, 0][f], hx = 350 + peck * 40, hy = 200 + peck * 170;
  for (const x of [230, 280]) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x - 5, 492); g.moveTo(x - 30, 495); g.lineTo(x + 25, 495); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = "#f0a020"; g.stroke(); }
  g.beginPath(); g.moveTo(150, 330); g.quadraticCurveTo(70, 200, 130, 170); g.quadraticCurveTo(150, 250, 190, 270); g.closePath(); g.fillStyle = D; g.fill(); ink(g, 9);
  egg(g, 250, 330, 140, 100, -0.15); g.fillStyle = C; g.fill(); shadeLow(g, 250, 330, 140, 100, -0.15); egg(g, 250, 330, 140, 100, -0.15); ink(g, 11);
  egg(g, 230, 330, 70, 40, -0.4); g.fillStyle = D; g.fill(); ink(g, 7);
  g.beginPath(); g.moveTo(320, 300); g.quadraticCurveTo(hx - 30, hy + 40, hx, hy); ink(g, 70); g.strokeStyle = C; g.lineWidth = 52; g.stroke();
  egg(g, hx, hy, 58, 52); g.fillStyle = C; g.fill(); ink(g, 10);
  for (let k = 0; k < 3; k++) { egg(g, hx - 25 + k * 22, hy - 52, 16, 20); g.fillStyle = "#e23a3a"; g.fill(); ink(g, 6); }
  egg(g, hx + 30, hy + 42, 12, 20); g.fillStyle = "#e23a3a"; g.fill(); ink(g, 5);
  eye(g, hx + 15, hy - 8, 10);
  g.beginPath(); g.moveTo(hx + 48, hy - 5); g.lineTo(hx + 92, hy + 10); g.lineTo(hx + 48, hy + 20); g.closePath(); g.fillStyle = "#f0a020"; g.fill(); ink(g, 6);
}

const cache = new Map<string, THREE.CanvasTexture[]>();
const frames = (k: Kind) => {
  let fr = cache.get(k); if (fr) return fr;
  fr = [];
  for (let f = 0; f < DRAW[k].n; f++) { const cv = document.createElement("canvas"); cv.width = cv.height = S; DRAW[k].draw(cv.getContext("2d")!, f); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; fr.push(t); }
  cache.set(k, fr); return fr;
};
export type Pet = { kind: Kind; x: number; y?: number; z: number; scale?: number; seed?: number; mirror?: boolean; path?: [number, number, number][] };
/** zoológico de cartões: chame update(t, cam) a cada quadro */
export class Zoo {
  items: { p: Pet; mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; fr: THREE.CanvasTexture[] }[] = [];
  constructor(parent: THREE.Object3D, pets: Pet[]) {
    for (const p of pets) {
      const d = DRAW[p.kind], sz = d.size * (p.scale ?? 1), geo = new THREE.PlaneGeometry(sz, sz); geo.translate(0, sz * (0.5 - 12 / S), 0);
      const mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }), mesh = new THREE.Mesh(geo, mat);
      mesh.layers.set(NOINK); mesh.renderOrder = 1; parent.add(mesh);
      if (p.kind !== "fly" && p.kind !== "bird" && (p.y ?? 0) < 0.05) { // sombrinha no chão
        const sh = new THREE.Mesh(new THREE.CircleGeometry(sz * 0.35, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2040", transparent: true, opacity: 0.28, depthWrite: false }));
        sh.layers.set(NOINK); sh.position.set(p.x, 0.012, p.z); sh.scale.set(1, 1, 0.45); parent.add(sh);
      }
      this.items.push({ p, mesh, mat, fr: frames(p.kind) });
    }
  }
  update(t: number, cam: THREE.Camera, tint: [number, number, number] = [1, 1, 1]) {
    for (const it of this.items) {
      const { p } = it, sd = p.seed ?? 0, n = it.fr.length;
      let f = 0, x = p.x, y = p.y ?? 0, z = p.z;
      if (p.kind === "hen" || p.kind === "henB") { const c = (t * 0.9 + rnd(sd) * 5) % 2.4; f = c < 0.15 ? 1 : c < 0.3 ? 2 : c < 0.45 ? 1 : 0; x += Math.sin(t * 0.35 + sd) * 0.25; }
      else if (p.kind === "chick") { f = Math.floor(t * 6 + sd) % 3; x += Math.sin(t * 0.8 + sd) * 0.15; }
      else if (p.kind === "dog") f = Math.floor(t * 7) % 4;
      else if (p.kind === "cat") f = Math.floor(t * 3 + sd) % 3 + (Math.floor(t * 0.5 + sd) % 5 === 0 ? 1 : 0);
      else if (p.kind === "bird") f = Math.floor(t * 1.6 + sd) % 3;
      else if (p.kind === "fly") { f = Math.floor(t * 14 + sd) % 4; x += Math.sin(t * 0.9 + sd) * 0.9; z += Math.cos(t * 0.7 + sd * 2) * 0.6; y += 0.15 * Math.sin(t * 2.3 + sd) + 0.1; }
      const tex = it.fr[f % n]; if (it.mat.map !== tex) { it.mat.map = tex; it.mat.needsUpdate = true; }
      it.mat.color.setRGB(...tint);
      it.mesh.position.set(x, y, z);
      it.mesh.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0);
      const mir = (p.mirror ? -1 : 1) * (p.kind === "hen" || p.kind === "henB" || p.kind === "chick" ? (Math.cos(t * 0.35 + sd) >= 0 ? 1 : -1) : 1);
      it.mesh.scale.set(mir, 1, 1);
    }
  }
}
