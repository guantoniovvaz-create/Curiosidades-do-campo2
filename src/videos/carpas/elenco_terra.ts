// ATUAÇÃO DAS PESSOAS (e da vaca), plano por plano, no segundo t. Quem fica atrás da cerca tem a parte de baixo tampada por ela, que é 3D.
import { Sprite, V3 } from "./contrato";
import { CHAO, COPO, DEQUE, DUR, T } from "./trajetos";
import { P2, Pose, Rosto, cabeca, curva, seq, soma } from "../mundoSaci/elenco_corpo";
import { C, Cfg, M0, Mais, R_CRIADOR, R_MENINO, R_MULHER, R_TONHO, R_VELHO, R_ZE, Roupa, gente, mao, maoMundo, maoPara, pose } from "./elenco_gente";
import { CAPIM_COR, copo, feixe2d, feixeSprite, folha, lascas, vaca } from "./elenco_coisas";
import { CAPIM, NADA, peixe } from "./elenco_peixe";
import { INK, Pen } from "../pisa/toon";
import { suave, tubo } from "../mundoBoi/elenco_bichos";
import { Lista } from "./elenco_agua";
import { GENTE, camera, cara, cl, doze, eo, fala, mix, naLinha, onda, passo, pulso, pz, ramp, ss, vivo } from "./elenco_util";

const FX = 0.0022; // metros por unidade do feixe nos braços (1,5 m de ponta a ponta)
const chega = (P: Pose, x: number, olho = 0): Pose => ({ ...P, lid: Math.max(P.lid, olho, x) });
/** pessoa pronta: piscada, respiração e pose */
const alguem = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number): Sprite => gente(id, R, chega(P, pz(t, R.sem)), x, { sy: vivo(t, R.sem), ...c });
/** corpo e braços em dois cartões, com uma coisa no meio (feixe, régua da cerca, copo) */
const emDois = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number, cam: V3, perto: number): [Sprite, Sprite] => { const f = naLinha(cam, c.pos, c.un ?? GENTE, perto); return [alguem(id, R, P, { ...x, so: "corpo" }, c, t), alguem(`${id}_b`, R, P, { ...x, so: "bracos" }, { ...c, pos: f.pos, un: f.un }, t)]; };
/** rosto falando: `v` = abertura da boca da voz */
const falando = (f: Rosto, v: number): Rosto => (v < 0.1 ? cara(f, { b: "o", bk: 0.7, ba: 0.6 }) : v < 0.5 ? cara(f, { b: "o", bk: 0.9 + 0.4 * v }) : cara(f, { b: "O", bk: 0.8 + 0.35 * v, ba: Math.min(1, v) }));
const olha = (f: Rosto, x: number, y: number) => cara(f, { olhar: [x, y] });

