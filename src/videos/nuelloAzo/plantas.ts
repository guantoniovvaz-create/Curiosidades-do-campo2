// PLANTAS e bichinhos desenhados no canvas 2D: pé de milho com raiz pobre ou cabeluda, soja com nódulo, as sete latinhas, a bactéria e a caixa do produto.
// Unidades iguais às da gente (1 un = UN metros). (x, y) = onde o caule encontra o chão; y cresce para baixo.
import { INK } from "../pisa/toon";
export type G2 = CanvasRenderingContext2D;
type P2 = [number, number];
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
const mx = (a: number, b: number, k: number) => a + (b - a) * k, cl = (v: number) => Math.min(1, Math.max(0, v));
export const linha = (g: G2, q: P2[], w: number, cor: string) => { g.lineCap = g.lineJoin = "round"; g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const forma = (g: G2, q: P2[], cor: string | CanvasGradient, tr = 8) => { g.lineJoin = "round"; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = cor; g.fill(); if (tr) { g.strokeStyle = INK; g.lineWidth = tr; g.stroke(); } };
export const ponto = (g: G2, x: number, y: number, r: number, cor: string, tr = 0) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = cor; g.fill(); if (tr) { g.strokeStyle = INK; g.lineWidth = tr; g.stroke(); } };
export const oval = (g: G2, x: number, y: number, a: number, b: number, rot: number, cor: string, tr = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 6.2832); g.fillStyle = cor; g.fill(); if (tr) { g.strokeStyle = INK; g.lineWidth = tr; g.stroke(); } };

