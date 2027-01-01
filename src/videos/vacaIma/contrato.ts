// "VACA COME ÍMÃ?!" (MOLDE CURTO, YouTube, 01/01/2027 20h45): tempos, lugares e planos. Coordenadas locais em metros, câmera olha para -z.
import type { V3 } from "../mundoBoi/contrato";
export type { Sprite, V3 } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
/** pasto = o curral com grama; dentro = a bolsa do estômago por dentro */
export type SetId = "pasto" | "dentro";
export const DUR = 1079 / 30;
/** momentos (s), medidos na voz: o prego cai na bolsa, a bocada, o gole, o ímã na boca, o gole do ímã, o ímã cai, prego e arame grudam */
export const T = { cai: 4.4, morde: 6.3, gole: 7.72, poe: 18.0, goleIma: 18.7, caiIma: 24.98, gruda: 28.98, gruda2: 29.3 };
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** `leg`: altura da legenda em % */
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number }; leg?: number };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const VP: V3 = [0, 0, -1.3]; // a vaca
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "pasto", linear: true, cam: [c([0.02, 1.5, 2.15], [0.02, 0.92, -1.3], 50), c([0.04, 1.35, 1.85], [0.04, 0.84, -1.3], 50)], leg: 78 }, // vaca cortada: o prego na garganta; a janela abre atrás dele
  { id: "s02", a: 2.42, set: "pasto", linear: true, cam: [c([0.24, 1.15, 0.75], [0.22, 1.0, -1.3], 43, 0.02), c([0.14, 1.0, 0.55], [0.14, 0.9, -1.3], 43, -0.01)], leg: 78 }, // perto: o prego espremido no cano
  { id: "s03", a: 4.02, set: "dentro", linear: true, cam: [c([0, 0.2, 2.9], [0, -0.12, 0], 50), c([0.02, 0.05, 2.5], [0.02, -0.3, 0], 50)], crash: { at: 4.41, k: 0.93 }, leg: 82 }, // cai na bolsa
  { id: "s04", a: 5.3, set: "pasto", linear: true, cam: [c([0.62, 0.8, 1.6], [0.56, 0.52, -1.3], 48), c([0.66, 0.66, 1.3], [0.6, 0.44, -1.3], 47)], crash: { at: 6.3, k: 0.92 }, leg: 78 }, // a bocada no capim, com prego e tudo
  { id: "s05", a: 6.82, set: "pasto", linear: true, cam: [c([0.46, 1.5, 1.2], [0.4, 1.2, -1.3], 43, -0.02), c([0.38, 1.42, 0.95], [0.34, 1.12, -1.3], 43, 0.01)], leg: 78 }, // mastiga com o prego na boca e engole
  { id: "s06", a: 8.44, set: "pasto", linear: true, cam: [c([0.12, 1.05, 1.5], [0.12, 0.88, -1.3], 47), c([0.06, 0.88, 1.05], [0.06, 0.78, -1.3], 46)], leg: 80 }, // o prego para na bolsa
  { id: "s07", a: 10.2, set: "dentro", linear: true, cam: [c([1.0, -0.1, 3.15], [1.06, -0.22, 0], 50), c([1.1, -0.1, 2.85], [1.14, -0.2, 0], 49)], leg: 80 }, // a ponta e o coração
  { id: "s08", a: 11.82, set: "pasto", linear: true, cam: [c([0.8, 1.2, 2.65], [0.8, 0.92, -1.2], 48), c([0.86, 1.25, 2.35], [0.88, 1.0, -1.2], 47)], crash: { at: 13.3, k: 0.9 }, leg: 79 }, // a veterinária chega com o ímã
  { id: "s09", a: 13.85, set: "pasto", linear: true, cam: [c([-1.44, 1.35, 0.5], [-1.48, 1.14, -1.9], 46, -0.02), c([-1.48, 1.4, 0.25], [-1.48, 1.18, -1.9], 45, 0.02)], leg: 79 }, // o Tonho na risada
  { id: "s10", a: 16.42, set: "pasto", linear: true, cam: [c([1.06, 1.48, 1.35], [1.06, 1.2, -1.2], 43, 0.02), c([1.08, 1.5, 1.15], [1.08, 1.23, -1.2], 43)], leg: 79 }, // ela: vai nada
  { id: "s11", a: 17.5, set: "pasto", linear: true, cam: [c([0.94, 1.3, 2.35], [0.96, 1.04, -1.3], 46), c([0.9, 1.28, 2.05], [0.92, 1.06, -1.3], 46)], leg: 83 }, // o ímã vai na boca; ela engole
  { id: "s12", a: 19.0, set: "pasto", linear: true, cam: [c([0.26, 1.12, 0.95], [0.24, 0.98, -1.3], 43, 0.02), c([0.14, 1.0, 0.8], [0.14, 0.88, -1.3], 43)], leg: 78 }, // o ímã desce pela garganta
  { id: "s13", a: 19.95, set: "pasto", linear: true, cam: [c([-1.46, 1.38, 0.5], [-1.5, 1.14, -1.9], 46, 0.02), c([-1.46, 1.44, 0.15], [-1.46, 1.18, -1.9], 45, -0.02)], leg: 79 }, // dois ferros: mão na cabeça
  { id: "s23", a: 22.56, set: "pasto", linear: true, cam: [c([0.4, 1.45, 1.15], [0.36, 1.18, -1.3], 43, 0.02), c([0.38, 1.42, 1.0], [0.34, 1.15, -1.3], 43)], leg: 78 }, // ela mastiga e nem liga para o grito
  { id: "s14", a: 23.3, set: "pasto", linear: true, cam: [c([0.14, 1.0, 1.2], [0.12, 0.9, -1.3], 46), c([0.08, 0.9, 0.85], [0.07, 0.8, -1.3], 45)], leg: 80 }, // pesado: cai direto
  { id: "s15", a: 24.85, set: "dentro", linear: true, cam: [c([0, 0.1, 3.3], [0, -0.22, 0], 50), c([0, -0.1, 3.0], [0, -0.38, 0], 49)], crash: { at: 24.99, k: 0.93 }, leg: 82 }, // na mesma bolsa, e fica
  { id: "s22", a: 25.98, set: "pasto", linear: true, cam: [c([0.16, 1.1, 1.5], [0.14, 0.86, -1.3], 46, 0.02), c([0.08, 0.95, 1.1], [0.08, 0.78, -1.3], 46)], leg: 80 }, // ela balança e o ímã nem sai do lugar
  { id: "s16", a: 27.3, set: "dentro", linear: true, cam: [c([0, -0.2, 3.2], [0, -0.4, 0], 49), c([0, -0.28, 2.85], [0, -0.46, 0], 48)], crash: { at: 29.3, k: 0.93 }, leg: 84 }, // prego e arame voam e grudam
  { id: "s17", a: 29.86, set: "pasto", linear: true, cam: [c([1.05, 1.42, 1.6], [1.05, 1.12, -1.2], 42, -0.02), c([1.04, 1.42, 1.4], [1.04, 1.14, -1.2], 42)], leg: 86 }, // feito clipe
  { id: "s18", a: 30.92, set: "dentro", linear: true, cam: [c([0.9, -0.2, 3.85], [0.92, -0.28, 0], 50), c([0.94, -0.2, 3.55], [0.95, -0.26, 0], 50)], leg: 80 }, // a ponta presa, o coração sossegado
  { id: "s19", a: 32.1, set: "pasto", linear: true, cam: [c([0.84, 1.3, 2.65], [0.82, 1.0, -1.3], 48, 0.02), c([0.86, 1.34, 2.4], [0.86, 1.06, -1.3], 47)], leg: 79 }, // ela contente com o Zé
  { id: "s20", a: 33.42, set: "pasto", linear: true, cam: [c([-1.5, 1.42, 0.3], [-1.52, 1.12, -1.9], 46), c([-1.5, 1.42, 0.1], [-1.5, 1.14, -1.9], 45, -0.01)], leg: 79 }, // a caixa de pregos vazia
  { id: "s21", a: 34.75, set: "pasto", linear: true, cam: [c([0.02, 1.58, 2.45], [0.02, 1.0, -1.3], 50), c([0.02, 1.5, 2.15], [0.02, 0.92, -1.3], 50)], leg: 78 }, // volta à vaca cortada: emenda no s01
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