// ---------------- a roda de gente na beira: s01 (w = 0..1,5) e s28 (w = -1,78..0), a mesma função
const caixote = (p: Pen) => { for (const [x, y, w, h] of [[-128, 975, 256, 150]] as const) { const X = 350 + x; p.poly([[X, y], [X + w, y], [X + w - 6, y + h], [X + 6, y + h]], "#b98650", 9); for (const k of [0.33, 0.66]) p.stroke([[X + 6, y + h * k], [X + w - 6, y + h * k]], 6, "#7a5230"); for (const s of [22, w - 22]) { p.stroke([[X + s, y + 6], [X + s, y + h - 6]], 26, "#9a6c3c"); p.dot(X + s, y + 26, 5); p.dot(X + s, y + h - 26, 5); } p.poly([[X, y], [X + w, y], [X + w - 6, y + h], [X + 6, y + h]], null, 9); } };
const corre = (w: number, a: number, b: number) => { const k = cl((w - a) / (b - a)); return { k, x: 1 - Math.pow(1 - k, 1.5), anda: k > 0 && k < 1 }; };
const povo = (w: number, t: number): Sprite[] => {
  const d = doze(w), z = -3.1, sus = pulso(d, 0.35, 0.05, 5) * 0.6 + pulso(d, 0.95, 0.05, 3.2), out: Sprite[] = [], bal = (s: number) => 0.9 * onda(w, 0.55, s);
  const um = (id: string, R: Roupa, X: number, de: number, a: number, b: number, parado: Pose, m: Partial<Mais>, hz: number, y = CHAO, c: Partial<Cfg> = {}) => {
    const r = corre(w, a, b); if (w < a) return; const assenta = ss((d - b) / 0.2), lado = Math.sign(X - de), x = mix(de, X, r.x), f = d * hz;
    let P = parado, M = m, py = y;
    if (assenta < 1) { const c1 = pose({ ...passo(f, 92), f: C.uau, vira: 0.75 * lado, tr: 9 * lado, mE: [-118 + 40 * Math.cos(f * 6.283), 96 - 40 * Math.sin(f * 6.283)], mD: [118 - 40 * Math.cos(f * 6.283), 96 + 40 * Math.sin(f * 6.283)] }); P = seq(d, c1, [[b - 0.04, b + 0.2, { ...parado }, "b"]]); M = assenta < 0.4 ? {} : m; py = CHAO + (y - CHAO) * ss((w - b + 0.1) / 0.16) + (y > CHAO ? 0.3 * Math.sin(Math.PI * cl((w - b + 0.16) / 0.2)) : 0); }
    out.push(alguem(id, R, P, M, { pos: [x, py, z], rotZ: r.anda ? -0.05 * lado : 0, ...c }, w + 60));
  };
  const O: P2 = [0.55, 0.75];
  um("velho", R_VELHO, -1.2, -3.3, -1.75, -0.52, pose({ f: olha(sus > 0.4 ? C.uau : C.queixoCaido, 0.9, 0.7), vira: 0.55, tr: 3 + 2 * sus + bal(0.1), cb: 4 - 9 * sus, q: [0, -10 * sus], mE: [-86, 190], mD: [96, -58 - 34 * sus], fD: true }), { hD: "aberta", gD: -60 }, 2.3);
  um("mulher", R_MULHER, -0.65, -2.8, -1.7, -0.62, pose({ f: olha(sus > 0.4 ? C.boba : C.pasma, 0.7, 0.75), vira: 0.4, tr: -1 + bal(0.4), cb: 3 + 7 * sus, q: [0, -8 * sus], mE: [-62, -44], mD: [66, -42], fE: true, fD: true }), { hE: "palma", hD: "palma", gE: 22, gD: -22 }, 2.6);
  um("menino", R_MENINO, -0.24, -2.3, -1.55, -0.46, pose({ f: olha(C.uau, 0.45, 0.8), vira: 0.25, tr: 2 * onda(d, 1.1, 0.2), cb: 4 - 8 * sus, q: [0, -26 * sus], mE: [-128, 10 - 60 * sus], mD: [128, 16 - 60 * sus] }), { hE: "aberta", hD: "aberta", gE: -30, gD: 30 }, 3.1, CHAO + 0.2, w > -0.5 ? { baixo: 170, tag: "cx", g: { tras: caixote } } : {});
  um("ze", R_ZE, 0.4, 2.5, -1.6, -0.68, pose({ f: olha(sus > 0.55 ? C.queixoCaido : C.pasma, -0.35, 0.85), vira: -0.25, tr: -2 + bal(0.7), cb: -5 + 8 * sus, q: [0, -8 * sus], mE: [-112, 176], mD: [104, -96 - 14 * sus], fD: true, hat: [0, -4 - 12 * sus, 6 + 8 * sus] }), { hD: "segura", gD: -70 }, 2.5);
  // o Tonho chama com o braço inteiro e, no fim, aponta o peixe, todo dono da festa
  const aponta: Partial<Pose> = { f: olha(C.dono, -0.7, 0.5), vira: -0.55, tr: 4, cb: -3, q: [0, 0], mE: [-214, 204], mD: [104, 158] }, on = onda(d, 1.75), P = w < 0
    ? seq(d, { f: C.chama, vira: -0.4, tr: 2, mE: [-172 - 30 * on, -150 - 70 * Math.cos(d * 1.75 * 6.283)], mD: [112, 150], fE: true, cb: -4 + 5 * on, q: [0, -8 * Math.abs(on)] }, [[-0.62, -0.34, { ...aponta, fE: false }, "b"]])
    : seq(d, { ...BASE1, ...aponta }, [[0.26, 0.36, { q: [0, -14], mE: [-236, 222], tr: 8 }, "o"], [0.38, 0.62, { q: [0, 0], mE: [-214, 204], tr: 4 }], [0.7, 0.84, { f: olha(C.dono, 0.6, 0.0), vira: 0.2, cb: 4 }], [0.88, 0.98, { f: olha(C.orgulho, 0, 0), q: [0, -18], mE: [-240, 226], tr: 10, vira: -0.3 }, "o"], [1.0, 1.3, { q: [0, 0], mE: [-214, 204], tr: 4 }, "b"]]);
  out.push(alguem("tonho", R_TONHO, soma(P, { tr: bal(0.2) }), { hE: w < -0.5 ? "aberta" : "aponta", hD: "punho" }, { pos: [1.05, CHAO, -2.5], larg: 760 }, w + 60)); void t; return out;
};
const BASE1 = pose({});

