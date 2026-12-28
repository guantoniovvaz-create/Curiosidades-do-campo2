// A GENTE do reel (Zé, Tonho, Doutor Gustavo), caras e gestos que se repetem: rir sacudido, virar balde, braço cruzado.
import { P2, Pose, Rosto, curva, gira, rad, seq, soma } from "../mundoSaci/elenco_corpo";
import { C, Cfg, F, Mais, R_TONHO, R_ZE, Roupa, deFrente as frente0, deLado as lado0, maoEm, medidas, pose } from "../mundoCurupira/elenco_corpo";
import { mao } from "../carpas/elenco_gente";
import type { Lugar } from "../mundoCurupira/elenco_corpo";
import { AGUA, balde, gota, jorro, pegas } from "./elenco_coisas";
import { Sprite, UN, V3, camera, cl, doCartao, noCartao, onda, ramp } from "./elenco_util";
import type { Pen } from "../pisa/toon";
import { INK, mix } from "../pisa/toon";
export { C, F, R_TONHO, R_ZE, mao, maoEm, pose, rad, seq, soma };
export type { Cfg, Mais, P2, Pose, Rosto, Roupa };
/** Doutor Gustavo: boné verde, polo cáqui de manga curta, calça jeans; sem bigode e sem óculos */
export const R_GUS: Roupa = { nome: "gus", sem: 4, manga: "curta", o: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" } };
/** o Tonho depois do banho: roupa escura de molhada */
export const R_MOLHADO: Roupa = { ...R_TONHO, nome: "tonho_molhado", o: { ...R_TONHO.o, jacket: "#2f568c", pants: "#382b20", cap: "#9c2f22" } };
export const deFrente = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number): Sprite => frente0(id, R, !P.careca && !P.hat[1] ? { ...P, hat: [P.hat[0], R.o.hat === "cap" ? -13 : -12, P.hat[2]] } : P, x, { un: UN, ...c }, t); // boné um dedo mais alto: a aba tapava a sobrancelha
export const deLado = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number): Sprite => lado0(id, R, P, x, { un: UN, ...c, ...(R.manga === "curta" ? { g: { ...c.g, naE: (p, m) => { antebraco(p, R, P, m.E, P.cE, 4, 0.2); c.g?.naE?.(p, m); }, naD: (p, m) => { antebraco(p, R, P, m.D, P.cD, 0, 0); c.g?.naD?.(p, m); } } } : {}) }, t);
/** manga curta no perfil: repinta de pele a metade de baixo do braço (mesma curva do braço de lado) */
const antebraco = (p: Pen, R: Roupa, P: Pose, M: P2, c: number, dx0: number, esc: number) => {
  const { HH, pern, tor } = medidas(R), A = rad(P.tr), qx = 300 + P.q[0], bot = 975 - pern * HH + P.q[1], chin = bot - tor * HH, S = gira([qx + 6, chin + 0.17 * HH], A, [qx, bot - 0.12 * HH]), a: P2 = [S[0] + dx0, S[1]];
  const lado = M[0] - a[0] + (M[1] - a[1]) * 0.625, sn = (lado >= 0 ? 1 : -1) * (c < 0 ? -1 : 1), dx = M[0] - a[0], dy = M[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, 122 * 122 - (d * d) / 4)) * 0.62 * Math.abs(c), cu = curva(a, [(a[0] + M[0]) / 2 - (dy / d) * h * sn, (a[1] + M[1]) / 2 + (dx / d) * h * sn], M, 16), F = cu.slice(8, 16), pele = mix(R.o.skin!, INK, esc), n = Math.atan2(cu[8][1] - cu[7][1], cu[8][0] - cu[7][0]) + Math.PI / 2;
  p.stroke(F, 62); p.stroke(F, 44, pele); p.stroke(F.map(([q, z]) => [q + 6, z + 10] as P2), 16, mix(R.o.skin!, "#8a4a2c", 0.3 + esc)); p.stroke([[cu[8][0] + Math.cos(n) * 27, cu[8][1] + Math.sin(n) * 27], [cu[8][0] - Math.cos(n) * 27, cu[8][1] - Math.sin(n) * 27]], 9);
};

