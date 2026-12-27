// Atalhos do elenco deste vídeo: relógio, piscada, boca pela voz, passada casada com o chão e a mesma câmera do motor.
import MOUTH from "./mouth.json";
import { FPS, V3, cl as cl0, eo as eo0, mix as mix0, ss as ss0 } from "./contrato";
import type { Sprite } from "./contrato";
import { PLANOS } from "./planos";
import { DUR } from "./trajetos";
import { P2, Pose, Rosto, pisca } from "../mundoSaci/elenco_corpo";
export { GENTE, cl, eo, mix, ramp, ss } from "./contrato";
export type { Sprite, V3 } from "./contrato";
export type Lista = Record<string, (t: number, u: number) => Sprite[]>;
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca (0..1,2) da fala `linha` (índice do mouth.json) no segundo t, só entre `de` e `ate` */
export const fala = (linha: number, t: number, de: number, ate: number) => { const f = Math.round(t * FPS) - M[linha].f0; return t >= de && t < ate && f >= 0 && f < M[linha].v.length ? M[linha].v[f] : 0; };
/** relógio do desenho: 15 quadros por segundo (o cartão anda a 30) */
export const doze = (t: number) => Math.floor(t * 15 + 1e-6) / 15;
export const vivo = (t: number, s: number) => 1 + 0.009 * Math.sin(t * 2.5 + s);
export const pz = (t: number, s: number) => (pisca(doze(t) + 20, s) ? 1 : 0);
export const onda = (t: number, hz: number, s = 0) => Math.sin((t * hz + s) * 6.283);
/** 0 → 1 passando do ponto e voltando */
export const mola = (k: number) => { k = cl0(k); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };
/** sobe de 0 a 1 em `a` segundos depois de t0 e morre devagar */
export const pulso = (t: number, t0: number, a = 0.05, m = 7) => (t < t0 ? 0 : t < t0 + a ? (t - t0) / a : Math.exp(-(t - t0 - a) * m));
export const cara = (r: Rosto, d: Partial<Rosto>): Rosto => ({ ...r, ...d });
export const olha = (f: Rosto, x: number, y: number) => cara(f, { olhar: [x, y] });
const API = 0.56; // parte do ciclo com o pé no chão
/** passada pela DISTÂNCIA andada (m): o pé de apoio fica cravado no chão. L = meia passada (unidades); alt = altura do pé no ar; volta fase em 24 passos */
export const passada = (dist: number, un: number, L = 92, alt = 46, ini = 0): { P: Partial<Pose>; fase: number } => {
  const fase = Math.round(((((dist / un / ((2 * L) / API) + ini) % 1) + 1) % 1) * 24) / 24;
  const pe = (ph: number): [P2, number] => { const c = (fase + ph) % 1; if (c < API) return [[L - (2 * L * c) / API, 0], c < 0.08 ? -16 * (1 - c / 0.08) : c > 0.44 ? 26 * ((c - 0.44) / (API - 0.44)) : 0]; const s = (c - API) / (1 - API); return [[-L + 2 * L * ss0(s), -alt * Math.sin(Math.PI * Math.pow(s, 0.85))], mix0(38, -16, ss0(s))]; };
  const a = pe(0.5), b = pe(0); return { P: { pe: [a[0], b[0]], pg: [a[1], b[1]], q: [0, 8 - 14 * Math.abs(Math.sin((fase - 0.28) * 6.283))] }, fase };
};
/** onde está a câmera do plano no segundo t (a mesma conta de MundoCurupira.tsx) */
export const camera = (id: string, t: number): V3 => {
  const i = PLANOS.findIndex((p) => p.id === id), S = PLANOS[i], dur = (PLANOS[i + 1]?.a ?? DUR) - S.a, w = t - S.a, [a, b] = S.cam, k = !b ? 0 : S.linear ? ss0(cl0(w / dur)) : eo0(cl0(w / Math.max(0.5, dur * 0.9))), B = b ?? a;
  return [0, 1, 2].map((j) => a.pos[j] + (B.pos[j] - a.pos[j]) * k) as V3;
};
/** puxa um cartão `d` metros para perto da câmera sem mudar nada na tela */
export const naLinha = (C: V3, pos: V3, un: number, d: number): { pos: V3; un: number } => { const L = Math.hypot(C[0] - pos[0], C[1] - pos[1], C[2] - pos[2]), f = (L - d) / L; return { pos: [0, 1, 2].map((j) => C[j] + (pos[j] - C[j]) * f) as V3, un: un * f }; };
/** ponto W do mundo visto pela câmera C, em unidades do cartão de `pos` (x a partir do meio, y para CIMA a partir da sola) */
export const noCartao = (C: V3, W: V3, pos: V3, un: number): P2 => {
  const y = Math.atan2(C[0] - pos[0], C[2] - pos[2]), N = [Math.sin(y), Math.cos(y)], s = ((pos[0] - C[0]) * N[0] + (pos[2] - C[2]) * N[1]) / ((W[0] - C[0]) * N[0] + (W[2] - C[2]) * N[1]), P = [0, 1, 2].map((j) => C[j] + (W[j] - C[j]) * s);
  return [((P[0] - pos[0]) * Math.cos(y) - (P[2] - pos[2]) * Math.sin(y)) / un, (P[1] - pos[1]) / un];
};
export const r2 = (v: number, n: number) => Math.round(v / n) * n;
