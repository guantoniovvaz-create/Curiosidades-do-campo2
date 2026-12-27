// O MENINO DA MATA (só do s43 em diante): cabelo de labareda, olho âmbar, bermuda de fibra e folha, pé virado para trás.
// Desenho próprio, unidade 0,00115 m (1,15 m de altura até o alto da cabeça). Origem do cartão = chão entre os pés; y para CIMA é negativo.
import { Pen, mix, shade } from "../pisa/toon";
import { P2, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { luzCima, suave, tubo } from "../mundoBoi/elenco_bichos";
import { cipo, folhinha, novelo2d } from "./elenco_coisas";
import { tonho45 } from "./elenco_noite";
import { T, TRONO, meninoX } from "./trajetos";
import { Lista, Sprite, V3, camera, cl, doze, eo, mix as mx, mola, naLinha, onda, passada, pulso, r2, ss } from "./elenco_util";

export const UNM = 0.00115;
const LN = "#26101a", PELE = "#99623f", LUZ = "#cd9068", SOM = "#653a2a", L = 12;
const W = 1500, H = 1900, CX = 750, SO = 1690; // pe do cartão
type Boca = "concentra" | "sorriso" | "riso" | "bico" | "dedos" | "o";
type Mao = "agarra" | "aponta" | "aberta" | "punho" | "assobio" | "fio";
interface RostoM { ol: P2; ab: number; ab2?: number; boca: Boca; s: [number, number, number, number]; fe?: number }
interface PM { vira: number; q: P2; tr: number; cb: number; cab: P2; jE: P2; aE: P2; gE: number; jD: P2; aD: P2; gD: number; mE: P2; mD: P2; cE: number; cD: number; tE: Mao; tD: Mao; angE: number; angD: number; dedos: number; fogo: number; f: RostoM }

const forma = (p: Pen, q: P2[], cor: string, ol = L) => { p.path(q, true); const g = p.g; g.fillStyle = cor; g.fill(); if (ol) { g.strokeStyle = LN; g.lineWidth = ol; g.lineJoin = "round"; g.stroke(); } };
/** perna ou braço de criança: tubo com sombra embaixo e luz em cima */
const membro = (p: Pen, eixo: P2[], w0: number, w1: number, cor: string, som = SOM, luz = LUZ) => { const q = tubo(eixo, (k) => mx(w0, w1, k), true); forma(p, q, cor, 2 * L); p.path(q, true); p.g.fillStyle = cor; p.g.fill(); p.clip(q, () => { p.stroke(eixo.map(([x, y]) => [x + w0 * 0.3, y + w0 * 0.16] as P2), w0 * 0.42, som); p.stroke(eixo.map(([x, y]) => [x - w0 * 0.1, y - w0 * 0.05] as P2), w0 * 0.56, cor); p.stroke(eixo.slice(1).map(([x, y]) => [x - w0 * 0.28, y - w0 * 0.1] as P2), w0 * 0.13, luz); }); };
const cotovelo = (a: P2, b: P2, l1: number, l2: number, s: number): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = Math.atan2(dy, dx); return [a[0] + Math.cos(u) * x - Math.sin(u) * h * s, a[1] + Math.sin(u) * x + Math.cos(u) * h * s]; };

/** eixo de um membro com a junta arredondada: a → j → b; as curvas começam em `u` da 1ª parte e terminam em `v` da 2ª */
const junta2 = (a: P2, j: P2, b: P2, u: number, v: number): P2[] => { const i: P2 = [mx(a[0], j[0], u), mx(a[1], j[1], u)], f: P2 = [mx(j[0], b[0], v), mx(j[1], b[1], v)], l = (p: P2, q: P2, k: number): P2 => [mx(p[0], q[0], k), mx(p[1], q[1], k)]; return [a, l(a, i, 0.25), l(a, i, 0.5), l(a, i, 0.75), ...curva(i, j, f, 8), l(f, b, 0.25), l(f, b, 0.5), l(f, b, 0.75), b]; };

// ---------------- o pé (visto de lado): calcanhar para a esquerda, dedos para a direita. t = tornozelo; ang em graus; mexe = 0..1 fase dos dedos
const peLado = (p: Pen, t: P2, ang: number, mexe: number, k = 1, perto = true) => {
  const g = p.g, cor = perto ? PELE : shade(PELE, 0.86); g.save(); g.translate(t[0], t[1]); g.rotate(rad(ang)); g.scale(k, k);
  const corpo = suave([[-26, -34], [-34, -6], [-58, 14], [-66, 40], [-52, 62], [-18, 68], [30, 58], [74, 64], [116, 66], [140, 50], [146, 22], [120, 0], [76, -14], [40, -26], [24, -40]]);
  // dedos de trás para a frente: o dedão é o maior e o mais perto
  const D: [number, number, number, number][] = [[106, -18, 20, 17], [128, -10, 22, 19], [150, 1, 24, 21], [168, 17, 26, 23], [174, 46, 34, 29]];
  const dedo = ([x, y, rx, ry]: [number, number, number, number], i: number) => { const m = Math.sin((mexe + i * 0.13) * 6.283) * (mexe ? 1 : 0), a = -0.32 + 0.12 * i - 0.42 * Math.max(0, m), c: P2 = [x + 2, y - 9 * Math.max(0, m)], q = elipse(c[0], c[1], rx, ry, 0, 360, (a * 180) / Math.PI); forma(p, q, i === 4 ? mix(cor, LUZ, 0.3) : mix(cor, LUZ, 0.2), i === 4 ? L : 9); p.clip(q, () => p.dot(c[0] - 2, c[1] + ry * 0.95, ry * 0.7, SOM)); const u = gira([c[0] + rx * 0.5, c[1] - ry * 0.3], a, c); p.poly(elipse(u[0], u[1], rx * 0.36, ry * 0.36, 0, 360, (a * 180) / Math.PI), "#f6cfae", 0); };
  for (let i = 0; i < 3; i++) dedo(D[i], i);
  forma(p, corpo, cor); luzCima(p, corpo, [30, -10], 90, "rgba(236,176,120,0.75)"); p.clip(corpo, () => { p.stroke(curva([-70, 62], [40, 78], [150, 66]), 16, SOM); p.poly(elipse(-46, 44, 26, 24), "#d99a70", 0); });
  p.path(corpo, true); g.strokeStyle = LN; g.lineWidth = L; g.stroke(); dedo(D[3], 3); dedo(D[4], 4);
  p.stroke(curva([-50, 22], [-40, 34], [-44, 50], 8), 5, SOM); p.arc(-4, -4, 13, 12, 20, 170, 5, SOM); // o calcanhar redondo e o ossinho
  g.restore();
};
/** o pé visto de trás (ele está de frente para nós): o calcanhar na frente, os dedos saindo por trás para o lado `s` */
const peCosta = (p: Pen, t: P2, s: number, mexe: number) => {
  const g = p.g; g.save(); g.translate(t[0], t[1]); g.scale(s, 1);
  const D: [number, number, number][] = [[42, -26, 17], [64, -22, 16], [83, -14, 15], [99, -2, 14], [110, 13, 13]]; // o dedão é o de dentro
  D.forEach(([x, y, r], i) => { const m = mexe ? 5 * Math.sin((mexe + i * 0.14) * 6.283) : 0, q = elipse(x + 6, y - 5 - m, r * 1.25, r * 1.05, 0, 360, -24 + i * 9); forma(p, q, mix(PELE, LUZ, 0.16)); p.dot(x + 11, y - 9 - m, r * 0.34, "#f6cfae"); });
  const c = suave([[-34, -22], [-44, 12], [-40, 38], [-14, 50], [22, 48], [62, 44], [98, 34], [104, 14], [82, -8], [46, -20], [24, -36], [-18, -40]]); forma(p, c, PELE); luzCima(p, c, [40, -14], 74, "rgba(236,176,120,0.7)");
  p.clip(c, () => { p.stroke(curva([-46, 46], [20, 60], [110, 40]), 14, SOM); p.poly(elipse(-8, 24, 30, 22), "#d99a70", 0); }); p.path(c, true); g.strokeStyle = LN; g.lineWidth = L; g.stroke(); p.stroke(curva([-32, 4], [-6, 14], [22, 2], 8), 5, SOM);
  g.restore();
};

