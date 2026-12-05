// Bichos do episódio da joaninha em 2D (mesmo traço dos bonecos: contorno ameixa grosso, cores chapadas com
// meia-sombra), em cartões virados para a câmera, de perfil para a direita, com quadros pré-desenhados:
// larva da joaninha (escura, espinhuda, com manchas laranja; andando e mastigando), joaninha adulta (pousada e
// voando), pulgão verde (parado e soltando a gota de melzinho) e formiga (andando).
import * as THREE from "three";
import { NOINK } from "../pisa/ink";

const INK = "#241726";
type G = CanvasRenderingContext2D;
const S = 512; // quadro 512 x 512, "pé" no meio de baixo (y = 500)
const ink = (g: G, w = 10) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const egg = (g: G, cx: number, cy: number, rx: number, ry: number, rot = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); };
const shadeLow = (g: G, cx: number, cy: number, rx: number, ry: number, rot = 0) => { g.save(); egg(g, cx, cy, rx, ry, rot); g.clip(); const gr = g.createLinearGradient(0, cy - ry, 0, cy + ry); gr.addColorStop(0.45, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(40,20,70,.28)"); g.fillStyle = gr; g.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry); g.restore(); };
const eye = (g: G, x: number, y: number, r = 14) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#fff"; g.fill(); ink(g, 5); g.beginPath(); g.arc(x + r * 0.25, y, r * 0.6, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + r * 0.45, y - r * 0.3, r * 0.22, 0, 7); g.fillStyle = "#fff"; g.fill(); };
const leg = (g: G, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, col = INK, w = 8) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = w + 4; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); if (col !== INK) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } };

/** larva: f 0/1 = passos, 2 = boca aberta (mordendo) */
const larva = (g: G, f: number) => {
  const step = f === 1 ? 1 : 0, bite = f === 2;
  for (let i = 0; i < 3; i++) { const x = 300 + i * 34, s = (i + step) % 2 ? 10 : -10; leg(g, x, 430, x + s, 470, x + s + 8, 496); }
  const segs: [number, number, number][] = [[96, 452, 26], [134, 444, 34], [178, 432, 42], [228, 420, 50], [282, 410, 56], [338, 406, 56], [388, 410, 48]];
  for (const [x, y, r] of segs) { egg(g, x, y - step * 3, r, r * 0.86); g.fillStyle = "#3a3346"; g.fill(); shadeLow(g, x, y - step * 3, r, r * 0.86); egg(g, x, y - step * 3, r, r * 0.86); ink(g, 9); }
  for (const [i, [x, y, r]] of segs.entries()) {
    if (i === 6) continue;
    for (const dx of [-0.4, 0.35]) { const bx = x + dx * r, by = y - r * 0.78 - step * 3; g.beginPath(); g.moveTo(bx - 7, by + 6); g.lineTo(bx + 2, by - 22); g.lineTo(bx + 9, by + 6); g.closePath(); g.fillStyle = "#2a2433"; g.fill(); ink(g, 5); }
    if (i === 3 || i === 4) { egg(g, x, y - r * 0.35 - step * 3, r * 0.42, r * 0.3); g.fillStyle = "#f08a2a"; g.fill(); ink(g, 5); }
  }
  const hx = 432, hy = 404 - step * 3;
  egg(g, hx, hy, 40, 36); g.fillStyle = "#2c2636"; g.fill(); egg(g, hx, hy, 40, 36); ink(g, 9);
  eye(g, hx + 10, hy - 10, 15);
  g.beginPath();
  if (bite) { g.moveTo(hx + 22, hy + 8); g.lineTo(hx + 52, hy - 4); g.lineTo(hx + 50, hy + 30); g.closePath(); g.fillStyle = "#b8343a"; g.fill(); ink(g, 6); }
  else { g.moveTo(hx + 18, hy + 16); g.quadraticCurveTo(hx + 34, hy + 24, hx + 42, hy + 10); ink(g, 6); }
};

