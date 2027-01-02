// "NASCI COM 1% DE BATERIA", piloto do Planeta Sem Noção: planos, câmera e atuação, tudo amarrado às palavras da voz (captions.json).
import * as THREE from "three";
import { Boneco, Cabo, Look, Pose, V, add, plugue, rbox, mat, ss, visorTex } from "./bonecos";
import { CABOS, GZERO, Luz, MZERO, Mundo, R, TORRE, VOLTA, carrinho, escada, lugar, mTorre, rnd } from "./mundo";
import CAPTIONS from "./captions.json";
import MOUTH from "./mouth.json";

type Cap = { w: string; s: number; e: number; line: string };
const C = CAPTIONS as Cap[], LN = (l: number) => C.filter((c) => Number(c.line) === l);
/** começo da palavra i da fala l */
export const w = (l: number, i: number) => LN(l)[i].s;
export const DUR = Math.round((C[C.length - 1].e + 1.75) * 30) / 30;
const M4 = THREE.Matrix4, T = (x: number, y: number, z: number, ry = 0) => new M4().makeRotationY(ry).setPosition(x, y, z);
const HO = (x: number, y = 0, z = 0) => T(600 + x, y, z), TT = (x: number, y: number, z: number, ry = 0) => mTorre.clone().multiply(T(x, y + TORRE.H, z, ry)), TB = (x: number, y: number, z: number) => mTorre.clone().multiply(T(x, y, z));
const em = (m: THREE.Matrix4, x: number, y: number, z: number) => V(x, y, z).applyMatrix4(m);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k, c01 = (x: number) => Math.max(0, Math.min(1, x));
/** sobe de 0 a 1 em d segundos passando um pouco do ponto */
const mola = (x: number) => { const u = c01(x); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
const boca = (t: number) => { const f = Math.floor(t * 30), m = (MOUTH as { f0: number; v: number[] }[]).find((q) => f >= q.f0 && f < q.f0 + q.v.length); return m ? m.v[f - m.f0] : 0; };

// ------------------------------------------------------------------ tempos
export const TT0 = { apaga: w(8, 6) + 0.05, encaixa: w(15, 0) + 0.22, acende: w(15, 1) - 0.05, racha: w(16, 6), zero1: w(16, 11) - 0.05, dez: w(16, 14), mil: w(16, 16) };
export const NOITE_IA = w(7, 0);
export const luzDe = (t: number, id: string): Luz => {
  const on = TT0.acende, noite = t < NOITE_IA ? 0 : 1; let torre = noite ? 1 : 0.25, forca = (_d: number) => torre;
  if (t >= TT0.apaga) { const u = t - TT0.apaga, pisca = u < 0.34 ? (Math.floor(u / 0.085) % 2 ? 0.75 : 0.25) : 0; torre = u < 0.34 ? pisca : Math.max(0, 0.25 * (1 - (u - 0.34) / 0.25)); forca = (d) => (u < 0.5 + d * 0.016 ? (u < 0.34 ? pisca : 0.5) : 0); }
  if (t >= on) { const u = t - on; torre = ss(u / 0.35); forca = (d) => ss((u - Math.min(1.5, d / 22)) / 0.22); }
  return { noite, torre, forca, sol: t >= on ? ss((t - on - 0.2) / 0.9) * 0.62 : 0, visorTorre: 0, topo: ["olhaVisor", "visor1", "espanto", "buraco", "buracoperto", "igual", "entende", "dar", "encaixa", "racha", "pinga", "placar", "naocabia", "olhaceu", "rostoceu", "outro", "alien"].includes(id) };
};

// ------------------------------------------------------------------ planos
type Cam = [number, number, number, number, number, number, number];
export type Plano = { a: number; id: string; anc: THREE.Matrix4 | ((t: number) => THREE.Matrix4); c: [Cam, Cam?]; onde?: "rua" | "hosp" | "outro"; lin?: boolean; /** px que a imagem sobe, para a legenda ter lugar */ sobe?: number };
const L0 = lugar(0), sAnda = (t: number) => -2.2 + (t - w(5, 12)) * 0.75;
const corre = (t: number) => (t - w(12, 0)) * 5.0;
const SC = [10, 47, 84];
const qEsc = (t: number) => (t < w(12, 6) - 0.05 ? 0.2 + (t - w(12, 4)) * 0.2 : 0.54 + (t - w(12, 5)) * 0.2);
const ancEsc = (t: number) => { const e = escada(qEsc(t)); return mTorre.clone().multiply(T(0, e.p.y, 0, e.a)); };
const NF = { x: -0.15, z: 1.6 };            // Nico na frente do painel da torre
const ALIEN = (() => { const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.5), p = V(0, 9.03, 0).applyQuaternion(q); p.y -= 9; return new M4().compose(p, q, V(1, 1, 1)); })();
const mOutro = new M4();
export const PLANOS: Plano[] = ([
  { a: 0, id: "bebes", onde: "hosp", anc: HO(0), c: [[0.85, 1.28, 1.72, -0.42, 1.03, 0, 47], [0.95, 1.3, 1.9, -0.44, 1.03, 0, 47]] },
  { a: w(1, 2), id: "bebes", onde: "hosp", anc: HO(0), c: [[-1.9, 1.35, 2.5, -1.75, 1.0, 0, 45], [-0.7, 1.35, 2.5, -0.85, 1.0, 0, 45]], lin: true },
  { a: w(1, 10), id: "bebes", onde: "hosp", anc: HO(0), c: [[0.3, 1.25, 1.75, 0, 1.04, 0, 44], [0.3, 1.15, 1.25, 0, 1.0, 0.05, 42]] },
  { a: w(2, 0), id: "bebe99", onde: "hosp", anc: HO(0), c: [[-1.35, 1.3, -1.75, -1.0, 1.08, 0, 42], [-1.2, 1.22, -1.5, -0.98, 1.1, 0, 40]] },
  { a: w(2, 4), id: "medico", onde: "hosp", anc: HO(0), c: [[-0.65, 1.45, 2.6, 0.5, 1.12, 0, 47], [-0.5, 1.4, 2.4, 0.5, 1.12, 0, 46]] },
  { a: w(2, 9), id: "tapa", onde: "hosp", anc: HO(0), c: [[-0.25, 1.25, 1.5, 0.26, 0.98, 0.05, 42], [-0.15, 1.2, 1.35, 0.26, 0.97, 0.05, 42]] },
  { a: w(2, 13), id: "medfala", onde: "hosp", anc: HO(0), c: [[-0.75, 1.5, 1.75, 0.72, 1.3, 0.1, 42], [-0.6, 1.48, 1.55, 0.72, 1.3, 0.1, 40]] },
  { a: w(3, 0), id: "nico12", anc: L0, c: [[-0.75, 1.25, 2.9, 0, 0.82, 0, 42], [-0.55, 1.15, 2.35, 0, 0.84, 0, 42]] },
  { a: w(4, 0), id: "rua", anc: L0, c: [[1.6, 2.0, 5.9, 0.1, 0.9, 0, 48], [0.8, 1.8, 5.3, 0, 0.9, 0, 48]] },
  { a: w(4, 3), id: "corredor", anc: (t) => lugar(18 + (t - w(4, 3)) * 4.2, 0.2), c: [[-2.1, 1.35, 1.5, 0.15, 0.78, 0, 44], [-1.8, 1.25, 1.4, 0.1, 0.78, 0, 42]] },
  { a: w(4, 6), id: "risada", anc: lugar(24.5, 0), c: [[-0.55, 1.35, 2.6, 0, 0.85, 0, 42], [-0.35, 1.25, 2.2, 0, 0.9, 0, 42]] },
  { a: w(4, 10), id: "zero", anc: lugar(34, 0), c: [[-0.5, 1.45, 2.9, 0, 0.95, 0, 42], [-0.35, 1.35, 2.4, 0, 1.0, 0, 42]] },
  { a: w(4, 15), id: "dorme", anc: lugar(34, 0), c: [[-0.5, 1.15, -2.9, 0, 0.9, 0, 42], [-0.35, 1.1, -2.6, 0, 0.88, 0, 42]] },
  { a: w(5, 0), id: "devagar", anc: lugar(-8, 0), c: [[0.6, 1.5, 5.2, 0, 0.95, 0, 44], [0.2, 1.35, 4.4, 0, 0.9, 0, 44]] },
  { a: w(5, 5), id: "pula", anc: lugar(-14, 0), c: [[0, 1.35, 5.2, 0.1, 0.85, 0, 52], [0, 1.3, 4.8, 0.1, 0.85, 0, 52]] },
  { a: w(5, 7), id: "semrir", anc: lugar(-14, 0), c: [[0.3, 1.25, 1.95, 0, 0.92, 0, 42], [0.15, 1.18, 1.65, 0, 0.93, 0, 40]] },
  { a: w(5, 12), id: "carrinho", anc: (t) => lugar(sAnda(t), 0), c: [[0.7, 1.6, 5.3, -0.75, 1.0, 0, 46], [0.3, 1.5, 4.8, -0.75, 1.0, 0, 46]] },
  { a: w(5, 16), id: "carrinho", anc: (t) => lugar(sAnda(t), 0), c: [[2.5, 1.35, 1.6, -0.7, 1.0, 0, 42], [2.2, 1.3, 1.5, -0.7, 1.02, 0, 42]] },
  { a: w(6, 0), id: "dudu", anc: (t) => lugar(sAnda(t), 0), c: [[0.95, 1.05, 3.9, -0.3, 1.02, 1.25, 38], [0.8, 1.0, 3.6, -0.3, 1.04, 1.25, 38]] },
  { a: w(6, 2), id: "dudu99", anc: (t) => lugar(sAnda(t), 0), c: [[-2.55, 1.35, 2.8, -0.25, 0.9, 1.33, 43], [-2.35, 1.28, 2.65, -0.25, 0.9, 1.33, 42]], sobe: 210 },
  { a: w(6, 8), id: "piada", anc: (t) => lugar(sAnda(t), 0), c: [[1.3, 1.45, 4.7, -0.5, 1.0, 0.5, 44], [1.0, 1.4, 4.3, -0.5, 1.0, 0.5, 44]] },
  { a: w(7, 0), id: "torre", anc: mTorre, c: [[1.6, 2.1, 13.8, 0, 6.3, 0, 60], [0.6, 2.4, 11.6, 0, 6.0, 0, 60]] },
  { a: w(7, 6), id: "carga", anc: mTorre.clone().multiply(T(0, 0, 0, 0.72)), c: [[0.4, 1.5, 6.2, -0.2, 0.78, 2.6, 43], [0.5, 1.4, 5.8, -0.3, 0.76, 2.6, 42]] },
  { a: w(7, 12), id: "menoseu", anc: mTorre, c: [[2.0, 1.5, 7.9, 0.75, 0.75, 4.4, 46], [1.8, 1.4, 7.4, 0.8, 0.75, 4.5, 44]] },
  { a: w(7, 14), id: "naoencaixa", anc: mTorre, c: [[1.35, 1.2, 2.95, 0.05, 0.62, 2.2, 42], [1.2, 1.1, 2.8, 0.05, 0.6, 2.17, 40]] },
  { a: w(7, 18) - 0.1, id: "naoencaixa", anc: mTorre, c: [[1.15, 1.3, 1.5, -0.03, 0.78, 2.45, 50], [1.0, 1.25, 1.55, -0.03, 0.8, 2.45, 46]] },
  { a: w(8, 0), id: "noite", anc: mTorre, c: [[-5.5, 4.5, 20, 0, 4.8, 0, 58], [-4.2, 4.2, 18, 0, 4.9, 0, 58]], lin: true },
  { a: w(8, 4) - 0.05, id: "noite", anc: mTorre, c: [[-1.5, 7, 9.5, 0, 11.5, 0, 52], [-1.2, 7, 9.0, 0, 11.4, 0, 52]] },
  { a: TT0.apaga + 0.72, id: "noite", anc: mTorre, c: [[3.0, 4.2, 19, 0, 4.4, 0, 58], [3.3, 4.2, 20, 0, 4.4, 0, 58]], lin: true },
  { a: w(9, 0) - 0.06, id: "v80", anc: lugar(-5, 0), c: [[0.3, 1.25, 1.95, 0, 0.66, 0, 40], [0.2, 1.15, 1.7, 0, 0.66, 0, 40]] },
  { a: w(9, 1) - 0.06, id: "v40", anc: lugar(-5, 0), c: [[-0.3, 1.25, 1.95, 0, 0.66, 0, 40], [-0.2, 1.15, 1.7, 0, 0.66, 0, 40]] },
  { a: w(9, 2) - 0.06, id: "v10", anc: lugar(-5, 0), c: [[-0.5, 1.45, 2.6, 0, 0.98, 0, 42], [-0.35, 1.35, 2.1, 0, 1.0, 0, 42]], sobe: 190 },
  { a: w(9, 3) - 0.05, id: "parando", anc: L0, c: [[-2.9, 1.7, 5.0, -1.6, 0.8, -0.3, 48], [-1.5, 1.6, 5.0, -0.5, 0.8, -0.3, 48]], lin: true },
  { a: w(9, 9), id: "parando", anc: L0, c: [[2.6, 1.9, 6.3, 0.2, 1.0, 0, 48], [2.2, 1.8, 5.9, 0.2, 1.0, 0, 48]] },
  { a: w(9, 14), id: "duduPara", anc: lugar(1.3, 0.7), c: [[0.75, 1.15, 3.3, 0.0, 0.85, 0, 40], [0.5, 1.1, 2.75, 0.0, 0.88, 0, 38]] },
  { a: w(10, 0), id: "sozinho", anc: L0, c: [[0, 9.5, 11.5, 0, 0, -1.5, 52], [0, 7.2, 10, 0, 0.3, -1, 52]] },
  { a: w(10, 6), id: "sozinho", anc: L0, c: [[-2.6, 1.5, 5.0, -1.6, 0.8, 1.2, 46], [-1.5, 1.45, 5.0, -0.8, 0.8, 1.2, 46]], lin: true },
  { a: w(10, 10), id: "eu", anc: lugar(0, 1.5), c: [[0.35, 1.1, 2.2, 0, 0.9, 0, 40], [0.2, 1.05, 1.8, 0, 0.92, 0, 38]] },
  { a: w(10, 11), id: "eucostas", anc: lugar(0, 1.5), c: [[-0.5, 1.2, -2.2, 0, 0.82, 0, 40], [-0.35, 1.1, -1.7, 0, 0.8, 0, 38]] },
  { a: w(11, 0), id: "acena", anc: lugar(1.3, 0.7), c: [[-1.3, 1.4, 4.1, -0.42, 0.86, 0, 43], [-1.15, 1.35, 3.8, -0.42, 0.86, 0, 43]] },
  { a: w(11, 5), id: "decide", anc: lugar(-3, 0.2), c: [[1.6, 0.95, 1.7, 0, 0.98, 0, 40], [1.25, 0.9, 1.35, 0, 1.0, 0, 38]] },
  { a: w(11, 11) - 0.12, id: "largada", anc: lugar(-3, 0.2), c: [[0.9, 0.75, 4.2, 0.5, 0.85, 0, 46], [1.9, 0.75, 4.0, 1.7, 0.85, 0, 46]] },
  { a: w(12, 0), id: "correA", anc: (t) => lugar(SC[0] + corre(t), 0), c: [[0.8, 1.15, 4.4, 0.25, 0.85, 0, 46], [0.2, 1.05, 3.9, 0.15, 0.85, 0, 46]] },
  { a: w(12, 3) - 0.1, id: "correB", anc: (t) => lugar(SC[1] + corre(t), 0), c: [[-2.3, 1.3, 0.9, 0.3, 0.85, 0, 44], [-2.0, 1.2, 0.8, 0.3, 0.85, 0, 42]] },
  { a: w(12, 4), id: "escada", anc: ancEsc, c: [[0.9, 1.3, 5.3, 0.1, 0.8, 2.1, 58], [0.6, 1.1, 5.0, 0.1, 0.8, 2.1, 58]] },
  { a: w(12, 6) - 0.05, id: "escada", anc: ancEsc, c: [[1.7, 1.5, 6.2, 0.1, 0.55, 2.1, 50], [1.4, 0.9, 5.9, 0.1, 0.6, 2.1, 50]] },
  { a: w(12, 7), id: "olhaVisor", anc: TT(0, 0, 0), c: [[-0.9, 1.35, 5.2, -0.1, 0.95, 2.4, 44], [-0.7, 1.3, 4.7, -0.1, 0.95, 2.4, 42]], sobe: 230 },
  { a: w(12, 11), id: "visor1", anc: TT(0, 0, 0), c: [[-0.75, 1.15, 4.2, -0.2, 0.68, 2.5, 38], [-0.65, 1.05, 3.85, -0.2, 0.66, 2.5, 36]] },
  { a: w(12, 14), id: "espanto", anc: TT(0, 0, 0), c: [[0.45, 1.25, 1.05, -0.12, 0.9, 2.5, 56], [0.3, 1.2, 1.1, -0.12, 0.92, 2.5, 52]] },
  { a: w(13, 0), id: "buraco", anc: TT(0, 0, 0), c: [[0.95, 1.5, 4.9, -0.12, 0.85, 1.2, 46], [0.7, 1.4, 4.4, -0.12, 0.85, 1.2, 46]] },
  { a: w(13, 4), id: "buracoperto", anc: TT(0, 0, 0), c: [[0.35, 1.0, 2.5, 0, 0.78, 1.0, 38], [0.2, 0.92, 2.1, 0, 0.78, 1.0, 36]] },
  { a: w(13, 9), id: "igual", anc: TT(0, 0, 0), c: [[0.1, 1.0, 2.75, 0.2, 0.77, 1.1, 38], [0.14, 0.96, 2.5, 0.2, 0.77, 1.1, 36]] },
  { a: w(14, 0), id: "entende", anc: TT(0, 0, 0), c: [[0.95, 1.1, 1.1, -0.12, 0.9, 2.4, 50], [0.7, 1.08, 1.15, -0.12, 0.92, 2.4, 48]] },
  { a: w(14, 6), id: "dar", anc: TT(0, 0, 0), c: [[2.3, 1.2, 2.9, 0.0, 0.8, 1.5, 40], [1.95, 1.1, 2.7, 0.0, 0.8, 1.45, 38]] },
  { a: w(15, 0) - 0.25, id: "encaixa", anc: TT(0, 0, 0), c: [[1.15, 1.0, 1.95, 0.02, 0.84, 1.2, 38], [0.95, 0.95, 1.85, 0.02, 0.84, 1.2, 36]] },
  { a: w(15, 1) - 0.1, id: "acende", anc: mTorre, c: [[-5, 11, 25, 0, 2.6, 0, 56], [-6, 13, 29, 0, 1.6, 0, 56]], lin: true },
  { a: w(15, 5) + 0.35, id: "acorda", anc: L0, c: [[2.4, 1.8, 6.4, 0.2, 1.05, 0, 50], [1.9, 1.6, 5.8, 0.2, 1.05, 0, 50]] },
  { a: w(16, 0) - 1.0, id: "duduri", anc: lugar(1.3, 0.7), c: [[0.55, 1.15, 2.9, 0.0, 0.88, 0, 42], [0.4, 1.1, 2.5, 0.0, 0.9, 0, 40]] },
  { a: w(16, 0), id: "racha", anc: TT(0, 0, 0), c: [[0.35, 1.3, 3.9, -0.13, 0.72, 1.9, 38], [0.05, 1.05, 3.15, -0.14, 0.64, 1.9, 36]] },
  { a: TT0.zero1 - 0.45, id: "pinga", anc: TT(0, 0, 0), c: [[1.9, 1.3, 4.6, 0.1, 0.7, 2.2, 44], [1.7, 1.25, 4.3, 0.1, 0.65, 2.3, 44]] },
  { a: TT0.dez - 0.06, id: "dez", anc: mTorre, c: [[2.5, 4.6, 15, 0, 5.4, 0, 54], [2.2, 4.2, 14, 0, 4.9, 0, 54]] },
  { a: TT0.mil - 0.06, id: "chuva", anc: L0, c: [[2.5, 2.2, 7.3, 0.2, 1.3, 0, 50], [2.1, 2.0, 6.7, 0.2, 1.3, 0, 50]] },
  { a: w(16, 18) + 0.05, id: "chuvadudu", anc: lugar(1.3, 0.7), c: [[0.5, 1.35, 3.3, 0, 1.2, 0, 46], [0.35, 1.3, 3.0, 0, 1.2, 0, 46]] },
  { a: w(17, 0) - 0.05, id: "placar", anc: TT(0, 0, 0), c: [[0.9, 1.0, 5.6, 0, 1.55, 1.2, 52], [0.5, 1.15, 5.0, 0, 1.6, 1.2, 52]], sobe: 230 },
  { a: w(17, 8) - 0.05, id: "naocabia", anc: TT(0, 0, 0), c: [[-0.05, 1.1, 3.6, -0.15, 0.62, 1.9, 38], [-0.1, 1.0, 3.2, -0.15, 0.6, 1.9, 38]] },
  { a: w(18, 0) - 0.05, id: "medaponta", anc: lugar(-1.9, 0.5), c: [[1.1, 1.3, 5.0, 0.1, 1.1, 0, 46], [0.8, 1.25, 4.5, 0.1, 1.1, 0, 44]] },
  { a: w(18, 5) - 0.05, id: "medgrita", anc: lugar(-1.9, 0.5), c: [[0.5, 1.45, 2.8, 0.0, 1.33, 0, 42], [0.35, 1.42, 2.4, 0.0, 1.36, 0, 40]] },
  { a: w(19, 0) - 0.05, id: "olhaceu", anc: TT(0, 0, 0), c: [[2.5, 1.5, -0.1, 0.9, 1.5, 6, 54], [2.4, 1.45, 0.0, 0.2, 2.1, 7, 52]], sobe: -30 },
  { a: w(19, 5), id: "rostoceu", anc: TT(0, 0, 0), c: [[1.0, 1.05, 4.75, 1.5, 0.95, 2.6, 46], [1.1, 1.05, 4.5, 1.5, 0.97, 2.6, 44]] },
  { a: w(19, 8), id: "outro", onde: "outro", anc: () => mOutro, c: [[4, 4, -34, 0, -5.5, 0, 44], [1.5, 2.5, -24, 0, -4.5, -2, 40]], lin: true },
  { a: w(19, 12) - 0.02, id: "outro", onde: "outro", anc: () => mOutro, c: [[1.5, 2.5, -24, 0, -3.0, -4, 32], [0.5, 1.9, -14, 0, -1.3, -4.4, 26]], lin: true },
  { a: w(19, 17) - 0.12, id: "alien", onde: "outro", anc: () => mOutro.clone().multiply(ALIEN), c: [[0.6, 1.2, -3.6, 0, 0.72, 0, 42], [0.35, 1.02, -2.5, 0, 0.72, 0, 42]], lin: true },
] as (Plano | Omit<Plano, "onde">)[]).map((p) => ({ onde: "rua" as const, ...p }));
export const idx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const fim = (i: number) => (i + 1 < PLANOS.length ? PLANOS[i + 1].a : DUR);

