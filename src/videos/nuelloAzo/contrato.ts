// REEL DA BERGVANN "A BACTÉRIA QUE NÃO FAZ NÓDULO" (NUELLO AZO, P09, 01/01/2027 18h30, só Instagram): tempos, lugares e planos. Metros, câmera olha para -z.
import * as THREE from "three";
import type { V3 } from "../mundoBoi/contrato";
export type { Sprite, V3 } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
import { GENTE as GE } from "../mundoBoi/contrato";
export type SetId = "roca" | "chao" | "galpao";
export interface Mundo { root: THREE.Group; update(t: number, cam: THREE.Camera, plano: string): void; amb(p: THREE.Vector3): THREE.Color; grade(): "day" | "golden" }
export const UN = GE * 1.14, DUR = 60;
/** momentos (s), medidos na voz */
export const T = { nod: 6.3, puxa: 9.5, bone: 13.2, bolo: 17.0, lupa: 18.5, para: 24.2, cabeluda: 29.25, naofaz: 33.15, hormonio: 34.85, cresce: 39.3, agua: 41.5, caixa: 42.6, latas: [44.64, 45.2, 45.7, 46.25, 46.8, 47.35, 47.72], forca: 49.6, solta: 51.25, senta: 51.66, cabeca: 52.68, cabelo: 54.3, logo: 58.3 };
/** fileira que o Zé arranca: 17 pés de 0,3 em 0,3 m, em z FZ */
export const FZ = -1.15, PE0 = -2.4, NPE = 17;
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** `leg`: altura da legenda em % da tela; `legX`: desvio lateral em px */
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number }; leg?: number; legX?: number };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
const L = true;
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "roca", linear: L, cam: [c([0.3, 1.2, 2.9], [0, 0.95, -0.8], 50, 0.02), c([0.1, 1.25, 2.4], [0, 1.0, -0.8], 49)], leg: 80 }, // já arrancando, pé voando
  { id: "s02", a: 1.88, set: "roca", linear: L, cam: [c([0.3, 1.45, 1.15], [0.12, 1.32, -0.8], 46, -0.03), c([0.1, 1.45, 0.9], [0.12, 1.33, -0.8], 46, 0.02)], leg: 80, legX: -45 }, // a cara dele
  { id: "s03", a: 2.86, set: "roca", linear: L, cam: [c([-0.7, 0.62, 2.5], [0.0, 1.0, -0.8], 52, 0.03), c([-0.3, 0.7, 2.7], [0, 1.0, -0.8], 52)], leg: 82 }, // de baixo: chuva de milho
  { id: "s04", a: 4.11, set: "chao", linear: L, cam: [c([0.15, 0.1, 2.9], [0, -0.1, -0.2], 48), c([0.05, -0.15, 2.25], [0, -0.28, -0.2], 47)], leg: 79 }, // a soja e a raiz dela
  { id: "s05", a: 5.95, set: "chao", linear: L, cam: [c([-0.18, -0.38, 1.25], [0, -0.36, -0.2], 46, 0.02), c([0.02, -0.4, 1.0], [0.02, -0.38, -0.2], 45)], leg: 77 }, // as bolinhas nascem
  { id: "s06", a: 7.7, set: "chao", linear: L, cam: [c([0.3, -0.36, 0.72], [0.2, -0.38, -0.2], 42, -0.02), c([0.24, -0.37, 0.56], [0.19, -0.385, -0.2], 42)], leg: 77 }, // o nódulo de perto
  { id: "s07", a: 8.81, set: "roca", linear: L, cam: [c([0.5, 1.0, 2.6], [0.15, 0.8, -0.8], 48), c([0.3, 1.05, 2.15], [0.15, 0.9, -0.8], 47)], crash: { at: 9.6, k: 0.92 }, leg: 82 }, // puxa um pé
  { id: "s08", a: 10.2, set: "roca", linear: L, cam: [c([0.55, 0.85, 0.5], [0.44, 0.78, -0.75], 42, 0.02), c([0.42, 0.82, 0.3], [0.44, 0.76, -0.75], 42)], leg: 79 }, // a raiz lisa
  { id: "s09", a: 11.0, set: "roca", linear: L, cam: [c([0.14, 1.45, 1.2], [0.14, 1.32, -0.8], 46, -0.02), c([0.18, 1.43, 0.98], [0.14, 1.33, -0.8], 46)], leg: 80, legX: -45 }, // "ué"
  { id: "s10", a: 12.07, set: "roca", linear: L, cam: [c([-0.2, 1.35, 1.9], [0.05, 1.22, -0.7], 46, 0.02), c([-0.1, 1.38, 1.65], [0.05, 1.26, -0.7], 45)], leg: 78 }, // o Tonho ri
  { id: "s10b", a: 12.95, set: "roca", linear: L, cam: [c([0.3, 1.4, 1.6], [0.16, 1.26, -0.7], 46, -0.02), c([0.22, 1.4, 1.5], [0.16, 1.26, -0.7], 46)], leg: 78 }, // tira o boné e aposta
  { id: "s11", a: 14.15, set: "roca", linear: L, cam: [c([0.16, 1.42, 1.35], [0.17, 1.29, -0.7], 46, 0.02), c([0.12, 1.42, 1.2], [0.17, 1.3, -0.7], 46, -0.01)], crash: { at: 14.42, k: 0.95 }, leg: 78 }, // "Isso aí é água, Zé!"
  { id: "s13", a: 15.77, set: "roca", linear: L, cam: [c([-1.3, 1.2, 3.2], [-1.15, 0.95, -0.8], 50, -0.02), c([0.35, 1.2, 3.0], [0.25, 0.95, -0.8], 50, 0.02)], leg: 77 }, // dez pés
  { id: "s14", a: 17.0, set: "roca", linear: L, cam: [c([-0.5, 0.75, 1.6], [-0.25, 0.3, -0.25], 46, 0.02), c([0.35, 0.72, 1.5], [0.2, 0.32, -0.25], 46, -0.02)], leg: 81 }, // o monte no chão
  { id: "s15", a: 18.21, set: "roca", linear: L, cam: [c([0.2, 1.45, 1.1], [0.02, 1.33, -0.8], 45, 0.02), c([0.05, 1.44, 0.85], [0.0, 1.34, -0.8], 44)], crash: { at: 18.55, k: 0.92 }, leg: 78 }, // a lupa no olho
  { id: "s16", a: 19.15, set: "roca", linear: L, cam: [c([-1.5, 1.35, 3.4], [-1.4, 0.9, -0.9], 50), c([1.2, 1.35, 3.3], [1.15, 0.9, -0.9], 50)], leg: 77 }, // a fileira inteira
  { id: "s17", a: 20.42, set: "roca", linear: L, cam: [c([0.1, 1.15, 2.4], [0.03, 1.0, -0.8], 48, 0.03), c([0.06, 1.25, 2.2], [0.04, 1.04, -0.8], 48, -0.02)], leg: 79 }, // desespero no meio do monte
  { id: "s18", a: 21.47, set: "roca", linear: L, cam: [c([0.55, 1.05, 2.2], [0.15, 0.82, -0.8], 47), c([0.4, 1.0, 1.75], [0.17, 0.85, -0.8], 46)], leg: 85 }, // vai no próximo
  { id: "s19", a: 22.8, set: "roca", linear: L, cam: [c([0.0, 1.3, 2.9], [0.2, 1.05, -0.7], 50, -0.02), c([0.15, 1.35, 2.6], [0.18, 1.08, -0.7], 50)], leg: 83 }, // o doutor vem correndo
  { id: "s20", a: 24.08, set: "roca", linear: L, cam: [c([0.5, 1.42, 1.2], [0.52, 1.28, -0.7], 48), c([0.5, 1.42, 1.02], [0.52, 1.29, -0.7], 47)], crash: { at: 24.22, k: 0.92 }, leg: 79 }, // "Para, Zé!"
  { id: "s21", a: 25.18, set: "roca", linear: L, cam: [c([0.3, 1.2, 2.3], [0, 1.0, -0.8], 50, 0.02), c([0.1, 1.22, 2.0], [0, 1.04, -0.8], 50)], leg: 81 }, // lava as duas raízes
  { id: "s22", a: 26.98, set: "roca", linear: L, cam: [c([-0.42, 1.25, 0.8], [-0.52, 1.03, -0.8], 45, 0.02), c([-0.5, 1.2, 0.55], [-0.52, 1.02, -0.8], 44)], leg: 79 }, // sem a bactéria
  { id: "s23", a: 28.12, set: "roca", linear: L, cam: [c([0.55, 1.2, 1.05], [0.4, 0.98, -0.8], 46, -0.02), c([0.42, 1.15, 0.8], [0.4, 0.95, -0.8], 45)], crash: { at: T.cabeluda, k: 0.86 }, leg: 80 }, // com ela: cabeluda
  { id: "s25", a: 30.11, set: "chao", linear: L, cam: [c([0.5, 0.15, 3.0], [0.0, -0.35, -0.2], 50), c([0.2, -0.3, 2.0], [0.0, -0.55, -0.2], 48)], leg: 80 }, // desce para dentro da terra
  { id: "s26", a: 31.55, set: "chao", linear: L, cam: [c([0.25, -1.0, 1.0], [0.1, -1.02, -0.2], 46, 0.03), c([0.08, -1.02, 0.72], [0.08, -1.04, -0.2], 45)], leg: 78 }, // a bactéria
  { id: "s27", a: 32.93, set: "chao", linear: L, cam: [c([-0.05, -1.0, 0.95], [0.08, -1.03, -0.2], 45, -0.02), c([0.08, -1.02, 0.85], [0.08, -1.04, -0.2], 45, 0.02)], leg: 78 }, // "eu, não"
  { id: "s28", a: 34.1, set: "chao", linear: L, cam: [c([0.1, -0.75, 1.5], [0.02, -0.95, -0.2], 47), c([-0.05, -0.95, 1.25], [0.0, -1.05, -0.2], 47)], leg: 84 }, // moram na raiz e soltam o hormônio
  { id: "s29", a: 35.6, set: "chao", linear: L, cam: [c([0.05, -0.9, 1.35], [0, -1.0, -0.2], 46, 0.02), c([0.1, -0.72, 2.0], [0, -0.8, -0.2], 48)], leg: 81 }, // a raiz encabela
  { id: "s30", a: 36.58, set: "galpao", linear: L, cam: [c([0.34, 1.36, 1.95], [0.13, 1.14, 0.05], 46, 0.02), c([0.18, 1.32, 1.7], [0.13, 1.14, 0.05], 46)], leg: 77 }, // o porta-retrato e o jardineiro
  { id: "s31", a: 38.65, set: "galpao", linear: L, cam: [c([-0.14, 1.3, 1.5], [-0.03, 1.17, 0.05], 45, -0.02), c([-0.02, 1.3, 1.3], [-0.03, 1.17, 0.05], 45)], leg: 77 }, // o jardim cresce
  { id: "s32", a: 39.87, set: "chao", linear: L, cam: [c([0.1, -0.1, 3.3], [0.0, -0.42, -0.2], 50), c([0.0, -0.3, 2.9], [0.0, -0.55, -0.2], 50)], leg: 83 }, // duas raízes, a água lá embaixo
  { id: "s33", a: 41.15, set: "chao", linear: L, cam: [c([0.45, -0.6, 2.5], [0.3, -0.85, -0.2], 47, 0.02), c([0.35, -0.8, 2.1], [0.32, -0.95, -0.2], 46)], leg: 81 }, // a cabeluda chega na água
  { id: "s34", a: 42.5, set: "galpao", linear: L, cam: [c([0.3, 1.4, 1.75], [0.02, 1.24, -0.55], 46, 0.02), c([0.12, 1.36, 1.35], [0.02, 1.2, -0.55], 46)], leg: 81 }, // o doutor com a caixa
  { id: "s35", a: 43.45, set: "galpao", linear: L, cam: [c([0.08, 1.2, 0.95], [0.0, 1.06, 0], 43, -0.02), c([0.01, 1.16, 0.8], [0.0, 1.06, 0], 43)], leg: 80 }, // o rótulo de perto
  { id: "s36", a: 44.68, set: "galpao", linear: L, cam: [c([-0.56, 1.28, 1.35], [-0.5, 1.1, 0.1], 44, 0.01), c([-0.2, 1.28, 1.35], [-0.2, 1.1, 0.1], 44)], leg: 77 }, // milho, trigo, arroz
  { id: "s37", a: 46.2, set: "galpao", linear: L, cam: [c([0.2, 1.28, 1.35], [0.24, 1.1, 0.1], 44, -0.01), c([0.7, 1.28, 1.35], [0.7, 1.1, 0.1], 44)], leg: 77 }, // feijão, soja, pasto e cana
  { id: "s38", a: 48.28, set: "roca", linear: L, cam: [c([-0.1, 1.42, 1.35], [0.0, 1.28, -0.7], 46, 0.02), c([0.05, 1.42, 1.1], [0.02, 1.3, -0.7], 45)], leg: 84 }, // o Tonho não acredita
  { id: "s39", a: 49.5, set: "roca", linear: L, cam: [c([0.55, 1.0, 2.1], [0.12, 0.8, -0.7], 48, -0.02), c([0.35, 1.0, 1.75], [0.12, 0.82, -0.7], 47, 0.02)], leg: 84 }, // puxa com força
  { id: "s40", a: 51.2, set: "roca", linear: L, cam: [c([0.1, 1.1, 2.9], [0.0, 0.85, -0.7], 50), c([0.0, 0.95, 2.5], [0.0, 0.75, -0.7], 50)], leg: 83 }, // cai sentado
  { id: "s41", a: 52.3, set: "roca", linear: L, cam: [c([0.25, 1.05, 2.2], [0.0, 0.95, -0.7], 50, 0.02), c([0.05, 1.0, 1.9], [0.0, 0.95, -0.7], 50)], leg: 83 }, // a raiz cai na cabeça
  { id: "s42", a: 53.45, set: "roca", linear: L, cam: [c([-0.12, 0.95, 1.05], [0.0, 0.88, -0.7], 48, -0.02), c([0.02, 0.95, 0.85], [0.0, 0.9, -0.7], 48)], crash: { at: T.cabelo, k: 0.94 }, leg: 79 }, // a careca ganhou cabelo
  { id: "s44", a: 55.12, set: "roca", linear: L, cam: [c([0.25, 1.3, 2.7], [0.02, 1.12, -0.7], 48, 0.01), c([0.05, 1.3, 2.35], [0.02, 1.12, -0.7], 47)], leg: 82 }, // os três e a caixa
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
/** o pé `i` da fileira ainda está na terra? */
export const tem = (i: number, t: number, pl: string): boolean => {
  const x = PE0 + 0.3 * i;
  if (pl < "s04") return x < -1.0 || x > 1.0 || (Math.abs(x - 0.9) < 0.05);
  if (pl < "s10") return !(pl >= "s07" && t > T.puxa && i === 9);
  if (pl < "s13") return i !== 9;
  if (pl === "s13") return x > -1.3 + 1.75 * Math.max(0, t - 15.85) / 1.15 + 0.1 || x < -1.35;
  if (pl < "s16") return x < -1.35 || x > 1.3;
  if (pl === "s16") return x > -1.5 + 3.4 * (t - 19.15) / 1.27 + 0.05;
  return false;
};
