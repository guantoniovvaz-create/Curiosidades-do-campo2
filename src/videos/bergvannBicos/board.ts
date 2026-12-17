// Tela do "raio-X" do reel BICO LEQUE × CONE (17/12/2026, formato viral). Tudo redesenhado a partir de t (sem estado):
// "drift" (herbicida com bico cone: gota fina, o vento leva para a couve), "burn" (couve queimada no outro dia),
// "canopy" (fungicida com gota grossa no milho fechado: a gota fica em cima, a doença embaixo), "money" (dois tanques,
// dinheiro voando), "fan" (leque = cortina de gotas, igual na barra toda, no mato), "cone" (cone = garoa fina que entra
// nas folhas; o vento leva), "rule" (LEQUE→MATO / CONE→FOLHA, depois "o alvo manda"). Texto sempre acima de y = 800.
export const BOARD_W = 3.2, BOARD_H = 3.6;
export const CW = 1024, CH = Math.round(1024 * BOARD_H / BOARD_W);
const INK = "#15101c";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const pop = (x: number) => { const u = cl(x); return u < 0.7 ? 1.12 * sm(u / 0.7) : 1.12 - 0.12 * sm((u - 0.7) / 0.3); };

export type BoardState =
  | { kind: "drift"; k: number; wind: number }
  | { kind: "burn"; k: number }
  | { kind: "canopy"; k: number }
  | { kind: "money"; k: number }
  | { kind: "fan"; k: number }
  | { kind: "cone"; k: number; wind: number }
  | { kind: "rule"; k: number; q: number; alvo: number };

