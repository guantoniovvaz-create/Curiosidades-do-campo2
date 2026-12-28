// ATUAÇÃO, parte 1 (s01–s21): o Tonho curioso, ganancioso, valente, com medo e perdido; o Zé com o feixinho.
import { INK, Pen } from "../pisa/toon";
import { CARA, curva, elipse, rad, seq, soma } from "../mundoSaci/elenco_corpo";
import { suave } from "../mundoBoi/elenco_bichos";
import { C, Cfg, F, Mais, P2, Pose, R_TONHO, R_ZE, Roupa, deFrente, deLado, emDois, maoEm, medidas, pose } from "./elenco_corpo";
import { LAMP_Y, brilhoLamp, carroca, faisca, feixinho, folhinha, grudadas, lampiaoMao, machado, olhos } from "./elenco_coisas";
import { GOLPES, MARCA, T, tonhoX } from "./trajetos";
import { GENTE, Lista, Sprite, V3, camera, cl, doze, eo, mix, mola, naLinha, noCartao, olha, onda, passada, pulso, ramp, ss } from "./elenco_util";

const g2 = (d: number) => (d * 180) / Math.PI;
/** ponto do cartão (unidades, x para a direita da tela, y para cima) → mundo, um tico na frente dele */
export const doCartao = (cam: V3, pos: V3, q: P2, un = GENTE, d = 0.02): V3 => { const y = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]); return naLinha(cam, [pos[0] + Math.cos(y) * q[0] * un, pos[1] + q[1] * un, pos[2] - Math.sin(y) * q[0] * un], un, d).pos; };
/** alguém com o lampião aceso na mão D em `alvo` (unidades do cartão, na direção para onde ele olha): pessoa + halo */
export const comLamp = (plano: string, fn: typeof deLado, id: string, R: Roupa, P0: Pose, x: Partial<Mais>, c: Cfg, t: number, alvo: P2, I = 1, bal = 0): Sprite[] => {
  const b = Math.round(bal / 3) * 3, P = { ...P0, mD: maoEm(R, P0.q, alvo) }, g = c.g ?? {}, cam = camera(plano, t), a = rad(b), s = c.esp ? -1 : 1;
  return [fn(id, R, P, { hD: "segura", ...x }, { larg: 900, ...c, tag: `${c.tag ?? ""}lp${b}`, g: { ...g, naD: (p, m) => { lampiaoMao(p, m.D, b, true); g.naD?.(p, m); } } }, t), brilhoLamp(`${id}_br`, doCartao(cam, c.pos, [s * (alvo[0] - Math.sin(a) * LAMP_Y), alvo[1] - Math.cos(a) * LAMP_Y], GENTE, 0.05), GENTE * 1.25, I)];
};
const pisca1 = (P: Pose, d: Partial<Pose>): Pose => ({ ...P, ...d });
/** suor voando para trás (lado): k = fase */
const suor = (k: number) => (p: Pen, u: number) => { for (const [i, z] of [0, 0.34, 0.68].entries()) { const q = (k + z) % 1, x = 300 - (18 + 44 * q) * u, y = 300 + (-26 + i * 12 - 16 * q + 34 * q * q) * u, r = 5 * u * (1 - 0.6 * q); p.poly(elipse(x, y, r * 1.3, r * 0.9, 0, 360, 24), "#9fdcff", 4); } };
const folhaBone = (n: number) => (p: Pen, u: number) => { grudadas(p, ([[300 - 14 * u, 300 - 45 * u, -24, 26], [300 + 26 * u, 300 - 33 * u, 32, 20], [300 - 40 * u, 300 - 20 * u, 70, 20]] as [number, number, number, number][]).slice(0, n)); };

// ---------------- caras
const K = {
  curioso: F("shock", [-6, -5], "o", { ro: 0.86, olhar: [0.6, 0.9] }), achando: F("dot", [-7, -4], "smile", { olhar: [0.7, 0.8] }), caido: F("lid", [-5, 3], "frown", { olhar: [0.4, 0.4] }),
  assobiaFeliz: F("happy", [-6, -4], "o"), ganancia: F(["lid", "happy"], [-2, -7, -6, -5], "smirk", { bk: 1.25 }), ganancia2: F(["happy", "lid"], [-6, -5, -2, -8], "grin", { ba: 0.8, bk: 1.05 }),
  maravilha: F("shock", [-9, -8], "queixo", { ro: 1.05, olhar: [0.2, -1], ba: 0.5, bk: 0.8 }), forca: F("squeeze", [6, -4], "teeth"), forcaLado: F("slit", [4, -5], "teeth"), treme: F("squeeze", [-6, 2], "wave"),
  gelo: F("shock", [-10, -7], "aperta", { ro: 1.14 }), escuta: F("shock", [-6, -9], "o", { ro: 1.0 }), susto: F("shock", [-10, -6], "queixo", { ro: 1.12, ba: 0.5, bk: 0.8 }), medo: F("shock", [-9, 1], "wave", { ro: 1.06 }),
  bravo: F(["slit", "shock"], [8, -6, 7, -7], "teeth", { ro: 0.86 }), pasmoLado: F("shock", [-10, -7], "queixo", { ro: 1.1, ba: 0.9 }), puxa: F("squeeze", [7, -4], "teeth", { bk: 1.1 }), bobo: F("shock", [-3, -8], "torta", { ro: 0.92, ba: 1, bk: 1.3 }),
  acha: F("shock", [-8, -8], "o", { ro: 1.12 }), mede: F(["dot", "slit"], [2, -3, 4, 0], "lingua"), esperto: F(["happy", "lid"], [-4, -5, -9, -6], "smirk", { bk: 1.3 }), animado: F("dot", [-5, -4], "smileWide"),
  suando: F("dot", [-3, 2], "teeth", { ba: 1 }), lingua: F("shock", [-6, 2], "O", { ro: 0.92, ba: 0.8 }), morto: F("slit", [-4, 4], "queixo", { ba: 0.35, bk: 0.8 }), queixo: F("shock", [-12, -9], "queixo", { ro: 1.24, ba: 1.15 }),
};

