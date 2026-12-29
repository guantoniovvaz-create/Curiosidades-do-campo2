// O BOI e o BURRO convidados (as estrelas do NT6), no traço dos bonecos: contorno ameixa grosso, cor chapada com meia-sombra.
// A cabeça é um molde só com giro de verdade (yaw/pitch projetados): serve de lado, três quartos e de frente; o corpo é de lado
// (virado para a direita; `esp` vira) ou de frente (busto). Tudo em unidades de 0,0017 m, cascos em y 1250.
import { INK, Pen } from "../pisa/toon";
import { Sprite, V3, cl } from "./contrato";
import { P2, afina, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";

export const suave = (P: P2[], fecha = true, n = 7): P2[] => { const o: P2[] = [], L = P.length; for (let i = 0; i < (fecha ? L : L - 1); i++) { const q = (j: number) => P[fecha ? (j + L) % L : cl(j, 0, L - 1)], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const s = k / n, f = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * s + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * s * s + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * s * s * s); o.push([f(0), f(1)]); } } if (!fecha) o.push(P[L - 1]); return o; };
/** tubo de largura variável em volta de uma linha (perna, chifre, manga, rabo, língua), com pontas redondas */
export const tubo = (c: P2[], w: (k: number) => number, pontas = true): P2[] => {
  const E: P2[] = [], D: P2[] = [], n = c.length - 1;
  c.forEach((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = w(i / n) / 2, nx = (-(b[1] - a[1]) / l) * r, ny = ((b[0] - a[0]) / l) * r; E.push([q[0] + nx, q[1] + ny]); D.push([q[0] - nx, q[1] - ny]); });
  const arco = (q: P2, d: P2, r: number, s: number): P2[] => { const a0 = Math.atan2(d[1], d[0]); return [1, 2, 3, 4, 5].map((i) => [q[0] + r * Math.cos(a0 + s * (Math.PI * (i / 6))), q[1] + r * Math.sin(a0 + s * (Math.PI * (i / 6)))] as P2); };
  const fim = pontas ? arco(c[n], [E[n][0] - c[n][0], E[n][1] - c[n][1]], w(1) / 2, -1) : [], ini = pontas ? arco(c[0], [D[0][0] - c[0][0], D[0][1] - c[0][1]], w(0) / 2, -1) : [];
  return [...E, ...fim, ...D.reverse(), ...ini];
};
export const casco = (P: P2[]): P2[] => { const s = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = (q: P2[]) => { const r: P2[] = []; for (const v of q) { while (r.length > 1 && x(r[r.length - 2], r[r.length - 1], v) <= 0) r.pop(); r.push(v); } r.pop(); return r; }; return [...m(s), ...m(s.reverse())]; };
/** sombra pintada embaixo de uma forma */
export const sombraBaixo = (p: Pen, pts: P2[], y0: number, y1: number, a = 0.3, cor = "48,20,40") => p.clip(pts, () => { const g = p.g, gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0.3, `rgba(${cor},0)`); gr.addColorStop(1, `rgba(${cor},${a})`); g.fillStyle = gr; g.fillRect(-3000, y0 - 2000, 9000, y1 - y0 + 4000); });
export const luzCima = (p: Pen, pts: P2[], c: P2, r: number, cor: string) => p.clip(pts, () => { const g = p.g, gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); gr.addColorStop(0, cor); gr.addColorStop(1, cor.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); });

