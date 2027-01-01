// Quem está em cada plano e o que faz. Nada guarda estado: tudo sai de t.
import MOUTH from "./mouth.json";
import { DUR, FPS, Sprite, T, V3, VP, cl, eo, mix, ss } from "./contrato";
import { C, Cfg, Lugar, Mais, R_MULHER, R_TONHO, R_ZE, Roupa, gente, maoPara, pose } from "../carpas/elenco_gente";
import { doze, onda, pulso } from "../carpas/elenco_util";
import { P2, Pose, Rosto, curva, pisca } from "../mundoSaci/elenco_corpo";
import { INK, Pen } from "../pisa/toon";
import { COR, RET, UV, Vaca, aplicador, arame, coracao, desIma, eso, ima, imaClipes, naVaca, prego, touceira, vaca } from "./vaca";
const M = MOUTH as { f0: number; v: number[] }[];
const fala = (i: number, t: number, de = -1, ate = 99) => { const f = Math.round(t * FPS) - M[i].f0; return t >= de && t < ate && f >= 0 && f < M[i].v.length ? cl(M[i].v[f]) : 0; };
const olha = (f: Rosto, x: number, y: number): Rosto => ({ ...f, olhar: [x, y] });
const fal = (f: Rosto, v: number): Rosto => (v < 0.1 ? f : { ...f, b: v < 0.5 ? "o" : "O", bk: 0.75 + 0.4 * v, ba: 0.5 + 0.5 * v });
const k01 = (t: number, a: number, d: number) => eo(cl((t - a) / d)), s01 = (t: number, a: number, d: number) => ss(cl((t - a) / d));
const alg = (id: string, R: Roupa, t: number, P: Pose, x: Partial<Mais>, c: Cfg): Sprite => gente(id, R, { ...P, lid: Math.max(P.lid, pisca(doze(t) + 40, R.sem) ? 1 : 0) }, x, { sombra: 0.42, sy: 1 + 0.008 * Math.sin(t * 2.6 + R.sem), ...c });
const passo = (f: number, L = 74): Partial<Pose> => { const q = (h: number): P2 => { const a = (f + h) * 6.283; return [L * Math.cos(a), -34 * Math.max(0, -Math.sin(a))]; }; return { pe: [q(0.5), q(0)], q: [0, 6 - 8 * Math.abs(Math.sin(f * 6.283))] }; };
/** a veterinária: jaleco branco, cabelo castanho e estetoscópio */
const R_VET: Roupa = { ...R_MULHER, nome: "vet", sem: 11, saia: 190, o: { ...R_MULHER.o, jacket: "#eef3f7", hair: "#5a2f1c", boots: "#3d6a4a", skin: "#d9a077" } };
const esteto = (p: Pen, m: Lugar) => { const x = m.cab[0], y = m.queixo, A = curva([x - 46, y - 4], [x - 40, y + 70], [x + 4, y + 92], 12), B = curva([x + 46, y - 4], [x + 44, y + 70], [x + 4, y + 92], 12), D = curva([x + 4, y + 92], [x + 6, y + 130], [x + 34, y + 146], 8); for (const c of [A, B, D]) p.stroke(c, 17); for (const c of [A, B, D]) p.stroke(c, 7, "#3f8f8a"); p.dot(x + 36, y + 148, 19); p.dot(x + 36, y + 148, 12, "#d5dde8"); };

// ---------------- a vaca
const bi = (t: number, o: Vaca, e: Partial<Sprite> = {}): Sprite => vaca({ rabo: 3 * onda(t, 0.45) + 3, oE: 8 * pulso(t % 2.3, 0.3, 0.06, 5), lid: pisca(doze(t) + 40, 5) ? 1 : 0.1, ...o }, { pos: VP, ...e });
/** uma coisa descendo por dentro: k 0..1 no cano, acima de 1 cai até o fundo da bolsa */
const dentroDela = (q: "prego" | "ima", k: number, un: number, fim: { x: number; y: number; a: number }, dz = 0.02): Sprite => {
  const e = eso(Math.min(1, k)), c = cl(k - 1), x = mix(e.q[0], fim.x, c), y = mix(e.q[1], fim.y, c * c), a = mix(e.a, fim.a, ss(c));
  return (q === "prego" ? prego : ima)(`${q}${0}`, naVaca([x, y], VP, dz), a, un); };
