// A Mimosa em 2D (mesmo traço dos bonecos: contorno ameixa grosso, cores chapadas com meia-sombra), de perfil virada
// para a direita, mastigando. E a versão "raio-X": corpo azul translúcido mostrando o esôfago e os 4 estômagos (rúmen,
// retículo, omaso, abomaso), o bolo de capim descendo/subindo, micróbios brilhando no rúmen e baba de saliva.
// Espaço de desenho 1200 x 800 (cascos em y = 780).
export const COW_W = 1200, COW_H = 800;
const INK = "#241726";
type G = CanvasRenderingContext2D;
const path = (g: G, pts: [number, number][], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const blob = (g: G, cx: number, cy: number, rx: number, ry: number, k = 0) => {
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.06 * Math.sin(a * 3 + k) + 0.04 * Math.cos(a * 5 + k * 2); const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath();
};
/** contorno do corpo (tronco arredondado) */
const bodyPath = (g: G) => {
  g.beginPath();
  g.moveTo(300, 300); g.bezierCurveTo(420, 250, 700, 255, 850, 285);
  g.bezierCurveTo(920, 300, 925, 470, 880, 540);
  g.bezierCurveTo(760, 585, 460, 590, 330, 560);
  g.bezierCurveTo(240, 540, 230, 330, 300, 300); g.closePath();
};
const headPath = (g: G, chew: number) => {
  g.beginPath();
  g.moveTo(850, 300); g.bezierCurveTo(900, 240, 980, 210, 1040, 235);
  g.bezierCurveTo(1090, 255, 1135, 330, 1140, 380 + chew * 4);
  g.bezierCurveTo(1142, 430 + chew * 6, 1080, 455 + chew * 6, 1030, 440 + chew * 4);
  g.bezierCurveTo(990, 430, 930, 420, 885, 450); g.closePath();
};
export type CowOpts = { chew: number; blink?: number; xray?: boolean; parts?: number; bolus?: number; bolusUp?: boolean; rumenK?: number; microbes?: number; drool?: number; time?: number };
/** desenha a vaca; chew 0..1 (abre/fecha o queixo e mexe de lado) */
export const drawCow = (g: G, o: CowOpts) => {
  const { chew, blink = 0, xray = false } = o;
  const C = xray ? { body: "rgba(120,190,255,0.5)", spot: "rgba(70,120,200,0.35)", skin: "rgba(255,170,190,0.55)", leg: "rgba(120,190,255,0.55)", ink: "#1d3f73" } : { body: "#fbf8f2", spot: "#2b2530", skin: "#f3a9b6", leg: "#f4f0e8", ink: INK };
  const ink = (w = 9) => { g.lineWidth = w; g.strokeStyle = C.ink; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
  // pernas (as do lado de lá mais escuras) e cascos
  for (const [x, dark] of [[360, true], [790, true], [430, false], [860, false]] as [number, boolean][]) {
    path(g, [[x - 28, 500], [x + 28, 500], [x + 24, 752], [x - 24, 752]]); g.fillStyle = dark && !xray ? "#d9d3c8" : C.leg; g.fill(); ink(8);
    path(g, [[x - 27, 748], [x + 27, 748], [x + 30, 782], [x - 30, 782]]); g.fillStyle = xray ? "rgba(40,60,110,0.6)" : "#3a2a24"; g.fill(); ink(7);
  }
  // rabo com tufo
  g.beginPath(); g.moveTo(268, 330); g.bezierCurveTo(215, 380, 220, 470, 232, 560); ink(10);
  blob(g, 234, 585, 22, 38, 2); g.fillStyle = xray ? C.spot : "#2b2530"; g.fill(); ink(7);
  // úbere
  blob(g, 430, 572, 58, 32, 1); g.fillStyle = C.skin; g.fill(); ink(7);
  for (const x of [400, 430, 460]) { path(g, [[x - 7, 595], [x + 7, 595], [x + 5, 622], [x - 5, 622]]); g.fillStyle = C.skin; g.fill(); ink(5); }
  // corpo
  bodyPath(g); g.fillStyle = C.body; g.fill();
  if (!xray) { // meia-sombra embaixo + manchas pretas recortadas no corpo
    g.save(); bodyPath(g); g.clip();
    const gr = g.createLinearGradient(0, 300, 0, 590); gr.addColorStop(0.45, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(70,60,110,0.22)"); g.fillStyle = gr; g.fillRect(200, 240, 760, 360);
    for (const [x, y, rx, ry, k] of [[390, 330, 95, 70, 1], [600, 300, 80, 55, 2], [700, 470, 110, 70, 3], [480, 500, 60, 40, 4], [830, 360, 50, 70, 5]] as number[][]) { blob(g, x, y, rx, ry, k); g.fillStyle = C.spot; g.fill(); }
    g.restore();
  }
  bodyPath(g); ink(10);
  // raio-X por dentro: esôfago e os 4 estômagos
  if (xray) drawGuts(g, o);
  // cabeça (o pescoço está no contorno da cabeça)
  headPath(g, chew); g.fillStyle = C.body; g.fill();
  if (!xray) { g.save(); headPath(g, chew); g.clip(); blob(g, 960, 270, 60, 45, 7); g.fillStyle = C.spot; g.fill(); g.restore(); }
  headPath(g, chew); ink(10);
  // focinho rosado com narinas e a boca que mastiga (o queixo vai de um lado pro outro)
  const jx = Math.sin(chew * Math.PI * 2) * 7, jy = chew * 10;
  blob(g, 1098 + jx * 0.3, 395 + jy * 0.5, 52, 48, 0); g.fillStyle = C.skin; g.fill(); ink(8);
  for (const x of [1092, 1118]) { g.beginPath(); g.ellipse(x + jx * 0.3, 380 + jy * 0.4, 7, 11, 0.3, 0, 7); g.fillStyle = xray ? C.ink : "#7a3a46"; g.fill(); }
  g.beginPath(); g.moveTo(1060 + jx, 425 + jy); g.quadraticCurveTo(1095 + jx, 438 + jy * 1.4, 1128 + jx, 420 + jy); ink(6);
  // olho (pisca), sobrancelha, orelha, chifrinho
  if (blink >= 1) { g.beginPath(); g.moveTo(985, 292); g.quadraticCurveTo(1000, 300, 1015, 292); ink(6); }
  else { g.beginPath(); g.ellipse(1000, 290, 14, 18 * (1 - blink * 0.6), 0, 0, 7); g.fillStyle = xray ? C.ink : INK; g.fill(); if (!xray) { g.beginPath(); g.arc(1005, 283, 5, 0, 7); g.fillStyle = "#fff"; g.fill(); } }
  g.beginPath(); g.moveTo(975, 268); g.lineTo(1018, 263); ink(5);
  path(g, [[940, 250], [880, 228], [905, 268]]); g.fillStyle = C.skin; g.fill(); ink(7);
  path(g, [[975, 228], [985, 188], [1000, 222]]); g.fillStyle = xray ? C.leg : "#efe3c2"; g.fill(); ink(6);
  // baba de saliva pingando
  if (o.drool && o.drool > 0) {
    const d = o.drool, y0 = 430 + jy;
    g.beginPath(); g.moveTo(1084 + jx, y0); g.bezierCurveTo(1086 + jx, y0 + 30 * d, 1080 + jx, y0 + 70 * d, 1083 + jx, y0 + 90 * d);
    g.lineWidth = 9; g.strokeStyle = "rgba(190,230,255,0.9)"; g.stroke();
    g.beginPath(); g.ellipse(1083 + jx, y0 + 96 * d, 9, 13, 0, 0, 7); g.fillStyle = "rgba(190,230,255,0.95)"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#5a8ab5"; g.stroke();
  }
};

/** caminho do esôfago: da boca, descendo pelo pescoço até a entrada do rúmen */
const ESO: [number, number][] = [[1070, 420], [990, 400], [910, 380], [850, 360], [790, 360], [730, 375]];
const along = (t: number): [number, number] => {
  const n = ESO.length - 1, k = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(k), u = k - i;
  return [ESO[i][0] + (ESO[i + 1][0] - ESO[i][0]) * u, ESO[i][1] + (ESO[i + 1][1] - ESO[i][1]) * u];
};
const drawGuts = (g: G, o: CowOpts) => {
  const parts = o.parts ?? 4, rk = o.rumenK ?? 1, time = o.time ?? 0;
  const ink = (w = 7) => { g.lineWidth = w; g.strokeStyle = "#3b1d2a"; g.lineJoin = "round"; g.stroke(); };
  // esôfago (tubo rosado)
  g.beginPath(); ESO.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineCap = "round"; g.lineWidth = 34; g.strokeStyle = "#3b1d2a"; g.stroke(); g.lineWidth = 22; g.strokeStyle = "#f08aa0"; g.stroke();
  // 1 rúmen (o maior, verde-oliva, cheio de capim)
  if (parts >= 1) {
    g.save(); g.translate(540, 420); g.scale(rk, rk); g.translate(-540, -420);
    blob(g, 540, 420, 190, 125, 1); g.fillStyle = "#8fae4a"; g.fill(); ink(8);
    g.save(); blob(g, 540, 420, 190, 125, 1); g.clip();
    g.strokeStyle = "rgba(60,90,30,.6)"; g.lineWidth = 5;
    for (let i = 0; i < 22; i++) { const x = 380 + ((i * 53) % 320), y = 330 + ((i * 37) % 180), a = i * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 12); g.stroke(); }
    g.restore();
    // micróbios brilhando (pontinhos que piscam e se mexem)
    const mic = o.microbes ?? 0;
    for (let i = 0; i < Math.round(60 * mic); i++) {
      const a = i * 2.39996 + time * (0.6 + (i % 5) * 0.2), r = 30 + ((i * 37) % 150);
      const x = 540 + Math.cos(a) * r * 1.05, y = 420 + Math.sin(a) * r * 0.62, tw = 0.5 + 0.5 * Math.sin(time * 9 + i);
      g.beginPath(); g.arc(x, y, 5 + 4 * tw, 0, 7); g.fillStyle = `rgba(255,250,170,${0.55 + 0.45 * tw})`; g.fill();
      g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fillStyle = "#fffef0"; g.fill();
    }
    g.restore();
  }
  // 2 retículo (favo de mel)
  if (parts >= 2) {
    blob(g, 755, 420, 62, 58, 2); g.fillStyle = "#c98f6c"; g.fill(); ink(7);
    g.save(); blob(g, 755, 420, 62, 58, 2); g.clip(); g.strokeStyle = "rgba(90,45,30,.55)"; g.lineWidth = 3;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const x = 705 + c * 20 + (r % 2) * 10, y = 370 + r * 18; g.beginPath(); for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI * 2; const px = x + Math.cos(a) * 9, py = y + Math.sin(a) * 9; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    g.restore();
  }
  // 3 omaso (dobras)
  if (parts >= 3) {
    blob(g, 800, 510, 52, 46, 3); g.fillStyle = "#b87a5c"; g.fill(); ink(7);
    g.save(); blob(g, 800, 510, 52, 46, 3); g.clip(); g.strokeStyle = "rgba(80,40,25,.6)"; g.lineWidth = 4;
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(760, 510 + k * 11); g.quadraticCurveTo(800, 500 + k * 11, 845, 512 + k * 11); g.stroke(); }
    g.restore();
  }
  // 4 abomaso (o "estômago verdadeiro", rosado e comprido)
  if (parts >= 4) { g.beginPath(); g.ellipse(660, 548, 120, 30, -0.08, 0, 7); g.fillStyle = "#ec8fa0"; g.fill(); ink(7); }
  // bolo de capim: desce pelo esôfago até o rúmen (0..1) ou volta para a boca (bolusUp)
  if (o.bolus !== undefined && o.bolus >= 0) {
    const t = o.bolusUp ? 1 - o.bolus : o.bolus, [x, y] = along(t);
    blob(g, x, y, 26, 20, 4); g.fillStyle = "#6f9a32"; g.fill(); ink(6);
    g.strokeStyle = "#a6d05a"; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 14 + k * 10, y - 6); g.lineTo(x - 6 + k * 10, y + 6); g.stroke(); }
  }
};