// ---------------- s01: agachado e curioso atrás das pegadinhas; já anda no 1º quadro
const s01 = (t: number): Sprite[] => {
  const d = doze(t), x = tonhoX(t), { P: W } = passada(x, GENTE, 78, 34), olhaPe = onda(d, 0.62, 0.05) > 0.1, P = soma(pose({ ...W, f: olhaPe ? K.curioso : K.achando, tr: 15, cb: 5 + 5 * onda(d, 1.24), mE: [126, 190], fE: false }), { q: [-14, 46] });
  return comLamp("s01", deLado, "tonho", R_TONHO, P, { hE: "aponta", gE: 30 }, { pos: [x, 0, 0], bota: 1.6 }, t, [226, 486 + 6 * onda(d, 1.42)], 1, 5 * onda(t, 1.42, 0.2));
};
// ---------------- s03: vai embora cansado; os olhos abrem ao lado do tronco, acompanham e riem
const s03 = (t: number): Sprite[] => {
  const x = tonhoX(t), { P: W } = passada(x, GENTE, 76, 26), P = pose({ ...W, f: K.caido, tr: 15, cb: 13, mE: [-26, 206], cE: 0.5 }); P.q = [0, (P.q[1] ?? 0) + 22];
  const ab = ramp(t, 3.08, 3.24) * (t > 3.4 && t < 3.47 ? 0.12 : 1), ri = ramp(t, 3.56, 3.7), so = t > 3.6 ? 0.012 * Math.abs(onda(t, 3.4)) : 0;
  const o = olhos("olhos", [-8.5, 0.9 + so, -0.62], { ab, ri: 0.75 * ri, olhar: [mix(0.15, 0.9, ramp(t, 3.2, 3.5)), 0] }, { un: 0.00078 });
  return [...comLamp("s03", deLado, "tonho", R_TONHO, P, { hE: "punho" }, { pos: [x, 0, 0], bota: 1.5 }, t, [212, 440], 1, 7 * onda(t, 1.3)), ...(ab > 0.05 ? [o] : [])];
};
// ---------------- s04: o Zé sai da mata, pequenininho; s05: o Tonho passa com a carroça enorme
const FEIXE = (p: Pen, x: number, y: number, a: number, L = 330) => { p.g.save(); p.g.translate(x, y); p.g.rotate(a); feixinho(p, L); p.g.restore(); };
const s04 = (t: number): Sprite[] => {
  const x = mix(-0.55, -1.3, cl((t - 3.95) / 1.55)), { P: W } = passada(-0.55 - x, GENTE, 84, 40), P = pose({ ...W, f: C.calmo, tr: 5, mE: [40 * Math.sin(t * 9), 196], mD: [38, 128] });
  // o Zé já vai longe, na estrada; na boca escura da trilha abrem dois olhos (4,6), acompanham e piscam (5,1)
  const ab = mola((t - 4.56) / 0.18) * (t > 5.08 && t < 5.18 ? 0.1 : 1);
  return [deLado("ze", R_ZE, P, { hD: "segura" }, { pos: [x, 0, 0.3], esp: true, larg: 1000, g: { naD: (p, m) => FEIXE(p, m.D[0] - 60, m.D[1] - 6, -0.12, 300) } }, t), ...(t > 4.57 ? [olhos("olhos", [1.27, 0.95, -0.8], { ab: cl(ab), olhar: [-0.75, 0.25] }, { un: 0.002 })] : [])];
};
const s05 = (t: number): Sprite[] => {
  const d = doze(t), k = cl((t - 5.5) / 1.95), x = mix(-1.82, 1.18, k), { P: W } = passada(x, GENTE, 118, 52), z = 0.5, alvo: P2 = [-120, 426 + 6 * onda(d, 2.1)], P = pose({ ...W, f: d > 6.55 ? olha(K.ganancia2, 0.4, 0) : K.assobiaFeliz, tr: 13, cb: 3 + 4 * onda(d, 2.1), mE: [116 - 30 * onda(d, 2.1), 116], cE: 1 }); P.mD = maoEm(R_TONHO, P.q, alvo);
  // o Zé acompanha com a cabeça e ergue a sobrancelha
  const v = cl((x + 0.9) / 1.0, -1, 1), Z = seq(d, { f: olha(C.sereno, -1, 0), vira: -0.8, tr: -1, mE: [-92, 116], mD: [104, 176], fE: true }, [[5.95, 6.5, { f: olha(CARA.serio, 0, 0.2), vira: 0, cb: 2 }], [6.5, 6.85, { f: olha(CARA.desconfiado, 0.8, 0.1), vira: 0.7, cb: -3 }], [6.9, 7.05, { f: olha(CARA.sobrancelha, 1, 0), cb: 7, q: [0, -5] }, "b"]]); void v;
  return [deFrente("ze", R_ZE, soma(Z, { tr: 0.7 * onda(t, 0.4) }), { hE: "segura", gE: 40 }, { pos: [-0.95, 0, -0.2], larg: 900, g: { meio: (p, m) => FEIXE(p, m.E[0] + 4, m.E[1] - 34, -0.2, 330) } }, t),
    carroca("carroca", x / (188 * GENTE * 6.283), 0.7 * onda(t, 3.1), [x - 0.171 - 1.43, 0, z - 0.05], GENTE), deLado("tonho", R_TONHO, P, { hD: "segura", hE: "punho" }, { pos: [x, 0, z], larg: 900 }, t)];
};
// ---------------- s06: joga o machado no ombro (8,5), a lâmina brilha (8,85), sorriso de esperto
const s06 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [1.35, 0, 0.1], k = ss((d - 8.34) / 0.14), m = mola((d - 8.48) / 0.24), sobe = t > 8.48 ? m : 0, peito = ramp(d, 7.55, 7.8);
  const P = seq(d, { f: K.ganancia, vira: 0.1, tr: 0, q: [0, 0], mE: [-116, 168], mD: [150, 96], fE: true, fD: true }, [
    [7.56, 7.8, { q: [0, -14], tr: -4, cb: -4, f: C.estufado, mE: [-128, 128] }, "b"], [8.14, 8.3, { cb: 4 }], [8.32, 8.46, { q: [0, 22], mD: [150, 176], tr: 6, f: C.faz, cb: 4 }], [8.48, 8.66, { q: [0, -20], mD: [78, 84], tr: -5, cb: -5, f: K.ganancia2 }, "b"], [8.84, 9.0, { f: K.ganancia, cb: 5, q: [0, -8], vira: 0.3 }, "b"]]);
  const ang = Math.round(mix(mix(-88, -62, k), -72, sobe) + (sobe > 0 && sobe < 0.96 ? 58 * Math.sin(Math.PI * cl((t - 8.48) / 0.2)) : 0)) , bri = cl((t - 8.8) / 0.22), Q = soma(P, { tr: 0.8 * onda(t, 0.5) });
  const A = rad(ang), L = 262, mao: P2 = [Q.q[0] + Q.mD[0], 975 - medidas(R_TONHO).omb - Q.q[1] - Q.mD[1]], bl: P2 = [mao[0] + Math.cos(A) * L - Math.sin(A) * 74, mao[1] - Math.sin(A) * L - Math.cos(A) * 74];
  return [deFrente("tonho", R_TONHO, Q, { hD: "segura", hE: "punho" }, { pos, larg: 1100, topo: 140, tag: `m${ang}|${t > 8.8 && bri < 1 ? Math.round(bri * 8) : 0}`, g: { naD: (p, h) => machado(p, h.D, A, { L, rabo: 120, brilho: t > 8.8 && bri < 1 ? Math.max(0.1, Math.round(bri * 8) / 8) : 0 }) } }, t), ...(t > 8.86 && t < 9.3 ? [faisca("fk", doCartao(camera("s06", t), pos, bl, GENTE, 0.2), 0.0016, cl((t - 8.86) / 0.44))] : [])]; void peito;
};
// ---------------- s07: pequeno diante da árvore, segura o boné
const s07 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.maravilha, 0.2, -0.4), tr: 2, cb: -8, mE: [60, 120], mD: [40, 190] }, [[9.4, 9.75, { f: K.maravilha, tr: -10, cb: -26, q: [-6, 0], mD: [-34, -196], hat: [-8, 6, -10] }, "b"], [10.0, 10.4, { tr: -16, cb: -30, q: [-14, 6] }]]);
  return [deLado("tonho", R_TONHO, soma(P, { tr: 1.2 * onda(t, 0.7) }), { hE: "segura", hD: "palma", gD: -40 }, { pos: [-1.2, 0, -0.2], larg: 1100, topo: 200, g: { naE: (p, m) => machado(p, m.E, rad(-52), { L: 240, rabo: 130 }) } }, t)];
};