// ---------------- mão de criança. c = palma; ang = para onde os dedos apontam (0 = direita, 90 = baixo)
const maoM = (p: Pen, c: P2, ang: number, tipo: Mao, s = 1) => {
  const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(rad(ang)); g.scale(1, s); const cor = mix(PELE, LUZ, 0.14);
  const d = (a: P2, b: P2, w = 17, k?: P2) => { const q = curva(a, k ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 8); p.stroke(q, w + 17, LN); p.stroke(q, w, cor); p.stroke(q.slice(4), w * 0.3, LUZ); }, palma = () => { p.dot(0, 0, 33, LN); p.dot(0, 0, 25, cor); p.dot(-5, -7, 12, mix(cor, LUZ, 0.6)); };
  if (tipo === "agarra") { d([0, -18], [26, -40]); palma(); for (const i of [-1.5, -0.5, 0.5, 1.5]) d([12, i * 16], [44 - Math.abs(i) * 5, i * 17], 15); }
  else if (tipo === "aponta") { d([-2, -18], [28, -34]); palma(); d([14, -10], [68, -12], 16); for (const y of [6, 20]) d([10, y], [28, y + 1], 14); }
  else if (tipo === "aberta") { for (const [a, l] of [[-64, 46], [-28, 60], [-4, 64], [18, 60], [40, 50]]) d([8 * Math.cos(rad(a)), 14 * Math.sin(rad(a))], [l * Math.cos(rad(a)), l * Math.sin(rad(a))], 15); palma(); }
  else if (tipo === "assobio") { palma(); d([12, -9], [58, -12], 14); d([12, 7], [58, -1], 14); d([4, 22], [22, 24], 14); }
  else if (tipo === "fio") { palma(); for (const i of [-1, 0, 1]) d([14, i * 15], [30, i * 15 + 2], 15); d([6, -20], [30, -14], 15); }
  else { palma(); for (const i of [-1.5, -0.5, 0.5, 1.5]) d([12, i * 14], [24, i * 14], 13); d([0, 18], [22, 10], 14); }
  g.restore();
};

