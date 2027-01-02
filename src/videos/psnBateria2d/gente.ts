// GENTE DO PLANETA SEM NOÇÃO EM 2D: mesmo traço dos bonecos da roça (contorno ameixa, cabeça grande, manga, mão de verdade), mas com giro livre:
// yaw 0 = de frente, 90 = virado para a direita da tela, 180 = de costas. Cabelo, olho, óculos e bateria andam em volta da cabeça e do tronco, então
// três quartos e costas saem do mesmo desenho. Origem do desenho: x = 0 no meio do corpo, y = 0 na sola, y negativo para cima.
import { INK, Pen, blobPts, mix, mul, shade, thickAngle } from "../pisa/toon";
import { Boca, LUZ, P2, boca, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { suave, tubo } from "../mundoBoi/elenco_bichos";
import { Mao, mao } from "../carpas/elenco_gente";

export type V3 = [number, number, number];
export type { P2, Mao };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const PANO: V3 = [0.76, 0.64, 0.74], PELO: V3 = [0.6, 0.6, 0.74], PELE: V3 = [0.95, 0.83, 0.84], M = 236;

export type Cabelo = "espetado" | "topete" | "coque" | "careca" | "cachos" | "rabo" | "tigela" | "moicano" | "antena" | "bebe" | "franja" | "onda";
export type Look = {
  nome: string; pele: string; roupa: string; calca: string; tenis: string; cabelo: Cabelo; cor: string; pern: number; tor: number; larg: number; hs: number;
  tipo?: "moletom" | "jaqueta" | "jaleco" | "vestido" | "listra" | "camisa" | "macacao"; det?: string; oculos?: boolean; bigode?: string; bat?: string; amassada?: boolean; bw?: number; sobr?: string; cilio?: boolean; sarda?: boolean;
};
/** rosto: ab = abertura do olho [esq, dir da tela de frente] (1 = aberto, 0 = fechado); modo troca o olho fechado; inc = pálpebra brava (+) ou triste (-); sob = [altura, inclinação] */
export type Rosto = { ab: P2; modo?: "sono" | "feliz" | "aperta"; inc: number; baixo: number; sob: P2; olhar: P2; pup: number; ro: number; b: Boca | "sono" | "segura"; bk: number; ba: number };
const F = (ab: number | P2, sob: P2, b: Rosto["b"], x: Partial<Rosto> = {}): Rosto => ({ ab: typeof ab === "number" ? [ab, ab] : ab, inc: 0, baixo: 0, sob, olhar: [0, 0], pup: 1, ro: 1, b, bk: 1, ba: 1, ...x });
export const CARA = {
  serio: F(0.62, [0, 0], "dash", { bk: 1.2 }), tedio: F(0.42, [-1, 0], "dash", { bk: 1.3 }), neutro: F(0.85, [1, 0], "dash"), olha: F(1, [4, 0], "o"),
  feliz: F(0, [5, 0], "riso", { modo: "feliz", ba: 0.6, bk: 0.8 }), sorri: F(0.9, [4, 0], "smileWide", { baixo: 0.16 }), riso: F(0, [7, -3], "riso", { modo: "aperta", ba: 1, bk: 0.95 }),
  susto: F(1, [12, -4], "O", { ro: 1.2, pup: 0.6 }), pavor: F(1, [13, -9], "teeth", { ro: 1.25, pup: 0.45, bk: 1.1 }), segura: F(1, [7, -8], "segura", { ro: 1.18, pup: 0.62 }),
  forca: F([0.35, 0.35], [-4, 8], "teeth", { inc: 0.35, bk: 1.05 }), corre: F(1, [9, -6], "O", { ro: 1.1, pup: 0.8, ba: 0.8 }), sono: F(0, [3, -6], "sono", { modo: "sono" }), pesa: F(0.22, [6, -8], "o"),
  sabe: F([0.55, 0.55], [3, -2], "smirk", { bk: 1.3 }), deboche: F([0.5, 0.66], [2, 5], "grin", { ba: 0.8, baixo: 0.12 }), exame: F([0.8, 0.5], [6, 4], "dash", { olhar: [0, 0.5] }), careta: F([1, 0.5], [8, 0], "lingua", { ro: 1.12, pup: 0.6 }),
  fala: F(0.8, [6, -2], "O", { ba: 0.6 }), ue: F([1, 0.75], [9, -4], "o", { pup: 0.85 }), triste: F(0.7, [5, -9], "frown"),
};
export type Pose = {
  yaw: number; cy: number | null; q: P2; tr: number; cb: number; cd: P2; pe: [P2, P2]; pg: P2; mE: P2; mD: P2; cE: number; cD: number; hE: Mao; hD: Mao; /** 1 na frente do corpo, -1 atrás, 0 = sozinho */ zE: number; zD: number; gE: number; gD: number;
  f: Rosto; lid: number; boch: number; verm: number; num: number; pisca: number; vento: number; bal: number; busto: boolean; luz: number;
};
export const BASE: Pose = { yaw: 0, cy: null, q: [0, 0], tr: 0, cb: 0, cd: [0, 0], pe: [[0, 0], [0, 0]], pg: [0, 0], mE: [-96, 168], mD: [96, 168], cE: 1, cD: 1, hE: "punho", hD: "punho", zE: 0, zD: 0, gE: 0, gD: 0, f: CARA.neutro, lid: 0, boch: 0, verm: 0, num: 99, pisca: 0, vento: 0, bal: 0, busto: false, luz: 0 };
export const pose = (d: Partial<Pose>): Pose => ({ ...BASE, ...d });
export const cara = (f: Rosto, d: Partial<Rosto>): Rosto => ({ ...f, ...d });

// ---------------- elenco
export const NICO: Look = { nome: "nico", pele: "#f7cfa4", roupa: "#ffc81e", calca: "#3c58c8", tenis: "#f0502c", cabelo: "espetado", cor: "#2a7cf0", pern: 0.92, tor: 0.86, larg: 0.98, hs: 1.12, tipo: "moletom", det: "#fff3c8", bat: "#f0762a", amassada: true, bw: 206 };
export const DUDU: Look = { nome: "dudu", pele: "#ffdcb8", roupa: "#1f9c4c", calca: "#43357a", tenis: "#f4f0ff", cabelo: "topete", cor: "#f2591e", pern: 1.0, tor: 0.9, larg: 0.96, hs: 1.1, tipo: "jaqueta", det: "#d8f24a", bw: 204, sarda: true };
export const MAE: Look = { nome: "mae", pele: "#f3c096", roupa: "#e8428c", calca: "#f3c096", tenis: "#ffc81e", cabelo: "coque", cor: "#8a3cd8", pern: 1.3, tor: 1.02, larg: 1.02, hs: 1.06, tipo: "vestido", det: "#ffd94a", bw: 200, cilio: true };
export const MEDICO: Look = { nome: "medico", pele: "#f5d2b0", roupa: "#f6f4fb", calca: "#4a5aa8", tenis: "#5a3a2a", cabelo: "careca", cor: "#7a5a3a", pern: 1.3, tor: 1.08, larg: 1.02, hs: 1.06, tipo: "jaleco", det: "#39b8c8", oculos: true, bigode: "#5a3a22", bw: 200 };
export const BEBE: Look = { nome: "bbnico", pele: "#f7cfa4", roupa: "#ffc81e", calca: "#ffc81e", tenis: "#ffc81e", cabelo: "bebe", cor: "#2a7cf0", pern: 0.3, tor: 0.72, larg: 0.98, hs: 1.06, tipo: "macacao", det: "#fff3c8", bat: "#f0762a", amassada: true, bw: 190 };
export const bebe = (i: number): Look => ({ ...BEBE, nome: "bb" + i, pele: ["#8a5230", "#ffdcb8", "#b87848", "#f5c9a0", "#6a3c24"][i % 5], roupa: ["#ff7ab8", "#52c8f0", "#a8e03c", "#c89bff", "#ff8a4a"][i % 5], calca: "#fff", cabelo: (["cachos", "bebe", "rabo", "moicano", "bebe"] as Cabelo[])[i % 5], cor: ["#2c1a24", "#b8642a", "#e83c6a", "#28a878", "#ffc81e"][i % 5], bat: undefined, amassada: false });
const P_ = (i: number, d: Partial<Look>): Look => ({ nome: "povo" + i, pele: "#f5c9a0", roupa: "#28b4b4", calca: "#4a3a7a", tenis: "#f4f0ff", cabelo: "tigela", cor: "#2c1a24", pern: 1.25, tor: 1.02, larg: 1, hs: 1.02, tipo: "camisa", bw: 200, ...d });
export const CORREDOR = P_(0, { nome: "corredor", pele: "#e0a070", roupa: "#ff8a1e", calca: "#2c6ad0", tenis: "#e8342c", cabelo: "moicano", cor: "#2fae3c", tipo: "listra", det: "#fff3dc", pern: 1.3 });
export const RISONHA = P_(1, { nome: "risonha", pele: "#8a5230", roupa: "#ffd21e", calca: "#8a5230", tenis: "#e8342c", cabelo: "cachos", cor: "#e83c8a", tipo: "vestido", det: "#f0502c", cilio: true });
export const POVO: Look[] = [
  P_(2, { cabelo: "antena", pele: "#a8dc5a", roupa: "#7a4ae0", calca: "#2c2450", det: "#ffd21e", tipo: "jaqueta" }), P_(3, { cabelo: "rabo", cor: "#ffb31e", roupa: "#28a8d8", calca: "#e8428c", pele: "#ffdcb8", tipo: "listra", det: "#ffffff", cilio: true }),
  P_(4, { cabelo: "tigela", cor: "#c8323c", roupa: "#3c9a5a", calca: "#6a4a2a", larg: 1.18, pele: "#e9b48c", bigode: "#a8282c" }), P_(5, { cabelo: "onda", cor: "#1fb89a", roupa: "#f0e0ff", calca: "#8a3cd8", pele: "#6a3c24", tipo: "jaqueta", det: "#ff8a1e" }),
  P_(6, { cabelo: "franja", cor: "#3a2a5a", roupa: "#ff6a5a", calca: "#f5c9a0", tipo: "vestido", det: "#fff3c8", cilio: true }), P_(7, { cabelo: "careca", cor: "#b8b0c8", roupa: "#ffb31e", calca: "#3a5a4a", pele: "#c98f68", bigode: "#d8d2e4", larg: 1.12 }),
];
export const CRIANCAS: Look[] = POVO.map((o, i) => ({ ...o, nome: "cri" + i, pern: 0.9 + 0.06 * (i % 3), tor: 0.84, hs: 1.1, bigode: undefined, cabelo: (["antena", "rabo", "tigela", "onda", "franja", "moicano"] as Cabelo[])[i], cor: ["#2c1a24", "#ffb31e", "#c8323c", "#1fb89a", "#3a2a5a", "#ff6ac0"][i], bw: 192 }));

// ---------------- bateria
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg" };
export const corCarga = (n: number) => (n <= 15 ? "#ff3a2a" : n <= 50 ? "#ffa51f" : "#9dff2e");
const ret = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => { const o: P2[] = []; for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]) for (let i = 0; i <= 6; i++) o.push([cx + r * Math.cos(rad(a + 15 * i)), cy + r * Math.sin(rad(a + 15 * i))]); return o; };
const digito = (g: CanvasRenderingContext2D, ch: string, x: number, y: number, w: number, h: number, e: number, on: string) => {
  const s = SEG[ch] ?? "", k = e / 2, q = 2.2, H = (yy: number): number[][] => [[x + q, yy], [x + k + q, yy - k], [x + w - k - q, yy - k], [x + w - q, yy], [x + w - k - q, yy + k], [x + k + q, yy + k]], V = (xx: number, a: number, b: number): number[][] => [[xx, a + q], [xx + k, a + k + q], [xx + k, b - k - q], [xx, b - q], [xx - k, b - k - q], [xx - k, a + k + q]], m = y + h / 2;
  const A: Record<string, number[][]> = { a: H(y), g: H(m), d: H(y + h), f: V(x, y, m), b: V(x + w, y, m), e: V(x, m, y + h), c: V(x + w, m, y + h) };
  for (const pas of [0, 1]) for (const [n, pt] of Object.entries(A)) { const lig = s.includes(n); if (lig !== !!pas) continue; g.beginPath(); pt.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = lig ? on : "rgba(255,255,255,0.055)"; g.shadowColor = on; g.shadowBlur = lig ? 16 : 0; g.fill(); if (lig) { g.shadowBlur = 0; g.fill(); } }
  g.shadowBlur = 0;
};
/** face de trás da bateria, com o meio em (0, 0) */
export const face = (p: Pen, bw: number, bh: number, cor: string, num: number, apaga: number, amassada: boolean) => {
  const g = p.g, x = bw / 2, y = bh / 2, on = corCarga(num), B = amassada ? suave([[-x + 14, -y], [-x * 0.3, -y + 5], [x * 0.3, -y], [x - 16, -y + 2], [x, -y + 20], [x - 5, 0], [x, y - 18], [x - 16, y], [x * 0.2, y - 5], [-x * 0.4, y], [-x + 14, y - 1], [-x, y - 18], [-x + 6, 8], [-x, -y + 18]]) : ret(-x, -y, x, y, 26);
  p.gradFill(B, mix(cor, "#ffffff", 0.12), mul(cor, [0.72, 0.66, 0.78]), LUZ); p.clip(B, () => { for (let i = 0; i < 9; i++) p.stroke([[-x + 8 + i * bw / 9, y - 4], [-x + 18 + i * bw / 9, y - 20]], 2.4, mix(cor, INK, 0.3)); p.stroke([[-x + 20, -y + 11], [x - 40, -y + 10]], 5, mix(cor, "#ffffff", 0.45)); }); p.poly(B, null, 11);
  const V = ret(-x + 17, -y + 20, x - 17, y - 26, 15); p.poly(V, "#150b22", 8);
  p.clip(V, () => { g.fillStyle = "rgba(150,120,255,0.13)"; g.beginPath(); g.moveTo(-x, -y); g.lineTo(-x * 0.1, -y); g.lineTo(-x * 0.62, y); g.lineTo(-x, y); g.fill(); g.strokeStyle = "rgba(255,255,255,0.04)"; g.lineWidth = 2; for (let yy = -y; yy < y; yy += 6) { g.beginPath(); g.moveTo(-x, yy); g.lineTo(x, yy); g.stroke(); } });
  if (!apaga) {
    const s = String(Math.max(0, Math.round(num))).padStart(2, "0"), dw = bw * 0.235, dh = bh * 0.4, y0 = -y + 20 + bh * 0.095; g.save(); g.transform(1, 0, -0.06, 1, 0, 0); digito(g, s[0], -bw * 0.05 - dw - 3, y0, dw, dh, bw * 0.078, on); digito(g, s[1], bw * 0.05 + 3, y0, dw, dh, bw * 0.078, on); g.restore();
    const n = num <= 0 ? 0 : Math.max(1, Math.ceil(num / 20)), c = (bw - 74) / 5; for (let i = 0; i < 5; i++) { g.fillStyle = i < n ? on : "rgba(255,255,255,0.1)"; g.beginPath(); g.roundRect(-x + 37 + i * c + 3, y - 26 - bh * 0.155, c - 6, bh * 0.085, 4); g.fill(); }
  }
  for (const s of [-1, 1]) { p.dot(s * (x - 15), y - 13, 5.5); p.dot(s * (x - 15), y - 13, 3, "#d8d2e8"); }
  p.poly([[-3, y - 20], [7, y - 20], [2, y - 14], [8, y - 14], [-5, y - 3], [-1, y - 11], [-7, y - 11]], "#ffe715", 2.5);
  if (amassada) { p.stroke([[x - 44, -y + 24], [x - 34, -y + 34], [x - 40, -y + 42]], 2.6, "rgba(230,225,255,0.7)"); p.stroke([[x - 34, -y + 34], [x - 22, -y + 36]], 2.2, "rgba(230,225,255,0.7)"); for (const a of [34, -40]) { const c: P2 = [-x + 20, y - 15]; p.band([gira([c[0] - 24, c[1]], rad(a), c), gira([c[0] + 24, c[1]], rad(a), c)], "#f4e2c0", 12, 3.4); } p.stroke([[x - 52, y - 8], [x - 42, y - 17], [x - 34, y - 9]], 3, mix(cor, INK, 0.45)); }
};
const cabo = (p: Pen, x: number, y: number, L: number, bal: number, nosso: boolean) => {
  const fx = x + bal * 46, c = curva([x, y], [x + 30 + bal * 12, y + L * 0.5], [fx, y + L], 14); p.stroke(c, 17); p.stroke(c, 8, "#8f88a8"); const a = Math.atan2(c[14][1] - c[11][1], c[14][0] - c[11][0]), G = (q: P2[]) => q.map(([u, v]) => gira([fx + u, y + L + v], a, [fx, y + L]));
  if (nosso) { p.poly(G([[-2, -12], [26, -15], [26, 15], [-2, 12]]), "#ffc81e", 6); const s: P2[] = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, t = (i / 10) * 6.283; s.push([40 + r * Math.cos(t), r * Math.sin(t)]); } p.poly(G(s), "#ffe98a", 5); return; }
  for (const v of [-7, 7]) { p.stroke(G([[28, v], [44, v]]), 10); p.stroke(G([[28, v], [43, v]]), 4.5, "#e8e4f4"); } p.poly(G([[-2, -11], [28, -16], [28, 16], [-2, 11]]), "#4a3a6a", 6);
};

