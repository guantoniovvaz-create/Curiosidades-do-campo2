// Reel do SIGNUM (09/12/2026), copiado do reel da inoculação. Cenas novas: "plants" (soja clarinha vivendo da reserva
// da semente), raiz com "urea" (ureia caindo: a fábrica desliga) e "crown" (nódulos precoces e maiores na raiz
// principal + calendário de até 20 dias), "chef" (marmita pro cozinheiro), "trials" (15 ensaios da Embrapa).
// Tela do "raio-X" do reel da inoculação (face da frente da caixa de solo), desenhada em 2D no traço do canal.
// Cenas: "root" (raiz da soja com nódulos e N₂ do ar entrando), "seeds" (sementes inoculadas no sol: as bactérias
// morrem), "cut" (nódulo cortado: rosado trabalhando × branco parado), "shield" (protetor em volta das bactérias na
// semente). Tudo sem estado: cada quadro redesenha a partir de t (o render pode pular quadros).
export const BOARD_W = 3.2, BOARD_H = 3.6;
export const CW = 1024, CH = Math.round(1024 * BOARD_H / BOARD_W);
const INK = "#15101c";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };

export type BoardState =
  | { kind: "root"; grow: number; active: number; n2: number; question: number; urea?: number; crown?: number; cal?: number }
  | { kind: "plants"; green: number; coty: number }
  | { kind: "chef"; k: number }
  | { kind: "trials"; k: number; hit: number; money: number }
  | { kind: "seeds"; die: number }
  | { kind: "cut"; n2: number; white: number }
  | { kind: "shield"; shield: number; cal: number }
  | { kind: "treat"; k: number; chem: number }
  | { kind: "bread"; k: number; heat: number }
  | { kind: "compare"; day: number }
  | { kind: "bars"; k: number }
  | { kind: "vote"; k: number; q?: string; a?: string; b?: string };

const soilBg = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, "#8a5c38"); gr.addColorStop(1, "#5a3820");
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 520; i++) { const x = rnd(i) * CW, y = 40 + rnd(i + 99) * CH, r = 2 + rnd(i + 7) * 7; g.fillStyle = ["#6a4428", "#9a6a42", "#4e3018", "#a8784c"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 16; i++) { const x = rnd(i + 500) * CW, y = 200 + rnd(i + 600) * (CH - 240), r = 14 + rnd(i + 700) * 22; g.fillStyle = "#9a8f84"; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i) * 3, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 0, 0, 7); g.fill(); }
  // superfície com palhada
  g.fillStyle = "#6a4a2c"; g.fillRect(0, 0, CW, 46);
  g.lineCap = "round"; for (let i = 0; i < 60; i++) { const x = rnd(i + 800) * CW, a = (rnd(i + 900) - 0.5) * 0.6, l = 20 + rnd(i) * 30; g.strokeStyle = ["#d8b878", "#c9a35f"][i % 2]; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 30 + rnd(i + 3) * 14); g.lineTo(x + Math.cos(a) * l, 30 + Math.sin(a) * l); g.stroke(); }
  g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 46); g.lineTo(CW, 46); g.stroke();
};
const tarpBg = (g: CanvasRenderingContext2D, warm: number) => {
  g.fillStyle = "#2f7fb8"; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(10,30,60,.18)"; g.lineWidth = 10; g.beginPath(); g.moveTo(rnd(i) * CW, 0); g.quadraticCurveTo(rnd(i + 3) * CW, CH / 2, rnd(i + 5) * CW, CH); g.stroke(); }
  const gr = g.createRadialGradient(CW, 0, 0, CW, 0, CH * 1.2); gr.addColorStop(0, `rgba(255,230,140,${0.75 * warm})`); gr.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
};
const sunIcon = (g: CanvasRenderingContext2D, t: number, x: number, y: number, r: number) => {
  g.save(); g.translate(x, y); g.rotate(t * 0.6);
  for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(r * 1.15, -14); g.lineTo(r * 1.75 + 10 * Math.sin(t * 6 + k), 0); g.lineTo(r * 1.15, 14); g.closePath(); g.fillStyle = "#ffcf3a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = "#ffe36a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore();
};
/** bactéria em bastão (Bradyrhizobium desenhado): cápsula verde com contorno; dead 0..1 vira cinza e encolhe */
const bact = (g: CanvasRenderingContext2D, x: number, y: number, a: number, s: number, dead = 0, t = 0) => {
  if (dead >= 1) return;
  g.save(); g.translate(x, y + Math.sin(t * 5 + x) * 2 * (1 - dead)); g.rotate(a + Math.sin(t * 3 + y) * 0.15 * (1 - dead)); const k = s * (1 - 0.5 * dead);
  g.beginPath(); g.ellipse(0, 0, 18 * k, 7 * k, 0, 0, 7);
  const c = [95 + (150 - 95) * dead, 208 + (150 - 208) * dead, 106 + (150 - 106) * dead];
  g.globalAlpha = 1 - dead * 0.6; g.fillStyle = `rgb(${c.map(Math.round).join(",")})`; g.fill(); g.lineWidth = 4 * k; g.strokeStyle = INK; g.stroke();
  if (dead < 0.3) { g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(-5 * k, -2 * k, 6 * k, 2 * k, 0, 0, 7); g.fill(); }
  g.restore();
};
const seed = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.ellipse(0, 0, r, r * 0.8, 0, 0, 7); g.fillStyle = "#ecd27e"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.35, r * 0.35, r * 0.18, -0.5, 0, 7); g.fill();
  g.fillStyle = "#6a4428"; g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.08, r * 0.28, 0, 0, 7); g.fill(); g.restore();
};
const n2Bubble = (g: CanvasRenderingContext2D, x: number, y: number, s: number, alpha = 1) => {
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fillStyle = "#bfe6ff"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.font = "900 26px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N₂", 0, 2); g.restore();
};