// ---------------- cabelo de labareda
/** uma língua de fogo da raiz `b` até a ponta `t`; w = meia largura da raiz; c = curva */
const lingua = (b: P2, t: P2, w: number, c: number): P2[] => { const a = Math.atan2(t[1] - b[1], t[0] - b[0]), n: P2 = [-Math.sin(a), Math.cos(a)], at = (k: number, o: number): P2 => [mx(b[0], t[0], k) + n[0] * o, mx(b[1], t[1], k) + n[1] * o]; return suave([at(-0.08, -w * 0.7), at(0.12, -w), at(0.42, c * 0.8 - w * 0.86), at(0.74, c * 0.62 - w * 0.4), at(1, -c * 0.35), at(0.8, c * 0.62 + w * 0.14), at(0.5, c * 0.92 + w * 0.6), at(0.16, w * 0.94), at(-0.08, w * 0.7)], true, 5); };
const pintaFogo = (p: Pen, q: P2[], b: P2, t: P2, cor: [string, string, string], fio: string) => { const g = p.g, gr = g.createLinearGradient(b[0], b[1], t[0], t[1]); gr.addColorStop(0, cor[0]); gr.addColorStop(0.52, cor[1]); gr.addColorStop(1, cor[2]); p.path(q, true); g.fillStyle = gr; g.fill(); g.strokeStyle = fio; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(); };
type Ling = [ang: number, comp: number, larg: number, curva: number, varre: number];
const cam1: [string, string, string] = ["#7d0f12", "#c9230f", "#ff6a1c"], cam2: [string, string, string] = ["#a8180f", "#ec4014", "#ffa02c"], cam3: [string, string, string] = ["#cf2c10", "#ff6a1e", "#ffd050"];
const tranca = (p: Pen, L0: Ling[], rx: number, ry: number, vento: number, fogo: number, ph: number, cor: [string, string, string], contorno: boolean, dy = 0) => {
  const T0 = L0.map(([a, l, w, c, v], i) => { const s1 = Math.sin((ph + i * 0.31) * 6.283), s2 = Math.sin((2 * ph + i * 0.47) * 6.283), b: P2 = [Math.cos(rad(a)) * rx, Math.sin(rad(a)) * ry + dy], len = l * (1 + 0.09 * s2) * fogo, dir = rad(a) * 0.62 + rad(270) * 0.38, t: P2 = [b[0] + Math.cos(dir) * len + (v + vento) * (len / 200) + 13 * s1, b[1] + Math.sin(dir) * len + 9 * s2]; return { b, t, q: lingua(b, t, w, c + 9 * s1) }; });
  if (contorno) for (const { q } of T0) { p.path(q, true); p.g.strokeStyle = LN; p.g.lineWidth = 2 * L; p.g.lineJoin = "round"; p.g.stroke(); }
  for (const { b, t, q } of T0) pintaFogo(p, q, b, t, cor, "#8a1710");
};
const TRAS_F: Ling[] = [[178, 92, 34, -16, -16], [196, 130, 42, -20, -12], [214, 176, 48, -22, -6], [233, 214, 52, 20, 4], [252, 250, 56, -20, 12], [272, 268, 58, 22, 18], [291, 240, 54, 18, 26], [310, 200, 50, 20, 30], [329, 156, 44, 18, 26], [346, 118, 38, 16, 18], [362, 84, 32, 14, 14]];
const MEIO_F: Ling[] = [[206, 118, 38, -14, -8], [226, 152, 42, 16, 0], [247, 186, 46, -16, 10], [268, 202, 48, 18, 14], [289, 180, 44, 16, 22], [309, 144, 40, 16, 22], [330, 104, 34, 14, 18]];
const FRENTE_F: Ling[] = [[222, 86, 32, 14, 4], [244, 116, 36, -14, 8], [266, 132, 38, 16, 12], [288, 112, 34, 14, 16], [310, 80, 30, 12, 16]];
const TRAS_L: Ling[] = [[212, 120, 40, 18, 40], [232, 176, 48, 22, 50], [252, 220, 54, 24, 58], [272, 250, 58, 24, 60], [292, 256, 58, 24, 56], [312, 240, 56, 22, 48], [332, 214, 52, 22, 40], [352, 184, 48, 20, 34], [372, 152, 44, 18, 30], [392, 118, 38, 14, 24], [408, 84, 30, 10, 16]];
const MEIO_L: Ling[] = [[226, 120, 38, 16, 44], [246, 156, 44, 18, 50], [268, 182, 46, 20, 50], [290, 184, 46, 20, 46], [312, 170, 44, 18, 40], [334, 146, 40, 16, 34], [356, 120, 38, 14, 28], [378, 92, 32, 12, 22]];
const FRENTE_L: Ling[] = [[236, 82, 32, 14, 34], [258, 110, 36, 16, 38], [280, 120, 36, 16, 38], [302, 110, 34, 14, 34], [324, 92, 32, 12, 28]];
/** gorro de cabelo com a franja em pontas; lado = vira para a esquerda */
const gorro = (p: Pen, lado: boolean, ph: number) => {
  const m = (i: number) => 5 * Math.sin((ph + i * 0.27) * 6.283), topo = elipse(0, -4, 176, 166, lado ? 398 : 368, lado ? 196 : 172, 0, 30);
  const franja: P2[] = lado ? [[-168, -52], [-150, -30 + m(0)], [-132, -84], [-104, -48 + m(1)], [-82, -98], [-40, -54 + m(2)], [-22, -98], [26, -56 + m(3)], [44, -84], [62, -10 + m(4)], [84, -44], [98, 40 + m(5)], [112, 4], [122, 78 + m(6)], [136, 92]] : [[-172, -22], [-160, 22 + m(0)], [-140, -52], [-116, -40 + m(1)], [-92, -92], [-52, -58 + m(2)], [-30, -102], [14, -60 + m(3)], [40, -100], [78, -52 + m(4)], [100, -88], [128, -36 + m(5)], [144, -46], [160, 24 + m(6)], [172, -22]];
  const q = [...topo, ...franja.map((v) => v)], g = p.g; p.path(q, true); g.strokeStyle = LN; g.lineWidth = 2 * L; g.lineJoin = "round"; g.stroke(); const gr = g.createRadialGradient(lado ? 30 : 0, -190, 20, 0, -60, 240); gr.addColorStop(0, "#ff7a22"); gr.addColorStop(0.45, "#e63a14"); gr.addColorStop(1, "#b01c10"); p.path(q, true); g.fillStyle = gr; g.fill();
  // mechas por dentro da franja
  for (let i = 1; i < franja.length - 1; i += 2) { const [x, y] = franja[i]; p.stroke(curva([x + (lado ? 30 : -x * 0.12), y - 78], [x + (lado ? 14 : -x * 0.05), y - 44], [x, y - 14], 8), 8, i % 4 === 1 ? "#ff8a2c" : "#ffb23c"); }
};

// ---------------- rosto (origem = centro da cabeça)
const rosto = (p: Pen, v: number, f: RostoM) => {
  const g = p.g, sx = 64 * (1 - 0.1 * Math.abs(v)), fx = v * 58, fe = f.fe ?? 0;
  for (const s of [-1, 1]) { // bochecha
    const cx = fx + s * 92 * (1 - 0.12 * (s === Math.sign(v) ? Math.abs(v) * 2.4 : 0)), gr = g.createRadialGradient(cx, 62, 4, cx, 62, 36); gr.addColorStop(0, "rgba(226,84,46,0.5)"); gr.addColorStop(1, "rgba(226,84,46,0)"); g.fillStyle = gr; g.fillRect(cx - 40, 22, 80, 80); for (const [a, b] of [[-11, -3], [0, 6], [11, -4]]) p.dot(cx + a, 58 + b, 3.4, "#7c4226"); }
  for (const s of [-1, 1]) {
    const longe = s === Math.sign(v) ? 1 - 0.16 * Math.abs(v) : 1, x = fx + s * sx, y = 10, rx = 41 * longe, ry = 50, ab = s < 0 ? f.ab : f.ab2 ?? f.ab, [si, se] = s < 0 ? [f.s[1], f.s[0]] : [f.s[2], f.s[3]];
    if (ab < 0.14) p.stroke(curva([x - rx, y + 14], [x, y + 14 - 40 * (ab < 0 ? -1 : 1)], [x + rx, y + 14], 14), 12, LN);
    else {
      const E = elipse(x, y, rx, ry); p.poly(E, "#fff2cc", 0);
      p.clip(E, () => { const ix = x + f.ol[0] * 15 * longe, iy = y + f.ol[1] * 16, r = 32, gr = g.createRadialGradient(ix, iy + 12, 3, ix, iy, r); gr.addColorStop(0, "#ffe27a"); gr.addColorStop(0.5, "#ffb02e"); gr.addColorStop(1, "#d4690e"); g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, r * longe, r + 3, 0, 0, 6.283); g.fill(); g.strokeStyle = "#7a340a"; g.lineWidth = 5; g.stroke(); p.poly(elipse(ix, iy, 14 * longe, 17), "#24100c", 0); p.dot(ix - 11, iy - 13, 9, "#fffdf0"); p.dot(ix + 10, iy + 12, 4.5, "#fff3c0");
        const tp = y - ry + (1 - ab) * ry * 1.5; p.poly([[x - 60, y - 80], [x + 60, y - 80], [x + 60, tp + 4], [x, tp - 6], [x - 60, tp + 4]], mix(PELE, LUZ, 0.12), 0); if (fe > 0) p.poly([[x - 60, y + 80], [x + 60, y + 80], [x + 60, y + ry - fe * 40], [x, y + ry - fe * 40 - 20], [x - 60, y + ry - fe * 40]], mix(PELE, LUZ, 0.55), 0); });
      const tp = y - ry + (1 - ab) * ry * 1.5, xx = (yy: number) => rx * Math.sqrt(Math.max(0, 1 - ((yy - y) / ry) ** 2)); if (ab > 0.95) p.arc(x, y, rx, ry, 186, 354, 12, LN); else p.stroke([[x - xx(tp) - 3, tp + 4], [x, tp - 6], [x + xx(tp) + 3, tp + 4]], 12, LN); // cílio
      if (fe > 0) { const yb = y + ry - fe * 40, h = xx(yb - 2) - 1; p.stroke(curva([x - h, yb - 1], [x, yb - 17], [x + h, yb - 1], 12), 6, LN); } else p.arc(x, y, rx, ry, 30, 150, 6, LN);
      if (ab > 0.3) { const o = s * (rx + 2); p.stroke([[x + o * 0.9, y - ry * 0.35 * ab], [x + o * 1.22, y - ry * 0.58 * ab]], 8, LN); }
    }
    p.stroke(curva([x - s * 30, -58 - si], [x + s * 4, -78 - (si + se) / 2], [x + s * 44, -54 - se], 12), 17, LN); p.stroke(curva([x - s * 28, -58 - si], [x + s * 4, -77 - (si + se) / 2], [x + s * 40, -55 - se], 12), 8, "#c93312");
  }
  const nx = fx * 1.55; p.stroke(curva([nx - 17, 58], [nx - 2 + v * 5, 76], [nx + 17, 58], 10), 7, "#4a2016"); p.dot(nx - 4, 52, 6, "#e6a870");
  const mx0 = fx * 1.24, y = 99; 
  if (f.boca === "concentra") { p.stroke(curva([mx0 - 26, y], [mx0, y + 5], [mx0 + 22, y - 4], 10), 9, LN); const q = suave([[mx0 + 6, y + 2], [mx0 + 26, y - 5], [mx0 + 32, y + 12], [mx0 + 18, y + 22], [mx0 + 7, y + 13]]); p.poly(q, "#e8697a", 7); }
  else if (f.boca === "sorriso") { p.stroke(curva([mx0 - 42, y - 8], [mx0 + 2, y + 26], [mx0 + 46, y - 20], 16), 10, LN); p.stroke(curva([mx0 + 40, y - 30], [mx0 + 56, y - 22], [mx0 + 52, y - 8], 8), 7, LN); p.stroke(curva([mx0 - 44, y - 16], [mx0 - 50, y - 8], [mx0 - 42, y], 6), 6, LN); }
  else if (f.boca === "riso") { const q = suave([[mx0 - 54, y - 20], [mx0, y - 10], [mx0 + 54, y - 20], [mx0 + 40, y + 22], [mx0, y + 40], [mx0 - 40, y + 22]]); p.poly(q, "#5a1420", 0); p.clip(q, () => { p.poly([[mx0 - 60, y - 34], [mx0 + 60, y - 34], [mx0 + 48, y + 1], [mx0, y + 8], [mx0 - 48, y + 1]], "#fffaf0", 0); p.poly(elipse(mx0, y + 38, 30, 20), "#e8697a", 0); }); p.poly(q, null, 9); }
  else if (f.boca === "bico") { p.poly(elipse(mx0, y, 17, 19), "#c0604a", 8); p.poly(elipse(mx0 + v * 3, y, 7, 8), "#38101a", 0); for (const s of [-1, 1]) p.arc(mx0 + s * 30, y, 9, 15, s > 0 ? -60 : 120, s > 0 ? 60 : 240, 5, SOM); }
  else if (f.boca === "dedos") p.poly(elipse(mx0, y, 24, 13), "#38101a", 8);
  else p.poly(elipse(mx0, y, 17, 20), "#5a1420", 8);
};