// s03 (3,1–4,45): o Zé recua, gira e joga o feixe maior que ele; solta em 3,8
const joga = (id: string, R: Roupa, t: number, C0: V3, pos: V3, P: Pose, x: Partial<Mais>, solta: number, alvo: V3, dur: number, ang: (t: number) => number, sem: number, onde?: V3, atras = false): Sprite[] => {
  const [corpo, bracos] = emDois(id, R, P, x, { pos, larg: 900, topo: 120 }, t, C0, 0.12), d = doze(t), meio = onde ?? maoMundo(R, P, pos, "meio"), out: Sprite[] = [corpo];
  if (t < solta) { const f = naLinha(C0, meio, FX, atras ? -0.06 : 0.06); out.push(feixeSprite("feixe", f.pos, f.un, ang(d), 0.7 * onda(t, 1.6))); out.push(bracos); return out; }
  const k = (t - solta) / dur; out.push(bracos); if (k < 1) { const p: V3 = [mix(meio[0], alvo[0], k), mix(meio[1], alvo[1], k) + 0.62 * 4 * k * (1 - k) * 0.5, mix(meio[2], alvo[2], k)]; out.push(feixeSprite("feixe", p, FX, ang(solta) - 4.6 * k, 1), lascas("lasca", [mix(meio[0], alvo[0], k * 0.45), meio[1] + 0.05, pos[2] + 0.1], 0.0011, k, sem)); }
  return out;
};
const s03 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [2.0, DEQUE, -0.8], tr = onda(t, 9) * 1.2;
  const P = seq(d, { f: C.manso, vira: -0.3, tr: -3, q: [0, 10], mE: [-84, 150], mD: [92, 142], fE: true, fD: true, pe: [[-14, 0], [14, 0]] }, [
    [3.18, 3.46, { f: C.faz, vira: 0.65, tr: 15, cb: -6, q: [30, 44], mE: [36, 176], mD: [196, 96], pe: [[-40, 0], [26, 0]], hat: [0, 0, 4] }],
    [3.46, 3.58, { tr: 20, q: [40, 64], mE: [56, 182], mD: [212, 88] }],
    [3.58, 3.75, { f: C.solta, vira: -0.8, tr: -15, cb: 5, q: [-46, 8], mE: [-262, 44], mD: [-122, 64], pe: [[-62, 0], [40, -26]], pg: [0, 20], hat: [0, -14, -9] }, "i"],
    [3.75, 3.92, { tr: -23, q: [-58, 26], mE: [-346, -30], mD: [-236, -8], pe: [[-66, 0], [58, -44]] }, "o"],
    [4.0, 4.3, { f: C.contente, vira: -0.55, tr: -3, cb: 3, q: [-10, 0], mE: [-96, 172], mD: [100, 168], pe: [[-22, 0], [18, 0]], pg: [0, 0], hat: [0, 0, 0] }, "b"],
  ]);
  return joga("ze", R_ZE, t, camera("s03", t), pos, t > 3.18 && t < 3.6 ? soma(P, { tr }) : P, { hE: t < 3.8 ? "segura" : t < 4.05 ? "aberta" : "punho", hD: t < 3.8 ? "segura" : t < 4.05 ? "aberta" : "punho" }, 3.8, [-0.9, 1.0, -0.75], 0.62, (q) => (q < 3.18 ? 0.05 : mix(0.05, 0.5, ss((q - 3.18) / 0.28)) - 1.0 * Math.pow(cl((q - 3.58) / 0.17), 2)), 3);
};

