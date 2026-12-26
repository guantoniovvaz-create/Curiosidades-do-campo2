// Atalhos do elenco das carpas: relógio, respiração, piscada, passo, boca pela voz e o cartão do peixe.
import MOUTH from "./mouth.json";
import { FPS, Sprite, V3, cl as cl0, eo as eo0, ss as ss0 } from "./contrato";
import { PLANOS } from "./planos";
import { DUR } from "./trajetos";
import { P2, Pose, Rosto, pisca } from "../mundoSaci/elenco_corpo";
import { Especie, ExtraP, NADA, Peixe, peixe } from "./elenco_peixe";
export { GENTE, cl, eo, mix, ramp, ss } from "./contrato";
export type { Sprite, V3 } from "./contrato";
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca (0..1,2) da fala `linha` (índice) no segundo t, só entre `de` e `ate` */
export const fala = (linha: number, t: number, de: number, ate: number) => { const f = Math.round(t * FPS) - M[linha].f0; return t >= de && t < ate && f >= 0 && f < M[linha].v.length ? M[linha].v[f] : 0; };
/** relógio do desenho das pessoas: 12 quadros por segundo (o cartão anda a 30) */
export const doze = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
export const vivo = (t: number, s: number) => 1 + 0.009 * Math.sin(t * 2.5 + s);
export const pz = (t: number, s: number) => (pisca(doze(t) + 40, s) ? 1 : 0);
export const onda = (t: number, hz: number, s = 0) => Math.sin((t * hz + s) * 6.283);
/** mola: 0 → 1 passando do ponto e voltando */
export const mola = (k: number) => { k = cl0(k); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };
/** pulso: sobe de 0 a 1 em `a` segundos depois de t0 e morre devagar */
export const pulso = (t: number, t0: number, a = 0.05, m = 7) => (t < t0 ? 0 : t < t0 + a ? (t - t0) / a : Math.exp(-(t - t0 - a) * m));
export const cara = (r: Rosto, d: Partial<Rosto>): Rosto => ({ ...r, ...d });
export const passo = (fase: number, L = 74): Partial<Pose> => {
  const f = (ph: number): [number, number, number] => { const a = (fase + ph) * 6.283; return [L * Math.cos(a), -34 * Math.max(0, -Math.sin(a)), a]; }, a = f(0.5), b = f(0);
  return { pe: [[a[0], a[1]], [b[0], b[1]]], pg: [a[1] < -4 ? 14 : 0, b[1] < -4 ? 14 : 0], q: [0, 6 - 8 * Math.abs(Math.sin(fase * 6.283))] };
};
export const camera = (id: string, t: number): V3 => {
  const i = PLANOS.findIndex((p) => p.id === id), S = PLANOS[i], dur = (PLANOS[i + 1]?.a ?? DUR) - S.a, w = t - S.a, [a, b] = S.cam, k = !b ? 0 : S.linear ? ss0(cl0(w / dur)) : eo0(cl0(w / Math.max(0.5, dur * 0.9))), B = b ?? a;
  return [0, 1, 2].map((j) => a.pos[j] + (B.pos[j] - a.pos[j]) * k) as V3;
};
/** puxa um cartão `d` metros para perto da câmera sem mudar nada na tela */
export const naLinha = (C: V3, pos: V3, un: number, d: number): { pos: V3; un: number } => { const L = Math.hypot(C[0] - pos[0], C[1] - pos[1], C[2] - pos[2]), f = (L - d) / L; return { pos: [0, 1, 2].map((j) => C[j] + (pos[j] - C[j]) * f) as V3, un: un * f }; };

// ---------------- cartão do peixe
const GRAU = new Set(["yaw", "pitch", "cy", "cp", "tilt"]);
const arr = (S: Peixe): Peixe => { const o: Record<string, unknown> = {}; for (const [k, v] of Object.entries(S)) o[k] = Array.isArray(v) ? v.map((x) => (k === "sob" ? Math.round(x) : Math.round(x * 10) / 10)) : typeof v !== "number" ? v : k === "fase" ? ((Math.round(v * 20) % 20) + 20) % 20 / 20 : k === "giro" ? ((Math.round(v * 24) % 24) + 24) % 24 / 24 : GRAU.has(k) ? Math.round(v / 1.5) * 1.5 : Math.round(v * 12) / 12; return o as Peixe; };
export type CfgPeixe = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "rotY" | "opac" | "aceso">> & { pos: V3; /** metros por unidade (peixe de 1000 unidades com o rabo) */ un: number; /** sobra em volta da boca: esquerda, direita, cima, baixo */ em?: [number, number, number, number]; esp?: boolean; tag?: string; ex?: ExtraP };
/** `pos` = a boca. O desenho mora na metade de baixo da folha: o sombreado dos cartões muda de força na altura 0,57 e riscaria o peixe */
export const carpa = (id: string, E: Especie, S0: Partial<Peixe>, c: CfgPeixe): Sprite => {
  const S = arr({ ...NADA, ...S0 }), { em = [1090, 130, 330, 330], esp, tag, ex, ...r } = c, [e, d, ci, ba] = em, w = e + d, util = ci + ba, h = Math.round(util / 0.555), top = h - util;
  return { id, key: `${E.nome}|${em}|${esp ? 1 : 0}|${tag ?? ""}|${JSON.stringify(S)}`, w, h, pe: [esp ? d : e, top + ci], sombra: 0, ...r, draw: (p) => { const g = p.g; g.save(); g.translate(esp ? d : e, top + ci); if (esp) g.scale(-1, 1); peixe(p, E, S, ex); g.restore(); } };
};
/** ponto do mundo visto da boca do peixe, em unidades da folha dele (rot = rotZ do cartão) */
export const daBoca = (alvo: V3, boca: V3, un: number, rot = 0): P2 => { const x = (alvo[0] - boca[0]) / un, y = -(alvo[1] - boca[1]) / un, c = Math.cos(rot), s = Math.sin(rot); return [x * c - y * s, x * s + y * c]; };