/** joaninha adulta: f 0 = pousada, 1/2 = voando (asas batendo) */
const ladybug = (g: G, f: number) => {
  const fly = f > 0, cy = fly ? 360 : 410;
  if (!fly) for (let i = 0; i < 3; i++) { const x = 210 + i * 60; leg(g, x, 440, x - 6, 470, x + 6, 496); }
  if (fly) {
    const up = f === 1;
    for (const k of [0, 1]) { g.save(); g.translate(250 + k * 40, cy - 40); g.rotate(up ? -1.1 - k * 0.2 : 0.3 + k * 0.1); egg(g, 0, -90, 50, 110); g.fillStyle = "rgba(220,240,255,.85)"; g.fill(); ink(g, 6); g.restore(); }
  }
  g.save(); if (fly) { g.translate(256, cy); g.rotate(-0.2); g.translate(-256, -cy); }
  egg(g, 250, cy, 150, 110); g.fillStyle = "#e3302f"; g.fill(); shadeLow(g, 250, cy, 150, 110); egg(g, 250, cy, 150, 110); ink(g, 11);
  g.beginPath(); g.moveTo(250, cy - 108); g.quadraticCurveTo(262, cy, 250, cy + 108); ink(g, 6);
  for (const [x, y, r] of [[180, cy - 40, 24], [300, cy - 50, 22], [200, cy + 40, 20], [320, cy + 30, 24], [255, cy - 70, 16]]) { egg(g, x, y, r, r * 0.9); g.fillStyle = INK; g.fill(); }
  egg(g, 160, cy - 40, 30, 18, -0.5); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
  egg(g, 405, cy + 10, 58, 52); g.fillStyle = "#2a2433"; g.fill(); egg(g, 405, cy + 10, 58, 52); ink(g, 10);
  egg(g, 395, cy - 22, 22, 14); g.fillStyle = "#fff"; g.fill(); ink(g, 4);
  eye(g, 425, cy + 4, 15);
  g.beginPath(); g.moveTo(430, cy + 34); g.quadraticCurveTo(445, cy + 42, 455, cy + 30); ink(g, 5);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(420, cy - 36); g.quadraticCurveTo(440 + s * 10, cy - 80, 465 + s * 12, cy - 86); ink(g, 5); }
  g.restore();
};

/** pulgão: f 0/1 = respirando, 2 = soltando a gota de melzinho (atrás) */
const aphid = (g: G, f: number) => {
  const b = f === 1 ? 6 : 0;
  for (let i = 0; i < 3; i++) { const x = 210 + i * 48; leg(g, x, 430, x - 14, 466, x - 4, 496, "#9fd36a", 6); }
  egg(g, 240, 400 - b, 130, 96 + b * 0.5, -0.12); g.fillStyle = "#a6db6e"; g.fill(); shadeLow(g, 240, 400 - b, 130, 96, -0.12); egg(g, 240, 400 - b, 130, 96 + b * 0.5, -0.12); ink(g, 10);
  egg(g, 200, 360 - b, 46, 22, -0.3); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
  for (const dx of [0, 22]) { g.beginPath(); g.moveTo(140 + dx, 340 - b); g.lineTo(112 + dx, 300 - b); ink(g, 12); g.strokeStyle = "#86c254"; g.lineWidth = 6; g.stroke(); }
  egg(g, 380, 384 - b, 54, 50); g.fillStyle = "#b8e47e"; g.fill(); egg(g, 380, 384 - b, 54, 50); ink(g, 9);
  eye(g, 398, 372 - b, 15);
  g.beginPath(); g.moveTo(400, 400 - b); g.quadraticCurveTo(414, 408 - b, 424, 398 - b); ink(g, 5);
  g.beginPath(); g.moveTo(410, 340 - b); g.quadraticCurveTo(450, 270, 500, 260); ink(g, 5);
  if (f === 2) { egg(g, 92, 420, 30, 34); g.fillStyle = "#ffd86a"; g.fill(); ink(g, 6); egg(g, 84, 410, 9, 12); g.fillStyle = "#fff6d0"; g.fill(); }
};