// ---------------- o Tonho na cerca
const TX = -0.52, POS_T: V3 = [TX, CHAO, -3.1];
const naRegua = (q: P2, x: number, em = POS_T): P2 => maoPara(R_TONHO, q, em, [x, 1.255]);
// s05: gargalha debruçado; tapas na régua em 5,40 · 5,62 · 5,84
const TAPAS = [5.4, 5.62, 5.84];
const s05 = (t: number): Sprite[] => {
  const d = doze(t), r = Math.abs(onda(t, 2.3)), q: P2 = [8 * onda(d, 1.1), 34 + 14 * r], up = TAPAS.reduce((s, p) => Math.max(s, t < p ? ramp(t, p - 0.17, p - 0.08) * (1 - Math.pow(cl((t - p + 0.08) / 0.08), 2)) : 0), 0), bate = TAPAS.reduce((s, p) => s + pulso(t, p, 0.03, 12), 0);
  const P = pose({ f: t < 5.3 ? C.gargalha : onda(t, 0.95, 0.1) > 0.2 ? C.semAr : C.gargalha, tr: 4 * onda(d, 1.15), cb: -13 + 9 * r + 4 * bate, cd: [0, 6 * r], q, vira: 0.15, mE: naRegua(q, TX - 0.25), mD: [150, naRegua(q, 0)[1] - 150 * up], fE: true, fD: true });
  return emDois("tonho", R_TONHO, P, { hE: "segura", hD: "palma", gE: -30, gD: up > 0.5 ? -10 : 45 }, { pos: POS_T, sy: 1 - 0.02 * r }, t, camera("s05", t), 0.52);
};
// s06: "Vai criar peixe ou vaca?" com chifre nos dedos; a vaca brota em 6,95 e olha para ele
const VACA: V3 = [0.245, CHAO, -3.16], POS_6: V3 = [-0.37, CHAO, -3.1];
const s06 = (t: number): Sprite[] => {
  const d = doze(t), v = fala(1, t, 6.01, 7.47), q: P2 = [0, 30], ri = t < 6.0 ? Math.abs(onda(t, 2.3)) : 0, eD = naRegua(q, POS_6[0] + 0.26, POS_6), chif = ramp(t, 6.78, 6.94);
  let P = seq(d, { f: C.gargalha, vira: 0.1, tr: 0, cb: -8, q, mE: naRegua(q, POS_6[0] - 0.24, POS_6), mD: eD, fE: true, fD: true }, [
    [5.98, 6.1, { f: C.deboche, vira: 0.55, cb: 3 }], [6.16, 6.3, { mD: [168, 46], tr: 3, cb: -4 }, "b"], [6.42, 6.6, { mD: [176, 78], tr: -3, cb: 5 }],
    [6.72, 6.94, { mE: [-128, -168], mD: [128, -168], tr: 0, cb: 0, vira: 0.2, q: [0, 18] }, "b"], [7.0, 7.1, { q: [0, 34], cb: 7 }, "o"], [7.12, 7.3, { q: [0, 20], cb: -6 }], [7.46, 7.56, { f: olha(C.ue, 1, -0.1), vira: 0.75, cb: 2, tr: -5, mE: [-128, -150], mD: [124, -150] }, "b"],
  ]);
  if (v > 0 || (t >= 6.01 && t < 7.45)) P = { ...P, f: falando(cara(C.deboche, { olhar: [0.3, 0] }), v) };
  P = soma(P, { q: [0, 12 * ri], cb: t > 6.95 && t < 7.4 ? 5 * onda(d, 3) : 0 });
  const [corpo, bracos] = emDois("tonho", R_TONHO, P, { hE: chif > 0.4 ? "chifre" : "segura", hD: chif > 0.4 ? "chifre" : t > 6.14 ? "aberta" : "segura", gE: chif > 0.4 ? 0 : -30, gD: chif > 0.4 ? 0 : t > 6.14 ? -10 : 30 }, { pos: POS_6, topo: 120 }, t, camera("s06", t), 0.52), out = [corpo, bracos];
  if (t > 6.9) { const k = cl((t - 6.92) / 0.3), s = seqMola(k); out.unshift(vaca("vaca", { masca: t > 7.2 ? onda(t, 1.7) : 0, lid: t > 7.52 && t < 7.6 ? 1 : 0.34, olhar: t < 7.2 ? [0, 0] : [-1, 0], vira: -0.75 * ss((t - 7.18) / 0.16), ore: onda(t, 1.3), feno: true }, [VACA[0], VACA[1] - 1.5 * (1 - s), VACA[2]], 0.001, { sy: 1 + 0.05 * Math.sin(k * 9) * (1 - k) })); }
  return out;
};
const seqMola = (k: number) => (k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2));
// s07: lá atrás, o Tonho ainda ri e o Zé, calmo, de braço cruzado na beira
const s07 = (t: number): Sprite[] => {
  const d = doze(t), r = Math.abs(onda(t, 2.1)), q: P2 = [0, 26 + 12 * r], para = ss((t - 8.95) / 0.2), PT = pose({ f: para > 0.5 ? olha(C.murcha1, 0.6, 0.7) : C.gargalha, vira: 0.3, tr: 3 * onda(d, 1.05) * (1 - para), cb: mix(-10 + 9 * r, 7, para), q: [0, mix(q[1], 34, para)], mE: [-126, 96], mD: [126, 96], fE: true, fD: true });
  const b = emDois("tonho", R_TONHO, { ...PT, mE: naRegua(PT.q, TX - 0.24), mD: naRegua(PT.q, TX + 0.24) }, { hE: "segura", hD: "segura", gE: -30, gD: 30 }, { pos: POS_T }, t, camera("s07", t), 0.48);
  const Z = seq(d, { f: olha(C.manso, -0.6, 0.6), vira: -0.35, tr: -1, mE: [42, 96], mD: [-38, 82], fE: true, fD: true, cb: -2 }, [[8.3, 8.5, { f: olha(C.calmo, 0, 0), cb: 4 }], [8.9, 9.05, { f: olha(C.sabe, -0.5, 0.5), cb: -5, q: [0, -6] }, "b"]]);
  return [...b, alguem("ze", R_ZE, soma(Z, { tr: onda(t, 0.4) }), { hE: "punho", hD: "punho" }, { pos: [1.08, CHAO, -2.5] }, t)];
};
// s09: deitado na beira, com a cara por cima da água: o riso murcha e o olho arregala em 11,25
const s09 = (t: number): Sprite[] => {
  const d = doze(t), e = pulso(t, 11.25, 0.05, 2.5), ri = 1 - ss((t - 10.6) / 0.25), f = t < 10.7 ? C.limpa : t < 10.93 ? C.murcha1 : t < 11.22 ? olha(C.murcha2, 0.5, 0.9) : olha(C.gelou, 0.45, 0.9), P = pose({ f, vira: 0.3, lid: pz(t, 7) });
  const cb = Math.round((mix(9, -4, ri) + 5 * onda(d, 1.2) * ri - 12 * e) / 3) * 3, hy = Math.round((mix(16, 10 * Math.abs(onda(d, 2.2)), ri) - 34 * e) / 4) * 4, F = JSON.stringify(P.f);
  return [{ id: "tonho", key: `deit|${cb}|${hy}|${P.lid}|${F}`, w: 760, h: 640, pe: [380, 340], ...naLinha(camera("s09", t), [0.06, CHAO, -2.16], 0.00186, 0.42), sombra: 0, draw: (p) => {
    const g = p.g, o = R_TONHO.o, X = 380, Y = 340, pn = o.pants; g.save(); g.translate(X, Y);
    // pernas lá para trás, costas e braços; as mãos agarram a beirada
    for (const s of [-1, 1]) { const q = tubo(curva([s * 46, -190], [s * 66, -236], [s * 78, -286], 10), () => 46); p.poly(q, pn, 9); const b = suave([[s * 58, -280], [s * 100, -284], [s * 104, -316], [s * 60, -318]]); p.poly(b, "#4a3430", 8); }
    const T = suave([[-104, -20], [-116, -96], [-92, -176], [0, -204], [92, -176], [116, -96], [104, -20], [0, 16]]); p.poly(T, o.jacket, 10); p.clip(T, () => { p.stroke(curva([0, -200], [6, -110], [0, 0]), 4, "#2c5288"); p.poly(suave([[30, -210], [130, -200], [130, 20], [60, 20]]), "rgba(40,30,90,0.22)", 0); p.poly([[-110, -206], [110, -206], [110, -176], [-110, -176]], "#33261c", 0); }); p.poly(T, null, 9.5);
    for (const s of [-1, 1]) { const c = curva([s * 92, -84], [s * 176, -96], [s * 196, -2], 14), q = tubo(c, (z) => 42 + 6 * z); p.poly(q, o.jacket, 9.5); p.clip(q, () => p.stroke(c.map(([x, y]) => [x + 9, y + 12] as P2), 18, "#2f5690")); p.poly(q, null, 9); mao(p, [s * 198, 16], 1.57 - s * 0.12, "palma", o.skin!, s); }
    g.save(); g.translate(8, 28 + hy); g.rotate((cb * Math.PI) / 180); g.translate(-300, -300); cabeca(p, o, P, 7); g.restore(); g.restore();
  } }];
};
// s12: na beira, o Tonho vê a água mudar; o Zé nem se abala
const s12 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(C.ue, 0.2, 0.9), vira: 0.1, tr: 2, cb: 7, mE: [-110, 170], mD: [110, 170] }, [[15.0, 15.15, { f: olha(C.pasma, 0, 1), q: [0, -14], cb: -4, mE: [-150, 90], mD: [150, 90] }, "b"], [15.42, 15.56, { f: olha(C.gelou, 0, 0.9), q: [0, 14], tr: -6, cb: -6, mE: [-130, -20], mD: [130, -20], pe: [[-26, 0], [30, 0]] }, "b"]]);
  const Z = seq(d, { f: olha(C.manso, -0.2, 0.9), vira: -0.1, mE: [-104, 176], mD: [104, 176], cb: 3 }, [[14.95, 15.1, { f: olha(C.calmo, 0, 0.4), cb: -3 }], [15.5, 15.66, { f: olha(C.sabe, -1, 0), vira: -0.6, cb: 5 }, "b"]]);
  return [alguem("tonho", R_TONHO, soma(P, { tr: t > 15.45 ? 1.6 * onda(d, 5) : 0 }), { hE: t > 15.0 ? "aberta" : "punho", hD: t > 15.0 ? "aberta" : "punho" }, { pos: [-0.42, CHAO, -2.5] }, t), alguem("ze", R_ZE, Z, {}, { pos: [0.93, CHAO, -2.5] }, t)];
};
// s13: "Acabou com o tanque!"
const s13 = (t: number): Sprite[] => {
  const d = doze(t), v = fala(4, t, 16.08, 17.17), P = seq(d, { f: C.gelou, tr: 0, q: [0, 20], mE: [-150, 40], mD: [150, 40], fE: true, fD: true }, [
    [15.95, 16.08, { f: C.desespero, mE: [-122, -196], mD: [122, -196], q: [0, -12], cb: -7 }, "b"], [16.36, 16.6, { tr: -7, cb: 8, vira: -0.4, q: [-14, 6] }], [16.68, 16.84, { tr: 6, cb: -8, vira: 0.35, q: [12, -10] }, "b"], [16.95, 17.12, { tr: 0, cb: -10, vira: 0, q: [0, 8] }, "b"]]);
  const f = v > 0 || (t >= 16.08 && t < 17.15) ? falando(cara(C.berro, { olhar: [t > 16.36 && t < 16.66 ? -0.5 : 0.1, t < 16.36 ? 0 : 0.6] }), v) : P.f;
  return [alguem("tonho", R_TONHO, soma({ ...P, f }, { tr: 1.3 * onda(d, 5.5) }), { hE: "aberta", hD: "aberta", gE: 48, gD: -48 }, { pos: [-0.5, CHAO, -2.5], topo: 120 }, 41.2)];
};

