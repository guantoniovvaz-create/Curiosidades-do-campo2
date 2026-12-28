// ATUAÇÃO, parte 2 (s22–s46): o Tonho tonto, o Zé calmo com o cipó e o novelo, as mãozinhas no escuro, a fuga na ponta do pé.
import { INK, Pen, headBlob } from "../pisa/toon";
import { CARA, curva, elipse, rad, seq, soma } from "../mundoSaci/elenco_corpo";
import { suave } from "../mundoBoi/elenco_bichos";
import { C, F, P2, Pose, R_TONHO, R_ZE, R_ZEL, R_ZEM, Roupa, desconta, deFrente, deLado, emDois, falando, maoEm, medidas, pose } from "./elenco_corpo";
import { LAMP_Y, UN_NOV, brilhoLamp, cipo, folhinha, grudadas, lampiaoMao, novelo2d, noveloSprite, olhos } from "./elenco_coisas";
import { MaoG, banho, luar, maoGrande, someNoEscuro } from "./elenco_maos";
import { comLamp, cravado, doCartao } from "./elenco_dia";
import { CIPO, chegaMoita, NOVELO, NOVELO_R, T, novelo, tonhoX } from "./trajetos";
import { GENTE, Lista, Sprite, V3, camera, cl, doze, eo, fala, mix, mola, naLinha, noCartao, olha, onda, passada, pulso, r2, ramp, ss, vivo } from "./elenco_util";

/** o Tonho colado no lampião (s46): desconta um pouco do laranja da luz, para ficar igual ao Zé */
const TONHO_L = desconta(R_TONHO, "tonho_l", [0.88, 1.04, 1.22]);
const PZE = R_ZE.o.skin!, MZE = R_ZE.o.jacket;
// ---------------- caras
const K = {
  frio: F("lid", [-6, 3], "wave", { olhar: [0.3, 0.2] }), tonto: F("shock", [-7, -3], "torta", { ro: 1.12, ba: 1 }), tontoFala: F("shock", [-8, -4], "O", { ro: 1.12 }), aliviado: F("shock", [-9, 0], "smileWide", { ro: 1.0 }),
  seco: F("lid", [4, 0, -11, -9], "dash"), achou: F("dot", [-5, -5], "o"), acalma: F("dot", [-3, -2], "smile"), semGraca: F("lid", [-6, 1], "torta", { ba: 0.6, olhar: [0, 0.8] }), pavor: F("shock", [-12, -5], "teeth", { ro: 1.24 }),
  alerta: F("dot", [-4, -6], "dash"), shh: F("dot", [-3, -5], "o"), planeja: F(["lid", "happy"], [-3, -5, -7, -6], "smirk", { bk: 1.2 }), puxa: F("squeeze", [6, -4], "teeth"), sopra: F("happy", [2, -2], "o"), cheio: F("dot", [-5, -3], "aperta", { bk: 1.1 }),
  preso: F("squeeze", [-6, -3], "aperta", { bk: 1.5 }), preso2: F(["happy", "squeeze"], [-7, -5], "teeth", { bk: 0.8 }), vamos: F(["happy", "lid"], [-3, -4, -8, -6], "smirk", { bk: 1.25 }), fininho: F("shock", [-5, -4], "aperta", { ro: 0.84 }), finZe: F("dot", [-5, -6], "smirk"),
  viu: F("shock", [-12, -9], "queixo", { ro: 1.3, ba: 0.9 }), burro: F("squeeze", [-6, 0], "torta", { ba: 1 }), pePasmo: F("shock", [-8, -6], "queixo", { ro: 1.06, ba: 0.7, olhar: [0, 1] }), riso: F("squeeze", [-6, -4], "riso", { ba: 0.8 }), risada: F("happy", [-6, -4], "riso", { ba: 1 }),
};
/** olho rodando: espiral por cima do olho arregalado (cabeça de frente) */
const espiral = (g0: number, ro: number, vira = 0) => (p: Pen, u: number) => { const fx = 300 + 7 * u * vira, sep = 12.5 * Math.max(1, ro * 0.92); for (const s of [-1, 1]) { const x = fx + s * sep * u, r = 11 * u * ro; p.ell(x, 300, r, r, "#ffffff", 2.6 * u); const q: P2[] = []; for (let i = 0; i <= 40; i++) { const k = i / 40, a = s * (k * 14 + rad(g0)); q.push([x + Math.cos(a) * r * 0.84 * k, 300 + Math.sin(a) * r * 0.84 * k]); } p.stroke(q, 1.9 * u); } };
const folhasT = (p: Pen, u: number) => grudadas(p, [[300 - 30 * u, 300 - 44 * u, -40, 30], [300 + 6 * u, 300 - 52 * u, 12, 26], [300 + 38 * u, 300 - 36 * u, 48, 26], [300 + 17 * u, 300 + 13 * u, -18, 18], [300 - 42 * u, 300 + 4 * u, 78, 19]]);