export const K = {
  // Zé
  doido: F(["shock", "shock"], [-8, 3], "torta", { ro: 0.86, ba: 1 }), aiai: F("dot", [-8, 4], "wave"), caiu: F("lid", [-7, 4], "frown", { bk: 1.1 }), forcaP: F("squeeze", [6, -4], "teeth"), solta: F("dot", [-5, -2], "o"),
  desconfia: F(["slit", "lid"], [5, -2, -7, -6], "torta", { ba: 0.6 }), coca: F(["dot", "lid"], [-8, -5, 1, 0], "torta", { ba: 0.9 }), entende0: F("lid", [2, 1], "dash"), entende: F("shock", [-11, -8], "O", { ro: 1.2, ba: 0.6 }), feliz: F("happy", [-6, -5], "smileWide", { bk: 1.15 }), pasmo: F("shock", [-11, -9], "queixo", { ro: 1.12, ba: 0.55 }),
  espia: F(["squeeze", "shock"], [2, -2, -9, -7], "teeth", { ro: 0.95 }), ri: F("squeeze", [-6, -4], "riso", { ba: 0.75 }), concorda: F("happy", [-3, -3], "smile", { bk: 1.1 }), foco: F(["slit", "dot"], [4, -1, 3, -2], "lingua"),
  // Doutor
  calmo: F("lid", [-1, -2], "smirk"), serio: F("lid", [3, -2], "dash"), sabe: F(["lid", "happy"], [-1, -3, -8, -6], "smirk", { bk: 1.2 }), explica: F("dot", [-4, -4], "smile"), empurra: F("squeeze", [5, -3], "teeth", { bk: 0.8 }), orgulho: F("happy", [-6, -5], "smileWide"), segura: F("happy", [-2, 0], "aperta"),
  // Tonho
  gargalha: F("squeeze", [-7, -3], "riso", { ba: 0.95 }), gargalha2: F("squeeze", [-9, -1], "riso", { ba: 1.25, bk: 0.92 }), prende: F("happy", [-6, -4], "aperta"), convence: F(["lid", "happy"], [-2, -6, -10, -7], "smirk", { bk: 1.4 }), convence2: F(["happy", "lid"], [-6, -6, -1, -5], "grin", { ba: 0.7 }),
  esforco: F("squeeze", [6, -5], "teeth", { bk: 1.15 }), plateia: F(["happy", "lid"], [-7, -6, -3, -6], "grin", { bk: 1.15, ba: 0.8 }), ue: F("small", [-7, -5], "o"), afoba: F("shock", [4, -5], "teeth", { ro: 0.92 }), bufa: F("squeeze", [7, -5], "queixo", { ba: 0.5, bk: 0.9 }),
  irrita: F(["slit", "shock"], [9, -5, 8, -6], "teeth", { ro: 0.84, bk: 1.1 }), bravo: F("slit", [10, -5], "frown", { bk: 1.5 }), triunfo: F("happy", [-8, -7], "riso", { ba: 0.8 }), sacode: F("shock", [-6, -7], "teeth", { ro: 1.12, bk: 1.2 }), sacode2: F("squeeze", [-4, 2], "O", { ba: 0.7 }),
  queixo: F("shock", [-12, -9], "queixo", { ro: 1.24, ba: 1.25 }), quase: F("happy", [-7, -6], "smileWide", { bk: 1.2 }), gelou: F("shock", [-13, -8], "wave", { ro: 1.3 }), socorro: F("shock", [-13, -4], "O", { ro: 1.28, bk: 1.2, ba: 1 }), encharcado: F("slit", [-3, 4], "dash", { bk: 1.3 }), vai: F("squeeze", [-12, -2], "O", { ba: 0.55 }), atchim: F("squeeze", [8, -5], "queixo", { ba: 1, bk: 1.2 }), funga: F("lid", [-7, 5], "wave"),
};
/** risada que sacode: corpo quica e cabeça vai para trás (força 0..1) */
export const risada = (t: number, f = 1, hz = 4.6): Parameters<typeof soma>[1] => { const o = onda(t, hz); return { q: [3 * f * onda(t, hz / 2), -9 * f * Math.abs(o)], cb: 3.2 * f * o, tr: 1.6 * f * onda(t, hz / 2, 0.2) }; };
/** braço cruzado de verdade: um por cima do outro, mão enfiada */
export const CRUZA: Partial<Pose> = { mE: [66, 112], mD: [-66, 128], cE: 1, cD: 1, fE: true, fD: true };
export const suorFrente = (k: number) => (p: Pen, u: number) => { for (const [i, z] of [0, 0.34, 0.68].entries()) { const q = (k + z) % 1, s = i % 2 ? 1 : -1; gota(p, 300 + s * (46 + 26 * q) * u, 300 + (-24 + i * 9 - 18 * q + 42 * q * q) * u, 4.6 * u * (1 - 0.5 * q), s * -50, 4); } };
void AGUA; void rad;