// ---------------- o copo
const talo = (k: number) => (p: Pen, u: number) => { const x = 300 - 7 * u, y = 300 + 26 * u, a = -0.42 + 0.16 * k, e: P2 = [x - Math.cos(a) * 58 * u * 0.9, y + Math.sin(a) * 58 * u * 0.9 + 6 * u]; p.stroke(curva([x, y], [(x + e[0]) / 2, (y + e[1]) / 2 - 4 * u], e, 8), 9); p.stroke(curva([x, y], [(x + e[0]) / 2, (y + e[1]) / 2 - 4 * u], e, 8), 4, "#9ccc4a"); for (let i = 0; i < 5; i++) { const q: P2 = [e[0] + 4 * u - i * 2.6 * u, e[1] + 1.2 * u - i * 1.6 * u]; p.ell(q[0], q[1], 3.6 * u, 2.4 * u, i % 2 ? "#d9b04a" : "#b98a30", 4); } };
// s14: de cócoras, colhe um copo da água verde e levanta
const s14 = (t: number): Sprite[] => {
  const d = doze(t), k = Math.round(onda(t, 1.4) * 3) / 3, gi = Math.round(((t * 0.5) % 1) * 10) / 10, n = Math.round(ramp(t, 17.14, 17.34) * 6) / 6;
  const P = seq(d, { f: olha(C.manso, -0.7, 0.8), vira: -0.6, tr: -17, cb: 2, q: [-16, 232], mE: [-150, 268], mD: [104, 176], pe: [[-34, 0], [40, 0]], fE: true, fD: true }, [
    [17.15, 17.3, { mE: [-158, 280], tr: -19 }], [17.36, 17.82, { f: olha(C.calmo, -0.4, 0), mE: [-150, 14], tr: -5, cb: -3, q: [0, 206] }, "b"], [17.88, 18.06, { f: olha(C.sabe, -0.5, 0), cb: 5, mE: [-146, -8] }]]);
  return [alguem("ze", R_ZE, P, { hE: "segura", hD: "punho", lado: false }, { pos: [1.95, DEQUE, -0.7], larg: 900, baixo: 160, tag: `c${n}|${gi}|${k}`, g: { rosto: talo(k), naE: (p, m) => { p.g.save(); p.g.translate(m.E[0] - 16, m.E[1] + 66); copo(p, 128, Math.max(0.04, n) * 0.92, gi, 0); if (n >= 1 && t < 17.95) for (const [x, y] of [[-30, 26], [22, 44], [-6, 78]]) { p.dot(x, y, 9); p.dot(x, y, 6, "#a8e04a"); } p.g.restore(); } } }, t)];
};
// s15: ergue o copo contra o sol, pisca um olho em 18,9; em 19,4 estende o copo para a câmera, que mergulha nele
const s15 = (t: number): Sprite[] => {
  const d = doze(t), C0 = camera("s15", t), pos: V3 = [1.9, DEQUE, -0.75], k = seqMola(cl((t - 18.24) / 0.34)), e = ss((t - 19.36) / 0.26), y = COPO[1] - 0.15 - 0.42 * (1 - k) + 0.004 * onda(t, 0.8), base: V3 = [mix(COPO[0] - 0.02 + 0.12 * (1 - k), 1.668, e), mix(y, 1.36, e), mix(COPO[2], -0.2, e)];
  // a mão vai aonde o copo está na tela: projeta o meio do copo no plano do Zé
  const D0 = Math.hypot(C0[0] - pos[0], C0[2] - pos[2]), D1 = Math.hypot(C0[0] - base[0], C0[2] - base[2]), r = D0 / D1, H: P2 = [C0[0] + (base[0] - C0[0]) * r + 0.075 * r, C0[1] + (base[1] + 0.06 - C0[1]) * r];
  const P0 = seq(d, { f: olha(C.calmo, -0.4, 0), vira: -0.45, tr: 1, cb: 3, mD: [106, 172], fE: true, fD: true }, [[18.36, 18.52, { f: olha(C.manso, -0.3, 0), cb: 4, vira: -0.2 }], [18.82, 18.92, { f: C.pisca, cb: 0, vira: 0.05 }, "b"], [19.22, 19.34, { f: olha(C.sabe, -1, 0.1), cb: 4, vira: -0.5 }]]), P = { ...P0, mE: maoPara(R_ZE, P0.q, pos, H) };
  const [corpo, bracos] = emDois("ze", R_ZE, P, { hE: "copo", hD: "punho" }, { pos, larg: 900, topo: 100 }, t, C0, mix(0.3, 0.72, e)), gi = Math.round(((t * 0.45) % 1) * 24) / 24;
  const vidro: Sprite = { id: "copo", key: `cp|${gi}`, w: 560, h: 690, pe: [280, 636], un: 0.0006, pos: base, sombra: 0, draw: (p) => { p.g.save(); p.g.translate(280, 610); copo(p, 480, 1, gi); p.g.restore(); } };
  return [corpo, vidro, bracos];
};