// ---------------- o boneco inteiro
const quad = (P: PM): P2 => [P.q[0], -372 + P.q[1]];
const lugar = (P: PM) => { const Q = quad(P), a = rad(P.tr), ombro = (s: number): P2 => gira([Q[0] + s * (72 - 22 * Math.abs(P.vira)), Q[1] - 246], a, Q), pesc = gira([Q[0], Q[1] - 276], a, Q), cab: P2 = [pesc[0] + P.cab[0] + P.vira * 14, pesc[1] - 138 + P.cab[1]]; return { Q, a, oE: ombro(-1), oD: ombro(1), pesc, cab }; };
interface Extra { nov?: { c: P2; r: number; giro: number; onde: "frente" | "meio" | "tras" }; tras?: (p: Pen) => void; frente?: (p: Pen) => void; depois?: (p: Pen) => void; peCosta?: boolean; mexeD?: number; semPe?: boolean; sentado?: boolean }
const bermuda = (p: Pen, a: P2, j: P2, w: number) => { const b: P2 = [mx(a[0], j[0], 0.78), mx(a[1], j[1], 0.78)], q = tubo([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], (k) => mx(w, w * 0.94, k), false); forma(p, q, "#a9803a", 2 * L); p.path(q, true); p.g.fillStyle = "#b98f45"; p.g.fill(); const d = Math.atan2(b[1] - a[1], b[0] - a[0]), n: P2 = [-Math.sin(d), Math.cos(d)]; p.clip(q, () => { for (let i = -5; i <= 5; i++) { const o = (i / 5) * w * 0.5; p.stroke([[a[0] + n[0] * o, a[1] + n[1] * o], [b[0] + n[0] * o * 1.02, b[1] + n[1] * o * 1.02]], i % 2 ? 5 : 7, i % 3 === 0 ? "#7a5722" : i % 3 === 1 ? "#dcb866" : "#8f6a2c"); } }); 
  for (let i = -2; i <= 2; i++) { const o = (i / 2) * w * 0.42; folhinha(p, [b[0] + n[0] * o - Math.cos(d) * 14, b[1] + n[1] * o - Math.sin(d) * 14], d + 0.16 * i, 27, Math.abs(i * 2 + 5)); } };