const PF = { x: RET.x + 20, y: RET.y + 38, a: -0.3 }, IF = { x: RET.x - 6, y: RET.y + 50, a: 0.06 };
const cor = (t: number, k = 1): Sprite[] => k < 0.05 ? [] : [((s) => ({ ...s, sx: (s.sx ?? 1) * k, sy: (s.sy ?? 1) * k }))(coracao(naVaca(COR, VP, 0.015), UV * 0.25, bate(t), null))];
const bate = (t: number) => Math.max(pulso(t % 0.72, 0, 0.05, 9), 0.6 * pulso(t % 0.72, 0.2, 0.05, 9));

// ---------------- o começo e o fim são a mesma função: w = t no s01, t - DUR no s21
const abre = (w: number, t: number): Sprite[] => {
  const d = doze(w), v = w < 0 ? fala(8, t) : 0, h = s01(d, -0.7, 0.9), q = 0.5 + 0.5 * onda(w, 0.4), bar = s01(w, 0.6, 1.1), k = 0.4 + 0.06 * w + 0.012 * onda(w, 1.1);
  return [alg("tonho", R_TONHO, w, pose({ f: w < -0.16 ? olha(fal(C.ue, v), 0.5, 0.4) : olha(C.queixoCaido, 0.7, 0.6), vira: mix(0.15, 0.45, h), tr: 1.5 * q, cb: mix(-2, 4, h), mE: [mix(-146, -128, h), mix(-96, -92, h) + 3 * onda(d, 2)], mD: [mix(118, 128, h), mix(150, -92, h)], fE: true, fD: true }), { hE: "aberta", hD: "aberta", gE: mix(0, 12, h), gD: -12 * h }, { pos: [-0.92, 0, -3.3], larg: 900 }),
    alg("ze", R_ZE, w, pose({ f: olha(C.pasma, 0.5, 0.6), vira: 0.35, tr: 1.5 * onda(w, 0.4), cb: 3 + 2 * onda(d, 0.5), mE: [-112, 190], mD: [112, 190] }), {}, { pos: [-0.4, 0, -3.35] }),
    vaca({ gar: true, bar, rabo: 3 * onda(w, 0.5) + 3, lid: w > 0.9 && w < 1.02 ? 1 : 0.1, olhar: [-0.4 + 0.25 * onda(w, 0.3), 0.5], sob: 0.7, sorri: 0.2, yaw: 38, cab: [0, 6 * onda(w, 0.5)], oE: 6 * onda(w, 1), oD: -6 * onda(w, 1) }, { pos: VP }),
    ...cor(w + 7.2, bar < 0.8 ? 0 : s01(w, 1.28, 0.36)), dentroDela("prego", k, UV * 0.66, PF)]; };

// ---------------- dentro da bolsa: [x, y, rot]
type Pt3 = [number, number, number];
const lerp = (a: Pt3, b: Pt3, k: number): Pt3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const PR: Pt3 = [0.44, -0.6, -0.5], AR: Pt3 = [-0.46, -0.6, 0.35], IR: Pt3 = [0, -0.7, 0.04], UP = 0.0021, UI = 0.002;
const pD = (p: Pt3, z = 0.1) => prego("prego0", [p[0], p[1], z], p[2], UP), aD = (p: Pt3, z = 0.09) => arame("arame0", [p[0], p[1], z], p[2], UP), iD = (p: Pt3, z = 0.12) => ima("ima0", [p[0], p[1], z], p[2], UI);
/** grudados no ímã: o prego deitado em cima, o arame embaixo na frente */
const PG: Pt3 = [0.03, -0.567, 0.02], AG: Pt3 = [-0.03, -0.835, 0.06];
const queda = (t: number, a: number, x: number, y1: number, rot: [number, number], quica: number): Pt3 => { const k = (t - a + 0.36) / 0.36; if (k < 1) return [x, mix(1.15, y1, Math.max(0, k) ** 2), mix(rot[0], rot[1], k)]; const u = t - a, b = Math.exp(-u * 6); return [x + 0.06 * (1 - b), y1 + quica * b * Math.abs(Math.sin(u * 11)), rot[1] + 0.35 * b * Math.sin(u * 15)]; };
const coraD = (t: number, cara: "medo" | "feliz", foge = 0, ol = -1) => coracao([1.52 + foge, -0.12, 0.02], 0.0012, bate(t), cara, ol);