// ---------------- China
const maco = (p: Pen, L: number, e: number) => feixe2d(p, L / e, 0, e);
// s24: pequeno no dique, joga um punhado em 30,62
const s24 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [-1.2, 0.2, 1.0], solta = 30.62, tem = t < solta;
  const P = seq(d, { f: C.sereno, vira: 0.5, tr: 2, mE: [-70, 120], mD: [90, 96], fE: true, fD: true }, [[30.15, 30.42, { mD: [-30, 16], tr: -10, q: [-16, 14], vira: 0.1, f: C.sereno }], [30.46, 30.64, { mD: [214, -56], tr: 13, q: [24, 0], vira: 0.8, f: C.contente, pe: [[-10, 0], [34, 0]] }, "i"], [30.64, 30.8, { mD: [206, 40], tr: 16 }, "o"], [30.95, 31.25, { mD: [100, 130], tr: 2, q: [0, 0], pe: [[0, 0], [0, 0]] }, "b"]]);
  const out = [alguem("criador", R_CRIADOR, P, { hE: "segura", hD: tem ? "segura" : t < 30.95 ? "aberta" : "punho" }, { pos, larg: 900, topo: 130, sombra: 0, tag: tem ? "m" : "", g: { naE: (p, m) => { p.g.save(); p.g.translate(m.E[0], m.E[1]); p.g.rotate(-0.9); maco(p, 330, 0.62); p.g.restore(); }, naD: tem ? (p, m) => { p.g.save(); p.g.translate(m.D[0], m.D[1]); p.g.rotate(-0.4); for (let i = 0; i < 5; i++) folha(p, curva([-60, i * 6 - 12], [0, i * 6 - 18], [72, i * 11 - 20], 8), 16, CAPIM_COR[i], 6); p.g.restore(); } : undefined } }, t)], k = cl((t - solta) / 0.62);
  if (!tem && k < 1) for (const i of [0, 1, 2]) { const q = cl(k * (1 + 0.1 * i)); out.push(lascas(`lasca${i}`, [mix(-0.72, 0.35 + 0.35 * i, q), mix(1.35, 0.06, q) + 1.9 * q * (1 - q), 1.05 + 0.1 * i], 0.0013, 0.25 + 0.5 * k, 5 + i, 8)); }
  return out;
};
// s25: agachado, oferece o maço; a carpa põe a cabeça para fora e pega em 32,2
const s25 = (t: number): Sprite[] => {
  const d = doze(t), pega = 32.2, pos: V3 = [-0.34, 0.2, -0.1], sobe = seqMola(cl((t - 31.55) / 0.36)), desce = Math.pow(cl((t - 32.52) / 0.42), 1.6), come = cl((t - 32.24) / 0.5), j = pulso(t, pega, 0.05, 7), vai = ss((t - 31.62) / 0.36);
  const bp: V3 = [0.4 - 0.03 * j + 0.05 * desce, mix(-0.2, 0.5, sobe) + 0.03 * j - 0.62 * desce + 0.012 * onda(t, 0.9), 0.06], alvo: P2 = [mix(0.06, 0.25, vai), mix(0.82, 0.62, vai)], f0: V3 = [0.29, 0.6, 0];
  const P0 = seq(d, { f: C.sereno, vira: 0.5, tr: 6, cb: -2, q: [10, 200], mE: [-62, 178], pe: [[-34, 0], [36, 0]], fE: true, fD: true }, [[31.6, 31.95, { tr: 11, cb: -4, vira: 0.7, f: olha(C.sereno, 0.6, 0.5) }], [32.2, 32.34, { f: olha(C.contente, 0.6, 0.3), cb: 5 }, "b"], [32.4, 32.7, { tr: 6, cb: -2 }]]), volta = ss((t - 32.32) / 0.3), h = maoPara(R_CRIADOR, P0.q, pos, alvo), P = { ...P0, mD: [mix(h[0], h[0] - 40, volta), mix(h[1], h[1] - 70, volta)] as P2 };
  const C0 = camera("s25", t), [corpo, bracos] = emDois("criador", R_CRIADOR, P, { hE: "punho", hD: t < 32.24 ? "segura" : "aberta", gD: t < 32.24 ? 0 : -20, lado: true }, { pos, larg: 1000, topo: 130 }, t, C0, 0.12), naMao = maoMundo(R_CRIADOR, P, pos, "D");
  // o maço sai da mão e vai para a boca; encolhe conforme ela engole
  const out: Sprite[] = [corpo], q = Math.round((1 - 0.6 * come) * 8) / 8, m1: V3 = [bp[0] - 0.1 * q, bp[1] + 0.08 * q, 0.04], a1 = ss((t - pega) / 0.06), cm: V3 = [mix(naMao[0] + 0.04, m1[0], a1), mix(naMao[1] - 0.015, m1[1], a1), mix(-0.04, 0.04, a1)]; void f0;
  if (come < 1) out.push({ id: "maco", key: `mc|${q}`, w: 460, h: 320, pe: [230, 160], un: 0.00105 * (0.55 + 0.45 * q), pos: cm, rotZ: mix(-0.5, 0.75, a1) + 0.2 * j + 0.08 * come * onda(t, 4), sombra: 0, draw: (p) => { p.g.save(); p.g.translate(230, 160); feixe2d(p, 560, 0.5, 0.7); p.g.restore(); } });
  if (t > 31.5) { const un = 0.00115, linha = Math.round(bp[1] / un / 8) * 8, S = { ...NADA, yaw: 26, fase: Math.round((t * 1.1 * 16) % 16) / 16, amp: 0.4, peito: Math.round(4 * onda(t, 1.2)) / 4, ab: Math.round(6 * (t < pega ? 0.85 * ramp(t, 31.8, 32.05) : 0.25 * (1 - come))) / 6, sorri: 1, boch: Math.round(6 * 0.8 * come) / 6, olhar: [0.5, -0.1] as [number, number], feliz: t > 32.42 ? 0.9 : 0, sob: [0, 0] as [number, number] };
    if (linha > -40) out.push({ id: "capimc", key: `cc|${linha}|${JSON.stringify(S)}`, w: 900, h: 1100, pe: [330, 420], un, pos: bp, sombra: 0, draw: (p) => { const g = p.g; g.save(); g.translate(330, 420); g.beginPath(); g.rect(-400, -500, 1000, 500 + linha); g.clip(); g.save(); g.scale(-1, 1); g.rotate((-66 * Math.PI) / 180); peixe(p, CAPIM, S); g.restore(); g.restore(); const cx = 40 + 0.42 * Math.max(0, linha), rx = 130 + 0.16 * Math.max(0, linha); g.save(); g.translate(330, 420); for (const [k, w, c] of [[1, 13, INK], [1, 6, "#e8fbff"], [1.3, 5, "#e8fbff"]] as const) { g.beginPath(); g.ellipse(cx, linha, rx * k, 24 * k, 0, 0.05, Math.PI - 0.05); g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.stroke(); } g.restore(); } }); }
  out.push(bracos); return out;
};