const desenha = (p: Pen, P: PM, ph: number, x: Extra) => {
  const g = p.g; g.save(); g.translate(CX, SO); const { Q, a, oE, oD, pesc, cab } = lugar(P), lado = Math.abs(P.vira) > 0.4, F = P.fogo;
  // brilho de brasa em volta do cabelo
  { const c: P2 = [cab[0] + 26 * -P.vira, cab[1] - 130], R = 400 * F, gr = g.createRadialGradient(c[0], c[1], 40, c[0], c[1], R); gr.addColorStop(0, "rgba(255,120,30,0.55)"); gr.addColorStop(0.4, "rgba(255,84,20,0.22)"); gr.addColorStop(1, "rgba(255,70,20,0)"); g.fillStyle = gr; g.fillRect(c[0] - R, c[1] - R, 2 * R, 2 * R); }
  x.tras?.(p);
  const noCab = (fn: () => void) => { g.save(); g.translate(cab[0], cab[1]); g.rotate(rad(P.cb)); fn(); g.restore(); }, vento = lado ? 10 : 0;
  noCab(() => { tranca(p, lado ? TRAS_L : TRAS_F, 128, 122, vento, F, ph, cam1, true); });
  const quadE: P2 = gira([Q[0] - 36 * (1 - 0.7 * Math.abs(P.vira)), Q[1] + 4], 0, Q), quadD: P2 = [Q[0] + 36 * (1 - 0.7 * Math.abs(P.vira)), Q[1] + 4];
  const perna = (h: P2, j: P2, t: P2, an: number, perto: boolean, s: number) => {
    const cor = perto ? PELE : shade(PELE, 0.86), eixo = junta2([mx(h[0], j[0], 0.35), mx(h[1], j[1], 0.35)], j, t, 0.78, 0.2);
    if (x.peCosta && !x.semPe) { membro(p, eixo, 62, 42, cor); peCosta(p, [t[0], t[1] + 2], s, P.dedos); membro(p, eixo.slice(-5, -1), 45, 42, cor); p.stroke([[t[0] - 8, t[1] - 34], [t[0] - 6, t[1] - 6]], 5, SOM); p.stroke([[t[0] + 8, t[1] - 34], [t[0] + 7, t[1] - 6]], 5, SOM); }
    else { membro(p, eixo, 62, 40, cor); if (!x.semPe) { peLado(p, [t[0], t[1] + 4], an, P.dedos, x.sentado ? 1.06 : 1, perto); } }
    p.poly(elipse(j[0] + (x.peCosta ? 0 : -12), j[1] - 2, 19, 21), mix(cor, LUZ, 0.55), 0); p.arc(j[0] + (x.peCosta ? 0 : -8), j[1] + 4, 21, 21, x.peCosta ? 25 : 70, x.peCosta ? 155 : 190, 5, SOM); bermuda(p, h, j, perto ? 104 : 98);
  };
  const braco = (o: P2, m: P2, s: number, tipo: Mao, an: number, sinal: number, esp: number, anel: boolean) => { const c = cotovelo(o, m, 142, 134, s), e = junta2(o, c, m, 0.74, 0.26); membro(p, e, 50, 38, sinal > 0 ? PELE : shade(PELE, 0.92)); if (anel) { const k = e[3], d = Math.atan2(e[4][1] - e[2][1], e[4][0] - e[2][0]); g.save(); g.translate(k[0], k[1]); g.rotate(d); for (const u of [-13, 5]) cipo(p, curva([u + 6, -28], [u - 6, 0], [u + 6, 28], 6), 9); folhinha(p, [10, -26], -0.7, 22, 0); g.restore(); } maoM(p, m, an, tipo, esp); };
  const nov = () => x.nov && novelo2d(p, x.nov.c, x.nov.r, x.nov.giro); if (x.nov?.onde === "tras") nov();
  if (lado) braco(oE, P.mE, P.cE, P.tE, P.angE, -1, 1, false);
  if (x.peCosta) { g.fillStyle = "rgba(10,6,20,0.4)"; g.beginPath(); g.ellipse((P.aE[0] + P.aD[0]) / 2, 10, 190, 26, 0, 0, 6.283); g.fill(); }
  perna(quadE, P.jE, P.aE, P.gE, !lado, -1); if (!lado || !x.nov || x.nov.onde !== "frente") perna(quadD, P.jD, P.aD, P.gD, true, 1); else perna(quadD, P.jD, P.aD, P.gD, true, 1);
  if (x.sentado) { const q = suave([[Q[0] - 70, Q[1] - 26], [Q[0] + 60, Q[1] - 30], [Q[0] + 92, Q[1] + 4], [Q[0] + 78, Q[1] + 42], [Q[0] + 10, Q[1] + 52], [Q[0] - 70, Q[1] + 48]]); forma(p, q, "#b98f45"); p.clip(q, () => { for (let i = 0; i < 8; i++) p.stroke(curva([Q[0] + 84 - i * 4, Q[1] - 34 + i * 3], [Q[0] + 40, Q[1] + i * 11 - 28], [Q[0] - 80, Q[1] - 34 + i * 12], 8), i % 2 ? 5 : 7, i % 3 === 0 ? "#7a5722" : i % 3 === 1 ? "#dcb866" : "#8f6a2c"); }); p.path(q, true); g.strokeStyle = LN; g.lineWidth = L; g.stroke(); }
  // tronco
  const G = (v: P2[]) => v.map((q) => gira([Q[0] + q[0], Q[1] + q[1]], a, Q)), k = lado ? 0.8 : 1, bx = lado ? -8 : 0;
  forma(p, G([[-20, -300], [20, -300], [22, -250], [-22, -250]].map(([u, w]) => [u + P.vira * 6, w] as P2)), shade(PELE, 0.84));
  const tr = G(suave([[-30 * k, -264], [-76 * k, -248], [-80 * k, -196], [-66 * k + bx, -130], [-70 * k + bx, -60], [-78 * k, -2], [0, 14], [78 * k, -2], [70 * k, -60], [64 * k, -130], [78 * k, -196], [76 * k, -248], [30 * k, -264]])); forma(p, tr, PELE);
  luzCima(p, tr, gira([Q[0] - 30, Q[1] - 210], a, Q), 120, "rgba(222,156,112,0.5)"); p.clip(tr, () => { p.stroke(G([[72 * k, -240], [58 * k, -130], [70 * k, -10]]), 30, SOM); const c = gira([Q[0], Q[1] - 270], a, Q), gr = g.createRadialGradient(c[0], c[1], 20, c[0], c[1], 90); gr.addColorStop(0, "rgba(60,22,26,0.5)"); gr.addColorStop(1, "rgba(60,22,26,0)"); g.fillStyle = gr; g.fillRect(c[0] - 100, c[1] - 100, 200, 200); }); p.path(tr, true); g.strokeStyle = LN; g.lineWidth = L; g.stroke();
  { const u = G([[bx + P.vira * 26, -50]])[0]; p.stroke([[u[0], u[1] - 5], [u[0], u[1] + 6]], 7, SOM); }
  // cós de cipó e folhas
  { const c = G(curva([-80 * k, -10], [bx, 14], [80 * k, -10], 12)); cipo(p, c, 14); for (let i = 0; i < 7; i++) { const q = c[Math.min(12, Math.round(i * 2))]; folhinha(p, [q[0], q[1] + 4], rad(P.tr) + 1.57 + (i - 3) * -0.14, 33, i); } }
  // cabeça
  noCab(() => {
    const cr = lado ? suave([[-20, -158], [-112, -128], [-160, -48], [-156, 40], [-118, 106], [-56, 146], [24, 150], [94, 122], [144, 58], [158, -20], [128, -108], [62, -152]]) : suave([[0, -158], [-96, -132], [-156, -56], [-158, 30], [-122, 104], [-56, 146], [0, 154], [56, 146], [122, 104], [158, 30], [156, -56], [96, -132]]);
    const orelha = (u: number, v0: number, s: number) => { const e = elipse(u, v0, 29, 35, 0, 360, s * 12); forma(p, e, PELE); p.stroke(curva([u - s * 4, v0 - 17], [u + s * 17, v0 - 8], [u + s * 2, v0 + 12], 8), 6, SOM); }; if (!lado) { orelha(-160, 24, -1); orelha(160, 24, 1); }
    forma(p, cr, PELE); luzCima(p, cr, [lado ? -60 : -34, -30], 190, "rgba(224,160,118,0.5)"); p.clip(cr, () => { p.stroke(curva([lado ? -60 : -90, 168], [70, 176], [172, 20], 14), 46, "rgba(98,50,36,0.75)"); const gr = g.createLinearGradient(0, -130, 0, -10); gr.addColorStop(0, "rgba(255,96,24,0.42)"); gr.addColorStop(1, "rgba(255,96,24,0)"); g.fillStyle = gr; g.fillRect(-180, -170, 360, 170); }); p.path(cr, true); g.strokeStyle = LN; g.lineWidth = L; g.stroke();
    rosto(p, P.vira, P.f); if (lado) orelha(76, 26, 1);
    tranca(p, lado ? MEIO_L : MEIO_F, 118, 108, vento, F, ph + 0.35, cam2, true); gorro(p, lado, ph); tranca(p, lado ? FRENTE_L : FRENTE_F, 96, 84, vento, F, ph + 0.6, cam3, false, -20);
    // faisquinhas
    for (let i = 0; i < 9; i++) { const u = (ph + i * 0.37) % 1, sx = -120 + ((i * 97) % 240) + (lado ? 60 : 0) + 22 * Math.sin((u + i) * 6.283), sy = -170 - u * 250 * F, r = (7 - 5 * u) * (i % 2 ? 1 : 0.7); p.dot(sx, sy, r * 2.4, `rgba(255,130,30,${0.28 * (1 - u)})`); p.dot(sx, sy, r, u < 0.5 ? "#ffd860" : "#ff9a30"); }
  });
  if (x.nov?.onde === "meio" || x.nov?.onde === "frente") nov(); x.frente?.(p);
  if (!lado) braco(oE, P.mE, P.cE, P.tE, P.angE, 1, 1, true); braco(oD, P.mD, P.cD, P.tD, P.angD, 1, lado ? -1 : 1, lado); x.depois?.(p); g.restore();
};