// ---------------- cabeça (meio em 0,0)
const nuvem = (p: Pen, l: number[][], cor: string, ow: number, riscos = true) => { // bolas que viram uma massa só
  for (const [x, y, r] of l) p.dot(x, y, r + ow * 0.62); for (const [x, y, r] of l) { const gr = p.g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.15, x, y, r * 1.15); gr.addColorStop(0, mix(cor, "#ffffff", 0.16)); gr.addColorStop(0.55, cor); gr.addColorStop(1, mul(cor, [0.78, 0.74, 0.86])); p.g.fillStyle = gr; p.g.beginPath(); p.g.arc(x, y, r, 0, 7); p.g.fill(); }
  if (riscos) for (const [x, y, r] of l) p.arc(x, y, r * 0.62, r * 0.6, 195, 290, 3.2, mix(cor, INK, 0.36));
};
const HL: Partial<Record<Cabelo, number[]>> = { // altura da linha do cabelo a cada 30 graus, da testa até a nuca
  espetado: [34, 32, 16, -12, -38, -50, -52], topete: [40, 36, 12, -14, -34, -46, -48], coque: [34, 26, 4, -20, -18, -24, -28], cachos: [32, 28, 8, -18, -42, -52, -54], rabo: [30, 26, 6, -16, -34, -42, -44], tigela: [26, 25, 20, 4, -24, -40, -42], moicano: [62, 60, 52, 48, 40, 20, 0], antena: [78, 78, 78, 78, 78, 78, 78], franja: [18, 20, 4, -52, -70, -74, -76], onda: [36, 30, 10, -16, -36, -48, -50], bebe: [200, 200, 200, 200, 200, 200, 200], careca: [200, 200, 200, 200, 200, 200, 200],
};
const DENTE: Partial<Record<Cabelo, [number, number]>> = { espetado: [9, 7], topete: [3, 9], cachos: [6, 9], rabo: [5, 8], tigela: [3, 12], coque: [3, 5], franja: [5, 9], onda: [5, 7] };
export const cabeca = (p: Pen, L: Look, P: Pose, phi: number) => {
  const g = p.g, A = 118 * L.hs, B = 112 * L.hs, u = (2 * A) / 100, ow = 5 * 2.36, f = P.f, rf = rad(phi), vm = P.verm, pele = mix(L.pele, "#ff4a34", 0.62 * vm), cor = L.cor;
  const wid = (el: number) => Math.pow(Math.max(0, Math.cos(el)), 0.84) * (1 - 0.07 * Math.sin(el)) + P.boch * 0.34 * Math.exp(-(((el / 0.01745 + 27) / 19) ** 2));
  const S = (az: number, el: number, k = 1): [number, number, number] => { const e = rad(el), a = rad(az) + rf; return [A * wid(e) * Math.sin(a) * k, -B * Math.sin(e) * k, Math.cos(e) * Math.cos(a)]; };
  /** ponto livre em volta da cabeça: lado, cima, frente (em raios) */
  const T3 = (l: number, c: number, fr: number): [number, number, number] => [A * (l * Math.cos(rf) + fr * Math.sin(rf)), -B * c, fr * Math.cos(rf) - l * Math.sin(rf)];
  const lado = (s: number, k = 1): P2[] => { const o: P2[] = []; for (let i = 0; i <= 36; i++) { const e = -90 + 5 * i, r = rad(e); o.push([s * A * wid(r) * k, -B * Math.sin(r) * k]); } return o; };
  const hp: P2[] = [...lado(1).reverse(), ...lado(-1).slice(1, -1)], thick = thickAngle(LUZ);
  // --- atrás: orelha, coque, mechas que ficam do outro lado
  const orelha = (s: number) => { const [x, y, z] = S(s * 92, -6); return { x, y, z, d: () => { const r = 0.2 * A, c = Math.max(0.68, Math.abs(Math.cos(rad(s * 92 - s * 65) + rf))); p.ell(x, y, r * c, r * 1.15, pele, ow * 0.8); p.arc(x, y + 2, r * 0.5 * c, r * 0.6, 200, 340, 4, mix(pele, INK, 0.45)); } }; };
  const or = [orelha(-1), orelha(1)], bolas: { q: number[][]; z: number; cor?: string; ex?: () => void }[] = [], esp: { az: number; el: number; len: number; w: number; up: number }[] = [];
  if (L.cabelo === "coque") { const [x, y, z] = T3(0, 1.16, -0.42), r = 0.45 * A; bolas.push({ q: [[x, y, r]], z, ex: () => { const s: P2[] = []; for (let i = 0; i < 26; i++) { const a = i * 0.42, q = r * (0.9 - i * 0.034); s.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } p.stroke(s, 4, mix(cor, INK, 0.45)); p.stroke(curva([x - r * 0.72, y + r * 0.68], [x, y + r * 0.96], [x + r * 0.72, y + r * 0.68]), 20); p.stroke(curva([x - r * 0.72, y + r * 0.68], [x, y + r * 0.96], [x + r * 0.72, y + r * 0.68]), 10, L.det ?? "#ffe715"); } }); }
  if (L.cabelo === "rabo") for (const s of [-1, 1]) { const q = [[1.18, 0.34, 0.25], [1.34, 0.06, 0.28], [1.38, -0.28, 0.22], [1.32, -0.54, 0.14]].map(([l, c, r]) => { const v = T3(s * l, c, -0.12); return [v[0] - P.vento * 12 * (0.5 - c), v[1] + 4 * P.bal * s, r * A]; }); bolas.push({ q, z: T3(s, 0, -0.12)[2], ex: () => { const v = T3(s * 1.04, 0.46, -0.12); p.dot(v[0], v[1], 17); p.dot(v[0], v[1], 11, "#ffe715"); } }); }
  if (L.cabelo === "topete") { const q = [[0, 0.86, 0.62, 0.34], [0.12, 1.06, 0.62, 0.34], [0, 1.28, 0.42, 0.36], [-0.06, 1.42, 0.1, 0.32], [0, 1.3, -0.2, 0.3], [0, 1.06, -0.34, 0.3]].map(([l, c, fr, r], i) => { const v = T3(l, c, fr); return [v[0] - P.vento * i * 5, v[1] + P.bal * i * 2.5, r * A]; }); bolas.push({ q, z: 9 }); }
  if (L.cabelo === "onda") { const q = [[-0.62, 0.62, 0.55, 0.28], [-0.2, 0.82, 0.62, 0.32], [0.28, 0.86, 0.56, 0.34], [0.62, 0.66, 0.3, 0.3], [0, 1.04, 0.1, 0.36], [-0.55, 0.8, -0.1, 0.32], [0.5, 0.84, -0.3, 0.3], [0, 0.9, -0.5, 0.34]].map(([l, c, fr, r]) => { const v = T3(l, c, fr); return [v[0], v[1], r * A]; }); bolas.push({ q, z: 9 }); }
  if (L.cabelo === "moicano") { const q = [[0.82, 0.62], [1.02, 0.42], [1.18, 0.1], [1.16, -0.3], [0.98, -0.66], [0.66, -0.92], [0.3, -1.02]].map(([c, fr], i) => { const v = T3(0, c, fr); return [v[0] - P.vento * 4, v[1] + P.bal * 3, (0.27 - 0.012 * i) * A, v[2]]; }); bolas.push({ q: q.filter((v) => v[3] < -0.1), z: -1 }); bolas.push({ q: q.filter((v) => v[3] >= -0.1), z: 9 }); }
  if (L.cabelo === "cachos") { const t: number[][] = [], fr: number[][] = []; const pr = HL.cachos!; for (let e = -45; e <= 90; e += 24) for (let a = 0; a < 360; a += Math.max(24, 24 / Math.max(0.3, Math.cos(rad(e))))) { const aa = a > 180 ? 360 - a : a, h = pr[Math.min(6, Math.round(aa / 30))]; if (e < h - 2) continue; const v = S(a, e, 1.05); (v[2] < 0 ? t : fr).push([v[0], v[1], A * (0.235 + 0.03 * Math.sin(a * 3 + e))]); } bolas.push({ q: t, z: -1 }, { q: fr, z: 9 }); }
  if (L.cabelo === "careca") for (const s of [-1, 1]) { const q = [[100, 10, 0.17], [104, -8, 0.2], [118, -24, 0.19], [134, 4, 0.18], [140, -18, 0.2], [160, -6, 0.18], [168, -26, 0.18]].map(([a, e, r]) => { const v = S(s * a, e, 1.02); return [v[0], v[1], r * A, v[2]]; }); bolas.push({ q: q.filter((v) => v[3] < -0.05), z: -1 }, { q: q.filter((v) => v[3] >= -0.05), z: 9 }); }
  if (L.cabelo === "espetado") { for (let i = 0; i < 8; i++) esp.push({ az: i * 45 + 12, el: 28, len: 62 + 14 * (i % 2), w: 40, up: 0.7 }); for (let i = 0; i < 5; i++) esp.push({ az: i * 72 + 30, el: 60, len: 84 - 10 * (i % 2), w: 42, up: 1.1 }); esp.push({ az: 0, el: 88, len: 92, w: 42, up: 1 }); for (const a of [-155, -120, 120, 155, 180]) esp.push({ az: a, el: -8, len: 44, w: 30, up: -0.1 }); for (const a of [-34, -8, 20]) esp.push({ az: a, el: 46, len: 54, w: 36, up: 0.25 }); }
  const espinho = (e: (typeof esp)[0]) => { const [bx, by, z] = S(e.az, e.el, 0.97), a = rad(e.az) + rf, r = rad(e.el); let dx = Math.cos(r) * Math.sin(a) - P.vento * 0.5, dy = -(Math.sin(r) + e.up) + P.bal * 0.28; const l = Math.max(0.55, Math.hypot(dx, dy)); dx /= l; dy /= l; const t: P2 = [bx + dx * e.len * L.hs, by + dy * e.len * L.hs], n: P2 = [-dy * e.w * L.hs * 0.62, dx * e.w * L.hs * 0.62], m1: P2 = [(bx + t[0]) / 2 + n[0] * 0.72, (by + t[1]) / 2 + n[1] * 0.72], m2: P2 = [(bx + t[0]) / 2 - n[0] * 0.5, (by + t[1]) / 2 - n[1] * 0.5], b1: P2 = [bx + n[0] - dx * 10, by + n[1] - dy * 10], b2: P2 = [bx - n[0] - dx * 10, by - n[1] - dy * 10]; const c1 = curva(b1, m1, t, 8), c2 = curva(t, m2, b2, 8), q = [...c1, ...c2.slice(1)]; return { z, t: e.el, d: () => { p.poly(q, z < 0 ? shade(cor, 0.8) : mix(cor, e.el > 40 ? "#ffffff" : cor, 0.06), 0); p.stroke(q, 9.5); p.stroke(curva([bx - n[0] * 0.3, by - n[1] * 0.3], [(bx + m2[0]) / 2, (by + m2[1]) / 2], [(t[0] + bx) / 2, (t[1] + by) / 2]), 4, mix(cor, "#ffffff", 0.42)); } }; };
  const E = esp.map(espinho).sort((a, b) => a.z - b.z);
  for (const o of or) if (o.z < 0) o.d(); for (const b of bolas) if (b.z < 0) { nuvem(p, b.q, shade(b.cor ?? cor, 0.84), ow); b.ex?.(); } for (const e of E) if (e.z < -0.02) e.d();
  if (L.cabelo === "antena") for (const s of [-1, 1]) { const a = T3(s * 0.34, 0.88, 0), b = T3(s * 0.56, 1.52, 0.05); b[0] -= P.vento * 20; b[1] += P.bal * 8; p.stroke(curva([a[0], a[1]], [(a[0] + b[0]) / 2 + s * 10, (a[1] + b[1]) / 2], [b[0], b[1]]), 15); p.stroke(curva([a[0], a[1]], [(a[0] + b[0]) / 2 + s * 10, (a[1] + b[1]) / 2], [b[0], b[1]]), 6, pele); nuvem(p, [[b[0], b[1], 0.17 * A]], "#ffb31e", ow * 0.8, false); }
  // --- crânio
  p.shadedFill(hp, pele, mul(pele, PELE), LUZ, A, 0.42); if (P.luz) p.clip(hp, () => { const gr = g.createRadialGradient(0, B * 1.1, 10, 0, B * 0.9, A * 1.5); gr.addColorStop(0, `rgba(255,60,30,${0.5 * P.luz})`); gr.addColorStop(1, "rgba(255,60,30,0)"); g.fillStyle = gr; g.fillRect(-2 * A, -2 * B, 4 * A, 4 * B); });
  const vis = Math.cos(rf) > -0.55;
  if (vis) for (const s of [-1, 1]) { const [x, y, z] = S(s * 48, -25); if (z > 0.2) { const gr = g.createRadialGradient(x, y, 0, x, y, 0.3 * A); gr.addColorStop(0, `rgba(255,70,60,${0.26 + 0.3 * vm})`); gr.addColorStop(1, "rgba(255,70,60,0)"); p.clip(hp, () => { g.fillStyle = gr; g.fillRect(x - A, y - A, 2 * A, 2 * A); }); if (P.boch > 0.2) { p.arc(x, y, 0.27 * A * z, 0.27 * A, s > 0 ? -40 : 120, s > 0 ? 60 : 220, 4.5, mix(pele, INK, 0.4)); } if (L.sarda) for (const [a, e] of [[40, -18], [48, -24], [55, -17]]) { const v = S(s * a, e); if (v[2] > 0.1) p.dot(v[0], v[1], 4, mix(pele, "#a8501e", 0.7)); } } }
  p.inkRing(hp, ow, thick); if (vis) rosto(p, L, P, S, u, A, pele, rf);
  // --- cabelo em cima do crânio
  const pr = HL[L.cabelo]!, hl = (az: number) => { const a = Math.abs(((az + 540) % 360) - 180) / 30, i = Math.min(5, Math.floor(a)); return pr[i] + (pr[i + 1] - pr[i]) * (a - i); }, dn = DENTE[L.cabelo];
  if (pr[0] < 90) {
    const n = 54, linha: P2[] = []; for (let i = 0; i <= n; i++) { const v = -90 + (180 * i) / n, az = v - phi; let e = hl(az); if (dn) { const c = Math.abs((((az + 720) * dn[0]) / 90) % 2 - 1); e += dn[1] * (c - 0.5); } const q = S(az, Math.min(86, e), 1.03); linha.push([q[0], q[1]]); }
    const eR = Math.min(86, hl(90 - phi)), eL = Math.min(86, hl(-90 - phi)), top: P2[] = []; for (let i = 0; i <= 20; i++) { const e = rad(eR + ((90 - eR) * i) / 20); top.push([A * wid(e) * 1.035, -B * Math.sin(e) * 1.035]); } for (let i = 1; i <= 20; i++) { const e = rad(90 + ((eL - 90) * i) / 20); top.push([-A * wid(e) * 1.035, -B * Math.sin(e) * 1.035]); }
    const K = [...top, ...linha]; p.shadedFill(K, cor, mul(cor, PELO), LUZ, A, 0.35);
    p.clip(K, () => { for (let i = -5; i <= 5; i++) { const a = i * 17 + 6, q0 = S(a - phi, Math.min(70, hl(a - phi) + 9)), q1 = S(a * 0.7 - phi, 48), q2 = S(a * 0.3 - phi, 78); p.stroke(curva([q0[0], q0[1]], [q1[0], q1[1]], [q2[0], q2[1]], 10), 3.6, i % 2 ? mix(cor, INK, 0.34) : mix(cor, "#ffffff", 0.3)); } });
    p.poly(K, null, ow * 0.92);
  }
  if (L.cabelo === "bebe" || L.cabelo === "careca") { const v = T3(0, 0.98, 0.05), h = L.cabelo === "bebe" ? 1 : 0.55; for (const k of L.cabelo === "bebe" ? [-1, 0, 1] : [-1, 1]) { const c = curva([v[0] + k * 7, v[1] + 4], [v[0] + k * 20 * h - P.vento * 10, v[1] - 30 * h], [v[0] + (k * 32 + 10) * h - P.vento * 26, v[1] - (48 - 12 * Math.abs(k)) * h + P.bal * 12]); p.stroke(c, L.cabelo === "bebe" ? 19 : 9); if (L.cabelo === "bebe") p.stroke(c, 9, cor); } }
  for (const e of E) if (e.z >= -0.02 && e.z < 0.35 && e.t < 20) e.d(); /* mecha baixa vista de ponta parecia um rosto na nuca */ for (const o of or) if (o.z >= 0) o.d(); for (const e of E.filter((q) => q.z >= -0.02 && q.t >= 20).sort((a, b) => b.t - a.t)) e.d(); for (const b of bolas) if (b.z >= 0) { nuvem(p, b.q, b.cor ?? cor, ow); b.ex?.(); }
  if (L.oculos) { for (const s of [-1, 1]) { const q = S(s * 92, 2); if (q[2] >= 0) { const e = S(s * 42, 4); p.stroke([[q[0], q[1]], [e[0], e[1]]], 9); } } }
};
const rosto = (p: Pen, L: Look, P: Pose, S: (a: number, e: number, k?: number) => [number, number, number], u: number, A: number, pele: string, rf: number) => {
  const f = P.f, bb = L.pern < 0.5, sep = bb ? 24 : 23, el = bb ? -4 : 1, R0 = (L.oculos ? 0.25 : bb ? 0.25 : 0.245) * A, esc = mix(L.cabelo === "careca" ? "#5a3a22" : L.cor, INK, 0.5), ol: (() => void)[] = [], ob: (() => void)[] = [];
  for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const [x, y, z] = S(s * sep, el); if (z < 0.2) continue; const c = Math.max(0.42, Math.pow(z, 0.75)), rx = R0 * c * f.ro, ry = R0 * 1.14 * f.ro, ab = f.ab[i] * (1 - P.lid);
    if (ab <= 0.08 && z < 0.42) continue;
    if (ab <= 0.08) {
      if (f.modo === "aperta" && !P.lid) p.stroke([[x - s * rx * 0.8, y - ry * 0.55], [x + s * rx * 0.55, y], [x - s * rx * 0.8, y + ry * 0.55]].map(([a, b]) => [2 * x - a, b] as P2), 10);
      else if (f.modo === "feliz" && !P.lid) p.arc(x, y + ry * 0.4, rx * 0.9, ry * 0.8, 200, 340, 10);
      else { p.arc(x, y - ry * 0.1, rx * 0.95, ry * 0.5, 15, 165, 9.5); if (L.cilio) for (const k of [-0.6, 0, 0.6]) p.stroke([[x + k * rx, y + ry * 0.34], [x + k * rx * 1.4, y + ry * 0.66]], 4); }
    } else {
      const E = elipse(x, y, rx, ry); p.poly(E, "#ffffff", 8);
      const pr = R0 * 0.5 * f.pup, px = x + f.olhar[0] * rx * 0.48, py = y + f.olhar[1] * ry * 0.45;
      p.clip(E, () => { p.ell(px, py, pr * Math.max(0.6, c), pr * 1.12, INK, 0); p.dot(px - pr * 0.32, py - pr * 0.42, pr * 0.3, "#ffffff");
        const t = y - ry + (1 - ab) * 2 * ry, inc = f.inc * s * ry; if (ab < 0.99 || f.inc) { p.poly([[x - rx - 9, y - ry - 20], [x + rx + 9, y - ry - 20], [x + rx + 9, t - inc], [x - rx - 9, t + inc]], mix(pele, INK, 0.1), 0); p.stroke([[x - rx - 9, t + inc], [x + rx + 9, t - inc]], 8); }
        if (f.baixo) { const b = y + ry - f.baixo * 2 * ry; p.poly([[x - rx - 9, y + ry + 20], [x + rx + 9, y + ry + 20], [x + rx + 9, b], [x, b - 6], [x - rx - 9, b]], mix(pele, INK, 0.06), 0); p.stroke(curva([x - rx - 9, b + 3], [x, b - 4], [x + rx + 9, b + 3]), 6); } });
      p.poly(E, null, 8); if (L.cilio) for (const k of [0.25, 0.62, 0.95]) { const a = rad(-90 + s * 62 * k); p.stroke([[x + rx * Math.cos(a), y + ry * Math.sin(a)], [x + rx * 1.34 * Math.cos(a), y + ry * 1.32 * Math.sin(a)]], 5); }
    }
    if (!bb) { const w = rx * 0.98, yb = y - ry - 15 - f.sob[0] * 1.5 + (L.nome === "corredor" ? 13 : 0), t = f.sob[1] * 1.5 * s; ob.push(() => p.stroke(curva([x - w, yb + 4 - t], [x, yb - 5], [x + w, yb + 4 + t], 8), L.oculos ? 11 : 13, esc)); } else ob.push(() => p.stroke(curva([x - rx * 0.6, y - ry - 12 - f.sob[0]], [x, y - ry - 18 - f.sob[0]], [x + rx * 0.6, y - ry - 12 - f.sob[0]], 6), 6, esc));
    if (L.oculos) ol.push(() => { const r = 0.4 * A, E = elipse(x, y, r * c, r); p.g.save(); p.path(E, true); p.g.fillStyle = "rgba(190,235,255,0.2)"; p.g.fill(); p.g.restore(); p.stroke([...E], 15); p.stroke([...E], 5, "#7a5ad8"); p.stroke(curva([x - r * 0.55 * c, y - r * 0.6], [x - r * 0.72 * c, y - r * 0.3], [x - r * 0.76 * c, y], 6), 5, "rgba(255,255,255,0.85)"); });
  }
  p.g.save(); { const c: P2[] = []; for (let e = -90; e <= 90; e += 6) { const q = S(90 - (rf * 180) / Math.PI, e, 1); c.push([q[0], q[1]]); } for (let e = 90; e >= -90; e -= 6) { const q = S(-90 - (rf * 180) / Math.PI, e, 1); c.push([q[0], q[1]]); } p.path(c, true); p.g.clip(); for (const o of ob) o(); } p.g.restore(); for (const o of ol) o(); if (L.oculos) { const a = S(-sep, el), b = S(sep, el); if (a[2] > 0.2 && b[2] > 0.2) { const m = S(0, el + 6, 1.03), q = 0.34 * A; p.stroke(curva([a[0] + q * Math.max(0.42, a[2] ** 0.75) * 1.1, a[1] - 6], [m[0], m[1]], [b[0] - q * Math.max(0.42, b[2] ** 0.75) * 1.1, b[1] - 6], 8), 11); } }
  const n = S(0, -15, 1.04); if (n[2] > -0.05) { const r = (bb ? 0.085 : 0.11) * A; p.ell(n[0], n[1], r * (0.85 + 0.15 * n[2]), r * 0.86, mix(pele, "#e8463c", 0.42), 7); p.dot(n[0] - r * 0.3, n[1] - r * 0.3, r * 0.2, "rgba(255,255,255,0.7)"); }
  const m = S(0, bb ? -36 : L.oculos ? -49 : L.bigode ? -43 : -38); if (m[2] > 0.1) { const g = p.g, c = Math.max(0.5, Math.pow(m[2], 0.8)); g.save(); g.translate(m[0], m[1]); g.scale(c, 1); const mu = u * (bb ? 0.84 : 0.96);
    if (f.b === "sono") { const a = f.ba; p.ell(3 * mu, 2 * mu, (6 + 5 * a) * mu, (4 + 9 * a) * mu, "#5a1e28", 3.2 * mu); p.clip(elipse(3 * mu, 2 * mu, (5 + 5 * a) * mu, (3 + 9 * a) * mu), () => p.ell(3 * mu, (6 + 8 * a) * mu, 7 * mu, 5 * mu, "#e86e78", 0)); p.poly(suave([[12 * mu, 4 * mu], [15 * mu, 10 * mu], [14 * mu, 17 * mu], [11 * mu, 17 * mu], [10.5 * mu, 10 * mu]]), "#a8e0ff", 3.4); }
    else if (f.b === "segura") { const s: P2[] = []; for (let i = 0; i <= 30; i++) s.push([(-12 + 0.8 * i) * mu, 1.7 * mu * Math.sin(i * 0.42 + f.ba * 8)]); p.stroke(s, 3.6 * mu); for (const k of [-1, 1]) p.stroke(curva([k * 14.5 * mu, -4.5 * mu], [k * 17 * mu, -0.5 * mu], [k * 15 * mu, 3.5 * mu], 6), 2.2 * mu, mix(pele, INK, 0.55)); }
    else boca(p, f.b, 0, 0, mu, f.bk, f.ba); g.restore(); }
  if (L.bigode) for (const s of [-1, 1]) { const a = S(s * 3, L.oculos ? -28 : -24, 1.03), b = S(s * 22, L.oculos ? -36 : -27, 1.03), c = S(s * 44, L.oculos ? -33 : -18, 1.03); if (Math.min(a[2], b[2]) > 0.02) { const q = curva([a[0], a[1]], [b[0], b[1] + 5], [c[0], c[1]], 12); p.poly(tubo(q, (k) => (L.oculos ? 5.5 : 11) * (1 - (L.oculos ? 0.6 : 0.8) * k) + (L.oculos ? 2.5 : 1.5), true), L.bigode, 5); if (L.oculos && c[2] > 0.05) p.stroke(elipse(c[0] - s * 1, c[1] - 8, 8, 8, s > 0 ? 90 : 90, s > 0 ? -150 : 330), 5, L.bigode); } }
};