// ---------------- s22: sentado, pequeno, abraçado no joelho, o lampião no chão
const chaoLamp = (cam: V3, pos: V3, I: number): Sprite[] => [{ id: "lamp", key: "on", w: 200, h: 200, pe: [100, 156], un: GENTE, pos, sombra: 0.12, draw: (p) => lampiaoMao(p, [100, 40], 0, true) }, brilhoLamp("lamp_br", naLinha(cam, [pos[0], pos[1] + 88 * GENTE, pos[2]], GENTE, 0.05).pos, GENTE * 1.6, I)];
const s22 = (t: number): Sprite[] => {
  const d = doze(t), P = pose({ f: t > 25.62 ? olha(K.frio, 0.9, -0.5) : K.frio, tr: 24 + 1.5 * onda(d, 5.5), cb: -6 + 5 * ss((t - 25.6) / 0.2), q: [-30, 262], pe: [[96, -6], [112, -2]], pg: [-4, -4], fE: true }); P.mD = maoEm(R_TONHO, P.q, [142, 160]); P.mE = maoEm(R_TONHO, P.q, [152, 186]);
  return [cravado("s22", t), deLado("tonho", R_TONHO, P, { hD: "palma", hE: "palma" }, { pos: [-0.1, 0, 0.2], topo: 0, sombra: 0.42, tag: "f", baixo: 60, g: { rosto: (p, u) => grudadas(p, [[300 - 14 * u, 300 - 45 * u, -24, 26], [300 + 26 * u, 300 - 33 * u, 32, 20], [300 - 40 * u, 300 - 20 * u, 70, 20]]) } }, t), ...chaoLamp(camera("s22", t), [0.29, 0, 0.42], 0.9)];
};
/** o Tonho tonto em pé: roda o corpo todo em volta dos pés */
const tonto = (t: number, k = 1): Partial<Pose> => ({ tr: 11 * k * onda(t, 0.95), cb: 9 * k * onda(t, 0.95, 0.2), q: [22 * k * onda(t, 0.95, 0.06), 10 + 8 * Math.abs(onda(t, 0.95))], pe: [[-14 - 18 * k * Math.max(0, onda(t, 0.95)), -14 * k * Math.max(0, onda(t, 1.9))], [14 + 18 * k * Math.max(0, -onda(t, 0.95)), -14 * k * Math.max(0, -onda(t, 1.9))]] });
const TT: V3 = [-1.15, 0, 0.15];
const s23 = (t: number): Sprite[] => {
  const TT: V3 = [-0.03, 0, 0.15]; // à direita do machado, onde ele estava sentado no s22
  const d = doze(t), giro = Math.round((d * 300) / 30) * 30, P = pose({ f: K.tonto, vira: 0.2, ...tonto(d), mE: [-150 - 20 * onda(d, 1.9), 60 + 50 * onda(d, 0.95)], mD: [150 + 20 * onda(d, 1.9), 60 - 50 * onda(d, 0.95)] });
  const x = mix(1.75, 0.68, eo((t - 26.1) / 0.75)), { P: W } = passada(1.75 - x, GENTE, 86, 40), an = 1 - ss((t - 26.62) / 0.2), Z0 = seq(d, { f: K.alerta, tr: 8, cb: 2, mE: [30, 180] }, [[26.6, 26.8, { f: olha(CARA.sobrancelha, 0.8, 0), tr: -4, cb: -3, q: [0, -4] }, "b"], [27.0, 27.2, { f: olha(K.seco, 0.7, 0), tr: 6, cb: 5, mE: [-60, 120] }]]);
  const Z: Pose = { ...Z0, pe: [[mix(-20, W.pe![0][0], an), W.pe![0][1] * an], [mix(20, W.pe![1][0], an), W.pe![1][1] * an]], pg: [W.pg![0] * an, W.pg![1] * an] };
  return [cravado("s23", t), deFrente("tonho", R_TONHO, P, { hE: "aberta", hD: "aberta" }, { pos: TT, larg: 900, topo: 90, tag: `e${giro % 360}`, g: { rosto: (p, u) => { espiral(giro, 1.12, 0.2)(p, u); folhasT(p, u); } } }, t), ...comLamp("s23", deLado, "ze", R_ZE, Z, { hE: "punho" }, { pos: [x, 0, 0.1], esp: true, topo: 90 }, t, [178, 606], 1, 8 * onda(t, 1.7) * Math.exp(-Math.max(0, t - 26.7) * 3)), ...chaoLamp(camera("s23", t), [0.3, 0, 0.42], 0.7)];
};
// s24: "Compadre, essa mata está rodando!"
const s24 = (t: number): Sprite[] => {
  const d = doze(t), v = fala(7, t, 27.5, 28.86), giro = Math.round((d * 360) / 30) * 30, a = d * 1.5 * 6.283, B = tonto(d, 0.8), P = pose({ f: v > 0.02 ? falando(K.tontoFala, v) : K.tonto, vira: 0.12, ...B, mE: [-126, 132], mD: [206 + 34 * Math.cos(a), -96 + 24 * Math.sin(a)], fD: true, cE: 1 });
  return [cravado("s24", t), deFrente("tonho", R_TONHO, P, { hE: "aberta", hD: "aponta", gD: -30 }, { pos: TT, larg: 900, topo: 130, tag: `e${giro % 360}`, g: { rosto: (p, u) => { espiral(giro, 1.12, 0.12)(p, u); folhasT(p, u); } } }, t)];
};
// s26: "Quem está rodando é você, Tonho."
const lampFrente = (plano: string, t: number, P: Pose, c: { pos: V3; R?: Roupa; hE?: "punho" | "aponta" | "segura" | "aberta" | "palma"; gE?: number; larg?: number; id?: string; topo?: number; rosto?: (p: Pen, u: number) => void; tag?: string }, alvo: P2, I = 1): Sprite[] => {
  const Q = { ...P, mE: maoEm(R_ZE, P.q, alvo) }, cam = camera(plano, t); // lampião na mão da esquerda da tela
  return [deFrente("ze", R_ZE, Q, { hE: "segura", hD: c.hE ?? "punho", gD: c.gE ?? 0 }, { pos: c.pos, larg: c.larg ?? 900, topo: c.topo ?? 90, tag: `L${c.tag ?? ""}`, g: { rosto: c.rosto, naE: (p, m) => lampiaoMao(p, m.E, 0, true) } }, t), brilhoLamp("ze_br", doCartao(cam, c.pos, [alvo[0], alvo[1] - LAMP_Y], GENTE, 0.05), GENTE * 1.25, I)];
};
const s26 = (t: number): Sprite[] => {
  const d = doze(t), v = fala(8, t, 30.0, 31.16), P = seq(d, { f: K.seco, vira: -0.3, tr: -2, mD: [110, 170], fE: true, fD: true }, [[30.05, 30.25, { cb: 4, tr: 1 }], [30.44, 30.6, { cb: -5, vira: -0.45 }, "b"], [30.8, 30.94, { mD: [30, 66], tr: -5, cb: 5, vira: -0.55 }, "b"], [31.0, 31.14, { cb: 0 }]]);
  const f = v > 0.02 ? falando(K.seco, v * 0.75) : K.seco; P.f = { ...f, o: K.seco.o, sob: t > 30.75 ? [5, 0, -14, -11] : K.seco.sob, olhar: [-0.7, 0] };
  return lampFrente("s26", t, P, { pos: [0.35, 0, 0.1], hE: t > 30.78 ? "aponta" : "punho", gE: 0 }, [-172, 470]);
};
// s27: do alto: o Zé aponta o chão; o Tonho olha o próprio rastro, sem graça
const s27 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: K.semGraca, vira: 0, tr: 4 * onda(d, 0.8), cb: 10, mE: [-96, 180], mD: [96, 180], q: [0, 6] }, [[31.4, 31.55, { f: { ...K.semGraca, olhar: [0.7, 0.9] }, vira: 0.5 }], [31.62, 31.8, { mD: [76, -150], cb: 14, tr: -4 }, "b"]]), Z = seq(d, { f: olha(K.seco, -0.6, 0.5), vira: -0.5, tr: -3, mD: [116, 160], fE: true, fD: true }, [[31.2, 31.4, { mD: [-60, 210], tr: -11, cb: -4 }, "b"], [31.55, 31.7, { mD: [-30, 232] }], [31.72, 31.85, { mD: [-72, 204] }]]);
  return [cravado("s27", t), deFrente("tonho", R_TONHO, P, { hD: t > 31.7 ? "palma" : "punho", gD: 0 }, { pos: [-0.72, 0, 0.6], larg: 900, topo: 90, tag: "f", g: { rosto: folhasT } }, t), ...chaoLamp(camera("s27", t), [0.62, 0, 0.35], 0.6), ...lampFrente("s27", t, Z, { pos: [0.3, 0, 0.1], hE: "aponta" }, [-196, 452])];
};
// s28: o assobio chega: o Tonho pula para trás do Zé e se agarra (32,6); o Zé pede silêncio (33,1)
const s28 = (t: number): Sprite[] => {
  const d = doze(t), pz0: V3 = [0.5, 0, 0.12], k = cl((t - 32.42) / 0.2), pula = 4 * k * (1 - k), pos: V3 = [mix(-0.14, 0.13, ss(k)), 0.26 * pula, -0.1], preso = k >= 1, tre = t > 32.6 ? 1.6 * onda(d, 6) : 0;
  const P = seq(d, { f: K.alerta, vira: 0.3, mE: [-100, 170], mD: [100, 170], tr: 0, cb: 0 }, [[32.18, 32.3, { f: olha(K.pavor, 1, 0), vira: 0.8, q: [0, -10], hat: [0, -14, 6] }, "b"], [32.32, 32.42, { q: [-16, 34], tr: 8, mE: [-140, 60], mD: [90, 40] }], [32.44, 32.62, { q: [0, -16], tr: 13, mE: [60, 24], mD: [196, 60], pe: [[-30, -40], [60, -70]], hat: [0, -26, 10] }, "o"], [32.62, 32.8, { q: [6, 18], tr: 9, cb: -7, mE: [66, 40], mD: [206, 66], pe: [[-10, 0], [30, 0]], hat: [0, 0, 0] }, "b"]]);
  const Z = seq(d, { f: K.alerta, vira: 0, tr: 0, mD: [108, 176], fE: true, fD: true }, [[32.44, 32.56, { f: olha(K.achou, 1, 0), vira: 0.85, tr: -3, cb: -3 }, "b"], [32.6, 32.72, { tr: 7, q: [10, 6], f: olha(K.alerta, 1, 0) }, "b"], [32.98, 33.12, { mD: [44, -26], f: olha(K.shh, 0.7, 0), vira: 0.45, tr: 2, cb: 3 }, "b"], [33.5, 33.65, { f: olha(K.planeja, 1, 0), vira: 0.7 }]]);
  const [zc, zb] = lampFrente("s28", t, soma(Z, { tr: preso ? 0.35 * tre : 0 }), { pos: pz0, hE: t > 33.0 ? "aponta" : "punho", gE: t > 33.0 ? 98 : 0 }, [-172, 470], 0.75 + 0.25 * onda(t, 5));
  const TT0 = deFrente("tonho", R_TONHO, { ...P, tr: P.tr + tre }, { hE: "aberta", hD: "aberta", so: "corpo" }, { pos, larg: 1000, topo: 120, tag: "f", g: { rosto: folhasT } }, t);
  // as mãos dele por cima dos ombros do Zé
  const f = naLinha(camera("s28", t), pos, GENTE, 0.3), TM = deFrente("tonho_b", R_TONHO, { ...P, tr: P.tr + tre }, { hE: preso ? "agarra" as never : "aberta", hD: "aberta", so: "bracos" }, { pos: f.pos, un: f.un, larg: 1000, topo: 120, sombra: 0 }, t); void TM;
  return [cravado("s28", t), TT0, zc, zb, ...(k > 0.6 ? dedosOmbro(t, pz0, tre) : [])];
};
/** os dedos do Tonho agarrados nos ombros do Zé */
const dedosOmbro = (t: number, pos: V3, tre: number): Sprite[] => { const cam = camera("s28", t), y = 975 - medidas(R_ZE).omb, b = Math.round(tre); return ([[-62, 1], [84, -1]] as const).map(([x, s], i) => { const w = doCartao(cam, pos, [x + b, y + 4], GENTE, 0.05); return { id: `dedos${i}`, key: `dd${i}`, w: 120, h: 120, pe: [60, 60] as P2, un: GENTE, pos: w, sombra: 0, draw: (p: Pen) => { const pele = R_TONHO.o.skin!; for (let j = 0; j < 4; j++) p.stroke([[28 + j * 17, 40], [28 + j * 17 + s * 2, 74 - Math.abs(j - 1.5) * 4]], 25); for (let j = 0; j < 4; j++) p.stroke([[28 + j * 17, 40], [28 + j * 17 + s * 2, 74 - Math.abs(j - 1.5) * 4]], 13, pele); } }; }); };
// s29: agarra o cipó (34,3), puxa (34,55): cai enrolado nos braços
const roloCipo = (p: Pen, x: number, y: number, k: number) => { for (let i = 0; i < 5; i++) { const a = i * 0.9 + 0.4 * k, rx = 108 + 12 * Math.sin(i * 2.3), ry = 50 + 9 * Math.cos(i * 1.7), c = elipse(x + 14 * Math.cos(a * 2), y - 34 + i * 13, rx, ry, 0, 360, -8 + i * 5, 40); cipo(p, c, 17, i % 2 ? 2 : 1); } cipo(p, curva([x + 96, y - 10], [x + 150, y + 60], [x + 120, y + 170 + 14 * k], 14), 17, 3); cipo(p, curva([x - 100, y - 4], [x - 140, y + 50], [x - 118, y + 116 - 10 * k], 12), 17, 2); };
const s29 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [0.15, 0, -0.1], cam = camera("s29", t), alvo = noCartao(cam, CIPO, pos, GENTE), pux = t >= T.puxao, z = t - T.puxao;
  const P = seq(d, { f: K.planeja, vira: 0.3, tr: 2, mE: [-108, 172], mD: [100, 120], fE: true, fD: true, cb: -4 }, [[33.98, 34.08, { f: olha(K.achou, 0.8, -0.8), cb: -7, tr: -2 }, "b"], [34.1, 34.28, { q: [10, -14], tr: 6, mE: [30, -40] }, "b"], [34.32, 34.5, { q: [4, 26], f: K.puxa, tr: 9, cb: 5 }], [34.55, 34.68, { q: [-16, 40], tr: -9, cb: -8, f: K.puxa, mD: [70, 96], mE: [-70, 104], pe: [[-30, 0], [26, 0]] }, "o"], [34.72, 34.88, { q: [0, 6], tr: 0, cb: 4, f: olha(C.orgulho, 0, 0), mD: [84, 96], mE: [-84, 100], hat: [0, 0, 0] }, "b"]]);
  const vai = ss((d - 34.1) / 0.18), desce = ss((d - 34.32) / 0.2); if (!pux) { const m0 = P.mD, a: P2 = maoEm(R_ZE, P.q, [alvo[0], alvo[1] - 26 * desce]); P.mD = [mix(m0[0], a[0], vai), mix(m0[1], a[1], vai)]; if (vai > 0.9 && d > 34.24) P.mE = maoEm(R_ZE, P.q, [alvo[0] - 8, alvo[1] - 74 - 26 * desce]); }
  const cai = cl(z / 0.24), bal = Math.round(2 * onda(d, 2.2)) / 2, out: Sprite[] = [cravado("s29", t), deFrente("ze", R_ZE, P, { hE: t > 34.24 ? "segura" : "punho", hD: t > 34.26 ? "segura" : "aberta", gD: t < 34.26 ? -20 : 0 }, { pos, larg: 1000, topo: 260, tag: pux ? `c${Math.round(cai * 6)}|${bal}` : "", g: { frente: pux ? (p, m) => { const q = Math.round(cai * 6) / 6, X = (m.E[0] + m.D[0]) / 2, Y = (m.E[1] + m.D[1]) / 2 - 10; p.g.save(); p.g.translate(X, Y - 420 * (1 - q)); p.g.scale(mix(0.5, 1, q), mix(2.4, 1, q)); roloCipo(p, 0, 0, bal); p.g.restore(); for (const M of [m.E, m.D]) { p.dot(M[0], M[1] + 6, 24); p.dot(M[0], M[1] + 6, 18, PZE); for (const j of [-1, 0, 1]) p.stroke([[M[0] + j * 10, M[1] - 2], [M[0] + j * 10, M[1] + 13]], 4); } } : undefined } }, t), ...chaoLamp(cam, [-0.36, 0, 0.24], 0.7)];
  return out;
};