// ------------------------------------------------------------------ elenco
const LOOKS: Record<string, Look> = {
  nico: { pele: "#ffcf9e", roupa: "#ffd60a", calca: "#2f5fd0", tenis: "#ff7a1a", cabelo: "espetado", cor: "#1f74ff", bat: "#f28a2e", escala: 0.88, estrela: true, amassada: true },
  dudu: { pele: "#ffdcbd", roupa: "#22a84a", calca: "#4a2f7a", tenis: "#ffffff", cabelo: "topete", cor: "#ff6417", escala: 0.94, ziper: "#ffe715" },
  mae: { pele: "#ffcf9e", roupa: "#ff6fa8", calca: "#7a3a8c", tenis: "#ffe715", cabelo: "coque", cor: "#7a34c9", escala: 1.16, cab: 0.86, vestido: true },
  medico: { pele: "#eebc90", roupa: "#f4f8ff", calca: "#4f6fb0", tenis: "#5b3a2a", cabelo: "careca", cor: "#6b4630", escala: 1.2, cab: 0.84, oculos: true, bigode: true, jaleco: true },
  g0: { pele: "#8a5a3c", roupa: "#ff5a4a", calca: "#2b3a78", cabelo: "cachos", cor: "#2a1622", escala: 1.08, cab: 0.9 },
  g1: { pele: "#ffdcbd", roupa: "#37b6e6", calca: "#5a3a8c", cabelo: "rabo", cor: "#ffb020", escala: 0.9 },
  g2: { pele: "#c98a5c", roupa: "#ff9a1f", calca: "#1f6b5c", cabelo: "tigela", cor: "#3a1f4a", escala: 1.1, cab: 0.9, ziper: "#fff6e6" },
  g3: { pele: "#ffcfa8", roupa: "#9b59e8", calca: "#3b2a63", cabelo: "franja", cor: "#e0358a", escala: 1.06, cab: 0.9, vestido: true },
  g4: { pele: "#a86f48", roupa: "#18b8a0", calca: "#7a3a2a", cabelo: "antena", cor: "#16324a", escala: 0.86 },
  g5: { pele: "#ffe0c6", roupa: "#f4f0ff", calca: "#e04a3a", cabelo: "topete", cor: "#4bbf3a", escala: 1.12, cab: 0.88, ziper: "#ff8a1f" },
  g6: { pele: "#6f4630", roupa: "#ffe04a", calca: "#a0359a", cabelo: "coque", cor: "#151028", escala: 1.08, cab: 0.9, vestido: true },
  b0: { pele: "#ffdcbd", roupa: "#7fd4ff", calca: "#7fd4ff", tenis: "#7fd4ff", cabelo: "fio", cor: "#c9742a", escala: 0.5, bebe: true },
  b1: { pele: "#8a5a3c", roupa: "#ff8fb8", calca: "#ff8fb8", tenis: "#ff8fb8", cabelo: "cachos", cor: "#2a1622", escala: 0.5, bebe: true },
  b3: { pele: "#ffe0c6", roupa: "#a8e86a", calca: "#a8e86a", tenis: "#a8e86a", cabelo: "fio", cor: "#e0358a", escala: 0.5, bebe: true },
  nicoB: { pele: "#ffcf9e", roupa: "#ffd60a", calca: "#ffd60a", tenis: "#ffd60a", cabelo: "bebe", cor: "#1f74ff", bat: "#f28a2e", escala: 0.5, estrela: true, amassada: true, bebe: true },
  alien: { pele: "#8fd8cf", roupa: "#5a6fb8", calca: "#3a4070", tenis: "#8a90b8", cabelo: "antena", cor: "#4a5aa0", bat: "#7a86b0", escala: 0.85 },
};
type Nome = string;
/** praça: onde cada um parou quando a torre apagou (igual das falas 9 a 18) */
const PRACA: [Nome, number, number, number][] = [["g0", -3.3, -0.9, 0.5], ["medico", -1.9, 0.5, 0.25], ["g1", -0.75, -1.1, -0.2], ["dudu", 1.3, 0.7, -0.25], ["g3", 2.5, -0.9, -0.5], ["mae", 0.45, -1.9, 0.1], ["g2", -2.5, -2.0, 0.2], ["g4", 3.5, 0.9, -0.6], ["g5", 4.4, -1.2, -0.4], ["g6", -4.6, 0.7, 0.6]];
const ORDEM: Record<string, number> = { g6: 0, g0: 0.25, g2: 0.55, medico: 0.9, g1: 1.15, mae: 1.45, g3: 1.7, g5: 1.9, g4: 2.1 };