/** formiga: f 0/1 = passos */
const ant = (g: G, f: number) => {
  const st = f ? 1 : -1, C = "#3b2420", D = "#2a1714";
  for (let i = 0; i < 3; i++) { const x = 250 + i * 30, s = (i % 2 ? 1 : -1) * st * 18; leg(g, x, 400, x + s - 20, 440, x + s - 10, 496, D, 6); }
  egg(g, 140, 400, 90, 66, 0.15); g.fillStyle = C; g.fill(); shadeLow(g, 140, 400, 90, 66, 0.15); egg(g, 140, 400, 90, 66, 0.15); ink(g, 10);
  egg(g, 270, 390, 52, 34); g.fillStyle = C; g.fill(); egg(g, 270, 390, 52, 34); ink(g, 9);
  egg(g, 380, 370, 60, 52); g.fillStyle = C; g.fill(); egg(g, 380, 370, 60, 52); ink(g, 10);
  egg(g, 120, 375, 30, 14, 0.2); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
  eye(g, 400, 356, 15);
  g.beginPath(); g.moveTo(410, 392); g.quadraticCurveTo(425, 400, 438, 390); ink(g, 5);
  for (const s of [0, 1]) { g.beginPath(); g.moveTo(400 + s * 10, 322); g.lineTo(430 + s * 14, 262); g.lineTo(480 + s * 10, 250 + s * 14); ink(g, 7); }
};

export type BugKind = "larva" | "ladybug" | "aphid" | "ant";
const DEF: Record<BugKind, { n: number; size: number; draw: (g: G, f: number) => void }> = {
  larva: { n: 3, size: 0.95, draw: larva },
  ladybug: { n: 3, size: 0.62, draw: ladybug },
  aphid: { n: 3, size: 0.34, draw: aphid },
  ant: { n: 2, size: 0.62, draw: ant },
};
const TEX: Partial<Record<BugKind, THREE.Texture[]>> = {};
const frames = (k: BugKind) => {
  if (!TEX[k]) TEX[k] = Array.from({ length: DEF[k].n }, (_, f) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = S; DEF[k].draw(cv.getContext("2d")!, f);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  });
  return TEX[k]!;
};
const GEO = (() => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5 - 12 / S, 0); return g; })();

/** um bicho em cartão; set() posiciona/vira para a câmera e escolhe o quadro */
export class Bug {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; kind: BugKind; shadow: THREE.Mesh;
  constructor(parent: THREE.Object3D, kind: BugKind) {
    this.kind = kind;
    this.mat = new THREE.MeshBasicMaterial({ map: frames(kind)[0], alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(GEO, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#14301e", transparent: true, opacity: 0.3, depthWrite: false }));
    this.shadow.layers.set(NOINK);
    parent.add(this.mesh, this.shadow);
  }
  /** pos = pé do bicho no mundo; dir = 1 olha para a direita da câmera, -1 para a esquerda */
  set(cam: THREE.Camera, pos: THREE.Vector3, o: { frame: number; dir?: number; scale?: number; tint?: [number, number, number]; visible?: boolean; lift?: number; roll?: number }) {
    const vis = o.visible !== false;
    this.mesh.visible = this.shadow.visible = vis; if (!vis) return;
    const fr = frames(this.kind); this.mat.map = fr[Math.max(0, Math.min(fr.length - 1, o.frame))];
    const s = DEF[this.kind].size * (o.scale ?? 1), lift = o.lift ?? 0;
    this.mesh.position.copy(pos); this.mesh.position.y += lift;
    const yaw = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z);
    this.mesh.rotation.set(0, yaw, 0); if (o.roll) this.mesh.rotateZ(o.roll); this.mesh.scale.set(s * (o.dir ?? 1), s, 1);
    if (o.tint) this.mat.color.setRGB(...o.tint);
    this.shadow.position.set(pos.x, pos.y + 0.006, pos.z); const sh = s * (lift > 0 ? Math.max(0.2, 1 - lift * 0.8) : 1);
    this.shadow.scale.set(sh * 0.85, 1, sh * 0.35); (this.shadow.material as THREE.MeshBasicMaterial).opacity = 0.3 * (lift > 0 ? 0.6 : 1);
  }
  hide() { this.mesh.visible = this.shadow.visible = false; }
}

/** desenha um bicho num canvas 512x512 (pé em y = 500) — usado pela capa (`src/capa`) */
export const drawBug = (g: CanvasRenderingContext2D, kind: BugKind, frame = 0) => DEF[kind].draw(g, frame);