// ---------------- s30–s32: as mãos do Zé e o novelo
const ZM = (tipo: MaoG["tipo"], x: Partial<MaoG> = {}): MaoG => ({ tipo, pele: PZE, manga: MZE, ...x });
const CART = 1700, CM: P2 = [850, 820];
/** cartão das mãos de perto: 0,85 m; a bola fica em CM */
const cartaoMaos = (id: string, key: string, pos: V3, draw: (p: Pen) => void, x: Partial<Sprite> = {}): Sprite => ({ id, key, w: CART, h: CART, pe: CM, un: UN_NOV, pos, sombra: 0, draw, ...x });
const s30 = (t: number): Sprite[] => {
  const k = cl((t - 34.9) / 0.95), rM = mix(0.05, NOVELO_R, Math.pow(k, 0.8)), R = r2(rM / UN_NOV, 6), f = r2((t - 34.9) * 2.9, 1 / 14), a = f * 6.283, giro = r2(-f * 300, 6), bob = 14 * Math.sin(a);
  // a mão direita dá voltas e puxa o fio; a esquerda segura a bola por baixo e gira contra
  const D: P2 = [CM[0] + (R + 60) * 0.86 * Math.cos(a) + 40, CM[1] + (R * 0.62 + 70) * Math.sin(a) - 10], frente = Math.sin(a) > -0.15, E: P2 = [CM[0] - R - 34 + 0.3 * bob, CM[1] + 54 + bob * 0.6];
  return [cartaoMaos("maos", `30|${R}|${f % 1 < 0 ? 0 : (f % 1).toFixed(2)}|${giro % 360}`, [0.15, 1.02, 0], (p) => {
    const fio = (s: 0 | 1) => { const m: P2 = [D[0] - 60, D[1] - 6]; if (s) cipo(p, curva([CM[0] + R * 0.72 * Math.cos(a - 1.5), CM[1] + R * 0.72 * Math.sin(a - 1.5)], [CM[0] + (R + 26) * Math.cos(a - 0.8), CM[1] + (R + 26) * 0.9 * Math.sin(a - 0.8)], m, 12), 34); else cipo(p, curva([D[0] + 30, D[1] + 20], [D[0] + 190, D[1] + 260], [1330 + 30 * Math.sin(a), 1690], 16), 34, 4); };
    fio(0); maoGrande(p, E, 1, -8 + bob * 0.4, true, ZM("agarra", { cot: 42 }), "tras"); if (!frente) { maoGrande(p, D, 0.96, 6 + 16 * Math.sin(a), false, ZM("agarra", { cot: 40, fecha: 0.7, braco: 1100 })); fio(1); }
    novelo2d(p, [CM[0], CM[1] + bob * 0.5], R, giro); maoGrande(p, E, 1, -8 + bob * 0.4, true, ZM("agarra", { cot: 42 }), "frente");
    if (frente) { fio(1); maoGrande(p, D, 0.96, 6 + 16 * Math.sin(a), false, ZM("agarra", { cot: 40, fecha: 0.7, braco: 1100 })); }
  })];
};
const s31 = (t: number): Sprite[] => {
  const d = Math.round(t * 20) / 20, R = r2(NOVELO_R / UN_NOV, 6), enfia = ss((d - 36.33) / 0.25), sai = ss((d - 36.62) / 0.12), tapa = pulso(d, 36.8, 0.07, 9) , apr = ss((d - 35.9) / 0.36);
  const P0: P2 = [CM[0] + 60, CM[1] - 26], ang = mix(4, -10, enfia), tip: P2 = [mix(1210, P0[0] + 26 - 44 * enfia, apr) + 150 * sai, mix(560, P0[1] - 10, apr) - 210 * sai], D: P2 = [tip[0] + 176, tip[1] + 60], ponta = 1 - enfia, bate = d > 36.68, giro = r2(8 * tapa, 2);
  return [cartaoMaos("maos", `31|${d.toFixed(2)}`, [0.15, 1.02, 0], (p) => {
    const E: P2 = [CM[0] - R - 40, CM[1] + 70 + 10 * tapa]; maoGrande(p, E, 1, -10, true, ZM("agarra", { cot: 42 }), "tras"); novelo2d(p, [CM[0], CM[1] + 14 * tapa], R, giro);
    // o buraquinho entre as voltas, a ponta do cipó e o dedo que empurra
    if (!bate) { p.poly(elipse(P0[0] - 6, P0[1] + 6, 44, 26, 0, 360, -24), "#2a2c14", 7); if (ponta > 0.04) { const c = curva([P0[0] - 14, P0[1] + 8], [P0[0] + 60 * ponta, P0[1] - 150 * ponta], [mix(P0[0] - 8, tip[0] - 8, 1), mix(P0[1], tip[1] + 6, 1)], 12); cipo(p, c, 30, ponta > 0.6 ? 2 : 0); } }
    maoGrande(p, E, 1, -10, true, ZM("agarra", { cot: 42 }), "frente");
    if (!bate) { if (enfia > 0.3) { const g = p.g; g.save(); g.beginPath(); g.rect(0, 0, CART, CART); g.ellipse(P0[0] - 46, P0[1] + 10, 50, 44, 0, 0, 6.283, true); g.clip("evenodd"); maoGrande(p, D, 1, ang, false, ZM("aponta", { cot: 34 })); g.restore(); } else maoGrande(p, D, 1, ang, false, ZM("aponta", { cot: 34 })); }
    else maoGrande(p, [mix(1180, CM[0] + 170, ss((d - 36.68) / 0.12)), CM[1] - R + 20 - 170 * (1 - ss((d - 36.7) / 0.13)) + 26 * tapa - 60 * ss((d - 36.9) / 0.1)], 1, -28, false, ZM("palma", { cot: 30 }));
  })];
};
const FR = 0.3; // o novelo no chão fica 0,3 m para cá na mesma linha de visão: o barro e as folhas não cortam a bola embaixo
/** novelo encostado no chão, inteiro redondo, com a sombra de contato no lugar certo */
const noChao = (cam: V3, B: V3, giro: number, x: Partial<Sprite> = {}, som = 1): Sprite[] => { const f = naLinha(cam, B, UN_NOV, FR), k = Math.round(som * 8) / 8, s = naLinha(cam, [B[0], 0.012, B[2] + 0.02], UN_NOV, FR + 0.01 - 0.04); return [...(k > 0 ? [{ id: "nov_s", key: `ns${k}`, w: 1000, h: 260, pe: [500, 130] as P2, un: s.un, pos: s.pos, aceso: true, sombra: 0, draw: (p: Pen) => { const g = p.g; g.save(); g.translate(500, 130); g.scale(1, 0.24); const a = g.createRadialGradient(0, 0, 60, 0, 0, 470); a.addColorStop(0, `rgba(8,6,20,${0.82 * k})`); a.addColorStop(0.55, `rgba(8,6,20,${0.5 * k})`); a.addColorStop(1, "rgba(8,6,20,0)"); g.fillStyle = a; g.fillRect(-500, -540, 1000, 1080); g.restore(); } } as Sprite] : []), noveloSprite("novelo", f.pos, NOVELO_R, giro, { ...x, un: f.un })]; };
const s32 = (t: number): Sprite[] => {
  const d = t, k = ss((d - 37.0) / (T.chao - 37.0)), pousa = d >= T.chao, tapa = pulso(d, 37.86, 0.06, 9), vai = ss((d - 37.92) / 0.24), alto = Math.sin(Math.PI * k) * 0.06;
  const B: V3 = pousa ? [NOVELO[0], NOVELO_R, NOVELO[2]] : [mix(0.62, NOVELO[0], k), mix(0.86, NOVELO_R, k * k) + alto, NOVELO[2]], cam = camera("s32", t), out: Sprite[] = noChao(cam, B, pousa ? 0 : -14 * (1 - k), { sy: 1 - 0.07 * pulso(d, T.chao, 0.04, 14) - 0.03 * tapa }, pousa ? 1 : 0.4 + 0.6 * k * k);
  if (vai >= 1) return out; const solta = ss((d - T.chao) / 0.12), lon = 1.0 * vai, q = r2(solta, 1 / 5), tp = r2(tapa, 1 / 5), RR = NOVELO_R / UN_NOV, CM: P2 = [2300, 1700], GR = { w: 2900, h: 2300, pe: CM };
  const at: V3 = [B[0] - lon * 0.9, B[1] + 0.2 * vai, B[2]], T0 = (parte: "tras" | "frente") => (p: Pen) => { const e: P2 = [CM[0] - RR - 30 - 60 * q, CM[1] - 30 - 40 * q]; if (parte === "tras") maoGrande(p, [CM[0] - 40 - 230 * q, CM[1] - RR - 26 + 20 * tp - 60 * q + 60 * tp], 0.92, 40 - 10 * q, true, ZM("palma", { cot: 2, braco: 2100 })); else maoGrande(p, [e[0], e[1] + 60], 0.96, 14 - 10 * q, true, ZM("agarra", { cot: -30, braco: 2100, fecha: 1 - 0.4 * q })); };
  const f1 = naLinha(cam, at, UN_NOV, FR - 0.05), f2 = naLinha(cam, at, UN_NOV, FR + 0.1); return [cartaoMaos("maos_t", `32t${q}|${tp}`, f1.pos, T0("tras"), { un: f1.un, ...GR }), ...out, cartaoMaos("maos_f", `32f${q}|${tp}`, f2.pos, T0("frente"), { un: f2.un, ...GR })];
};