// ---------------- AS MACHADADAS: antecipa, golpe com o corpo todo, a lâmina chega em MARCA no segundo de GOLPES
type Golpe = { g: number; pos: V3; y: number; L: number; ang: number; sobe: number; rec?: number; f0: Pose["f"]; fg: Pose["f"]; plano: string };
/** cabo (graus) e mão (unidades a partir da sola) em cada momento do golpe */
const armado = (G: Golpe, t: number): { a: number; m: P2; crava: number; cp: Partial<Pose> } => {
  const M = noCartao(camera(G.plano, G.g), [MARCA[0] + 0.05, G.y, MARCA[2]], G.pos, GENTE), A = rad(G.ang), fio: P2 = [-Math.sin(A), -Math.cos(A)], pr = 74, h: P2 = [M[0] - fio[0] * pr - Math.cos(A) * G.L, M[1] - fio[1] * pr + Math.sin(A) * G.L];
  const s0 = G.sobe, s1 = G.g - 0.27, b = G.g - 0.13, base = 975 - medidas(R_TONHO).omb;
  const rc = G.rec ?? 1, rf = G.rec ? 0.45 : 1, PRONTA = { a: -56, m: [116, base - 128] as P2 }, ALTO = { a: -118, m: [G.rec ? 34 : 6, base + 268] as P2 }, MEIO: P2 = [186, base + 112], bz = (a: number, m: number, b: number, k: number) => { const c = 2 * m - (a + b) / 2; return a * (1 - k) * (1 - k) + 2 * c * k * (1 - k) + b * k * k; };
  if (t < s1) { const k = ss((t - s0) / (s1 - s0)); return { a: bz(PRONTA.a, -80, ALTO.a, k), m: [bz(PRONTA.m[0], MEIO[0], ALTO.m[0], k), bz(PRONTA.m[1], MEIO[1], ALTO.m[1], k)], crava: 0, cp: { tr: mix(4, -15 * rc, k), q: [mix(0, -26 * rc, k), mix(6, -8, k)], cb: mix(4, -4, k), pe: [[mix(-26, -56, k), 0], [mix(26, 60, k), k > 0.35 ? -18 * Math.sin(Math.PI * cl((k - 0.35) / 0.65)) : 0]] } }; }
  if (t < b) { const k = ss((t - s1) / (b - s1)); return { a: ALTO.a - 10 * k, m: [ALTO.m[0] - 12 * k, ALTO.m[1] + 8 * k], crava: 0, cp: { tr: (-15 - 5 * k) * rc, q: [(-26 - 6 * k) * rc, -8 + 14 * k], cb: -4, pe: [[-56, 0], [60, 0]] } }; }
  if (t < G.g) { const k = Math.pow(cl((t - b) / (G.g - b)), 1.7); const am = ALTO.a - 10, bx: P2 = [ALTO.m[0] - 12, ALTO.m[1] + 8]; return { a: mix(am, G.ang, k), m: [mix(bx[0], h[0], k) + 118 * Math.sin(Math.PI * k), mix(bx[1], h[1], k) + 60 * Math.sin(Math.PI * k)], crava: 0, cp: { tr: mix(-20 * rc, 20 * rf, k), q: [mix(-32 * rc, 34 * rf, k), mix(6, 30, k)], cb: mix(-4, 8, k), pe: [[-56, 0], [74, 0]], pg: [30 * k, 0] } }; }
  const z = t - G.g, v = Math.exp(-z * 7) * onda(t, 11); return { a: G.ang + 1.6 * v, m: [h[0], h[1]], crava: 0.62, cp: { tr: 20 * rf + 2.6 * v, q: [34 * rf + 3 * v, 30], cb: 8 - 5 * v, pe: [[-56, 0], [74, 0]], pg: [30, 0], hat: [0, -26 * pulso(t, G.g, 0.05, 9), -6 * pulso(t, G.g, 0.05, 9)] } };
};
const golpeia = (G: Golpe, t: number, mudaP: Partial<Pose> = {}): Sprite[] => {
  const d = t > G.g - 0.2 && t < G.g + 0.4 ? t : doze(t), S = armado(G, d), ang = Math.round(S.a / 2) * 2, bate = t >= G.g - 0.13, P = pose({ f: bate ? (t < G.g + 0.1 ? K.forca : G.fg) : G.f0, ...S.cp, fE: true, ...mudaP });
  P.mD = maoEm(R_TONHO, P.q, S.m); P.mE = [P.mD[0] + Math.cos(rad(ang)) * 74, P.mD[1] + Math.sin(rad(ang)) * 74];
  // no meio do golpe, a lâmina deixa um rastro
  const risco = t > G.g - 0.11 && t < G.g + 0.02 ? Math.round(cl((t - G.g + 0.11) / 0.11) * 4) : 0;
  return [deLado("tonho", R_TONHO, P, { hD: "segura", hE: "segura" }, { pos: G.pos, larg: 1500, topo: 330, atras: true, tag: `g${ang}|${S.crava}|${risco}`, g: { naE: (p, m) => { if (risco) { const a0 = rad(ang - 26 * risco), a1 = rad(ang - 6), B: P2[] = [], D: P2[] = []; for (let i = 0; i <= 14; i++) { const a = a0 + ((a1 - a0) * i) / 14, r = G.L + 30; B.push([m.D[0] + Math.cos(a) * r, m.D[1] + Math.sin(a) * r]); D.push([m.D[0] + Math.cos(a) * (r - 74 * (i / 14)), m.D[1] + Math.sin(a) * (r - 74 * (i / 14))]); } p.poly([...B, ...D.reverse()], "#fdf6df", 0); } machado(p, m.D, rad(ang), { L: G.L, rabo: 84, crava: S.crava }); } } }, t)];
};
const G1: Golpe = { g: GOLPES[0], pos: [-1.84, 0, -1.15], y: 1.1, L: 275, ang: -36, sobe: 11.12, f0: F("lid", [4, -5], "smirk", { bk: 1.2, olhar: [0.4, 0] }), fg: K.treme, plano: "s08" };
const s08 = (t: number): Sprite[] => golpeia(G1, t);
// s09: congelado; a orelha pula para fora do boné e escuta (12,6)
const orelha = (k: number, tw: number) => (p: Pen, u: number) => { const g = p.g; if (k < 0.05) return; g.save(); g.globalCompositeOperation = "destination-over"; for (const s of [-1, 1]) { const x = 300 + s * (46 + 9 * k) * u, y = 300 - (2 + 5 * k) * u, r = (7 + 6 * k) * u; g.save(); g.translate(x, y); g.rotate(rad(s * (8 + 22 * tw * (s > 0 ? 1 : -0.6)))); g.scale(0.8, 1); g.lineWidth = 3.6 * u; g.strokeStyle = "#c97f5c"; g.beginPath(); g.arc(s * u, 0, r * 0.52, 0, 6.283); g.stroke(); g.fillStyle = "#e9b48c"; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill(); g.lineWidth = 9 * u; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); g.restore(); } g.restore(); };
const abraca = (ang: number, L = 250, rabo = 170) => (p: Pen, m: { E: P2; D: P2 }) => machado(p, [(m.E[0] + m.D[0]) / 2, (m.E[1] + m.D[1]) / 2], rad(ang), { L, rabo });
const s09 = (t: number): Sprite[] => {
  const d = doze(t), k = Math.round(mola((t - 12.58) / 0.16) * 6) / 6, tw = t > 12.6 ? Math.round(onda(t, 7) * Math.exp(-((t - 12.6) % 0.42) * 6) * 4) / 4 : 0, ol: P2 = t < 12.72 ? [0, 0] : t < 12.98 ? [1, 0] : t < 13.2 ? [-1, 0] : [0.9, -0.3];
  const P = seq(d, { f: K.gelo, vira: 0.35, tr: 3, q: [0, 10], mE: [-46, 116], mD: [58, 92], fE: true, fD: true }, [[12.58, 12.66, { q: [0, -12], cb: -3 }, "o"], [12.66, 12.8, { q: [0, 6], cb: 3, vira: 0.45 }], [12.98, 13.06, { vira: -0.45, cb: -4 }, "b"], [13.2, 13.28, { vira: 0.4, cb: 2 }, "b"]]);
  P.f = { ...(t > 13.18 ? K.medo : t > 12.6 ? K.escuta : K.gelo), olhar: ol }; if (t > 13.0) P.tr += 0.8 * onda(d, 5);
  return [deFrente("tonho", R_TONHO, P, { hE: "segura", hD: "segura" }, { pos: [-1.95, 0, -1.15], larg: 1000, topo: 120, tag: `o${k}|${tw}`, g: { rosto: orelha(k, tw), frente: undefined, meio: abraca(-47, 262, 210) } }, t)];
};
// s10: vira de um tranco para a esquerda (13,5)
const s10 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.medo, 0.7, 0), vira: 0.6, tr: 4, q: [0, 6], mE: [-46, 108], mD: [56, 88], fE: true, fD: true }, [[13.47, 13.53, { q: [16, 26], vira: 0.1, tr: -4 }], [13.53, 13.66, { f: olha(K.susto, -1, 0), vira: -1, tr: 9, q: [30, -14], cb: 6, pe: [[14, 0], [44, -16]], pg: [0, 10], hat: [6, -16, 8] }, "b"], [13.72, 13.95, { q: [22, 18], tr: 7, cb: 2, pe: [[14, 0], [44, 0]], pg: [0, 0], hat: [0, 0, 0] }, "b"]]);
  if (t > 13.7) P.tr += 1.1 * onda(d, 5);
  return [deFrente("tonho", R_TONHO, P, { hE: "segura", hD: "segura" }, { pos: [-2.86, 0, -0.55], larg: 1100, topo: 120, g: { meio: abraca(-122, 250, 190) } }, t)];
};
// s11: de lado, abraçado no machado; o susto vem em 14,33
const s11 = (t: number): Sprite[] => {
  const d = doze(t), P = seq(d, { f: olha(K.medo, 0.2, 0), tr: 6, cb: 4, q: [0, 14], mE: [92, 96], mD: [84, 156], fE: true }, [[14.3, 14.4, { f: olha(K.susto, 1, 0), tr: -9, cb: -8, q: [-26, -14], hat: [-4, -20, -8] }, "b"], [14.46, 14.7, { f: olha(K.medo, 1, 0), tr: -5, cb: -2, q: [-20, 26], hat: [0, 0, 0] }, "b"]]);
  if (t > 14.42) P.tr += 1.2 * onda(d, 5);
  return [deLado("tonho", R_TONHO, P, { hE: "segura", hD: "segura" }, { pos: [-1.44, 0, 0.93], larg: 1100, topo: 160, g: { meio: (p, m) => machado(p, [m.D[0] + 2, m.D[1]], rad(-98), { L: 112, rabo: 330 }) } }, t)];
};
/** vulto que pula de galho em galho: só sombra, sem dizer quem é */
const vulto = (t: number, a: number, b: number, A: V3, B: V3): Sprite[] => { const k = (t - a) / (b - a); if (k < 0 || k > 1) return []; const q = Math.round(k * 8) / 8; return [{ id: "vulto", key: `vt${q}`, w: 700, h: 500, pe: [350, 250], un: 0.0016, pos: [mix(A[0], B[0], k), mix(A[1], B[1], k) + 0.9 * 4 * k * (1 - k) * 0.5, mix(A[2], B[2], k)], rotZ: 0.5 - k, sx: B[0] < A[0] ? 1 : -1, opac: 0.86, sombra: 0, draw: (p) => { const g = p.g, e = g.getTransform().a, N = "#0c0a16"; g.save(); g.filter = `blur(${(6 * e).toFixed(1)}px)`; p.poly(elipse(240, 210, 66, 62), N, 0); p.poly(elipse(350, 250, 96, 56, 0, 360, 18), N, 0); p.stroke(curva([290, 230], [190, 280 - 40 * q], [120, 230]), 34, N); p.stroke(curva([300, 260], [230, 330], [160, 320 - 30 * q]), 32, N); p.stroke(curva([410, 280], [500, 250 + 50 * q], [560, 320]), 40, N); p.stroke(curva([420, 270], [480, 330], [470, 390 - 40 * q]), 38, N); g.restore(); } }]; };
const s12 = (t: number): Sprite[] => {
  const d = doze(t), cai = cl((t - 15.0) / 0.42), posT: V3 = [-1.86, 0, -0.08], P = seq(d, { f: olha(K.susto, 0.3, -1), vira: 0.15, tr: -3, q: [0, 8], cd: [0, -8], mE: [-104, 60], mD: [50, 110], fE: true, fD: true }, [[15.04, 15.16, { q: [0, -12], cb: -7, f: { ...K.maravilha, olhar: [-0.5, -1] } }, "b"], [15.4, 15.47, { q: [0, 26], cb: 6, f: F("squeeze", [-6, -2], "aperta") }, "o"], [15.52, 15.62, { cb: -4, q: [0, 10], f: F(["dash", "shock"], [-2, -2, -9, -5], "torta", { olhar: [-0.6, 0.6] }) }, "b"]]);
  const cx = -1.9 + 0.3 * onda(t, 1.6) * (1 - cai), out: Sprite[] = [...vulto(t, 14.99, 15.34, [0.1, 3.7, -0.9], [-2.9, 4.1, -0.9])], C0 = camera("s12", t);
  out.push(deFrente("tonho", R_TONHO, P, { hE: "aberta", hD: "segura", gE: -40 }, { pos: posT, larg: 1000, topo: 160, g: { naD: (p, m) => machado(p, m.D, rad(-70), { L: 230, rabo: 200 }) } }, t));
  const naCara = doCartao(C0, posT, [16 + P.q[0], 662 - P.q[1]], GENTE, 0.07), desce: V3 = [cx, mix(3.4, naCara[1], cai), 0.1], pF: V3 = cai < 1 ? [mix(desce[0], naCara[0], cai), desce[1], mix(desce[2], naCara[2], cai)] : naCara;
  out.push({ id: "folha", key: "fl", w: 260, h: 160, pe: [130, 80], un: 0.00125, pos: pF, rotZ: cai < 1 ? 1.4 * onda(t, 2.1) : -0.5 + 0.2 * onda(t, 5) * Math.exp(-(t - 15.42) * 9), sy: cai < 1 ? 0.45 + 0.55 * Math.abs(onda(t, 1.8)) : 1, sombra: 0, draw: (p) => { const f = suave([[14, 80], [60, 30], [130, 14], [200, 34], [246, 76], [200, 124], [130, 146], [62, 130]]); p.poly(f, "#c98a34", 9); p.stroke([[20, 80], [236, 78]], 6, "#7a4a18"); for (const [x, s] of [[80, 1], [130, 1], [180, 1], [80, -1], [130, -1], [180, -1]]) p.stroke([[x, 79], [x + 24, 79 - s * 34]], 4, "#7a4a18"); } });
  return out;
};
const G2: Golpe = { g: GOLPES[1], pos: [-1.54, 0, -1.13], y: 1.38, L: 296, ang: -50, sobe: 15.7, rec: 0.35, f0: K.bravo, fg: F("shock", [-8, 2], "teeth", { ro: 1.05, olhar: [0.7, -0.3] }), plano: "s13" };
const s13 = (t: number): Sprite[] => golpeia(G2, t, t < 15.95 ? { cb: 6 + 3 * onda(doze(t), 6) } : {});
// s14: olha para a trilha que fecha; o machado escorrega da mão e cai
const s14 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [-2.4, 0, 1.08], solta = 17.12, P = seq(d, { f: olha(K.escuta, 0.8, 0), tr: 4, cb: 2, q: [0, 4], mD: [64, 172], mE: [90, 100] }, [[16.74, 16.86, { q: [-16, -12], tr: -8, cb: -6, f: olha(K.pasmoLado, 1, 0.1), mE: [130, 40], hat: [-4, -14, -6] }, "b"], [16.95, 17.2, { q: [-30, 6], tr: -12, mE: [148, 24], mD: [40, 206], pe: [[-60, 0], [10, 0]], hat: [0, 0, 0] }], [17.26, 17.42, { cb: 6, tr: -6, f: { ...K.pasmoLado, ro: 1.25, olhar: [0.9, 0.2] }, mE: [120, -40], mD: [96, -30] }, "b"]]);
  const tem = t < solta, out: Sprite[] = [deLado("tonho", R_TONHO, P, { hE: "aberta", hD: tem ? "segura" : "aberta" }, { pos, esp: true, larg: 1100, topo: 160, tag: tem ? "m" : "", g: { naD: tem ? (p, m) => machado(p, m.D, rad(-78), { L: 200, rabo: 170 }) : undefined } }, t)];
  if (!tem) { const q = cl((t - solta) / 0.2), y = mix(0.5, 0.035, q * q), ass = cl((t - solta - 0.2) / 0.16), rz = mix(1.36, 0.06, ss(q)) + 0.12 * Math.sin(Math.PI * ass) * (1 - ass); out.push({ id: "machado", key: "chao", w: 700, h: 400, pe: [200, 200], un: GENTE, pos: [-2.42, y + 0.06 * Math.sin(Math.PI * ass), 1.28], sx: -1, rotZ: -rz, sombra: 0, draw: (p) => machado(p, [200, 200], 0, { L: 330, rabo: 120, fio: -1 }) }); }
  return out;
};
// s15: terceira machadada (18,0): prende; puxa com o pé na árvore; a mão escapa e ele senta (18,45)
const G3: Golpe = { g: GOLPES[2], pos: [-1.88, 0, -1.15], y: 0.82, L: 290, ang: -26, sobe: 17.42, f0: K.bravo, fg: K.forca, plano: "s15" };
const s15 = (t: number): Sprite[] => {
  if (t < 18.1) return golpeia(G3, t);
  const S = armado(G3, G3.g + 2), M = S.m, puxa = ss((t - 18.08) / 0.12), solta = 18.31, d = t, k = cl((t - solta) / (T.tombo - solta)), z = t - T.tombo, qx = Math.exp(-cl(z, 0, 9) * 9);
  const cabo: Sprite = { id: "machado", key: "preso", w: 700, h: 420, pe: [220, 210], ...(() => { const f = naLinha(camera("s15", t), doCartao(camera("s15", t), G3.pos, M, GENTE, 0), GENTE, t < solta ? -0.02 : 0.02); return { pos: f.pos, un: f.un }; })(), rotZ: -rad(S.a) + (t > solta ? 0.05 * onda(t, 9) * Math.exp(-(t - solta) * 5) : 0.02 * onda(t, 8)), sombra: 0, draw: (p) => machado(p, [220, 210], 0, { L: G3.L, rabo: 84, crava: 0.62 }) };
  if (t < solta) { // o pé na árvore, o corpo para trás
    const P = pose({ f: K.puxa, ...S.cp, tr: mix(20, -26, puxa), q: [mix(34, -4, puxa), mix(30, 44, puxa)], cb: mix(8, -6, puxa) + 4 * onda(d, 9), pe: [[-50, 0], [mix(74, 272, puxa), mix(0, -196, puxa)]], pg: [0, mix(0, -56, puxa)], fE: true }); P.mD = maoEm(R_TONHO, P.q, [M[0] - 10, M[1]]); P.mE = [P.mD[0] + 66, P.mD[1] - 30];
    return [cabo, deLado("tonho", R_TONHO, P, { hD: "segura", hE: "segura" }, { pos: G3.pos, larg: 1200, topo: 160 }, t)];
  }
  // voa para trás e senta: quica uma vez
  const cy = k < 1 ? mix(44, 262, k * k) - 60 * Math.sin(Math.PI * k) : 262 - 34 * Math.abs(Math.sin(cl(z / 0.2) * Math.PI)) * (z < 0.2 ? 1 : 0), x = mix(G3.pos[0], G3.pos[0] - 0.4, eo(k)), pasmo = z > 0.06;
  const P = pose({ f: pasmo ? olha(K.bobo, 0.7, -0.2) : K.susto, tr: mix(-26, k < 1 ? -34 : -10, k) + 8 * qx * (z > 0 ? 1 : 0), cb: mix(-6, 10, k) + (z > 0 ? 14 * qx * onda(z, 4) : 0), q: [0, cy], pe: [[mix(-50, 176, k), mix(0, -4, k) - 70 * Math.sin(Math.PI * k)], [mix(200, 206, k), mix(-190, -4, k)]], pg: [mix(0, -70, k), mix(-56, -74, k)], mE: k < 1 ? [150, -60 - 60 * k] : [-90, 150], mD: k < 1 ? [170, -20 - 90 * k] : [60, 156], hat: [0, z > 0 ? -34 * Math.exp(-z * 10) * Math.abs(onda(z, 3)) : -10 * k, z > 0 ? -14 : -6 * k] });
  if (z > 0) { P.mE = maoEm(R_TONHO, P.q, [-128, 14]); P.mD = maoEm(R_TONHO, P.q, [70, 96]); P.f = z > 0.16 ? olha(K.bobo, 0.8, -0.3) : P.f; }
  return [cabo, deLado("tonho", R_TONHO, P, { hD: z > 0.12 ? "aberta" : "aberta", hE: "palma", gD: -20 }, { pos: [x, 0, G3.pos[2]], larg: 1300, topo: 160, baixo: 60, sombra: 0.4 }, t)];
};
void folhinha;

