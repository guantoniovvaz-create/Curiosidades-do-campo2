// Atalhos do elenco do NT6: relógio, respiração, piscada, passo e boca pela voz.
import MOUTH from "./mouth.json";
import { FPS, V3, cl as cl0, eo as eo0, ss as ss0 } from "./contrato";
import { PLANOS } from "./planos";
import { DUR } from "./trajetos";
import { Pose, doze, pisca } from "../mundoSaci/elenco_corpo";
export { GENTE, cl, eo, mix, ramp, ss } from "./contrato";
export type { Sprite, V3 } from "./contrato";
export { menino } from "./trajetos";
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca (0..1,2) da fala `linha` no segundo t, só entre `de` e `ate` */
export const fala = (linha: number, t: number, de: number, ate: number) => { const f = Math.round(t * FPS) - M[linha].f0; return t >= de && t < ate && f >= 0 && f < M[linha].v.length ? M[linha].v[f] : 0; };
/** respira: estica 1% na vertical */
export const vivo = (t: number, s: number) => 1 + 0.009 * Math.sin(t * 2.5 + s);
export const pz = (t: number, s: number) => (pisca(doze(t), s) ? 1 : 0);
export const onda = (t: number, hz: number, s = 0) => Math.sin((t * hz + s) * 6.283);
/** passo de lado: fase em voltas; L = meia passada em unidades. O pé no chão anda para trás na velocidade do corpo */
export const passo = (fase: number, L = 74): Partial<Pose> => {
  const f = (ph: number): [number, number, number] => { const a = (fase + ph) * 6.283; return [L * Math.cos(a), -30 * Math.max(0, -Math.sin(a)), a]; }, a = f(0.5), b = f(0);
  return { pe: [[a[0], a[1]], [b[0], b[1]]], pg: [a[1] < -4 ? 14 : 0, b[1] < -4 ? 14 : 0], q: [0, 6 - 8 * Math.abs(Math.sin(fase * 6.283))] };
};
/** voltas por segundo para o pé não escorregar: v em m/s, L em unidades, un em m por unidade */
export const cadencia = (v: number, L: number, un: number) => v / (4 * L * un);
/** onde está a câmera do plano no segundo t (a mesma conta de MundoBoi.tsx) */
export const camera = (id: string, t: number): V3 => {
  const i = PLANOS.findIndex((p) => p.id === id), S = PLANOS[i], dur = (PLANOS[i + 1]?.a ?? DUR) - S.a, w = t - S.a, [a, b] = S.cam, k = !b ? 0 : S.linear ? ss0(cl0(w / dur)) : eo0(cl0(w / Math.max(0.5, dur * 0.9))), B = b ?? a;
  return [0, 1, 2].map((j) => a.pos[j] + (B.pos[j] - a.pos[j]) * k) as V3;
};
/** puxa um cartão `d` metros para perto da câmera (ou para longe, d < 0) sem mudar nada na tela */
export const naLinha = (C: V3, pos: V3, un: number, d: number): { pos: V3; un: number } => { const L = Math.hypot(C[0] - pos[0], C[1] - pos[1], C[2] - pos[2]), f = (L - d) / L; return { pos: [0, 1, 2].map((j) => C[j] + (pos[j] - C[j]) * f) as V3, un: un * f }; };
/** ponto (lx, ly em metros) de um cartão em `A` visto pela câmera C no plano do cartão em `Q`: devolve metros nesse plano */
export const noCartao = (C: V3, A: V3, lx: number, ly: number, Q: V3): [number, number] => {
  const ya = Math.atan2(C[0] - A[0], C[2] - A[2]), yq = Math.atan2(C[0] - Q[0], C[2] - Q[2]), W: V3 = [A[0] + Math.cos(ya) * lx, A[1] + ly, A[2] - Math.sin(ya) * lx], N = [Math.sin(yq), Math.cos(yq)], s = ((Q[0] - C[0]) * N[0] + (Q[2] - C[2]) * N[1]) / ((W[0] - C[0]) * N[0] + (W[2] - C[2]) * N[1]), P = [0, 1, 2].map((j) => C[j] + (W[j] - C[j]) * s);
  return [(P[0] - Q[0]) * Math.cos(yq) - (P[2] - Q[2]) * Math.sin(yq), P[1] - Q[1]];
};