// ---------------- corpo
export type Ganchos = { tras?: (p: Pen, E: P2, D: P2) => void; meio?: (p: Pen, E: P2, D: P2) => void; frente?: (p: Pen, E: P2, D: P2) => void };
export const altura = (L: Look) => (L.pern + L.tor) * M + 224 * L.hs;
export const corpo = (p: Pen, L: Look, P: Pose, k: Ganchos = {}) => {
  const g = p.g, rot = rad(P.yaw), s = Math.sin(rot), c = Math.cos(rot), phi = P.cy ?? P.yaw, B = 112 * L.hs, qx = P.q[0], bot = -L.pern * M + P.q[1], chin = bot - L.tor * M, hip = bot - 26, A = rad(P.tr), Q: P2 = [qx, hip], omb = -(L.pern + L.tor) * M + 32 + P.q[1], bb = L.pern < 0.5;
  const Ta = 90 * L.larg * (0.88 + 0.12 * Math.abs(c)), T = { a: Ta, b: 0.5 * (bot - (chin - 52)), nTop: 2.2, nBot: 2.7, egg: L.larg > 1.1 ? 0.18 : 0.12, asym: 0, rot: 0, noise: 0.005, seed: 5 }, tx = qx + 3 * s, tp = blobPts(tx, bot - T.b, T);
  const ombro = (i: number): P2 => gira([tx + i * 0.84 * Ta * Math.max(0.16, Math.abs(c)) + 2 * s, chin + 42], A, Q), mE: P2 = [qx + P.mE[0], omb + P.mE[1]], mD: P2 = [qx + P.mD[0], omb + P.mD[1]], frente = c > -0.35, zE = P.zE || (frente ? (s > 0.5 ? -1 : 1) : -1), zD = P.zD || (frente ? (s < -0.5 ? -1 : 1) : -1);
  const jac = mix(L.roupa, INK, 0.05), lar = (bb ? 38 : 42) * (L.larg > 1.1 ? 1.1 : 1), AL = (bb ? 62 : 52 + 60 * L.tor);
  const braco = (i: -1 | 1) => {
    const a = ombro(i), H = i < 0 ? mE : mD, cc = i < 0 ? P.cE : P.cD, dx = H[0] - a[0], dy = H[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), ld = dx - dy * 1.25 * i, sg = (ld >= 0 ? 1 : -1) * (cc < 0 ? -1 : 1), h = Math.sqrt(Math.max(0, AL * AL - (d * d) / 4)) * 0.62 * Math.abs(cc), cu = curva(a, [(a[0] + H[0]) / 2 - (dy / d) * h * sg, (a[1] + H[1]) / 2 + (dx / d) * h * sg], H, 16), man = cu.slice(0, 15), e = man[14], b = man[13], n = Math.atan2(e[1] - b[1], e[0] - b[0]) + 1.5708, w = lar * 0.44;
    p.stroke(man, lar + 20); p.stroke(man, lar, jac); p.stroke(man.map(([q, v]) => [q + 6, v + 9] as P2), lar - 24, mix(L.roupa, INK, 0.27)); p.stroke(man.map(([q, v]) => [q - 3, v - 5] as P2), lar - 17, jac); if (L.tipo === "listra") for (const j of [4, 8, 12]) { const q = man[j], r = man[j - 1], m = Math.atan2(q[1] - r[1], q[0] - r[0]) + 1.5708; p.stroke([[q[0] + Math.cos(m) * w, q[1] + Math.sin(m) * w], [q[0] - Math.cos(m) * w, q[1] - Math.sin(m) * w]], 9, L.det); }
    p.stroke([[e[0] + Math.cos(n) * w, e[1] + Math.sin(n) * w], [e[0] - Math.cos(n) * w, e[1] - Math.sin(n) * w]], 11, mix(L.roupa, INK, 0.42)); const an = Math.atan2(cu[16][1] - cu[12][1], cu[16][0] - cu[12][0]) + rad(i < 0 ? P.gE : P.gD); mao(p, H, an, i < 0 ? P.hE : P.hD, L.pele, i);
  };
  // bateria: caixa presa nas costas
  const bw = L.bw ?? 200, bh = bw * 0.86, bd = 60, off = Ta * 0.66, by = chin + L.tor * M * 0.5 - 2, cor = L.bat ?? "#7a3fe0", on = corCarga(P.num);
  const bateria = () => {
    g.save(); g.translate(Q[0], Q[1]); g.rotate(A); g.translate(-Q[0], -Q[1]); const xi = tx - s * off, xb = tx - s * (off + bd), hw = (bw / 2) * Math.abs(c), x0 = Math.min(xi, xb) - hw, x1 = Math.max(xi, xb) + hw, y0 = by - bh / 2, y1 = by + bh / 2;
    for (const t of [-0.5, 0.5]) { const x = (x0 + x1) / 2 + t * (x1 - x0) * 0.62; p.poly(ret(x - 15, y0 - 17, x + 15, y0 + 8, 5), t < 0 ? "#ffe715" : "#ff8a1f", 8); }
    if (c < 0.2) { const cx = xb + hw * 0.6 * (s > 0 ? -1 : 1); cabo(p, cx, y1 - 6, bb ? 40 : 96, P.bal, !!L.amassada); }
    const H = ret(x0, y0 + 5, x1, y1 - 3, Math.min(24, (x1 - x0) * 0.3)); p.poly(H, mix(cor, INK, 0.3), 11); p.clip(H, () => { const m = s > 0 ? x1 - bd * s * 0.5 : x0 + bd * -s * 0.5; if (Math.abs(s) > 0.3) { for (const y of [-0.3, -0.14, 0.02]) p.stroke([[m - 10, by + y * bh], [m + 10, by + y * bh]], 6, mix(cor, INK, 0.62)); p.stroke([[m, by + 0.16 * bh], [m, by + 0.34 * bh]], 13, mix(INK, on, 0.2)); p.stroke([[m, by + 0.2 * bh], [m, by + 0.34 * bh]], 7, on); } }); p.poly(H, null, 11);
    if (c < 0) { g.save(); g.translate(xb, by); g.transform(Math.max(0.02, -c), 0.05 * s * c, 0, 1, 0, 0); face(p, bw, bh, cor, P.num, P.pisca, !!L.amassada); g.restore(); }
    g.restore();
  };
  p.rot = null; k.tras?.(p, mE, mD); if (c >= 0) bateria();
  if (!P.busto) {
    const pn0 = L.tipo === "vestido" ? 27 : 46, L0 = Math.hypot(8, L.pern * M + 26 - 22), sep = (bb ? 46 : 30) * Math.max(0.2, Math.abs(c)), fr = s;
    const perna = (i: 0 | 1) => { const sd = i ? 1 : -1, h: P2 = [qx + sd * sep * 0.9, hip], f: P2 = [sd * sep * 1.3 + P.pe[i][0], -22 + P.pe[i][1]], d = Math.hypot(f[0] - h[0], f[1] - h[1]), dob = Math.sqrt(Math.max(0, L0 * L0 - d * d)) * (Math.abs(s) > 0.34 ? 0.46 : 0.14), dir = Math.abs(s) > 0.34 ? Math.sign(s) : sd, j: P2 = [(h[0] + f[0]) / 2 + dir * (2 + dob), (h[1] + f[1]) / 2 - dob * 0.2], a = rad(P.pg[i]) * (Math.abs(s) > 0.34 ? Math.sign(s) : sd);
      const tb = tubo(curva(h, j, f, 12), (z) => pn0 - (L.tipo === "vestido" ? 2 : 10) * z); p.poly(tb, L.calca, 10); p.clip(tb, () => p.stroke(curva([h[0] + 12, h[1]], [j[0] + 13, j[1]], [f[0] + 12, f[1]], 12), 14, mix(L.calca, INK, 0.24))); p.poly(tb, null, 9.5); if (L.tipo === "vestido") { p.stroke([[f[0] - 13, f[1] - 24], [f[0] + 13, f[1] - 24]], 12, "#ffffff"); }
      const tl = 27 + 29 * Math.abs(fr), tr = 27 + 2 * Math.abs(fr), x0 = fr >= 0 ? -tr : -tl, x1 = fr >= 0 ? tl : tr, sb = suave([[-19, -30], [19, -30], [fr >= 0 ? 24 : 20, -8], [x1 - 6, c > 0 ? 2 : -2], [x1, 15], [x1 - 7, 22], [x0 + 7, 22], [x0, 15], [x0 + 6, c > 0 ? 2 : -2], [fr >= 0 ? -20 : -24, -8]]).map(([q, v]) => gira([f[0] + q, f[1] + v], a, f)); p.poly(sb, L.tenis, 9.5); p.stroke([[x0 + 7, 15], [x1 - 7, 15]].map(([q, v]) => gira([f[0] + q, f[1] + v], a, f)), 7, mix(L.tenis, "#ffffff", 0.75)); if (c > -0.2) for (const y of [-12, -3]) p.stroke([[-8 + fr * 9, y], [9 + fr * 12, y + 1]].map(([q, v]) => gira([f[0] + q, f[1] + v], a, f)), 4.5, "#ffffff"); };
    if (!bb) { if (s > 0) { perna(0); perna(1); } else { perna(1); perna(0); } } else for (const sd of [-1, 1]) { const x = qx + sd * 62 + P.pe[sd < 0 ? 0 : 1][0], y = -24 + P.pe[sd < 0 ? 0 : 1][1]; p.ell(x, y, 44, 27, jac, 10, 0, 360, sd * -12); p.ell(x + sd * 24, y - 7, 15, 19, mix(L.roupa, "#ffffff", 0.35), 7); }
  }
  // saia e barra do jaleco
  if (!P.busto && (L.tipo === "vestido" || L.tipo === "jaleco")) { const hm = bot + (L.tipo === "vestido" ? 126 : 104), ab = L.tipo === "vestido" ? 1.5 : 1.22, bal = P.bal * 16, V = suave([[tx - Ta * 0.82, bot - 88], [tx - Ta * 1.02, bot], [tx - Ta * ab + bal, hm], [tx + bal, hm + 15], [tx + Ta * ab + bal, hm], [tx + Ta * 1.02, bot], [tx + Ta * 0.82, bot - 88]]); p.gradFill(V, L.roupa, mul(L.roupa, PANO), LUZ); p.clip(V, () => { if (L.tipo === "vestido") { for (let i = 0; i < 16; i++) p.dot(tx - Ta * 1.3 + (i % 6) * Ta * 0.52 + (Math.floor(i / 6) % 2) * 20, bot - 20 + Math.floor(i / 6) * 50, 9, L.det); } for (const z of [-0.6, 0.05, 0.6]) p.stroke(curva([tx + z * Ta, bot - 10], [tx + z * Ta * 1.2, bot + 50], [tx + z * Ta * ab + bal, hm + 14]), 6, mix(L.roupa, INK, 0.26)); if (L.tipo === "jaleco" && c > 0) p.stroke([[tx + 0.7 * Ta * s, bot - 80], [tx + 0.9 * Ta * s + bal, hm + 20]], 7, mix(L.roupa, INK, 0.55)); }); p.poly(V, null, 10.5); }
  if (zE < 0) braco(-1); if (zD < 0) braco(1);
  p.rot = A ? [A, Q[0], Q[1]] : null; p.gradFill(tp, L.roupa, mul(L.roupa, PANO), LUZ);
  p.clip(tp, () => {
    const fx = tx + 0.82 * Ta * s, ve = c > -0.1, esc = mix(L.roupa, INK, 0.32), D = L.det ?? "#ffffff";
    if (L.tipo === "listra") for (let i = 0; i < 5; i++) p.stroke(curva([tx - Ta * 1.1, chin + 30 + i * 46], [tx, chin + 42 + i * 46], [tx + Ta * 1.1, chin + 30 + i * 46]), 18, D);
    if (L.tipo === "vestido") { for (let i = 0; i < 20; i++) p.dot(tx - Ta + (i % 5) * Ta * 0.5 + (Math.floor(i / 5) % 2) * 22, chin + 30 + Math.floor(i / 5) * 50, 9, D); p.stroke([[tx - Ta * 1.1, bot - 46], [tx + Ta * 1.1, bot - 46]], 16, mix(D, INK, 0.1)); }
    if (L.tipo === "moletom" && ve) { const w = 52 * Math.max(0.2, c); p.poly([[fx - w, bot - 78], [fx + w, bot - 78], [fx + w * 1.35, bot - 30], [fx - w * 1.35, bot - 30]], mix(L.roupa, "#ffffff", 0.14), 6.5); for (const z of [-1, 1]) { const x = fx + z * 17 * c; p.stroke(curva([x, chin + 8], [x + z * 4, chin + 40], [x + z * 2, chin + 74]), 11); p.stroke(curva([x, chin + 8], [x + z * 4, chin + 40], [x + z * 2, chin + 72]), 5.5, D); } }
    if (L.tipo === "moletom" || L.tipo === "jaqueta" || L.tipo === "camisa") { p.stroke([[tx - Ta * 1.1, bot - 12], [tx + Ta * 1.1, bot - 12]], 22, mix(L.roupa, INK, 0.24)); for (let i = -4; i < 5; i++) p.stroke([[tx + i * 20, bot - 24], [tx + i * 20, bot]], 3.5, mix(L.roupa, INK, 0.45)); }
    if ((L.tipo === "jaqueta" || L.tipo === "macacao" || L.tipo === "camisa") && ve) { p.stroke([[fx, chin - 10], [fx, bot + 6]], 12); p.stroke([[fx, chin - 10], [fx, bot + 6]], 5, D); if (L.tipo === "jaqueta") for (const z of [-1, 1]) p.stroke([[fx + z * 30 * c, chin + 84], [fx + z * 54 * c, chin + 104]], 7, esc); }
    if (L.tipo === "jaqueta") { p.stroke(curva([tx - Ta * 1.1, chin + 58], [tx, chin + 74], [tx + Ta * 1.1, chin + 58]), 16, D); }
    if (L.tipo === "jaleco" && ve) { p.poly([[fx - 34 * c, chin - 20], [fx, chin + 88], [fx + 34 * c, chin - 20]], "#39b8c8", 6); p.poly([[fx - 8, chin + 2], [fx + 8, chin + 2], [fx + 11, chin + 56], [fx, chin + 74], [fx - 11, chin + 56]], "#f0502c", 5); p.stroke([[fx, chin + 88], [fx, bot + 20]], 6, esc); for (const y of [120, 168]) p.dot(fx - 15 * c, chin + y, 6, mix(L.roupa, INK, 0.6)); p.poly(ret(fx + 24 * c, chin + 92, fx + 24 * c + 46 * Math.max(0.3, c), chin + 132, 6), "#ffffff", 5); p.stroke([[fx + 24 * c + 14, chin + 74], [fx + 24 * c + 14, chin + 100]], 7, "#f0502c"); }
    for (let i = 0; i < 4; i++) p.stroke(curva([tx + Ta * 0.94, bot - 60 - i * 30], [tx + Ta * 0.78, bot - 52 - i * 30], [tx + Ta * 0.66, bot - 58 - i * 30]), 4, mix(L.roupa, INK, 0.38));
    if (ve) for (const z of [-1, 1]) { const x = tx + 0.5 * Ta * s + z * 0.62 * Ta * Math.max(0.1, c); p.stroke(curva([x, chin - 20], [x + z * 5, chin + 60], [x + z * 14, chin + 140]), 20); p.stroke(curva([x, chin - 20], [x + z * 5, chin + 60], [x + z * 14, chin + 140]), 10, mix(cor, "#ffffff", 0.1)); }
  });
  p.inkRing(tp, 11.5, thickAngle(LUZ)); if (L.tipo === "moletom") p.poly(elipse(tx - 10 * s, chin + 6, Ta * 0.86, 30), mix(L.roupa, INK, 0.14), 9.5); if (L.tipo === "jaqueta") p.poly(elipse(tx, chin + 4, Ta * 0.66, 22), L.det!, 8.5); p.rot = null;
  k.meio?.(p, mE, mD);
  const ps = gira([qx + 4 * s, chin + 6], A, Q), Ah = A + rad(P.cb), cb: P2 = gira([ps[0], ps[1] - B], Ah, ps);
  g.save(); g.translate(cb[0] + P.cd[0], cb[1] + P.cd[1]); g.rotate(Ah); cabeca(p, L, P, phi); g.restore();
  if (c < 0) bateria(); if (zE > 0) braco(-1); if (zD > 0) braco(1); k.frente?.(p, mE, mD);
};

