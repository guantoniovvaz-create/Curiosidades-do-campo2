// O Zé e o Tonho, plano a plano: cada fala vira ação, com antecipação, exagero e assentamento (tempos da voz em trajetos.ts, T).
import { INK, Pen } from "../pisa/toon";
import { FPS, GENTE, Sprite, V3, cl, mix, ramp, ss } from "./contrato";
import { PLANOS, planoFim, planoIdx } from "./planos";
import { LARGOU, PENEIRA_CHAO, T, bone, garrafaChao } from "./trajetos";
import MOUTH from "./mouth.json";
import { BASE, CARA, P2, Pose, TONHO_R, ZE, ZE_CAMA, boneSolto, boneco, cabeca, curva, doze, elipse, gente, genteLado, pisca, rad, seq, soma, arredonda } from "./elenco_corpo";
import { PEN_R, bracoZe, colher, garrafaMao, lampiao, peneiraMao, rolhaMao, tranca, trancaEntre } from "./elenco_coisas";

const M = MOUTH as { f0: number; v: number[] }[];
/** boca aberta quando o narrador cita a fala do personagem */
export const fala = (linha: number, t: number, de: number) => { const f = Math.round(t * FPS) - M[linha].f0; return t >= de && f >= 0 && f < M[linha].v.length ? M[linha].v[f] : 0; };
/** câmera do plano no segundo t (mesma conta do MundoSaci.tsx), para prender coisas de fundos diferentes no mesmo ponto da tela */
export const cameraEm = (t: number): V3 => { const i = planoIdx(t), S = PLANOS[i], [a, b0] = S.cam, b = b0 ?? a, d = planoFim(i) - S.a, u = t - S.a, k = S.linear ? ss(u / d) : 1 - Math.pow(1 - cl(u / Math.max(0.5, d * 0.9)), 3); return [mix(a.pos[0], b.pos[0], k), mix(a.pos[1], b.pos[1], k), mix(a.pos[2], b.pos[2], k)]; };
/** leva o ponto P, visto da câmera, para a profundidade z */
export const naProf = (P: V3, z: number, C: V3): V3 => { const k = (z - C[2]) / (P[2] - C[2]); return [C[0] + (P[0] - C[0]) * k, C[1] + (P[1] - C[1]) * k, z]; };
const U = (v: number) => Math.round(v / GENTE); // metros -> unidades
/** onde fica, no mundo, um ponto do cartão (dx, dy relativos ao meio dos ombros) */
const ponto = (pos: V3, dx: number, dy: number, ombro = 447): V3 => [pos[0] + dx * GENTE, pos[1] + (975 - ombro - dy) * GENTE, pos[2]];
const tremer = (t: number, amp: number, hz = 11): number => amp * Math.sin(t * hz * 6.283);
const vivo = (t: number, s: number) => 1 + 0.009 * Math.sin(t * 2.5 + s);
const PEITO: Partial<Pose> = { mE: [-52, 96], mD: [52, 96], fE: true, fD: true };
const suor = (p: Pen, c: P2, n: number, f: number) => { for (let i = 0; i < n; i++) { const a = rad(-150 + i * (120 / Math.max(1, n - 1))), r = 136 + ((f + i * 2) % 4) * 14; p.ell(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.9, 7, 11, "#9fd4ff", 4, 0, 360, (a * 180) / Math.PI + 90); } };