// ---------------- poses e quadros-chave
type Parc = { [K in keyof PM]?: PM[K] };
const junta = <V,>(a: V, b: V, k: number): V => (typeof a === "number" && typeof b === "number" ? (mx(a, b, k) as V) : Array.isArray(a) && Array.isArray(b) ? (a.map((v, i) => junta(v, b[i], k)) as V) : a && b && typeof a === "object" ? (Object.fromEntries(Object.keys({ ...a, ...b }).map((n) => [n, junta((a as never)[n] ?? (b as never)[n], (b as never)[n] ?? (a as never)[n], k)])) as V) : k > 0.5 ? b : a);
const anda = (t: number, P0: PM, ks: [number, number, Parc, ("s" | "b" | "i")?][]): PM => ks.reduce((P, [a, b, d, e]) => { if (t <= a) return P; const u = cl((t - a) / (b - a)), k = e === "b" ? mola(u) : e === "i" ? u * u : ss(u), o = { ...P } as PM; for (const n of Object.keys(d) as (keyof PM)[]) (o as unknown as Record<string, unknown>)[n] = junta(P[n], d[n], k) as unknown; return o; }, P0);
const arr = <V,>(v: V): V => (typeof v === "number" ? (Math.round(v * (Math.abs(v) < 4 ? 20 : 0.5)) / (Math.abs(v) < 4 ? 20 : 0.5)) as V : Array.isArray(v) ? (v.map(arr) as V) : v && typeof v === "object" ? (Object.fromEntries(Object.entries(v).map(([a, b]) => [a, arr(b)])) as V) : v);
/** o menino: um cartão opaco (dá fundura e segura o foco) e o mesmo desenho aceso por cima, com o brilho da brasa */
const menino = (plano: string, t: number, pos: V3, P0: PM, x: Extra, tag: string, o: { un?: number; opac?: number; sy?: number; sx?: number; rotZ?: number } = {}): Sprite[] => {
  const P = arr(P0), ph = Math.round(((doze(t) * 0.9) % 1) * 14) / 14, key = `${JSON.stringify(P)}|${ph}|${tag}`, un = o.un ?? UNM, f = naLinha(camera(plano, t), pos, un, 0.012), b = { w: W, h: H, pe: [CX, SO] as P2, sombra: 0, sx: o.sx, sy: o.sy, rotZ: o.rotZ }; const out: Sprite[] = [];
  if ((o.opac ?? 1) >= 1) out.push({ ...b, id: "menino", key, un, pos, draw: (p) => desenha(p, P, ph, x) }); out.push({ ...b, id: "menino_luz", key, un: f.un, pos: f.pos, aceso: true, opac: o.opac, draw: (p) => desenha(p, P, ph, x) }); return out;
};
const pisca = (t: number, a: number[]) => (a.some((v) => t >= v && t < v + 0.1) ? 0.3 : 1);
const RB = 148; // raio do novelo (0,17 m)