// ---------------- s33: o Zé enche a bochecha e sopra (38,95): só os olhos piscam no escuro
const s33 = (t: number): Sprite[] => {
  const d = doze(t), pz1: V3 = [-0.9, 0, 0.1], pt: V3 = [-1.4, 0, -0.05], cam = camera("s33", t), on = t < T.apagou, enche = ss((d - 38.55) / 0.26), sopra = t >= 38.86 && t < 39.02;
  const Z = seq(d, { f: olha(K.acalma, -0.5, 0), vira: -0.2, tr: -4, mD: [96, 166], fE: true, fD: true, q: [0, -8] }, [[38.36, 38.5, { f: olha(K.cheio, 0, 0.8), vira: 0.1, cb: 4 }], [38.52, 38.82, { cb: -9, tr: -6, q: [0, -22], f: K.cheio }], [38.86, 38.96, { cb: 9, tr: 3, q: [0, 6], vira: 0.6, f: K.sopra }, "o"], [39.02, 39.2, { cb: 0, tr: -4, q: [0, -8], vira: 0, f: F("shock", [-6, -5], "dash", { ro: 1.02 }) }]]);
  if ((t > 39.13 && t < 39.2) || (t > 39.3 && t < 39.35)) Z.f = { ...Z.f, o: ["lid", "lid"] };
  const P = seq(d, { f: olha(K.frio, 0.8, 0.2), vira: 0.5, tr: 8, cb: 4, mE: [-60, 104], mD: [64, 96], fE: true, fD: true, q: [0, -8] }, [[38.5, 38.62, { f: olha(F("shock", [-9, -5], "o", { ro: 1.0 }), 0.9, 0.3), cb: -4 }, "b"], [38.96, 39.06, { f: F("shock", [-11, -6], "wave", { ro: 1.16 }), q: [0, 10], vira: 0.2, hat: [0, -12, 0] }, "b"], [39.08, 39.2, { hat: [0, 0, 0], q: [0, -8] }]]);
  if (t > 39.19 && t < 39.27) P.f = { ...P.f, o: ["lid", "lid"] }; if (t > 39.27) P.f = olha(P.f, -0.8, 0);
  if (t > 38.3) P.tr += 0.8 * onda(d, 5); const alvo: P2 = [156, 590], Q: Pose = { ...Z, mE: [-100, 168], mD: maoEm(R_ZE, Z.q, alvo) }, bo = Math.round(enche * (sopra ? 0.5 : t > 39 ? 0 : 1) * 4) / 4;
  const infla = (p: Pen, u: number) => { if (bo > 0) for (const s of [-1, 1]) { const E = elipse(300 + s * 30 * u, 300 + 20 * u, (12 + 8 * bo) * u, (10 + 7 * bo) * u); p.poly(E, PZE, 0); p.clip(E, () => p.dot(300 + s * 33 * u, 300 + 20 * u, 11 * u, "rgba(236,110,86,0.4)")); p.arc(300 + s * 30 * u, 300 + 20 * u, (12 + 8 * bo) * u, (10 + 7 * bo) * u, s > 0 ? -70 : 110, s > 0 ? 100 : 250, 3.4 * u); } if (sopra) for (const [a, l] of [[1.25, 40], [1.05, 46], [0.82, 38]]) p.stroke([[300 + (12 + Math.sin(a) * 9) * u, 300 + (24 + Math.cos(a) * 9) * u], [300 + (12 + Math.sin(a) * l) * u, 300 + (24 + Math.cos(a) * l) * u]], 2.6 * u, "#e8f2ff"); };
  const out: Sprite[] = [cravado("s33", t), deFrente("tonho", R_TONHO, P, { hE: "segura", hD: "segura" }, { pos: pt, larg: 900, topo: 90, tag: "f", g: { rosto: folhasT } }, t), deFrente("ze", on ? R_ZE : R_ZEL, Q, { hE: "punho", hD: "segura" }, { pos: pz1, larg: 900, topo: 90, tag: `${on ? 1 : 0}|${bo}|${sopra ? 1 : 0}`, g: { rosto: infla, naD: (p, m) => lampiaoMao(p, m.D, 0, on) } }, t)];
  if (on) out.push(brilhoLamp("ze_br", doCartao(cam, pz1, [alvo[0], alvo[1] - LAMP_Y], GENTE, 0.05), GENTE * 1.3, sopra ? 0.5 : 1));
  return out;
};