const OURO = "#e6b43c", OURO_ESC = "#a8741e", LACRE = "#c8262c", LINGUA = "#e8707c", BOCA = "#4a1620";
/** estado do bicho: yaw/pitch/roll em graus (yaw + = vira para o lado em que anda; pitch + = olha para baixo) */
export type Bicho = {
  yaw: number; pitch: number; roll: number; cab: P2; lid: number; feliz: number; olhar: P2; sob: number; pena: number; oE: number; oD: number; sorri: number; ab: number; masca: number;
  lingua: number; sopra: number; env: number; feno: boolean; fase: number; vento: number; rabo: number; capa: number; brilha: number; pupila: number; lagrima: boolean; /** pisca um olho só: -1 o da esquerda, 1 o da direita do desenho */ pisco: number; /** capa solta no ar, por trás da cabeça (contorno de mantoBoi); usar com capa: 0 */ manto?: P2[];
};
export const CALMO: Bicho = { yaw: 34, pitch: 0, roll: 0, cab: [0, 0], lid: 0.12, feliz: 0, olhar: [0, 0], sob: 0, pena: 0, oE: 0, oD: 0, sorri: 0.5, ab: 0, masca: 0, lingua: -1, sopra: 0, env: 0, feno: false, fase: -1, vento: 0, rabo: 0, capa: 1, brilha: 0, pupila: 1, lagrima: false, pisco: 0 };
type Esp = {
  nome: "boi" | "burro"; pelo: string; esc: string; luz: string; foc: string; focEsc: string; capa: string; capaEsc: string; capaLuz: string; casco: string;
  cr: [number, number, number]; f: { y: number; d: number; rx: number; ry: number; rd: number }; olho: { x: number; y: number; d: number; rx: number; ry: number }; nar: { x: number; y: number; rx: number; ry: number }; qx: { y: number; d: number; rx: number; ry: number };
  ore: { x: number; y: number; d: number; L: number; w: number; a: number }; sobY: number;
  tronco: P2[]; peSop: number; pernas: { x: number; topo: number; tras: boolean; longe: boolean }[]; pw: number; ombro: { c: P2; r: number }; nuca: { d: P2; r: number }; cab: P2; capaPts: { gola: P2[]; frente: P2[]; barra: P2[]; dorso: P2[] }; med: P2; ancora: number; hs: number; rabo: P2; y0: number; y1: number;
};
const BOI: Esp = {
  nome: "boi", pelo: "#a84f28", esc: "#7a3319", luz: "#cf7a42", foc: "#eeb096", focEsc: "#d18a74", capa: "#c4202c", capaEsc: "#86121f", capaLuz: "#e64a44", casco: "#3c2a2a",
  cr: [122, 118, 112], f: { y: 104, d: 104, rx: 104, ry: 70, rd: 66 }, olho: { x: 60, y: -22, d: 92, rx: 33, ry: 41 }, nar: { x: 47, y: -14, rx: 14, ry: 18 }, qx: { y: 156, d: 84, rx: 66, ry: 38 },
  ore: { x: 112, y: -52, d: -22, L: 138, w: 74, a: 12 }, sobY: -78,
  tronco: [[176, 700], [206, 600], [300, 566], [470, 584], [640, 572], [780, 534], [890, 590], [944, 720], [930, 860], [850, 940], [680, 972], [470, 972], [300, 936], [204, 850]], peSop: 1250,
  pernas: [{ x: 792, topo: 900, tras: false, longe: true }, { x: 352, topo: 880, tras: true, longe: true }, { x: 866, topo: 900, tras: false, longe: false }, { x: 268, topo: 860, tras: true, longe: false }], pw: 1,
  ombro: { c: [810, 716], r: 158 }, nuca: { d: [-44, 40], r: 116 }, cab: [1016, 470], ancora: 830, hs: 1.3, rabo: [186, 624], y0: 530, y1: 980,
  capaPts: { gola: [[706, 520], [800, 604], [884, 690], [930, 790]], frente: [[930, 790], [896, 890], [838, 1010]], barra: [[838, 1010], [720, 1046], [590, 1032], [450, 1052], [310, 1030], [170, 1040]], dorso: [[170, 1040], [142, 880], [158, 700], [206, 590], [300, 548], [470, 566], [620, 548]] }, med: [932, 792],
};
const BURRO: Esp = {
  nome: "burro", pelo: "#96929c", esc: "#6a6674", luz: "#b9b5bc", foc: "#f0e6da", focEsc: "#cbbdb4", capa: "#2f5fb4", capaEsc: "#1c3a78", capaLuz: "#5b8ee0", casco: "#3a3038",
  cr: [90, 96, 92], f: { y: 108, d: 92, rx: 72, ry: 62, rd: 62 }, olho: { x: 48, y: -14, d: 74, rx: 29, ry: 37 }, nar: { x: 27, y: -10, rx: 9, ry: 13 }, qx: { y: 150, d: 76, rx: 48, ry: 34 },
  ore: { x: 52, y: -78, d: -8, L: 232, w: 70, a: -74 }, sobY: -66,
  tronco: [[252, 830], [272, 748], [350, 716], [480, 736], [620, 724], [720, 712], [790, 780], [806, 880], [770, 970], [660, 1006], [500, 1008], [360, 990], [278, 930]], peSop: 1250,
  pernas: [{ x: 694, topo: 930, tras: false, longe: true }, { x: 396, topo: 930, tras: true, longe: true }, { x: 752, topo: 930, tras: false, longe: false }, { x: 328, topo: 910, tras: true, longe: false }], pw: 0.68,
  ombro: { c: [712, 838], r: 104 }, nuca: { d: [-36, 44], r: 82 }, cab: [838, 586], ancora: 700, hs: 1.36, rabo: [262, 776], y0: 700, y1: 1010,
  capaPts: { gola: [[636, 684], [706, 744], [766, 806], [800, 880]], frente: [[800, 880], [772, 960], [724, 1046]], barra: [[724, 1046], [620, 1072], [520, 1060], [410, 1078], [310, 1060], [214, 1070]], dorso: [[214, 1070], [214, 930], [230, 806], [272, 732], [350, 698], [480, 716], [570, 706]] }, med: [802, 880],
};
export const ENVELOPE = (p: Pen, x: number, y: number, a: number, k = 1, ol = 9) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rad(a)); g.scale(k, k);
  const R: P2[] = [[-112, 0], [112, 0], [110, 148], [-110, 148]];
  p.poly(R, "#fff8e8", 0); p.clip(R, () => { p.poly([[-112, 148], [0, 62], [112, 148]], "#efe2c6", 0); p.poly([[-112, 0], [0, 88], [112, 0]], "#fffdf4", 0); p.stroke([[-112, 150], [-14, 74]], 5, "#b9a37c"); p.stroke([[112, 150], [14, 74]], 5, "#b9a37c"); p.stroke([[-112, 0], [0, 88], [112, 0]], 6, "#8f7850"); });
  p.poly(R, null, ol);
  const L = suave([[-26, 78], [-8, 64], [14, 64], [28, 80], [26, 100], [8, 112], [-14, 110], [-28, 98]]); p.poly(L, LACRE, 6); p.poly(elipse(0, 88, 14, 13), "#e2484a", 3.5); p.arc(-4, 84, 14, 12, 190, 270, 3.5, "#ff9a90");
  g.restore();
};