const label = (g: CanvasRenderingContext2D, x: number, y: number, txt: string, bg: string, size = 44, rot = -0.04) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px NunitoBlack, DejaVu Sans, sans-serif`; const w = g.measureText(txt).width + size * 0.9, h = size * 1.45;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.3); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, size * 0.05); g.restore();
};
const popLabel = (g: CanvasRenderingContext2D, k: number, x: number, y: number, txt: string, bg: string, size = 44, rot = -0.04) => {
  if (k <= 0) return; const s = pop(k); g.save(); g.translate(x, y); g.scale(s, s); label(g, 0, 0, txt, bg, size, rot); g.restore();
};
const tarpBg = (g: CanvasRenderingContext2D, warm: number) => {
  g.fillStyle = "#2f7fb8"; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(10,30,60,.18)"; g.lineWidth = 10; g.beginPath(); g.moveTo(rnd(i) * CW, 0); g.quadraticCurveTo(rnd(i + 3) * CW, CH / 2, rnd(i + 5) * CW, CH); g.stroke(); }
  const gr = g.createRadialGradient(CW, 0, 0, CW, 0, CH * 1.2); gr.addColorStop(0, `rgba(255,230,140,${0.75 * warm})`); gr.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
};
const fieldBg = (g: CanvasRenderingContext2D, gy: number) => {
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#7cc6f2"); sky.addColorStop(1, "#d8f0ff"); g.fillStyle = sky; g.fillRect(0, 0, CW, CH);
  g.fillStyle = "#7a4e2c"; g.fillRect(0, gy, CW, CH - gy); g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, gy); g.lineTo(CW, gy); g.stroke();
  for (let i = 0; i < 120; i++) { g.fillStyle = ["#5e3a1e", "#946440"][i % 2]; g.beginPath(); g.ellipse(rnd(i + 30) * CW, gy + 20 + rnd(i + 31) * (CH - gy - 30), 4 + rnd(i) * 5, 3, 0, 0, 7); g.fill(); }
};
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
/** mato (capim e folha larga); dead 0..1 murcha e amarela */
const weed = (g: CanvasRenderingContext2D, t: number, x: number, gy: number, s: number, dead = 0, seed = 0) => {
  g.save(); g.translate(x, gy); g.scale(s, s); g.lineJoin = "round";
  const c = mix([96, 170, 60], [190, 160, 70], dead);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4 + (rnd(seed + i) - 0.5) * 0.2, L = 70 + rnd(seed + i + 9) * 50, droop = dead * 0.9;
    g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(Math.sin(a) * L * 0.5, -L * 0.7, Math.sin(a + droop * Math.sign(a || 1)) * L, -L * (1 - droop * 0.6) + Math.sin(t * 2 + i) * 2);
    g.quadraticCurveTo(Math.sin(a) * L * 0.45, -L * 0.55, 4, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
};
/** couve (folhas largas em roseta); burn 0..1 amarela e queima */
const couve = (g: CanvasRenderingContext2D, x: number, gy: number, s: number, burn = 0, seed = 0) => {
  g.save(); g.translate(x, gy); g.scale(s, s); g.lineJoin = "round";
  g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60); g.stroke(); g.lineWidth = 7; g.strokeStyle = "#b6d08a"; g.stroke();
  for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.85, r = 62 + rnd(seed + i) * 14, cx = Math.cos(a) * 52, cy = -70 + Math.sin(a) * 40;
    g.beginPath(); g.ellipse(cx, cy, r, r * 0.72, a, 0, 7); g.fillStyle = mix([70, 140, 90], burn > 0.5 ? [150, 110, 50] : [210, 200, 80], cl(burn * 1.4)); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.lineWidth = 3; g.strokeStyle = "rgba(20,40,20,.35)"; g.beginPath(); g.moveTo(0, -70); g.lineTo(cx * 1.4, cy * 1.1 - 10); g.stroke();
    if (burn > 0.3) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(80,45,20,${cl((burn - 0.3) * 2)})`; g.beginPath(); g.arc(cx + (rnd(seed + i * 7 + j) - 0.5) * r, cy + (rnd(seed + i * 5 + j) - 0.5) * r * 0.6, 8 + rnd(j + i) * 10, 0, 7); g.fill(); } }
  g.restore();
};
/** bico na barra: corpo azul, ponta laranja (leque) ou vermelha (cone) */
const nozzle = (g: CanvasRenderingContext2D, x: number, y: number, s: number, fan: boolean) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#8a8f99"; g.fillRect(-120, -36, 240, 22); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-120, -36, 240, 22);
  g.beginPath(); g.roundRect(-22, -16, 44, 40, 8); g.fillStyle = "#2f6fc0"; g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-16, 22, 32, 18, 5); g.fillStyle = fan ? "#ff9a2a" : "#e8443a"; g.fill(); g.stroke();
  g.restore();
};
const dropAt = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1) => {
  g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x + r, y - r * 0.2, x + r, y + r * 0.2); g.arc(x, y + r * 0.2, r, 0, Math.PI); g.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6);
  g.fillStyle = "#e6f7ff"; g.fill(); g.lineWidth = Math.max(2, r * 0.35); g.strokeStyle = "#1d4a7a"; g.stroke(); g.restore();
};
/** pé de milho alto 2D com folhas; spots 0..1 = manchas de doença nas folhas de baixo; wet 0..1 = gotas grossas paradas nas de cima */
const corn = (g: CanvasRenderingContext2D, t: number, x: number, gy: number, H: number, spots: number, wet: number, seed: number) => {
  g.save(); g.translate(x, gy); g.rotate(Math.sin(t * 1.5 + x) * 0.02); g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, c] of [[24, INK], [13, "#78af3c"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -H); g.stroke(); }
  for (let i = 0; i < 7; i++) {
    const y = -H * (0.14 + i * 0.12), s = (i + seed) % 2 ? 1 : -1, L = 175 - i * 12;
    g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * L * 0.6, y - L * 0.55, s * L, y - L * 0.05 + L * 0.1);
    g.quadraticCurveTo(s * L * 0.55, y - L * 0.35, 0, y + 14); g.closePath(); g.fillStyle = "#5aa037"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (i < 3 && spots > 0) for (let j = 0; j < 4; j++) { const u = 0.3 + j * 0.17; g.fillStyle = `rgba(150,80,30,${spots})`; g.beginPath(); g.ellipse(s * L * u, y - L * 0.32 * Math.sin(u * 3), 9, 5, 0, 0, 7); g.fill(); }
    if (i >= 4 && wet > 0) for (let j = 0; j < 2; j++) { const u = 0.4 + j * 0.3; dropAt(g, s * L * u, y - L * 0.35 * Math.sin(u * 3) - 14, 11 * wet); }
  }
  g.lineWidth = 5; g.strokeStyle = "#c9a24a"; for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(0, -H); g.quadraticCurveTo((j - 2) * 14, -H - 40, (j - 2) * 26, -H - 30); g.stroke(); }
  g.restore();
};
const arrowR = (g: CanvasRenderingContext2D, x: number, y: number, L: number, a = 1) => {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, c] of [[30, INK], [16, "#ffffff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -24, L, 0); g.moveTo(L - 34, -26); g.lineTo(L, 0); g.lineTo(L - 30, 28); g.stroke(); }
  g.restore();
};

const drawDrift = (g: CanvasRenderingContext2D, t: number, s: { k: number; wind: number }) => {
  const gy = 820; fieldBg(g, gy);
  for (let i = 0; i < 4; i++) weed(g, t, 80 + i * 110, gy, 1.6 + rnd(i) * 0.4, 0, i * 3);
  for (let i = 0; i < 2; i++) couve(g, 740 + i * 190, gy, 1.35, 0, i * 11);
  g.save(); g.setLineDash([16, 14]); g.lineWidth = 6; g.strokeStyle = "rgba(20,15,30,.6)"; g.beginPath(); g.moveTo(560, gy - 10); g.lineTo(560, 440); g.stroke(); g.restore();
  nozzle(g, 230, 250, 1.5, false);
  // garoa fina saindo do cone e indo com o vento
  for (let i = 0; i < 160; i++) { const ph = (t * 0.9 + rnd(i)) % 1, a = (rnd(i + 5) - 0.5) * 1.3, r = 40 + ph * 480;
    const x = 230 + Math.sin(a) * r * 0.55 + s.wind * ph * ph * 620, y = 300 + Math.cos(a) * r * 0.9 - s.wind * ph * 160;
    if (y < gy - 6) dropAt(g, x, y, 5, 0.85 * (1 - ph * 0.4)); }
  if (s.wind > 0.05) { arrowR(g, 120, 140, 300, s.wind); arrowR(g, 480, 200, 240, s.wind * 0.8); }
  popLabel(g, s.k * 3, 300, 520, "GOTA FINA", "#ffffff", 56, -0.05);
  popLabel(g, s.wind * 2 - 0.4, 720, 430, "DERIVA!", "#ff8a6a", 54, 0.06);
};
const drawBurn = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 820; fieldBg(g, gy);
  for (let i = 0; i < 2; i++) weed(g, t, 70 + i * 110, gy, 0.8, 0, i * 3);
  for (let i = 0; i < 3; i++) couve(g, 380 + i * 230, gy, 1.25, sm(s.k * 1.3 - i * 0.12), i * 7);
  popLabel(g, s.k * 2 - 0.4, CW / 2, 420, "COUVE QUEIMADA", "#ff8a6a", 60, -0.04);
};
const drawCanopy = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 820; fieldBg(g, gy);
  g.fillStyle = "rgba(20,40,20,.18)"; g.fillRect(0, gy - 720, CW, 720);
  for (let i = 0; i < 4; i++) corn(g, t, 140 + i * 250, gy, 700, sm(s.k * 1.6 - 0.5), sm(s.k * 3), i);
  // gotas grossas caindo e parando em cima
  for (let i = 0; i < 14; i++) { const ph = cl(s.k * 3 - rnd(i) * 0.8); if (ph <= 0 || ph >= 1) continue; dropAt(g, 70 + rnd(i + 3) * 880, -20 + ph * 180, 12); }
  popLabel(g, s.k * 3 - 0.6, 560, 400, "GOTA FICA EM CIMA", "#8fd0ff", 46, 0.04);
  popLabel(g, s.k * 2 - 1.1, 300, 700, "DOENÇA EMBAIXO", "#ff8a6a", 46, -0.04);
};
const tankIcon = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 9; g.strokeStyle = INK;
  g.beginPath(); g.roundRect(-110, -150, 220, 260, 40); g.fillStyle = "#f2f2ec"; g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-46, -184, 92, 40, 10); g.fillStyle = "#2f6fc0"; g.fill(); g.stroke();
  for (const yy of [-70, 40]) { g.fillStyle = "#2f6fc0"; g.fillRect(-110, yy, 220, 14); }
  g.restore();
};
const note = (g: CanvasRenderingContext2D, x: number, y: number, a: number) => {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-62, -32, 124, 64, 8); g.fillStyle = "#8fd17a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.font = "900 34px NunitoBlack, DejaVu Sans, sans-serif"; g.fillStyle = "#1c5a2a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("R$", 0, 2); g.restore();
};
const drawMoney = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  tarpBg(g, 0.4);
  for (let i = 0; i < 2; i++) { const k = cl(s.k * 3 - i * 0.9); if (k > 0) tankIcon(g, 330 + i * 360, 560, pop(k) * 1.15); }
  for (let i = 0; i < 12; i++) { const ph = (t * 0.55 + rnd(i)) % 1; if (s.k < 0.3) continue; note(g, 120 + rnd(i + 2) * 800 + Math.sin(ph * 6 + i) * 60, 760 - ph * 760, Math.sin(t * 3 + i) * 0.6); }
  popLabel(g, s.k * 3 - 1.6, CW / 2, 160, "2 TANQUES", "#ffd23a", 80, -0.04);
};
const drawFan = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  const gy = 820; fieldBg(g, gy);
  for (let i = 0; i < 7; i++) weed(g, t, 70 + i * 148, gy, 1.3 + rnd(i + 9) * 0.3, 0, i * 5);
  const xs = [200, 512, 824];
  for (const x of xs) { nozzle(g, x, 170, 1.0, true);
    const op = sm(s.k * 2); g.save(); g.globalAlpha = 0.35 * op; g.beginPath(); g.moveTo(x, 210); g.lineTo(x - 175, gy - 40); g.lineTo(x + 175, gy - 40); g.closePath(); g.fillStyle = "#cfeeff"; g.fill(); g.restore();
    for (let i = 0; i < 26; i++) { const ph = (t * 1.2 + rnd(i + x)) % 1, u = rnd(i * 3 + x) - 0.5; if (op <= 0) continue; dropAt(g, x + u * 350 * ph, 215 + ph * (gy - 270), 6, op); } }
  popLabel(g, s.k * 2.5 - 0.3, CW / 2, 330, "LEQUE = CORTINA", "#ffd23a", 60, -0.03);
  popLabel(g, s.k * 2 - 1.0, CW / 2, 600, "NO MATO", "#9fe07a", 50, 0.04);
  popLabel(g, s.k * 2 - 1.6, CW / 2, 730, "EMBRAPA: LEQUE NO HERBICIDA", "#ffffff", 36, -0.02);
};
const drawCone = (g: CanvasRenderingContext2D, t: number, s: { k: number; wind: number }) => {
  const gy = 820; fieldBg(g, gy);
  for (let i = 0; i < 3; i++) couve(g, 200 + i * 310, gy, 1.5, 0, i * 4);
  nozzle(g, 512, 200, 1.5, false);
  const op = sm(s.k * 2);
  for (let i = 0; i < 220; i++) { const ph = (t * 0.8 + rnd(i)) % 1, a = (rnd(i + 2) - 0.5) * 1.4, r = 30 + ph * 560;
    const x = 512 + Math.sin(a) * r * 0.75 + s.wind * ph * ph * 700, y = 200 + Math.cos(a) * r * 0.95 - s.wind * ph * 180;
    if (y < gy - 6) dropAt(g, x, y, 4.6, 0.85 * op * (1 - ph * 0.35)); }
  if (s.wind > 0.05) { arrowR(g, 90, 330, 320, s.wind); arrowR(g, 560, 420, 280, s.wind * 0.8); }
  popLabel(g, s.k * 2.5 - 0.3, CW / 2, 330, "CONE = GAROA", "#8fd0ff", 60, -0.03);
  popLabel(g, s.k * 2 - 1.0, CW / 2, 690, "FUNGO E BICHO", "#9fe07a", 46, 0.04);
  popLabel(g, s.wind * 2 - 0.3, 790, 250, "O VENTO LEVA!", "#ff8a6a", 46, 0.07);
};
const drawRule = (g: CanvasRenderingContext2D, t: number, s: { k: number; q: number; alvo: number }) => {
  tarpBg(g, 0.3);
  const col = (x: number, k: number, fan: boolean, a: string, b: string) => { if (k <= 0) return; const p = pop(k);
    g.save(); g.translate(x, 0); g.scale(p, p);
    g.beginPath(); g.roundRect(-200, 130, 400, 560, 40); g.fillStyle = "#fff8e6"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    nozzle(g, 0, 250, 0.6, fan);
    label(g, 0, 380, a, fan ? "#ffd23a" : "#8fd0ff", 52, -0.03);
    g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 440); g.lineTo(0, 520); g.moveTo(-30, 490); g.lineTo(0, 525); g.lineTo(30, 490); g.stroke();
    label(g, 0, 600, b, "#9fe07a", 52, 0.03); g.restore(); };
  col(270, s.k * 2, true, "LEQUE", "MATO"); col(754, s.k * 2 - 0.5, false, "CONE", "FOLHA");
  if (s.q > 0) { const p = pop(s.q); g.save(); g.translate(CW / 2, 420); g.scale(p, p); g.rotate(0.1);
    g.font = "900 260px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText("?", 0, 0); g.fillStyle = "#ffd23a"; g.fillText("?", 0, 0); g.restore(); }
  if (s.alvo > 0) { g.fillStyle = `rgba(20,15,30,${0.55 * sm(s.alvo * 2)})`; g.fillRect(0, 0, CW, CH);
    const p = pop(s.alvo); g.save(); g.translate(CW / 2, 400); g.scale(p, p);
    for (let r = 3; r >= 1; r--) { g.beginPath(); g.arc(0, 0, r * 70, 0, 7); g.fillStyle = r % 2 ? "#e8443a" : "#ffffff"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
    g.restore(); popLabel(g, s.alvo * 2 - 0.6, CW / 2, 690, "ALVO + BULA", "#ffd23a", 58, -0.03); }
};

export const drawBoard = (g: CanvasRenderingContext2D, t: number, s: BoardState) => {
  g.save(); g.clearRect(0, 0, CW, CH);
  if (s.kind === "drift") drawDrift(g, t, s);
  else if (s.kind === "burn") drawBurn(g, t, s);
  else if (s.kind === "canopy") drawCanopy(g, t, s);
  else if (s.kind === "money") drawMoney(g, t, s);
  else if (s.kind === "fan") drawFan(g, t, s);
  else if (s.kind === "cone") drawCone(g, t, s);
  else drawRule(g, t, s);
  const v = g.createRadialGradient(CW / 2, CH / 2, CH * 0.35, CW / 2, CH / 2, CH * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,6,16,.35)"); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
  g.restore();
};