// ---------------- s34–s38: as duas mãozinhas (mão de criança, pele marrom); nada de cabelo, pé nem rosto
const PM = "#b27a50", LM = "#120a14";
const MZ = (tipo: MaoG["tipo"], x: Partial<MaoG> = {}): MaoG => ({ tipo, pele: PM, braco: 760, linha: LM, ...x });
const EM = 0.76; // escala da mão de criança
/** braço que vai da mão (palma em `c`) até o ponto `al` do cartão, seja qual for o giro da mão */
const ate = (c: P2, ang: number, esp: boolean, al: P2): { cot: number; braco: number } => { const a = rad(-ang), dx = al[0] - c[0], dy = al[1] - c[1], x = (dx * Math.cos(a) - dy * Math.sin(a)) / (esp ? -EM : EM) - 120, y = (dx * Math.sin(a) + dy * Math.cos(a)) / EM - 34; return { cot: (Math.atan2(y, x) * 180) / Math.PI, braco: Math.hypot(x, y) }; };
/** só o que entra no buraco preto some, aos poucos: apaga em volta de `c` (tudo até ra, nada depois de rb) */
const entraNoPreto = (p: Pen, c: P2, ra: number, rb: number, W: number, H: number) => { const g = p.g; g.save(); g.globalCompositeOperation = "destination-out"; const a = g.createRadialGradient(c[0], c[1], ra, c[0], c[1], rb); a.addColorStop(0, "rgba(0,0,0,1)"); a.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = a; g.fillRect(0, 0, W, H); g.restore(); };
const RN = NOVELO_R / UN_NOV, GW = 3300, GH = 1700, GC: P2 = [560, 850]; // cartão comprido: cabe o braço até o buraco da moita
const BURACO: V3 = [2.2, 0.36, 0.0]; // meio do preto da moita da direita
/** as duas mãos vindo do buraco: de = quanto falta para encostar (m), ap = apalpa, ag = agarra. O braço vai até dentro do preto e só ali some */
const duasDaDireita = (cam: V3, dx: number, bola: V3, de: number, ap: number, ag: number, extra = 0): Sprite[] => {
  const q = r2(ag, 1 / 5), a = r2(ap, 1 / 5), at: V3 = [bola[0] + de, bola[1], bola[2]], f1 = naLinha(cam, at, UN_NOV, FR - 0.06), f2 = naLinha(cam, at, UN_NOV, FR + 0.1), op = Math.round(cl(extra) * 10) / 10;
  const B = noCartao(cam, [BURACO[0] + dx, BURACO[1], BURACO[2]], at, UN_NOV), al = (dy: number): P2 => [Math.max(GC[0] + 420, r2(GC[0] + B[0], 20)), r2(GC[1] - B[1], 20) + dy], a1 = al(-70), a2 = al(80), perto = r2(cl((a1[0] - GC[0] - 420) / 900), 0.1);
  const um = (id: string, key: string, f: { pos: V3; un: number }, c: P2, ang: number, alvo: P2): Sprite => ({ id, key: `${key}|${q}|${a}|${alvo[0]}|${alvo[1]}`, w: GW, h: GH, pe: GC, un: f.un, pos: f.pos, sombra: 0, aceso: true, opac: 1 - op, draw: (p) => { maoGrande(p, c, EM, ang, false, MZ(q > 0.5 ? "agarra" : "palma", ate(c, ang, false, alvo))); banho(p, "rgba(34,40,92,0.1)", GW, GH); luar(p, [GC[0], GC[1] - 330], 760, GW, GH); const g = p.g, s = g.createLinearGradient(GC[0] + 330, 0, alvo[0], 0); s.addColorStop(0, "rgba(10,8,26,0)"); s.addColorStop(1, "rgba(10,8,26,0.72)"); g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = s; g.fillRect(0, 0, GW, GH); g.restore(); entraNoPreto(p, alvo, 150 + 60 * perto, 480 + 260 * perto, GW, GH); } });
  // a de trás vai por cima da bola; a da frente abraça o lado de cá
  return [um("mz_t", "t", f1, [GC[0] + 60 - 20 * q, GC[1] - RN - 22 + 20 * q - 60 * a], 12 - 26 * q + 16 * a, a1), um("mz_f", "f", f2, [GC[0] + RN + 6 - 30 * q, GC[1] + 46 + 34 * (1 - a) * (1 - q)], -6 - 10 * a + 8 * q, a2)];
};
const s34 = (t: number): Sprite[] => {
  const cam = camera("s34", t), N = novelo(t)!, B: V3 = [N.pos[0], NOVELO_R, N.pos[2]], out = noChao(cam, B, (N.giro * 180) / Math.PI);
  if (t < 40.33) return out;
  const vem = mola((t - 40.35) / 0.16) * 0.55 + 0.45 * ss((t - 40.52) / 0.2), ap = t < T.pega ? 0.5 + 0.5 * onda(t, 5.5) : 0, ag = ss((t - T.pega + 0.05) / 0.08), [a, b] = duasDaDireita(cam, chegaMoita("s34"), B, mix(0.5, 0.0, vem), ap, ag); return [out[0], a, ...out.slice(1), b];
};
const s35 = (t: number): Sprite[] => {
  const N = novelo(Math.min(t, 42.49)) ?? { pos: [2.3, 0, -0.2] as V3, giro: 0 }, cam = camera("s35", t), B: V3 = [N.pos[0], NOVELO_R, N.pos[2]], some = ramp(N.pos[0], 1.42, 1.74), tr = 0.02 * onda(t, 6) * (t > 41.3 && t < 42.1 ? 1 : 0); if (some >= 1) return [];
  const [a, b] = duasDaDireita(cam, chegaMoita("s35"), [B[0] + tr, B[1], B[2]], 0, 0, 1, some), out = noChao(cam, B, (N.giro * 180) / Math.PI, { opac: some > 0.02 ? 1 - Math.round(some * 10) / 10 : undefined }, 1 - some); return [...out.slice(0, -1), a, out[out.length - 1], b];
};
/** no escuro, de frente: as mãos dos dois lados da bola, os olhos atrás; o antebraço desce, o cotovelo dobra e tudo vira sombra até sair do quadro por baixo */
const EW = 2700, EH = 2900, EC: P2 = [1350, 900], SOMBRA = "8,10,30";
const noEscuro = (plano: string, t: number, B: V3, giro: number, mao: { g: number; cutuca?: number; tremor?: number; solo?: number }, o: Parameters<typeof olhos>[2], E: V3, un = 0.00062): Sprite[] => {
  const cam = camera(plano, t), G = r2(mao.g, 6), cu = r2(mao.cutuca ?? 0, 1 / 6), f0 = naLinha(cam, B, UN_NOV, 0.7), f1 = naLinha(cam, B, UN_NOV, 0.65), f2 = naLinha(cam, B, UN_NOV, 0.79), dx = RN + 4, H = (s: 1 | -1): P2 => { const a = rad(G), x = s * dx, y = 46; return [EC[0] + x * Math.cos(a) - y * Math.sin(a), EC[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const fim = (s: 1 | -1): P2 => [EC[0] + s * 560, EC[1] + 1900];
  const desenha = (parte: "tras" | "frente") => (p: Pen) => {
    const a1 = G * 0.8 - 6, a2 = G * 0.8 + 6, h1 = H(-1), h2 = H(1); maoGrande(p, h1, EM, a1, true, MZ("agarra", ate(h1, a1, true, fim(-1))), parte);
    if (cu > 0) { if (parte === "frente") { const c: P2 = [EC[0] + mix(330, 196, cu), EC[1] - 20 - 10 * cu]; maoGrande(p, c, EM, -10, false, MZ("aponta", ate(c, -10, false, fim(1)))); } } else maoGrande(p, h2, EM, a2, false, MZ("agarra", ate(h2, a2, false, fim(1))), parte);
    banho(p, "rgba(34,40,92,0.1)", EW, EH); luar(p, [EC[0], EC[1] - 330], 760, EW, EH); const g = p.g, s = g.createRadialGradient(EC[0], EC[1] - 60, 430, EC[0], EC[1] - 60, 1000); s.addColorStop(0, `rgba(${SOMBRA},0)`); s.addColorStop(0.6, `rgba(${SOMBRA},0.78)`); s.addColorStop(1, `rgba(${SOMBRA},1)`); g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = s; g.fillRect(0, 0, EW, EH); g.restore(); someNoEscuro(p, EC, 500, 790, EW, EH);
  };
  const cart = (id: string, key: string, f: { pos: V3; un: number }, parte: "tras" | "frente"): Sprite => ({ id, key, w: EW, h: EH, pe: EC, un: f.un, pos: f.pos, sombra: 0, aceso: true, draw: desenha(parte) });
  return [olhos("olhos", E, o, { un }), cart("mz_t", `T${G}|${cu > 0 ? 1 : 0}`, f1, "tras"), noveloSprite("novelo", f0.pos, NOVELO_R, giro, { aceso: true, esc: 0.16, un: f0.un }), cart("mz_f", `F${G}|${cu}`, f2, "frente")];
};
const BE: V3 = [1.3, 1.2, -1.22];
const pisq = (t: number, a: number) => (t > a && t < a + 0.09 ? 0.12 : 1);
const s36 = (t: number): Sprite[] => { const v = mola((t - 42.84) / 0.24), volta = 0.35 * ss((t - 43.3) / 0.2), g = -44 * (v - volta); return noEscuro("s36", t, [BE[0], BE[1] + 0.012 * onda(t, 0.9), BE[2]], 2.1 * g, { g }, { ab: 0.86 * ramp(t, 42.5, 42.62) * pisq(t, 43.32), olhar: [mix(0, -0.7, v) + 0.6 * volta, 0.75] }, [BE[0] - 0.05 * v, BE[1] + 0.315 + 0.012 * onda(t, 0.9), -1.42]); };
const s37 = (t: number): Sprite[] => { const v = mola((t - 43.78) / 0.24), cu = t < 44.08 ? 0 : 0.5 + 0.5 * Math.sin((t - 44.1) * 17), perto = ss((t - 44.0) / 0.3); return noEscuro("s37", t, [BE[0], BE[1] - 0.01 + 0.02 * Math.sin(Math.PI * cl((t - 43.78) / 0.24)), BE[2]], -58 + 180 * v, { g: 40 * v * (1 - ss((t - 43.98) / 0.12)), cutuca: t > 44.06 ? Math.max(0.15, cu) : 0 }, { ab: 1 * pisq(t, 43.7), olhar: [0.25, 0.9] }, [BE[0] + 0.01, BE[1] + mix(0.325, 0.29, perto), -1.42], mix(0.00062, 0.00074, perto)); };
const s38 = (t: number): Sprite[] => {
  const v = ss((t - 44.47) / 0.22), sac = t > 44.84 && t < 45.2 ? 1 : 0, sx = 0.028 * sac * onda(t, 7.5), B: V3 = [BE[0] + mix(0, 0.12, v) + sx, BE[1] + mix(0, 0.12, v) + 0.01 * sac * onda(t, 15), BE[2]], conf = ss((t - 44.98) / 0.14);
  return noEscuro("s38", t, B, 124 + 40 * v + 14 * sac * onda(t, 7.5), { g: -16 * v }, { ab: mix(0.95, 0.62, conf) * pisq(t, 44.72), conf, olhar: [mix(0.2, 0.75, v) * (1 - conf * 0.7), mix(0.6, -0.1, v)] }, [BE[0] - 0.09 * v - 0.3 * sx, BE[1] + mix(0.3, 0.352, v), -1.42], 0.0007);
};

// ---------------- s39: agachados atrás da raiz, segurando o riso; "vamos"
const s39 = (t: number): Sprite[] => {
  const d = doze(t), ri = Math.abs(onda(t, 3.4)), P = seq(d, { f: K.preso, vira: 0.35, tr: 4, cb: -3, mE: [-40, 26], mD: [36, 20], fE: true, fD: true }, [[45.62, 45.74, { f: K.preso2, cb: 6 }, "b"], [45.86, 46.0, { f: olha(K.fininho, -0.7, 0), vira: -0.5, cb: 0 }, "b"]]), Z = seq(d, { f: olha(K.vamos, 0.9, 0), vira: 0.5, tr: 3, mE: [-96, 150], mD: [104, 140], fE: true, fD: true }, [[45.55, 45.68, { f: olha(K.vamos, 0.4, 0), cb: 5 }], [45.74, 45.88, { mE: [-134, -4], vira: -0.2, tr: -5, cb: -5 }, "b"], [45.92, 46.0, { mE: [-156, -16] }], [46.0, 46.08, { mE: [-132, -4] }]]);
  P.q = [0, 34 + 10 * ri]; Z.q = [0, 74]; P.mD[1] -= 0; for (const A of [P, Z]) A.pe = [[-44, 0], [44, 0]];
  return [deFrente("tonho", R_TONHO, P, { hE: "palma", hD: "palma", gE: 20, gD: -20 }, { pos: [-1.1, 0, 0.06], larg: 900, tag: "f", g: { rosto: folhasT } }, t), deFrente("ze", R_ZEL, Z, { hE: t > 45.7 ? "aponta" : "punho", hD: "punho", gE: t > 45.7 ? 10 : 0 }, { pos: [-1.6, 0, 0.12], larg: 900 }, t)];
};
// s41: de fininho, na ponta do pé, para a esquerda
const s41 = (t: number): Sprite[] => {
  const u = cl((t - 47.4) / 1.4), um = (id: "ze" | "tonho", R: Roupa, x0: number, x1: number, ini: number, f: Pose["f"], b: Partial<Pose>, tag: string, rosto?: (p: Pen, u: number) => void): Sprite => { const x = mix(x0, x1, u), { P: W, fase } = passada(x0 - x, GENTE, 72, 116, ini), s = Math.sin(fase * 6.283), P = pose({ ...W, f, tr: 13 + 3 * s, cb: 2 - 3 * s, ...b }); P.q = [0, 12 + 9 * Math.abs(s)]; P.pg = [Math.max(24, W.pg![0]), Math.max(24, W.pg![1])]; P.pe = W.pe!.map(([a, c]) => [a, c - 14]) as [P2, P2]; return deLado(id, R, P, { hE: id === "tonho" ? "aberta" : "aberta", hD: id === "tonho" ? "aponta" : "aberta", gD: id === "tonho" ? -14 : 30, gE: 30 }, { pos: [x, 0, id === "ze" ? 0.33 : 0.27], esp: true, topo: 90, tag, g: { rosto } }, t); };
  return [cravado("s41", t), um("tonho", R_TONHO, -2.3, -2.95, 0.45, K.fininho, { mD: [104, -56], mE: [60, 90] }, "f", (p, w) => grudadas(p, [[300 - 14 * w, 300 - 45 * w, -24, 26], [300 + 26 * w, 300 - 33 * w, 32, 20], [300 - 40 * w, 300 - 20 * w, 70, 20]])), um("ze", R_ZEL, -3.05, -3.7, 0, K.finZe, { mD: [96, 70], mE: [70, 40] }, "")];
};
// s42: para, vira a cabeça para a direita (49,3) e o olho arregala (49,55)
const s42 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.finZe, -0.8, 0), vira: -0.8, tr: -7, q: [0, 10], mE: [-120, 60], mD: [96, 84], fE: true, fD: true }, [[48.9, 49.1, { tr: 0, q: [0, 0], f: olha(K.alerta, -0.4, 0), mE: [-110, 130], mD: [106, 140] }], [49.16, 49.28, { f: olha(K.alerta, 1, 0), cb: 4 }], [49.3, 49.46, { vira: 0.85, cb: -3, tr: 3 }, "b"], [49.54, 49.64, { f: olha(K.viu, 1, 0), q: [-6, -18], tr: -6, cb: -4, hat: [0, -34, -8], mE: [-134, 30], mD: [130, 24] }, "b"], [49.68, 49.86, { hat: [0, 0, 0], q: [-6, 4] }, "b"]]);
  if (t > 49.7) P.tr += 0.5 * onda(d, 5); return [cravado("s42", t), deFrente("ze", R_ZEL, P, { hE: t > 49.56 || t < 49 ? "aberta" : "punho", hD: t > 49.56 || t < 49 ? "aberta" : "punho" }, { pos: [-3.2, 0, 0.3], larg: 1000, topo: 130 }, t)];
};
// s45: o Tonho lá atrás seguindo o rastro ao contrário (o menino está em elenco_menino)
export const tonho45 = (t: number): Sprite[] => {
  const x = tonhoX(t), { P: W } = passada(x, GENTE, 74, 30), P = pose({ ...W, f: F("dot", [-6, -4], "smile", { olhar: [0.7, 0.9] }), tr: 15, cb: 6 + 3 * onda(doze(t), 1.2), mE: [110, 190] }); P.q = [-10, 40]; return comLamp("s45", deLado, "tonho", R_TONHO, P, { hE: "aponta", gE: 30 }, { pos: [x, 0, -0.69], topo: 90 }, t, [226, 486], 0.8, 6 * onda(t, 1.4));
};
// s46: o Tonho olha o próprio pé e dá um tapa na testa (55,75); o Zé ri
const s46 = (t: number): Sprite[] => {
  const d = t > 55.6 && t < 55.9 ? t : doze(t), tp = pulso(t, 55.75, 0.05, 8), P = seq(d, { f: K.pePasmo, vira: -0.1, cb: 9, tr: 3, q: [0, 6], mE: [-92, 118], mD: [128, 70], fD: true, fE: true, pe: [[0, 0], [22, -26]], pg: [0, -16] }, [[55.56, 55.65, { mD: [196, -90], cb: -4, f: K.pePasmo, pe: [[0, 0], [10, 0]], pg: [0, 0] }, "s"], [55.66, 55.74, { mD: [40, -176], cb: 13, tr: -5, f: K.burro, q: [0, 26], hat: [0, -12, -5] }, "i"], [55.78, 55.94, { cb: 6, q: [0, 12], tr: 3 }, "b"], [56.06, 56.24, { mD: [30, -150], cb: 11, f: F("lid", [-7, 3], "torta", { ba: 1 }) }]]);
  const r = Math.abs(onda(t, 2.6)), Z = seq(d, { f: olha(K.risada, 0.6, 0.3), vira: 0.4, tr: -3, cb: -4, mE: [-70, 150], mD: [66, 150], fE: true, fD: true }, [[55.74, 55.86, { f: K.riso, cb: -13, tr: -6 }, "b"]]); void tp;
  const ft = naLinha(camera("s46", t), [-0.52, 0, 0.14], GENTE, 0.34); // à frente do clarão do lampião (z 0,33), do mesmo tamanho na tela
  return [deFrente("ze", R_ZEM, soma(Z, { q: [0, 14 * r], cb: 7 * r }), { hE: "palma", hD: "palma", gE: -40, gD: 40 }, { pos: [-1.06, 0, 0.1], larg: 900, topo: 100, sombra: 0.32 }, t), deFrente("tonho", TONHO_L, P, { hE: "segura", hD: "palma", gD: t > 55.67 ? -20 : 0 }, { pos: ft.pos, un: ft.un, sombra: 0, larg: 1000, topo: 120, tag: "f", g: { rosto: (p, u) => grudadas(p, [[300 - 30 * u, 300 - 44 * u, -40, 28]]), naE: (p, m) => lampiaoMao(p, m.E, 0, true) } }, t), brilhoLamp("to_br", doCartao(camera("s46", t), ft.pos, [P.q[0] - 92, 975 - medidas(R_TONHO).omb - P.q[1] - 118 - LAMP_Y], ft.un, -0.05), ft.un * 0.95, 0.4)];
};
void INK; void suave; void folhinha; void emDois; void vivo;
export const NOITE: Lista = { s22, s23, s24, s26, s27, s28, s29, s30, s31, s32, s33, s34, s35, s36, s37, s38, s39, s41, s42, s45: tonho45, s46 };