// ---------------- cartão pronto
export type Sprite = { id: string; key: string; w: number; h: number; pe: P2; un: number; pos: V3; rotZ?: number; sx?: number; sy?: number; rotY?: number; sombra?: number; aceso?: boolean; opac?: number; draw: (p: Pen) => void };
export const GENTE = 0.00186;
const q_ = (v: unknown): unknown => (typeof v === "number" ? (Math.abs(v) < 3 ? Math.round(v * 24) / 24 : Math.round(v)) : Array.isArray(v) ? v.map(q_) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, q_(x)])) : v);
export type Cfg = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "sombra" | "opac" | "aceso" | "rotY">> & { pos: V3; larg?: number; un?: number; tag?: string; topo?: number; baixo?: number; g?: Ganchos };
export const gente = (id: string, L: Look, P0: Pose, c: Cfg): Sprite => {
  const P = q_(P0) as Pose, { larg = 620, un = GENTE, tag, topo = 130, baixo = 40, g: k, ...r } = c, h = Math.ceil(altura(L) + topo + baixo);
  return { id, key: `${L.nome}|${larg}|${topo}|${baixo}|${tag ?? ""}|${JSON.stringify(P)}`, w: larg, h, pe: [larg / 2, h - baixo], un, sombra: 0.3, ...r, draw: (p) => { p.g.save(); p.g.translate(larg / 2, h - baixo); corpo(p, L, P, k); p.g.restore(); } };
};