// s27 (34,8–35,95): de peito estufado, feixe no ombro; recua em 35,3 e joga (solta em 35,7)
const s27 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [1.95, DEQUE, -0.8];
  const P = seq(d, { f: C.estufado, vira: -0.2, tr: -4, cb: -6, q: [0, -6], mE: [-108, 170], mD: [118, -62], fE: true, fD: true, pe: [[-20, 0], [20, 0]] }, [
    [34.9, 35.08, { f: C.orgulho, cb: 5, q: [0, -16] }, "b"], [35.12, 35.3, { f: olha(C.mira, -0.8, 0), vira: -0.5, mE: [-40, 150], mD: [130, 120], q: [0, 10], tr: 3 }], [35.32, 35.5, { f: C.faz, vira: 0.6, tr: 18, cb: -5, q: [38, 56], mE: [52, 178], mD: [210, 88], pe: [[-46, 0], [24, 0]] }],
    [35.5, 35.66, { f: C.limpa, vira: -0.8, tr: -15, cb: 4, q: [-46, 8], mE: [-262, 44], mD: [-122, 64], pe: [[-60, 0], [40, -26]], pg: [0, 20] }, "i"], [35.66, 35.83, { tr: -22, q: [-56, 22], mE: [-346, -30], mD: [-236, -8], pe: [[-64, 0], [56, -40]] }, "o"]]);
  // no ombro o feixe passa por trás da cabeça; em 35,2 desce para as mãos, já na frente do corpo
  const ombro = 1 - ss((t - 35.1) / 0.2), m = maoMundo(R_TONHO, P, pos, "meio"), S0: V3 = [pos[0] + (P.q[0] + 70) * GENTE, pos[1] + (975 - 408 - P.q[1]) * GENTE, pos[2]], c: V3 = [mix(m[0], S0[0], ombro), mix(m[1], S0[1], ombro), pos[2]];
  return joga("tonho", R_TONHO, t, camera("s27", t), pos, P, { hE: t < 35.14 ? "punho" : t < 35.7 ? "segura" : "aberta", hD: t < 35.7 ? "segura" : "aberta" }, 35.7, [-0.6, 1.0, -0.75], 0.46, (q) => mix(0.05, 0.16, ombro) + 0.45 * ss((q - 35.3) / 0.2) - 1.0 * Math.pow(cl((q - 35.5) / 0.16), 2), 9, c, ombro > 0.5);
};
export const TERRA: Lista = { s01: (t) => povo(t, t), s03, s05, s06, s07, s09, s12, s13, s14, s15, s24, s25, s27, s28: (t) => povo(t - DUR, t) };
void M0; void T; void eo;
