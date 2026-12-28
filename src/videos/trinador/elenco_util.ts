// Atalhos do elenco deste reel: boca pela voz, a mesma câmera do motor, ponto do cartão ↔ ponto do mundo.
// O resto (relógio, mola, passada, naLinha, noCartao) é o do mundoCurupira.
import MOUTH from "./mouth.json";
import { FPS, GENTE, Sprite, V3, cl, eo, ss } from "./contrato";
import { PLANOS } from "./planos";
import { DUR } from "./trajetos";
import { Roupa, P2, maoEm } from "../mundoCurupira/elenco_corpo";
import { naLinha, noCartao } from "../mundoCurupira/elenco_util";
export { GENTE, cl, eo, mix, ramp, ss } from "./contrato";
export type { Sprite, V3 } from "./contrato";
export { cara, doze, mola, naLinha, noCartao, olha, onda, passada, pulso, r2 } from "../mundoCurupira/elenco_util";
/** escala da gente deste reel: 14% maior que o padrão, para o olho ficar na altura das câmeras (1,41 m) e o ombro passar da boca do barril */
export const UN = GENTE * 1.14;
export type Lista = Record<string, (t: number, u: number) => Sprite[]>;
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca (0..1,2) da fala `linha` (índice do mouth.json, começa em 0) no segundo t, só entre `de` e `ate` */
export const fala = (linha: number, t: number, de: number, ate: number) => { const f = Math.round(t * FPS) - M[linha].f0; return t >= de && t < ate && f >= 0 && f < M[linha].v.length ? M[linha].v[f] : 0; };
/** onde está a câmera do plano no segundo t (a mesma conta de Trinador.tsx) */
export const camera = (id: string, t: number): V3 => {
  const i = PLANOS.findIndex((p) => p.id === id), S = PLANOS[i], dur = (PLANOS[i + 1]?.a ?? DUR) - S.a, w = t - S.a, [a, b] = S.cam, k = !b ? 0 : S.linear ? ss(cl(w / dur)) : eo(cl(w / Math.max(0.5, dur * 0.9))), B = b ?? a;
  return [0, 1, 2].map((j) => a.pos[j] + (B.pos[j] - a.pos[j]) * k) as V3;
};
/** ponto do cartão (unidades: x para a direita da tela a partir do meio, y para cima a partir da sola) → mundo, `d` m para perto da câmera */
export const doCartao = (C: V3, pos: V3, q: P2, d = 0.02, un = UN): V3 => { const y = Math.atan2(C[0] - pos[0], C[2] - pos[2]); return naLinha(C, [pos[0] + Math.cos(y) * q[0] * un, pos[1] + q[1] * un, pos[2] - Math.sin(y) * q[0] * un], un, d).pos; };
/** o ponto W visto pela câmera, levado para a profundidade z sem sair do lugar na tela; k = quanto a unidade encolhe */
export const emZ = (C: V3, W: V3, z: number): { pos: V3; k: number } => { const k = (z - C[2]) / (W[2] - C[2]); return { pos: [0, 1, 2].map((j) => C[j] + (W[j] - C[j]) * k) as V3, k }; };
/** mão num ponto do MUNDO → valor de mE / mD para quem está em `pos` */
export const maoNo = (R: Roupa, C: V3, W: V3, pos: V3, q: P2, esp = false): P2 => { const a = noCartao(C, W, pos, UN); return maoEm(R, q, [esp ? -a[0] : a[0], a[1]]); };
/** ruído fixo 0..1 */
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
