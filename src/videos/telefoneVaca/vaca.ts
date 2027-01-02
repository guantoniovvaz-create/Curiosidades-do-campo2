// As vacas do Zé: a holandesa do vídeo do ímã (src/videos/vacaIma/vaca.ts), agora com número pintado no flanco, pelagem variada e passo.
// Desenho da vaca: 1560 x 1290 unidades, cascos em y 1250, virada para a direita. O número nunca é espelhado: vaca virada para a esquerda desenha o corpo ao contrário e o número do lado certo.
import { INK, Pen } from "../pisa/toon";
import { Bicho, CALMO, casco, luzCima, sombraBaixo, suave, tubo } from "../mundoBoi/elenco_bichos";
import { P2, afina, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { FONE, Sprite, V3, cl } from "./contrato";
/** cor das manchas da vaca que está sendo desenhada */
let MAN = "#2b2530";
export const MANCHAS = ["#2b2530", "#7a3d22", "#b8702f", "#5d5666"];
const LINGUA = "#e8707c", BOCA = "#4a1620";
export type BV = Bicho;
const VACA = {
  pelo: "#fbf6ec", esc: "#d3c8c4", foc: "#f6b4b0", focEsc: "#d98a8e", casco: "#3c2a2a",
  cr: [112, 114, 108], f: { y: 104, d: 104, rx: 98, ry: 68, rd: 64 }, olho: { x: 58, y: -20, d: 90, rx: 34, ry: 43 }, nar: { x: 44, y: -14, rx: 13, ry: 17 }, qx: { y: 156, d: 84, rx: 62, ry: 36 },
  ore: { x: 104, y: -54, d: -22, L: 132, w: 74, a: 14 }, sobY: -78,
};
/** a cabeça, com o meio do crânio em (0, 0): a do boi do Natal (mundoBoi/elenco_bichos), com as cores e os chifrinhos da vaca */
const cabecaVaca = (p: Pen, E: typeof VACA, b: BV) => {
  const Y = rad(b.yaw), F = rad(b.pitch), cy = Math.cos(Y), sy = Math.sin(Y), cf = Math.cos(F), sf = Math.sin(F);
  const pj = (x: number, y: number, d: number): P2 => { const y1 = y * cf + d * sf, d1 = d * cf - y * sf; return [x * cy + d1 * sy, y1]; };
  const g = p.g, fc = pj(0, E.f.y, E.f.d), frx = Math.hypot(E.f.rx * cy, E.f.rd * sy) * (1 + 0.1 * b.sopra), fry = Math.hypot(E.f.ry * cf, E.f.rd * sf) * (1 + 0.04 * b.sopra), boi = true;
  // chifre e orelha
  const chifre = (s: number) => {
    const B = pj(s * 78, -92, 6), K = pj(s * 150, -120, 0), T = pj(s * 138, -206, 20), c = curva(B, [(B[0] + K[0] * 2.3 + T[0] * 0.7) / 4, (B[1] + K[1] * 2.5 + T[1] * 0.5) / 4], T, 18), P = tubo(c, (k) => 46 * (1 - k) + 9);
    p.poly(P, "#f3e4c0", 9); p.clip(P, () => { const n = c.length - 1; p.stroke(c.slice(Math.round(n * 0.7)), 60, "#5a4038"); p.stroke(c.map(([x, y]) => [x + s * 16, y + 12] as P2).slice(0, Math.round(n * 0.72)), 14, "#d2b98a"); for (const k of [2, 4, 6]) { const q = c[k]; p.arc(q[0], q[1], 14, 30, s > 0 ? 100 : 80 + 180, s > 0 ? 260 : 80 + 340, 4, "#cdb182"); } }); p.poly(P, null, 9);
  };
  const orelha = (s: number) => {
    const O = E.ore, B = pj(s * O.x, O.y, O.d), ab = Math.cos(Math.atan2(s * O.x, 40) + Y), w = O.w * (0.62 + 0.38 * Math.abs(ab)), ex = s < 0 ? b.oE : b.oD, a = boi ? (s > 0 ? O.a + ex : 180 - O.a - ex) : s > 0 ? O.a + ex : -180 - O.a - ex, G = (q: P2[]) => q.map((v) => gira([B[0] + v[0], B[1] + v[1]], rad(a), B));
    const m = s > 0 ? 1 : -1, f = G(suave(boi ? [[-22, -20 * m], [36, -0.56 * w * m], [O.L * 0.72, -0.42 * w * m], [O.L, 0], [O.L * 0.72, 0.4 * w * m], [34, 0.5 * w * m], [-22, 22 * m]] : [[-24, -24], [40, -0.46 * w], [O.L * 0.62, -0.5 * w], [O.L, 2], [O.L * 0.62, 0.46 * w], [40, 0.44 * w], [-24, 24]]));
    p.poly(f, s > 0 ? MAN : E.pelo, 9); p.clip(f, () => { p.poly(G(suave(boi ? [[10, -8 * m], [44, -0.3 * w * m], [O.L * 0.7, -0.22 * w * m], [O.L * 0.88, 2], [O.L * 0.66, 0.3 * w * m], [30, 0.34 * w * m]] : [[20, -10], [56, -0.26 * w], [O.L * 0.6, -0.28 * w], [O.L * 0.86, 2], [O.L * 0.6, 0.26 * w], [50, 0.24 * w]])), boi ? "#e2977f" : "#e9b9ac", 0); if (!boi) p.poly(G([[O.L * 0.8, -80], [O.L + 30, -80], [O.L + 30, 80], [O.L * 0.8, 80]]), "#4c4652", 0); }); p.poly(f, null, 9);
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
  if (b.feno) for (const [i, k] of [-1.1, -0.5, 0.15, 0.7, 1.2].entries()) { const o = pj(b.masca * 14, E.f.y + E.f.ry * 0.6, E.f.d + 40), z: P2[] = curva([o[0] + k * 8, o[1]], [o[0] + k * 62, o[1] + 26 + 10 * b.masca * (i % 2 ? 1 : -1)], [o[0] + k * 116, o[1] + 58 - 22 * Math.abs(k) + 14 * b.masca], 8); p.stroke(z, 15); p.stroke(z, 7.5, i % 2 ? "#8fd04a" : "#5fa835"); }
  // crânio + ponte do focinho (casco convexo dos dois volumes)
  const S = casco([...elipse(0, 0, E.cr[0], E.cr[1]), ...elipse(fc[0], fc[1], frx * 0.94, fry * 0.9)]);
  p.shadedFill(S, E.pelo, E.esc, rad(-120), E.cr[0] * 1.35, 0.3); luzCima(p, S, [-30, -60], 120, `rgba(255,214,160,0.28)`);
  p.clip(S, () => { const m = pj(0, 30, 92); void m; const Q = ([[26, -130, 20], [30, -60, 104], [34, 10, 104], [52, 62, 88], [96, 70, 50], [150, 20, 0], [150, -120, 0]] as [number, number, number][]).map(([x, y, d]) => pj(x, y, d)); p.poly(suave(Q), MAN, 0); });
  p.poly(S, null, 10);
  if (boi) { // topete ruivo entre os chifres
    const t = pj(0, -104, 34), T = pj(0, -52, 96), C: P2[] = [[t[0] - 74, t[1] + 8], [t[0] - 52, t[1] - 32], [t[0] - 30, t[1] - 18], [t[0] - 6, t[1] - 46], [t[0] + 20, t[1] - 20], [t[0] + 48, t[1] - 36], [t[0] + 74, t[1] + 8], [T[0] + 46, T[1] - 14], [T[0] + 34, T[1] - 26], [T[0] + 16, T[1] + 6], [T[0] + 2, T[1] - 20], [T[0] - 18, T[1] + 10], [T[0] - 30, T[1] - 22], [T[0] - 50, T[1] - 10]];
    p.poly(C, MAN, 8); for (const k of [-36, -8, 24]) p.stroke(curva([t[0] + k, t[1] - 14], [t[0] + k + 4, t[1] + 6], [T[0] + k * 0.7, T[1] - 22]), 4, "#5a5064");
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
        if (b.lid > 0) { const h = c[1] - ry + 2 * ry * b.lid * 0.92; p.poly([[c[0] - 60, c[1] - ry - 30], [c[0] + 60, c[1] - ry - 30], [c[0] + 60, h + s * 6 * b.pena], ...curva([c[0] + 60, h + s * 6 * b.pena], [c[0], h + 7], [c[0] - 60, h - s * 6 * b.pena], 6)], s > 0 ? "#3d3542" : "#d8cfc4", 0); p.stroke(curva([c[0] - 60, h - s * 6 * b.pena], [c[0], h + 7], [c[0] + 60, h + s * 6 * b.pena], 8), 8); }
        if (b.sorri > 0.8) { p.poly([[c[0] - 60, c[1] + ry + 30], [c[0] + 60, c[1] + ry + 30], ...curva([c[0] + 60, c[1] + ry * 0.86], [c[0], c[1] + ry * 0.62], [c[0] - 60, c[1] + ry * 0.86], 6)], s > 0 ? MAN : E.pelo, 0); p.stroke(curva([c[0] - 60, c[1] + ry * 0.86], [c[0], c[1] + ry * 0.62], [c[0] + 60, c[1] + ry * 0.86], 8), 6); }
      });
      p.poly(P, null, 8);
    }
    const h = E.sobY - 20 * b.sob, B0 = pj(s * (O.x - 26), h - 10 * b.pena + 0, O.d + 4), B1 = pj(s * (O.x + 30), h + 12 * b.pena + 4, O.d - 18); afina(p, B0, B1, 15, 8, s > 0 ? "#15101a" : "#3a2f38");
    if (b.lagrima) p.ell(c[0] + s * rx * 0.5, c[1] + ry + 16, 8, 12, "#9fd4ff", 4);
  }
  // envelope preso entre o focinho e o queixo
  const lab = pj(0, E.f.y + E.f.ry * 0.62, E.f.d + 40);
  if (b.env > 0) void lab;
  // focinho
  const FP = suave([[fc[0] - frx, fc[1] + 4], [fc[0] - frx * 0.84, fc[1] - fry * 0.68], [fc[0], fc[1] - fry], [fc[0] + frx * 0.84, fc[1] - fry * 0.68], [fc[0] + frx, fc[1] + 4], [fc[0] + frx * 0.76, fc[1] + fry * 0.8], [fc[0], fc[1] + fry * 0.94], [fc[0] - frx * 0.76, fc[1] + fry * 0.8]]);
  p.shadedFill(FP, E.foc, E.focEsc, rad(-120), frx * 1.15, 0.3); luzCima(p, FP, [fc[0] - frx * 0.2, fc[1] - fry * 0.6], frx * 0.7, "rgba(255,250,240,0.5)"); p.poly(FP, null, 9);
  for (const s of [-1, 1]) { const n = pj(s * E.nar.x, E.f.y + E.nar.y, E.f.d + E.f.rd * 0.9), kx = Math.max(0.55, Math.cos(Y + s * 0.5)); p.poly(elipse(n[0], n[1], E.nar.rx * kx * (1 + 0.35 * b.sopra), E.nar.ry * (1 + 0.2 * b.sopra), 0, 360, -s * 24), "#5a2430", 0); p.arc(n[0], n[1] - 2, E.nar.rx * kx + 7, E.nar.ry + 7, 200, 340, 5, boi ? "#b3695a" : "#a8988f"); }
  const bx = (u: number): P2 => pj(u * E.f.rx * 0.74, E.f.y + E.f.ry * (0.42 - 0.34 * b.sorri * u * u + 0.12 * (1 - u * u)), E.f.d + E.f.rd * Math.sqrt(1 - u * u * 0.5));
  if (b.sopra > 0.3) { const o = pj(0, E.f.y + E.f.ry * 0.52, E.f.d + E.f.rd); p.ell(o[0], o[1], 15, 13, BOCA, 6); } else { p.stroke([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(bx), 7); for (const s of [-1, 1]) if (b.sorri > 0.3) { const e = bx(s); p.stroke(curva([e[0] - 6, e[1] - 10], [e[0] + s * 5, e[1] - 1], [e[0] - 2, e[1] + 10]), 6); } }
  if (b.lingua >= 0) { const k = b.lingua, m = bx(-0.35 + 0.9 * k), t = pj((-0.9 + 1.7 * k) * E.nar.x * 1.3, E.f.y - 34 - 26 * Math.sin(Math.PI * k), E.f.d + E.f.rd), L = tubo(curva([m[0], m[1] + 4], [(m[0] + t[0]) / 2 + 20 * (k < 0.5 ? -1 : 1), (m[1] + t[1]) / 2 + 6], t, 12), (z) => 52 - 14 * z); p.poly(L, LINGUA, 8); p.stroke(curva([m[0], m[1]], [(m[0] + t[0]) / 2 + 18 * (k < 0.5 ? -1 : 1), (m[1] + t[1]) / 2 + 6], [t[0] * 0.9 + m[0] * 0.1, t[1] * 0.9 + m[1] * 0.1]), 4, "#b84858"); }
  if (b.sopra > 0.3) for (const s of [-1, 1]) { const c = pj(s * E.f.rx * 0.6, E.f.y + 20, E.f.d + 20); p.arc(c[0], c[1], 16, 20, s > 0 ? -60 : 120, s > 0 ? 60 : 240, 5, E.focEsc); }

};
// ---------------- medidas de dentro (unidades da vaca)
export const CAB: P2 = [1046, 404], ANC = 830, HS = 1.3;
export type Vaca = Partial<BV> & { /** 0..1: quanto do número já está pintado */ num?: number; /** escreve NOME em cima do número */ nome?: boolean; /** 0..3 */ man?: number; esq?: boolean };
const PERNAS = [{ x: 800, topo: 900, tras: false, longe: true }, { x: 352, topo: 880, tras: true, longe: true }, { x: 880, topo: 900, tras: false, longe: false }, { x: 268, topo: 860, tras: true, longe: false }];
const perna = (p: Pen, L0: (typeof PERNAS)[0], fase: number) => { const q0 = (fase + (L0.tras ? 0.25 : 0) + (L0.longe ? 0.5 : 0)) * 6.283, an = fase >= 0, dx = an ? 62 * Math.cos(q0) : 0, sobe = an ? 40 * Math.max(0, -Math.sin(q0)) : 0, L = { ...L0, x: L0.x + dx }, f: P2 = [L.x, 1204 - sobe], m: P2 = [(L0.x + L.x) / 2 + (L.tras ? -6 : 10) + (L.tras ? -0.4 : 0.5) * sobe, (L.topo + 1204) / 2 - sobe * 0.4], c = curva([L0.x, L.topo], m, f, 12), P = tubo(c, (k) => (L.tras ? 146 - 86 * Math.min(1, k * 1.7) : 124 - 58 * Math.min(1, k * 1.5)) + (k > 0.85 ? 10 : 0)); p.poly(P, L.longe ? "#c9bdbb" : VACA.pelo, 10); sombraBaixo(p, P, L.topo, 1250, 0.2);
  const w = 42, y = 1198 - sobe; p.poly([[L.x - w * 0.86, y], [L.x + w * 0.86, y], [L.x + w * 1.12, y + 52], [L.x - w * 0.98, y + 52]], VACA.casco, 9); p.stroke([[L.x + 6, y + 14], [L.x + 10, y + 40]], 5, "#7a6058"); };