/** a cabeça, com o meio do crânio em (0, 0) */
const cabecaBicho = (p: Pen, E: Esp, b: Bicho) => {
  const Y = rad(b.yaw), F = rad(b.pitch), cy = Math.cos(Y), sy = Math.sin(Y), cf = Math.cos(F), sf = Math.sin(F);
  const pj = (x: number, y: number, d: number): P2 => { const y1 = y * cf + d * sf, d1 = d * cf - y * sf; return [x * cy + d1 * sy, y1]; };
  const g = p.g, fc = pj(0, E.f.y, E.f.d), frx = Math.hypot(E.f.rx * cy, E.f.rd * sy) * (1 + 0.1 * b.sopra), fry = Math.hypot(E.f.ry * cf, E.f.rd * sf) * (1 + 0.04 * b.sopra), boi = E.nome === "boi";
  // chifre e orelha
  const chifre = (s: number) => {
    const B = pj(s * 78, -92, 6), K = pj(s * 186, -124, 0), T = pj(s * 190, -262, 26), c = curva(B, [(B[0] + K[0] * 2.3 + T[0] * 0.7) / 4, (B[1] + K[1] * 2.5 + T[1] * 0.5) / 4], T, 18), P = tubo(c, (k) => 58 * (1 - k) + 9);
    p.poly(P, "#f3e4c0", 9); p.clip(P, () => { const n = c.length - 1; p.stroke(c.slice(Math.round(n * 0.7)), 60, "#5a4038"); p.stroke(c.map(([x, y]) => [x + s * 16, y + 12] as P2).slice(0, Math.round(n * 0.72)), 14, "#d2b98a"); for (const k of [2, 4, 6]) { const q = c[k]; p.arc(q[0], q[1], 14, 30, s > 0 ? 100 : 80 + 180, s > 0 ? 260 : 80 + 340, 4, "#cdb182"); } }); p.poly(P, null, 9);
  };
  const orelha = (s: number) => {
    const O = E.ore, B = pj(s * O.x, O.y, O.d), ab = Math.cos(Math.atan2(s * O.x, 40) + Y), w = O.w * (0.62 + 0.38 * Math.abs(ab)), ex = s < 0 ? b.oE : b.oD, a = boi ? (s > 0 ? O.a + ex : 180 - O.a - ex) : s > 0 ? O.a + ex : -180 - O.a - ex, G = (q: P2[]) => q.map((v) => gira([B[0] + v[0], B[1] + v[1]], rad(a), B));
    const m = s > 0 ? 1 : -1, f = G(suave(boi ? [[-22, -20 * m], [36, -0.56 * w * m], [O.L * 0.72, -0.42 * w * m], [O.L, 0], [O.L * 0.72, 0.4 * w * m], [34, 0.5 * w * m], [-22, 22 * m]] : [[-24, -24], [40, -0.46 * w], [O.L * 0.62, -0.5 * w], [O.L, 2], [O.L * 0.62, 0.46 * w], [40, 0.44 * w], [-24, 24]]));
    p.poly(f, E.pelo, 9); p.clip(f, () => { p.poly(G(suave(boi ? [[10, -8 * m], [44, -0.3 * w * m], [O.L * 0.7, -0.22 * w * m], [O.L * 0.88, 2], [O.L * 0.66, 0.3 * w * m], [30, 0.34 * w * m]] : [[20, -10], [56, -0.26 * w], [O.L * 0.6, -0.28 * w], [O.L * 0.86, 2], [O.L * 0.6, 0.26 * w], [50, 0.24 * w]])), boi ? "#e2977f" : "#e9b9ac", 0); if (!boi) p.poly(G([[O.L * 0.8, -80], [O.L + 30, -80], [O.L + 30, 80], [O.L * 0.8, 80]]), "#4c4652", 0); }); p.poly(f, null, 9);
  };
  const ordem = b.yaw >= 0 ? [1, -1] : [-1, 1];
  for (const s of ordem) { orelha(s); if (boi) chifre(s); }
  if (!boi) { // crina arrepiada entre as orelhas
    const t = pj(0, -92, 10), C: P2[] = [[t[0] - 46, t[1] + 30], [t[0] - 58, t[1] - 22], [t[0] - 34, t[1] - 8], [t[0] - 30, t[1] - 52], [t[0] - 8, t[1] - 20], [t[0] + 6, t[1] - 62], [t[0] + 20, t[1] - 18], [t[0] + 44, t[1] - 44], [t[0] + 44, t[1] + 30]]; p.poly(C, "#4c4652", 8);
  }
  // queixo
  const qy = E.qx.y + 50 * b.ab + 6 * b.masca, q0 = pj(b.masca * 16, qy, E.qx.d), qrx = E.qx.rx * (0.8 + 0.2 * cy), Q = elipse(q0[0], q0[1], qrx, Math.hypot(E.qx.ry * cf, 40 * sf));
  p.poly(Q, boi ? E.focEsc : E.focEsc, 9);
  if (b.ab > 0.12) { const m0 = pj(0, E.f.y + E.f.ry * 0.5, E.f.d + 20), m1 = pj(b.masca * 16, qy - 14, E.qx.d + 20), M = suave([[m0[0] - qrx * 0.92, m0[1]], [m0[0], m0[1] - 10], [m0[0] + qrx * 0.92, m0[1]], [m1[0] + qrx * 0.66, m1[1] + 6], [m1[0], m1[1] + 16], [m1[0] - qrx * 0.66, m1[1] + 6]]); p.poly(M, BOCA, 7); p.clip(M, () => { p.poly(elipse(m1[0], m1[1] + 14, qrx * 0.6, 24), LINGUA, 4); if (!boi || b.ab > 0.5) p.poly([[m0[0] - 26, m0[1] - 10], [m0[0] + 26, m0[1] - 10], [m0[0] + 24, m0[1] + 18 + fry * 0.42], [m0[0] - 24, m0[1] + 18 + fry * 0.42]], "#fffaf0", 4); }); }
  if (b.feno) for (const [i, k] of [-1.1, -0.5, 0.15, 0.7, 1.2].entries()) { const o = pj(b.masca * 14, E.f.y + E.f.ry * 0.6, E.f.d + 40), z: P2[] = curva([o[0] + k * 8, o[1]], [o[0] + k * 62, o[1] + 26 + 10 * b.masca * (i % 2 ? 1 : -1)], [o[0] + k * 116, o[1] + 58 - 22 * Math.abs(k) + 14 * b.masca], 8); p.stroke(z, 15); p.stroke(z, 7.5, i % 2 ? "#e8c75c" : "#cda53c"); }
  // crânio + ponte do focinho (casco convexo dos dois volumes)
  const S = casco([...elipse(0, 0, E.cr[0], E.cr[1]), ...elipse(fc[0], fc[1], frx * 0.94, fry * 0.9)]);
  p.shadedFill(S, E.pelo, E.esc, rad(-120), E.cr[0] * 1.35, 0.3); luzCima(p, S, [-30, -60], 120, `rgba(255,214,160,0.28)`);
  p.clip(S, () => { const m = pj(0, 30, 92); if (boi) p.poly(elipse(m[0], m[1] - 34, 34, 74), "rgba(226,138,80,0.35)", 0); else { for (const s of [-1, 1]) { const o = pj(s * E.olho.x, E.olho.y + 4, E.olho.d); p.poly(elipse(o[0], o[1], E.olho.rx + 17, E.olho.ry + 15), "#d9d2d2", 0); } p.poly(elipse(m[0], m[1] - 40, 20, 66), "rgba(76,70,82,0.3)", 0); } });
  p.poly(S, null, 10);
  if (boi) { // topete ruivo entre os chifres
    const t = pj(0, -104, 34), T = pj(0, -52, 96), C: P2[] = [[t[0] - 74, t[1] + 8], [t[0] - 52, t[1] - 32], [t[0] - 30, t[1] - 18], [t[0] - 6, t[1] - 46], [t[0] + 20, t[1] - 20], [t[0] + 48, t[1] - 36], [t[0] + 74, t[1] + 8], [T[0] + 46, T[1] - 14], [T[0] + 34, T[1] - 26], [T[0] + 16, T[1] + 6], [T[0] + 2, T[1] - 20], [T[0] - 18, T[1] + 10], [T[0] - 30, T[1] - 22], [T[0] - 50, T[1] - 10]];
    p.poly(C, "#d9753a", 8); for (const k of [-36, -8, 24]) p.stroke(curva([t[0] + k, t[1] - 14], [t[0] + k + 4, t[1] + 6], [T[0] + k * 0.7, T[1] - 22]), 4, "#a34e22");
  }
  // olhos
  for (const s of ordem) {
    const O = E.olho, c = pj(s * O.x, O.y, O.d), kx = Math.max(0.52, Math.cos(Y + s * Math.atan2(O.x, O.d))), rx = O.rx * (0.55 + 0.45 * kx) * (kx < 0.6 ? 0.86 : 1), ry = O.ry * (1 + 0.1 * b.sob), P = elipse(c[0], c[1], rx, ry), cor = boi ? "#6b3216" : "#7a4a1c";
    if (b.pisco === s) { p.arc(c[0], c[1] + 10, rx * 1.02, ry * 0.6, 195, 345, 11); }
    else if (b.lid >= 0.95 && b.feliz < 0.5) { p.arc(c[0], c[1] - 2, rx * 0.95, ry * 0.5, 15, 165, 9); for (const k of [-0.6, 0, 0.6]) p.stroke([[c[0] + k * rx, c[1] + ry * 0.42], [c[0] + k * rx * 1.35, c[1] + ry * 0.72]], 5); }
    else if (b.feliz >= 0.5) { p.arc(c[0], c[1] + 8, rx * 0.98, ry * 0.62, 195, 345, 10); }
    else {
      p.poly(P, "#fffdf6", 8);
      p.clip(P, () => {
        const ix = c[0] + b.olhar[0] * rx * 0.46 + (1 - kx) * 4, iy = c[1] + b.olhar[1] * ry * 0.44, r = 21 * b.pupila * (boi ? 1.06 : 0.96);
        p.poly(elipse(ix, iy, r * Math.max(0.8, rx / O.rx), r * 1.12), cor, 0); p.poly(elipse(ix, iy, r * 0.66, r * 0.78), INK, 0); p.dot(ix - r * 0.36, iy - r * 0.46, r * 0.34, "#ffffff"); p.dot(ix + r * 0.34, iy + r * 0.42, r * 0.15, "#ffffff");
        if (b.lid > 0) { const h = c[1] - ry + 2 * ry * b.lid * 0.92; p.poly([[c[0] - 60, c[1] - ry - 30], [c[0] + 60, c[1] - ry - 30], [c[0] + 60, h + s * 6 * b.pena], ...curva([c[0] + 60, h + s * 6 * b.pena], [c[0], h + 7], [c[0] - 60, h - s * 6 * b.pena], 6)], boi ? "#8f4122" : "#7f7a88", 0); p.stroke(curva([c[0] - 60, h - s * 6 * b.pena], [c[0], h + 7], [c[0] + 60, h + s * 6 * b.pena], 8), 8); }
        if (b.sorri > 0.8) { p.poly([[c[0] - 60, c[1] + ry + 30], [c[0] + 60, c[1] + ry + 30], ...curva([c[0] + 60, c[1] + ry * 0.86], [c[0], c[1] + ry * 0.62], [c[0] - 60, c[1] + ry * 0.86], 6)], E.pelo, 0); p.stroke(curva([c[0] - 60, c[1] + ry * 0.86], [c[0], c[1] + ry * 0.62], [c[0] + 60, c[1] + ry * 0.86], 8), 6); }
      });
      p.poly(P, null, 8);
    }
    const h = E.sobY - 20 * b.sob, B0 = pj(s * (O.x - 26), h - 10 * b.pena + 0, O.d + 4), B1 = pj(s * (O.x + 30), h + 12 * b.pena + 4, O.d - 18); afina(p, B0, B1, 15, 8, boi ? "#5c2412" : "#454050");
    if (b.lagrima) p.ell(c[0] + s * rx * 0.5, c[1] + ry + 16, 8, 12, "#9fd4ff", 4);
  }
  // envelope preso entre o focinho e o queixo
  const lab = pj(0, E.f.y + E.f.ry * 0.62, E.f.d + 40);
  if (b.env > 0) ENVELOPE(p, lab[0] + 6, lab[1] - 16, -9 + b.roll * 0.3 + 5 * Math.sin(b.vento * 0.52), 0.86);
  // focinho
  const FP = suave([[fc[0] - frx, fc[1] + 4], [fc[0] - frx * 0.84, fc[1] - fry * 0.68], [fc[0], fc[1] - fry], [fc[0] + frx * 0.84, fc[1] - fry * 0.68], [fc[0] + frx, fc[1] + 4], [fc[0] + frx * 0.76, fc[1] + fry * 0.8], [fc[0], fc[1] + fry * 0.94], [fc[0] - frx * 0.76, fc[1] + fry * 0.8]]);
  p.shadedFill(FP, E.foc, E.focEsc, rad(-120), frx * 1.15, 0.3); luzCima(p, FP, [fc[0] - frx * 0.2, fc[1] - fry * 0.6], frx * 0.7, "rgba(255,250,240,0.5)"); p.poly(FP, null, 9);
  for (const s of [-1, 1]) { const n = pj(s * E.nar.x, E.f.y + E.nar.y, E.f.d + E.f.rd * 0.9), kx = Math.max(0.55, Math.cos(Y + s * 0.5)); p.poly(elipse(n[0], n[1], E.nar.rx * kx * (1 + 0.35 * b.sopra), E.nar.ry * (1 + 0.2 * b.sopra), 0, 360, -s * 24), "#5a2430", 0); p.arc(n[0], n[1] - 2, E.nar.rx * kx + 7, E.nar.ry + 7, 200, 340, 5, boi ? "#b3695a" : "#a8988f"); }
  const bx = (u: number): P2 => pj(u * E.f.rx * 0.74, E.f.y + E.f.ry * (0.42 - 0.34 * b.sorri * u * u + 0.12 * (1 - u * u)), E.f.d + E.f.rd * Math.sqrt(1 - u * u * 0.5));
  if (b.sopra > 0.3) { const o = pj(0, E.f.y + E.f.ry * 0.52, E.f.d + E.f.rd); p.ell(o[0], o[1], 15, 13, BOCA, 6); } else { p.stroke([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(bx), 7); for (const s of [-1, 1]) if (b.sorri > 0.3) { const e = bx(s); p.stroke(curva([e[0] - 6, e[1] - 10], [e[0] + s * 5, e[1] - 1], [e[0] - 2, e[1] + 10]), 6); } }
  if (b.lingua >= 0) { const k = b.lingua, m = bx(-0.35 + 0.9 * k), t = pj((-0.9 + 1.7 * k) * E.nar.x * 1.3, E.f.y - 34 - 26 * Math.sin(Math.PI * k), E.f.d + E.f.rd), L = tubo(curva([m[0], m[1] + 4], [(m[0] + t[0]) / 2 + 20 * (k < 0.5 ? -1 : 1), (m[1] + t[1]) / 2 + 6], t, 12), (z) => 52 - 14 * z); p.poly(L, LINGUA, 8); p.stroke(curva([m[0], m[1]], [(m[0] + t[0]) / 2 + 18 * (k < 0.5 ? -1 : 1), (m[1] + t[1]) / 2 + 6], [t[0] * 0.9 + m[0] * 0.1, t[1] * 0.9 + m[1] * 0.1]), 4, "#b84858"); }
  if (b.sopra > 0.3) for (const s of [-1, 1]) { const c = pj(s * E.f.rx * 0.6, E.f.y + 20, E.f.d + 20); p.arc(c[0], c[1], 16, 20, s > 0 ? -60 : 120, s > 0 ? 60 : 240, 5, E.focEsc); }

};

const onda = (P: P2[], v: number, a: number): P2[] => P.map(([x, y], i) => [x, y + (i === 0 || i === P.length - 1 ? 0.4 : 1) * a * Math.sin((v / 12) * Math.PI * 2 + i * 1.3)]);
const galao = (p: Pen, P: P2[], w = 26) => { p.stroke(P, w + 12); p.stroke(P, w, OURO); p.stroke(P, w * 0.3, OURO_ESC); };
const medalhao = (p: Pen, x: number, y: number, r: number, brilha: number) => {
  p.poly(elipse(x, y, r, r), OURO, 9); p.poly(elipse(x, y, r * 0.68, r * 0.68), "#f5d271", 4.5); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.dot(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.09, OURO_ESC); } p.dot(x, y, r * 0.2, OURO_ESC); p.arc(x, y, r * 0.82, r * 0.82, 200, 260, 5, "#fff3c0");
  if (brilha > 0) { const R = r * (1.2 + 2.2 * brilha); const E: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, q = i % 2 ? R * 0.2 : R; E.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } p.poly(E, "#fffbe0", 0); }
};
/** patas de lado; fase 0..1 anda, -1 parado */
const perna = (p: Pen, E: Esp, L: Esp["pernas"][0], b: Bicho) => {
  const ch = E.peSop, W = E.pw, anda = b.fase >= 0, ph = ((b.fase + (L.tras ? 0.25 : 0) + (L.longe ? 0.5 : 0)) % 1 + 1) % 1, S = 130 * (W < 1 ? 0.75 : 1), cor = L.longe ? E.esc : E.pelo;
  let fx = L.x, up = 0; if (anda) { if (ph < 0.55) fx = L.x + S * (0.5 - ph / 0.55); else { const k = (ph - 0.55) / 0.45; fx = L.x + S * (-0.5 + k); up = 62 * W * Math.sin(Math.PI * k); } }
  const h: P2 = [L.x, L.topo], f: P2 = [fx, ch - 46 * (W < 1 ? 0.8 : 1) - up], m: P2 = [(h[0] + f[0]) / 2 + (L.tras ? (anda ? -1 : -1) : 1) * (6 + up * 0.5), (h[1] + f[1]) / 2], c = curva(h, m, f, 12);
  const P = tubo(c, (k) => W * (L.tras ? 150 - 88 * Math.min(1, k * 1.7) : 128 - 60 * Math.min(1, k * 1.5)) + (k > 0.85 ? 10 * W : 0));
  p.poly(P, cor, 10); if (L.longe) p.poly(P, "rgba(40,16,40,0.18)", 10); else sombraBaixo(p, P, L.topo, ch, 0.2);
  const w = 42 * (W < 1 ? 0.8 : 1), y = f[1] - 6; p.poly([[f[0] - w * 0.86, y], [f[0] + w * 0.86, y], [f[0] + w * 1.12, y + 50 * (W < 1 ? 0.84 : 1)], [f[0] - w * 0.98, y + 50 * (W < 1 ? 0.84 : 1)]], E.casco, 9); p.stroke([[f[0] + 6, y + 14], [f[0] + 10, y + 40]], 5, "#7a6058");
};
// ---------------- a capa do boi como pano solto: contorno de 48 pontos (gola 8, frente 8, barra 14, costas 8, em cima 10)
const amostra = (P: P2[], n: number): P2[] => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], o: P2[] = []; let j = 1; for (let i = 0; i < n; i++) { const s = (T * i) / n; while (j < P.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); o.push([P[j - 1][0] + (P[j][0] - P[j - 1][0]) * f, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * f]); } return o; };
/** pano pendurado entre duas mãos (E à esquerda, D à direita), nas unidades do cartão do boi; `bal` empurra a barra para o lado */
export const mantoMao = (E: P2, D: P2, alt: number, bal: number, v: number): P2[] => {
  const o: P2[] = [], RB: P2 = [D[0] + 34 + bal, D[1] + alt], LB: P2 = [E[0] - 34 + (bal > 0 ? bal * 0.1 : bal), E[1] + alt + (bal > 0 ? bal * 0.5 : 0)], ln = (a: P2, z: P2, n: number, c: number): void => { for (let i = 0; i < n; i++) { const f = i / n; o.push([a[0] + (z[0] - a[0]) * f + c * Math.sin(Math.PI * f), a[1] + (z[1] - a[1]) * f]); } };
  ln(D, RB, 16, 12 - bal * 0.2); for (let i = 0; i < 14; i++) { const f = i / 14; o.push([RB[0] + (LB[0] - RB[0]) * f, RB[1] + (LB[1] - RB[1]) * f + 16 * Math.sin(f * 15.7 + v) + 18 * Math.sin(Math.PI * f)]); } ln(LB, E, 8, -12 - bal * 0.2);
  for (let i = 0; i < 10; i++) { const f = i / 10; o.push([E[0] + (D[0] - E[0]) * f, E[1] + (D[1] - E[1]) * f + 44 * Math.sin(Math.PI * f)]); } return o;
};
/** a capa assentada no lombo do boi, com os mesmos 48 pontos */
export const mantoBoi = (v: number): P2[] => { const C = BOI.capaPts, d = amostra(suave(C.dorso, false), 200); return [...amostra(suave(C.gola, false), 8), ...amostra(suave(C.frente, false), 8), ...amostra(suave(onda(C.barra, v, 9), false), 14), ...amostra(d.slice(0, 108), 8), ...amostra(d.slice(108), 10)]; };
/** voo: k 0 (na mão) … 0,34 (aberta no ar, `alto` unidades acima do lombo) … 1 (assentada, caindo cada vez mais depressa) */
export const mantoVoa = (A: P2[], Z: P2[], k: number, alto: number): P2[] => A.map((a, i) => {
  const z = Z[i], barra = i >= 16 && i < 30, V: P2 = [560 + (z[0] - 520) * 1.1, z[1] - alto - (barra ? 70 + 26 * Math.sin(i * 1.9) : 0) + 22 * Math.sin(i * 0.5)], e = 1 - Math.pow(1 - cl(k / 0.34), 2), f = Math.pow(cl((k - 0.34) / 0.66), 1.7);
  const M: P2 = [a[0] + (V[0] - a[0]) * e, a[1] + (V[1] - a[1]) * e - 150 * Math.sin(Math.PI * e)]; return [M[0] + (z[0] - V[0]) * f, M[1] + (z[1] - V[1]) * f];
});
export const desManto = (p: Pen, M: P2[]) => {
  const P = suave(M), ys = M.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), g = p.g; p.poly(P, BOI.capa, 11);
  p.clip(P, () => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "rgba(255,150,130,0.25)"); gr.addColorStop(0.35, "rgba(255,150,130,0)"); gr.addColorStop(1, "rgba(30,6,30,0.38)"); g.fillStyle = gr; g.fillRect(-400, -400, 2800, 2400);
    for (let i = 0; i < 6; i++) { const f = (i + 0.7) / 6, a = M[38 + Math.min(9, Math.floor(f * 10))], z = M[29 - Math.min(13, Math.floor(f * 14))], md: P2 = [(a[0] + z[0]) / 2 + 20, (a[1] + z[1]) / 2 + 10]; p.stroke(curva([a[0], a[1] + 40], md, [z[0], z[1] + 20], 14), 15, BOI.capaEsc); p.stroke(curva([a[0] + 22, a[1] + 60], [md[0] + 26, md[1]], [z[0] + 28, z[1] + 20], 14), 8, BOI.capaLuz); } });
  p.poly(P, null, 11); galao(p, suave(M.slice(0, 31), false), 26);
};
/** mão fechada por cima do pano */
export const punho = (p: Pen, x: number, y: number, s: number, pele: string) => { p.poly(suave([[x - 30, y - 8], [x - 18, y - 30], [x + 14, y - 32], [x + 32, y - 10], [x + 28, y + 22], [x, y + 32], [x - 28, y + 20]]), pele, 9); for (const d of [-10, 4, 18]) p.stroke([[x + d * s, y + 8], [x + d * s, y + 24]], 5, "#b87a58"); };
const corpoLado = (p: Pen, E: Esp, b: Bicho) => {
  const s = Math.sin((b.rabo / 12) * Math.PI * 2), C = E.capaPts, boi = E.nome === "boi", k = cl(b.capa), sobe = k > 0 && k < 1 ? -(1 - k) * 330 : 0, voa = k > 0 && k < 1 ? 1 : 0;
  const T = suave(E.tronco), hx = E.cab[0] + b.cab[0], hy = E.cab[1] + b.cab[1];
  // rabo
  const r0 = E.rabo, R = curva(r0, [r0[0] - 66 - 16 * s, r0[1] + 90], [r0[0] - 40 - 60 * s, r0[1] + (boi ? 300 : 210)], 14), rt = R[R.length - 1];
  p.poly(suave([[rt[0] - 16, rt[1] - 26], [rt[0] - 34 - 10 * s, rt[1] + 34], [rt[0] - 14 * s, rt[1] + 92], [rt[0] + 28, rt[1] + 36], [rt[0] + 14, rt[1] - 26]]), boi ? "#c9632e" : "#4c4652", 8); p.stroke(R, 30); p.stroke(R, 13, E.pelo);
  for (const L of E.pernas) if (L.longe) perna(p, E, L, b);
  if (k >= 1) { const m = E.med; p.poly(suave([[m[0] - 40, m[1]], [m[0] + 34, m[1] + 80], [m[0] + 30, m[1] + 200], [m[0] - 60, m[1] + 216], [m[0] - 100, m[1] + 90]]), E.capaEsc, 10); }
  p.poly(T, E.pelo, 10); if (k >= 1) sombraBaixo(p, T, E.y0, E.y1, 0.42);
  for (const L of E.pernas) if (!L.longe) perna(p, E, L, b);
  p.clip(T, () => { for (const L of E.pernas) if (!L.longe) p.poly(elipse(L.x - (L.tras ? 0 : 14), L.topo - 40, 70 * E.pw, 78 * E.pw), E.pelo, 0); });
  // pescoço: casco entre o ombro e a nuca, com barbela
  const oc = E.ombro.c, or = E.ombro.r, nx = hx + E.nuca.d[0], ny = hy + E.nuca.d[1], N = casco([...elipse(oc[0], oc[1], or, or), ...elipse(nx, ny, E.nuca.r, E.nuca.r)]);
  p.poly(N, E.pelo, 10); if (k >= 1) sombraBaixo(p, N, Math.min(ny, oc[1]) - 60, oc[1] + or + 40, 0.35);
  else { // sem capa: tronco e pescoço viram uma forma só (sem linha por dentro)
    p.clip(T, () => p.poly(N, E.pelo, 0)); p.clip(N, () => p.poly(T, E.pelo, 0));
    const g = p.g, or0 = (Q: P2[]) => { let a = 0; Q.forEach((q, i) => { const z = Q[(i + 1) % Q.length]; a += q[0] * z[1] - z[0] * q[1]; }); return a > 0 ? Q : [...Q].reverse(); };
    g.save(); g.beginPath(); for (const Q of [or0(T), or0(N)]) { Q.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); } g.clip();
    const gr = g.createLinearGradient(0, E.y0 - 40, 0, E.y1 + 10); gr.addColorStop(0, "rgba(255,206,150,0.26)"); gr.addColorStop(0.35, "rgba(255,206,150,0)"); gr.addColorStop(0.5, "rgba(48,20,40,0)"); gr.addColorStop(1, "rgba(48,20,40,0.42)"); g.fillStyle = gr; g.fillRect(0, 0, 1800, 1400); g.restore();
    for (const L of E.pernas) if (!L.longe) p.stroke(curva([L.x + (L.tras ? 66 : -58) * E.pw, L.topo - (L.tras ? 110 : 40) * E.pw], [L.x + (L.tras ? 78 : -70) * E.pw, L.topo - 20 * E.pw], [L.x + (L.tras ? 54 : -56) * E.pw, L.topo + 60 * E.pw]), 6, E.esc);
  }
  if (boi) p.stroke(curva([hx - 20, hy + 150], [oc[0] + or * 0.76, oc[1] - 20], [oc[0] + or * 0.72, oc[1] + 90]), 6, E.esc);
  else { const a = [oc[0] - 60, oc[1] - or + 4], z = [nx - 52, ny - 58], J: P2[] = []; for (let i = 0; i <= 7; i++) { const q = i / 7, x = a[0] + (z[0] - a[0]) * q, y = a[1] + (z[1] - a[1]) * q; J.push([x - 14, y + 14], [x - 34 + 8 * q, y - 26]); } J.push([z[0] + 30, z[1] + 10], [a[0] + 30, a[1] + 40]); p.poly(J, "#4c4652", 8); }
  if (b.manto) desManto(p, b.manto);
  // capa
  if (k > 0) {
    const mv = (P: P2[]): P2[] => P.map(([x, y]) => [x + (voa ? (1 - k) * 90 : 0), y + sobe - voa * (1 - k) * 0.35 * (y - 560)]), go = mv(suave(C.gola, false)), fr = mv(suave(C.frente, false)), ba = mv(suave(onda(C.barra, b.vento, boi ? 9 : 7), false)), dd = mv(suave(C.dorso, false)), P = [...go, ...fr, ...ba, ...dd];
    p.poly(P, E.capa, 11);
    p.clip(P, () => {
      const g = p.g, x0 = C.barra[C.barra.length - 1][0], x1 = E.med[0], gr = g.createLinearGradient(0, E.y0 + sobe, 0, C.barra[0][1] + sobe); gr.addColorStop(0, "rgba(255,150,130,0.25)"); gr.addColorStop(0.35, "rgba(255,150,130,0)"); gr.addColorStop(1, "rgba(30,6,30,0.38)"); g.fillStyle = gr; g.fillRect(-200, -200, 2000, 1700);
      for (let i = 0; i < 6; i++) { const f = (i + 0.6) / 6, xb = x0 + (x1 - x0) * f, yb = C.barra[2][1] + sobe, w = 10 * Math.sin((b.vento / 12) * Math.PI * 2 + i * 1.7), xt = E.capaPts.gola[1][0] - 30 - (1 - f) * (boi ? 380 : 260); p.stroke(curva([xt, E.y0 + 40 + 60 * f + sobe], [(xt + xb) / 2 + 22 + w, (E.y0 + yb) / 2 + 30], [xb + w, yb + 20], 14), 15, E.capaEsc); p.stroke(curva([xt + 20, E.y0 + 60 + 60 * f + sobe], [(xt + xb) / 2 + 48 + w, (E.y0 + yb) / 2 + 30], [xb + 28 + w, yb + 20], 14), 8, E.capaLuz); }
    });
    p.poly(P, null, 11);
    galao(p, [...fr, ...ba], boi ? 26 : 20); galao(p, go, boi ? 26 : 20);
    if (k >= 1) medalhao(p, E.med[0], E.med[1], boi ? 48 : 36, b.brilha);
  }
};
const corpoFrente = (p: Pen, E: Esp, b: Bicho) => {
  const boi = E.nome === "boi", X = 780, W = boi ? 1 : 0.7, top = E.cab[1] + b.cab[1], O = boi ? 760 : 880;
  for (const s of [-1, 1]) perna(p, E, { x: X + s * 104 * W, topo: 960, tras: false, longe: false }, { ...b, fase: -1 });
  const T = suave([[X - 120 * W, O - 190 * W], [X - 240 * W, O - 60 * W], [X - 262 * W, O + 120 * W], [X - 190 * W, O + 280 * W], [X, O + 326 * W], [X + 190 * W, O + 280 * W], [X + 262 * W, O + 120 * W], [X + 240 * W, O - 60 * W], [X + 120 * W, O - 190 * W]]);
  p.poly(T, E.pelo, 10); sombraBaixo(p, T, O - 150, O + 340 * W, 0.4);
  const N = casco([...elipse(X, O - 40, 150 * W, 150 * W), ...elipse(X + b.cab[0], top + 30, E.nuca.r, E.nuca.r)]); if (b.capa > 0) { p.poly(N, E.pelo, 10); sombraBaixo(p, N, top, O + 60, 0.35); }
  else { const g = p.g; g.save(); g.beginPath(); g.rect(0, 0, 1600, O - 130 * W); g.clip(); p.poly(N, null, 20); g.restore(); p.poly(N, E.pelo, 0); luzCima(p, T, [X, O + 40], 190 * W, "rgba(255,240,226,0.3)"); for (const z of [-1, 0, 1]) p.stroke(curva([X + z * 46 * W - 12, O + 96 * W], [X + z * 46 * W, O + 116 * W], [X + z * 46 * W + 12, O + 94 * W]), 6, E.esc); }
  
  if (boi) p.stroke(curva([X + 6, O - 60], [X + 14, O + 20], [X, O + 110]), 6, E.esc); else p.stroke(curva([X, O - 20], [X + 6, O + 20], [X, O + 70]), 5, E.esc);
  if (b.capa > 0) {
    const my = O + 26 * W, w = 6 * Math.sin((b.vento / 12) * Math.PI * 2);
    for (const s of [-1, 1]) { const P = suave([[X + s * 118 * W, O - 214 * W], [X + s * 60 * W, O - 90 * W], [X + s * 10, my], [X + s * 90 * W, my + 150 * W], [X + s * 170 * W, my + 330 * W], [X + s * (262 * W + w), my + 356 * W], [X + s * (330 * W + w), my + 320 * W], [X + s * 312 * W, O + 60 * W], [X + s * 262 * W, O - 110 * W], [X + s * 180 * W, O - 200 * W]]); p.poly(P, E.capa, 11); p.clip(P, () => { for (const k of [0, 1, 2]) { p.stroke(curva([X + s * (120 + k * 44) * W, O - 130 * W], [X + s * (170 + k * 44) * W + w, my + 90 * W], [X + s * (210 + k * 46) * W + w, my + 350 * W], 14), 13, E.capaEsc); p.stroke(curva([X + s * (100 + k * 44) * W, O - 130 * W], [X + s * (148 + k * 44) * W + w, my + 90 * W], [X + s * (190 + k * 46) * W + w, my + 350 * W], 14), 7, E.capaLuz); } }); p.poly(P, null, 11); galao(p, P.slice(7, 37), 24 * (boi ? 1 : 0.82)); }
    medalhao(p, X, my - 4, boi ? 52 : 38, b.brilha);
  }

};
const ESP = { boi: BOI, burro: BURRO };
const arred = (b: Bicho): Bicho => { const r = (v: number, q: number) => Math.round(v / q) * q, n: Bicho = { ...b, yaw: r(b.yaw, 2), pitch: r(b.pitch, 2), roll: r(b.roll, 1), cab: [r(b.cab[0], 3), r(b.cab[1], 3)], lid: Math.round(b.lid * 8) / 8, olhar: [Math.round(b.olhar[0] * 8) / 8, Math.round(b.olhar[1] * 8) / 8], sob: Math.round(b.sob * 6) / 6, pena: Math.round(b.pena * 6) / 6, oE: r(b.oE, 3), oD: r(b.oD, 3), sorri: Math.round(b.sorri * 6) / 6, ab: Math.round(b.ab * 6) / 6, masca: Math.round(b.masca * 3) / 3, lingua: b.lingua < 0 ? -1 : Math.round(b.lingua * 8) / 8, sopra: Math.round(b.sopra * 4) / 4, fase: b.fase < 0 ? -1 : (Math.round(b.fase * 24) % 24) / 24, vento: ((Math.round(b.vento) % 12) + 12) % 12, rabo: ((Math.round(b.rabo) % 12) + 12) % 12, capa: b.capa >= 1 ? 1 : Math.round(b.capa * 12) / 12, brilha: Math.round(b.brilha * 6) / 6, pupila: Math.round(b.pupila * 8) / 8, ...(b.manto ? { manto: b.manto.map((q) => [Math.round(q[0]), Math.round(q[1])] as P2) } : {}) }; return n; };
type Cfg = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "sombra" | "opac" | "aceso" | "rotY">> & { pos: V3; esp?: boolean; frente?: boolean; perto?: boolean; un?: number; corta?: number };
/** cartão pronto. `esp` = virado para a esquerda; `frente` = busto de frente; `perto` = só a metade da frente (letra grande); `corta` = nada abaixo deste y do desenho */
export const bicho = (id: string, q: "boi" | "burro", b0: Bicho, c: Cfg): Sprite => {
  const E = ESP[q], b = arred(b0), { esp, frente, perto, corta, ...r } = c, x0 = perto ? (q === "boi" ? 560 : 420) : 0, W = perto ? 960 : 1560, H = 1290, w = W;
  const ax = (frente ? 780 : E.ancora) - x0, h = corta ? Math.min(H, corta) : H;
  return { id, key: `${q}|${esp ? 1 : 0}${frente ? 1 : 0}${perto ? 1 : 0}|${h}|${JSON.stringify(b)}`, w, h, pe: [esp ? w - ax : ax, corta ?? E.peSop], un: 0.0017, sombra: corta ? 0 : frente ? 0.45 : 0.8, ...r, draw: (p) => {
    const g = p.g; g.save(); if (esp) { g.translate(w, 0); g.scale(-1, 1); } g.translate(-x0, 0);
    if (frente) corpoFrente(p, E, b); else corpoLado(p, E, b);
    g.save(); g.translate((frente ? 780 : E.cab[0]) + b.cab[0], E.cab[1] + b.cab[1]); g.rotate(rad(b.roll)); g.scale(E.hs, E.hs); cabecaBicho(p, E, b); g.restore(); g.restore();
  } };
};
/** só a cabeça do boi (ou do burro), com o meio do crânio em (0, 0): usada pela comédia do milho, que tem corpo próprio (boi de costas) */
export const cabecaDe = (p: Pen, q: "boi" | "burro", b: Bicho) => cabecaBicho(p, ESP[q], b);