// ------------------------------------------------------------------ s10: o Zé de lampião, desconfiado
const s10 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: CARA.desconfiado, vira: -0.9, mD: [142, 118], tr: 3, cb: -4, mE: [-104, 150] }, [
    [10.17, 10.38, { mD: [170, -52], tr: -4, cb: 5, q: [4, -6] }, "b"], [10.5, 10.62, { vira: 1, f: CARA.medo, tr: 5, cb: -5, q: [10, 6], mE: [-40, 74], fE: true }, "b"], [10.78, 10.88, { vira: 0.2, f: { ...CARA.susto, olhar: [0.6, -0.4] }, q: [6, 14] }, "o"]]);
  const bal = 9 * Math.sin((q - 10.15) * 13) * Math.exp(-(q - 10.15) * 1.6);
  return [gente("ze", ZE, P, { pos: [-0.9, 0, -1.8], larg: 760, sy: vivo(t, 0), tag: `l${Math.round(bal)}`, ex: { frente: (p, m) => lampiao(p, m.D, Math.round(bal)) } })];
};
// ------------------------------------------------------------------ s11: dormindo; a respiração enche e murcha a colcha
/** a câmera do s11 só enxerga o pé da cama (x > -1,75): o Zé dorme com a cabeça desse lado para o rosto aparecer */
const CAMA_ESP = true;
const s11 = (t: number): Sprite[] => {
  const r = 0.5 - 0.5 * Math.cos((t - 10.7) * 3.4), b = Math.round(r * 9) / 9, solta = Math.round(cl(-Math.sin((t - 10.7) * 3.4)) * 4) / 4;
  const P: Pose = { ...BASE, vira: 0.5, f: { ...CARA.dorme, b: "ronco", ba: Math.round(b * 5) / 5 }, luz: 0 };
  return [{ id: "ze", key: `dorme|${b}|${solta}`, w: 1120, h: 440, pe: [560, 424], un: GENTE, pos: [-1.98, 0.575, -1.12], sx: CAMA_ESP ? -1 : 1, draw: (p) => {
    p.poly([[28, 424], [20, 300], [54, 268], [250, 262], [292, 300], [296, 424]], "#f2ead8", 9); p.stroke([[60, 300], [150, 292], [240, 300]], 4, "#cfc3ab"); p.stroke([[44, 390], [60, 340]], 4, "#cfc3ab");
    const g = p.g; g.save(); g.translate(196, 222); g.rotate(rad(-68 + b * 3)); g.translate(-300, -300); cabeca(p, ZE_CAMA, P, 3); g.restore();
    const h = 118 + 26 * b, top = 424 - h - 52; // colcha de retalhos
    const C: P2[] = [[262, 424], [262, 300 - 10 * b], [300, top + 40], [400, top + 6], [520, top], [660, top + 34], [820, 424 - 116], [930, 424 - 128], [974, 424 - 186], [1018, 424 - 190], [1052, 424 - 128], [1066, 424]];
    const liso: P2[] = [C[0], C[1]]; for (let i = 1; i < C.length - 2; i++) for (let k = 1; k <= 6; k++) { const s = k / 6, [a, c, d, e] = [C[Math.max(1, i - 1)], C[i], C[i + 1], C[Math.min(C.length - 2, i + 2)]]; const f = (j: 0 | 1) => 0.5 * (2 * c[j] + (d[j] - a[j]) * s + (2 * a[j] - 5 * c[j] + 4 * d[j] - e[j]) * s * s + (3 * c[j] - a[j] - 3 * d[j] + e[j]) * s * s * s); liso.push([f(0), f(1)]); } liso.push(C[C.length - 1]);
    p.poly(liso, "#7d8fc0", 0);
    p.clip(liso, () => { const cor = ["#c9564a", "#e2b45a", "#5f86b8", "#7da36a", "#d88a5a", "#ece0c4"]; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = 256 + i * 92 + j * 6, y = 424 - (j + 1) * 74 - (i < 5 ? 22 * b * (j / 3) : 0); p.poly([[x, y], [x + 92, y + 4], [x + 98, y + 78], [x + 6, y + 76]], cor[(i * 2 + j * 3) % 6], 3); p.stroke([[x + 14, y + 14], [x + 80, y + 16]], 2, "rgba(255,255,255,0.45)"); } p.poly([[250, 400], [1100, 400], [1100, 440], [250, 440]], "rgba(36,23,38,0.28)", 0); });
    p.poly(liso, null, 10);
    p.poly([[256, 424], [252, 300 - 10 * b], [288, top + 46], [322, top + 26], [330, top + 80], [318, 424]], "#f4ecdc", 8);
    p.stroke(curva([330, top + 66], [420, top + 34], [506, top + 58]), 13, "#8f897c"); p.dot(508, top + 60, 14); // mão em cima da colcha
    if (solta > 0) { const rr = 10 + 16 * solta; p.poly(elipse(286, 214 - rr, rr, rr), "#cfe9ff", 4); p.dot(286 - rr * 0.35, 214 - rr * 1.35, rr * 0.22, "#ffffff"); } // bolha do ronco
  } }];
};
// ------------------------------------------------------------------ s13: mesa vazia: procura, "ué", espanto
const s13 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: { ...CARA.procura, olhar: [-0.8, 1.2] }, vira: -0.8, tr: -7, cb: -7, q: [-8, 18], mE: [-120, 150], mD: [60, 150], fD: true }, [
    [14.42, 14.52, { vira: 0.8, tr: 8, cb: 7, q: [10, 18], f: { ...CARA.procura, olhar: [0.8, 1.2] } }, "o"], [14.56, 14.68, { vira: 0, tr: 0, cb: 6, q: [0, -8], f: CARA.ue, mE: [-182, 52], mD: [182, 52], fD: false }, "b"],
    [14.79, 14.9, { q: [0, -26], cb: -3, f: { ...CARA.susto, ro: 1.2 }, mE: [-104, -108], mD: [104, -108], fE: true, fD: true }, "b"]]);
  return [gente("ze", ZE_CAMA, P, { pos: [1.15, 0, -0.55], larg: 700, sy: vivo(t, 1) })];
};
// ------------------------------------------------------------------ s16: a cara de fuligem
const s16 = (t: number): Sprite[] => {
  const q = doze(t), pc = (q > 17.08 && q < 17.18) || (q > 17.3 && q < 17.4) ? 1 : 0, f8 = Math.floor(q * 8) % 4;
  const P = seq(q, { fuligem: true, f: { ...CARA.pavor, b: "dash", ro: 1.25, olhar: [0, 0] }, tr: -7, q: [0, -10], vira: -0.1, mD: [172, 22], mE: [-126, 176], hat: [6, -10, 9] }, [
    [16.98, 17.12, { tr: 2, q: [0, 8], hat: [4, 2, 7] }, "b"], [17.42, 17.56, { cb: 8, f: { ...CARA.pavor, b: "torta", ba: 0.2, ro: 1.05, olhar: [0.9, 0.1] }, vira: 0.35, tr: 4 }, "o"]]);
  P.lid = pc;
  return [gente("ze", ZE, P, { pos: [1.75, 0, -1.35], larg: 700, sy: vivo(t, 2), tag: `f${f8}`, ex: { frente: (p, m) => { colher(p, m.D, 8);
    for (const [k, x] of [[0, -46], [1, 8], [2, 58]]) { const y0 = m.cab[1] - 176, f = (f8 + k * 1.3) % 4, s: P2[] = []; for (let i = 0; i <= 8; i++) s.push([m.cab[0] + x + Math.sin(i * 0.9 + f * 1.6 + k) * (5 + i * 1.6), y0 - 6 - i * 9 - f * 3]); p.stroke(s, 15 - k * 2, INK); p.stroke(s, 7 - k, "#8d868c"); } } } })];
};
// ------------------------------------------------------------------ s19: cabo de guerra com a trança
const s19 = (t: number): Sprite[] => {
  const q = doze(t), u = q - 20.85, c = (u % 0.46) / 0.46, puxa = c < 0.3 ? -0.25 * Math.sin((c / 0.3) * Math.PI) : Math.sin(((c - 0.3) / 0.7) * Math.PI), n = Math.floor(u / 0.46), forte = 1 + 0.25 * n, esc = c > 0.3 ? (c - 0.3) / 0.7 : 0;
  const pos: V3 = [-0.74, 0, 0.42], ze = seq(q, { f: CARA.forca, vira: -0.8, tr: 20, cb: -4, q: [14, 26], pe: [[-46, 0], [6, 0]], pg: [-6, 0], mE: [-118, 6], mD: [-100, 38], fE: true, fD: true }, [[21.3, 21.4, { f: CARA.forcaB }], [21.75, 21.85, { f: { ...CARA.forca, b: "laugh", o: ["squeeze", "shock"] }, cb: 3 }]]);
  const Z = soma(ze, { tr: 7 * puxa * forte, q: [16 * puxa, 6 * puxa], mE: [-16 * puxa, -5 * puxa], mD: [-16 * puxa, -5 * puxa] }); Z.pe = [[-46 - 44 * esc, 0], [6 + 6 * puxa, -14 * Math.max(0, puxa)]]; Z.pg = [-10 * esc, 0];
  const to = seq(q, { f: { ...CARA.forca, o: ["squeeze", "squeeze"] }, vira: -0.9, tr: 16, cb: -8, q: [212, 40], pe: [[176, 0], [226, 0]], mE: [-150, 92], mD: [-96, 122] }, [[21.55, 21.65, { f: { ...CARA.esbugalhado, b: "teeth", ro: 1 } }]]);
  const O = soma(to, { tr: 9 * puxa * forte, q: [22 * puxa, 8 * puxa], cb: -3 * puxa }); O.pe = [[176 + 30 * esc, 0], [230 + 8 * puxa, 0]];
  const A = arredonda(Z), B = arredonda(O), f4 = Math.floor(q * 6) % 4, S: Sprite = { id: "dupla", key: `cg|${JSON.stringify(A)}|${JSON.stringify(B)}|${f4}`, w: 1160, h: 1000, pe: [440, 975], un: GENTE, pos, sombra: 0.42, sy: 1 + 0.02 * puxa, draw: (p) => { p.g.save(); p.g.translate(140, 0); boneco(p, TONHO_R, B, 7, { so: "corpo" }); boneco(p, ZE, A, 3, { so: "corpo" }); boneco(p, TONHO_R, { ...B, fE: true, fD: true }, 7, { so: "bracos" }); boneco(p, ZE, A, 3, { so: "bracos", frente: (pp, m) => { if (f4 % 2) suor(pp, [m.cab[0] + 10, m.cab[1] + 20], 3, f4); } }); p.g.restore(); } };
  const C = cameraEm(t), mao = ponto(pos, 14 + 16 * puxa + A.mE[0], A.q[1] + A.mE[1]), raiz = naProf([-0.62, 1.83, -0.38], 0.5, C); mao[2] = 0.5; mao[1] -= 0.09; mao[0] -= 0.02;
  return [S, trancaEntre(raiz, mao, GENTE, 0, 24, f4 % 2 ? 1 : -1)];
};
// ------------------------------------------------------------------ s20–s21–s24: a gargalhada, o sabido e o sorriso que murcha
const lagrima = (p: Pen, c: P2, f: number) => { for (const s of [-1, 1]) for (const k of [0, 1]) { const r = ((f + k * 2) % 4) / 4; p.ell(c[0] + s * (92 + r * 62), c[1] - 6 - 58 * Math.sin(r * 3.1) + 40 * r, 7.5, 11, "#9fd4ff", 4, 0, 360, s * 35); } };
const s20 = (t: number): Sprite[] => {
  const q = doze(t), u = q - 22.25, ri = Math.abs(Math.sin(u * 10.4)), P = seq(q, { f: { ...CARA.riso, bk: 1 }, tr: 4, cb: 0, vira: -0.3, mE: [-104, 150], mD: [104, 150] }, [
    [22.29, 22.42, { tr: 9, q: [0, 20], f: { ...CARA.riso, o: ["squeeze", "squeeze"], bk: 0.8 }, ...PEITO, mE: [-44, 122], mD: [48, 132] }, "s"], [22.42, 22.56, { tr: -9, cb: -11, q: [22, -8], f: CARA.gargalha }, "b"], [22.86, 23.02, { tr: 11, cb: 8, q: [-16, 26], vira: -0.5, mE: [-36, 130], mD: [120, 150] }, "b"], [23.08, 23.24, { tr: -5, cb: -8, q: [10, 0], mD: [48, 132] }, "b"]]);
  if (q > 22.42) { P.q = [P.q[0], P.q[1] + 13 * ri]; P.tr += 3 * Math.sin(u * 20.8); P.f = { ...P.f, ba: 0.35 + 0.65 * ri }; if (q > 22.86 && q < 23.05) P.pe = [[0, 0], [10, -34 * Math.abs(Math.sin(u * 14))]]; }
  const f = Math.floor(q * 9) % 4;
  return [gente("tonho", TONHO_R, P, { pos: [1.35, 0, 0.45], larg: 720, sy: 1 + (q > 22.42 ? 0.018 * Math.sin(t * 34) : 0), tag: q > 22.55 ? `l${f}` : "", ex: q > 22.55 ? { frente: (p, m) => lagrima(p, m.cab, f) } : undefined })];
};
const s21 = (t: number): Sprite[] => {
  const q = doze(t), b = fala(6, q, 23.18), ab = 11 * Math.sin((q - 23.3) * 15), P = seq(q, { f: { ...CARA.riso, bk: 0.9 }, vira: -0.45, tr: -4, cb: -4, mE: [-108, 120], mD: [150, 20] }, [
    [23.32, 23.46, { f: CARA.sabido, mD: [172, -74], tr: 5, cb: 5, q: [-5, 0] }, "b"], [24.0, 24.14, { tr: -7, cb: -6, vira: -0.8, q: [8, -4], mD: [164, -30] }, "b"], [24.42, 24.54, { tr: 0, cb: 4, mD: [112, 96], mE: [-112, 100], f: { ...CARA.sabido, bk: 1.25 }, q: [0, -8] }, "b"]]);
  if (b > 0.3) P.f = { ...CARA.sabidoFala, ba: cl(0.4 + b * 0.6) }; else if (q < 24.42) P.f = CARA.sabido;
  if (q < 24.4) P.mD = [P.mD[0] + ab, P.mD[1] + Math.abs(ab) * 0.7];
  if (pisca(q, 7)) P.lid = 1;
  return [gente("tonho", TONHO_R, P, { pos: [1.13, 0, 0.45], larg: 720, sy: vivo(t, 3), rotZ: 0.012 * Math.sin(t * 9) })];
};
const s24 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: { ...CARA.riso, bk: 1.05 }, vira: -0.45, tr: -4, cb: -4, mE: [-112, 100], mD: [128, 20] }, [
    [26.36, 26.44, { f: { ...CARA.sabido, o: ["dot", "dot"], b: "smileWide", olhar: [-0.4, 0] }, cb: 0, tr: -1 }, "s"], [26.48, 26.56, { f: { ...CARA.torta, ba: 1, olhar: [-0.7, 0] }, cb: 5, mD: [122, 90] }, "s"],
    [26.62, 26.68, { f: { ...CARA.torta, o: ["shock", "shock"], ba: 0.4, ro: 0.85, olhar: [-0.8, 0.1] }, mD: [116, 160] }, "s"], [26.74, 26.83, { f: { ...CARA.pavor, ro: 1.35, olhar: [0, -0.1], sob: [-10, -5, -10, -5] }, vira: -0.1, q: [0, -16], tr: 0, cb: 0, mE: [-74, 60], mD: [74, 60], fE: true, fD: true }, "b"]]);
  if (q > 26.83) P.q = [tremer(q, 3), P.q[1]];
  return [gente("tonho", TONHO_R, P, { pos: [1.35, 0, 0.45], larg: 700, sy: vivo(t, 3) })];
};
// ------------------------------------------------------------------ s22–s23: o Zé sério, e a prova na mão
const CRUZA: Partial<Pose> = { mE: [66, 70], mD: [-66, 88], fE: true, fD: true };
const s22 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: CARA.serio, vira: 0.35, ...CRUZA, tr: 0, cb: -2 }, [[24.68, 24.82, { vira: 0.9, f: { ...CARA.serio, b: "dash", olhar: [0.5, 0] } }, "o"], [24.98, 25.14, { f: { ...CARA.sobrancelha, olhar: [0.6, 0] }, cb: 6, tr: 2 }, "b"]]);
  if (q > 24.7 && q < 24.78) P.lid = 1;
  return [gente("ze", ZE, P, { pos: [-1.45, 0, 0.35], sy: vivo(t, 1) })];
};
/** no s23 o cavalo dá um passo para a direita: o focinho fica entre o Zé e a ponta da trança */
export const CAV23 = 0.32;
const s23 = (t: number): Sprite[] => {
  const q = doze(t), b = fala(7, q, 25.45), P = seq(q, { f: CARA.sobrancelha, vira: 0.8, tr: -3, cb: 2, mD: [92, 110], fD: true, mE: [-112, 128] }, [[25.42, 25.58, { mD: [148, -26], tr: 4, cb: 4, q: [4, -4] }, "b"], [25.96, 26.08, { mD: [158, -48], mE: [38, 14], fE: true, cb: -4, tr: 1 }, "b"], [26.16, 26.26, { cb: 7, vira: 1 }, "b"]]);
  P.f = { ...CARA.sobrancelha, b: b > 0.3 ? "grin" : "dash", ba: cl(0.35 + b * 0.55), bk: b > 0.3 ? 0.75 : 1, olhar: [0.6, 0] };
  const pos: V3 = [-1.2, 0, 0.35], C = cameraEm(t), bal = Math.round(3 * Math.sin((q - 25.4) * 12)) * 4, raiz = naProf([-0.62 + CAV23, 1.8, -0.38], 0.4, C), m = ponto(pos, P.q[0] + P.mD[0], P.q[1] + P.mD[1]); m[2] = 0.4;
  return [gente("ze", ZE, P, { pos, larg: 760, sy: vivo(t, 1), tag: `b${bal}`, ex: { frente: (p, h) => { tranca(p, curva(h.D, [h.D[0] + 4 + bal * 0.4, h.D[1] + 52], [h.D[0] + bal, h.D[1] + 98]), 25); p.dot(h.D[0], h.D[1], 14); } } }),
    trancaEntre(raiz, m, GENTE, 46, 25, 0, false)];
};
// ------------------------------------------------------------------ s25–s26: a noite roda, os dois de costas um para o outro
const s25 = (t: number): Sprite[] => {
  const q = doze(t), k = ramp(t, 27.3, 28.05), jo = tremer(q, 3.5, 5), passo = q > 27.3 && q < 28.05 ? Math.abs(Math.sin((q - 27.3) * 12.6)) : 0;
  const z = seq(q, { f: { ...CARA.desconfiado, olhar: [-0.8, 0] }, vira: -0.9, tr: 5, cb: -3, q: [0, 12], mE: [-122, -186], fE: true, mD: [96, 160] }, [[27.62, 27.74, { vira: -0.1, f: { ...CARA.medo, olhar: [0, -0.6] }, cb: 5 }, "o"], [27.92, 28.02, { vira: -0.9, f: { ...CARA.susto, ro: 0.95, b: "aperta", olhar: [-0.8, -0.3] }, cb: -4, q: [0, 22] }, "b"]]);
  const o = seq(q, { f: { ...CARA.medo, olhar: [0.8, 0] }, vira: 0.9, tr: -5, cb: 4, q: [0, 14], mE: [-10, 40], mD: [40, 40], fE: true, fD: true }, [[27.5, 27.6, { vira: -0.3, f: { ...CARA.espia, olhar: [-0.8, -0.5] }, cb: -6 }, "o"], [27.84, 27.94, { vira: 0.9, f: { ...CARA.pavor, ro: 1, olhar: [0.8, -0.3] }, cb: 5, q: [0, 24] }, "b"]]);
  z.pe = [[jo, 0], [-jo, -16 * passo]]; o.pe = [[jo, -16 * (passo ? 1 - passo : 0)], [-jo, 0]];
  return [gente("ze", ZE, z, { pos: [mix(-1.02, -0.5, k), 0, 0.9], sy: vivo(t, 1) }), gente("tonho", TONHO_R, o, { pos: [mix(1.0, 0.5, k), 0, 0.7], sy: vivo(t, 4) })];
};
const s26 = (t: number): Sprite[] => {
  const q = doze(t), k = ramp(t, 28.2, 28.7), a = 0.22 + 0.2 * k + 0.02 * Math.sin(q * 60), tr = 0.006 * Math.sin(t * 70);
  return [genteLado("ze", ZE, { f: { ...CARA.susto, ro: 1 + 0.15 * k, olhar: [0.7, -0.3] }, agacha: a, inc: -8 - 10 * k, mP: [96, -40 - 50 * k], mL: [30, -110], vento: k, cb: -8 }, { pos: [-0.35 + 0.04 * k + tr, 0, 0.15] }),
    genteLado("tonho", TONHO_R, { f: { ...CARA.pavor, ro: 1.05 + 0.15 * k, olhar: [0.7, -0.3] }, agacha: a + 0.06, inc: -10 - 10 * k, mP: [70, -30], mL: [84, -44], vento: k, cb: -6, esp: true }, { pos: [0.8 - 0.1 * k - tr, 0, 0.15] })];
};
// ------------------------------------------------------------------ s29: o abraço de medo
const s29 = (t: number): Sprite[] => {
  const q = doze(t), g = tremer(q, 3.4, 9), z = seq(q, { f: { ...CARA.esbugalhado, olhar: [0.3, 0] }, vira: 0.3, q: [-70, 6], tr: 0, cb: 0, vento: 0.6, mE: [-150, -60], mD: [120, 20], hat: [0, -16, -6] }, [[31.07, 31.2, { q: [-4, 0], tr: 5, cb: -3, mE: [104, 96], mD: [150, 34], fE: true, fD: false, hat: [-8, -20, -12], vento: 1 }, "b"], [31.36, 31.46, { f: { ...CARA.esbugalhado, ro: 1.4, olhar: [0, 0] }, vira: 0 }, "b"]]);
  const o = seq(q, { f: { ...CARA.pavor, b: "queixo", ro: 1.2, olhar: [-0.3, 0] }, vira: -0.3, q: [230, 10], tr: 0, cb: 0, vento: 0.6, mE: [-120, 0], mD: [140, -60], hat: [0, -6, 4] }, [[31.07, 31.2, { q: [206, -34], tr: -7, cb: 5, mE: [-196, 20], mD: [-104, 96], fE: true, fD: true, pe: [[120, -56], [130, -110]], hat: [6, -12, 9], vento: 1 }, "b"], [31.4, 31.5, { f: { ...CARA.pavor, b: "queixo", ro: 1.4, ba: 0.9, olhar: [0, 0] }, vira: 0 }, "b"]]);
  z.pe = [[-10, 0], [16, 0]]; z.q = [z.q[0] + g, z.q[1]]; o.q = [o.q[0] - g, o.q[1]];
  const A = arredonda(z), B = arredonda(o);
  return [{ id: "dupla", key: `ab|${JSON.stringify(A)}|${JSON.stringify(B)}`, w: 1000, h: 1000, pe: [500, 975], un: GENTE, pos: [0, 0, 0.8], sombra: 0.4, rotZ: 0.02 * Math.sin(t * 31), draw: (p) => { p.g.save(); p.g.translate(104, 0); boneco(p, ZE, A, 3, { so: "corpo" }); boneco(p, TONHO_R, B, 7, { so: "corpo" }); boneco(p, ZE, A, 3, { so: "bracos" }); boneco(p, TONHO_R, B, 7, { so: "bracos" }); p.g.restore(); } }];
};
// ------------------------------------------------------------------ s30–s31: o boné sobe e o Tonho vai atrás
const cartaoBone = (t: number, adianta = 0): Sprite[] => { const b = bone(t + adianta); return b ? [{ id: "bone", key: "bone", w: 300, h: 180, pe: [150, 96], un: GENTE * (b.k ?? 1), pos: b.pos, rotZ: b.rotZ, draw: boneSolto }] : []; };
const s30 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: { ...CARA.pavor, ro: 1, olhar: [0, -0.6] }, mE: [-116, -182], mD: [116, -182], fE: true, fD: true, q: [0, 18], tr: 2, vento: 0.7, hat: [0, -4, 0] }, [
    [31.9, 32.06, { hat: [0, -36, 5], q: [0, -4], mE: [-112, -214], mD: [112, -214], f: { ...CARA.forca, o: ["squeeze", "shock"] }, pg: [20, 20] }, "s"], [32.08, 32.36, { hat: [4, -86, -6], q: [0, -28], mE: [-104, -268], mD: [104, -268], f: { ...CARA.esbugalhado, olhar: [0, -0.9] }, pg: [55, 55] }, "o"]]);
  const solto = t >= T.subiu;
  if (!solto) { P.hat = [P.hat[0] + tremer(q, 5), P.hat[1], P.hat[2] + tremer(q, 4, 7)]; const y = 0.16 * ramp(t, 32.05, 32.38) + 0.012 * Math.sin(t * 60); return [gente("tonho", TONHO_R, P, { pos: [1.15, y, 0.7], larg: 700, rotZ: 0.035 * Math.sin(t * 38), sy: 1 + 0.06 * ramp(t, 32.0, 32.38), sombra: 0 })]; }
  const S = seq(q, { careca: true, vento: 0.8, f: { ...CARA.esbugalhado, olhar: [0, -0.9] }, mE: [-96, -262], mD: [96, -262], fE: true, fD: true, q: [0, -10], pg: [30, 30] }, [
    [32.41, 32.52, { q: [0, 66], pg: [0, 0], cb: -4, mE: [-170, -70], mD: [170, -70], f: { ...CARA.susto, olhar: [0, -0.9] }, fE: false, fD: false }, "i"], [32.52, 32.66, { q: [0, 0], cb: -9, cd: [0, -4], mE: [-96, -196], mD: [96, -196], fE: true, fD: true }, "b"], [32.78, 32.9, { cb: 9, vira: 0.5, f: { ...CARA.queixo, olhar: [0.3, -0.9] }, tr: -4 }, "s"], [32.94, 33.06, { mD: [150, -170], mE: [-110, 90], fE: false, tr: 8, q: [8, 20], f: { ...CARA.corre, olhar: [0.6, -0.8] } }, "b"]]);
  return [gente("tonho", TONHO_R, S, { pos: [1.15, 0.16 * (1 - ss((t - T.subiu) / 0.1)), 0.7], larg: 700, sy: t < 32.62 ? 1 - 0.09 * Math.sin(Math.PI * cl((t - 32.47) / 0.15)) : 1 }), ...cartaoBone(t)];
};
const corrida = (t: number, x: number, z: number, esp: boolean): Sprite => {
  const q = doze(t), pulo = ((t - 33.1) % 0.62) / 0.62, y = 0.2 * Math.max(0, Math.sin(Math.PI * cl((pulo - 0.25) / 0.6))), al = Math.round(6 * Math.max(0, Math.sin(Math.PI * cl((((q - 33.1) % 0.62) / 0.62 - 0.2) / 0.6)))) / 6;
  return genteLado("tonho", TONHO_R, { careca: true, corre: 1, fase: Math.round(((q * 2.75) % 1) * 9) / 9, inc: 13 - 9 * al, mP: [172 + 14 * al, -74 - 104 * al], mL: [128 + 24 * al, -116 - 96 * al], f: { ...CARA.corre, olhar: [0.6, -1], ba: 0.5 + 0.5 * al }, cb: -13, vento: 1, passada: 1, esp }, { pos: [x, y, z], larg: 900 });
};
const s31 = (t: number): Sprite[] => { const k = cl((t - 33.1) / 1.45); return [corrida(t, mix(1.15, 4.35, 0.12 * k + 0.88 * Math.pow(k, 1.12)), 0.6, false), ...cartaoBone(t)]; };
/** no fundo do s32–s33 o boné passa meio segundo antes do caminho de trajetos.ts, senão ele só entraria no quadro no corte */
const ADIANTA = 0.58;
const fundo = (t: number): Sprite[] => { const b = bone(t + ADIANTA); if (!b) return []; return [corrida(t, b.pos[0] + 0.5, -2.3, true), ...cartaoBone(t, ADIANTA)]; };
// ------------------------------------------------------------------ s32–s35: o Zé não correu
const s32 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: CARA.calmo, vira: 0.5, mD: [122, -192], fD: true, mE: [-106, 104], vento: -0.6 }, [[34.78, 34.92, { vira: 0.85, f: { ...CARA.calmo, olhar: [0.5, 0] }, cb: 3 }, "s"], [35.06, 35.2, { f: { ...CARA.sobrancelha, b: "smirk", olhar: [-0.3, 0] }, vira: 0.2, cb: -3 }, "o"], [35.32, 35.46, { f: { ...CARA.serio, b: "smirk" }, vira: -0.6, tr: -3 }, "s"]]);
  if (pisca(q, 1)) P.lid = 1;
  return [...fundo(t), gente("ze", ZE, P, { pos: [-1.2, 0, 0.9], sy: vivo(t, 1), rotZ: 0.01 * Math.sin(t * 5) })];
};
const RP = U(PEN_R), PERTO = 0.95;
const maosNaBorda = (p: Pen, m: { E: P2; D: P2 }) => { p.dot(m.E[0], m.E[1], 14); p.dot(m.D[0], m.D[1], 14); };
const s33 = (t: number): Sprite[] => {
  const q = doze(t), peg = t >= T.peneira, pos: V3 = [-1.24, 0, 0.95], alvo: P2 = [U(-2.05 + 0.13 - pos[0]), 975 - 447 - U(1.2)];
  const P = seq(q, { f: { ...CARA.serio, olhar: [-0.5, 0] }, vira: -0.7, mE: [-104, 150], mD: [122, -192], fD: true, tr: -2 }, [
    [35.58, 35.7, { tr: 6, q: [12, 4], mE: [-80, 110], mD: [104, 150], fD: false }, "s"], [35.7, 35.98, { tr: -9, q: [-14, 8], mE: [alvo[0] + 14, alvo[1] - 8], pe: [[-14, 0], [0, 0]], pg: [0, 0], f: { ...CARA.calmo, olhar: [-0.7, 0] } }, "o"],
    [36.08, 36.36, { tr: 5, q: [8, 10], mE: [-142, 78], mD: [142, 88], vira: 0.1, f: { ...CARA.calmo, olhar: [0, 0.8] }, cb: 3 }, "s"], [36.38, 36.46, { vira: 0.9, f: { ...CARA.sobrancelha, b: "smirk", olhar: [0.6, 0] }, cb: -3, tr: 0 }, "b"]]);
  const k = Math.round(ramp(q, 36.08, 36.34) * 6) / 6; if (peg) P.fE = P.fD = false; // braços por trás da peneira: por cima dela eles nasciam do meio da trama
  const pen = (p: Pen, m: { E: P2; D: P2 }) => peneiraMao(p, [mix(m.E[0] - 0.1 / GENTE, (m.E[0] + m.D[0]) / 2, k), mix(m.E[1] + 14, (m.E[1] + m.D[1]) / 2 + 4, k)], RP * (1 - 0.18 * k), 1, 8 * k);
  return [...fundo(t), gente("ze", ZE, P, { pos, larg: 1040, sy: vivo(t, 1), tag: peg ? `p${k}` : "", ex: peg ? { meio: pen, frente: k === 1 ? maosNaBorda : undefined } : undefined }),
    // no mourão já é o mesmo desenho que vai para a mão (a peneira de verdade fica escondida no s33): cartão igual ao do Zé, 5% mais perto da câmera
    // na mesma linha de visão, para ficar na frente do pau e da mão com a mesma luz e sem pular na troca
    ...(peg ? [] : [{ id: "pen", key: "pen", w: 1040, h: 1000, pe: [520, 975], un: GENTE * PERTO, pos: [mix(-0.925, pos[0], PERTO), mix(1.15, 0, PERTO), mix(3.25, pos[2], PERTO)], sy: vivo(t, 1), draw: (p: Pen) => peneiraMao(p, [520 + alvo[0] - 0.1 / GENTE, 975 - U(1.2) + 14], RP) } as Sprite])];
};
const s34 = (t: number): Sprite[] => {
  const q = doze(t), P = seq(q, { f: { ...CARA.serio, olhar: [0.6, 0] }, vira: 0.8, tr: 0, mD: [148, 70], mE: [-148, 78], fD: true, fE: true }, [
    [36.48, 36.68, { f: CARA.mira, tr: -9, q: [-10, 20], cb: 5, mE: [-142, -52], mD: [142, -14], fE: false, pe: [[-26, 0], [22, 0]] }, "b"], [36.95, 37.1, { tr: -13, q: [-18, 34], cb: 8, mE: [-156, -78] }, "s"]]);
  if (q < 36.55) P.fE = P.fD = false;
  const w = q > 36.7 ? 4 * Math.sin((q - 36.7) * 17) : 0; P.mE = [P.mE[0], P.mE[1] + w]; P.mD = [P.mD[0] + w * 0.6, P.mD[1]];
  const pen = (p: Pen, m: { E: P2 }) => peneiraMao(p, [m.E[0] - 16, m.E[1] - 96], RP * 0.94, 0.86, -16);
  return [gente("ze", ZE, P, { pos: [-0.93, 0, 0.9], larg: 1100, tag: "p", rotZ: 0.006 * Math.sin(t * 13), ex: q < 36.55 ? { meio: (p, m) => peneiraMao(p, [(m.E[0] + m.D[0]) / 2, (m.E[1] + m.D[1]) / 2 + 4], RP * 0.86, 1, 8), frente: maosNaBorda } : { tras: pen, meio: (p, m) => { p.dot(m.E[0], m.E[1], 14); } } })];
};
const s35 = (t: number): Sprite[] => {
  const q = Math.floor(t * 15 + 1e-6) / 15, P = seq(q, { f: { ...CARA.mira, b: "teeth" }, vira: 0.8, tr: -20, q: [-26, 36], cb: 9, mE: [-156, -78], mD: [142, -14], pe: [[-26, 0], [22, 0]] }, [
    [37.33, 37.45, { tr: 22, q: [34, 14], cb: -4, mE: [205, -2], fE: true, mD: [40, 120], pe: [[-40, -10], [58, 0]], pg: [40, 0], f: { ...CARA.forca, b: "O", ba: 0.8 } }, "i"], [37.45, 37.6, { tr: 34, q: [58, 40], mE: [190, 130], mD: [-120, 40], pe: [[-60, -78], [58, 0]], pg: [60, 0], f: { ...CARA.susto, ro: 0.9, olhar: [0.8, 0] } }, "o"],
    [37.8, 37.92, { tr: 12, q: [40, 24], pe: [[-10, -10], [58, 0]], pg: [10, 0], mE: [150, 60], mD: [-100, 110], f: { ...CARA.espia, ro: 1.05, olhar: [0.8, 0.5] } }, "b"], [37.98, 38.14, { tr: 7, q: [30, 14], pe: [[-6, 0], [54, 0]], pg: [0, 0], mE: [-60, 70], mD: [96, 70], fD: true }, "s"]]);
  const pula = 0.05 * Math.max(0, Math.sin(Math.PI * cl((t - T.emcima) / 0.16)));
  return [gente("ze", ZE, P, { pos: [-0.92, pula, 0.9], larg: 1100, tag: t < LARGOU ? "p" : "", ex: t < LARGOU ? { tras: (p, m) => peneiraMao(p, [m.E[0] - 16, m.E[1] - 96], RP * 0.94, 0.86, -16) } : undefined })];
};
// ------------------------------------------------------------------ s36: silêncio, os dois espiam a peneira
const s36 = (t: number): Sprite[] => {
  const q = doze(t), k = ramp(t, 38.2, 38.7), and = q < 38.7, f = Math.round((((q - 38.2) * 1.9) % 1) * 8) / 8, par = q > 38.72 && q < 39.0;
  const xz = mix(-0.84, -0.36, k), xt = mix(1.52, 1.07, k);
  if (and) return [genteLado("ze", ZE, { f: { ...CARA.espia, olhar: [0.8, 0.8] }, fase: f || 0.99, ponta: 1, agacha: 0.12, inc: 13, mP: [70, 60], mL: [34, 70], passada: 1.15, cb: 6 }, { pos: [xz, 0, 0.85] }), genteLado("tonho", TONHO_R, { careca: true, f: { ...CARA.espia, olhar: [0.8, 0.8] }, fase: (f + 0.5) % 1 || 0.99, ponta: 1, agacha: 0.12, inc: 13, mP: [70, 60], mL: [34, 70], passada: 1.15, cb: 6, esp: true }, { pos: [xt, 0, 0.8] })];
  const ini: Partial<Pose> = { f: { ...CARA.espia, olhar: [0.7, 0.8] }, vira: 0.9, tr: 14, cb: 6, mE: [-40, 110], mD: [92, 100], fD: true, fE: true };
  const z = seq(q, ini, [[39.0, 39.32, { q: [12, 150], tr: 25, cb: 10, mE: [-34, 128], mD: [66, 142] }, "s"], [39.46, 39.56, { f: { ...CARA.espia, olhar: [1, -0.1] }, cb: -8 }, "o"], [39.72, 39.84, { f: { ...CARA.espia, ro: 1.05, olhar: [0.7, 0.8] }, cb: 13, tr: 30 }, "b"]]);
  const o = seq(q, { ...ini, careca: true, vira: -0.9, tr: -14, cb: -6, f: { ...CARA.espia, olhar: [-0.7, 0.8] }, mE: [-92, 100], mD: [40, 110] }, [[39.06, 39.38, { q: [-12, 140], tr: -23, cb: -10, mE: [-66, 142], mD: [34, 128] }, "s"], [39.5, 39.6, { f: { ...CARA.medo, olhar: [-0.9, -0.1] }, cb: 8 }, "o"], [39.74, 39.86, { f: { ...CARA.espia, ro: 1.1, olhar: [-0.7, 0.8] }, cb: -13, tr: -28 }, "b"]]);
  const r = par ? 0 : 0.004 * Math.sin(t * 2.6);
  return [gente("ze", ZE, z, { pos: [xz, 0, 0.85], larg: 760, sy: 1 + r }), gente("tonho", TONHO_R, o, { pos: [xt, 0, 0.8], larg: 760, sy: 1 - r })];
};
// ------------------------------------------------------------------ s37–s38: a garrafa e a rolha
export const GARRAFA_C = 0.15; // meia garrafa deitada (m), do meio até o fundo
const s37 = (t: number): Sprite[] => {
  const G = garrafaChao(t); if (!G) return [];
  const ap = Math.round(4 * cl(Math.sin((t - 40.08) * 7))) / 4;
  // a mão de cima sobe e inclina presa na peneira (terreiro.ts: 7,8 cm e -0,26): subindo menos que ela, os dedos afundavam na palha
  const e = ramp(t, 40.35, 41.0), g = 0.26 * e, dx = 0.21 - PENEIRA_CHAO[0], dy = 0.085, mx = PENEIRA_CHAO[0] + dx * Math.cos(g) + dy * Math.sin(g), my = PENEIRA_CHAO[1] + 0.078 * e - dx * Math.sin(g) + dy * Math.cos(g);
  return [{ id: "braco", key: `${ap}`, w: 540, h: 290, pe: [488, 268], un: 0.00118, pos: [G[0] - GARRAFA_C, 0.0, G[2] + 0.09], rotZ: 0.05 + 0.02 * Math.sin(t * 9), draw: (p) => { p.g.save(); p.g.translate(0, 22); bracoZe(p, ap); p.g.restore(); } },
  { id: "braco2", key: `t${ap}`, w: 540, h: 290, pe: [488, 150], un: 0.00105, pos: [mx, my + 0.05 * (1 - ramp(t, 39.95, 40.1)) + 0.004 * Math.sin(t * 40), 0.98], rotZ: -2.05 - g + 0.03 * Math.sin(t * 11), sy: -1, draw: (p) => { p.g.save(); p.g.translate(0, 0); bracoZe(p, ap, undefined, "#3d6fb0"); p.g.restore(); } }];
};
const s38 = (t: number): Sprite[] => {
  const q = doze(t), naMao = q < 42.3 ? 1 : 0, fase = Math.floor(q * 10) % 8;
  const P = seq(q, { f: { ...CARA.serio, olhar: [0.2, 1.1] }, vira: 0.2, tr: 3, cb: 3, mE: [-26, 136], fE: true, mD: [74, -34], fD: true, q: [0, 0] }, [
    [41.7, 41.9, { q: [0, -12], mD: [24, -54], cb: -3, f: { ...CARA.mira, o: ["dot", "dot"], olhar: [0.1, 0.8] } }, "s"], [42.08, 42.24, { q: [0, 24], mD: [5, -14], mE: [-30, 140], cb: 5, f: { ...CARA.forca, olhar: [0, 0] } }, "i"], [42.32, 42.44, { q: [0, 0], cb: 0, mD: [98, 24], f: { ...CARA.orgulho } }, "b"],
    [42.48, 42.68, { mE: [-172, -14], mD: [104, 130], fD: false, vira: -0.75, tr: -6, cb: -7, q: [-4, -6], f: { ...CARA.curioso, olhar: [-0.7, -0.5] } }, "b"], [42.76, 42.86, { f: { ...CARA.susto, ro: 1.1, b: "o", olhar: [-0.8, -0.3] }, cb: -3 }, "b"]]);
  const alto = Math.round(ramp(q, 42.48, 42.64) * 6) / 6;
  return [gente("ze", ZE, P, { pos: [mix(-0.5, -0.33, ramp(t, 42.46, 42.7)), 0, 0.9], larg: 860, sy: vivo(t, 1), tag: `g${naMao}|${fase}|${alto}`, ex: { frente: (p, m) => { const c: P2 = [m.E[0] + 12 * alto * -1 + 22 * (1 - alto), m.E[1] - 34]; if (naMao) rolhaMao(p, m.D, 6); garrafaMao(p, c, 1, 6 - 14 * alto, 1 - naMao, fase); for (let i = 0; i < 3; i++) p.stroke([[m.E[0] - 2, m.E[1] - 14 + i * 15], [m.E[0] + 26, m.E[1] - 16 + i * 15]], 11, INK); p.dot(m.E[0], m.E[1], 14); if (alto < 0.5) p.dot(m.D[0], m.D[1], 14); } } })];
};
// ------------------------------------------------------------------ s39–s43: as caras gigantes atrás do vidro
const RUN = 0.0052;
const rosto = (id: "ze" | "tonho", P0: Pose, x: number, y: number, sx: number, sy: number): Sprite => {
  const P = arredonda(P0); return { id, key: `R|${JSON.stringify(P)}`, w: 700, h: 640, pe: [350, 560], un: RUN, pos: [x, y, -1.5], sx, sy, draw: (p) => { p.g.save(); p.g.translate(50, -10); boneco(p, id === "ze" ? ZE : TONHO_R, P, id === "ze" ? 3 : 7); p.g.restore(); } };
};
const rostos = (plano: string, t: number): Sprite[] => {
  // a mão de dentro de cada um fica embaixo da mesa: atrás do vidro só pode aparecer o menino
  const q = doze(t), brasa = ramp(q, T.acendeu, T.acendeu + 0.18) * (0.85 + 0.15 * Math.round(2 * Math.sin(q * 9)) / 2), esp = plano === "s39" ? 1 : 0;
  const z = seq(q, { f: { ...CARA.espia, olhar: [0.8, 0.5] }, vira: 0.75, cb: 7, tr: -2, mE: [-118, 30], mD: [62, 196] }, [
    [43.3, 43.45, { f: { ...CARA.espia, o: ["lid", "lid"], sob: [4, 0, 4, 0], olhar: [0.8, 0] }, cb: 11, q: [16, 0] }, "s"], [T.acendeu, T.acendeu + 0.12, { f: { ...CARA.susto, ro: 1.15, olhar: [0.8, 0.6] }, q: [-18, -14], cb: 2 }, "b"], [44.45, 44.7, { f: { ...CARA.curioso, o: ["shock", "shock"], olhar: [0.8, 0.5], ro: 1 }, q: [22, 0], cb: 10 }, "s"],
    [45.92, 46.04, { f: { ...CARA.susto, ro: 1.2, olhar: [0.8, 0.2] }, cb: 2 }, "b"], [47.0, 47.1, { f: { ...CARA.queixo, olhar: [0.8, 0.9] }, cb: 8 }, "b"], [48.05, 48.06, { f: { ...CARA.queixo, olhar: [0.75, 0.3], ba: 0.7 }, q: [0, 0], cb: 5 }, "x"], [48.45, 48.6, { f: { ...CARA.queixo, ro: 1.3, olhar: [0.75, 0.2] }, mE: [-84, -112], fE: true, cb: -2 }, "b"],
    [49.3, 49.45, { f: { ...CARA.alivio, b: "grin" }, cb: 7 }, "s"], [50.1, 50.2, { f: { ...CARA.curioso, olhar: [0.8, 0.2] } }, "s"], [T.poc, T.poc + 0.12, { f: { ...CARA.susto, ro: 1.3, olhar: [0.6, -0.4] }, q: [-10, 6], cb: 4 }, "b"], [51.1, 51.35, { f: { ...CARA.queixo, ro: 1.15, olhar: [0.5, -1] }, cb: -5, q: [0, -16] }, "o"], [51.6, 51.75, { f: { ...CARA.riso }, cb: 3 }, "s"]]);
  const o = seq(q, { careca: true, f: { ...CARA.medo, olhar: [-0.8, 0.5] }, vira: -0.75, cb: -7, tr: 2, mE: [-62, 196], mD: [110, 60], fD: true }, [
    [43.5, 43.62, { f: { ...CARA.espia, olhar: [-0.8, 0.3] }, cb: -11, q: [-12, 0] }, "s"], [T.acendeu + 0.04, T.acendeu + 0.16, { f: { ...CARA.esbugalhado, olhar: [-0.8, 0.5] }, q: [20, -18], cb: -2, mD: [100, -30] }, "b"], [44.75, 44.95, { f: { ...CARA.pavor, b: "o", ro: 1.1, olhar: [-0.8, 0.5] }, q: [-14, 0], cb: -10 }, "s"],
    [45.95, 46.07, { f: { ...CARA.queixo, ro: 1.2, olhar: [-0.8, 0.2] }, cb: -3 }, "b"], [48.05, 48.06, { f: { ...CARA.queixo, olhar: [-0.75, 0.3], ba: 0.6 }, q: [0, 0], cb: -5, mD: [90, 70] }, "x"], [48.6, 48.75, { f: { ...CARA.queixo, ro: 1.35, ba: 1, olhar: [-0.75, 0.2] }, mD: [88, -70], cb: 3 }, "b"],
    [49.6, 49.72, { f: { ...CARA.queixo, ro: 1.2, ba: 0.5, olhar: [-0.8, 0.1] }, cb: -8 }, "s"], [T.poc + 0.03, T.poc + 0.15, { f: { ...CARA.esbugalhado, olhar: [-0.6, -0.4] }, q: [14, 8], cb: -4 }, "b"], [51.14, 51.4, { f: { ...CARA.queixo, ro: 1.3, ba: 1, olhar: [-0.5, -1] }, cb: 6, q: [0, -16], mD: [112, 40] }, "o"]]);
  z.luz = Math.round(brasa * 6) / 6; o.luz = -z.luz; if (pisca(q, 1) && !esp) z.lid = 1; if (pisca(q, 5)) o.lid = 1;
  const resp = 0.012 * Math.sin(t * 2.6), vent = t > T.poc ? 0.3 * Math.exp(-(t - T.poc) * 3) : 0; o.vento = Math.round(vent * 12) / 4;
  const x = plano === "s43" ? mix(0.74, 0.62, ramp(t, 51.05, 51.45)) : plano === "s42" ? 0.8 : plano === "s39" ? 0.71 : 0.85; // os dois se chegam no fim, olhando para cima
  return [rosto("ze", z, -x, -0.34 + resp, 1, 1), rosto("tonho", o, x + (plano === "s39" ? -0.05 : 0.02), -0.36 - resp, 1, 1)];
};

export const roca = (plano: string, t: number): Sprite[] => {
  switch (plano) {
    case "s10": return s10(t); case "s11": return s11(t); case "s13": return s13(t); case "s16": return s16(t); case "s19": return s19(t); case "s20": return s20(t); case "s21": return s21(t); case "s22": return s22(t); case "s23": return s23(t); case "s24": return s24(t);
    case "s25": return s25(t); case "s26": return s26(t); case "s29": return s29(t); case "s30": return s30(t); case "s31": return s31(t); case "s32": return s32(t); case "s33": return s33(t); case "s34": return s34(t); case "s35": return s35(t); case "s36": return s36(t); case "s37": return s37(t); case "s38": return s38(t);
    case "s39": case "s40": case "s41": case "s42": case "s43": return rostos(plano, t);
  }
  return [];
};
