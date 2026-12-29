// Quem está em cada plano e o que faz. Nada guarda estado: tudo sai de t.
import MOUTH from "./mouth.json";
import { BOI, FPS, GALINHA, GENTE, PORCO, Sprite, T, V3, cl, eo, mix, ramp, ss } from "./contrato";
import { BoiC, boiCostas, cai, capimNoZe, cuspe, galinha, porco, sacoRasgado } from "./bichos";
import { C, Cfg, Mais, R_ZE, gente, pose } from "../carpas/elenco_gente";
import { P2, Pose, Rosto, pisca } from "../mundoSaci/elenco_corpo";
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca da fala `i` no segundo t */
const fala = (i: number, t: number, de = -1, ate = 99) => { const f = Math.round(t * FPS) - M[i].f0; return t >= de && t < ate && f >= 0 && f < M[i].v.length ? cl(M[i].v[f]) : 0; };
const doze = (t: number) => Math.floor(t * 12 + 1e-6) / 12, onda = (t: number, hz: number, s = 0) => Math.sin((t * hz + s) * 6.283);
const olha = (f: Rosto, x: number, y: number): Rosto => ({ ...f, olhar: [x, y] });
const fal = (f: Rosto, v: number): Rosto => ({ ...f, b: v < 0.5 ? "o" : "O", bk: 0.75 + 0.4 * v, ba: 0.5 + 0.5 * v });
const ze = (t: number, P: Pose, x: Partial<Mais>, c: Cfg): Sprite => gente("ze", R_ZE, { ...P, lid: Math.max(P.lid, pisca(doze(t) + 40, 3) ? 1 : 0) }, x, { sombra: 0.42, sy: 1 + 0.008 * Math.sin(t * 2.6), ...c });
const passo = (f: number, L = 74): Partial<Pose> => { const q = (h: number): P2 => { const a = (f + h) * 6.283; return [L * Math.cos(a), -34 * Math.max(0, -Math.sin(a))]; }; return { pe: [q(0.5), q(0)], q: [0, 6 - 8 * Math.abs(Math.sin(f * 6.283))] }; };
const k01 = (t: number, a: number, d: number) => eo(cl((t - a) / d));

const sacos = (): Sprite[] => [sacoRasgado("sacoA", 1, { pos: [-0.66, 0, -0.35] }), sacoRasgado("sacoB", -1, { pos: [0.68, 0, -0.25], rotZ: 0.04 })];
/** o boi de costas, mastigando na moita: a orelha dá um pulinho, o rabo balança */
const boi = (t: number, d: Partial<BoiC>, e: Partial<Sprite> = {}): Sprite => { const u = doze(t); return boiCostas({ yaw: 180, hx: 0, hy: 285, masca: onda(u, 1.35), ore: (u % 1.9) < 0.18 ? -20 : 0, rabo: 0.9 * onda(u, 0.45), cara: {}, milho: 1, fala: 0, sobra: false, ...d }, { pos: BOI, ...e }); };
const graosBoca = (t: number, x: number, y: number, ts: number[]): Sprite[] => ts.flatMap((a, i) => { const k = (t - a) / 0.55; return k > 0 && k < 1 ? [cai(`cai${i}`, k, { pos: [x + (i % 2 ? 0.05 : -0.04) + 0.1 * k * (i % 2 ? 1 : -1), y - 1.5 * k * k, BOI[2] - 0.08] })] : []; });