/** alguém de frente virando um balde na boca do barril. `bico` = ponto do mundo onde fica a beirada quando o balde está tombado (ang ≥ 75) */
export type Vira = { id: string; R: Roupa; P: Pose; pos: V3; plano: string; /** 1 = o barril fica à direita dele na tela; -1 = à esquerda */ lado: 1 | -1; bico: V3; ang: number; /** desvio do balde em unidades (y para cima) */ sobe?: P2; agua?: number; jato?: { ini: number; fim: number; y1: number; z?: number; vx?: number; larg?: number }; x?: Partial<Mais>; c?: Partial<Cfg>; tag?: string };
export const viraBalde = (o: Vira, t: number): Sprite[] => {
  const cam = camera(o.plano, t), s = o.lado, ang = Math.round(o.ang / 2) * 2, W = noCartao(cam, o.bico, o.pos, UN), z0 = pegas([0, 0], 110 * s).bico, B: P2 = [W[0] - z0[0] + (o.sobe?.[0] ?? 0), W[1] - z0[1] + (o.sobe?.[1] ?? 0)].map((v) => Math.round(v / 2) * 2) as P2, G = pegas(B, ang * s), P: Pose = { ...o.P };
  P.mD = maoEm(o.R, P.q, s > 0 ? G.alca : G.fundo); P.mE = maoEm(o.R, P.q, s > 0 ? G.fundo : G.alca); P.fE = P.fD = false;
  // os braços passam por trás do balde e da cabeça; as duas mãos são pintadas de novo por cima dele
  const g = o.c?.g ?? {}, pele = o.R.o.skin!, des = (p: Pen, m: Lugar) => { balde(p, [300 + B[0], 975 - B[1]], ang * s, { mao: [300 + G.alca[0], 975 - G.alca[1]], agua: o.agua ?? 1 }); mao(p, m.E, m.aE, "segura", pele, -1); mao(p, m.D, m.aD, "segura", pele, 1); };
  const out: Sprite[] = [deFrente(o.id, o.R, P, { hE: "segura", hD: "segura", ...o.x }, { larg: 1100, topo: 200, sy: 1, pos: o.pos, ...o.c, tag: `${o.tag ?? ""}bd${B}|${ang}|${o.agua ?? 1}`, g: { ...g, meio: des } }, t)];
  if (o.jato && ang > 74) { const lip = doCartao(cam, o.pos, G.bico, 0.02); out.push(...jorro(`${o.id}_jato`, cam, lip, o.jato.z ?? 0, o.jato.y1, { ini: o.jato.ini, fim: o.jato.fim, vx: (o.jato.vx ?? 46) * s, larg: o.jato.larg, fase: t * 2.6 })); }
  return out;
};
void cl; void ramp;