// ---------------- s16: a pegadinha: arregala (19,1), mede com o palmo (19,7), sorri (20,2)
const s16 = (t: number): Sprite[] => {
  const d = doze(t), pos: V3 = [-0.24, 0, 0.225], cam = camera("s16", t), alvo = noCartao(cam, [0.2, 0.05, 0.4], pos, GENTE), al2 = noCartao(cam, [0.17, 0.26, 0.4], pos, GENTE);
  const P = seq(d, { f: olha(K.caido, 0.6, 0.8), tr: 26, cb: 0, q: [-46, 240], pe: [[-92, -10], [112, 0]], pg: [30, 0], mE: [80, 130], mD: [110, 120], fE: false }, [[19.06, 19.16, { f: olha(K.acha, 0.8, 0.9), tr: 22, cb: -16, q: [-22, 240], hat: [0, -18, -6] }, "b"], [19.22, 19.5, { tr: 34, cb: -2, q: [-40, 246], hat: [0, 0, 0] }], [19.55, 19.7, { f: olha(K.mede, 0.7, 0.9), tr: 37, cb: 2 }], [20.02, 20.2, { f: olha(K.esperto, 0.6, 0.3), tr: 26, cb: -18, q: [-20, 250] }, "b"]]);
  const vai = ss((d - 19.3) / 0.32) * (1 - ss((d - 20.02) / 0.2)), P1 = { ...P }, m0: P2 = [P.q[0] + 128, 300], desce = ss((d - 19.55) / 0.14), me: P2 = [mix(al2[0], alvo[0], desce), mix(al2[1], alvo[1], desce)];
  P1.mD = maoEm(R_TONHO, P.q, [mix(m0[0], me[0], vai), mix(m0[1], me[1], vai)]);
  return [...emDois(deLado, "tonho", R_TONHO, P1, { hD: vai > 0.5 ? "aberta" : "punho", hE: "punho", gD: vai > 0.5 ? 14 : 0 }, { pos, larg: 1200, topo: 60, baixo: 420, sombra: 0.42, bota: 1.9 }, t, cam, 0.3), { id: "lamp", key: "off", w: 200, h: 200, pe: [100, 156], un: GENTE * 1.05, pos: [0.42, 0, -0.12], sombra: 0.12, draw: (p) => lampiaoMao(p, [100, 40], 0, false) }];
};