// s43 e s44: sentado na raiz, de lado, procurando a ponta; a perna balança
const SENTA: PM = { vira: -0.85, q: [0, 0], tr: -9, cb: -10, cab: [-14, -8], jE: [-178, -402], aE: [-178, -214], gE: 0, jD: [-206, -380], aD: [-212, -190], gD: 0, mE: [-318, -470], mD: [-150, -530], cE: -1, cD: -1, tE: "agarra", tD: "aponta", angE: 60, angD: 150, dedos: 0, fogo: 1, f: { ol: [-0.35, 0.8], ab: 0.8, boca: "concentra", s: [2, -12, -12, 0] } };
const DESCE = 52.42; // até aqui ele está sentado em cima das canelas (nenhum pé à vista); aí estica as pernas e os pés aparecem (52,87)
const sentado = (plano: string, t: number): Sprite[] => {
  const d = t >= DESCE - 0.1 && t < 53.1 ? t : doze(t), solta = (a: number) => mola((d - a) / 0.42), k1 = d < DESCE ? 0 : solta(DESCE), k2 = d < DESCE + 0.09 ? 0 : solta(DESCE + 0.09), vai = ss((d - 53.1) / 0.5), b1 = onda(d - 53.1, 0.8) * vai, b2 = onda(d - 53.1, 0.8, 0.4) * vai, alto = ss((d - 52.4) / 0.35);
  const P = anda(d, SENTA, [[50.62, 50.78, { mD: [-112, -456], angD: 178, cb: -13 }], [50.98, 51.12, { mD: [-176, -590], angD: 128, cb: -5, f: { ol: [-0.5, 0.5], ab: 0.92, boca: "concentra", s: [6, -6, -6, 6] } }], [51.34, 51.5, { mD: [-140, -506], angD: 165, cb: -14, f: { ol: [-0.3, 0.85], ab: 0.76, boca: "concentra", s: [0, -16, -16, -2] } }], [51.76, 51.9, { mD: [-98, -446], angD: 188, cb: -10 }], [52.4, 52.75, { mD: [-150, -650], mE: [-330, -640], angD: 150, cb: 4, tr: -2, f: { ol: [-0.6, 0.1], ab: 1, boca: "concentra", s: [12, 4, 4, 10] } }], [53.2, 53.36, { mD: [-116, -590], angD: 172 }]]);
  // perna: dobrada (canela para trás, embaixo da coxa) → pendurada, balançando
  const canela = (j: P2, k: number, s: number, abre: number): [P2, number] => { const a = mx(-84, abre, k) + 11 * s, l = mx(196, 186, cl(k)); return [[j[0] - 6 * k - Math.sin(rad(a)) * l, j[1] + Math.cos(rad(a)) * l], a]; }, jD: P2 = [P.jD[0] + 26 * (1 - cl(k1)), P.jD[1] - 6 * (1 - cl(k1))], jE: P2 = [P.jE[0] + 26 * (1 - cl(k2)), P.jE[1]], [aD, gD] = canela(jD, k1, b1, 30), [aE, gE] = canela(jE, k2, b2, -15), mexe = d > 53.36 && d < 54.15 ? r2(((d - 53.36) * 2.6) % 1, 1 / 12) + 0.001 : 0;
  const tq = r2(Math.floor(cl((d - 50.7) / 3.4) * 5) * 24 + 24 * ss((((d - 50.7) / 0.68) % 1) / 0.25), 3), Q: PM = { ...P, jD, jE, aD, gD, aE, gE, dedos: mexe, f: { ...P.f, ab: P.f.ab * pisca(d, [50.5, 51.62, 53.0]) } };
  return menino(plano, t, [TRONO[0] - 0.02, TRONO[1] - 0.4 + 0.06 * (1 - ss((d - DESCE) / 0.3)), TRONO[2] + 0.29], Q, { semPe: d < DESCE + 0.05, sentado: true, nov: { c: [-236, r2(-504 - 150 * alto, 2)], r: RB, giro: tq, onde: "frente" }, frente: (p) => { const c: P2 = [-236, r2(-504 - 150 * alto, 2)], cor = shade(PELE, 0.96); for (const i of [-1.5, -0.5, 0.5, 1.5]) { const y = c[1] + 30 + i * 21, x0 = c[0] - Math.sqrt(Math.max(0, RB * RB - (y - c[1]) ** 2)), q = curva([x0 - 12, y + 2], [x0 + 12, y - 5], [x0 + 38 - Math.abs(i) * 5, y], 8); p.stroke(q, 36, LN); p.stroke(q, 19, cor); p.stroke(q.slice(3), 6, LUZ); } } }, `s|${tq}|${r2(alto, 0.02)}|${d < DESCE + 0.05 ? 0 : 1}`, { sy: 1 + 0.006 * onda(t, 0.6) });
};
// s45: anda para a esquerda assobiando; joelho e calcanhar para a esquerda, dedos para a direita
const s45 = (t: number): Sprite[] => {
  const x = meninoX(t), dist = 0.55 - x, { P: Wk, fase } = passada(dist, UNM, 124, 66), sb = Math.abs(Math.sin((fase - 0.28) * 6.283)), q: P2 = [0, 14 - 26 * sb];
  const pe = (i: 0 | 1): [P2, P2, number] => { const [px, py] = Wk.pe![i], g0 = Wk.pg![i], ang = g0 > 0 ? -g0 * 0.9 : -g0 * 0.7, t0: P2 = [-px - 4, -72 + py - (g0 > 0 ? g0 * 0.8 : 0)], h: P2 = [q[0], -368 + q[1]]; return [cotovelo(h, t0, 158, 150, 1), t0, ang]; }, [jE, aE, gE] = pe(0), [jD, aD, gD] = pe(1), s = Math.sin(fase * 6.283);
  const P: PM = { vira: -0.8, q, tr: -5, cb: 5 + 4 * s, cab: [-8, 0], jE, aE, gE, jD, aD, gD, mE: [-142 + 74 * s, -474 - 44 * s], mD: [96 + 66 * s, -462 + 34 * s], cE: 1, cD: -1, tE: "punho", tD: "aberta", angE: 180, angD: 20, dedos: 0, fogo: 1.02, f: { ol: [-0.5, -0.2], ab: 0.05, boca: "bico", s: [10, 8, 8, 10] } };
  return [...tonho45(t), ...menino("s45", t, [x, 0, 0.35], P, {}, `a${fase}`), { id: "nota", key: `n${Math.floor(doze(t) * 5) % 2}`, w: 200, h: 200, pe: [100, 100], un: 0.0011, pos: [x - 0.36, 1.08 + 0.03 * onda(t, 1.5), 0.36], aceso: true, sombra: 0, opac: 0, draw: () => { /* sem símbolo escrito na tela */ } }].filter((s) => s.id !== "nota") as Sprite[];
};
// s47: em pé na raiz, de frente, o novelo debaixo do braço; cumprimenta com a cabeça e pisca um olho
const EMPE: PM = { vira: 0.12, q: [0, 0], tr: 2, cb: -5, cab: [0, 0], jE: [-52, -204], aE: [-58, -58], gE: 0, jD: [52, -204], aD: [58, -58], gD: 0, mE: [-96, -392], mD: [222, -388], cE: 1, cD: -1, tE: "punho", tD: "agarra", angE: 30, angD: 200, dedos: 0, fogo: 1.04, f: { ol: [0, 0.05], ab: 0.86, boca: "sorriso", s: [16, 6, -4, 2], fe: 0.3 } };
const posT: V3 = [TRONO[0], TRONO[1] + 0.0, TRONO[2] + 0.13];
const s47 = (t: number): Sprite[] => {
  const d = doze(t), P = anda(d, EMPE, [[56.62, 56.8, { cb: 4, f: { ol: [0, 0.05], ab: 0.95, boca: "sorriso", s: [18, 10, 6, 12], fe: 0.2 } }], [57.0, 57.12, { cab: [0, 26], cb: 2, q: [0, 8], f: { ol: [0, -0.35], ab: 0.7, boca: "sorriso", s: [6, 2, 2, 6], fe: 0.35 } }], [57.16, 57.34, { cab: [0, -4], cb: -4, q: [0, 0], f: { ol: [0, 0.05], ab: 0.95, boca: "sorriso", s: [22, 12, 8, 16], fe: 0.25 } }, "b"], [57.62, 57.72, { cb: 8, f: { ol: [0.1, 0.05], ab: 0.95, ab2: 0.02, boca: "sorriso", s: [22, 10, -10, -4], fe: 0.35 } }], [57.98, 58.08, { cb: 0, f: { ol: [0.7, 0.75], ab: 0.86, ab2: 0.86, boca: "o", s: [14, 8, 8, 14], fe: 0 } }]]), mexe = d > 56.4 && d < 57 ? r2(((d - 56.4) * 2.2) % 1, 1 / 12) + 0.001 : 0;
  return menino("s47", t, posT, { ...P, f: { ...P.f, ab: P.f.ab * pisca(d, [56.5]) }, dedos: mexe }, { peCosta: true, nov: { c: [176, -486 + P.q[1]], r: 138, giro: 12, onde: "meio" } }, "f", { sy: 1 + 0.008 * onda(t, 0.6) });
};
// s48: acha a ponta (58,33), puxa, o novelo desenrola em espiral; 58,95 assobia; 59,35 pula para trás e some
/** ponta da espiral em `u` (0 = embaixo, k = em cima): [ponto de dentro, ponta, está na frente?] */
const espPt = (u: number, gir: number, y0: number, y1: number, rx: number): [P2, P2, boolean] => { const pt = (v: number): P2 => { const th = v * 3.4 * 6.283 + gir, R = rx * (0.72 + 0.5 * v); return [Math.cos(th) * R, mx(y0, y1, v) + Math.sin(th) * R * 0.37]; }; return [pt(u ? u - 0.008 : 0.008), pt(u), Math.sin(u * 3.4 * 6.283 + gir) > -0.02]; };
const espiral = (k: number, gir: number, y0: number, y1: number, rx: number, frente: boolean): P2[][] => { const n = Math.round(220 * k), out: P2[][] = []; let at: P2[] = []; for (let i = 0; i <= n; i++) { const u = i / 220, th = u * 3.4 * 6.283 + gir, f = Math.sin(th) > -0.02, R = rx * (0.72 + 0.5 * u), q: P2 = [Math.cos(th) * R, mx(y0, y1, u) + Math.sin(th) * R * 0.37]; if (f === frente) at.push(q); else if (at.length) { if (at.length > 2) out.push(at); at = []; } } if (at.length > 2) out.push(at); return out; };
const cipoSolto = (p: Pen, cai: number) => { for (let i = 0; i < 4; i++) { const y = mx(-560 + i * 150, -14 - i * 9, cai), rx = mx(330, 190 - i * 24, cai), c = elipse((i % 2 ? 16 : -12) * cai, y, rx, mx(60, 26, cai), 0, 360, (i % 2 ? 5 : -6), 40); cipo(p, c, 20, 2); } if (cai > 0.5) cipo(p, curva([150, -20], [260, 10], [236, 200 * cai], 14), 20, 3); };
const s48 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s48", t), pux = eo((d - T.nome) / 0.42), some = cl((t - T.some) / 0.2), RI: RostoM = { ol: [0, -0.1], ab: 1.02, boca: "riso", s: [22, 16, 16, 22], fe: 0.18 };
  const P = anda(d, { ...EMPE, cb: 0, mE: [-150, -470], mD: [60, -560], tE: "agarra", tD: "aponta", angE: 20, angD: 170, cE: -1, f: { ol: [0.1, 0.9], ab: 0.86, boca: "o", s: [14, 8, 8, 14] } }, [[58.26, 58.34, { q: [0, 14], cab: [0, 10] }], [58.33, 58.5, { mD: [262, -800], angD: 280, tD: "fio", mE: [-120, -470], q: [0, -14], cab: [0, -8], cb: 7, fogo: 1.22, f: RI, cD: 1 }, "b"], [58.62, 58.76, { mE: [-250, -770], angE: 250, tE: "aberta", cE: -1, cb: -5, q: [0, -20], fogo: 1.28 }, "b"], [58.84, 58.95, { mD: [104, -676], angD: 176, tD: "assobio", cD: 1, cb: 2, cab: [0, 4], q: [0, 6], f: { ol: [0, -0.1], ab: 0.05, boca: "dedos", s: [16, 10, 10, 16] } }], [59.24, 59.34, { q: [0, 40], cab: [0, 16], jE: [-84, -190], jD: [84, -190], mE: [-236, -520], angE: 170, tE: "aberta", cE: 1, mD: [244, -772], angD: 292, tD: "aberta", cD: 1, f: RI }]]);
  const vib = d > 58.5 && d < 58.9 ? 8 * Math.abs(onda(d, 5)) : 0; P.q = [P.q[0], P.q[1] - vib]; if (d > 58.5 && d < 58.9) { P.aE = [-58, -58 - vib * 1.5]; P.aD = [58, -58 - vib * 1.5]; }
  const k = r2(pux, 0.05), gir = r2(Math.min(d, 59.16) * 7.5, 0.25), rN = r2(RB * (1 - ss((d - T.nome) / 0.42)), 6), voa = d >= T.nome && t < T.some, out: Sprite[] = [];
  if (some < 1) { const y0 = -90, y1 = -760, fr = (f: boolean) => (p: Pen) => { if (!voa) return; const pontas = [espPt(0, gir, y0, y1, 300), espPt(k, gir, y0, y1, 300)]; for (const [i, [a, b, frente]] of pontas.entries()) if (frente === f) folhinha(p, [b[0], b[1]], Math.atan2(b[1] - a[1], b[0] - a[0]), 40, i * 2); for (const c of espiral(k, gir, y0, y1, 300, f)) { cipo(p, c, 22, Math.floor(c.length / 24)); if (f) for (const [a, b] of [[c[0], c[2]], [c[c.length - 1], c[c.length - 3]]]) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, e: P2 = [a[0] + ((a[0] - b[0]) / l) * 7, a[1] + ((a[1] - b[1]) / l) * 7]; p.stroke([a, e], 21, "#7c8a34"); } } };
    const pos: V3 = [posT[0] + 0.05 * some, posT[1] + 0.3 * eo(some), posT[2] - 0.12 * some]; out.push(...menino("s48", t, pos, P, { peCosta: true, tras: fr(false), depois: (p) => { fr(true)(p); if (voa && k < 0.98) { const h = P.mD; cipo(p, curva([h[0], h[1] + 10], [h[0] + 60, h[1] + 200], [40, -470], 12), 20, 2); } }, nov: rN > 44 ? { c: [-6, -470 + P.q[1]], r: rN, giro: r2((d - T.nome) * 900 * (d > T.nome ? 1 : 0), 15) % 360, onde: "meio" } : undefined }, `v${k}|${gir}|${rN}|${voa ? 1 : 0}`, { opac: some > 0.05 ? 1 - Math.round(some * 8) / 8 : undefined, sx: 1 - 0.45 * some, sy: 1 + 0.12 * some })); }
  if (t >= T.some) { const cai = r2(cl(((t - T.some) / 0.36) ** 2), 0.05), f = naLinha(cam, posT, UNM, 0.06); out.push({ id: "resto", key: `r${cai}`, w: 1100, h: 1200, pe: [550, 860], un: f.un, pos: f.pos, sombra: 0, draw: (p) => { p.g.save(); p.g.translate(550, 860); cipoSolto(p, cai); p.g.restore(); } }); }
  return out;
};
void pulso;
export const MENINO: Lista = { s43: (t) => sentado("s43", t), s44: (t) => sentado("s44", t), s45, s47, s48 };
