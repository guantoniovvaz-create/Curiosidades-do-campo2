// Tela do "raio-X" do reel do NETURE (P01, 09/12/2026). Mesma caixa do SIGNUM, cenas novas, tudo redesenhado a partir
// de t (sem estado): "hook" (milho novinho com a cigarrinha passando a doença), "timeline" (infecção cedo -> milho
// enfezado semanas depois), "dengue" (matar o mosquito depois da febre não cura), "loss" (até 90% — Embrapa), "pkg"
// (a caixa do NETURE e as duas Pseudomonas), "attack" (as bactérias na cigarrinha: para de comer e some), "manejo"
// (monitorar desde a emergência; sem milho tiguera), "targets" (cigarrinha, mosca-branca e percevejo no rótulo),
// "field" (milho alto com a caixa) e "vote". Texto fica sempre acima de y = 800 (a legenda passa embaixo).
import { drawNetureFront } from "./pkg";
export const BOARD_W = 3.2, BOARD_H = 3.6;
export const CW = 1024, CH = Math.round(1024 * BOARD_H / BOARD_W);
const INK = "#15101c";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const pop = (x: number) => { const u = cl(x); return u < 0.7 ? 1.12 * sm(u / 0.7) : 1.12 - 0.12 * sm((u - 0.7) / 0.3); };

export type BoardState =
  | { kind: "hook"; k: number }
  | { kind: "timeline"; k: number }
  | { kind: "dengue"; k: number; hit: number }
  | { kind: "loss"; k: number }
  | { kind: "pkg"; k: number; bact: number }
  | { kind: "attack"; k: number; stop: number }
  | { kind: "manejo"; a: number; b: number }
  | { kind: "targets"; k: number }
  | { kind: "field"; k: number }
  | { kind: "vote"; k: number; q?: string; a?: string; b?: string };