const horario = (Q: P2[]) => { let a = 0; Q.forEach((q, i) => { const z = Q[(i + 1) % Q.length]; a += q[0] * z[1] - z[0] * q[1]; }); return a > 0 ? Q : [...Q].reverse(); };
/** recorta na soma das formas */
const juntos = (p: Pen, F: P2[][], fn: () => void) => { const g = p.g; g.save(); g.beginPath(); for (const Q of F.map(horario)) { Q.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); } g.clip(); fn(); g.restore(); };
/** onde fica o número no flanco (unidades da vaca) */
export const NUM = { x: 262, w: 540, y: 722, h: 176 };
const pintaNumero = (g: CanvasRenderingContext2D, k: number, nome: boolean, esq: boolean) => {
  g.save(); if (esq) { g.translate(2 * (NUM.x + NUM.w / 2), 0); g.scale(-1, 1); } g.beginPath(); g.rect(NUM.x - 30, 540, 30 + NUM.w * k + (k >= 1 ? 40 : 0), 480); g.clip(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const T = (s: string, y: number, w: number, h: number) => { g.save(); g.font = "900 100px NunitoBlack, DejaVu Sans, sans-serif"; const m = g.measureText(s).width; g.translate(NUM.x + NUM.w / 2, y); g.scale(w / m, h / 100); for (const [l, c] of [[20, "rgba(214,30,40,0.16)"], [11, "rgba(214,30,40,0.3)"]] as [number, string][]) { g.lineWidth = l; g.strokeStyle = c; g.strokeText(s, 0, 4); } g.fillStyle = "#d21f2b"; g.fillText(s, 0, 4); g.lineWidth = 2.5; g.strokeStyle = "#d21f2b"; g.strokeText(s, 0, 4); g.restore(); };
  if (nome) { T("NOME", NUM.y - 68, 250, 100); T(FONE, NUM.y + 50, NUM.w, 150); } else T(FONE, NUM.y, NUM.w, NUM.h);
  g.restore();
};
export const desVaca = (p: Pen, o: Vaca) => {
  MAN = MANCHAS[o.man ?? 0]; const b: BV = { ...CALMO, yaw: 38, capa: 0, ...o }, hx = CAB[0] + b.cab[0], hy = CAB[1] + b.cab[1], g = p.g, E = VACA;
  const s = Math.sin((b.rabo / 12) * Math.PI * 2), R = curva([186, 624], [120 - 16 * s, 714], [146 - 60 * s, 924], 14), rt = R[R.length - 1];
  p.poly(suave([[rt[0] - 16, rt[1] - 26], [rt[0] - 34 - 10 * s, rt[1] + 34], [rt[0] - 14 * s, rt[1] + 92], [rt[0] + 28, rt[1] + 36], [rt[0] + 14, rt[1] - 26]]), MAN, 8); p.stroke(R, 30); p.stroke(R, 13, E.pelo);
  for (const L of PERNAS) if (L.longe) perna(p, L, b.fase);
  const T = suave([[176, 700], [206, 600], [300, 566], [470, 584], [640, 572], [790, 536], [910, 590], [976, 716], [960, 860], [870, 944], [680, 976], [470, 976], [300, 936], [204, 850]]);
  const N = casco([...elipse(824, 726, 168, 168), ...elipse(hx - 44, hy + 46, 112, 112)]);
  // úbere
  { const U = elipse(430, 974, 104, 58); p.poly(U, "#f6b4b0", 9); for (const x of [376, 430, 484]) p.poly(suave([[x - 13, 1012], [x + 13, 1012], [x + 9, 1052], [x - 9, 1052]], true, 4), "#f09aa0", 7); }
  p.stroke([...T, T[0]], 20); p.stroke([...N, N[0]], 20); p.poly(T, E.pelo, 0); p.poly(N, E.pelo, 0);
  juntos(p, [T, N], () => { for (const M of [[[170, 560], [330, 540], [400, 590], [330, 628], [230, 640], [180, 720], [150, 700]], [[500, 540], [660, 540], [700, 580], [620, 604], [520, 600]], [[500, 900], [620, 870], [700, 930], [620, 1000], [480, 980]], [[hx - 190, hy + 90], [hx - 60, hy + 120], [hx - 30, hy + 230], [hx - 120, hy + 250], [hx - 200, hy + 200]]] as P2[][]) p.poly(suave(M), MAN, 0);
    const gr = g.createLinearGradient(0, 520, 0, 980); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(70,40,90,0)"); gr.addColorStop(1, "rgba(70,40,90,0.34)"); g.fillStyle = gr; g.fillRect(0, 0, 1800, 1400); });
  for (const L of PERNAS) if (!L.longe) { perna(p, L, b.fase); p.clip(T, () => p.poly(elipse(L.x - 4, L.topo - 44, L.tras ? 78 : 66, 84), E.pelo, 0)); p.stroke(curva([L.x + (L.tras ? 66 : -58), L.topo - 90], [L.x + (L.tras ? 78 : -70), L.topo - 20], [L.x + (L.tras ? 54 : -56), L.topo + 60]), 6, "#b8a8b0"); }
  if (o.num) pintaNumero(g, o.num, !!o.nome, !!o.esq);
  g.save(); g.translate(hx, hy); g.rotate(rad(b.roll)); g.scale(HS, HS); cabecaVaca(p, E, b); g.restore();
};
const q = (v: number, d: number) => Math.round(v / d) * d;
export const UV = 0.0019;
/** a vaca inteira; `pos` = chão debaixo da pata da frente */
export const vaca = (o0: Vaca, e: Partial<Sprite> & { pos: V3; larg?: number }): Sprite => {
  const o: Vaca = { ...o0 }, r = (k: "yaw" | "pitch" | "roll" | "oE" | "oD", d: number) => { if (o[k] !== undefined) o[k] = q(o[k]!, d); }; r("yaw", 1); r("pitch", 1); r("roll", 1); r("oE", 3); r("oD", 3);
  for (const k of ["lid", "sob", "pena", "sorri", "ab", "masca", "pupila"] as const) if (o[k] !== undefined) o[k] = q(o[k]!, 0.125); if (o.cab) o.cab = [q(o.cab[0], 2), q(o.cab[1], 2)]; if (o.olhar) o.olhar = [q(o.olhar[0], 0.125), q(o.olhar[1], 0.125)]; if (o.num !== undefined) o.num = q(o.num, 0.02); if (o.fase !== undefined && o.fase >= 0) o.fase = Math.round(o.fase * 16) / 16; if (o.rabo !== undefined) o.rabo = ((Math.round(o.rabo) % 12) + 12) % 12;
  return { id: "vaca", key: "vz" + JSON.stringify(o), w: 1560, h: 1290, pe: [o.esq ? 1560 - ANC : ANC, 1250], un: UV, rotY: 0, sombra: 0.85, ...e, draw: (p) => { const g = p.g; g.save(); if (o.esq) { g.translate(1560, 0); g.scale(-1, 1); } desVaca(p, o); g.restore(); } };
};
/** ponto do desenho da vaca no mundo (dz na frente do cartão) */
export const naVaca = (P: P2, pos: V3, dz = 0.02): V3 => [pos[0] + (P[0] - ANC) * UV, pos[1] + (1250 - P[1]) * UV, pos[2] + dz];