/** zeros da chuva: caem do alto da torre na praça, quicam e deitam */
type Zr = { s: number; z: number; t0: number; h: number; e: number; gy: number; rol: number };
const CHUVA: Zr[] = (() => { const q = rnd(42), o: Zr[] = [], N0 = PRACA.map((p) => [p[1], p[2]]); let g = 0; while (o.length < 64 && g++ < 5000) { const s = -6 + q() * 12.5, z = -4.2 + q() * 7.4, e = 0.5 + q() * 0.28; if (N0.some(([a, b]) => Math.hypot(a - s, b - z) < 0.5 + e * 0.75) || (z > 1.2 && Math.abs(s - 0.4) < 1.9) || o.some((k) => Math.hypot(k.s - s, k.z - z) < (k.e + e) * 0.55)) continue; o.push({ s, z, t0: -1.35 + q() * 1.7, h: 9 + q() * 3, e, gy: q() * 6.28, rol: q() - 0.5 }); } return o; })();
const GR = 15;
/** altura de uma coisa que cai de h e quica (repique k); devolve também quanto já sossegou */
const quica = (u: number, h: number, k = 0.5): [number, number] => { if (u < 0) return [h, 0]; let tc = Math.sqrt((2 * h) / GR), v = GR * tc; if (u < tc) return [h - (GR * u * u) / 2, 0]; u -= tc; for (let i = 0; i < 4; i++) { v *= k; tc = (2 * v) / GR; if (u < tc) return [v * u - (GR * u * u) / 2, (i + u / tc) / 4]; u -= tc; } return [0, 1 + u]; };

