// ATUAÇÃO, parte 2 (s15–s22): as três escaladas do Tonho (um balde, dez baldes, caminhão-pipa) e a virada do doutor com a folha amarela.
import type { Pen } from "../pisa/toon";
import { BONE, balde, bone, folha, gota, naAgua, respingo } from "./elenco_coisas";
import { CRUZA, F, K, P2, Pose, R_GUS, R_TONHO, R_ZE, deFrente, mao, maoEm, pose, rad, risada, seq, soma, suorFrente, viraBalde } from "./elenco_gente";
import { plateiaBarril } from "./elenco_a";
import { falando } from "../mundoCurupira/elenco_corpo";
import { curva } from "../mundoSaci/elenco_corpo";
import { BICO, FOLHA, T, VAZA } from "./trajetos";
import { Lista, Sprite, UN, V3, camera, cl, doCartao, doze, eo, fala, maoNo, mix, naLinha, noCartao, olha, onda, pulso, ramp, ss } from "./elenco_util";
const boneF = () => bone("bone", BONE);

// ---------------- s15: a água escapa; lá atrás, com o balde vazio na mão, o sorriso do Tonho vai murchando
const s15 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: K.plateia, vira: -0.2, careca: true, mE: [-116, 190], mD: [140, 176], fD: true }, [[18.5, 18.62, { f: olha(K.ue, -0.6, 0.7), cb: -4, vira: -0.5 }, "b"], [18.9, 19.1, { tr: -9, q: [-18, 26], cb: -6 }], [19.4, 19.52, { f: olha(K.irrita, -0.6, 0.8), cb: 3, q: [-14, 14] }, "b"]]);
  return [deFrente("tonho", R_TONHO, P, { hD: "segura", hE: d > 19.1 ? "aberta" : "punho" }, { pos: [-0.12, 0, -1.0], larg: 1000, sy: 1, g: { naD: (p, m) => balde(p, [m.D[0] + 6, m.D[1] + 176], 4, { mao: m.D, boca: 9 }) } }, t), boneF()];
};
// ---------------- s16: três baldes em um segundo, suando
const s16 = (t: number): Sprite[] => {
  const PER = 0.35, w = (t - 19.9) / PER, n = Math.floor(w), f = w - n, sobeK = ss(f / 0.3), vi = ss((f - 0.2) / 0.22), sai = ss((f - 0.78) / 0.22), ang = mix(6, 114, vi) - 50 * sai, d = t;
  const N: Pose = soma(pose({ f: n % 3 === 0 ? K.afoba : n % 3 === 1 ? K.esforco : K.bufa, vira: -0.35, careca: true, q: [12 - 26 * vi + 14 * sai, 26 - 34 * vi + 30 * sai], tr: 6 - 16 * vi + 9 * sai, cb: 6 * vi, pe: [[-14, 0], [14, f < 0.3 ? -26 * Math.sin(f * 10.4) : 0]] }), {});
  const olho = 0.9 - 0.7 * f, Z = seq(doze(t), { f: olha(K.pasmo, olho, -0.4 + 0.7 * f), vira: 0.6, mE: [-112, 186], mD: [112, 186] }, [[20.5, 20.64, { f: olha(K.aiai, 0.8, 0.5), cb: 5 }, "b"]]), G = pose({ f: olha(d > 20.5 ? K.sabe : K.calmo, 0.7, 0), vira: 0.4, cb: 3 * onda(t, 1.4), ...CRUZA });
  return [...plateiaBarril(t, Z, G, [-0.66, 0, -0.6], [-0.2, 0, -1.25]).slice(1), // só o Zé olhando: o balde tapava o rosto do doutor
    ...viraBalde({ id: "tonho", R: R_TONHO, P: N, pos: [0.62, 0, -0.42], plano: "s16", lado: -1, bico: [0.08, 1.3, -0.05], ang, sobe: [-24 * (1 - sobeK) - 70 * sai, -120 * (1 - sobeK) - 60 * sai], agua: f > 0.72 ? 0 : 1, jato: { ini: (f - 0.36) * 4, fim: ss((f - 0.66) / 0.34) * 0.95, y1: 0.5, z: -0.05, larg: 96 }, tag: `s${Math.round(((t * 1.6) % 1) * 8)}`, c: { g: { rosto: suorFrente((t * 1.6) % 1) } } }, t),
    boneF(), ...respingo("rsp", [0.0, 1.12, 0.12], UN * 0.8, cl(((f + 0.52) % 1) * 0.98 + 0.01), { n: 11, sem: 7 + (n % 3), forca: 0.9 })];
};
// ---------------- s17: sacode a bota na lama; em 21,6 abaixa a cara e encara a tábua curta, irritado
const s17 = (t: number): Sprite[] => {
  const d = doze(t), sac = t > 21.14 && t < 21.5 ? onda(t, 6) : 0;
  const P = seq(d, { f: olha(K.ue, -0.3, 0.9), vira: -0.2, careca: true, mE: [-120, 150], mD: [120, 150], fE: true, fD: true, q: [0, 4] }, [[21.04, 21.16, { pe: [[-40, -74], [4, 0]], pg: [18, 0], q: [14, -4], tr: 6, mE: [-176, 60], mD: [176, 70], f: olha(K.bufa, 0, 0) }, "b"], [21.46, 21.56, { pe: [[-22, 0], [22, 0]], pg: [0, 0], q: [0, 10], tr: 0 }], [21.56, 21.76, { q: [4, 176], tr: -3, cb: -3, cd: [0, 20], pe: [[-46, 0], [40, 0]], mE: [-94, 176], mD: [104, 172], vira: -0.7, f: olha(K.bravo, -0.9, 0.7) }, "b"], [21.95, 22.05, { f: olha(K.irrita, -0.9, 0.7), cb: -7, cd: [-6, 26] }, "b"], [22.26, 22.36, { cb: 3 }]]);
  if (sac) P.pe = [[P.pe[0][0] + 10 * sac, P.pe[0][1]], P.pe[1]];
  return [deFrente("tonho", R_TONHO, P, { hE: "punho", hD: "punho" }, { pos: [0.61, 0, -0.71], larg: 1000, sy: 1, tag: `s${Math.round(((t * 0.9) % 1) * 8)}`, g: { rosto: suorFrente((t * 0.9) % 1) } }, t), bone("bone", [BONE[0] - 0.09, BONE[1], BONE[2]])]; // boné um palmo para a esquerda: a aba passava na boca dele;
};
// ---------------- s18: manda o caminhão-pipa vir, triunfante; o Zé tapa um olho
const s18 = (t: number): Sprite[] => {
  const d = doze(t), g = onda(t, 2.3), P = seq(d, { f: olha(K.triunfo, 0.7, 0), vira: 0.6, careca: true, mE: [-120, 150], fE: true, fD: true }, [[22.92, 23.04, { vira: -0.2, f: K.plateia, cb: -5 }, "b"], [23.36, 23.48, { f: K.triunfo, cb: 4, vira: 0.1, mE: [-190, 70] }, "b"]]);
  P.mD = [204 - 30 * g, -92 + 30 * Math.abs(g)]; P.q = [0, -7 * Math.abs(onda(t, 1.15))]; P.tr = 3 * g;
  const Z = seq(d, { f: olha(K.pasmo, 0.9, -0.2), vira: 0.7, mE: [-112, 190], mD: [104, 180], fE: true, fD: true }, [[22.95, 23.1, { f: olha(K.espia, 0.9, 0), mE: [-26, -128], q: [0, 16], cb: -6, vira: 0.4 }, "b"]]);
  return [deFrente("tonho", R_TONHO, P, { hD: "aberta", gD: 40 * g, hE: d > 23.4 ? "aponta" : "punho" }, { pos: [0.98, 0, -1.3], larg: 1000, topo: 140 }, t), deFrente("ze", R_ZE, Z, { hE: d > 23.02 ? "palma" : "punho", gE: 6 }, { pos: [-0.68, 0, -0.75], larg: 900 }, t), boneF()];
};
// ---------------- s19: segura o bico da mangueira com as duas mãos, sacudido
/** a mangueira do caminhão sobe do chão por trás dele (ponta do cenário em 0,92 0,5 -1,12), dá a volta no quadril e chega às mãos */
const LADO: P2 = [440, 690], cobra = (p: Pen, q: P2[]) => { p.stroke(q, 58); p.stroke(q, 40, "#3f8a3a"); p.stroke(q.map(([x, y]) => [x - 9, y - 6] as P2), 9, "#a9dc8c"); };
const mangueira = (p: Pen, B: P2, E: P2, D: P2) => {
  cobra(p, [...curva(E, [mix(E[0], D[0], 0.5) + 6, mix(E[1], D[1], 0.5)], D, 8), ...curva(D, [D[0] + 40, D[1] + 190], LADO, 12).slice(1)]);
  const cano: P2[] = [[E[0], E[1] + 10], [mix(E[0], B[0], 0.45), mix(E[1], B[1], 0.5)], B]; p.stroke(cano, 44); p.stroke(cano, 26, "#c9a03a"); p.stroke(cano.map(([x, y]) => [x - 6, y] as P2), 6, "#fbe7a6"); p.dot(B[0], B[1], 24); p.dot(B[0], B[1], 13, "#8a6a1c");
};
const s19 = (t: number): Sprite[] => {
  const forte = ramp(t, 23.86, 24.05), tr = forte * onda(t, 9), tr2 = forte * onda(t, 6.7, 0.3), pos: V3 = [0.9 + 0.012 * tr, 0, -0.9], cam = camera("s19", t), d = doze(t), B = noCartao(cam, BICO, pos, UN);
  const P = seq(d, { f: K.convence2, vira: -0.4, careca: true, tr: 4, q: [0, 6] }, [[23.84, 23.96, { f: K.sacode, tr: 7, q: [12, 22], cb: -4, pe: [[-34, 0], [40, 0]] }, "b"], [24.35, 24.5, { f: K.sacode2, cb: 5 }], [24.72, 24.84, { f: K.sacode, tr: 6, cb: -3 }]]);
  P.q = [P.q[0] + 7 * tr2, P.q[1] + 6 * tr]; P.tr += 2.4 * tr; P.cb += 5 * tr2; P.cd = [6 * tr, 5 * tr2]; P.vento = 0.5 * forte + 0.3 * tr;
  const E: P2 = [B[0] + 26 + 5 * tr2, B[1] - 232 + 8 * tr], D: P2 = [B[0] + 74 + 7 * tr, B[1] - 330 + 6 * tr2]; const mE: P2 = [B[0] + 12 + 3 * tr2, B[1] - 74 + 6 * tr], mD: P2 = [B[0] + 22 + 5 * tr, B[1] - 150 + 5 * tr2]; P.mE = maoEm(R_TONHO, P.q, mE); P.mD = maoEm(R_TONHO, P.q, mD); // as duas mãos no cano, acima do boné
  const c = (q: P2): P2 => [300 + q[0], 975 - q[1]], k = Math.round(t * 30);
  return [deFrente("tonho", R_TONHO, P, { hE: "segura", hD: "segura" }, { pos, larg: 1500, topo: 220, sy: 1, tag: `mg${k}`, g: { tras: (p) => cobra(p, curva(LADO, [430, 800], [300, 740], 10)), meio: (p) => mangueira(p, c(B), c(E), c(D)), frente: (p, m) => { mao(p, m.E, m.aE - 0.6, "segura", R_TONHO.o.skin!, -1); mao(p, m.D, m.aD, "segura", R_TONHO.o.skin!, 1); } } }, t), boneF(),
    ...(t > 24.0 ? respingo("rsp", [0.02, 1.14, 0.1], UN, ((t * 2.6) % 1) * 0.7 + 0.29, { n: 12, sem: 20 + Math.floor(t * 2.6), forca: 1.1, abre: 80 }) : [])];
};
// ---------------- s20: água na canela, queixo caído (25,6); o Zé pula de um pé para o outro
const s20 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: K.sacode2, vira: -0.3, careca: true, mE: [-150, 130], mD: [150, 130], fE: true, fD: true, tr: 4, q: [0, 6] }, [[25.3, 25.42, { f: olha(K.ue, -0.6, 0.8), vira: -0.5, cb: -4, mE: [-122, 196], mD: [122, 196], tr: 0 }, "b"], [25.54, 25.66, { f: olha(K.queixo, -0.4, 0.5), q: [0, -12], cd: [0, -8], vira: -0.2 }, "b"], [25.72, 25.9, { q: [0, 12], cd: [0, 8], mE: [-104, 226], mD: [104, 226], f: olha(K.queixo, 0, 0) }], [26.12, 26.24, { cb: 5 }]]);
  const h = onda(t, 1.9), Z = seq(d, { f: K.pasmo, vira: 0.3, mE: [-120, 96], mD: [120, 96], fE: true, fD: true }, [[25.6, 25.75, { f: olha(K.aiai, 0.6, 0.6) }]]); Z.pe = [[-6, h > 0 ? -86 * h : 0], [6, h < 0 ? 86 * h : 0]]; Z.pg = [h > 0 ? 24 : 0, h < 0 ? 24 : 0]; Z.q = [10 * h, -10 * Math.abs(h)]; Z.tr = 5 * h;
  const ag = (sem: number) => (p: Pen) => naAgua(p, 300, 906, 176, ((Math.round(t * 12) % 8) + sem) / 8), tg = `${Math.round(t * 12) % 8}`;
  return [deFrente("tonho", R_TONHO, P, { hE: "aberta", hD: "aberta" }, { pos: [-0.11, 0, -2.38], larg: 1000, sy: 1, sombra: 0, tag: tg, g: { frente: ag(0) } }, t), deFrente("ze", R_ZE, Z, { hE: "punho", hD: "punho" }, { pos: [0.34, 0, -2.67], larg: 1000, sy: 1, sombra: 0, tag: tg, g: { frente: ag(3) } }, t), bone("bone", [BONE[0] - 0.08, BONE[1] + 0.01, BONE[2]], { rotZ: -0.3 * ss((t - 25.2) / 0.25) + 0.05 * onda(t, 3.1) })];
};
// ---------------- s21: o doutor arranca a folha amarela do galho (27,1) e traz para perto
const LF = 128; // a mesma folha que pendia do galho (0,26 m)
const s21 = (t: number): Sprite[] => {
  const d = t, pos: V3 = [-0.2, 0, -0.78], cam = camera("s21", t), tem = t >= 27.1, k = ss((t - 27.16) / 0.34), pux = pulso(t, 27.1, 0.05, 7);
  const P = seq(doze(t), { f: olha(K.calmo, -0.6, -0.4), vira: -0.5, tr: 0, mE: [-116, 180], mD: [112, 190], fE: true }, [[26.55, 26.8, { cb: -5, tr: -4, q: [-8, 0] }], [27.02, 27.1, { tr: 3, cb: 2 }], [27.12, 27.24, { tr: 5, q: [8, -4], cb: 4 }, "b"], [27.4, 27.56, { vira: -0.35, f: olha(K.serio, -0.8, 0.5), cb: -5, tr: -5, q: [-20, 0] }], [27.74, 27.88, { f: olha(K.sabe, 0, 0), vira: 0.1, cb: 4 }, "b"]]);
  const al = maoNo(R_GUS, cam, [FOLHA[0] - 0.112, FOLHA[1] + 0.03, FOLHA[2]], pos, P.q), ch = ss((d - 26.56) / 0.3), rep: P2 = [-116, 180], perto: P2 = [-188, -34]; P.mE = tem ? [mix(al[0] - 6, perto[0], k), mix(al[1] + 26 * pux, perto[1], k)] : [mix(rep[0], al[0], ch), mix(rep[1], al[1], ch)];
  const ang = Math.round((mix(-30, 8, k) + 16 * onda(t, 5) * Math.exp(-(t - 27.1) * 5) + 3 * onda(t, 0.9)) / 3) * 3;
  return [deFrente("gus", R_GUS, P, { hE: ch > 0.7 ? "segura" : "aberta" }, { pos, larg: 1000, topo: 200, sy: 1, tag: tem ? `f${ang}` : "", g: tem ? { naE: (p, m) => folha(p, [m.E[0] + 4, m.E[1] + 22], ang, LF) } : {} }, t), boneF(), ...respFolhas(t)];
};
/** folhinhas soltas do galho no puxão */
const respFolhas = (t: number): Sprite[] => [0, 1].flatMap((i): Sprite[] => { const w = t - 27.1 - i * 0.06; if (w <= 0 || w > 0.95) return []; const un = UN * 0.42; return [{ id: `fl${i}`, key: `fs${i}`, w: 300, h: 300, pe: [150, 150], un, pos: [FOLHA[0] + 0.1 * (i ? 1 : -1) + 0.05 * onda(t, 1.3, i / 2), FOLHA[1] + 0.08 - 0.75 * w * w - 0.25 * w, FOLHA[2] + 0.06], rotZ: 1.2 * onda(t, 1.1, i / 3) + i, sombra: 0, draw: (p) => folha(p, [150, 250], 0, 200) }]; });
// ---------------- s22: "Tá aqui a sua tábua curta, Zé": a folha pendurada tampa o vão, com a ponta em cima da tábua curta
const s22 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s22", t), pG: V3 = [-0.5, 0, -0.3], v = fala(7, t, 28.8, 30.3), k = eo((t - 28.2) / 0.34), bat = pulso(t, T.tabua5, 0.05, 12) + pulso(t, T.tabua5 + 0.24, 0.05, 12);
  const P = seq(d, { f: olha(K.sabe, 0.4, 0.4), vira: 0.4, tr: 0, mD: [130, 40], mE: [-116, 184], q: [0, 0] }, [[28.2, 28.42, { tr: 13, q: [40, 10], cb: -8, vira: 0.65, f: olha(K.sabe, 0.8, 0.5) }, "b"], [28.8, 28.92, { cb: -11, vira: 0.8 }], [29.54, 29.66, { cb: -6 }], [30.12, 30.24, { cb: -13 }, "b"]]);
  if (v > 0) P.f = falando({ ...K.explica, olhar: [0.9, 0] }, v); else if (t > 30.3) P.f = olha(K.orgulho, 0.8, 0);
  // a mão segura o cabinho; a folha pende e a ponta encosta na tábua curta
  const LG = 200, alto = VAZA[1] - 0.105 + LG * UN * 1.0, alvo: V3 = [VAZA[0] + 0.0, alto + 0.05 * bat, VAZA[2] + 0.05], A = maoNo(R_GUS, cam, alvo, pG, P.q), Q: P2 = [mix(130, A[0], k), mix(40, A[1], k) - 40 * Math.sin(Math.PI * k)]; P.mD = Q;
  const ang = Math.round((mix(20, 180, k) + 2.5 * onda(t, 1.1)) / 2) * 2, perto = naLinha(cam, pG, UN, 1.2), c = { larg: 1300, topo: 120, sy: 1 };
  const Z = seq(d, { f: olha(K.coca, -0.9, 0.4), vira: -0.6, mE: [-110, 176], mD: [104, -124], fD: true, tr: 2, hat: [2, -6, 5] }, [[28.9, 29.1, { f: olha(K.entende0, -0.9, 0.7), cb: -6, mD: [116, 120] }], [29.28, 29.4, { cb: -10, q: [-10, 8] }], [29.56, 29.68, { f: olha(K.entende, -0.7, 0.6), q: [0, -16], cb: 3, hat: [2, -20, 8], mE: [-150, 70], mD: [150, 60] }, "b"], [29.84, 30.0, { q: [0, 2], hat: [0, 0, 0] }], [30.14, 30.28, { f: { ...K.entende, b: "o", olhar: [0, 0] }, vira: -0.1, cb: -3 }, "b"]]);
  return [deFrente("ze", R_ZE, Z, { hE: d > 29.56 ? "aberta" : "punho", hD: d > 28.95 && d < 29.56 ? "punho" : "aberta", gD: -30 }, { pos: [0.1, 0, -1.15], larg: 900, topo: 140 }, t),
    deFrente("gus", R_GUS, P, { so: "corpo" }, { pos: pG, ...c }, t), deFrente("gus_b", R_GUS, P, { so: "bracos", hD: "segura", hE: "punho" }, { ...c, pos: perto.pos, un: perto.un, sombra: 0, tag: `f${ang}`, g: { naD: (p, m) => folha(p, [m.D[0], m.D[1] - 2], ang, LG) } }, t), boneF()];
};
void F; void doCartao; void rad; void risada; void gota;
export const B: Lista = { s15, s16, s17, s18, s19, s20, s21, s22 };