// ---------------- s17–s20: "e foi atrás": a mesma moldura, cada vez mais acabado
const anda = (plano: string, t: number, o: { f: Pose["f"]; tr: number; cb: number; L: number; alt: number; cai?: number; bal: number; rosto?: (p: Pen, u: number) => void; tag?: string; lamp?: P2; mE?: P2; I?: number }): Sprite[] => {
  const x = tonhoX(t), d = doze(t), { P: W, fase } = passada(x, GENTE, o.L, o.alt), s = Math.sin(fase * 6.283), P = pose({ ...W, f: o.f, tr: o.tr + 1.5 * s, cb: o.cb - 2 * s, mE: o.mE ?? [-10 + 74 * s, 176 - 22 * Math.abs(s)] }); P.q = [0, (W.q?.[1] ?? 0) + (o.cai ?? 0)]; void d;
  return comLamp(plano, deLado, "tonho", R_TONHO, P, { hE: "punho" }, { pos: [x, 0, 0], topo: 90, tag: o.tag, g: { rosto: o.rosto } }, t, o.lamp ?? [226, 486], o.I ?? 0.7, o.bal * onda(t, 1.9));
};
const s17 = (t: number): Sprite[] => anda("s17", t, { f: K.animado, tr: 7, cb: -3, L: 112, alt: 58, bal: 9 });
const s18 = (t: number): Sprite[] => anda("s18", t, { f: K.suando, tr: 13, cb: 5, L: 108, alt: 46, cai: 12, bal: 11, tag: `s${Math.round(((t * 2.4) % 1) * 8)}`, rosto: suor(Math.round(((t * 2.4) % 1) * 8) / 8) });
const s19 = (t: number): Sprite[] => {
  const x = tonhoX(t), k = (x - 9.0) / 0.52, no = Math.max(0, 1 - Math.abs(k * k * k)), y = 0.45 * no, d = Math.round(t * 30) / 30, sobe = k < 0, { P: W } = passada(x, GENTE, 100, 46), ar = cl(no * 3), q = Math.round(((t * 2.6) % 1) * 8) / 8;
  const P = pose({ f: K.lingua, tr: 16 + (sobe ? -10 : 8) * ar, cb: 4 - 8 * ar, mE: [mix(40, -120, ar), mix(150, -20, ar)] }); P.pe = [[mix(W.pe![0][0], -120, ar), mix(W.pe![0][1], -150, ar)], [mix(W.pe![1][0], 110, ar), mix(W.pe![1][1], -118, ar)]]; P.pg = [mix(W.pg![0], 60, ar), mix(W.pg![1], -20, ar)]; P.q = [0, 16 - 4 * ar]; void d;
  return comLamp("s19", deLado, "tonho", R_TONHO, P, { hE: "aberta" }, { pos: [x, y, 0], topo: 90, sombra: 0, tag: `l${q}`, g: { rosto: (p, u) => { p.poly(suave([[300 + 30 * u, 300 + 27 * u], [300 + 42 * u, 300 + 26 * u], [300 + 45 * u, 300 + 36 * u], [300 + 38 * u, 300 + 42 * u], [300 + 31 * u, 300 + 37 * u]]), "#e86e78", 6); suor(q)(p, u); folhaBone(1)(p, u); } } }, t, [226, 486 - 30 * ar], 0.7, 16 * (sobe ? -1 : 1) * ar);
};
const s20 = (t: number): Sprite[] => anda("s20", t, { f: K.morto, tr: 21, cb: 12, L: 80, alt: 9, cai: 30, bal: 6, lamp: [232, 446], mE: [64 + 10 * onda(doze(t), 1.4), 208], I: 1, tag: "f3", rosto: folhaBone(3) });
/** o machado que prendeu no 3º corte fica cravado ali para sempre (mesmo lugar, mesmo ângulo), em todo plano da clareira em que a árvore aparece */
export const cravado = (plano: string, t: number): Sprite => { const f = naLinha(camera(plano, t), [MARCA[0] + 0.05, 0.82, MARCA[2]], GENTE * 1.08, 0.3); return { id: "machado_f", key: "cravado", w: 600, h: 330, pe: [120 + G3.L, 124 + 74], un: f.un, pos: f.pos, rotZ: -rad(G3.ang), sombra: 0, draw: (p) => machado(p, [120, 124], 0, { L: G3.L, rabo: 84, crava: 0.62 }) }; };
// s21: entra, ergue o lampião com o braço de LÁ, à frente do rosto; vê os cortes em 24,16
const s21 = (t: number): Sprite[] => {
  const d = doze(t), k = eo((t - 23.4) / 0.7), x = mix(-3.2, -2.0, k), v = ss((d - 24.12) / 0.12), sobe = ss((d - 23.46) / 0.4), { P: W } = passada(x, GENTE, 72, 26), anda1 = 1 - ss((t - 23.86) / 0.2);
  const P0 = seq(d, { f: K.morto, tr: 14, cb: 8, mD: [30, 200] }, [[23.6, 23.95, { f: olha(K.caido, 0.9, -0.1), tr: 3, cb: 0 }], [24.12, 24.24, { f: olha(K.queixo, 1, -0.1), tr: -9, cb: -8, mD: [-64, 96], hat: [-6, -26, -10] }, "b"], [24.3, 24.5, { hat: [0, 0, 0], tr: -6, cb: -2 }], [24.6, 24.75, { f: olha(K.queixo, 0.9, -0.1), cb: 5, tr: 0 }, "b"]]);
  const P: Pose = pisca1(P0, { pe: [[mix(-24, W.pe![0][0], anda1), W.pe![0][1] * anda1], [mix(24, W.pe![1][0], anda1), W.pe![1][1] * anda1]], pg: [W.pg![0] * anda1, W.pg![1] * anda1], q: [mix(0, -14, v), 10 + 4 * v], cE: 0.4 });
  const M: P2 = [mix(222, 236, sobe), mix(520, 724, sobe)], b = Math.round((10 * onda(t, 1.6) * (1 - cl((t - 23.9) / 0.6))) / 3) * 3; if (t > 24.2) P.tr += 0.7 * onda(d, 5); P.mE = maoEm(R_TONHO, P.q, M);
  return [cravado("s21", t), deLado("tonho", R_TONHO, P, { hE: "segura", hD: v > 0.5 ? "aberta" : "punho" }, { pos: [x, 0, 0.1], larg: 1000, topo: 120, tag: `f3lp${b}`, g: { rosto: folhaBone(3), naE: (p, m) => lampiaoMao(p, m.E, b, true) } }, t), brilhoLamp("tonho_br", doCartao(camera("s21", t), [x, 0, 0.1], [M[0] - Math.sin(rad(b)) * LAMP_Y, M[1] - LAMP_Y], GENTE, -0.05), GENTE * 1.1, 0.8)];
};
void g2; void INK;
export const DIA: Lista = { s01, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21 };
