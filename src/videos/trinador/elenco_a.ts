// ATUAÇÃO, parte 1 (s01–s14): o balde no barril quebrado, o adubo jogado, o barril que chega, a aposta do boné e o primeiro balde.
import { BONE, balde, bone, estalo, folha, gota, pa, pegas, punhado, respingo } from "./elenco_coisas";
import { C, CRUZA, F, K, P2, Pose, Rosto, R_GUS, R_TONHO, R_ZE, deFrente, deLado, maoEm, mao as maoP, pose, rad, risada, seq, soma, suorFrente, viraBalde } from "./elenco_gente";
import type { Pen } from "../pisa/toon";
import { maoGrande } from "../mundoCurupira/elenco_maos";
import { falando } from "../mundoCurupira/elenco_corpo";
import { BARRIL, PE, R_BARRIGA, T, VAZA, nivel, rola } from "./trajetos";
import { Lista, Sprite, UN, V3, camera, cl, doCartao, doze, eo, fala, maoNo, mix, mola, naLinha, noCartao, olha, onda, passada, pulso, ramp, ss } from "./elenco_util";

// ---------------- s01: o Zé já está virando o balde; o doutor calmo; o Tonho gargalhando
const s01 = (t: number): Sprite[] => {
  const d = doze(t), ang = mix(96, 116, eo(t / 0.35)) + 3 * onda(t, 1.6) - 26 * ramp(t, 1.28, 1.48);
  const Z = seq(d, { f: olha(K.doido, 0, 0.1), vira: 0.25, tr: 7, cb: -6, q: [22, 0] }, [[0.42, 0.56, { f: { ...K.doido, olhar: [0.9, 0.9] }, vira: 0.6, cb: 3 }, "b"], [0.98, 1.14, { f: olha(K.aiai, 0, 0), vira: 0.1, cb: -7, q: [16, -6] }, "b"]]);
  const G = seq(d, { f: olha(K.calmo, -0.4, 0.3), vira: -0.2, ...CRUZA }, [[0.5, 0.62, { cb: 5 }], [0.62, 0.8, { cb: 0, f: olha(K.sabe, 0, 0) }, "b"]]);
  const N = soma(pose({ f: t < 0.75 ? K.gargalha : K.gargalha2, vira: -0.35, tr: 5 - 9 * ramp(d, 0.7, 0.9), mE: [-186, 60 + 8 * onda(d, 2.3)], mD: [16, 168], fD: true, fE: true, pe: [[-8, 0], [10, 0]] }), risada(t, 1));
  return [deFrente("gus", R_GUS, G, {}, { pos: [0.27, 0, -1.05] }, t),
    ...viraBalde({ id: "ze", R: R_ZE, P: Z, pos: [-0.8, 0, -0.05], plano: "s01", lado: 1, bico: [-0.2, 1.27, 0], ang, jato: { ini: 0.55 + t * 5, fim: ramp(t, 1.15, 1.6) * 0.8, y1: nivel(t) + 0.02, z: 0 } }, t),
    deFrente("tonho", R_TONHO, N, { hE: "aponta", hD: "palma", gE: -10, gD: 60 }, { pos: [0.87, 0, -0.5], larg: 900 }, t),
    ...respingo("rsp", [-0.12, 1.12, 0.12], UN * 0.7, ((t * 1.7) % 1) * 0.98 + 0.01, { n: 7, sem: 2 + Math.floor(t * 1.7), forca: 0.7, r: 12 })];
};
// ---------------- s03: o doutor aponta o barril (2,7), sério
const s03 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.calmo, 0, 0), vira: 0, mE: [-112, 176], mD: [96, 160], cb: 2 }, [[2.42, 2.52, { cb: -4, f: olha(K.serio, 0, 0) }], [2.56, 2.66, { mD: [70, 40], tr: -4, q: [-8, 4] }], [2.66, 2.8, { mD: [214, -22], tr: 5, q: [8, 0], vira: 0.7, cb: 3, f: olha(K.serio, 0.9, 0.7) }, "b"], [2.94, 3.04, { f: { ...K.serio, sob: [3, 0, -8, -7], olhar: [0, 0] }, cb: -3, vira: 0.25 }, "b"]]);
  return [deFrente("gus", R_GUS, P, { hE: "punho", hD: t > 2.62 ? "aponta" : "punho", gD: 62 }, { pos: [-0.6, 0, -0.9], larg: 900, sy: 1 }, t)];
};
// ---------------- s04: o balde vira por cima; quando esguicha (3,73) o Tonho pula para trás
const s04 = (t: number): Sprite[] => {
  const d = doze(t), ang = mix(30, 112, ss((t - 3.08) / 0.3)) + 3 * onda(t, 1.7), Z = seq(d, { f: olha(K.forcaP, 0.5, 0.4), vira: 0.5, tr: 6, q: [14, 6] }, [[3.36, 3.5, { f: olha(K.doido, 0.8, 0.9), cb: 4, q: [22, -4] }, "b"]]);
  const pula = cl((t - 3.76) / 0.34), N = seq(d, { f: K.gargalha, vira: -0.4, mE: [-60, 190], mD: [30, 168], fD: true }, [[3.74, 3.84, { f: K.sacode, mE: [-160, 40], mD: [170, 30], q: [0, -14], pe: [[-14, -70], [10, 0]], pg: [-20, 0], tr: 8 }, "b"], [4.04, 4.2, { pe: [[-10, 0], [10, 0]], pg: [0, 0], q: [0, 14], f: olha(K.ue, -0.6, 0.9) }]]);
  return [...viraBalde({ id: "ze", R: R_ZE, P: Z, pos: [-0.84, 0, -0.32], plano: "s04", lado: 1, bico: [0.0, 1.4, -0.05], ang, sobe: [-40 * (1 - ss((t - 3.08) / 0.3)), 30 * (1 - ss((t - 3.08) / 0.3))], jato: { ini: (t - 3.3) * 6, fim: 0, y1: 0.5, z: -0.05 } }, t),
    deFrente("tonho", R_TONHO, soma(N, t < 3.74 ? risada(t, 1) : {}), { hE: t > 3.74 ? "aberta" : "punho", hD: t > 3.74 ? "aberta" : "palma" }, { pos: [mix(0.2, 0.34, ss(pula)), 0.1 * 4 * pula * (1 - pula), -0.85], larg: 900 }, t)];
};
// ---------------- s05: duas pás de adubo no pé da laranjeira
const s05 = (t: number): Sprite[] => {
  const d = t, pos: V3 = [0.02, 0, -0.95], cic = (a: number) => { const w = d - a; return w < 0 ? null : w < 0.2 ? { h: ss(w / 0.2), s: 0 } : w < 0.36 ? { h: 1, s: Math.pow((w - 0.2) / 0.16, 1.5) } : null; };
  // mão da frente (x para a frente, y acima da sola) e ângulo da pá: carrega embaixo, lança para cima, volta
  const chave: [number, P2, number, number][] = [[4.3, [96, 330], 22, 1], [4.5, [58, 356], 14, 1], [4.66, [196, 392], -20, 1], [4.7, [206, 404], -26, 0], [4.86, [160, 390], -12, 0], [5.06, [104, 306], 34, 0], [5.18, [100, 312], 26, 1], [5.34, [54, 360], 14, 1], [5.5, [196, 392], -20, 1], [5.54, [206, 404], -26, 0], [5.74, [120, 380], 6, 0], [6.0, [112, 372], 10, 0]]; void cic;
  let i = 0; while (i + 2 < chave.length && d >= chave[i + 1][0]) i++; const A = chave[i], B = chave[i + 1], k = ss((d - A[0]) / (B[0] - A[0])), m: P2 = [mix(A[1][0], B[1][0], k), mix(A[1][1], B[1][1], k)], ang = Math.round(mix(A[2], B[2], k) / 2) * 2, carga = d < 4.68 || (d >= 5.12 && d < 5.52) ? 1 : 0;
  const lanca = pulso(d, 4.62, 0.08, 8) + pulso(d, 5.46, 0.08, 8), P = seq(doze(t), { f: K.forcaP, tr: 14, cb: 6, q: [-10, 26], pe: [[-52, 0], [62, 0]] }, [[4.56, 4.68, { tr: 22, q: [26, 6], f: K.solta }], [4.8, 5.06, { tr: 20, q: [6, 40], f: K.forcaP }], [5.4, 5.52, { tr: 24, q: [28, 4], f: K.solta }], [5.62, 5.8, { tr: 6, q: [0, 12], cb: -4, f: olha(K.caiu, 0.6, -0.2) }, "b"]]);
  P.mD = maoEm(R_ZE, P.q, m); P.mE = maoEm(R_ZE, P.q, [m[0] - 128 * Math.cos(rad(ang)), m[1] + 128 * Math.sin(rad(ang))]); void lanca;
  const lam = (tt: number): V3 => doCartao(camera("s05", tt), pos, [-(206 + 200 * Math.cos(rad(-26))), 404 + 130], 0.05), pe: V3 = [PE[0] + 0.25, 0.12, PE[2] + 0.25];
  return [deLado("ze", R_ZE, P, { hE: "segura", hD: "segura" }, { pos, esp: true, larg: 1300, topo: 120, sy: 1, tag: `pa${ang}|${carga}|${Math.round(m[0])}`, g: { naE: (p, h) => pa(p, h.D, ang, carga), rosto: (p, u) => { for (const [a, b] of [[-26, -22], [-14, 8]]) gota(p, 300 + a * u, 300 + b * u, 4.2 * u, 0, 4); } } }, t),
    ...punhado("pun1", lam(4.68), pe, (d - 4.68) / 0.3, 1), ...punhado("pun2", lam(5.52), [pe[0] - 0.12, pe[1] + 0.05, pe[2]], (d - 5.52) / 0.3, 2)];
};
// ---------------- s06: no meio das três carroças, exausto
const s06 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.aiai, -0.8, 0), vira: -0.6, mE: [-150, 150], mD: [150, 150], q: [0, 8], fE: true, fD: true }, [[5.98, 6.16, { mE: [-222, 40], mD: [222, 40], q: [0, -6], cb: -4 }, "b"], [6.35, 6.5, { vira: 0, f: olha(K.doido, 0, 0) }, "b"], [6.62, 6.78, { vira: 0.7, f: olha(K.doido, 0.9, 0) }, "b"], [6.98, 7.14, { mE: [-126, 206], mD: [126, 206], q: [0, 26], cb: 9, vira: 0, f: K.caiu }, "s"], [7.3, 7.44, { cb: -5, q: [0, 18], f: olha(K.aiai, 0, -0.3) }]]);
  return [deFrente("ze", R_ZE, P, { hE: d < 7.02 ? "aberta" : "punho", hD: d < 7.02 ? "aberta" : "punho" }, { pos: [0.6, 0, 1.25], larg: 1000, g: { rosto: suorFrente((t * 0.9) % 1) }, tag: `s${Math.round(((t * 0.9) % 1) * 8)}` }, t)];
};
// ---------------- s07: atrás da folha, o olhão do Zé; o dedo encosta na folha (8,67)
const s07 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(F("shock", [-6, -4], "dash", { ro: 1.05 }), -0.5, -0.4), vira: -0.4, q: [-4, -40], cb: 5, mE: [-60, 210], hat: [0, -30, 0] }, [[7.8, 8.0, { q: [0, -18], cb: -3 }, "b"], [8.5, 8.68, { cb: 6, f: olha(K.aiai, -0.3, -0.2) }], [8.95, 9.1, { q: [-16, -12], f: olha(K.caiu, -0.3, 0), cb: 9 }]]);
  const at = naLinha([-0.35, 1.7, 0.15], [-1.20, 0, -3.1], UN, 2.06); // de pé no chão lá atrás, trazido na linha da câmera para nenhum galho tapar
  return [deFrente("ze", R_ZE, P, {}, { pos: at.pos, un: at.un, larg: 900, sombra: 0 }, t)];
};
// ---------------- s08: o doutor chega empurrando o barril; em 10,8 põe de pé; o Zé coça a cabeça
const s08 = (t: number): Sprite[] => {
  const d = doze(t), r = rola(t), x = r.x - R_BARRIGA - 0.44 + 0.17 * ramp(t, 10.45, 10.8), k = ramp(t, 10.62, 10.82), cam = camera("s08", t), pos: V3 = [x, 0, 0.12], { P: W } = passada(x + 3, UN, 92, 44);
  const anda = t < 10.62, base = pose({ ...(anda ? W : { pe: [[-36, 0], [34, 0]] as [P2, P2] }), f: t < 9.95 ? K.empurra : K.explica, tr: mix(20, 4, k), cb: mix(-6, 0, k) }), g = r.x - R_BARRIGA, q0 = base.q;
  base.q = [q0[0], (q0[1] ?? 0) + mix(18, 0, k)];
  const alto = cl((t - 10.62) / 0.2), bate = pulso(t, 10.93, 0.05, 9), M1: V3 = [mix(g + 0.07, -0.3, alto), mix(0.72, 1.16, alto) + 0.1 * Math.sin(Math.PI * cl((t - 10.82) / 0.13)), 0.1], M2: V3 = [mix(g + 0.02, -0.4, alto), mix(0.56, 0.94, alto), 0.1];
  base.mD = maoNo(R_GUS, cam, M1, pos, base.q); base.mE = maoNo(R_GUS, cam, M2, pos, base.q); if (t > 10.85) { base.f = olha(K.orgulho, 0.6, 0); base.cb = 4 * bate; }
  const Z = seq(d, { f: olha(K.coca, -1, 0.3), vira: -0.7, mE: [-116, 190], mD: [96, -118], cD: 1, fD: true, tr: -2 }, [[9.95, 10.1, { cb: 5, vira: -0.5 }, "b"], [10.8, 10.9, { q: [0, -14], f: olha(K.ue, -0.7, 0.6), cb: -4, vira: -0.6 }, "b"]]); Z.mD = [Z.mD[0] + 7 * onda(d, 3.4), Z.mD[1] + 5 * onda(d, 3.4, 0.25)]; Z.hat = [2, -6, 5 + 3 * onda(d, 3.4)];
  return [deFrente("ze", R_ZE, Z, { hD: "aberta", gD: -30 }, { pos: [0.44, 0, -0.66], larg: 900, topo: 120 }, t), deLado("gus", R_GUS, base, { hD: "palma", hE: "palma" }, { pos, larg: 1000, sy: 1 }, t), ...estalo("poe", [-0.34, 0.06, 0.4], (t - 10.8) / 0.22, UN * 0.7)];
};
// ---------------- s09: o dedo do doutor bate duas vezes na ponta quebrada (11,53 e 11,82)
export const dedo = (id: string, W: V3, un: number, ang: number, o: { esp?: boolean; cot?: number; sy?: number; rotY?: number; larg?: number; alt?: number } = {}): Sprite => { const w = o.larg ?? 1500, h = o.alt ?? 1300; return { id, key: `dd${ang}|${o.esp ? 1 : 0}|${o.cot ?? 24}`, w, h, pe: [w / 2, h / 2], un, pos: W, sombra: 0, sy: o.sy, rotY: o.rotY, draw: (p) => { const a = rad(ang), s = o.esp ? -1 : 1, tx = -168, ty = -66, X = (tx * Math.cos(a) - ty * Math.sin(a) * 1), Y = tx * Math.sin(a) + ty * Math.cos(a); void s; maoGrande(p, [w / 2 - X, h / 2 - Y], 1, ang, false, { tipo: "aponta", pele: R_GUS.o.skin!, braco: 900, cot: o.cot ?? 20 }); } }; };
const s09 = (t: number): Sprite[] => {
  const ent = eo((t - 11.12) / 0.26), bt = (a: number) => pulso(t, a - 0.05, 0.05, 11), af = 0.085 * (1 - bt(T.tabua1) - bt(T.curta1)) + 0.62 * (1 - ent) + 0.5 * Math.pow(cl((t - 12.2) / 0.3), 2), cam = camera("s09", t), un = 0.00052;
  const W: V3 = [VAZA[0] - 0.02 + af * 0.86, VAZA[1] + 0.03 + af * 0.42, VAZA[2] + 0.12];
  return [dedo("dedo", naLinha(cam, W, un, 0).pos, un, -26), ...estalo("tac1", [VAZA[0] - 0.02, VAZA[1] + 0.02, VAZA[2] + 0.1], (t - T.tabua1) / 0.2, UN * 0.34), ...estalo("tac2", [VAZA[0] - 0.02, VAZA[1] + 0.02, VAZA[2] + 0.1], (t - T.curta1) / 0.2, UN * 0.34)];
};
// ---------------- s10: "Enche até a boca": o balde passa da mão do doutor para a do Zé (12,9), por cima da boca do barril
const s10 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s10", t), pG: V3 = [-0.75, 0, -0.35], pZ: V3 = [0, 0, -0.45], v = fala(2, t, 12.55, 13.42);
  // centro do balde no mundo: o doutor estende; em 12,9 as duas mãos estão na alça; o peso passa para o Zé e o balde afunda um tico
  const k1 = ss((t - 12.42) / 0.36), k2 = ss((t - 12.98) / 0.2), H = 0.27, BW: V3 = [mix(mix(-0.5, -0.38, k1), -0.34, k2), mix(mix(1.16, 1.3, k1), 1.31, k2) - 0.045 * pulso(t, 12.98, 0.09, 9), -0.36], ang = Math.round((4 * onda(t, 1.3) * (1 - k2) + 7 * pulso(t, 12.98, 0.1, 6)) / 2) * 2;
  const A = (dx: number): V3 => [BW[0] + dx + Math.sin(rad(ang)) * H, BW[1] + H, BW[2]], G = seq(d, { f: K.explica, vira: 0.5, tr: -3, q: [6, 0], mE: [-112, 184], fD: true }, [[12.5, 12.62, { cb: -3 }], [13.08, 13.22, { tr: 0, cb: 4 }, "b"]]);
  G.f = v > 0 ? falando({ ...K.explica, olhar: [0.7, 0] }, v) : olha(K.sabe, 0.6, 0);
  const solta = ramp(d, 13.0, 13.1), nivela = ramp(d, 13.1, 13.22), nA = maoNo(R_GUS, cam, A(-0.03), pG, G.q), nB = maoNo(R_GUS, cam, [-0.36 + 0.05 * onda(d, 1.5), 1.17, -0.3], pG, G.q); G.mD = [mix(mix(nA[0], nA[0] - 60, solta), nB[0], nivela), mix(mix(nA[1], nA[1] + 20, solta), nB[1], nivela)];
  const Z = seq(d, { f: olha(K.ue, -0.8, 0.4), vira: -0.6, mD: [112, 190], q: [0, 2], tr: 3 }, [[12.7, 12.84, { cb: 3 }], [12.98, 13.08, { q: [0, 16], f: olha(K.aiai, -0.6, 0.6), cb: 7 }], [13.14, 13.3, { vira: 0, q: [0, 6], cb: -4, f: olha(K.desconfia, 0, 0) }, "b"]]);
  const zA = maoNo(R_ZE, cam, A(0.03), pZ, Z.q), pk = ss((d - 12.7) / 0.16); Z.mE = [mix(-120, zA[0], pk), mix(150, zA[1], pk)]; const zF = maoNo(R_ZE, cam, [BW[0] + 0.06, BW[1] - 0.14, BW[2]], pZ, Z.q), pk2 = ss((d - 13.02) / 0.16); Z.mD = [mix(112, zF[0], pk2), mix(190, zF[1], pk2)];
  const f1 = naLinha(cam, BW, UN, 0.03), dentro = t < 12.98; // o balde fica entre os dois corpos e as mãos: as mãos são pintadas de novo por cima dele
  const mao = (p: Pen, R: typeof R_ZE, W: V3, tipo: "segura" | "palma", s: number, a: number) => { const q = noCartao(cam, W, BW, UN); maoP(p, [210 + q[0], 700 - q[1]], rad(a), tipo, R.o.skin!, s); };
  const ba: Sprite = { id: "balde", key: `b${ang}|${dentro ? 1 : 0}|${Math.round(solta * 4)}|${Math.round(pk * 6)}|${Math.round(pk2 * 6)}|${Math.round(BW[0] * 60)}|${Math.round(BW[1] * 60)}|${Math.round(cam[2] * 30)}`, w: 420, h: 1000, pe: [210, 700], un: f1.un, pos: f1.pos, sombra: 0, draw: (p) => { balde(p, [210, 700], ang, { mao: [210 + Math.sin(rad(ang)) * (H / UN), 700 - H / UN], boca: 13 }); if (solta < 0.3) mao(p, R_GUS, A(-0.03), "segura", 1, -50); if (pk > 0.9) mao(p, R_ZE, A(0.03), "segura", -1, -140); if (pk2 > 0.8) mao(p, R_ZE, [BW[0] + 0.06, BW[1] - 0.14, BW[2]], "segura", 1, -170); } };
  return [deFrente("gus", R_GUS, G, { hE: "punho", hD: solta > 0.3 ? "palma" : "segura", gD: nivela > 0.5 ? 10 : 0 }, { pos: pG, larg: 1000, topo: 160, sy: 1 }, t), deFrente("ze", R_ZE, Z, { hE: pk > 0.4 ? "segura" : "aberta", hD: pk2 > 0.4 ? "segura" : "punho" }, { pos: pZ, larg: 1000, topo: 160, sy: 1 }, t), ba];
};
// ---------------- s11: o Tonho cai na risada, mão na barriga
const s11 = (t: number): Sprite[] => {
  const d = doze(t), forte = ramp(t, 13.84, 14.0), P0 = seq(d, { f: K.prende, vira: -0.2, mE: [-70, 176], mD: [34, 160], fE: true, fD: true, cb: 6 }, [[13.82, 13.94, { f: K.gargalha, cb: -12, tr: -6, vira: 0, q: [0, -8] }, "b"], [14.18, 14.3, { f: K.gargalha2, mE: [-172, 66], tr: 8, cb: 4, vira: -0.45 }, "b"], [14.44, 14.56, { mE: [-84, -124], cb: 7, f: C.limpa, tr: 2, vira: 0 }]]);
  return [deFrente("tonho", R_TONHO, soma(P0, risada(t, forte)), { hE: t > 14.18 && t < 14.44 ? "aponta" : t >= 14.44 ? "aponta" : "palma", hD: "palma", gD: 70, gE: t >= 14.44 ? -20 : 0 }, { pos: [0.75, 0, -0.3], larg: 900 }, t)];
};
// ---------------- s12: tira o boné (14,65) e pendura na tábua alta (15,11); careca à mostra
const s12 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [0.58, 0, -0.34], cam = camera("s12", t), tira = 14.76, põe = 15.1, k = ss((t - tira) / (põe - tira)), H0 = doCartao(cam, pos, [-10, 800], 0.12), solto = t >= tira;
  const bz = (a: number, m: number, b: number) => a * (1 - k) * (1 - k) + 2 * m * k * (1 - k) + b * k * k, Pb: V3 = [bz(H0[0], 0.02, BONE[0]), bz(H0[1], 1.82, BONE[1]), mix(H0[2], BONE[2], k)], sb = ramp(d, 14.62, tira);
  const P = seq(d, { f: C.deboche, vira: -0.2, mD: [96, 150], fE: false, fD: true, cb: 0 }, [[14.62, 14.74, { cb: 5, f: K.convence }], [14.78, 14.92, { cb: 7, vira: -0.6, tr: 6, q: [18, 0], f: olha(K.convence, -0.9, 0.3) }], [14.95, 15.1, { cb: 2, tr: -5, q: [-10, 0] }], [15.08, 15.2, { q: [-10, 10], cb: 4 }, "o"], [15.24, 15.4, { vira: 0.1, tr: 2, q: [0, -6], cb: -5, f: K.convence2, mD: [128, 128] }, "b"]]);
  const topoB = noCartao(cam, Pb, pos, UN), alvoH: P2 = solto ? [topoB[0] - 40, topoB[1] + 34] : [mix(-150, -104, sb), mix(430, 786, sb)], volta = ss((d - 15.18) / 0.22); P.mE = maoEm(R_TONHO, P.q, [mix(alvoH[0], -128, volta), mix(alvoH[1], 420, volta)]);
  if (!solto) P.hat = [-4 * sb, -14 * sb, -6 * sb]; else P.careca = true;
  const out = [deFrente("tonho", R_TONHO, P, { hE: volta > 0.5 ? "punho" : "segura", hD: "punho" }, { pos, larg: 1100, topo: 220, sy: 1 }, t)];
  if (solto) { const as = pulso(t, põe, 0.04, 10); out.push(bone("bone", k < 1 ? Pb : BONE, { rotZ: mix(0.25, 0, k) + 0.5 * Math.sin(Math.PI * k), sy: 1 - 0.2 * as, sx: 1 + 0.12 * as })); if (volta < 0.5) out.push({ id: "maoB", key: "mb", w: 160, h: 160, pe: [80, 80], un: UN * 0.8, pos: doCartao(cam, pos, alvoH, 0.56), sombra: 0, draw: (p) => maoP(p, [80, 80], -0.8, "segura", R_TONHO.o.skin!, -1) }); } // a mão por cima do boné
  return out;
};
// ---------------- s13: careca, convencido, um dedo para cima: "Isso eu encho num minuto!"
/** fala de convencido: sorriso de canto nas pausas, dente aparecendo no meio, bocão nas sílabas fortes */
const gaba = (f: Rosto, v: number): Rosto => (v < 0.12 ? { ...f, b: "smirk", bk: 1.45 } : v < 0.5 ? { ...f, b: "grin", bk: 1.15 + 0.3 * v, ba: 0.6 + 0.7 * v } : { ...f, b: "riso", bk: 0.78 + 0.14 * v, ba: 0.35 + 0.65 * Math.min(1, v) });
const s13 = (t: number): Sprite[] => {
  const d = doze(t), v = fala(3, t, 15.6, 16.86), P = seq(d, { f: K.convence, vira: -0.3, mD: [126, 150], mE: [-120, 190], fD: true, fE: true, cb: 3 }, [[15.62, 15.74, { cb: -4, vira: 0 }], [15.72, 15.86, { q: [0, 8] }], [16.24, 16.36, { q: [0, 12], cb: 4, mD: [140, 110] }], [16.38, 16.52, { q: [0, -10], cb: -5, mD: [156, -102], tr: -3, vira: 0.15 }, "b"], [16.86, 17.0, { cb: 3, q: [0, 0] }, "b"]]);
  const f0 = t < 16.36 ? K.convence2 : F(["happy", "lid"], [-9, -7, -5, -7], "grin"); P.f = v > 0 ? gaba(f0, v) : t < 15.63 ? K.convence : K.plateia; P.careca = true; P.cb += 1.5 * onda(d, 2.2); P.q = [P.q[0], P.q[1] - 16];
  return [deFrente("tonho", R_TONHO, P, { hD: d > 16.36 ? "aponta" : "punho", gD: d > 16.36 ? -10 : 0, hE: "punho" }, { pos: [0.665, 0, -0.36], larg: 900, topo: 120 }, t)];
};
// ---------------- s14: vira o primeiro balde (17,4) sorrindo para a plateia
export const plateiaBarril = (t: number, z: Pose, g: Pose, xz: V3, xg: V3, hz: Parameters<typeof deFrente>[3] = {}, hg: Parameters<typeof deFrente>[3] = {}): Sprite[] => [deFrente("gus", R_GUS, g, hg, { pos: xg }, t), deFrente("ze", R_ZE, z, hz, { pos: xz }, t)];
const s14 = (t: number): Sprite[] => {
  const d = doze(t), sb = ss((t - 17.02) / 0.3), vi = ss((t - 17.32) / 0.2), ang = mix(8, 112, vi) - 40 * ramp(t, 18.0, 18.2) + 3 * onda(t, 1.8) * vi;
  const N = seq(d, { f: K.esforco, vira: -0.4, tr: -4, q: [0, 14], careca: true }, [[17.3, 17.44, { tr: -8, q: [-16, -8], cb: 4 }, "b"], [17.52, 17.64, { f: K.plateia, vira: 0.05, cb: -5 }, "b"], [18.0, 18.1, { f: K.convence2, cb: 4 }]]);
  const Z = seq(d, { f: olha(K.ue, 0.9, -0.2), vira: 0.6, mE: [-112, 190], mD: [112, 190] }, [[17.55, 17.7, { cb: 5, f: olha(K.desconfia, 0.9, 0.3) }, "b"]]), G = seq(d, { f: olha(K.calmo, 0.8, 0), vira: 0.4, ...CRUZA }, [[17.7, 17.85, { cb: 4, f: olha(K.sabe, 0.8, 0) }]]);
  return [...plateiaBarril(t, Z, G, [-0.34, 0, -0.72], [0.0, 0, -1.35]).slice(1), ...viraBalde({ id: "tonho", R: R_TONHO, P: N, pos: [0.6, 0, -0.42], plano: "s14", lado: -1, bico: [0.08, 1.3, -0.05], ang, sobe: [-26 * (1 - sb), -90 * (1 - sb) + 14 * (1 - vi)], jato: { ini: (t - 17.44) * 7, fim: ramp(t, 17.95, 18.2) * 0.9, y1: 0.4, z: -0.05 } }, t), bone("bone", BONE), ...respingo("rsp", [0.0, 1.12, 0.1], UN * 0.7, (t - 17.6) / 0.42, { n: 9, sem: 5, forca: 0.8 })];
};
void folha; void BARRIL; void pegas;
export const A: Lista = { s01, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14 };