/** folha comprida de gramínea: sai de (x, y) para o lado `s`, sobe e cai na ponta */
export const fita = (g: G2, x: number, y: number, s: number, L: number, sobe: number, W: number, cor: string, claro: string, tr = 8) => {
  const A: P2[] = [], B: P2[] = [], M: P2[] = [], f = (u: number): P2 => [x + s * L * (u * 0.95), y - sobe * (1.9 * u - 1.9 * u * u * u * 0.86)];
  for (let i = 0; i <= 20; i++) { const u = i / 20, [a, b] = f(u), [c, d] = f(u + 0.01), h = Math.hypot(c - a, d - b) || 1, w = W * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.1 + 0.9 * u)), 0.75); A.push([a - ((d - b) / h) * w, b + ((c - a) / h) * w]); B.push([a + ((d - b) / h) * w, b - ((c - a) / h) * w]); M.push([a, b]); }
  forma(g, [...A, ...B.reverse()], cor, tr); linha(g, M.slice(0, 18), Math.max(2, W * 0.16), claro);
};
export type Raiz = "pobre" | "cabeluda" | "sem";
/** raízes: `k` = quanto já cresceu (0..1), `pelo` = comprimento do pelinho (0..1) */
export const raizes = (g: G2, x: number, y: number, tipo: Raiz, k = 1, pelo = 1, o: { molhada?: boolean; L?: number; tr?: number } = {}) => {
  if (tipo === "sem") return; const cab = tipo === "cabeluda", n = cab ? 13 : 7, L0 = o.L ?? (cab ? 235 : 135), tr = o.tr ?? 1, cor = o.molhada ? "#f3dfb4" : "#ecd3a0", R: { q: P2[]; w: number }[] = [];
  for (let i = 0; i < n; i++) { const d = (i / (n - 1)) * 2 - 1, L = L0 * (1 - 0.34 * d * d) * (0.86 + 0.24 * rnd(i + 3)) * mx(0.35, 1, k), q: P2[] = []; for (let j = 0; j <= 16; j++) { const u = j / 16; q.push([x + d * 16 + d * L * (cab ? 0.62 : 0.6) * Math.pow(u, 0.8) + 9 * Math.sin(u * 6 + i * 2.1) * u, y - 6 + L * (u * (1 - 0.34 * Math.abs(d)))]); } R.push({ q, w: (cab ? 12 : 10) * tr }); }
  const fio: { a: P2; b: P2 }[] = []; if (cab && pelo > 0.03) R.forEach(({ q }, i) => { for (let j = 2; j <= 16; j++) for (const s of [-1, 1]) for (let h = 0; h < 2; h++) { const a = q[j], b = q[j - 1], dx = a[0] - b[0], dy = a[1] - b[1], m = Math.hypot(dx, dy) || 1, l = (17 + 15 * rnd(i * 40 + j * 3 + h + s)) * pelo, u = h * 0.5, X = mx(a[0], b[0], u), Y = mx(a[1], b[1], u); fio.push({ a: [X, Y], b: [X - ((s * dy) / m) * l + (dx / m) * l * 0.5, Y + ((s * dx) / m) * l + (dy / m) * l * 0.5] }); } });
  for (const f of fio) linha(g, [f.a, f.b], 7 * tr, "#8a5f34"); for (const { q, w } of R) linha(g, q, w + 11 * tr, cab ? "#5a3820" : INK); for (const f of fio) linha(g, [f.a, f.b], 3.4 * tr, "#fff0cc");
  for (const { q, w } of R) { linha(g, q, w, cor); linha(g, q.map(([a, b]) => [a - w * 0.2, b] as P2), w * 0.3, "#fff6dc"); }
};
const VF = ["#3f9c3c", "#57b548", "#2f8636", "#6cc452"];
/** pé de milho novo: caule de ~430 un. `bal` = balanço (-1..1) */
export const milho = (g: G2, x: number, y: number, s = 1, o: { raiz?: Raiz; bal?: number; molhada?: boolean; k?: number; pelo?: number; tr?: number; fE?: number; fD?: number } = {}) => {
  /* fE/fD encurtam as folhas da esquerda/direita: pé na mão não tampa o rosto */ const fl = (d: number) => (d < 0 ? o.fE ?? 1 : o.fD ?? 1);
  g.save(); g.translate(x, y); g.scale(s, s); const b = (o.bal ?? 0) * 12, tr = (o.tr ?? 8) / Math.max(0.5, s);
  raizes(g, 0, 0, o.raiz ?? "sem", o.k ?? 1, o.pelo ?? 1, { molhada: o.molhada });
  const X = (h: number) => b * Math.pow(h / 430, 1.6);
  ([[110, 1, 205, 150, 23, 0], [135, -1, 210, 165, 24, 2]] as number[][]).forEach(([h, d, L, sb, w, c]) => fita(g, X(h), -h, d, L * fl(d), sb * (0.5 + 0.5 * fl(d)), w * (0.6 + 0.4 * fl(d)), VF[c], "#c8ee8c", tr));
  const C: P2[] = [[-15, 4], [15, 4], [10 + X(300), -300], [4 + X(400), -400], [-4 + X(400), -400], [-10 + X(300), -300]]; forma(g, C, "#8ccf4e", tr); linha(g, [[-5, -6], [-3 + X(300), -300]], 5, "#d2f49a"); for (const h of [52, 110, 175, 240]) linha(g, [[X(h) - 13, -h], [X(h) + 13, -h - 2]], 5, "#4c8f2e");
  ([[200, 1, 200, 175, 22, 1], [230, -1, 190, 180, 21, 3], [290, 1, 150, 165, 18, 0], [310, -1, 140, 170, 17, 1], [360, 1, 80, 135, 13, 3], [365, -1, 70, 140, 12, 3]] as number[][]).forEach(([h, d, L, sb, w, c]) => fita(g, X(h), -h, d, L * fl(d), sb * (0.5 + 0.5 * fl(d)), w * (0.6 + 0.4 * fl(d)), VF[c], "#d4f6a0", tr));
  g.restore();
};
/** milho alto da lavoura, com espiga e pendão: cabe em 640 x 1180, pé em (320, 1176) */
export const milhoAlto = (g: G2, k: number) => {
  const x = 320, y = 1176; for (let i = 0; i < 11; i++) { const h = 150 + i * 78, s = (i + k) % 2 ? 1 : -1; if (i < 9) fita(g, x, y - h, s, (255 - 11 * i) * (0.86 + 0.2 * rnd(i + k * 9)), 130 + 50 * rnd(i * 3 + k), 27 - i, VF[(i + k) % 4], "#c8ee8c", 9); }
  forma(g, [[x - 19, y], [x + 19, y], [x + 7, 190], [x - 7, 190]], "#84c24a", 9); linha(g, [[x - 7, y - 20], [x - 2, 220]], 6, "#d2f49a"); for (let i = 0; i < 9; i++) linha(g, [[x - 15 + i, y - 90 - i * 90], [x + 15 - i, y - 92 - i * 90]], 6, "#4c8f2e");
  const s = k % 2 ? 1 : -1; g.save(); g.translate(x + s * 16, y - 470); g.rotate(s * 0.36); forma(g, [[-4, 10], [-32, -50], [-28, -130], [0, -182], [28, -130], [32, -50], [4, 10]], "#a6d65c", 8); forma(g, [[-16, -96], [-13, -150], [0, -186], [13, -150], [16, -96]], "#ffd23a", 5); for (let i = 0; i < 5; i++) linha(g, [[(i - 2) * 4, -182], [(i - 2) * 13, -226 - 8 * (i % 2)]], 5, "#b5652a"); g.restore();
  for (let i = 0; i < 6; i++) fita(g, x, y - 560 - i * 62, (i + k) % 2 ? -1 : 1, 215 - 22 * i, 150 + 30 * rnd(i + k * 5), 23 - 2 * i, VF[(i + k + 1) % 4], "#d4f6a0", 9);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.24, q: P2[] = [[x, 205], [x + Math.sin(a) * 90, 205 - Math.cos(a) * 110], [x + Math.sin(a) * 150, 205 - Math.cos(a) * 180]]; linha(g, q, 17, INK); linha(g, q, 9, "#ecc766"); }
};
/** raiz da soja com nódulos: `n` = quanto as bolinhas já cresceram */
export const soja = (g: G2, x: number, y: number, s: number, n: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const P: P2[] = []; for (let j = 0; j <= 20; j++) P.push([10 * Math.sin(j * 0.5), -4 + j * 16]); const L: P2[][] = []; for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1, y0 = 22 + i * 22, l = 190 - 9 * i, q: P2[] = []; for (let j = 0; j <= 12; j++) { const u = j / 12; q.push([P[Math.min(20, Math.round(y0 / 16))][0] + d * l * u, y0 + 70 * u * u + 8 * Math.sin(u * 7 + i)]); } L.push(q); }
  for (const q of L) linha(g, q, 17, INK); linha(g, P, 36, INK); for (const q of L) { linha(g, q, 8, "#e6c992"); linha(g, q.map(([a, b]) => [a, b - 2] as P2), 2.5, "#fff3d4"); } linha(g, P, 25, "#e6c992"); linha(g, P.map(([a, b]) => [a - 6, b] as P2), 6, "#fff3d4");
  let c = 0; for (let i = 0; i < 10; i++) for (const j of [2, 5, 8]) { const at = (c++ * 7) % 30 / 30, k = cl((n * 1.35 - at * 0.95) * 4), q = L[i][j], r = (11 + 9 * rnd(i * 3 + j)) * k * (1 + 0.25 * Math.sin(Math.PI * k)); if (k > 0.02) { ponto(g, q[0], q[1] + (i % 2 ? 8 : -4), r, "#f2a092", 6); ponto(g, q[0] - r * 0.3, q[1] + (i % 2 ? 8 : -4) - r * 0.35, r * 0.3, "#ffe0d4"); } }
  linha(g, [[0, 2], [4, -170]], 26, INK); linha(g, [[0, 2], [4, -170]], 15, "#86b848");
  for (const [X, Y, a, l] of [[-120, -150, -2.6, 96], [122, -160, -0.55, 96], [4, -225, -1.57, 104], [-80, -60, -2.9, 76], [90, -70, -0.25, 76]] as number[][]) { linha(g, [[2, Y * 0.75 + 20], [X * 0.5, Y]], 15, INK); linha(g, [[2, Y * 0.75 + 20], [X * 0.5, Y]], 7, "#86b848"); for (const d of [-1.05, 1.05, 0]) { const A = a + d, lx = X * 0.5 + Math.cos(A) * l * 0.62, ly = Y + Math.sin(A) * l * 0.62; oval(g, lx, ly, l * 0.62, l * 0.36, A, d ? "#4ca63e" : "#63bd4a", 8); linha(g, [[X * 0.5, Y], [lx + Math.cos(A) * l * 0.4, ly + Math.sin(A) * l * 0.4]], 4, "#cdf08c"); } }
  g.restore();
};
export type Azo = { fala?: number; pisca?: boolean; feliz?: boolean; fase?: number; chapeu?: boolean; regador?: number; olhar?: P2; esp?: boolean };
/** a bactéria: bastão curvo verde-água, olho e sorriso, com o rabinho que gira. Centro em (x, y), comprimento ~230 */
export const azo = (g: G2, x: number, y: number, s: number, rot: number, o: Azo = {}) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const f = o.fase ?? 0, R: P2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16; R.push([-104 - 104 * u, 14 + (8 + 17 * u) * Math.sin(u * 9 - f * 6.283)]); } linha(g, R, 17, INK); linha(g, R, 8, "#8fe6d2");
  for (const d of [-60, -20, 20, 60]) for (const q of [-1, 1]) linha(g, [[d, q * 44], [d + 7 * Math.sin(f * 6.283 + d), q * 70]], 7, INK);
  const B: P2[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.2832, c = Math.cos(a), q = Math.sin(a), X = 112 * Math.sign(c) * Math.pow(Math.abs(c), 0.62), Y = 52 * Math.sign(q) * Math.pow(Math.abs(q), 0.8); B.push([X, Y - 15 * (1 - (X / 112) ** 2) + 10]); }
  const G = g.createLinearGradient(0, -60, 0, 60); G.addColorStop(0, "#7cebd0"); G.addColorStop(0.55, "#35c3a8"); G.addColorStop(1, "#1c9686"); forma(g, B, G, 10); linha(g, [[-78, -26], [-30, -37], [6, -39]], 9, "rgba(255,255,255,0.62)"); for (const [a, b, r] of [[-62, 12, 9], [-34, 26, 6], [-46, -8, 5]]) ponto(g, a, b, r, "rgba(10,90,84,0.4)");
  const [ox, oy] = o.olhar ?? [0, 0]; for (const e of [24, 72]) { if (o.feliz || o.pisca) { g.beginPath(); g.arc(e, 2, 13, Math.PI * 1.12, Math.PI * 1.88); g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = "round"; g.stroke(); } else { ponto(g, e, -6, 18, "#ffffff", 6); ponto(g, e + ox * 7, -6 + oy * 7, 9, INK); ponto(g, e + ox * 7 - 3, -10 + oy * 7, 3.4, "#ffffff"); } }
  ponto(g, 4, 18, 9, "rgba(255,130,130,0.6)"); ponto(g, 93, 16, 9, "rgba(255,130,130,0.6)"); const v = o.fala ?? 0; if (v > 0.12) { oval(g, 48, 26, 12, 6 + 9 * v, 0, "#6a1e2c", 6); oval(g, 48, 30 + 5 * v, 7, 3 + 3 * v, 0, "#f07a80"); } else { g.beginPath(); g.arc(48, 14, 16, 0.3, Math.PI - 0.3); g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = "round"; g.stroke(); }
  if (o.chapeu) { g.save(); g.translate(46, -44); g.rotate(-0.08); oval(g, 0, 0, 84, 17, 0, "#e8c66c", 8); forma(g, [[-44, -2], [-36, -46], [0, -56], [36, -46], [44, -2]], "#f4d887", 8); linha(g, [[-41, -10], [41, -10]], 11, "#c2402f"); g.restore(); }
  if (o.regador !== undefined) { g.save(); g.translate(122, 40); g.rotate(0.5 * o.regador); linha(g, [[-34, -20], [0, -4]], 17, INK); linha(g, [[-34, -20], [0, -4]], 8, "#35c3a8"); linha(g, [[52, 6], [112, -36]], 21, INK); linha(g, [[52, 6], [112, -36]], 11, "#d9584a"); forma(g, [[96, -50], [126, -22], [138, -38], [110, -66]], "#f0786a", 7); forma(g, [[-4, -38], [58, -38], [64, 44], [-10, 44]], "#e4604e", 8); g.beginPath(); g.arc(24, -40, 26, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#f0786a"; g.lineWidth = 7; g.stroke(); g.restore(); }
  g.restore();
};
const FT = "NunitoBlack, DejaVu Sans, sans-serif";
const texto = (g: G2, s: string, x: number, y: number, px: number, cor: string, larg: number, al: CanvasTextAlign = "left") => { let f = px; g.font = `900 ${f}px ${FT}`; while (g.measureText(s).width > larg && f > 8) { f -= 1; g.font = `900 ${f}px ${FT}`; } g.textAlign = al; g.textBaseline = "alphabetic"; g.fillStyle = cor; g.fillText(s, x, y); return g.measureText(s).width; };
const MAG = "#b3184f", ROSA = "#cf4a7c";
/** CAIXA do NUELLO AZO, copiada da foto do dono (public/bergvann/produtos/nuello_azo.jpg). Só texto que está na caixa; o miúdo vira risquinho. Meio da base em (x, y), w = largura da frente */
export const caixa = (g: G2, x: number, y: number, w: number) => {
  const e = w / 600; g.save(); g.translate(x, y); g.scale(e, e); g.translate(-300, -720);
  forma(g, [[0, 0], [-62, -34], [-54, 676], [0, 720]], "#c9c5c4", 9 / e); forma(g, [[-2, 62], [-61, 22], [-59, 330], [-1, 388]], "#a8386a", 0); forma(g, [[0, 0], [-62, -34], [540, -44], [600, 0]], "#d8648f", 9 / e); forma(g, [[0, 0], [600, 0], [600, 720], [0, 720]], "#f8f6f3", 9 / e);
  forma(g, [[64, 0], [560, 0], [560, 104], [548, 122], [530, 128], [94, 128], [74, 120], [64, 102]], ROSA, 0); g.fillStyle = "rgba(60,10,34,0.55)"; for (const [a, b, c] of [[120, 48, 210], [350, 48, 150], [120, 72, 330]]) g.fillRect(a, b, c, 9);
  // tulipa
  g.save(); g.translate(112, 262); forma(g, [[0, -66], [22, -40], [26, -12], [0, 22], [-26, -12], [-22, -40]], MAG, 0); for (const s of [-1, 1]) forma(g, [[s * 34, -34], [s * 54, -12], [s * 50, 24], [s * 28, 48], [s * 4, 56], [s * 12, 30], [s * 32, 8]], MAG, 0); g.restore();
  const a = texto(g, "Nuello", 176, 288, 92, "#2f2f38", 225); texto(g, "®", 176 + a + 1, 236, 24, "#2f2f38", 24); texto(g, "Azo", 176 + a + 26, 288, 92, MAG, 130); texto(g, "CONTEÚDO", 540, 506, 19, "#ffffff", 120, "right");
  texto(g, "INOCULANTE LÍQUIDO PARA", 44, 388, 30, "#26262e", 460); texto(g, "SOJA - FEIJÃO - MILHO - TRIGO - ARROZ", 44, 424, 30, "#26262e", 512); texto(g, "PASTAGEM - CANA-DE-AÇÚCAR", 44, 458, 30, "#26262e", 512);
  g.fillStyle = MAG; g.beginPath(); g.roundRect(40, 480, 520, 112, 14); g.fill(); texto(g, "Azospirillum brasilense", 60, 520, 31, "#ffffff", 350); texto(g, "CEPAS Ab-V5 e Ab-V6", 60, 556, 29, "#ffffff", 350); texto(g, "3L", 538, 570, 72, "#ffffff", 110, "right");
  texto(g, "AGITE ANTES DE USAR", 44, 634, 26, "#26262e", 300); g.fillStyle = "rgba(40,34,44,0.4)"; g.fillRect(44, 660, 200, 8); g.fillRect(44, 680, 150, 8); texto(g, "syngenta", 556, 690, 48, "#2c3a34", 200, "right");
  g.restore();
};
/** latinha com uma das sete culturas da caixa. Meio da base em (x, y), ~430 de altura */
export const CULTURAS = ["milho", "trigo", "arroz", "feijao", "soja", "pasto", "cana"] as const;
export const latinha = (g: G2, x: number, y: number, qual: number, bal: number) => {
  g.save(); g.translate(x, y); const T = -118, b = bal * 8;
  const moita = (fo: [string, string], redonda: number, vag: string, curva: number) => { for (const [X, Y, l] of [[-62, -120, 50], [62, -126, 50], [-36, -190, 50], [40, -196, 50], [0, -250, 54], [-74, -60, 40], [74, -64, 40]]) { linha(g, [[0, T], [X * 0.6, T + Y * 0.6]], 13, INK); linha(g, [[0, T], [X * 0.6, T + Y * 0.6]], 6, "#7fae42"); for (const d of [-1.1, 1.1, 0]) { const a = Math.atan2(Y, X) + d, px = X * 0.75 + b + Math.cos(a) * l * 0.5, py = T + Y * 0.8 + Math.sin(a) * l * 0.5; oval(g, px, py, l * 0.56, l * redonda, a, d ? fo[0] : fo[1], 7); } } for (const [X, Y, s] of [[-34, -96, -1], [36, -104, 1], [-6, -60, 1]]) { g.save(); g.translate(X, T + Y); g.rotate(s * 0.5); for (const [w, c] of [[24, INK], [13, vag]] as [number, string][]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * curva, 34, 0, 70); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); } g.restore(); } };
  if (qual === 0) milho(g, 0, T + 4, 0.72, { bal, tr: 7 });
  if (qual === 1) for (let i = 0; i < 7; i++) { const d = i - 3, X = d * 27 + b, Y = T - 250 + 9 * Math.abs(d) + 14 * (i % 2); linha(g, [[d * 8, T], [X, Y]], 15, INK); linha(g, [[d * 8, T], [X, Y]], 7, "#d9b04a"); for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { const yy = Y - j * 15, xx = X + d * j * 0.8; linha(g, [[xx, yy], [xx + s * 15, yy - 32]], 4, "#8a5f1c"); oval(g, xx + s * 7, yy, 8, 12, s * 0.5, "#f4c84e", 5); } }
  if (qual === 2) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) fita(g, s * 6, T, s, 50 + 30 * i, 230 - 50 * i, 12, VF[i], "#d4f6a0", 7); for (let i = 0; i < 6; i++) { const d = (i - 2.5) / 2.5, q: P2[] = []; for (let j = 0; j <= 14; j++) { const u = j / 14; q.push([d * 10 + b * u + d * 62 * u + d * 40 * u * u * u, T - 262 * u + 84 * Math.pow(u, 4) * (0.5 + Math.abs(d))]); } linha(g, q, 12, INK); linha(g, q, 5, "#a9b04a"); q.slice(7).forEach(([X, Y], j) => { for (const s of [-1, 1]) oval(g, X + s * 7, Y + 4, 6, 10, s * -0.4, ["#ffd75a", "#f2b93a"][j % 2], 4); }); } }
  if (qual === 3) moita(["#58ad4a", "#76c95a"], 0.44, "#d9c27a", 16);
  if (qual === 4) moita(["#2f8a3a", "#45a548"], 0.32, "#9cc456", 5);
  if (qual === 5) { for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2); fita(g, s * (4 + j * 3), T, s, 30 + 22 * j + b * 0.4, 205 - 17 * j, 11, VF[i % 4], "#d4f6a0", 7); } }
  if (qual === 6) { for (const [X, h, c, c2] of [[-26, 190, "#a8557a", "#d98fae"], [24, 215, "#8f4468", "#c97a9c"], [0, 235, "#b4628a", "#e39cba"]] as [number, number, string, string][]) { linha(g, [[X * 0.8, T], [X + b, T - h]], 33, INK); linha(g, [[X * 0.8, T], [X + b, T - h]], 21, c); linha(g, [[X * 0.8 - 5, T - 8], [X + b - 5, T - h]], 5, c2); for (let j = 1; j < 6; j++) { const u = j / 6, X1 = mx(X * 0.8, X + b, u); linha(g, [[X1 - 11, T - h * u], [X1 + 11, T - h * u]], 6, "#f0d8b0"); } for (const s of [-1, 1]) { fita(g, X + b, T - h + 8, s, 92, 80, 10, VF[1], "#d4f6a0", 7); fita(g, X + b, T - h + 4, s, 46, 104, 9, VF[3], "#d4f6a0", 7); } } }
  forma(g, [[-60, T - 4], [60, T - 4], [53, 0], [-53, 0]], "#b9c6d2", 9); forma(g, [[-57, T + 30], [57, T + 30], [54, T + 88], [-54, T + 88]], ["#e4604e", "#e8a83a", "#4f9fd8", "#d9584a", "#57a548", "#8fbf3a", "#a8557a"][qual], 0); linha(g, [[-34, T + 12], [-31, -12]], 8, "rgba(255,255,255,0.55)"); oval(g, 0, T - 4, 60, 11, 0, "#6a4226", 8); g.restore();
};
/** porta-retrato de pé: dentro, o jardim cresce com `k`. Meio da base em (x, y), 820 x 640 */
export const retrato = (g: G2, x: number, y: number, k: number) => {
  g.save(); g.translate(x, y); forma(g, [[-410, -640], [410, -640], [410, 0], [-410, 0]], "#a5683a", 12); linha(g, [[-392, -622], [392, -622]], 9, "#d99a5c"); linha(g, [[-392, -622], [-392, -18]], 9, "#d99a5c"); g.save(); g.beginPath(); g.rect(-350, -580, 700, 520); g.clip();
  const q = g.createLinearGradient(0, -580, 0, -60); q.addColorStop(0, "#6cc0f4"); q.addColorStop(0.7, "#e4f6e4"); g.fillStyle = q; g.fillRect(-350, -580, 700, 520); ponto(g, 250, -500, 44, "#ffe27a"); for (const [X, Y] of [[-220, -500], [20, -528]]) for (const d of [-40, 0, 42]) oval(g, X + d, Y - (d ? 0 : 14), 42, 26, 0, "#ffffff");
  for (let i = 0; i < 11; i++) { forma(g, [[-345 + i * 66, -60], [-345 + i * 66, -290], [-320 + i * 66, -318], [-295 + i * 66, -290], [-295 + i * 66, -60]], "#f6ead0", 6); } g.fillStyle = "#5fae3e"; g.beginPath(); g.ellipse(0, -30, 480, 120, 0, 0, 6.3); g.fill();
  const F = ["#ff5a6a", "#ffd23a", "#c86ae0", "#ff8a3a", "#ffffff", "#ff7ab0"]; for (let i = 0; i < 15; i++) { const X = -310 + ((i * 137) % 620), a = cl(k * 1.25 - 0.25 * rnd(i)), h = (110 + 190 * rnd(i + 4)) * mx(0.28, 1, a), Y = -74 - 40 * rnd(i + 2), r = mx(10, 34, a); linha(g, [[X, Y], [X + 6, Y - h]], 15, INK); linha(g, [[X, Y], [X + 6, Y - h]], 7, "#4c9a34"); for (const s of [-1, 1]) oval(g, X + s * 20, Y - h * 0.4, 20, 9, -s * 0.6, "#5fbf42", 5); for (let j = 0; j < 6; j++) { const A = j * 1.047 + i; ponto(g, X + 6 + Math.cos(A) * r * 0.78, Y - h + Math.sin(A) * r * 0.78, r * 0.52, F[i % 6], 5); } ponto(g, X + 6, Y - h, r * 0.46, i % 6 === 1 ? "#a8642a" : "#ffcf3a", 4); }
  g.restore(); g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(-350, -580, 700, 520); g.restore();
};