const NADA = new M4().makeScale(1e-4, 1e-4, 1e-4); // zero que não está em cena
export class Historia {
  g = new THREE.Group(); b = new Map<string, Boneco>(); plN = plugue(true); cabN: Cabo; cabos: Cabo[] = []; plugs: THREE.Group[] = []; car = carrinho(); zeros: THREE.InstancedMesh; corda: Cabo; carga: THREE.Mesh[] = [];
  constructor(public M: Mundo) {
    this.g.add(this.plN, this.car); this.cabN = new Cabo(this.g, "#ff7a1a", 0.02); this.corda = new Cabo(this.g, "#ff6fa8", 0.016);
    for (let i = 0; i < 9; i++) { this.cabos.push(new Cabo(this.g, "#5b6b86", 0.02)); const p = plugue(false); this.plugs.push(p); this.g.add(p); }
    this.zeros = new THREE.InstancedMesh(GZERO, MZERO, 90); this.zeros.castShadow = this.zeros.receiveShadow = true; this.zeros.frustumCulled = false; this.g.add(this.zeros);
  }
  c(n: Nome) { let k = this.b.get(n); if (!k) { k = new Boneco(this.g, LOOKS[n]); this.b.set(n, k); } return k; }
  /** ponta do cabo do Nico em `p`, apontada para `dir`, com o cabo saindo da bateria pelo lado direito dele; devolve onde a mão segura */
  private ponta(n: Boneco, p: THREE.Vector3, dir: THREE.Vector3, up = V(0, 1, 0)) { const P = this.plN; P.visible = true; P.position.copy(p); const z = dir.clone().normalize(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x); P.quaternion.setFromRotationMatrix(new M4().makeBasis(x, y, z)); P.scale.setScalar(0.95); void n; }
  private ligaN(n: Boneco, folga = 0.14, fora = false) { const P = this.plN; P.updateWorldMatrix(true, false); const a = n.mundo(V(-0.24, -0.1, -0.02)), b = n.mundo(V(-0.4, -0.16, 0.06)), fimC = V(0, 0, -0.09).applyMatrix4(P.matrixWorld), tras = V(0, 0, -0.24).applyMatrix4(P.matrixWorld), up = V(0, 1, 0).transformDirection(n.raiz.matrixWorld), c = b.clone().lerp(tras, 0.6).addScaledVector(up, -folga), lado = V(-1, 0, 0).transformDirection(n.raiz.matrixWorld); c.addScaledVector(lado, fora ? 0.2 : 0.1); if (fora) tras.copy(fimC).addScaledVector(lado, 0.075).addScaledVector(up, -0.11); // por fora e por baixo do braço
    this.cabN.liga([a, b, c, tras, fimC]); }
  /** sobrancelha do lado de trás some quando a cabeça está de perfil para a câmera */
  perfil(cam: THREE.Vector3) { for (const k of this.b.values()) if (k.raiz.visible) k.perfil(cam); }
  private zero(i: number, m: THREE.Matrix4) { this.zeros.setMatrixAt(i, m); this.zeros.count = Math.max(this.zeros.count, i + 1); }
  private dorme(p: Pose, k: number): Pose { const q = ss(k); return { ...p, hp: lerp(p.hp ?? 0, 0.4, q), hr: lerp(p.hr ?? 0, 0.16, q), tomba: lerp(p.tomba ?? 0, 0.1, q), amassa: 0.1 * q, lid: Math.max(p.lid ?? 0.1, q * 0.95), fecha: q > 0.7 ? "sono" : p.fecha, boca: q > 0.45 ? "sono" : p.boca, sobe: -0.3 * q }; }
  private praca(t: number, modo: "parando" | "dorme" | "acorda" | "chuva", fora: string[] = []) {
    const t9 = w(9, 3) - 0.1, ta = TT0.acende + 0.7;
    for (const [n, s, z, y] of PRACA) {
      if (fora.includes(n)) continue; const b = this.c(n), m = lugar(s, z), i = PRACA.findIndex((q) => q[0] === n), base: Pose = { m, t: t + i * 1.7, yaw: y, bat: "00" };
      if (n === "dudu") { this.dudu(t, modo); continue; }
      if (modo === "parando") { const td = t9 + (ORDEM[n] ?? 0), k = (t - td) / 0.45, d = Math.min(t, td) - td, yy = i % 2 ? 1.35 : -1.35; const anda: Pose = { ...base, m: lugar(s + (i % 2 ? d : -d) * 0.8, z), yaw: lerp(yy, y, ss(k * 1.4)), bat: k < 0 ? String(Math.min(9, Math.ceil(-k * 2))).padStart(2, "0") : "00", boca: k > -1 ? "oh" : "reta", sobe: 0.5, ...(k < 0 ? { passo: { d: 10 + d * 0.8 } } : {}) }; b.pose(this.dorme(anda, k)); }
      else if (modo === "dorme") b.pose(this.dorme(base, 1));
      else if (modo === "acorda") { const u = t - ta - i * 0.07, k = 1 - c01(u / 0.3), pu = u > 0.35 ? Math.max(0, Math.sin((u - 0.35) * 7.5 + i)) * 0.2 : 0, br = ss((u - 0.25) / 0.3), al = (sx: number) => V(sx * lerp(0.31, 0.53, br), lerp(0.03, 0.62 + 0.05 * Math.sin(t * 11 + i), br), 0.06); b.pose({ ...this.dorme({ ...base, bat: String(Math.round(99 * c01(u / 0.5))).padStart(2, "0"), boca: "aberto", sobe: 0.8 }, k), pulo: pu, me: al(1), md: al(-1) }); }
      else { const u = t - TT0.mil; const q = i % 3; b.pose({ ...base, bat: "99", boca: q ? "aberto" : "oh", sobe: 1, lid: 0, olha: [0.2 * Math.sin(t * 3 + i), 0.65], hp: -0.22, me: q === 1 ? V(0.5, 0.64, 0.1) : V(0.36, 0.3, 0.2), md: q === 1 ? V(-0.5, 0.64, 0.1) : V(-0.36, 0.3, 0.2), pulo: q === 1 ? Math.max(0, Math.sin(t * 8 + i)) * 0.16 : 0, amassa: q === 2 ? 0.1 * Math.abs(Math.sin(u * 6)) : 0 }); }
    }
  }
  private dudu(t: number, modo: string) {
    const b = this.c("dudu"), m = lugar(1.3, 0.7), ha = Math.sin(t * 19), ta = TT0.acende + 0.75, td = w(9, 15) + 0.25; const ri: Pose = { m, t, yaw: -0.25, bat: modo === "parando" ? "03" : "99", boca: "riso", abre: 0.5 + 0.5 * ha, fecha: "riso", hp: -0.16 + 0.05 * ha, pulo: 0.014 * (1 + ha), me: V(0.17, 0.2, 0.27), md: V(-0.48, 0.5, 0.26), sobe: 0.7 };
    if (modo === "parando") { const k = (t - td) / 0.5; b.pose(k < 0 ? { ...ri, bat: k < -0.9 ? "02" : "01" } : { ...this.dorme({ ...ri, fecha: "", boca: "riso", abre: 1, pulo: 0, hp: -0.16, bat: "00" }, k), boca: k > 0.8 ? "sono" : "riso", md: V(-0.48, lerp(0.5, 0.28, ss((k - 0.3) / 0.7)), 0.24), me: V(0.17, 0.2, 0.27) }); }
    else if (modo === "dorme") b.pose({ ...this.dorme({ ...ri, fecha: "", pulo: 0, bat: "00" }, 1), md: V(-0.48, 0.28, 0.24), me: V(0.17, 0.2, 0.27) });
    else if (modo === "acorda") { const k = 1 - c01((t - ta) / 0.3); b.pose(k > 0 ? { ...this.dorme({ ...ri, pulo: 0, fecha: "", bat: "50" }, k), md: V(-0.48, 0.28, 0.24), me: V(0.17, 0.2, 0.27) } : { ...ri, md: V(-0.48, lerp(0.28, 0.5, mola((t - ta - 0.3) / 0.3)), 0.25) }); }
    else { const tb = w(16, 18) + 0.42, u = t - tb; const bate = u > 0 ? Math.exp(-u * 7) * Math.cos(u * 22) : 0; b.pose({ m, t, yaw: -0.15, bat: "99", boca: u > 0 ? (u < 0.45 ? "oh" : "lado") : "riso", abre: 0.6 + 0.4 * ha, fecha: u > 0 ? "" : "riso", lid: 0.05, olha: u > 0 ? [0, 0.95] : [0, 0.3], sobe: u > 0 ? 1 : 0.5, hp: u > 0 ? -0.1 : -0.12, amassa: Math.max(0, bate) * 0.3, me: V(0.36, 0.22, 0.14), md: V(-0.36, 0.22, 0.14) });
      // um zero cai na cabeça dele: amassa o topete, dá um pulinho e fica de chapéu
      const C0 = b.cab, pos = V(0.04, 0.83, 0.1); let y = 0; if (u < 0) y = (GR * u * u) / 2 - u * 1.5; else { y = Math.max(0, 1.7 * u - (GR * u * u) / 2); if (u > 0.2267) y = 0; } C0.updateWorldMatrix(true, false); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.18, 0, 0.1 + 0.1 * bate)); if (u > -1.2) this.zero(80, C0.matrixWorld.clone().multiply(new M4().compose(pos.add(V(0, y, 0)), q, V(1.25, 0.9, 0.75)))); }
  }
  private chuva(t: number) { CHUVA.forEach((z, i) => { const u = t - TT0.mil - z.t0, [y, q] = quica(u, z.h, 0.46); if (u < 0) { this.zero(i, new M4().makeScale(1e-4, 1e-4, 1e-4)); return; } const d = ss((q - 0.45) / 0.55), e = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), z.gy).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), d * Math.PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), (1 - d) * z.rol * (1.5 - Math.min(1.5, u)))); this.zero(i, lugar(z.s, z.z).multiply(new M4().compose(V(0, y + z.e * lerp(0.84, 0.2, d), 0), e, V(z.e, z.e, z.e)))); }); }

  cena(id: string, t: number, u: number, dur: number) {
    this.c("nico"); for (const k of this.b.values()) k.esconde(); this.plN.visible = this.car.visible = false; this.cabN.solta(); this.corda.solta(); for (const c of this.cabos) c.solta(); for (const p of this.plugs) p.visible = false; this.zeros.count = 0; for (let i = 0; i < 90; i++) this.zeros.setMatrixAt(i, NADA); this.M.visorLuz.intensity = 0;
    const N = this.c("nico"), M = this.M; M.berco4.position.x = 0.88;
    const olhoTorre = (b: string) => (M.placar.map !== M.placarTex(b) ? ((M.placar.map = M.placarTex(b)), (M.placar.needsUpdate = true)) : 0); olhoTorre(""); M.placar.color.setScalar(1);
    switch (id) {
      // ---------------- hospital
      case "bebes": case "bebe99": case "medico": case "tapa": case "medfala": {
        const com = id !== "bebes" && id !== "bebe99"; M.berco4.position.x = com ? -2.64 : 0.88; const Y = 0.78;
        for (const [n, x] of [["b0", -1.76], ["b1", -0.88], ["b3", com ? -2.64 : 0.88]] as [string, number][]) { const r = Math.sin(t * 9 + x * 3), pr = id === "bebe99"; this.c(n).pose({ m: HO(x, Y, 0), yaw: Math.PI + (pr ? 0.15 : 0.5), t: t + x, senta: true, bat: "99", hy: pr ? 0.15 * r : 1.4 + 0.15 * Math.sin(t * 2.3 + x), boca: "riso", abre: 0.5 + 0.5 * r, fecha: pr && Math.sin(t * 2.2) > 0.2 ? "riso" : "", me: V(0.42, 0.34 + 0.12 * r, 0.16), md: V(-0.42, 0.34 - 0.12 * r, 0.16), pulo: pr ? 0.03 * Math.abs(r) : 0, rolo: false }); }
        const tp1 = w(2, 10) + 0.06, tp2 = w(2, 11) + 0.32, tapa = (q: number) => { const a = (t - q) / 0.13; return Math.abs(a) < 1 ? 1 - Math.abs(a) : 0; }, im = (q: number) => (t > q ? Math.exp(-(t - q) * 9) * Math.sin((t - q) * 42) : 0), tr = im(tp1) + im(tp2);
        const nb = this.c("nicoB"); nb.pose({ m: HO(com ? 0.1 : 0, Y, 0), yaw: Math.PI + (com ? 0.1 : 0.45), t, senta: true, bat: "01", hy: com ? -1.3 : 1.5 + 0.06 * Math.sin(t * 2), hp: 0.05, lid: 0.32, olha: com ? [-0.5, 0.25] : [0.6, 0.1], boca: id === "tapa" && t > tp1 ? "oh" : "reta", sobe: id === "tapa" ? 0.6 : 0.1, lado: tr * 0.05, me: V(0.34, 0.08, 0.16), md: V(-0.34, 0.08, 0.16), rolo: false });
        if (com) {
          const d = this.c("medico"), alvo = nb.mundo(V(-0.24, -0.02, -0.12), "visor"), lon = alvo.clone().add(V(0.3, -0.06, 0.3)), k = id === "tapa" ? Math.max(tapa(tp1), tapa(tp2)) : 0, cu = id === "medico"; const mao = id === "medfala" || cu ? undefined : lon.lerp(alvo.add(V(0.05, 0.03, 0.03)), cu ? 0 : ss(k));
          d.pose({ m: HO(cu ? 1.06 : id === "tapa" ? 0.84 : 0.92, 0, 0.16), yaw: -Math.PI / 2, t, semBat: false, bat: "99", tomba: id === "medfala" ? 0.0 : 0.05, hy: id === "medfala" ? 0.55 : 0.12, hp: cu ? 0.22 + 0.06 * Math.sin(t * 7) : id === "tapa" ? -0.02 : -0.02 + 0.03 * Math.sin(t * 9), olha: id === "medfala" ? [0.25, 0.05] : [-0.1, -0.55], lid: id === "medfala" ? 0.35 : 0.05, boca: id === "medfala" ? "fala" : "lado", abre: id === "medfala" && t > w(2, 15) - 0.05 ? boca(t) : 0, sobe: id === "medfala" ? 0.9 : 0.4, meW: mao, me: id === "medfala" ? V(0.42, 0.42 + 0.03 * Math.sin(t * 10), 0.2) : cu ? V(0.36, 0.1, 0.12) : undefined, md: cu ? V(-0.12, 0.34, 0.3) : V(-0.36, 0.1, 0.12), rolo: false });
        } break;
      }
      // ---------------- infância
      case "nico12": N.pose({ m: lugar(0, 0), yaw: Math.PI - 0.5, t, bat: "01", hy: u > 0.25 ? -1.5 * mola((u - 0.25) / 0.35) : 0, olha: [-0.75, 0], lid: 0.42, boca: "reta", sobe: -0.1 }); break;
      case "rua": { const P: [string, number, number, number, string][] = [["g0", -2.4, 0.9, 1, "88"], ["g3", 2.0, 0.2, -1, "72"], ["g2", 3.0, -1.2, -1, "64"], ["g1", -0.6, 1.5, 1, "91"], ["g6", -3.4, -1.1, 1, "57"]]; for (const [n, s, z, d, b] of P) { const x = u * 0.95 * d; this.c(n).pose({ m: lugar(s + x, z), yaw: d * 1.5, t: t + s, bat: b, passo: { d: 20 + Math.abs(x) * 1 }, boca: "sorriso", hy: -d * 0.35 }); } break; }
      case "corredor": { const s = 18 + (t - w(4, 3)) * 4.2; this.c("g4").pose({ m: lugar(s, 0.2), yaw: Math.PI / 2, t, passo: { d: s, corre: true }, bat: t > w(4, 5) - 0.02 ? "55" : t > w(4, 4) + 0.12 ? "56" : "57", boca: "aberto", hy: 0.25, sobe: 0.4 }); break; }
      case "risada": { const h = Math.sin(t * 20); this.c("g1").pose({ m: lugar(24.5, 0), yaw: Math.PI - 0.5, t, bat: t > w(4, 9) ? "33" : "34", hy: -1.55, hp: -0.15 + 0.05 * h, boca: "riso", abre: 0.5 + 0.5 * h, fecha: "riso", pulo: 0.02 * (1 + h), me: V(0.24, 0.16, 0.26), md: V(-0.24, 0.16, 0.26), sobe: 0.6 }); break; }
      case "zero": { const q = t > w(4, 14) + 0.1; this.c("g5").pose({ m: lugar(34, 0), yaw: Math.PI - 0.5, t, bat: q ? "00" : "01", hy: -1.5, olha: [-0.7, -0.5], sobe: 0.9, boca: "oh", lid: 0 }); break; }
      case "dorme": this.c("g5").pose(this.dorme({ m: lugar(34, 0), yaw: Math.PI, t, bat: "00", hy: 0.1, sobe: 0.9, boca: "oh" }, (t - w(4, 15) - 0.12) / 0.5)); break;
      case "devagar": { N.pose({ m: lugar(-8 + u * 0.14, 0.55), yaw: 1.1, t, passo: { d: u * 0.14 }, bat: "01", hy: -0.3, boca: "reta", lid: 0.3, me: V(0.5, 0.22, 0.1), md: V(-0.5, 0.22, 0.1) }); ["g1", "g4", "dudu"].forEach((n, i) => { const x = -3.2 - i * 1.25 + u * 4.0; this.c(n).pose({ m: lugar(-8 + x, -0.75 - i * 0.4), yaw: Math.PI / 2, t, passo: { d: 30 + x, corre: true }, bat: n === "dudu" ? "99" : "80", boca: "aberto", hy: -0.5, sobe: 0.5 }); }); break; }
      case "pula": case "semrir": {
        const s = -14, per = 0.62, f = ((t - w(5, 5)) / per + 0.5) % 1, pu = Math.max(0, Math.sin(f * Math.PI * 2 - Math.PI / 2)) * 0.24, a = f * Math.PI * 2 + Math.PI; const perto = id === "semrir";
        if (!perto) { const e = this.c("g1"), d = this.c("g4"), g = this.c("g3"); const mE = lugar(s - 1.25, -0.6), mD = lugar(s + 1.25, -0.6); const giro = V(0.46, 0.3 + 0.07 * Math.cos(a), 0.16 + 0.07 * Math.sin(a)); e.pose({ m: mE, yaw: 0.75, t, bat: "64", boca: "aberto", me: giro }); d.pose({ m: mD, yaw: -0.75, t, bat: "71", boca: "aberto", md: V(-giro.x, giro.y, giro.z) }); g.pose({ m: lugar(s, -0.85), yaw: 0, t, bat: "48", pulo: pu, boca: "riso", abre: 0.7, sobe: 0.7, me: V(0.44, 0.34, 0.1), md: V(-0.44, 0.34, 0.1) }); const p0 = e.mundo(V(0, -0.05, 0), "me"), p1 = d.mundo(V(0, -0.05, 0), "md"), pts: THREE.Vector3[] = [], mm = lugar(s, -0.85), ce = em(mm, 0, 0.98, 0); for (let i = 0; i <= 8; i++) { const k = i / 8, am = Math.sin(k * Math.PI); pts.push(p0.clone().lerp(p1, k).addScaledVector(V(0, 1, 0).transformDirection(mm), am * (Math.cos(a) * 0.93 + 0.0) + am * (em(mm, 0, 0.9, 0).distanceTo(ce) > 0 ? 0.17 : 0)).addScaledVector(V(0, 0, 1).transformDirection(mm), am * Math.sin(a) * 0.9)); } this.corda.liga(pts); }
        N.pose({ m: perto ? lugar(s, 0) : lugar(s + 0.95, 0.85), yaw: perto ? 0.1 : -0.25, t, bat: "01", boca: perto ? "segura" : "reta", lid: perto ? 0 : 0.35, sobe: perto ? 0.9 : 0, hr: perto ? 0.05 * Math.sin(t * 24) : 0, hp: 0, amassa: perto ? 0.05 + 0.03 * Math.sin(t * 24) : 0, olha: perto ? [0.15 * Math.sin(t * 5), 0.1] : [-0.7, 0], me: perto ? V(0.3, 0.1, 0.18) : undefined, md: perto ? V(-0.3, 0.1, 0.18) : undefined }); break;
      }
      case "carrinho": case "dudu": case "dudu99": case "piada": {
        const s = sAnda(t), m = lugar(s, 0), d = s + 20, K = this.car; K.visible = true; m.decompose(K.position, K.quaternion, new THREE.Vector3()); K.getObjectByName("roda")!.rotation.z = -d / 0.24; const sac = 0.008 * Math.abs(Math.sin(d * 5)); K.translateY(sac); K.updateWorldMatrix(true, true);
        this.c("mae").pose({ m: lugar(s - 1.95, 0), yaw: Math.PI / 2, t, passo: { d: d }, bat: "63", boca: "sorriso", hy: id === "carrinho" ? -0.25 : -0.1, me: undefined, meW: CABOS[1].clone().applyMatrix4(K.matrixWorld), mdW: CABOS[0].clone().applyMatrix4(K.matrixWorld), tomba: 0.06 });
        const sg = id !== "carrinho", xd = -0.3; N.pose({ m: m.clone().multiply(T(-0.5, 0.49 + sac, 0)), yaw: Math.PI / 2 - (sg ? 1.0 : 0.35), t, senta: true, bat: "01", boca: sg ? "segura" : "reta", lid: sg ? 0.1 : 0.45, sobe: sg ? 0.7 : 0, hy: id === "carrinho" ? -0.2 : 0.15, olha: sg ? [0.25, 0] : [0, 0], me: V(0.32, 0.12, 0.2), md: V(-0.32, 0.12, 0.2), hr: id === "piada" ? 0.05 * Math.sin(t * 25) : 0, rolo: false });
        if (sg) { const h = Math.sin(t * 19), fa = id === "piada", q99 = id === "dudu99"; this.c("dudu").pose({ m: lugar(s + xd, 1.25), yaw: fa ? Math.PI * 0.5 : q99 ? Math.PI / 2 : Math.PI / 2 - 0.9, t, passo: { d }, bat: "99", hy: fa ? -0.85 : q99 ? -1.35 : -0.35, hp: fa ? -0.05 + 0.03 * h : -0.08, boca: fa ? "fala" : "lado", abre: fa ? Math.max(0.1, boca(t)) : 0, lid: fa ? 0.1 : 0.4, sobe: 0.9, olha: [-0.3, 0.1], bravo: 0.3, me: fa ? V(0.5, 0.5, -0.02) : q99 ? undefined : V(0.16, 0.24, 0.27), md: q99 ? V(-0.3, 0.3, -0.18) : undefined }); } break;
      }
      // ---------------- torre, noite
      case "torre": case "carga": case "menoseu": case "naoencaixa": case "noite": {
        const gente = ["g6", "g0", "mae", "g1", "", "dudu", "g3", "medico", "g2"], desl = t >= TT0.apaga;
        gente.forEach((n, i) => { if (!n || (id === "naoencaixa" && i > 4 && i < 8) || (id === "carga" && i === 5)) return; const a = (i - 4) * 0.36, r = 3.0, costas = id === "carga" && i === 6, am = costas ? a - 0.13 : a, m = lugar(TORRE.s + Math.sin(am) * r, TORRE.z + Math.cos(am) * r), b = this.c(n), num = id === "carga" ? Math.min(99, 61 + Math.floor((t - w(7, 6)) * 14)) : 90 - i * 4; b.pose({ m, yaw: costas ? a + Math.PI + 0.25 : a, t: t + i, bat: String(desl ? Math.max(0, num) : num), rolo: false, fecha: desl ? "" : i % 2 ? "riso" : "", boca: desl ? "oh" : "sorriso", sobe: desl ? 1 : 0.3, lid: desl ? 0 : 0.4, hp: desl ? -0.15 : 0.02 });
          const so = em(mTorre, Math.sin(a) * 2.07, 0.62, Math.cos(a) * 2.07), pl = this.plugs[i]; pl.visible = true; pl.position.copy(so); const dir = V(-Math.sin(a), 0, -Math.cos(a)).transformDirection(mTorre); pl.quaternion.setFromUnitVectors(V(0, 0, 1), dir); pl.updateWorldMatrix(true, false); const p0 = costas ? b.mundo(V(-0.24, -0.1, 0)) : b.mundo(V(0, -0.19, -0.03)), p1 = costas ? b.mundo(V(-0.5, -0.2, 0.12)) : b.mundo(V(0, -0.3, -0.1)), p3 = V(0, 0, -0.1).applyMatrix4(pl.matrixWorld), p2 = V(0, 0, -0.28).applyMatrix4(pl.matrixWorld), me = p1.clone().lerp(p2, 0.5).addScaledVector(V(0, 1, 0).transformDirection(mTorre), -0.13); this.cabos[i].liga([p0, p1, me, p2, p3]); });
        if (id === "torre" || id === "noite") N.pose({ m: lugar(TORRE.s + 1.7, TORRE.z + 5.6), yaw: Math.PI + 0.25, t, bat: "01", hp: -0.2, boca: "reta" });
        if (id === "menoseu") N.pose({ m: lugar(TORRE.s + 1.0, TORRE.z + 4.7), yaw: 0.35, t, bat: "01", boca: "triste", lid: 0.45, sobe: 0.5, hp: 0.16, olha: [-0.3, -0.4], tomba: 0.04 });
        if (id === "naoencaixa") { const k = Math.abs(Math.sin((t - w(7, 14)) * 8.5)) * 0.11, so = em(mTorre, 0.0, 0.62, 2.0), dir = V(0, 0, -1).transformDirection(mTorre), p = so.clone().addScaledVector(dir, -(0.165 + k)); const mostra = t >= w(7, 18) - 0.1; if (mostra) { p.copy(em(mTorre, 0.2, 0.66 + 0.012 * Math.sin(t * 6), 2.2)); dir.copy(em(mTorre, 1.03, 1.15, 1.54)).sub(p).normalize(); } this.ponta(N, p, dir, V(0, 1, 0).transformDirection(mTorre)); if (mostra) this.plN.scale.setScalar(1.25); N.pose({ m: lugar(TORRE.s - 0.15, TORRE.z + 2.62), yaw: Math.PI, t, bat: "01", tomba: 0.12, hp: 0.25, hy: -0.25, boca: "triste", sobe: 0.5, bravo: 0.3, mdW: p, rolo: false, me: V(0.34, 0.1, 0.12), olha: mostra ? [0, -0.55] : undefined }); this.ligaN(N, 0.16); }
        break;
      }
      // ---------------- apagão
      case "v80": case "v40": case "v10": { const [n, a, b] = id === "v80" ? ["g6", 86, 80] : id === "v40" ? ["g2", 46, 40] : ["g3", 16, 10], k = c01(u / 0.3), no = Math.round(lerp(a as number, b as number, k)); this.c(n as string).pose({ m: lugar(-5, 0), yaw: Math.PI + (id === "v10" ? -0.5 : 0), t, bat: String(no), hy: id === "v10" ? -1.5 : 0.5 * Math.sin(t * 5), olha: [-0.7, -0.4], boca: "oh", lid: 0, sobe: 1, me: V(0.42, 0.3, 0.12), md: V(-0.42, 0.3, 0.12) }); M.visorLuz.position.copy(this.c(n as string).mundo(V(0, -0.35, -0.75), "visor")); M.visorLuz.color.set(id === "v80" ? "#8dff2e" : id === "v40" ? "#ff9a1f" : "#ff3326"); M.visorLuz.intensity = 0.5; break; }
      case "parando": { this.praca(t, "parando"); N.pose({ m: lugar(0.2, 1.7), yaw: Math.PI - 0.3, t, bat: "01", hy: 0.9 * Math.sin((t - w(9, 3)) * 2.1), boca: "oh", sobe: 0.9, lid: 0 }); break; }
      case "duduPara": this.praca(t, "parando"); break;
      case "sozinho": { this.praca(t, "dorme"); const d = (t - w(10, 0)) * 0.62, s = -3.0 + d; N.pose({ m: lugar(s, 1.5), yaw: Math.PI / 2, t, passo: { d }, bat: "01", hy: 0.75 * Math.sin(t * 2.0), boca: "oh", sobe: 0.8, lid: 0 }); this.visorN(N, 1.6); break; }
      case "eu": case "eucostas": this.praca(t, "dorme", ["dudu"]); this.dudu(t, "dorme"); N.pose({ m: lugar(0, 1.5), yaw: id === "eu" ? 0.15 : 0, t, bat: "01", boca: "reta", lid: 0.05, sobe: 0.8, olha: id === "eu" ? [0.5 * Math.sin(t * 5), 0] : [0, 0], hy: id === "eucostas" ? 0.5 : 0, me: id === "eu" ? V(0.36, 0.1, 0.1) : undefined, md: id === "eu" ? V(-0.2, 0.28, 0.27) : undefined }); this.visorN(N, 1.5); break;
      case "acena": this.praca(t, "dorme"); N.pose({ m: lugar(0.35, 1.05), yaw: 1.25, t, bat: "01", hy: 0.1, boca: "reta", sobe: 0.7, olha: [0.2, 0.1], mdW: undefined, me: V(0.3 + 0.13 * Math.sin(t * 14), 0.62, 0.32), hr: 0.1 }); this.visorN(N, 1.2); break;
      case "decide": case "largada": { const g = id === "largada", tL = w(11, 11) - 0.02, k = g ? c01((t - tL + 0.1) / 0.12) : 0, d = g ? Math.max(0, t - tL) : 0, x = 3.2 * d * d + 2.4 * d; if (g && d > 0) N.pose({ m: lugar(-3 + x, 0.2), yaw: Math.PI / 2, t, passo: { d: x, corre: true }, bat: "01", boca: "aberto", sobe: 0.7, bravo: 0.5, hy: -0.15 }); else N.pose({ m: lugar(-3, 0.2), yaw: Math.PI / 2, t, bat: "01", boca: g ? "reta" : u > 0.75 ? "lado" : "reta", bravo: 0.8 * ss(u / 0.6) + (g ? 0.8 : 0), sobe: g ? 0 : 0.3, hp: g ? 0.1 : 0.12 * (1 - ss(u / 0.6)), olha: g ? [0, 0] : [0, lerp(-0.6, 0.05, ss(u / 0.6))], amassa: g ? 0.22 * (1 - k) : 0, tomba: g ? 0.14 : 0, me: V(0.33, 0.2, 0.15), md: V(-0.33, 0.2, 0.15) }); this.dormentes(-3, t); this.visorN(N, 1.4); break; }
      case "correA": case "correB": { const s0 = SC[id === "correA" ? 0 : 1], s = s0 + corre(t), sp = 0; N.pose({ m: lugar(s, sp), yaw: Math.PI / 2, t, passo: { d: s, corre: true }, bat: "01", boca: "aberto", sobe: 0.8, lid: 0, hy: id === "correA" ? -0.35 : 0.1 }); this.dormentes(s0 + (id === "correA" ? 4.5 : 9), t); this.visorN(N, 1.6); break; }
      case "escada": { const q = qEsc(t), e = escada(q), m = mTorre.clone().multiply(T(e.p.x, e.p.y + 0.02, e.p.z)); N.pose({ m, yaw: e.yaw, t, passo: { d: q * 26, corre: true, rampa: 0.33 }, bat: "01", boca: "aberto", sobe: 0.6, bravo: 0.3 }); this.visorN(N, 1.4); break; }
      case "olhaVisor": case "visor1": N.pose({ m: TT(-0.12, 0.02, 2.4), yaw: Math.PI - 0.5, t, bat: "01", hy: id === "olhaVisor" ? -1.55 * mola((u - 0.05) / 0.4) : -1.45, hp: 0.12, olha: [-0.75, -0.55], boca: id === "olhaVisor" ? "aberto" : "oh", amassa: 0.05 * Math.sin(t * 9), sobe: 0.8, lid: 0, me: V(0.33, 0.12, 0.12), md: V(-0.33, 0.12, 0.12) }); this.visorN(N, 1.2); break;
      case "espanto": N.pose({ m: TT(-0.12, 0.02, 2.5), yaw: Math.PI - 0.05, t, bat: "01", boca: "oh", sobe: 1.2, lid: 0, olha: [0, 0.05], hr: 0.06 * Math.sin(t * 3), me: V(0.42, 0.34, 0.16), md: V(-0.42, 0.34, 0.16), pulo: 0.1 * Math.max(0, Math.sin(Math.min(1, u / 0.3) * Math.PI)) }); this.visorN(N, 1.0); break;
      case "buraco": case "buracoperto": if (id === "buraco") N.pose({ m: TT(-0.6, 0.02, 1.95), yaw: Math.PI - 0.55, t, bat: "01", hr: 0.14, boca: "oh", sobe: 0.7, hp: 0.05 }); break;
      case "igual": { const Tm = TT(0, 0, 0), X = (x: number, y: number, z: number) => em(Tm, x, y, z), p = X(0.36 + 0.012 * Math.sin(t * 5), 0.84, 1.2), up = V(0, 1, 0).transformDirection(Tm); this.ponta(N, p, V(-0.12, 0.03, 1).normalize().transformDirection(Tm), up); this.plN.scale.setScalar(1.2); N.pose({ m: TT(0.82, 0.02, 1.62), yaw: Math.PI + 0.55, t, bat: "01", meW: p, hp: 0.1, hy: 0.2, boca: "oh", sobe: 1, lid: 0, rolo: false }); const c0 = N.mundo(V(-0.24, -0.1, -0.02)), c1 = N.mundo(V(-0.42, -0.2, 0.1)); this.plN.updateWorldMatrix(true, false); this.cabN.liga([c0, c1, X(1.3, 0.06, 1.35), X(0.75, 0.05, 1.25), X(0.42, 0.3, 1.1), V(0, 0, -0.2).applyMatrix4(this.plN.matrixWorld), V(0, 0, -0.09).applyMatrix4(this.plN.matrixWorld)]); break; }
      case "dar": case "encaixa": case "racha": case "pinga": case "placar": case "naocabia": {
        const Tm = TT(0, 0, 0), dir = V(0, -0.05, -1).normalize().transformDirection(Tm), fur = em(Tm, 0, 0.82, 1.015), ti = TT0.encaixa, kk = id === "dar" ? 0.3 - 0.05 * Math.sin(Math.min(1, u / 0.6) * Math.PI) : t < ti ? lerp(0.3, 0.38, ss((u) / 0.3)) * (1 - ss((t - ti + 0.13) / 0.13)) : 0;
        const p = fur.clone().addScaledVector(dir, -(0.075 + kk)); const dz = id === "dar" ? 0.16 : t < ti ? 0.16 * (1 - ss((t - ti + 0.13) / 0.13)) : 0;
        this.ponta(N, p, dir, V(0, 1, 0).transformDirection(Tm)); const tr = t > TT0.racha && t > ti ? 1 : 0, fest = t > ti + 0.1, tre = tr ? 0.02 * Math.sin(t * 60) * (id === "racha" ? 1 : 0.4) : 0; const ra = t < TT0.racha ? 0 : t < TT0.racha + 0.14 ? 1 : t < TT0.racha + 0.3 ? 2 : 3, rola = id === "placar" || id === "naocabia" ? ((t - w(17, 0)) * 2.2) % 5 : t > TT0.zero1 - 0.9 ? Math.min(1, (t - TT0.zero1 + 0.9) * 2) : -1;
        N.pose({ m: Tm.clone().multiply(T(NF.x + tre, 0.02, NF.z + dz)), yaw: Math.PI, t, bat: "01", tomba: 0.1, hp: -0.06, hy: id === "racha" || id === "pinga" ? -1.3 * ss((t - TT0.racha) / 0.3) : id === "naocabia" ? -1.35 : id === "placar" ? -0.25 : id === "dar" ? -0.5 : -0.2, hr: 0, olha: id === "pinga" ? [-0.7, -0.5] : id === "placar" ? [0, 0.7] : [0, -0.2], boca: id === "dar" ? "lado" : fest ? (id === "racha" || id === "pinga" ? "oh" : "aberto") : "lado", bravo: id === "dar" ? 0.7 : 0, sobe: fest ? 1 : 0.4, lid: 0.05, mdW: p, me: fest && id !== "racha" ? V(0.4, 0.36, 0.1) : V(0.34, 0.12, 0.12), rolo: false, racha: ra, rola: Math.round(rola * 12) / 12, abreCaixa: tr ? 0.5 + 0.5 * Math.sin(t * 50) : 0 }); this.ligaN(N, 0.24, true);
        if (t > TT0.zero1 - 0.9) { const v = this.b.get("nico")!, sai = v.mundo(V(0, 0.02, -0.06), "visor").applyMatrix4(Tm.clone().invert()); // 1º zero: incha no visor, salta e quica na plataforma
          const t1 = TT0.zero1, u1 = t - t1, inc = ss((t - t1 + 0.9) / 0.9); let pos: THREE.Vector3, e = 0.3, rz = 0; if (u1 < 0) { pos = sai.clone().add(V(0, 0.02, 0.05 + 0.05 * inc)); e = 0.05 + 0.17 * inc; } else { const vx = 0.42, vz = 0.62, y0 = sai.y, vy = 2.2, tc = (vy + Math.sqrt(vy * vy + 2 * GR * (y0 - 0.26))) / GR, uu = Math.min(u1, 2.2); let y: number; if (u1 < tc) y = y0 + vy * u1 - (GR * u1 * u1) / 2; else { let r = u1 - tc, ve = (GR * tc - vy) * 0.55; y = 0.26; for (let i = 0; i < 4; i++) { const tt = (2 * ve) / GR; if (r < tt) { y = 0.26 + ve * r - (GR * r * r) / 2; break; } r -= tt; ve *= 0.5; } } pos = V(sai.x + vx * uu, y, sai.z + 0.1 + vz * uu * 0.75); e = lerp(0.22, 0.31, ss(u1 / 0.2)); rz = -uu * 2.2; if (u1 > 2.2) rz = -4.84; }
          if (id !== "placar" && id !== "naocabia") this.zero(0, Tm.clone().multiply(new M4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.35, rz)), V(e, e, e)))); else for (let i = 0; i < 9; i++) { const per = 0.75, uu = (t + i * per / 9 * 1.0) % per, n = Math.floor((t + i * per / 9) / per) + i * 7, q = rnd(n + 1), vx = (q() - 0.5) * 3.2, vz = id === "naocabia" ? 0.25 + q() * 0.4 : 1.2 + q() * 1.8; const y = sai.y + 3.2 * uu - (GR * uu * uu) / 2; const k2 = Math.min(1, uu / 0.1) * (1 - ss((uu - per + 0.1) / 0.1)); this.zero(i, Tm.clone().multiply(new M4().compose(V(sai.x + vx * uu, Math.max(0.15, y), sai.z + 0.12 + vz * uu), new THREE.Quaternion().setFromEuler(new THREE.Euler(uu * 4, i, uu * 5)), V(0.17, 0.17, 0.17).multiplyScalar(Math.max(0.001, k2))))); } }
        if (id === "placar" || id === "naocabia") { const a = w(17, 0) + 0.2, b = w(17, 7), n = id === "naocabia" ? 6 : Math.floor(c01((t - a) / (b - a)) * 6.001); olhoTorre(["1", "10", "100", "1.000", "10.000", "100.000", "1.000.000"][n]); M.placar.color.setScalar(n === 6 && Math.floor((t - b) * 7) % 2 === 0 && t - b < 0.9 ? 1.7 : 1.15); }
        else if (t > TT0.acende) olhoTorre("1");
        break;
      }
      case "entende": { const Tm = TT(0, 0, 0), m = TT(-0.12, 0.02, 2.4), up = V(0, 1, 0).transformDirection(Tm), sob = ss((t - w(14, 3)) / 0.5), p = em(Tm, 0.16, lerp(0.58, 0.72, sob), 2.02), dir = V(-0.1, 1, -0.35).normalize().transformDirection(Tm); this.ponta(N, p, dir, V(0, 0, 1).transformDirection(Tm)); void up; N.pose({ m, yaw: Math.PI - 0.15, t, bat: "01", olha: sob < 0.9 ? [-0.25, -0.6] : [0.1, 0.1], hp: lerp(0.14, -0.02, sob), sobe: lerp(0.3, 1.2, sob), lid: lerp(0.3, 0, sob), boca: sob > 0.6 ? "aberto" : "reta", mdW: p, me: V(0.34, 0.12, 0.12), rolo: false }); this.ligaN(N, 0.1); break; }
      // ---------------- a cidade acende
      case "acende": this.praca(t, "acorda"); N.pose({ m: TT(NF.x, 0.02, NF.z), yaw: Math.PI, t, bat: "01", me: V(0.4, 0.4, 0.1), rolo: false }); break;
      case "acorda": case "duduri": this.praca(t, "acorda"); break;
      case "dez": { N.pose({ m: TT(NF.x, 0.02, NF.z), yaw: Math.PI, t, bat: "01", racha: 3, rola: 1, hy: -1.2, boca: "oh", rolo: false }); this.praca(t, "acorda"); for (let i = 0; i < 10; i++) { const a = -1.35 + (i / 9) * 2.7 + (i % 2) * 0.12, uu = u + 0.95 - i * 0.05, vy = 2.6 + (i % 3) * 0.5, r = 1.2 + uu * (2.6 + (i % 4) * 0.35), y = TORRE.H + 0.9 + vy * uu - (9 * uu * uu) / 2, e = 0.52; if (uu > 0) this.zero(i, mTorre.clone().multiply(new M4().compose(V(Math.sin(a) * r, Math.max(r < 3.8 ? TORRE.H + 0.5 : -0.5, y), Math.cos(a) * r + 0.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(uu * 2, a, uu * 3 * (i % 2 ? 1 : -1))), V(e, e, e)))); } break; }
      case "chuva": case "chuvadudu": this.praca(t, "chuva"); this.chuva(t); break;
      case "medaponta": case "medgrita": { this.praca(t, "chuva", ["medico"]); this.chuva(t); const g = id === "medgrita", f = boca(t); this.c("medico").pose({ m: lugar(-1.9, 0.5), yaw: g ? 0.25 : 0.55, t, bat: "99", boca: g ? "fala" : "lado", abre: g ? f : 0, hp: g ? -0.08 + 0.05 * Math.sin(t * 11) : -0.2, sobe: 1, lid: g ? 0.15 : 0.05, bravo: 0.5, olha: g ? [0.1, 0.1] : [0.3, 0.6], me: V(0.36, 0.72 + (g ? 0.05 * Math.sin(t * 13) : 0.02 * Math.sin(t * 5)), 0.22), md: V(-0.28, 0.1, 0.2), pulo: g ? 0.03 * Math.abs(Math.sin(t * 9)) : 0, amassa: g ? 0.03 * Math.sin(t * 13) : 0 }); break; }
      // ---------------- o outro planeta
      case "olhaceu": case "rostoceu": N.pose({ m: TT(1.5, 0.02, 2.55), yaw: -0.12, t, bat: "01", racha: 3, rola: 1, hp: -0.2, boca: "oh", sobe: 1, lid: 0, olha: [0, 0.35], me: V(0.28, 0.24, 0.27), md: V(-0.28, 0.24, 0.27), hr: 0.04 }); break;
      case "outro": case "alien": break;
    }
    if (id === "outro" || id === "alien" || id === "olhaceu" || id === "rostoceu") {
      const O = M.outro; O.visible = true; O.updateWorldMatrix(true, true); mOutro.copy(O.matrixWorld); const f = (t - w(19, 8)) / 0.62, on = id === "alien" ? (t - w(19, 17) + 0.12) % 0.66 < 0.43 : f < 0 ? Math.sin(t * 5) > 0 : f % 1 < 0.55, A = this.c("alien"), vira = t > DUR - 1.0 ? mola((t - DUR + 1.0) / 0.4) : 0, mA = mOutro.clone().multiply(ALIEN);
      A.pose({ m: mA, yaw: 0, t, bat: "01", lid: 0.1, boca: "reta", hp: 0.14 * (1 - vira), hy: 1.75 * vira, olha: [0.7 * vira, 0], sobe: vira, tomba: 0.05, rolo: false }); A.visor.map = visorTex("01", 0, -1, !on); A.lados.color.set(on ? "#ff3326" : "#35121a");
      const b = M.outroLuz; b.position.copy(V(0, 0.75, -0.5).applyMatrix4(ALIEN)); const perto = id === "alien"; b.scale.setScalar(perto ? 1.5 : id === "outro" ? 2.6 : 4.2); (b.material as THREE.SpriteMaterial).opacity = on ? (perto ? 0.4 : 1) : 0; M.visorLuz.position.copy(V(0, 0.75, -1.0).applyMatrix4(mA)); M.visorLuz.color.set("#ff4a30"); M.visorLuz.intensity = perto && on ? 0.7 : 0;
    }
    if (this.zeros.count) this.zeros.instanceMatrix.needsUpdate = true; void dur; void R; void VOLTA; void add; void rbox; void mat;
  }
  private visorN(n: Boneco, k: number) { const L = this.M.visorLuz; L.color.set("#ff4a30"); L.position.copy(n.mundo(V(0, -0.55, -1.0), "visor")); L.intensity = k * 0.16; }
  /** gente que dormiu em pé pela rua */
  private dormentes(s: number, t: number) { ["g0", "g2", "g3", "g5", "g6", "mae"].forEach((n, i) => this.c(n).pose(this.dorme({ m: lugar(s + i * 2.3 - 0.5, i % 2 ? -1.35 : -1.75), yaw: (i % 3 - 1) * 0.5, t: t + i, bat: "00" }, 1))); }
}
