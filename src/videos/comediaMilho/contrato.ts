// COMÉDIA C1 "QUEM COMEU O MILHO?!" (piloto, 29/12/2026 20h45): tipos, tempos e planos. Coordenadas locais em metros, câmera olha para -z.
import * as THREE from "three";
import type { V3 } from "../mundoBoi/contrato";
export type { Sprite, V3 } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
export type SetId = "paiol" | "terreiro" | "curral";
export interface Mundo { root: THREE.Group; update(t: number, cam: THREE.Camera, plano: string): void }
/** momentos (s) */
export const T = { porta: 0.1, saco: 3.64, grao: 4.7, nao: 7.2, arroto: 10.42, cospe: 10.55, pegadas: 13.3, patrao: 20.3, vira: 21.75, engole: 24.85, plantar: 25.5, corte: 26.6 };
export const DUR = 29;
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number } };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "paiol", linear: true, cam: [c([0.5, 0.95, 3.3], [0.02, 1.02, -1.5], 50, 0.02), c([0.15, 1.05, 2.3], [0, 1.1, -1.5], 48)] }, // a porta bate, o Zé congela; sacos rasgados na frente
  { id: "s02", a: 1.5, set: "paiol", linear: true, cam: [c([0.25, 1.45, 0.85], [0, 1.27, -1.5], 44, -0.02), c([-0.1, 1.45, 0.45], [0, 1.26, -1.5], 43, 0.02)], crash: { at: 2.6, k: 0.9 } }, // a cara dele
  { id: "s03", a: 3.55, set: "paiol", linear: true, cam: [c([-1.15, 0.42, 1.35], [-0.75, 0.42, -0.5], 46), c([0.35, 0.42, 1.3], [0.6, 0.38, -0.4], 46)] }, // câmera rente passando pelos sacos
  { id: "s04", a: 4.7, set: "paiol", linear: true, cam: [c([0.75, 1.5, 1.9], [0, 0.75, -0.9], 48, 0.03), c([-0.45, 1.35, 1.6], [0, 0.85, -0.9], 48)] }, // grão para todo lado; ele abre os braços
  { id: "s05", a: 6.0, set: "terreiro", linear: true, cam: [c([0.3, 1.25, 4.0], [0.5, 1.0, -0.9], 46), c([0.6, 1.2, 3.6], [0.56, 1.0, -0.9], 46)] }, // aponta para a galinha
  { id: "s06", a: 7.1, set: "terreiro", linear: true, cam: [c([1.0, 1.2, 0.95], [1.12, 1.02, -0.9], 40, 0.02), c([1.2, 1.15, 0.6], [1.12, 1.04, -0.9], 40, -0.02)] }, // "Não fui eu!"
  { id: "s07", a: 8.6, set: "terreiro", linear: true, cam: [c([-2.8, 1.2, 4.1], [-2.55, 0.95, -0.9], 47), c([-2.4, 1.15, 3.7], [-2.5, 0.95, -0.9], 47)] }, // aponta para o porco
  { id: "s08", a: 10.0, set: "terreiro", linear: true, cam: [c([-1.7, 1.0, 1.55], [-1.85, 0.68, -0.9], 42), c([-1.9, 0.95, 1.15], [-1.85, 0.74, -0.9], 42)], crash: { at: 10.42, k: 0.84 } }, // arrota e cospe capim
  { id: "s09", a: 11.3, set: "terreiro", linear: true, cam: [c([-3.5, 1.5, 1.35], [-3.2, 1.3, -0.9], 46, -0.02), c([-3.1, 1.45, 1.1], [-3.15, 1.32, -0.9], 46, 0.01)] }, // o Zé coberto de capim
  { id: "s10", a: 12.75, set: "curral", linear: true, cam: [c([0.5, 1.05, 2.0], [1.35, 0.0, 0.1], 48), c([2.3, 1.0, 2.6], [3.9, 0.85, -1.0], 48)] }, // pegadas até o curral
  { id: "s11", a: 14.85, set: "curral", linear: true, cam: [c([4.5, 0.55, 1.5], [4.05, 0.8, -1.0], 48, 0.02), c([4.15, 0.95, 1.9], [4.0, 1.4, -1.0], 48)] }, // o boi de costas
  { id: "s12", a: 16.8, set: "curral", linear: true, cam: [c([4.45, 1.75, 1.35], [4.02, 1.62, -1.0], 42, 0.02), c([4.05, 1.7, 1.0], [4.0, 1.62, -1.0], 42)] }, // mastigando, bochecha cheia
  { id: "s13", a: 18.3, set: "curral", linear: true, cam: [c([3.7, 1.2, 4.2], [3.48, 1.1, -0.8], 47), c([3.45, 1.2, 3.85], [3.46, 1.12, -0.8], 47)] }, // o Zé chega e encara
  { id: "s14", a: 20.15, set: "curral", linear: true, cam: [c([2.6, 1.42, 1.75], [2.78, 1.24, -0.7], 44, -0.02), c([2.8, 1.45, 1.35], [2.78, 1.3, -0.7], 44)], crash: { at: 20.75, k: 0.86 } }, // braços cruzados: "E aí, patrão?"
  { id: "s15", a: 21.6, set: "curral", linear: true, cam: [c([3.9, 1.5, 2.2], [3.98, 1.45, -1.0], 44), c([4.0, 1.6, 1.6], [4.03, 1.6, -1.0], 42)] }, // começa a virar
  { id: "s16", a: 23.1, set: "curral", linear: true, cam: [c([4.2, 1.75, 1.35], [4.08, 1.52, -1.0], 42, 0.02), c([4.05, 1.72, 0.95], [4.03, 1.5, -1.0], 42)] }, // a boca cheia de milho
  { id: "s17", a: 24.7, set: "curral", linear: true, cam: [c([4.0, 1.7, 1.15], [4.0, 1.46, -1.0], 42), c([4.02, 1.68, 0.95], [4.0, 1.44, -1.0], 42)], crash: { at: 25.45, k: 0.9 } }, // engole, sorri: "Era pra plantar?"
  { id: "s18", a: T.corte, set: "curral", linear: true, cam: [c([3.3, 1.3, 4.0], [3.46, 1.25, -0.8], 47, 0.02), c([3.5, 1.3, 3.55], [3.48, 1.25, -0.8], 47)] }, // corte seco, texto do fim
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
/** lugares */
export const GALINHA: V3 = [1.12, 0.6, -0.9], PORCO: V3 = [-1.85, 0, -0.95], BOI: V3 = [4.0, 0, -1.0];
