// ATUAÇÃO, parte 3 (s26–s38): a análise de folha, os sacos do TRINADOR, a pulverização e o banho do Tonho.
import type { Pen } from "../pisa/toon";
import { emDois } from "../mundoCurupira/elenco_corpo";
import { elipse } from "../mundoSaci/elenco_corpo";
import { suave } from "../mundoBoi/elenco_bichos";
import { AGUA, BONE, bone, estalo, gota, lanca, marreta, nevoa, oculosLado, papel, respingo, tanque } from "./elenco_coisas";
import { sacoKMAX, sacoMZ, saco } from "./elenco_saco";
import { K, P2, R_GUS, R_MOLHADO, R_TONHO, R_ZE, deFrente, deLado, mao, pose, rad, risada, seq, soma } from "./elenco_gente";
import { dedo } from "./elenco_a";
import { ALTO, tomba } from "./trajetos";
import { Lista, Sprite, UN, V3, camera, cl, doze, eo, maoNo, mix, naLinha, olha, onda, passada, pulso, ramp, rnd, ss } from "./elenco_util";

const LUVA = "#3f9a5a";
// ---------------- s26: o doutor desenrola o resultado da análise; o Zé espicha o pescoço
const s26 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s26", t), pG: V3 = [-0.42, 0, -0.62], pZ: V3 = [0.5, 0, -0.66], ab = eo((t - 36.5) / 0.42), tr = 2 * onda(t, 7) * Math.exp(-Math.max(0, t - 36.92) * 6);
  const X = 0.03, Y1 = 1.4, Hm = 0.47, Wm = 0.36, zP = -0.44; // papel de pé, virado para a câmera, entre os dois rostos
  const P = seq(d, { f: olha(K.calmo, 0.7, 0.2), vira: 0.4, cb: -3 }, [[36.95, 37.1, { f: olha(K.serio, 0.8, 0.5), cb: 3 }, "b"], [37.35, 37.5, { f: olha(K.sabe, 0.9, -0.1), vira: 0.6, cb: -4 }, "b"]]);
  P.mD = maoNo(R_GUS, cam, [X - 0.04, Y1 + 0.005, zP], pG, P.q); P.mE = maoNo(R_GUS, cam, [X - Wm * 0.46, Y1 - 0.08 - Hm * ab * 0.8, zP], pG, P.q);
  const Z = seq(d, { f: olha(K.ue, -0.8, 0.3), vira: -0.5, mE: [-112, 190], mD: [112, 190] }, [[36.62, 36.86, { q: [-34, -20], tr: -7, cb: -8, f: olha(K.desconfia, -0.9, 0.3), hat: [3, -10, -4] }, "b"], [37.12, 37.24, { f: olha(K.aiai, -0.9, 0.5), cb: -4 }, "b"], [37.5, 37.62, { q: [-30, -8], cb: 5, f: olha(K.pasmo, -0.8, 0.4) }, "b"]]);
  const ka = Math.round(ab * 10) / 10, un = Wm / 340, fp = naLinha(cam, [X, Y1, zP], un, 0);
  const pap: Sprite = { id: "papel", key: `pp${ka}`, w: 420, h: 560, pe: [210, 24], un: fp.un, pos: fp.pos, rotZ: rad(-3 + tr), sombra: 0, draw: (p) => papel(p, 40, 24, 340, 460, Math.max(0.12, ka)) };
  return [deFrente("ze", R_ZE, Z, { hE: "punho", hD: "punho" }, { pos: pZ, larg: 900, topo: 160 }, t), pap, ...emDois(deFrente, "gus", R_GUS, P, { hD: "segura", hE: "segura" }, { pos: pG, larg: 1000, topo: 120, sy: 1 }, t, cam, 0.26)];
};
// ---------------- s27: o dedo desce no papel da bancada: Zn (38,38) e Mn (38,82)
export const PAPEL = { zn: [0.078, 0.925, 0.115] as V3, mn: [0.117, 0.925, 0.115] as V3 };
const s27 = (t: number): Sprite[] => {
  const cam = camera("s27", t), bt = (a: number) => pulso(t, a - 0.05, 0.05, 11), e = eo((t - 37.98) / 0.26), k = ss((t - 38.5) / 0.2), A: V3 = [PAPEL.zn[0] - 0.012, 0, PAPEL.zn[2] + 0.01], B: V3 = [PAPEL.mn[0] - 0.012, 0, PAPEL.mn[2] + 0.01], solta = 1 - e + 0.0 * k, arco = Math.sin(Math.PI * k) * 0.05, alto = 0.036 * (1 - bt(38.38)) * (1 - bt(38.82)) + arco + 0.5 * solta, un = 0.00030;
  const W: V3 = [mix(A[0], B[0], k), 0.93 + alto, mix(A[2], B[2], k) - 0.35 * alto - 0.3 * solta];
  return [dedo("dedo", naLinha(cam, W, un, 0.02).pos, un, -74, { cot: 14 }), ...estalo("tz", [A[0], 0.95, A[2]], (t - 38.38) / 0.2, UN * 0.13), ...estalo("tm", [B[0], 0.95, B[2]], (t - 38.82) / 0.2, UN * 0.13)];
};
// ---------------- s30: o saco do TRINADOR MZ desce na bancada (44,1) e o doutor bate de leve nele
const s30 = (t: number): Sprite[] => {
  const d = t, cam = camera("s30", t), pG: V3 = [-0.38, 0, -0.62], w = 0.4, k = ss((d - 43.5) / 0.6), chao = 0.921, S: V3 = [mix(0.22, 0.16, k), chao + (1 - Math.pow(k, 1.6)) * 0.1 + 0.03 * Math.sin(Math.PI * k), -0.06], q = pulso(t, 44.1 + 0.02, 0.05, 11), tp = pulso(t, 44.42, 0.05, 12) + pulso(t, 44.68, 0.05, 12);
  const sy = 1 - 0.07 * q - 0.02 * tp;
  const P = seq(doze(t), { f: olha(K.segura, 0.6, 0.2), vira: 0.4, tr: 2, q: [10, -6], cb: 3 }, [[44.04, 44.14, { q: [6, 10], cb: 5 }], [44.2, 44.34, { q: [0, 0], cb: -5, tr: 0, vira: 0.2, f: olha(K.orgulho, 0.5, 0.1) }, "b"], [44.62, 44.74, { f: olha(K.sabe, 0, 0), vira: 0.05, cb: 3 }, "b"]]);
  const so = ss((d - 44.16) / 0.18), mD = maoNo(R_GUS, cam, [S[0] - w * (0.47 + 0.16 * so * (1 - tp)), S[1] + 0.33, S[2]], pG, P.q), mE = maoNo(R_GUS, cam, [S[0] - w * 0.46, S[1] + 0.07, S[2]], pG, P.q), ci = maoNo(R_GUS, cam, [-0.38, 1.0, -0.4], pG, P.q);
  P.mD = mD; P.mE = [mix(mE[0], ci[0], so), mix(mE[1], ci[1], so)];
  return [...emDois(deFrente, "gus", R_GUS, P, { hD: "palma", hE: so > 0.6 ? "punho" : "palma", gD: 0 }, { pos: pG, larg: 1000, topo: 120, sy: 1 }, t, cam, 0.98), saco("saco", "mz", S, w, { sy, sx: 1 + 0.05 * q, rotZ: 0.05 * (1 - k) - 0.022 * tp })];
};
// ---------------- s31: de luva e óculos, o Zé solta a névoa na copa da laranjeira (45,1 a 46,9)
const s31 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s31", t), pos: V3 = [0.12, 0, -0.8], liga = cl(ramp(t, 45.1, 45.1 + 0.22) - ramp(t, 46.9 - 0.12, 46.9 + 0.08)), v = onda(t, 0.55), P = seq(d, { f: K.foco, lid: 0, tr: 2, q: [0, 0], cb: 2 }, [[45.1, 45.24, { cb: -4, tr: -3 }, "b"], [45.95, 46.1, { cb: 3, tr: 1 }], [46.5, 46.66, { f: K.concorda, cb: -3 }]]);
  const a = -28 + 9 * v, M: P2 = [118, 34 + 8 * v]; P.mD = M; P.mE = [48, 128 + 12 * onda(t, 1.6)]; P.vento = 0.2;
  const L = 120, c0: P2 = [300 + P.q[0] + M[0] + Math.cos(rad(a)) * (L + 22), 0]; void c0;
  const ombY = 975 - 529, tip = (m: { D: P2 }): P2 => [m.D[0] + Math.cos(rad(a)) * (L + 22), m.D[1] + Math.sin(rad(a)) * (L + 22)], al = Math.round(a);
  // ponta da lança no mundo (cartão espelhado: x para a esquerda)
  const m0 = { D: [300 + P.q[0] + M[0], ombY + P.q[1] + M[1]] as P2 }, Tq = tip(m0), y = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]), dx = -(Tq[0] - 300) * UN, W: V3 = [pos[0] + Math.cos(y) * dx, (975 - Tq[1]) * UN, pos[2] - Math.sin(y) * dx], n0 = naLinha(cam, W, UN * 0.62, 0.03);
  return [deLado("ze", R_ZE, P, { hE: "punho", hD: "segura" }, { pos, esp: true, larg: 1100, sy: 1, tag: `l${al}`, g: {
    tras: (p) => { p.stroke([[232, 600], [250, 690], [330, 660], [m0.D[0] - 60, m0.D[1] + 40]], 15); p.stroke([[232, 600], [250, 690], [330, 660], [m0.D[0] - 60, m0.D[1] + 40]], 7, "#4a5260"); tanque(p, 214, 560); },
    naD: (p, m) => { lanca(p, m.D, a, L); }, rosto: oculosLado,
    frente: (p, m) => { p.stroke([[262, 458], [318, 520], [306, 640]], 20); p.stroke([[262, 458], [318, 520], [306, 640]], 10, "#2f7fb8"); mao(p, m.D, m.aD, "segura", LUVA, 1); mao(p, m.E, m.aE, "punho", LUVA, 1); } } }, t),
    ...(liga > 0.03 ? [nevoa("nevoa", n0.pos, n0.un, { L: 640, abre: 26, ang: al, fase: t * 1.5, I: liga, esp: true }), nevoa("nevoa2", [n0.pos[0] - 0.05, n0.pos[1] + 0.02, n0.pos[2] - 0.12], n0.un * 0.9, { L: 640, abre: 34, ang: al - 8, fase: t * 1.1 + 0.4, I: liga, esp: true })] : [])];
};
// ---------------- s32: os dois pequenos na rua do meio, olhando a lavoura; o doutor aponta
const s32 = (t: number): Sprite[] => {
  const d = doze(t), W = passada((t - 47) * 0.55, UN, 60, 24).P, anda = 1 - ramp(t, 47.75, 47.95), x = 0.3 * ss((t - 47) / 0.95), bal = 16 * onda(t, 1.4) * anda;
  const G = seq(d, { f: K.explica, mD: [30, 190], mE: [-24, 190], pe: anda > 0.05 ? W.pe! : [[-16, 0], [16, 0]] }, [[47.3, 47.55, { mD: [226, -34], cb: -5, f: K.orgulho }, "b"], [48.0, 48.16, { mD: [222, 6] }]]); if (d < 47.3) G.mD = [30 + bal, 190];
  const Z = seq(d, { f: K.feliz, mD: [28 - bal, 190], mE: [-26 + bal, 190], pe: anda > 0.05 ? passada((t - 47) * 0.55 + 0.2, UN, 60, 24).P.pe! : [[-16, 0], [16, 0]] }, [[47.75, 47.95, { cb: -7, f: K.concorda, mD: [52, 116], mE: [30, 150] }, "b"]]);
  return [deLado("ze", R_ZE, Z, { hD: "punho", hE: "punho" }, { pos: [-0.62 + x, 0, -4.1], larg: 900 }, t), deLado("gus", R_GUS, G, { hD: d > 47.42 ? "aponta" : "punho", hE: "punho" }, { pos: [-0.02 + x, 0, -3.95], larg: 900 }, t)];
};
// ---------------- s34: o saco do TRINADOR K MAX no braço do doutor, rótulo para a câmera em 50,1
const s34 = (t: number): Sprite[] => {
  const d = doze(t), k = eo((t - 49.78) / 0.34), tp = pulso(t, 50.55, 0.05, 11) + pulso(t, 50.82, 0.05, 11), P = seq(d, { f: K.explica, vira: 0.35, cb: 3, q: [0, 6] }, [[49.95, 50.1, { q: [0, -6], f: olha(K.orgulho, 0.5, 0), cb: -5 }, "b"], [50.24, 50.36, { q: [0, 0] }], [50.62, 50.74, { f: olha(K.sabe, 0, 0), vira: 0.05, cb: 4 }, "b"]]);
  const w = 196, X = 300 + 196 + P.q[0], Y = 975 - 372 + P.q[1] + 70 * (1 - k), ang = Math.round((8 * (1 - k) + 5 + 1.5 * tp) * 2) / 2; P.mD = [214, 156 + 70 * (1 - k)]; P.mE = [mix(-60, 116, k), mix(150, 66 - 12 * tp, k)]; P.fE = true;
  return [deFrente("gus", R_GUS, P, { hD: "segura", hE: "palma", gE: 20 }, { pos: [-0.16, 0, -0.6], larg: 1100, topo: 260, sy: 1, tag: `k${Math.round(k * 12)}|${ang}`, g: { meio: (p) => sacoKMAX(p, X, Y, w, ang), frente: (p, m) => mao(p, [X + 20, Y + 4], m.aD, "segura", R_GUS.o.skin!, 1) } }, t)];
};
// ---------------- s35: marreta na tábua nova (51,56 e 51,97)
const s35 = (t: number): Sprite[] => {
  const cam = camera("s35", t), pos: V3 = [-0.55, 0, -0.62], h = (a: number) => pulso(t, a, 0.04, 9), topo = ALTO + (t < 51.56 ? 0.154 : t < 51.97 ? 0.066 : 0), golpe = (a: number, ini: number) => (t < a ? Math.pow(cl((t - ini) / (a - ini)), 2.4) : 1 - ss((t - a - 0.04) / 0.16));
  const g = t < 51.66 ? golpe(51.56, 51.36) : golpe(51.97, 51.78), fim = ss((t - 52.06) / 0.18), ang = mix(mix(38, 90, g), 40, fim), P = seq(doze(t), { f: K.foco, vira: 0.3, cb: 4, tr: 2 }, [[52.04, 52.16, { f: olha(K.orgulho, 0.3, 0), cb: -6, vira: 0.1 }, "b"]]);
  if (g > 0.75 && fim < 0.1) P.f = K.forcaP; P.q = [6 * g, -14 * (1 - g) * (1 - fim) + 16 * g]; P.tr += 7 * g;
  // cabeça da marreta em cima da tábua nova; a mão fica L para a esquerda
  const L = 150, un = UN, topoAlvo: V3 = [0.34 - (Math.sin(rad(ang)) * L) * un * 0.72 + 0.1 * (1 - g), topo + 0.2 + 0.14 * (1 - g) - 0.1 * fim, 0.265], A = maoNo(R_ZE, cam, topoAlvo, pos, P.q); P.mD = A; const s = rad(ang + 180); P.mE = [A[0] + Math.sin(s) * -0 - Math.sin(rad(ang)) * 62, A[1] + Math.cos(rad(ang)) * 62];
  const an = Math.round(ang / 3) * 3, ed = emDois(deFrente, "ze", R_ZE, P, { hE: "segura", hD: "segura" }, { pos, larg: 1100, topo: 160, sy: 1, tag: `m${an}`, g: {} }, t, cam, 1.45), k = ed[1];
  const c = { larg: 1100, topo: 160, sy: 1, pos: k.pos, un: k.un, sombra: 0, tag: `mm${an}`, g: { naD: (p: Pen, m: { D: P2 }) => marreta(p, m.D, an, L) } };
  return [bone("bone", [BONE[0], BONE[1], BONE[2]], { sy: 1 - 0.12 * (h(51.56) + h(51.97)) }), ed[0], deFrente("ze_b", R_ZE, P, { so: "bracos", hE: "segura", hD: "segura" }, c, t), ...estalo("e1", [0.36, topo + 0.02, 0.3], (t - 51.56) / 0.2, UN * 0.55), ...estalo("e2", [0.36, topo + 0.02, 0.3], (t - 51.97) / 0.2, UN * 0.6)];
};
// ---------------- s36: os dois debruçados olhando a água encostar na boca
const s36 = (t: number): Sprite[] => {
  const d = doze(t), Z = seq(d, { f: olha(K.entende0, 0.4, 1), vira: 0.3, tr: 6, q: [0, 88], mE: [-70, 130], mD: [84, 128], cb: 6, hat: [2, -8, 3] }, [[52.6, 52.74, { f: olha(K.entende, 0.4, 0.9), q: [0, 70], cb: 2 }, "b"], [53.05, 53.2, { f: olha(K.pasmo, 0.4, 0.8), cb: 8, q: [2, 82] }], [53.45, 53.56, { f: olha(K.feliz, 0, 0), q: [-4, 64], cb: -5 }, "b"]]);
  const G = seq(d, { f: olha(K.calmo, -0.5, 1), vira: -0.3, tr: -5, q: [0, 70], mE: [-84, 130], mD: [70, 130], cb: -5 }, [[52.75, 52.9, { f: olha(K.orgulho, -0.5, 0.8), cb: 3 }, "b"], [53.3, 53.42, { f: olha(K.sabe, -0.6, 0), cb: -5, q: [4, 60], vira: -0.45 }, "b"]]);
  return [deFrente("gus", R_GUS, G, { hE: "segura", hD: "segura" }, { pos: [0.22, 0, -0.88], larg: 900, topo: 120 }, t), deFrente("ze", R_ZE, Z, { hE: "segura", hD: "segura" }, { pos: [-0.47, 0, -0.86], larg: 900, topo: 160 }, t), bone("bone", BONE)];
};
// ---------------- s37: pega o boné (54,5), percebe (54,75) e leva o banho (55,05 a 55,7)
/** boca do barril no mundo (x, y) enquanto ele tomba para a direita em volta do pé (0,34) */
const bocaTomba = (t: number): P2 => { const a = tomba(t); return [0.34 - 0.34 * Math.cos(a) + 1.1 * Math.sin(a), 0.34 * Math.sin(a) + 1.1 * Math.cos(a)]; };
/** a onda de desenho: sai da boca do barril (B), sobe por cima do Tonho (cobre inteiro em 55,37) e desaba. Folha de 1300x1300, chão em y 1190, Tonho em x 760 */
const ondaD = (p: Pen, k: number, cai: number, fase: number, B: P2) => {
  const chao = 1190, x0 = mix(B[0] - 70, 400, ss(k * 1.5)), x1 = mix(B[0] + 70, 985, k), yb = mix(B[1] + 110, chao, ss(k * 1.8)), topo = mix(B[1] - 60, 250, ss(k * 1.05)) + cai * 800, h = yb - topo, tb = (i: number, a: number) => a * Math.sin(i * 1.9 + fase * 6.283);
  const costa: P2[] = [[x0, yb]], crista: P2[] = []; for (let i = 1; i <= 7; i++) { const s = i / 7; costa.push([mix(x0 - 34 * k, x1 - 120, Math.pow(s, 1.25)) + tb(i, 7), yb - h * Math.pow(Math.sin(s * 1.5708), 0.8) + tb(i + 3, 7 + 14 * cai)]); }
  if (cai < 0.4) crista.push([x1 - 30, topo + h * 0.0], [x1 + 60, topo + h * 0.1], [x1 + 104, topo + h * 0.26], [x1 + 78, topo + h * 0.38], [x1 + 40, topo + h * 0.34], [x1 + 24, topo + h * 0.5], [x1 + 50, topo + h * 0.76], [x1 + 110 * k, yb]);
  else crista.push([x1 - 20, topo + h * 0.08], [x1 + 70, topo + h * 0.4], [x1 + 130, topo + h * 0.72], [x1 + 190, yb]);
  // mesma água do acabamento (aca_agua.ts): fundo azul que clareia no alto e no pé, veios finos que correm, traço azul-escuro, espuma na crista e no chão
  const F = suave([...costa, ...crista]), gr = p.g.createLinearGradient(0, topo, 0, yb); gr.addColorStop(0, "#b4e2f7"); gr.addColorStop(0.3, "#74bfe6"); gr.addColorStop(0.7, "#62b2df"); gr.addColorStop(1, "#d2eefb"); p.poly(F, gr as unknown as string, 0);
  /** veio da onda: o = 0 na beirada das costas, 1 no miolo; v = 0 no chão, 1 na crista */
  const veio = (o: number, v: number, n: number): P2 => [mix(mix(x0 - 34 * k, x1 - 90, Math.pow(v, 1.25)), mix(x0 + 420, x1 + 40, v), o) + 5 * Math.sin(v * 5 + n * 1.7 + fase * 6.283), yb - h * (1 - o * 0.88) * Math.pow(Math.sin(v * 1.5708), mix(0.8, 0.7, o))];
  p.clip(F, () => {
    for (const [o, l, c] of [[0.13, 70, "rgba(18,115,184,0.34)"], [0.02, 46, "rgba(224,246,255,0.75)"], [0.36, 92, "rgba(18,115,184,0.40)"], [0.25, 40, "rgba(190,234,252,0.75)"], [0.62, 90, "rgba(18,115,184,0.42)"], [0.5, 44, "rgba(214,242,254,0.7)"], [0.8, 50, "rgba(214,242,254,0.7)"]] as [number, number, string][]) { const q: P2[] = []; for (let i = 0; i <= 14; i++) q.push(veio(o, i / 14, o * 9)); p.stroke(q, l * (0.4 + 0.6 * k), c); }
    for (let n = 0; n < 60; n++) { const o = 0.02 + 0.95 * rnd(n + 3), L = 0.16 + 0.34 * rnd(n + 11), a = ((rnd(n + 23) + fase) % 1) * 1.2 - 0.18, q: P2[] = []; for (let i = 0; i <= 8; i++) q.push(veio(o, cl(a + (L * i) / 8), n));
      const T = n % 6; if (a + L > 0.04 && a < 0.96) p.stroke(q, [11, 8, 5, 10, 4, 6][T] * (0.6 + 0.8 * rnd(n + 31)), ["rgba(18,115,184,0.5)", "rgba(226,246,255,0.95)", "#ffffff", "rgba(190,234,252,0.95)", "rgba(12,74,124,0.5)", "#ffffff"][T]); }
    for (let n = 0; n < 16; n++) p.poly(elipse(mix(x0, x1 + 60, rnd(n)), yb - h * (0.06 + 0.8 * rnd(n + 20)), 5 + 8 * rnd(n + 7), 4 + 7 * rnd(n + 9)), "rgba(255,255,255,0.85)", 0);
  });
  const TR = "#0c4a7c"; p.stroke([...F, F[0]], 8, TR);
  // espuma: bolhas de tamanhos diferentes na crista e fervendo no chão; o traço fica só por fora do monte
  const es: P2[] = cai < 0.4 ? [[x1 - 190, topo + h * 0.05], [x1 - 110, topo - h * 0.01], [x1 - 30, topo - h * 0.02], [x1 + 46, topo + h * 0.07], [x1 + 92, topo + h * 0.2], [x1 + 78, topo + h * 0.34]] : [[x1 - 130, topo + h * 0.02], [x1 - 30, topo + h * 0.12], [x1 + 60, topo + h * 0.42], [x1 + 130, topo + h * 0.74]], r = 0.55 + 0.45 * k, bo: [number, number, number][] = [];
  es.forEach(([x, y], n) => { for (let m = 0; m < 5; m++) bo.push([x + 74 * (rnd(n * 5 + m) - 0.5), y + 60 * (rnd(n * 7 + m + 2) - 0.45) + tb(n + m, 7), (15 + 25 * rnd(n * 3 + m + 4)) * r]); });
  if (k > 0.7) for (let n = 0; n < 22; n++) bo.push([mix(x0 - 40, x1 + 150, (n + rnd(n + 70)) / 22), yb - 4 - 26 * rnd(n + 80) + tb(n, 5), 13 + 20 * rnd(n + 90)]);
  for (const [x, y, q] of bo) p.poly(elipse(x, y, q + 5, q + 4), TR, 0); for (const [x, y, q] of bo) p.poly(elipse(x, y, q, q * 0.94), "#f4fcff", 0); bo.forEach(([x, y, q], n) => { if (n % 2) p.poly(elipse(x + q * 0.2, y + q * 0.3, q * 0.55, q * 0.42), "rgba(143,214,248,0.6)", 0); });
  for (let j = 0; j < 12; j++) { const a = rad(-130 + 15 * j), d = (120 + 150 * rnd(j + 40)) * (0.5 + k), gx = x1 - 20 + Math.cos(a) * d, gy = topo + 40 + Math.sin(a) * d * 0.8 + 260 * cai * rnd(j + 60); if (gy < chao && gy > 20) gota(p, gx, gy, 13 + 13 * rnd(j + 50), Math.cos(a) * 60, 7); }
};
const s37 = (t: number): Sprite[] => {
  const d = doze(t), cam = camera("s37", t), rec = ss((t - 54.95) / 0.3), pos: V3 = [0.95 + 0.17 * rec, 0, -0.1 - 0.5 * rec], pega = t >= 54.5, molh = t >= 55.42, R = molh ? R_MOLHADO : R_TONHO;
  const P = molh ? seq(d, { f: K.socorro, vira: 0, mE: [-176, 96], mD: [176, 96], fE: true, fD: true, q: [0, 12], hat: [16, -8, 22], cb: 6 }, [[55.62, 55.74, { f: K.encharcado, mE: [-128, 200], mD: [128, 200], q: [0, 26], cb: 0 }], [55.86, 55.98, { f: K.funga, cb: -5, q: [0, 20] }]])
    : seq(d, { f: olha(K.quase, -0.8, 0.2), vira: -0.5, careca: true, tr: -3, q: [0, 0], mE: [-104, 150], mD: [116, 186], fE: true }, [[54.02, 54.3, { q: [-46, 6], tr: -12, cb: -5, pe: [[-58, 0], [26, 0]] }], [54.52, 54.64, { q: [-20, -4], tr: -4, cb: 4, f: olha(K.triunfo, 0, 0), vira: -0.1 }, "b"], [54.74, 54.82, { f: olha(K.gelou, -1, 0), vira: -0.6, q: [-14, -10], cb: 0, tr: 2 }, "b"], [54.98, 55.08, { f: olha(K.socorro, -0.8, -0.4), q: [26, 0], tr: 14, cb: 10, mD: [180, 20] }, "b"]]);
  const alvo: V3 = [BONE[0] + 0.02, BONE[1] + 0.13, BONE[2] + 0.02];
  if (!molh) { const a = maoNo(R, cam, alvo, pos, P.q), k = ss((d - 53.95) / 0.46), s = ss((t - 54.5 - 0.03) / 0.16), e = ss((t - 54.98) / 0.1); P.mE = [mix(mix(mix(-104, a[0], k), -196, s), -170, e), mix(mix(mix(150, a[1], k), 40, s), -30, e)]; }
  const boneMao = pega && !molh, B: Sprite[] = pega ? [] : [bone("bone", BONE)];
  const Z = seq(d, { f: olha(K.pasmo, 0.8, 0.2), vira: 0.5, mE: [-112, 190], mD: [112, 186] }, [[54.3, 54.42, { f: olha(K.espia, 0.9, 0), cb: 4 }], [54.8, 54.92, { f: olha(K.pasmo, 0.8, 0), cb: -6, q: [-10, -14] }, "b"], [55.42, 55.54, { f: K.ri, mE: [-40, 128], mD: [44, 134], fE: true, fD: true, tr: 6, q: [0, 8], vira: 0.2 }, "b"]]), Z2 = t > 55.5 ? soma(Z, risada(t, 0.9)) : Z;
  const G = seq(d, { f: olha(K.sabe, 0.8, 0), vira: 0.4, mE: [-112, 190], mD: [112, 190] }, [[54.85, 54.98, { f: olha(K.pasmo, 0.8, 0), cb: -4 }, "b"], [55.45, 55.58, { f: K.ri, mD: [22, -118], fD: true, tr: 5, cb: 5 }, "b"]]);
  const c = { pos, larg: 1100, topo: 200, sy: 1 }, L: Sprite[] = [deFrente("gus", R_GUS, G, { hD: d > 55.5 ? "palma" : "punho", gD: -10 }, { pos: [0.12, 0, -1.1], larg: 900 }, t), deFrente("ze", R_ZE, Z2, { hE: d > 55.46 ? "palma" : "punho", hD: d > 55.46 ? "palma" : "punho" }, { pos: [-0.36, 0, -0.7], larg: 900 }, t),
    deFrente("tonho", R, P, { hE: t < 54.5 ? (d > 54.3 ? "segura" : "aberta") : boneMao ? "segura" : "aberta", hD: molh || d > 54.76 ? "aberta" : "punho", so: undefined }, { ...c, tag: `${boneMao ? "b" : ""}${molh ? Math.round(((t * 1.7) % 1) * 8) : ""}`, g: { frente: (p, m) => { if (boneMao) { boneNaMao(p, [m.E[0] + 4, m.E[1] - 4]); mao(p, m.E, m.aE, "segura", R.o.skin!, -1); } if (molh) pinga(p, 300 + P.q[0], 440 + P.q[1], (t * 1.7) % 1); } } }, t), ...B];
  // onda e gotas grossas na frente dele
  const k = ramp(t, 55.03, 55.37), cai = ss((t - 55.4) / 0.34); if (t > 55.03 && cai < 0.97) { const kk = Math.round(k * 14) / 14, cc = Math.round(cai * 10) / 10, f = Math.round(t * 15) % 6, o = naLinha(cam, [0.95, 0, -0.1], UN, 0.95), bo = bocaTomba(Math.min(t, 55.37)), Bo: P2 = [Math.round(760 + (bo[0] - 0.95) / UN), Math.round(1190 - bo[1] / UN)]; L.push({ id: "onda", key: `od${kk}|${cc}|${f}|${Bo[0]}`, w: 1300, h: 1300, pe: [760, 1190], un: o.un, pos: o.pos, sombra: 0, draw: (p) => ondaD(p, kk, cc, f / 6, Bo) }); }
  L.push(...respingo("og1", naLinha(cam, [1.3, 1.5, -0.1], UN, 1.0).pos, UN * 1.2, t < 55.46 ? 0 : (t - 55.34) / 0.5, { n: 14, sem: 31, forca: 1.5, r: 19, abre: 150 }), ...respingo("og2", naLinha(cam, [0.85, 0.12, -0.1], UN, 1.0).pos, UN * 1.0, t < 55.54 ? 0 : (t - 55.42) / 0.6, { n: 14, sem: 47, forca: 1.2, r: 20, abre: 120, chao: 0.1 / UN }));
  return L;
};
/** boné vermelho na mão, de copa para cima */
const boneNaMao = (p: Pen, M: P2) => { p.g.save(); p.g.translate(M[0], M[1]); p.g.scale(1.42, 1.42); const x = 0, y = 0, q = suave([[x - 66, y + 8], [x - 58, y - 36], [x - 22, y - 66], [x + 24, y - 64], [x + 58, y - 34], [x + 64, y + 8]]); p.poly(suave([[x - 56, y - 2], [x - 124, y + 14], [x - 120, y + 26], [x - 40, y + 18]]), "#9c2f22", 9); p.poly(q, "#c8402f", 10); p.stroke([[x + 2, y - 64], [x + 4, y + 2]], 5); p.g.restore(); };
/** pingos escorrendo do molhado: ombro (x, y) */
const pinga = (p: Pen, x: number, y: number, k: number) => { for (let i = 0; i < 9; i++) { const q = (k + rnd(i + 3)) % 1, s = (i % 2 ? 1 : -1) * (70 + 90 * rnd(i + 8)), y0 = y - 90 + 330 * rnd(i + 13); gota(p, x + s, y0 + 190 * q * q, 10 - 4 * q, 0, 6); } };
// ---------------- s38: rótulo do saco; o Zé concorda; o Tonho de toalha espirra (58,1)
const toalha = (p: Pen, x: number, y: number, a: number) => { // x, y = meio dos ombros
  const q = suave([[x - 52, y - 26], [x - 104, y - 4], [x - 142, y + 70], [x - 150, y + 190], [x - 132 + a, y + 306], [x - 60, y + 322], [x + 10, y + 300], [x + 74, y + 326], [x + 138 + a, y + 300], [x + 150, y + 186], [x + 142, y + 66], [x + 104, y - 6], [x + 54, y - 26], [x + 6, y + 22]]);
  p.poly(q, "#fbf3e2", 11); p.clip(q, () => { for (const o of [226, 262]) p.stroke([[x - 170, y + o + 6], [x - 60, y + o + 20], [x + 20, y + o - 4], [x + 170, y + o + 6]], 18, "#d8564a"); p.poly([[x + 70, y - 60], [x + 190, y - 60], [x + 190, y + 340], [x + 104, y + 340]], "rgba(150,120,90,0.25)", 0); p.stroke([[x + 6, y + 20], [x - 14, y + 130], [x + 4, y + 310]], 8); p.stroke([[x - 96, y + 40], [x - 104, y + 170]], 6, "#cdbb9c"); p.stroke([[x + 92, y + 50], [x + 100, y + 180]], 6, "#cdbb9c"); }); p.poly(q, null, 11);
};
const s38 = (t: number): Sprite[] => {
  const d = doze(t), ent = eo((t - 56.05) / 0.3), ded = ss((t - 56.7) / 0.17), tq = pulso(t, 56.87, 0.05, 10) + pulso(t, 57.32, 0.05, 10), P = seq(d, { f: K.explica, cb: 2, vira: 0 }, [[56.62, 56.76, { f: olha(K.sabe, 0.1, 0.6), cb: 4 }], [57.02, 57.16, { f: K.explica, cb: -4 }, "b"], [57.66, 57.8, { f: olha(K.orgulho, 0, 0), cb: 0 }], [58.12, 58.24, { f: olha(K.ue, 0.9, 0), vira: 0.4, cb: 6 }, "b"], [58.56, 58.7, { f: olha(K.sabe, 0, 0), vira: 0, cb: -3 }, "b"]]);
  const w = 226, X = 300 + P.q[0], Y = 975 - 300 + P.q[1] - 6 * ent, ang = Math.round(2 * onda(t, 0.5)); P.mE = [-118, 205]; const des = mix(56, 40, tq); P.mD = [mix(120, 124, ded) + (ded > 0.5 ? (des - 40) * 0.9 : 0), mix(205, 104, ded)]; P.fD = false; P.cD = ded > 0.05 ? 1 : 0;
  const Z = seq(d, { f: K.concorda, vira: 0.3, mE: [-112, 190], mD: [112, 190], q: [0, 0] }, [[56.6, 56.74, { q: [0, 9], cb: 6, f: olha(K.concorda, 0.7, 0.3) }], [56.8, 56.94, { q: [0, 0], cb: -3 }], [57.0, 57.12, { q: [0, 9], cb: 6 }], [57.2, 57.34, { q: [0, 0], cb: -2 }], [58.12, 58.24, { f: olha(K.pasmo, 0.9, 0), q: [-8, -10], cb: -5 }, "b"], [58.5, 58.64, { f: K.ri, cb: 5, q: [0, 0] }, "b"]]);
  const E = 58.1, fr = 1.6 * onda(t, 11), N = seq(d, { f: K.funga, vira: -0.1, mE: [-34, 100], mD: [34, 106], cE: 1, cD: 1, fE: true, fD: true, hat: [18, -6, 22], cb: -4, q: [0, 10] }, [[56.7, 56.84, { f: K.encharcado, cb: 3 }], [57.36, 57.5, { f: K.funga, cb: -5 }], [57.66, 57.96, { f: K.vai, cb: -14, q: [6, -8], tr: 4 }], [58.02, 58.1, { f: K.atchim, cb: 17, q: [-8, 26], tr: -7 }, "x"], [58.4, 58.56, { f: K.encharcado, cb: 0, q: [0, 12], tr: 0 }, "b"], [58.78, 58.9, { f: K.funga, cb: -6 }]]); N.q = [N.q[0] + (t < 57.6 || t > 58.6 ? fr : 0), N.q[1]];
  const kp = (t * 1.3) % 1, pT: V3 = [0.6, 0, -0.42];
  return [deFrente("ze", R_ZE, Z, { hE: "punho", hD: "punho" }, { pos: [-0.61, 0, -0.4], larg: 900 }, t), deFrente("tonho", R_MOLHADO, N, { hE: "punho", hD: "punho" }, { pos: pT, larg: 1000, sy: 1, tag: `t${Math.round(kp * 8)}`, g: { meio: (p) => toalha(p, 300 + N.q[0], 446 + N.q[1], 4 * onda(t, 1)), frente: (p) => pinga(p, 300 + N.q[0], 446 + N.q[1], Math.round(kp * 8) / 8) } }, t),
    deFrente("gus", R_GUS, P, { hE: "segura", hD: ded > 0.4 ? "aponta" : "segura", gD: ded > 0.4 ? 70 : 0 }, { pos: [0, 0, -0.3], larg: 1000, topo: 200, sy: 1, tag: `s${ang}`, g: { meio: (p) => sacoMZ(p, X, Y, w, ang), frente: (p, m) => { mao(p, m.E, m.aE, "segura", R_GUS.o.skin!, -1); mao(p, m.D, m.aD, ded > 0.4 ? "aponta" : "segura", R_GUS.o.skin!, 1); } } }, t),
    ...respingo("esp", [pT[0] - 0.02, 1.2, pT[2] + 0.12], UN * 0.7, (t - E - 0.03) / 0.5, { n: 12, sem: 5, forca: 0.8, r: 12, abre: 110, lado: -1 })];
};
void pose;
export const C3: Lista = { s26, s27, s30, s31, s32, s34, s35, s36, s37, s38 };