const label = (g: CanvasRenderingContext2D, x: number, y: number, txt: string, bg: string, size = 44, rot = -0.04) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px NunitoBlack, DejaVu Sans, sans-serif`; const w = g.measureText(txt).width + size * 0.9, h = size * 1.45;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.3); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, size * 0.05); g.restore();
};
const tarpBg = (g: CanvasRenderingContext2D, warm: number) => {
  g.fillStyle = "#2f7fb8"; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(10,30,60,.18)"; g.lineWidth = 10; g.beginPath(); g.moveTo(rnd(i) * CW, 0); g.quadraticCurveTo(rnd(i + 3) * CW, CH / 2, rnd(i + 5) * CW, CH); g.stroke(); }
  const gr = g.createRadialGradient(CW, 0, 0, CW, 0, CH * 1.2); gr.addColorStop(0, `rgba(255,230,140,${0.75 * warm})`); gr.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
};
/** céu + chão de terra (cenas da lavoura) */
const fieldBg = (g: CanvasRenderingContext2D, gy: number) => {
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#7cc6f2"); sky.addColorStop(1, "#d8f0ff"); g.fillStyle = sky; g.fillRect(0, 0, CW, CH);
  g.fillStyle = "#7a4e2c"; g.fillRect(0, gy, CW, CH - gy); g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, gy); g.lineTo(CW, gy); g.stroke();
  for (let i = 0; i < 120; i++) { g.fillStyle = ["#5e3a1e", "#946440"][i % 2]; g.beginPath(); g.ellipse(rnd(i + 30) * CW, gy + 20 + rnd(i + 31) * (CH - gy - 30), 4 + rnd(i) * 5, 3, 0, 0, 7); g.fill(); }
};
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
/** pé de milho 2D: H = altura em px; sick 0..1 (encurta, avermelha, espiga falhada); ear 0..1 */
const corn = (g: CanvasRenderingContext2D, t: number, x: number, gy: number, H: number, sick: number, ear: number, sc = 1) => {
  const h = H * (1 - 0.45 * sick), sw = Math.sin(t * 1.5 + x) * 0.025;
  g.save(); g.translate(x, gy); g.rotate(sw); g.lineCap = "round"; g.lineJoin = "round";
  const stem = mix([120, 175, 60], [170, 150, 70], sick);
  for (const [w, c] of [[24 * sc, INK], [13 * sc, stem]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); }
  const green = [90, 160, 55], red = [200, 80, 60];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const y = -h * (0.18 + i * 0.13), s = i % 2 ? 1 : -1, L = (170 - i * 14) * sc * (1 - 0.3 * sick);
    const c = mix(green, red, sick * (0.5 + 0.5 * ((i + 1) % 3 ? 1 : 0.4)));
    g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * L * 0.6, y - L * 0.55, s * L, y - L * 0.05 + L * 0.25 * (0.4 + sick));
    g.quadraticCurveTo(s * L * 0.55, y - L * 0.35, 0, y + 14 * sc); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  }
  if (ear > 0) { const k = sm(ear), ey = -h * 0.5, er = (1 - 0.5 * sick) * sc;
    g.save(); g.translate(14 * sc, ey); g.rotate(0.45); g.scale(k, k);
    g.beginPath(); g.ellipse(0, -40 * er, 22 * er, 52 * er, 0, 0, 7); g.fillStyle = "#f2cf4a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (sick > 0.5) { g.fillStyle = "#c9b48a"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((rnd(i) - 0.5) * 24 * er, -40 * er + (rnd(i + 3) - 0.5) * 70 * er, 6 * er, 0, 7); g.fill(); } }
    g.beginPath(); g.moveTo(-22 * er, -10 * er); g.quadraticCurveTo(-30 * er, -70 * er, 0, -100 * er); g.quadraticCurveTo(-8 * er, -50 * er, 10 * er, 0); g.closePath(); g.fillStyle = "#9cc25a"; g.fill(); g.stroke(); g.restore(); }
  // pendão
  g.lineWidth = 5; g.strokeStyle = "#c9a24a"; for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(0, -h); g.quadraticCurveTo((j - 2) * 14 * sc, -h - 40 * sc, (j - 2) * 26 * sc, -h - 30 * sc); g.stroke(); }
  g.restore();
};
/** cigarrinha-do-milho (Dalbulus maidis): corpinho amarelo-palha alongado, asas transparentes, olhos grandes */
const hopper = (g: CanvasRenderingContext2D, x: number, y: number, s: number, a = 0, dead = 0) => {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = "round"; g.globalAlpha = 1 - 0.85 * sm((dead - 0.5) / 0.5);
  g.beginPath(); g.ellipse(-8, -6, 46, 14, -0.06, 0, 7); g.fillStyle = "rgba(220,240,255,.75)"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, 4, 40, 15, 0, 0, 7); g.fillStyle = mix([238, 214, 120], [190, 190, 180], dead); g.fill(); g.lineWidth = 5; g.stroke();
  g.beginPath(); g.ellipse(38, 2, 15, 14, 0, 0, 7); g.fillStyle = mix([238, 214, 120], [190, 190, 180], dead); g.fill(); g.stroke();
  for (const dy of [-6, 8]) { g.beginPath(); g.arc(44, dy, 5, 0, 7); g.fillStyle = INK; g.fill(); }
  if (dead > 0.3) { g.lineWidth = 3; g.strokeStyle = "#fff"; for (const dy of [-6, 8]) { g.beginPath(); g.moveTo(41, dy - 3); g.lineTo(47, dy + 3); g.moveTo(47, dy - 3); g.lineTo(41, dy + 3); g.stroke(); } }
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(50, -6); g.lineTo(68, -22); g.moveTo(50, 8); g.lineTo(70, 0); g.stroke();
  for (const lx of [-14, 2, 18]) { g.beginPath(); g.moveTo(lx, 16); g.lineTo(lx - 8, 30); g.stroke(); }
  g.restore();
};
const whitefly = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = INK;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 26, -4, 34, 20, sd * 0.5, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, 6, 12, 30, 0, 0, 7); g.fillStyle = "#f4e06a"; g.fill(); g.stroke();
  g.beginPath(); g.arc(-5, -20, 4, 0, 7); g.arc(5, -20, 4, 0, 7); g.fillStyle = "#c0303a"; g.fill(); g.restore();
};
const stinkbug = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = INK; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 30, -10 + i * 22); g.lineTo(sd * 58, i * 26); g.stroke(); }
  g.beginPath(); g.moveTo(0, -60); g.lineTo(44, -34); g.lineTo(38, 30); g.lineTo(0, 62); g.lineTo(-38, 30); g.lineTo(-44, -34); g.closePath(); g.fillStyle = "#8a6a3a"; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, -20); g.lineTo(22, 20); g.lineTo(0, 44); g.lineTo(-22, 20); g.closePath(); g.fillStyle = "#6a4e28"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -62, 16, 12, 0, 0, 7); g.fillStyle = "#8a6a3a"; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-8, -70); g.lineTo(-24, -96); g.moveTo(8, -70); g.lineTo(24, -96); g.stroke(); g.restore();
};
/** bactéria do bem (Pseudomonas): bastão com flagelo; hue: 0 = verde-água, 1 = azul */
const bact = (g: CanvasRenderingContext2D, t: number, x: number, y: number, a: number, s: number, hue = 0) => {
  g.save(); g.translate(x, y + Math.sin(t * 5 + x) * 3); g.rotate(a + Math.sin(t * 3 + y) * 0.15); g.scale(s, s);
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(-18, 0); for (let k = 0; k < 6; k++) g.lineTo(-18 - k * 6, Math.sin(t * 14 + k) * 5); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 18, 8, 0, 0, 7); g.fillStyle = hue ? "#6fb6ff" : "#5fe0b0"; g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(-4, -3, 7, 2, 0, 0, 7); g.fill(); g.restore();
};
/** molicute (o micróbio do enfezamento): bolinha vermelha */
const moli = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1) => { g.save(); g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#e8443a"; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.restore(); };

const drawHook = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 760; fieldBg(g, gy);
  corn(g, t, 512, gy, 330, 0, 0, 1.25);
  const hx = 560, hy = 470; hopper(g, hx, hy + Math.sin(t * 4) * 3, 1.7, 0.35);
  for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1; moli(g, hx - 60 - ph * 50, hy + 40 + ph * 260, 11, Math.min(1, (1 - ph) * 3) * sm(s.k * 3)); }
  label(g, 300, 250, "1ª SEMANA", "#ffd23a", 64, -0.05);
};
const drawTimeline = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 740; fieldBg(g, gy);
  const a = sm(s.k / 0.35), b = sm((s.k - 0.35) / 0.3), c = sm((s.k - 0.65) / 0.3);
  g.save(); g.globalAlpha = a; corn(g, t, 220, gy, 230, 0, 0, 0.9); hopper(g, 250, 560, 1.15, 0.3);
  for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i / 5) % 1; moli(g, 215, 590 + ph * 140, 9, 1 - ph); } g.restore();
  if (b > 0) { g.save(); g.lineCap = "round"; for (const [w, cc] of [[26, INK], [14, "#ffd23a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = cc; g.beginPath(); g.moveTo(360, 420); g.lineTo(360 + 260 * b, 420); g.stroke(); }
    if (b > 0.8) { g.fillStyle = INK; g.beginPath(); g.moveTo(640, 380); g.lineTo(680, 420); g.lineTo(640, 460); g.fill(); } g.restore();
    label(g, 500, 340, "SEMANAS", "#ffffff", 44 * b, 0); }
  if (c > 0) { g.save(); g.globalAlpha = c; corn(g, t, 800, gy, 520, 1, 1, 1.05); g.restore(); label(g, 800, 180, "ENFEZADO", "#ff8a6a", 54 * (0.6 + 0.4 * c), 0.04); }
  label(g, 220, 250, "INFECTA CEDO", "#ffd23a", 40 * (0.6 + 0.4 * a), -0.05);
};
const drawDengue = (g: CanvasRenderingContext2D, t: number, s: { k: number; hit: number }) => {
  g.fillStyle = "#f3e2c0"; g.fillRect(0, 0, CW, CH);
  for (let y = 0; y < CH; y += 96) for (let x = (y / 96) % 2 ? 48 : 0; x < CW; x += 96) { g.fillStyle = "rgba(160,110,60,.12)"; g.fillRect(x, y, 48, 48); }
  // pessoa com febre: rosto redondo, bochecha vermelha, termômetro
  const px = 330, py = 560;
  g.beginPath(); g.arc(px, py, 170, 0, 7); g.fillStyle = "#f3cfa6"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(230,70,60,.55)"; g.beginPath(); g.ellipse(px - 80, py + 40, 40, 24, 0, 0, 7); g.ellipse(px + 80, py + 40, 40, 24, 0, 0, 7); g.fill();
  g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(px - 90, py - 30); g.lineTo(px - 40, py - 20); g.moveTo(px + 90, py - 30); g.lineTo(px + 40, py - 20); g.stroke();
  g.beginPath(); g.arc(px, py + 90, 40, Math.PI + 0.3, -0.3); g.stroke();
  g.save(); g.translate(px + 60, py + 100); g.rotate(-0.5); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(-12, -10, 24, 150, 12); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = "#e8333a"; g.beginPath(); g.roundRect(-5, 20, 10, 110, 5); g.fill(); g.restore();
  for (let i = 0; i < 3; i++) { const yy = py - 220 - ((t * 60 + i * 30) % 80); g.globalAlpha = 0.7; g.strokeStyle = "#ff6a3a"; g.lineWidth = 7; g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo(px - 60 + i * 60 + Math.sin(k + t * 8) * 8, yy - k * 9); g.stroke(); g.globalAlpha = 1; }
  // mosquito voando -> chinelada
  const h = sm(s.hit), mx = 700 + Math.sin(t * 3) * 50 * (1 - h), my = 430 + Math.cos(t * 4) * 40 * (1 - h) + h * 200;
  g.save(); g.translate(mx, my); g.rotate(h * 1.2); g.globalAlpha = 1 - 0.3 * h;
  g.lineWidth = 4; g.strokeStyle = INK; for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-10 + i * 12, 6); g.lineTo(-20 + i * 16 + sd * 4, 60); g.stroke(); }
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(0, -18 + Math.sin(t * 40) * 4 * (1 - h), 34, 12, sd * 0.6, 0, 7); g.fillStyle = "rgba(220,240,255,.8)"; g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, 40, 11, 0, 0, 7); g.fillStyle = "#2a2a30"; g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = "#fff"; g.fillRect(-28 + i * 14, -4, 5, 8); }
  g.beginPath(); g.arc(44, -2, 10, 0, 7); g.fillStyle = "#2a2a30"; g.fill(); g.beginPath(); g.moveTo(52, 0); g.lineTo(84, 8); g.stroke();
  if (h > 0.5) { g.lineWidth = 4; g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(40, -6); g.lineTo(48, 2); g.moveTo(48, -6); g.lineTo(40, 2); g.stroke(); }
  g.restore();
  if (s.hit > 0) { const sw = sm(s.hit * 2); g.save(); g.translate(mx + 10, my - 60 - 300 * (1 - sw)); g.rotate(-0.4 + 0.4 * sw); g.fillStyle = "#3f86c9"; g.beginPath(); g.roundRect(-70, -110, 140, 220, 50); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#ffd23a"; g.fillRect(-55, -30, 110, 18); g.restore(); }
  label(g, 720, 230, "DENGUE", "#ffffff", 56, -0.04);
  if (s.hit > 0.6) label(g, 330, 300, "FEBRE CONTINUA", "#ff8a6a", 48 * sm((s.hit - 0.6) / 0.3), 0.03);
};
const drawLoss = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  tarpBg(g, 0.2);
  const k = sm(s.k), x0 = 300, y0 = 330, w = 420, h = 360, keep = 1 - 0.9 * k;
  // espiga grande: parte cheia vai sumindo (falha) até sobrar 10%
  g.save(); g.translate(400, 520); g.rotate(-0.12);
  g.beginPath(); g.ellipse(0, 0, 130, 300, 0, 0, 7); g.fillStyle = "#c9b48a"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.ellipse(0, 0, 130, 300, 0, 0, 7); g.clip(); g.fillStyle = "#f2cf4a"; g.fillRect(-140, 300 - 600 * keep, 280, 600 * keep);
  for (let r = 0; r < 18; r++) for (let c = -3; c <= 3; c++) { const yy = -280 + r * 33; if (yy < 300 - 600 * keep) continue; g.fillStyle = "rgba(200,140,20,.45)"; g.beginPath(); g.ellipse(c * 34, yy, 13, 11, 0, 0, 7); g.fill(); } g.restore();
  g.beginPath(); g.ellipse(0, 0, 130, 300, 0, 0, 7); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore();
  void x0; void y0; void w; void h;
  label(g, 512, 150, "ENFEZAMENTO", "#ffffff", 54, -0.03);
  if (s.k > 0.35) label(g, 740, 420, `ATÉ ${Math.round(90 * sm((s.k - 0.35) / 0.55))}%`, "#ff6a4a", 80, 0.06);
  label(g, 740, 560, "DA PRODUÇÃO", "#ffd23a", 40, -0.03);
};
const drawPkg = (g: CanvasRenderingContext2D, t: number, s: { k: number; bact: number }) => {
  tarpBg(g, 0.5);
  const k = pop(s.k), bw = 400, bh = 480;
  g.save(); g.translate(512, 470 + Math.sin(t * 2) * 6); g.rotate(-0.04 + Math.sin(t * 1.3) * 0.02); g.scale(k, k);
  g.fillStyle = "rgba(10,6,16,.35)"; g.beginPath(); g.ellipse(0, bh / 2 + 20, bw * 0.55, 30, 0, 0, 7); g.fill();
  drawNetureFront(g, -bw / 2, -bh / 2, bw, bh, 12); g.restore();
  // brilho girando atrás
  const b = sm(s.bact);
  if (b > 0) { const pts: [number, number, number][] = [[200, 330, 0], [250, 640, 1], [820, 300, 1], [810, 650, 0], [150, 480, 0], [880, 480, 1]];
    pts.forEach(([x, y, hu], i) => { const kk = sm((s.bact * 6 - i) / 1.5); if (kk <= 0) return; const ex = 512 + (x - 512) * kk, ey = 470 + (y - 470) * kk; bact(g, t, ex, ey, rnd(i) * 3, 2.6 * kk, hu); });
    if (s.bact > 0.5) { label(g, 512, 150, "2 BACTÉRIAS DO BEM", "#9fe07a", 46 * sm((s.bact - 0.5) / 0.3), -0.02); } }
};
const drawAttack = (g: CanvasRenderingContext2D, t: number, s: { k: number; stop: number }) => {
  const gy = 900; fieldBg(g, gy);
  // folha grande de milho atravessando a tela
  g.beginPath(); g.moveTo(-20, 700); g.quadraticCurveTo(500, 380, 1060, 520); g.quadraticCurveTo(520, 520, -20, 800); g.closePath(); g.fillStyle = "#5fa83a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 4; g.strokeStyle = "rgba(21,16,28,.35)"; g.beginPath(); g.moveTo(0, 745); g.quadraticCurveTo(500, 450, 1040, 520); g.stroke();
  const d = sm(s.stop), hx = 520 + (1 - d) * Math.sin(t * 2) * 6, hy = 480;
  hopper(g, hx, hy, 2.6, 0.12 + d * 0.5, d);
  for (let i = 0; i < 12; i++) { const kk = sm((s.k * 12 - i) / 2); if (kk <= 0) continue; const a = rnd(i) * 6.28, R = 300 * (1 - kk) + 90 + rnd(i + 4) * 40;
    bact(g, t, hx + Math.cos(a + t * 0.6) * R, hy + Math.sin(a + t * 0.6) * R * 0.6, a + 1.57, 1.6, i % 2); }
  if (s.k > 0.2) label(g, 300, 200, "CONTATO", "#9fe07a", 50 * sm((s.k - 0.2) / 0.2), -0.05);
  if (s.k > 0.5) label(g, 730, 260, "INGESTÃO", "#8fd0ff", 50 * sm((s.k - 0.5) / 0.2), 0.05);
  if (s.stop > 0.4) label(g, 512, 720 - 40, "PARA DE COMER", "#ffd23a", 56 * sm((s.stop - 0.4) / 0.3), -0.02);
};
const drawManejo = (g: CanvasRenderingContext2D, t: number, s: { a: number; b: number }) => {
  tarpBg(g, 0.25);
  const card = (cx: number, k: number, draw: () => void, txt1: string, txt2: string, col: string) => {
    if (k <= 0) return; g.save(); g.translate(cx, 500); g.scale(pop(k), pop(k));
    g.fillStyle = "#fff8e6"; g.beginPath(); g.roundRect(-210, -230, 420, 460, 40); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    g.translate(0, 20); draw(); g.restore(); label(g, cx, 140, txt1, col, 40 * sm(k * 2), -0.03); label(g, cx, 212, txt2, "#ffffff", 32 * sm(k * 2), 0.02);
  };
  card(275, s.a, () => { corn(g, t, 0, 160, 170, 0, 0, 0.75); g.save(); g.translate(40, -40); g.rotate(-0.5); g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.moveTo(70, 70); g.lineTo(150, 150); g.stroke(); g.lineWidth = 12; g.strokeStyle = "#8a5a34"; g.stroke();
    g.beginPath(); g.arc(0, 0, 95, 0, 7); g.fillStyle = "rgba(200,235,255,.45)"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.restore(); }, "MONITORAR", "DESDE A EMERGÊNCIA", "#9fe07a");
  card(750, s.b, () => { corn(g, t, 0, 160, 300, 0.3, 0.6, 0.8); const x = sm((s.b - 0.3) / 0.3); if (x > 0) { g.save(); g.scale(x, x); g.lineCap = "round"; for (const [w, c] of [[46, INK], [28, "#ff4a3a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-130, -200); g.lineTo(130, 60); g.moveTo(130, -200); g.lineTo(-130, 60); g.stroke(); } g.restore(); } }, "MILHO TIGUERA", "NO VAZIO: NÃO", "#ffd23a");
};
const drawTargets = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  tarpBg(g, 0.3);
  label(g, 512, 150, "NO RÓTULO", "#ffffff", 56, -0.03);
  const items: [number, number, (x: number, y: number) => void, string][] = [
    [512, 330, (x, y) => hopper(g, x - 40, y, 1.6, 0), "CIGARRINHA"],
    [270, 600, (x, y) => whitefly(g, x, y - 10, 1.5), "MOSCA-BRANCA"],
    [754, 600, (x, y) => stinkbug(g, x, y, 1.1), "PERCEVEJO"],
  ];
  items.forEach(([x, y, draw, txt], i) => { const k = sm((s.k * 3 - i) / 0.8); if (k <= 0) return;
    g.save(); g.translate(x, y); g.scale(pop(k), pop(k)); g.translate(-x, -y);
    g.fillStyle = "#fff8e6"; g.beginPath(); g.arc(x, y, 115, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); draw(x, y);
    g.beginPath(); g.arc(x + 90, y - 80, 36, 0, 7); g.fillStyle = "#5fd06a"; g.fill(); g.lineWidth = 7; g.stroke(); g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 72, y - 80); g.lineTo(x + 86, y - 64); g.lineTo(x + 110, y - 96); g.stroke();
    g.restore(); label(g, x, y + 150, txt, "#ffd23a", 34 * k, 0.02); });
};
const drawField = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 820; fieldBg(g, gy);
  for (const [x, H] of [[130, 560], [330, 600], [700, 590], [900, 560]] as [number, number][]) corn(g, t, x, gy, H, 0, 1, 1.0);
  const k = pop(s.k); g.save(); g.translate(512, 640); g.scale(k * 0.62, k * 0.62); drawNetureFront(g, -200, -240, 400, 480, 14); g.restore();
};
const drawVote = (g: CanvasRenderingContext2D, t: number, s: { k: number; q?: string; a?: string; b?: string }) => {
  tarpBg(g, 0.3);
  const k = sm(s.k);
  label(g, CW / 2, 380, s.q ?? "E VOCÊ?", "#ffffff", 50 * (0.6 + 0.4 * k), -0.03);
  const p = 1 + 0.04 * Math.sin(t * 6);
  g.save(); g.translate(CW / 2, 560); g.scale(k * p, k * p); label(g, 0, 0, s.a ?? "SIM", "#9fe07a", 56, -0.02); g.restore();
  g.save(); g.translate(CW / 2, 720); g.scale(k * (2 - p), k * (2 - p)); label(g, 0, 0, s.b ?? "NÃO", "#8fd0ff", 56, 0.02); g.restore();
  hopper(g, 170, 200, 1.2, -0.2); hopper(g, 860, 860, 1.0, 0.4);
};

export const drawBoard = (g: CanvasRenderingContext2D, t: number, s: BoardState) => {
  g.save(); g.clearRect(0, 0, CW, CH);
  if (s.kind === "hook") drawHook(g, t, s);
  else if (s.kind === "timeline") drawTimeline(g, t, s);
  else if (s.kind === "dengue") drawDengue(g, t, s);
  else if (s.kind === "loss") drawLoss(g, t, s);
  else if (s.kind === "pkg") drawPkg(g, t, s);
  else if (s.kind === "attack") drawAttack(g, t, s);
  else if (s.kind === "manejo") drawManejo(g, t, s);
  else if (s.kind === "targets") drawTargets(g, t, s);
  else if (s.kind === "field") drawField(g, t, s);
  else drawVote(g, t, s);
  const v = g.createRadialGradient(CW / 2, CH / 2, CH * 0.35, CW / 2, CH / 2, CH * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,6,16,.35)"); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
  g.restore();
};