const PS: V3 = [1.42, 0, VP[2] + 0.08], PV: V3 = [1.2, 0, -1.2], PT: V3 = [-1.56, 0, -1.9];
const imaNaMao = (s = 0.62, x = -96) => ({ naE: (p: Pen, m: Lugar) => { p.g.save(); p.g.translate(m.E[0] + x, m.E[1] - 2); p.g.rotate(-0.08); desIma(p, s); p.g.restore(); }, meio: esteto });
/** caixa de pregos vazia, segurada pelos lados */
const caixa = (p: Pen, m: Lugar) => { const x = (m.E[0] + m.D[0]) / 2, y = (m.E[1] + m.D[1]) / 2 + 6, g = p.g; p.poly([[x - 126, y - 58], [x - 100, y - 96], [x + 100, y - 96], [x + 126, y - 58]], "#4a2a1c", 9); p.poly([[x - 112, y - 62], [x - 94, y - 86], [x + 94, y - 86], [x + 112, y - 62]], "#2c1712", 0); p.poly([[x - 130, y - 60], [x + 130, y - 60], [x + 120, y + 62], [x - 120, y + 62]], "#d9a35c", 10); p.stroke([[x - 120, y - 42], [x + 120, y - 42]], 5, "#b57c3c"); g.font = "900 44px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText("PREGOS", x, y + 12); };

export const cena = (pl: string, t: number): Sprite[] => {
  const d = doze(t);
  switch (pl) {
    case "s01": return abre(t, t);
    case "s21": return abre(t - DUR, t);
    case "s02": { const k = mix(0.54, 0.9, cl((t - 2.42) / 1.6)) + 0.012 * onda(t, 2.2); return [bi(t, { gar: true, bar: 1, olhar: [-0.5, 0.7], sob: 1, sorri: 0.1, lid: t > 3.5 && t < 3.62 ? 1 : 0 }), ...cor(t), dentroDela("prego", k, UV * 0.66, PF)]; }
    case "s03": return [pD(queda(t, T.cai, 0.06, -0.68, [1.5, 3.3], 0.34)), coraD(t, "medo")];
    case "s04": { const pre = s01(t, 5.95, 0.25), bo = k01(t, T.morde - 0.06, 0.12), sai = s01(t, 6.46, 0.34), dep = t >= T.morde + 0.06; return [
      bi(t, { yaw: 44, pitch: 14 - 8 * sai, cab: [54 + 36 * bo, 438 - 26 * pre + 74 * bo - 90 * sai + 5 * onda(d, 1.2)], ab: dep ? 0 : pre, olhar: [0.4, 0.8], feno: dep, pregoBoca: dep ? 1 : 0, masca: dep ? onda(t, 2.4) : 0, lid: dep ? 0.5 : 0.15, sob: 0.4, oE: 8 * onda(t, 1.1), oD: -8 * onda(t, 1.1) }),
      ...(dep ? [] : [prego("prego0", [mix(0.92, 0.91, bo), mix(0.19, 0.15, bo), VP[2] + 0.16], mix(-1.2, -2.79, bo), 0.00115)]), touceira("touc0", [0.72, 0, VP[2] + 0.12], 0.00095, dep ? 7 : 18, onda(t, 0.7)), touceira("touc1", [1.2, 0, VP[2] - 0.05], 0.0008, 12, onda(t, 0.7, 0.2))]; }
    case "s05": { const G = T.gole, g = t >= G, b = (t - G) / 0.55, suga = cl((t - 7.43) / 0.27); return [bi(t, { yaw: 36, pitch: g && b < 0.5 ? -10 * Math.sin(Math.PI * cl(b * 2)) : 2, cab: [0, (g ? 0 : 6 * onda(t, 1.9)) - (g ? 26 * Math.sin(Math.PI * cl(b)) : 0)], feno: !g, pregoBoca: 1 - suga, masca: g ? 0 : onda(t, 1.9), bojo: g && b < 1 ? b : -1, lid: g && b < 0.7 ? 1 : 0.35, sorri: g ? 1 : 0.5, sob: 0.3, olhar: [-0.2, 0.1] })]; }
    case "s06": { const k = cl((t - 8.44) / 0.8), f = cl((t - 9.24) / 0.2); return [bi(t, { gar: true, bar: 1, olhar: [-0.5, 0.7], sob: 0.8, sorri: 0.2, lid: t > 9.3 && t < 9.44 ? 1 : 0 }), ...cor(t), dentroDela("prego", mix(0.4, 1, k) + f, UV * 0.66, PF)]; }
    case "s07": { const e = 0.07 * Math.max(0, onda(t, 1.0, 0.05)); return [pD([0.66 + e * 0.6, -0.42 + e * 0.3, -0.5]), coraD(t, "medo", 0.07 * Math.max(0, onda(t, 1.0)) + 0.006 * onda(t, 12), -1)]; }
    case "s08": { const k = cl((t - 11.82) / 1.05), x = mix(2.15, PV[0], 1 - Math.pow(1 - k, 1.4)), an = k < 1, h = k01(d, 13.05, 0.28), b = 5 * onda(d, 1.1) * h; return [bi(t, { olhar: [d > 12.3 ? 0.9 : 0.3, -0.1], sob: d > 13.2 ? 1 : 0.2, oE: 10, oD: -10, sorri: 0.4 }),
      alg("vet", R_VET, t, pose({ ...(an ? passo((t - 11.82) * 2.2, 60) : {}), f: olha(h > 0.5 ? C.orgulho : C.sereno, -0.6, 0), vira: -0.5 * (1 - 0.5 * h), tr: an ? -4 : 0, mE: [mix(-116, -150, h), mix(150, -66, h) + b], mD: [112, 190], fE: true }), { hE: "segura" }, { pos: [x + 0.14, 0, PV[2]], larg: 1000, tag: "ima", g: imaNaMao() })]; }
    case "s09": { const r = Math.abs(onda(t, 2.3)), v = fala(3, t, 13.9, 15.28), ri = d > 15.25; return [alg("tonho", R_TONHO, t, pose({ f: ri ? C.gargalha : v > 0.08 ? fal(C.deboche, v) : C.deboche, tr: ri ? 5 * onda(d, 1.15) : 2, cb: ri ? -8 + 9 * r : 3 * onda(d, 1.3), q: [ri ? 6 * onda(d, 1.1) : 0, ri ? 8 + 10 * r : 0], vira: 0.3, mE: [-70, 98], mD: [mix(118, 214, k01(d, 13.66, 0.2)), mix(190, 30, k01(d, 13.66, 0.2)) + 8 * onda(d, 2.2)], fE: true, fD: true }), { hE: "punho", hD: "aponta" }, { pos: PT, larg: 1000 })]; }
    case "s10": { const k = k01(d, 16.2, 0.2), b = d < 17.3 ? 26 * onda(d, 2.4) : 0; return [alg("vet", R_VET, t, pose({ f: olha(C.sabe, -0.3, 0), vira: -0.2, cb: 2.5 * onda(d, 2.4), mE: [-138, 34], mD: [mix(118, 146, k) + 0.5 * b, mix(190, -66, k)], fE: true, fD: true }), { hE: "segura", hD: "aponta", gD: 20 + b }, { pos: PV, larg: 1000, tag: "ima", g: imaNaMao() })]; }
    case "s11": { // o aplicador leva o ímã até a boca; ela engole
      const ch = mix(0.93, 1, s01(t, 17.5, 0.42)), sai = s01(t, T.poe + 0.18, 0.3), G = T.goleIma, g = t >= G, b = (t - G) / 0.5, fecha = s01(t, T.poe + 0.2, 0.14), cab: P2 = [0, -26 - (g ? 24 * Math.sin(Math.PI * cl(b)) : 0)];
      const boca = naVaca([1130, 600], VP, 0.05), a = 3.38, tip = 330 * 0.00092, rx = mix(0.34, 0, ch) + 0.16 * sai, cx = boca[0] - Math.cos(a) * (tip + rx), cy = boca[1] + Math.sin(a) * (tip + rx) - 0.3 * sai, h: P2 = [cx - Math.cos(a) * 438 * 0.00092, cy + Math.sin(a) * 438 * 0.00092], P = pose({ f: olha(C.mira, -0.7, 0.2), vira: -0.5, tr: -4, mD: [112, 186], fE: true });
      return [bi(t, { yaw: 40, pitch: -6, cab, ab: 1 - fecha, lid: fecha > 0.5 && t < G + 0.4 ? 1 : 0.1, olhar: [0.7, 0.3], sob: 0.8, sorri: g ? 1 : 0.1, bojo: g && b < 1 ? b : -1 }),
        aplicador([cx, cy, VP[2] + 0.05], a, 0.00092, t < T.poe + 0.1 ? 1 : 0), alg("vet", R_VET, t, { ...P, mE: maoPara(R_VET, P.q, PS, h) }, { hE: "segura" }, { pos: PS, larg: 1000, tag: "ap", g: { meio: esteto } })]; }
    case "s12": { const k = mix(0.3, 0.85, Math.pow(cl((t - 19) / 0.95), 1.2)); return [bi(t, { gar: true, bar: 1, olhar: [-0.5, 0.8], sob: 1, sorri: 0.2, lid: 0 }), ...cor(t), dentroDela("prego", 2, UV * 0.66, PF, 0.018), dentroDela("ima", k, UV * 0.46, IF)]; }
    case "s13": { const v = fala(5, t, 19.9, 21.75), k = k01(d, 20.0, 0.25), s = onda(d, 2.2), m = d > 21.9 ? k01(d, 21.9, 0.25) : 0; return [alg("tonho", R_TONHO, t, pose({ f: m > 0.5 ? olha(C.desespero, 0.7, 0) : v > 0.08 ? fal(C.berro, Math.max(0.3, v)) : C.desespero, cb: 5 * s, tr: 2.5 * s, vira: 0.3 * m, q: [0, -8 * k + 6 * m], mE: [-132, mix(150, -104, k) + 4 * s], mD: [mix(132, 190, m), mix(mix(150, -104, k) - 4 * s, 24, m)], fE: true, fD: true, hat: [0, -6 * k, 0] }), { hE: "aberta", hD: m > 0.5 ? "aponta" : "aberta", gE: 10, gD: -10 * (1 - m) }, { pos: PT, larg: 1000 })]; }
    case "s23": return [bi(t, { yaw: 30, cab: [0, 5 * onda(t, 1.9)], feno: true, masca: onda(t, 1.9), olhar: [-0.95, 0.1], lid: 0.45, sob: 0.2, sorri: 0.4, oE: 12 * onda(t, 1.4), oD: -12 * onda(t, 1.4) })];
    case "s14": { const k = mix(0.55, 1, Math.pow(cl((t - 23.3) / 1.15), 1.6)), f = cl((t - 24.45) / 0.14), y = t > 24.59 ? 5 * onda(t, 7) * Math.exp(-(t - 24.59) * 9) : 0; return [bi(t, { gar: true, bar: 1, cab: [0, y], olhar: [-0.5, 0.8], sob: 0.9, sorri: 0.3, lid: t > 24.59 && t < 24.72 ? 1 : 0 }), ...cor(t), dentroDela("prego", 2, UV * 0.66, PF, 0.018), dentroDela("ima", k + f, UV * 0.46, IF)]; }
    case "s15": { const j = t > T.caiIma ? 0.12 * Math.exp(-(t - T.caiIma) * 7) * Math.abs(Math.sin((t - T.caiIma) * 14)) : 0; return [pD([PR[0] + 0.05, PR[1] + j, PR[2] + j]), aD([AR[0], AR[1] + j, AR[2] - j]), iD(queda(t, T.caiIma, -0.06, IR[1], [0.5, 0.04], 0.1)), coraD(t, "medo")]; }
    case "s22": { const y = -16 * Math.abs(onda(t, 1.6)); return [bi(t, { gar: true, bar: 1, cab: [6 * onda(t, 0.8), y], olhar: [-0.6, 0.8], sob: 0.6, sorri: 0.7, oE: 16 * onda(t, 3.2), oD: -16 * onda(t, 3.2), lid: t > 26.6 && t < 26.72 ? 1 : 0 }), ...cor(t), dentroDela("prego", 2, UV * 0.66, PF, 0.018), dentroDela("ima", 2, UV * 0.46, IF)]; }
    case "s16": { const vo = (a: Pt3, b: Pt3, t1: number): Pt3 => { const k = cl((t - t1 + 0.24) / 0.24), tr = t > t1 - 0.7 && k <= 0 ? 0.02 * onda(t, 15) : 0, r = lerp(a, b, k * k); return [r[0] + tr, r[1] + Math.abs(tr) + 0.2 * Math.sin(Math.PI * k), r[2] + tr]; }, s = t > T.gruda ? 0.03 * onda(t, 9) * (Math.exp(-(t - T.gruda) * 8) + (t > T.gruda2 ? Math.exp(-(t - T.gruda2) * 8) : 0)) : 0, m = (p: Pt3, k: boolean): Pt3 => (k ? [p[0], p[1] + s, p[2]] : p);
      return [pD(m(vo([PR[0] + 0.05, PR[1], PR[2]], PG, T.gruda), t >= T.gruda), 0.11), aD(m(vo([AR[0], AR[1], AR[2]], AG, T.gruda2), t >= T.gruda2), 0.14), iD([IR[0], IR[1] + s, IR[2]])]; }
    case "s17": { const b = onda(t, 1.3); return [alg("vet", R_VET, t, pose({ f: olha(C.pisca, -0.5, 0.2), vira: -0.3, cb: 3 * onda(d, 0.9), mE: [-172, 20 + 6 * b], mD: [112, 110], fE: true }), { hE: "segura" }, { pos: PV, larg: 1100, tag: `cl${Math.round(b * 5)}`, g: { naE: (p, m) => { p.g.save(); p.g.translate(m.E[0] - 92, m.E[1]); p.g.scale(0.72, 0.72); imaClipes(p, Math.round(b * 5) / 5); p.g.restore(); }, meio: esteto } })]; }
    case "s18": { const e = 0.03 * Math.max(0, onda(t, 1.4)); return [pD([PG[0] + 0.3 + e, PG[1] + 0.07, PG[2]], 0.11), aD([AG[0] + 0.3 + e, AG[1] + 0.06, AG[2]], 0.14), iD([IR[0] + 0.3 + e, IR[1] + 0.06, IR[2]]), coraD(t, "feliz")]; }
    case "s19": return [alg("ze", R_ZE, t, pose({ f: olha(C.contente, -0.5, 0), vira: -0.35, cb: 4 * onda(d, 1.0), tr: 2, q: [0, -8 * Math.abs(onda(d, 1.0))], mE: [-176, 20 + 6 * onda(d, 1.8)], mD: [168, -96 + 12 * onda(d, 2)], fE: true, fD: true }), { hE: "aberta", hD: "aberta" }, { pos: [1.24, 0, -1.2], larg: 1000 }), bi(t, { yaw: 34, roll: 4 * onda(t, 0.9), feliz: 1, sorri: 1, ab: 0.35 * Math.max(0, onda(t, 1.8)), cab: [0, 7 * onda(t, 0.9)], oE: 12 * onda(t, 1.8), oD: -12 * onda(t, 1.8) })];
    default: { const k = k01(d, 34.15, 0.25), c = d < 34.1; return [alg("tonho", R_TONHO, t, pose({ f: c ? olha(d < 33.75 ? C.ue : C.pasma, 0, 0.9) : olha({ ...C.murcha2, sob: [5, -4, 5, -4] }, 0.95, 0.05), cb: mix(7, 1, k), vira: 0.55 * k, mE: [-128, 92 - 10 * Math.abs(onda(d, 2.5)) * (c ? 1 : 0)], mD: [128, 92 - 10 * Math.abs(onda(d, 2.5)) * (c ? 1 : 0)], fE: true, fD: true }), { hE: "punho", hD: "punho" }, { pos: PT, larg: 860, tag: "cx", g: { meio: caixa } })]; }
  }
};