const ZP: V3 = [0, 0, -1.55], ZG: V3 = [0.02, 0, -0.95], ZR: V3 = [-3.25, 0, -0.95], ZC: V3 = [2.78, 0, -0.7];
export const cena = (pl: string, t: number): Sprite[] => {
  const d = doze(t);
  switch (pl) {
    case "s01": { // empurra a porta com os dois braços e trava, de olho arregalado
      const k = k01(d, 0.12, 0.3), v = fala(0, t), f = d < 0.35 ? C.ue : olha(fal(C.berro, v), 0, 0.5), tr = d > 0.4 ? 1.6 * onda(d, 6) * Math.exp(-(d - 0.4) * 3) : 0;
      return [ze(t, pose({ f, q: [0, -14 * k], tr, cb: -4 * k, mE: [mix(-150, -196, k), mix(60, -40, k)], mD: [mix(150, 196, k), mix(60, -40, k)], hat: [0, -14 * k, 0] }), { hE: "aberta", hD: "aberta" }, { pos: ZP, larg: 860 }), ...sacos()]; }
    case "s02": { // congelado: só o olho anda, a mão vai à cabeça
      const k = k01(d, 2.55, 0.25); return [ze(t, pose({ f: olha(k > 0.5 ? C.queixoCaido : C.gelou, d < 2 ? -0.7 : d < 2.5 ? 0.7 : 0, 0.55), cb: -3 * k + 1.2 * onda(d, 7) * (1 - k), q: [0, 0], mE: [mix(-150, -112, k), mix(190, -120, k)], mD: [mix(150, 112, k), mix(190, -120, k)], fE: true, fD: true, hat: [0, -10 * k, 0] }), { hE: "aberta", hD: "aberta", gE: 10, gD: -10 }, { pos: ZP, larg: 860 })]; }
    case "s03": return [ze(t, pose({ f: olha(C.pasma, 0, 0.9), cb: 5, mE: [-140, 176], mD: [140, 176] }), { hE: "aberta", hD: "aberta" }, { pos: ZP, larg: 860 }), ...sacos()];
    case "s04": { const k = k01(d, 4.8, 0.3), b = 8 * onda(d, 1.6); return [ze(t, pose({ f: olha(d < 5.3 ? C.queixoCaido : C.desespero, d < 5.3 ? -0.7 : 0.7, 0.8), vira: d < 5.3 ? -0.4 : 0.4, cb: d < 5.3 ? -5 : 5, mE: [mix(-130, -214, k), mix(190, 60, k) + b], mD: [mix(130, 214, k), mix(190, 60, k) - b] }), { hE: "aberta", hD: "aberta" }, { pos: [0, 0, -1.25], larg: 900 }), ...sacos()]; }
    case "s05": { const k = k01(d, 6.05, 0.25); return [ze(t, pose({ f: olha(fal(C.berro, 0.3 + 0.4 * Math.abs(onda(d, 2.2))), 0.8, 0.1), vira: 0.7, tr: 6 * k, cb: -2, mE: [-110, 120], mD: [mix(130, 236, k), mix(150, -2, k)], fD: true }), { hD: "aponta" }, { pos: ZG, larg: 960 }), galinha({ giro: -0.5, asa: 0.2 * k, bico: 0, lid: 0, sob: 1, pula: 26 * k * Math.exp(-(d - 6.1) * 6) }, { pos: GALINHA })]; }
    case "s06": { const n = t > T.nao - 0.12 ? 1 : 0, b = fala(2, t, 7.1); return [galinha({ giro: 0.95 * n * Math.sin((d - T.nao) * 12.5) * (d > 8.35 ? 0.4 : 1), asa: 0.55 + 0.45 * k01(d, 7.1, 0.2), bico: b, lid: 0, sob: 1, pula: 16 * Math.abs(onda(d, 2.6)) }, { pos: GALINHA })]; }
    case "s07": { const k = k01(d, 8.7, 0.25); return [ze(t, pose({ f: olha(C.murcha2, 0.8, 0.2), vira: 0.7, tr: 5 * k, mE: [-104, 100], mD: [mix(130, 232, k), mix(150, 30, k)], fD: true }), { hD: "aponta" }, { pos: ZR, larg: 960 }), porco({ bar: 1 + 0.012 * onda(d, 0.6), infla: 0, boca: 0, lid: 0.35, olhar: [d < 9.4 ? -0.8 : 0.6, 0], feliz: false }, { pos: PORCO })]; }
    case "s08": { const A = T.arroto, inc = ss(cl((d - 10.02) / 0.34)), a = d >= A && d < A + 0.62 ? 1 : 0, kk = (t - T.cospe) / 0.75;
      return [porco({ bar: 1 + 0.06 * inc * (d < A ? 1 : 0) + (d >= A ? 0.05 * onda(d, 4.5) * Math.exp(-(d - A) * 2.2) : 0), infla: d < A ? inc : 0, boca: a, lid: d < A ? 0 : d < A + 0.7 ? 1 : 0.4, olhar: [0, -0.3], feliz: d > A + 0.68 }, { pos: PORCO }), ...(kk > 0 && kk < 1 ? [cuspe(kk, { pos: [PORCO[0], 0.78, PORCO[2] + 0.35] })] : [])]; }
    case "s09": return [ze(t, pose({ f: d < 11.95 ? olha(C.murcha2, 0, 0) : olha(C.manso, 0.7, 0.2), lid: d < 11.55 ? 1 : 0.35, cb: 3 * Math.sign(onda(d, 1.1)) * (d > 11.9 ? 1 : 0.4), mE: [-120, 204], mD: [120, 204] }), {}, { pos: ZR, larg: 860, tag: "capim", g: { frente: (p, L) => capimNoZe(p, L.cab) } })];
    case "s10": return [boi(t, {})];
    case "s11": return [boi(t, {}), ...graosBoca(t, 4.12, 1.3, [15.6, 16.2])];
    case "s12": return [boi(t, { hx: 6 * onda(d, 0.3) }), ...graosBoca(t, 4.16, 1.34, [17.1, 17.75])];
    case "s13": { const k = cl((t - 18.3) / 1.0), x = mix(1.75, ZC[0], 1 - Math.pow(1 - k, 1.4)), an = k < 1; return [boi(t, { ore: d > 19.3 && d < 19.6 ? -24 : 0 }), ze(t, pose({ ...(an ? passo((t - 18.3) * 2.3) : {}), f: olha(an ? C.murcha2 : C.sabe, 0.9, an ? 0.4 : -0.1), vira: 0.75, tr: an ? 5 : 0, cb: d > 19.5 ? 4 : 0, mE: [-112 + (an ? 40 * onda(t, 2.3) : 0), 190], mD: [112 - (an ? 40 * onda(t, 2.3) : 0), 190] }), {}, { pos: [x, 0, ZC[2]], larg: 860 })]; }
    case "s14": { const k = ss(cl((d - 20.15) / 0.22)), v = fala(7, t); return [boi(t, {}), ze(t, cruza(v > 0.08 ? fal(C.sabe, v) : C.sabe, k, 0.6, d > 20.75 ? -4 : 2), MAOS, { pos: ZC, larg: 860 })]; }
    case "s15": { const k = ss(cl((t - 21.85) / 1.2)); return [boi(t, { yaw: mix(180, 104, k), hx: 46 * k, masca: t < 21.85 ? onda(d, 1.35) : 0.25 * onda(d, 1.0), ore: d > 21.62 && d < 21.95 ? -28 : 0, rabo: t < 21.85 ? 0.9 * onda(d, 0.45) : 0.3 }), ...graosBoca(t, 4.2, 1.36, [22.4])]; }
    case "s16": { const k = ss(cl((t - 23.1) / 0.95)); return [boi(t, { yaw: mix(32, 6, k), hx: 20 * (1 - k), hy: 212, masca: d > 24.1 ? 0.7 * onda(d, 1.6) : 0, rabo: 0.2, cara: { lid: d < 23.9 ? 0.3 : 0.12, olhar: [mix(-0.6, -0.5, k), 0], sob: d > 23.9 ? 0.8 : 0.2, pupila: 0.9, sorri: 0.2 } }), ...graosBoca(t, 4.0, 1.38, [23.5, 24.15])]; }
    case "s17": { const E = T.engole, m = cl(1 - (t - E + 0.05) / 0.14), eng = t >= E && t < E + 0.42, dep = t >= E + 0.42, go = m >= 0.125 ? -1 : cl((t - E - 0.09) / 0.33), v = fala(9, t); return [boi(t, { yaw: 4, hy: 212 - (eng ? 34 * Math.sin(Math.PI * cl((t - E) / 0.42)) : 0), milho: m, gole: dep ? -1 : go, masca: 0, rabo: 0.2, sobra: dep, fala: dep ? 0.12 + 0.8 * v : 0, cara: { roll: dep ? -7 * k01(d, 25.4, 0.3) : 0, lid: eng ? 1 : dep ? 0.3 : 0.1, olhar: [-0.35, 0], sob: dep ? 0.9 : 0.3, sorri: dep ? 1 : 0, pitch: eng ? -12 : 0, feliz: 0 } })]; }
    default: { const k = k01(d, 26.75, 0.3), c = d > 27.7 ? k01(d, 27.7, 0.3) : 0; // o Zé murcha: mão na testa; o boi pisca e continua sorrindo
      return [boi(t, { yaw: -14, hy: 228, milho: 0, masca: 0, sobra: true, fala: 0.12, rabo: 1.0 * onda(d, 0.9), cara: { sorri: 1, lid: 0.3, sob: 0.7, olhar: [-0.8, 0.1], pisco: d > 28.0 && d < 28.45 ? 1 : 0 } }), ze(t, pose({ f: c > 0.5 ? olha(C.murcha1, 0.4, 0) : olha(C.queixoCaido, 0.8, -0.1), vira: 0.5 * (1 - c), cb: 6 * c, tr: -2 * k, q: [0, 10 * c], mE: [mix(-130, -120, c), 190], mD: [mix(150, 96, c), mix(120, -116, c)], fD: true }), { hD: "aberta", gD: c > 0.5 ? -30 : 0 }, { pos: ZC, larg: 860 })]; }
  }
};
const MAOS: Partial<Mais> = { hE: "punho", hD: "punho" };
/** braços cruzados: cada mão vai para o braço do outro lado */
const cruza = (f: Rosto, k: number, vira: number, cb: number): Pose => pose({ f: olha(f, 0.75, 0), vira, cb, mE: [mix(-112, 74, k), mix(190, 96, k)], mD: [mix(112, -74, k), mix(190, 112, k)], cE: 1, cD: 1, fE: true, fD: true });
void ramp; void GENTE;