// ---------------- raiz da soja com nódulos
type P = [number, number];
const bz = (p0: P, p1: P, p2: P, u: number): P => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
const TAP: [P, P, P] = [[512, 46], [470, 600], [540, CH - 40]];
const LAT: [P, P, P][] = (() => {
  const out: [P, P, P][] = [];
  for (let i = 0; i < 9; i++) {
    const u = 0.06 + i * 0.075, p = bz(...TAP, u), s = i % 2 ? 1 : -1, L = 260 + rnd(i + 20) * 160 - i * 12;
    out.push([p, [p[0] + s * L * 0.5, p[1] + 20 + rnd(i) * 40], [p[0] + s * L, p[1] + 120 + rnd(i + 5) * 120]]);
  }
  return out;
})();
const NODS: { x: number; y: number; r: number; at: number }[] = (() => {
  const out: { x: number; y: number; r: number; at: number }[] = [];
  for (let i = 0; i < 4; i++) { const p = bz(...TAP, 0.08 + i * 0.07); out.push({ x: p[0] + (i % 2 ? 16 : -16), y: p[1], r: 26 + rnd(i) * 6, at: rnd(i + 40) * 0.6 }); }
  LAT.forEach((l, j) => { for (let k = 0; k < 3; k++) { const p = bz(...l, 0.25 + k * 0.25 + rnd(j * 3 + k) * 0.08); out.push({ x: p[0], y: p[1] + (k % 2 ? 12 : -12), r: 15 + rnd(j * 5 + k) * 9, at: rnd(j * 7 + k + 3) }); } });
  return out;
})();
const drawRoot = (g: CanvasRenderingContext2D, t: number, s: { grow: number; active: number; n2: number; question: number; urea?: number; crown?: number; cal?: number }) => {
  soilBg(g);
  g.lineCap = "round"; g.lineJoin = "round";
  const stroke = (pts: [P, P, P], w: number) => { for (const [lw, c] of [[w + 10, INK], [w, "#f1e2c2"]] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); } };
  LAT.forEach((l, i) => { stroke(l, 9 - i * 0.4); for (let k = 0; k < 5; k++) { const p = bz(...l, 0.3 + k * 0.15), q: [P, P, P] = [p, [p[0] + (rnd(i * 9 + k) - 0.5) * 60, p[1] + 30], [p[0] + (rnd(i * 9 + k + 1) - 0.5) * 90, p[1] + 70]]; g.lineWidth = 3; g.strokeStyle = "#e9d7b0"; g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke(); } });
  stroke(TAP, 22);
  // N₂ do ar descendo até os nódulos
  if (s.n2 > 0) for (let i = 0; i < 9; i++) {
    const n = NODS[(i * 5 + 2) % NODS.length], ph = (t * 0.45 + rnd(i + 60)) % 1, x = n.x + (rnd(i + 61) - 0.5) * 200 * (1 - ph), y = 10 + (n.y - 10) * ph;
    n2Bubble(g, x, y, 0.85 + 0.2 * rnd(i), s.n2 * Math.min(1, (1 - ph) * 4));
  }
  const urea = s.urea ?? 0, crown = s.crown ?? 0, act = s.active * (1 - sm((urea - 0.35) / 0.5));
  NODS.forEach((n, ni) => {
    const main = ni < 4; // os 4 primeiros ficam na raiz principal, perto da coroa
    // crown: nodulação precoce — os da raiz principal nascem primeiro e maiores; os das laterais vêm depois
    const at = crown > 0 ? (main ? n.at * 0.15 : 0.35 + n.at * 0.65) : n.at;
    const k = sm((s.grow - at * 0.9) / 0.12); if (k <= 0) return;
    const r = n.r * k * (main ? 1 + 0.45 * crown : 1) * (1 + 0.06 * Math.sin(t * 6 + n.x) * act);
    const pink = [232, 106, 134], beige = [233, 220, 192], c = pink.map((v, j) => Math.round(beige[j] + (v - beige[j]) * act));
    g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.fillStyle = `rgb(${c.join(",")})`; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(n.x - r * 0.35, n.y - r * 0.35, r * 0.3, r * 0.18, -0.6, 0, 7); g.fill();
    if (urea > 0.6 && act < 0.3) { g.save(); g.globalAlpha = sm((urea - 0.6) / 0.3); g.fillStyle = INK; g.font = `900 ${Math.round(r * 0.9)}px NunitoBlack, DejaVu Sans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("z", n.x + r * 0.9, n.y - r * 0.9 - 6 * Math.sin(t * 3 + ni)); g.restore(); }
  });
  // ureia: grânulos brancos caindo da superfície
  if (urea > 0) for (let i = 0; i < 46; i++) { const ph = (urea * 1.3 + rnd(i + 900) * 0.9) % 1.3; if (ph > 1) continue; const x = rnd(i + 950) * CW, y = 50 + ph * (CH - 80);
    g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = "#fbfbf4"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  if (urea > 0.2) label(g, 512, 330, "UREIA", "#ffffff", 54 * (0.7 + 0.3 * sm((urea - 0.2) / 0.2)), -0.06);
  // calendário: até 20 dias de pré-plantio
  if ((s.cal ?? 0) > 0) { const c = sm(s.cal!); g.save(); g.translate(700, 560); g.scale(c * 0.8, c * 0.8); g.rotate(0.06);
    g.fillStyle = "#ffffff"; g.fillRect(-150, -120, 300, 250); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(-150, -120, 300, 250);
    g.fillStyle = "#e8333a"; g.fillRect(-150, -120, 300, 66); g.strokeRect(-150, -120, 300, 66);
    g.font = "900 34px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("ATÉ", 0, -86);
    g.fillStyle = INK; g.font = "900 120px NunitoBlack, DejaVu Sans, sans-serif"; g.fillText(String(Math.max(1, Math.round(20 * Math.min(1, s.cal! * 1.4)))), 0, 20);
    g.font = "900 34px NunitoBlack, DejaVu Sans, sans-serif"; g.fillText("DIAS", 0, 100); g.restore(); }
  if (s.question > 0) { g.save(); g.globalAlpha = s.question; g.translate(700, 330); g.rotate(0.12); g.scale(0.8 + 0.2 * s.question, 0.8 + 0.2 * s.question); g.font = "900 260px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText("?", 0, 0); g.fillStyle = "#ffd23a"; g.fillText("?", 0, 0); g.restore(); }
};

// ---------------- sementes no sol: as bactérias morrem
const drawSeeds = (g: CanvasRenderingContext2D, t: number, die: number) => {
  tarpBg(g, 0.4 + die * 0.6);
  const S: [number, number, number, number][] = [[300, 420, 150, 0.3], [690, 380, 140, -0.4], [480, 700, 160, 0.1], [240, 900, 130, -0.2], [790, 760, 140, 0.5], [600, 1010, 120, 0.2]];
  S.forEach(([x, y, r, a], i) => {
    seed(g, x, y, r, a);
    for (let k = 0; k < 9; k++) { const aa = rnd(i * 20 + k) * 6.28, rr = r * (0.2 + rnd(i * 20 + k + 9) * 0.55); bact(g, x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.75, rnd(k + i) * 3, 1.2, sm((die - rnd(i * 13 + k) * 0.75) / 0.25), t); }
  });
  // ondas de calor
  g.lineCap = "round"; for (let i = 0; i < 6; i++) { const x = 140 + i * 150, y = 220 - ((t * 120 + i * 50) % 160); g.globalAlpha = 0.55 * die; g.strokeStyle = "#fff3c0"; g.lineWidth = 8; g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(x + Math.sin(k + t * 8) * 10, y + 60 - k * 6); g.stroke(); }
  g.globalAlpha = 1;
  sunIcon(g, t, CW - 120, 120, 70 + die * 20);
};

// ---------------- nódulo cortado: rosado (trabalhando) × branco (parado)
const cutNod = (g: CanvasRenderingContext2D, t: number, x: number, y: number, R: number, pink: boolean) => {
  g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = "#c9a67a"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(x, y, R * 0.8, 0, 7); g.fillStyle = pink ? "#e2557a" : "#eef0d6"; g.fill(); g.lineWidth = 5; g.strokeStyle = "rgba(21,16,28,.5)"; g.stroke();
  for (let i = 0; i < 70; i++) { const a = rnd(i + (pink ? 0 : 300)) * 6.28, r = Math.sqrt(rnd(i + 77)) * R * 0.72; g.fillStyle = pink ? "#a8264c" : "#b9bc9c"; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 7 * R / 230, 3.5 * R / 230, a + (pink ? t * 0.8 : 0), 0, 7); g.fill(); }
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(x - R * 0.4, y - R * 0.45, R * 0.28, R * 0.12, -0.6, 0, 7); g.fill();
};
const drawCut = (g: CanvasRenderingContext2D, t: number, s: { n2: number; white: number }) => {
  soilBg(g);
  const px = 512 - 190 * sm(s.white), py = 560 - 130 * sm(s.white), R = 270 - 60 * sm(s.white);
  cutNod(g, t, px, py, R, true);
  if (s.n2 > 0) for (let i = 0; i < 7; i++) { const ph = (t * 0.55 + i / 7) % 1, a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.4; const x = px + Math.cos(a) * (R + 260 * (1 - ph)), y = py + Math.sin(a) * (R + 260 * (1 - ph)); n2Bubble(g, x, y, 1.1, s.n2 * Math.min(1, (1 - ph) * 5)); }
  if (s.white > 0) {
    const k = sm(s.white), x = 700, y = 860, R2 = 190 * k;
    if (R2 > 4) cutNod(g, t, x, y, R2, false);
    const kx = sm((s.white - 0.45) / 0.3);
    if (kx > 0) { g.save(); g.translate(x + R2 * 0.75, y - R2 * 0.75); g.scale(kx, kx); g.lineCap = "round"; for (const [w, c] of [[44, INK], [26, "#ff4a3a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-55, -55); g.lineTo(55, 55); g.moveTo(55, -55); g.lineTo(-55, 55); g.stroke(); } g.restore(); }
  }
};

// ---------------- protetor: escudo em volta das bactérias na semente
const drawShield = (g: CanvasRenderingContext2D, t: number, s: { shield: number; cal: number }) => {
  tarpBg(g, 0.6);
  const x = 470, y = 640, r = 290;
  seed(g, x, y, r, 0.15);
  for (let k = 0; k < 16; k++) { const a = rnd(k + 400) * 6.28, rr = r * (0.15 + rnd(k + 420) * 0.6); bact(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75, rnd(k) * 3, 1.6, 0, t); }
  const k = sm(s.shield);
  if (k > 0) {
    const R = (r + 70) * (0.6 + 0.4 * k);
    g.save(); g.globalAlpha = 0.55 * k; g.beginPath(); g.ellipse(x, y, R, R * 0.86, 0.15, 0, 7); const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.2, x, y, R); gr.addColorStop(0, "rgba(160,220,255,.15)"); gr.addColorStop(1, "rgba(90,170,255,.75)"); g.fillStyle = gr; g.fill(); g.restore();
    g.save(); g.globalAlpha = k; g.beginPath(); g.ellipse(x, y, R, R * 0.86, 0.15, 0, 7); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = "#e8f6ff"; g.beginPath(); g.ellipse(x, y, R - 14, R * 0.86 - 14, 0.15, 3.6, 4.6); g.stroke(); g.restore();
    // raios de sol batendo e voltando
    for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i / 4) % 1, sx = CW - 130, sy = 130, ex = x + R * 0.62 + i * 10, ey = y - R * 0.62 + i * 30; const kk = Math.min(1, ph * 2), bx = sx + (ex - sx) * kk, by = sy + (ey - sy) * kk;
      g.lineCap = "round"; g.lineWidth = 12; g.strokeStyle = `rgba(255,200,40,${k})`; g.beginPath(); g.moveTo(sx + (ex - sx) * Math.max(0, kk - 0.3), sy + (ey - sy) * Math.max(0, kk - 0.3)); g.lineTo(bx, by); g.stroke();
      if (ph > 0.5) { const b = (ph - 0.5) * 2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + 160 * b, ey + 40 * b); g.stroke(); } }
  }
  sunIcon(g, t, CW - 120, 120, 70);
  // calendário: páginas virando (tratar com antecedência)
  if (s.cal > 0) {
    const c = sm(s.cal); g.save(); g.translate(430, 210); g.scale(c * 0.75, c * 0.75); g.rotate(-0.08);
    g.fillStyle = "#ffffff"; g.fillRect(-110, -95, 220, 200); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(-110, -95, 220, 200);
    g.fillStyle = "#e8333a"; g.fillRect(-110, -95, 220, 55); g.strokeRect(-110, -95, 220, 55);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { g.fillStyle = "#c9c2b6"; g.fillRect(-90 + q * 48, -22 + r * 40, 30, 24); }
    const flip = (t * 2.2) % 1; g.fillStyle = "#f3efe6"; g.beginPath(); g.moveTo(-110, -40); g.lineTo(110, -40); g.lineTo(110 - 220 * (1 - flip) * 0, -40 + 145 * (1 - flip)); g.lineTo(-110, -40 + 145 * (1 - flip)); g.closePath(); g.globalAlpha = 0.9 * (1 - flip); g.fill(); g.globalAlpha = 1;
    g.restore();
  }
};

// ---------------- soja novinha: verde-clara enquanto vive da reserva da semente (cotilédones); verde quando o nódulo liga
const drawPlants = (g: CanvasRenderingContext2D, t: number, s: { green: number; coty: number }) => {
  const sky = g.createLinearGradient(0, 0, 0, CH * 0.62); sky.addColorStop(0, "#7cc6f2"); sky.addColorStop(1, "#d8f0ff"); g.fillStyle = sky; g.fillRect(0, 0, CW, CH);
  const gy = 760; g.fillStyle = "#7a4e2c"; g.fillRect(0, gy, CW, CH - gy); g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, gy); g.lineTo(CW, gy); g.stroke();
  for (let i = 0; i < 120; i++) { g.fillStyle = ["#5e3a1e", "#946440"][i % 2]; g.beginPath(); g.ellipse(rnd(i + 30) * CW, gy + 20 + rnd(i + 31) * (CH - gy - 30), 4 + rnd(i) * 5, 3, 0, 0, 7); g.fill(); }
  const pale = [214, 214, 120], grn = [66, 160, 60], gk = sm(s.green), col = pale.map((v, j) => Math.round(v + (grn[j] - v) * gk)), colS = `rgb(${col.join(",")})`;
  const leaf = (x: number, y: number, a: number, L: number) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0); g.quadraticCurveTo(L * 0.5, L * 0.42, 0, 0); g.fillStyle = colS; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = "rgba(21,16,28,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 0); g.lineTo(L * 0.85, 0); g.stroke(); g.restore(); };
  for (const [x, sc] of [[250, 0.8], [512, 1.1], [780, 0.85]] as [number, number][]) {
    const sw = Math.sin(t * 1.6 + x) * 0.03, H = 380 * sc;
    g.save(); g.translate(x, gy); g.rotate(sw); g.lineCap = "round";
    for (const [w, c] of [[22 * sc, INK], [12 * sc, "#8fbf5a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -H * 0.5, 0, -H); g.stroke(); }
    // cotilédones (reserva da semente): grossos, amarelados, murcham quando a reserva acaba
    const ck = s.coty; if (ck > 0.02) for (const sd of [-1, 1]) { g.save(); g.translate(0, -H * 0.38); g.rotate(sd * (1.25 + (1 - ck) * 0.5)); g.beginPath(); g.ellipse(0, -48 * sc * (0.5 + 0.5 * ck), 30 * sc * (0.5 + 0.5 * ck), 48 * sc * (0.5 + 0.5 * ck), 0, 0, 7); g.fillStyle = "#e9d27a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); }
    leaf(0, -H, -2.3, 150 * sc); leaf(0, -H, -0.85, 150 * sc); leaf(0, -H * 0.78, -1.57, 130 * sc);
    g.restore();
  }
  if (s.coty > 0.3 && s.coty < 0.99) label(g, 512, 860, "RESERVA DA SEMENTE", "#ffe08a", 44, -0.03);
};
// ---------------- marmita pro cozinheiro: a bactéria-cozinheira mexe a panela (N saindo) até chegar a marmita pronta
const drawChef = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  g.fillStyle = "#f3e2c0"; g.fillRect(0, 0, CW, CH);
  for (let y = 0; y < CH; y += 96) for (let x = (y / 96) % 2 ? 48 : 0; x < CW; x += 96) { g.fillStyle = "rgba(160,110,60,.12)"; g.fillRect(x, y, 48, 48); }
  const stop = sm((s.k - 0.45) / 0.25), cx = 400, cy = 700;
  g.fillStyle = "#4a4a52"; g.fillRect(cx - 230, cy + 120, 460, 60); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(cx - 230, cy + 120, 460, 60);
  g.fillStyle = "#8a95a6"; g.beginPath(); g.moveTo(cx - 190, cy - 40); g.lineTo(cx + 190, cy - 40); g.lineTo(cx + 160, cy + 120); g.lineTo(cx - 160, cy + 120); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; n2Bubble(g, cx - 120 + i * 60 + Math.sin(t * 2 + i) * 20, cy - 70 - ph * 220, 1.1, (1 - stop) * Math.min(1, (1 - ph) * 3)); }
  const bx = cx + 60, by = cy - 230, bob = (1 - stop) * Math.sin(t * 7) * 8;
  g.save(); g.translate(bx, by + bob); g.rotate(stop * 0.25);
  g.beginPath(); g.ellipse(0, 0, 70, 130, 0, 0, 7); g.fillStyle = "#5fd06a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(-55, -205, 110, 80, 30); g.fill(); g.stroke(); g.beginPath(); g.arc(-30, -205, 34, 0, 7); g.arc(30, -205, 34, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; if (stop < 0.5) { g.beginPath(); g.arc(-22, -40, 9, 0, 7); g.arc(22, -40, 9, 0, 7); g.fill(); } else { g.lineWidth = 6; g.beginPath(); g.moveTo(-34, -40); g.lineTo(-10, -40); g.moveTo(10, -40); g.lineTo(34, -40); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.arc(0, -8, 20, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
  g.save(); g.translate(bx - 40, by + 60); g.rotate(-0.6 + (1 - stop) * Math.sin(t * 7) * 0.35 + stop * 0.9); g.lineCap = "round"; g.lineWidth = 18; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, 180); g.stroke(); g.lineWidth = 9; g.strokeStyle = "#c58a4a"; g.stroke(); g.restore();
  const mk = sm(s.k / 0.45), mx = 1200 - 450 * mk, my = 560;
  if (mk > 0) { g.save(); g.translate(mx, my); g.rotate(-0.08 * (1 - mk));
    g.fillStyle = "#cfd6de"; g.beginPath(); g.roundRect(-110, -60, 220, 120, 24); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    g.fillStyle = "#e6ebf0"; g.beginPath(); g.roundRect(-120, -78, 240, 40, 16); g.fill(); g.stroke(); g.restore();
    label(g, mx, my + 115, "UREIA", "#ffffff", 42, 0.03); }
  if (stop > 0.6) { g.save(); g.globalAlpha = sm((stop - 0.6) / 0.3); g.fillStyle = INK; g.font = "900 90px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.fillText("z", bx + 110, by - 140 - 10 * Math.sin(t * 3)); g.font = "900 64px NunitoBlack, DejaVu Sans, sans-serif"; g.fillText("z", bx + 160, by - 210 - 8 * Math.sin(t * 3 + 1)); g.restore(); }
};
// ---------------- 15 ensaios, 6 safras (Embrapa Cerrados): N tardio; só 2 subiram, sem retorno econômico
const drawTrials = (g: CanvasRenderingContext2D, t: number, s: { k: number; hit: number; money: number }) => {
  tarpBg(g, 0.2);
  const HIT = [4, 11];
  for (let i = 0; i < 15; i++) {
    const r = Math.floor(i / 3), c = i % 3, x = 290 + c * 220, y = 320 + r * 98, k = 0.72 * sm((s.k * 15 - i) / 1.5); if (k <= 0) continue;
    const hit = HIT.includes(i) ? sm(s.hit) : 0;
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = hit > 0.5 ? "#9fe07a" : "#f3efe6"; g.beginPath(); g.roundRect(-95, -52, 190, 104, 22); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.font = "900 54px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(hit > 0.5 ? "+" : "=", 0, 4);
    if (hit > 0.5 && s.money > 0) { const m = sm(s.money); g.save(); g.globalAlpha = m; g.lineCap = "round"; for (const [w, cc] of [[18, INK], [9, "#ff4a3a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = cc; g.beginPath(); g.moveTo(-70, -36); g.lineTo(70, 36); g.stroke(); } g.restore(); }
    g.restore();
  }
};

const label = (g: CanvasRenderingContext2D, x: number, y: number, txt: string, bg: string, size = 44, rot = -0.04) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px NunitoBlack, DejaVu Sans, sans-serif`; const w = g.measureText(txt).width + size * 0.9, h = size * 1.45;
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.3); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, size * 0.05); g.restore();
};
const drop = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) => {
  g.beginPath(); g.moveTo(x, y - r * 1.6); g.bezierCurveTo(x + r * 0.9, y - r * 0.4, x + r, y + r, x, y + r); g.bezierCurveTo(x - r, y + r, x - r * 0.9, y - r * 0.4, x, y - r * 1.6); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(x - r * 0.3, y, r * 0.2, r * 0.35, 0, 0, 7); g.fill();
};
// ---------------- tratamento da semente: gotas caindo (k = andamento); chem > 0 = fungicida matando as bactérias
const drawTreat = (g: CanvasRenderingContext2D, t: number, s: { k: number; chem: number }) => {
  tarpBg(g, 0.15);
  const S: [number, number, number, number][] = [[310, 520, 165, 0.3], [700, 470, 150, -0.4], [500, 820, 170, 0.1], [250, 1030, 130, -0.2], [800, 900, 140, 0.5]];
  S.forEach(([x, y, r, a], i) => {
    seed(g, x, y, r, a);
    if (s.k > 0.55) for (let k = 0; k < 8; k++) { const aa = rnd(i * 20 + k) * 6.28, rr = r * (0.2 + rnd(i * 20 + k + 9) * 0.55); bact(g, x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.75, rnd(k + i) * 3, 1.2 * sm((s.k - 0.55) / 0.15), sm((s.chem - rnd(i * 13 + k) * 0.7) / 0.3), t); }
    if (s.chem > 0) for (let k = 0; k < 4; k++) { const aa = rnd(i * 40 + k) * 6.28, rr = r * 0.45; g.globalAlpha = 0.75; g.fillStyle = "#9b4fd0"; g.beginPath(); g.ellipse(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.7, 22, 14, aa, 0, 7); g.fill(); g.globalAlpha = 1; }
  });
  const cols: [string, number, number][] = [["#9b4fd0", 0, 0.3], ["#ff9a2a", 0.22, 0.52], ["#5fd06a", 0.45, 0.75]];
  for (const [c, a0, a1] of cols) { const kk = (s.k - a0) / (a1 - a0); if (kk <= 0 || kk >= 1.2) continue; for (let i = 0; i < 7; i++) { const ph = (kk * 1.6 + i * 0.13) % 1.2; if (ph > 1) continue; drop(g, 150 + i * 120 + rnd(i + a0 * 9) * 40, 60 + ph * 900, 22, c); } }
  if (s.k > 0.05) label(g, 300, 330, "FUNGICIDA", "#d2a6f2", 40); if (s.k > 0.3) label(g, 540, 410, "INSETICIDA", "#ffc58a", 40, 0.03); if (s.k > 0.52) label(g, 700, 490, "INOCULANTE", "#9fe07a", 40);
};
// ---------------- fermento: massa viva cresce; massa esquentada não cresce
const drawBread = (g: CanvasRenderingContext2D, t: number, s: { k: number; heat: number }) => {
  g.fillStyle = "#f2e6cf"; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#e9dcc0" : "#f2e6cf"; g.fillRect(0, i * CH / 10, CW, CH / 20); }
  const bowl = (x: number, y: number, rise: number, hot: boolean) => {
    g.fillStyle = "#f4d79a"; g.beginPath(); g.ellipse(x, y - 60 - rise * 170, 190, 90 + rise * 140, 0, Math.PI, 0); g.lineTo(x + 190, y - 40); g.lineTo(x - 190, y - 40); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < 10 * (1 - (hot ? 1 : 0)) * rise; i++) { g.beginPath(); g.arc(x - 120 + rnd(i) * 240, y - 90 - rnd(i + 5) * rise * 160, 6 + rnd(i + 2) * 6, 0, 7); g.lineWidth = 3; g.stroke(); }
    g.fillStyle = "#3f86c9"; g.beginPath(); g.moveTo(x - 230, y - 50); g.lineTo(x + 230, y - 50); g.lineTo(x + 170, y + 110); g.lineTo(x - 170, y + 110); g.closePath(); g.fill(); g.lineWidth = 9; g.stroke();
  };
  bowl(270, 800, sm(s.k), false); bowl(760, 800, 0.05 * sm(s.k), true);
  label(g, 270, 980, "VIVO", "#9fe07a", 52); label(g, 760, 980, "ESQUENTOU", "#ff8a6a", 52);
  // termômetro e calor na massa da direita
  if (s.heat > 0) { const h = sm(s.heat); g.save(); g.translate(930, 430); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(-26, -200, 52, 260, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#e8333a"; g.beginPath(); g.roundRect(-12, 40 - 220 * h, 24, 220 * h, 12); g.fill(); g.beginPath(); g.arc(0, 70, 44, 0, 7); g.fill(); g.stroke(); g.restore();
    g.lineCap = "round"; for (let i = 0; i < 4; i++) { const x = 680 + i * 50, y = 560 - ((t * 120 + i * 40) % 120); g.globalAlpha = 0.7 * h; g.strokeStyle = "#ff6a3a"; g.lineWidth = 9; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(x + Math.sin(k + t * 8) * 10, y - k * 9); g.stroke(); } g.globalAlpha = 1; }
};
// ---------------- "a Embrapa mediu": semente da indústria × tratada na mão, dias passando
const drawCompare = (g: CanvasRenderingContext2D, t: number, s: { day: number }) => {
  tarpBg(g, 0.25);
  const d = s.day; // 0..1 (dia 1 -> dia 6)
  for (const [x, lab, keep, bg] of [[270, "INDÚSTRIA", 0.75, "#9fe07a"], [760, "NA MÃO", 0.2, "#ff8a6a"]] as [number, string, number, string][]) {
    seed(g, x, 720, 200, 0.1);
    for (let k = 0; k < 14; k++) { const aa = rnd(k + x) * 6.28, rr = 200 * (0.15 + rnd(k + x + 9) * 0.55); const die = sm((d * (1 - keep) * 1.6 - rnd(k + x * 2) * 0.8) / 0.2); bact(g, x + Math.cos(aa) * rr, 720 + Math.sin(aa) * rr * 0.75, rnd(k) * 3, 1.3, die, t); }
    label(g, x, 485, lab, bg, 50); // em cima das sementes: a legenda da dublagem passa embaixo
  }
  g.save(); g.translate(CW / 2, 350); g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-150, -80, 300, 160, 30); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.font = "900 84px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`DIA ${1 + Math.floor(Math.min(0.999, d) * 6)}`, 0, 6); g.restore();
};
// ---------------- reinocular todo ano: barras de produtividade (sem escala; só a diferença medida, ~8%)
const drawBars = (g: CanvasRenderingContext2D, t: number, s: { k: number }) => {
  soilBg(g);
  g.fillStyle = "rgba(255,248,230,.92)"; g.beginPath(); g.roundRect(80, 160, CW - 160, CH - 300, 40); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  const base = 960, H0 = 440, k = sm(s.k);
  for (const [x, f, lab, col] of [[330, 1, "SEM", "#c9b48a"], [690, 1.084, "TODO ANO", "#5fbf4a"]] as [number, number, string, string][]) {
    const h = H0 * f * k; g.fillStyle = col; g.fillRect(x - 110, base - h, 220, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(x - 110, base - h, 220, h);
    for (let i = 0; i < 5; i++) { g.fillStyle = "#f2d46a"; g.beginPath(); g.ellipse(x - 60 + (i % 3) * 60, base - h - 26 - Math.floor(i / 3) * 34, 26, 18, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
    label(g, x, base + 70, lab, "#ffffff", 44, 0);
  }
  if (s.k > 0.8) label(g, 690, base - H0 * 1.084 - 120, "+8%", "#ffd23a", 80 * (0.8 + 0.2 * sm((s.k - 0.8) / 0.2)), 0.05);
};
// ---------------- enquete do fim
const drawVote = (g: CanvasRenderingContext2D, t: number, s: { k: number; q?: string; a?: string; b?: string }) => {
  tarpBg(g, 0.3);
  const k = sm(s.k);
  label(g, CW / 2, 380, s.q ?? "E VOCÊ?", "#ffffff", 70 * (0.6 + 0.4 * k), -0.03);
  const p = 1 + 0.04 * Math.sin(t * 6);
  g.save(); g.translate(CW / 2, 560); g.scale(k * p, k * p); label(g, 0, 0, s.a ?? "INOCULA NA HORA", "#9fe07a", 56, -0.02); g.restore();
  g.save(); g.translate(CW / 2, 740); g.scale(k * (2 - p), k * (2 - p)); label(g, 0, 0, s.b ?? "SEMENTE TRATADA", "#8fd0ff", 56, 0.02); g.restore();
};

export const drawBoard = (g: CanvasRenderingContext2D, t: number, s: BoardState) => {
  g.save(); g.clearRect(0, 0, CW, CH);
  if (s.kind === "root") drawRoot(g, t, s);
  else if (s.kind === "seeds") drawSeeds(g, t, s.die);
  else if (s.kind === "cut") drawCut(g, t, s);
  else if (s.kind === "shield") drawShield(g, t, s);
  else if (s.kind === "treat") drawTreat(g, t, s);
  else if (s.kind === "bread") drawBread(g, t, s);
  else if (s.kind === "compare") drawCompare(g, t, s);
  else if (s.kind === "bars") drawBars(g, t, s);
  else if (s.kind === "plants") drawPlants(g, t, s);
  else if (s.kind === "chef") drawChef(g, t, s);
  else if (s.kind === "trials") drawTrials(g, t, s);
  else drawVote(g, t, s);
  // vinheta da tela
  const v = g.createRadialGradient(CW / 2, CH / 2, CH * 0.35, CW / 2, CH / 2, CH * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,6,16,.35)"); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
  g.restore();
};
