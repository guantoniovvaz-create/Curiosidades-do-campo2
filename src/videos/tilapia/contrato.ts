// "COMEU OS FILHOTES?!" (tilápia, MOLDE CURTO, YouTube, 03/01/2027 20h45): tempos, lugares e planos. Metros, câmera olha para -z.
import type { V3 } from "../mundoBoi/contrato";
export type { Sprite, V3, Luz } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
export const DUR = 1123 / 30;
/** água em y 0; lama em FUN; grama em CHAO; gente em pé em GZ, na frente da cerca; peixe na rua RUA; ninho de barro em NINHO; galinha em GAL */
export const FUN = -2.5, CHAO = 0.3, GZ = -2.5, RUA = -0.6, NINHO: V3 = [0, FUN, -0.72], GAL: V3 = [-3.25, CHAO, -2.52];
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** `leg`: altura da legenda em % · `seco`: plano fora d'água */
export type Plano = { id: string; a: number; cam: [Cam, Cam?]; crash?: { at: number; k: number }; leg?: number; seco?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, cam: [c([0.0, 0.1, 2.35], [0.0, -0.1, -0.6], 52), c([0.06, 0.04, 2.05], [0.06, -0.12, -0.6], 51)], leg: 76 }, // aquário: boca aberta, os filhotes entrando; o Tonho de pão na mão
  { id: "s02", a: 2.2, cam: [c([0.16, -0.5, 0.75], [0.07, -0.53, -0.6], 46, 0.02), c([0.1, -0.5, 0.45], [0.05, -0.53, -0.6], 45, -0.01)], leg: 74 }, // perto: fecha a boca, e um filhote espia pelos beiços
  { id: "s03", a: 4.0, cam: [c([-0.2, 1.45, -0.3], [-0.3, 1.42, -2.5], 46, -0.02), c([-0.24, 1.5, -0.62], [-0.3, 1.45, -2.5], 45, 0.02)], crash: { at: 4.3, k: 0.94 }, leg: 82, seco: true }, // "Que mãe malvada!"
  { id: "s04", a: 6.3, cam: [c([-0.3, -0.5, 1.62], [-0.28, -0.52, -0.6], 46, 0.02), c([-0.26, -0.5, 1.45], [-0.28, -0.52, -0.6], 45)], leg: 76 }, // retrato: é uma tilápia
  { id: "s05", a: 8.4, cam: [c([0.0, -0.56, 0.62], [-0.08, -0.6, -0.6], 44, -0.02), c([-0.06, -0.57, 0.38], [-0.08, -0.6, -0.6], 44, 0.01)], leg: 76 }, // por dentro da boca: o berço
  { id: "s06", a: 10.25, cam: [c([0.05, -1.62, 1.2], [0.0, -2.03, -0.7], 47), c([0.02, -1.68, 1.05], [0.0, -2.07, -0.7], 46)], leg: 85 }, // ovos no ninho do fundo
  { id: "s07", a: 11.7, cam: [c([-0.1, -1.6, 1.15], [0.0, -1.98, -0.7], 48, 0.01), c([0.2, -1.66, 1.1], [0.12, -2.04, -0.7], 47, -0.01)], leg: 85 }, // o macho passa
  { id: "s08", a: 12.65, cam: [c([0.12, -1.74, 0.85], [0.02, -2.14, -0.7], 46, 0.02), c([0.06, -1.82, 0.62], [0.0, -2.18, -0.7], 45)], leg: 80 }, // recolhe os ovos
  { id: "s09", a: 14.33, cam: [c([0.0, 0.42, 1.75], [0.02, 0.28, -0.9], 52), c([0.04, 0.36, 1.5], [0.05, 0.25, -0.9], 52)], leg: 57 }, // o Zé risca os dias na lousa; ela choca
  { id: "s10", a: 16.0, cam: [c([-3.1, 0.58, -0.6], [-3.25, 0.84, -2.5], 46, 0.02), c([-3.2, 0.58, -0.82], [-3.25, 0.84, -2.5], 45)], leg: 84, seco: true }, // galinha no choco
  { id: "s11", a: 17.6, cam: [c([0.1, -0.5, 0.95], [0.1, -0.53, -0.6], 48, -0.02), c([0.16, -0.5, 1.2], [0.14, -0.53, -0.6], 48)], leg: 77 }, // os filhotes saem
  { id: "s12", a: 19.1, cam: [c([-0.35, 1.5, -0.4], [-0.3, 1.44, -2.5], 47, 0.02), c([-0.3, 1.5, -0.65], [-0.3, 1.46, -2.5], 46, -0.01)], leg: 82, seco: true }, // "Pronto, acabou o trabalho!"
  { id: "s13", a: 21.05, cam: [c([0.05, -0.5, 1.45], [0.09, -0.53, -0.6], 46), c([0.08, -0.5, 1.3], [0.11, -0.53, -0.6], 45)], crash: { at: 21.3, k: 0.94 }, leg: 77 }, // acabou nada: ela arregala
  { id: "s14", a: 22.2, cam: [c([-0.1, -0.95, 1.5], [0.15, -1.0, -1.6], 48, 0.02), c([0.0, -0.95, 1.25], [0.12, -1.0, -1.6], 48, -0.02)], leg: 78 }, // o vulto vem do fundo
  { id: "s15", a: 23.35, cam: [c([0.1, -0.85, 0.95], [-0.02, -0.88, -0.6], 48, -0.03), c([0.06, -0.85, 0.7], [-0.02, -0.88, -0.6], 48, 0.02)], crash: { at: 23.5, k: 0.92 }, leg: 79 }, // o peixão, de dente de fora
  { id: "s16", a: 24.9, cam: [c([0.13, -0.5, 1.4], [0.13, -0.54, -0.6], 46, 0.02), c([0.12, -0.5, 1.25], [0.13, -0.54, -0.6], 46)], leg: 77 }, // abre a boca
  { id: "s17", a: 25.95, cam: [c([0.0, -0.5, 1.6], [0.06, -0.55, -0.6], 49), c([0.05, -0.5, 1.4], [0.1, -0.55, -0.6], 48)], leg: 78 }, // a turma volta correndo; ele vem atrás
  { id: "s18", a: 27.75, cam: [c([-3.4, 0.58, -0.45], [-3.25, 0.82, -2.5], 47, -0.02), c([-3.3, 0.58, -0.66], [-3.25, 0.82, -2.5], 46, 0.01)], leg: 85, seco: true }, // pintinho embaixo da asa
  { id: "s19", a: 29.45, cam: [c([0.1, -0.5, 1.35], [0.12, -0.55, -0.6], 48, 0.01), c([0.08, -0.5, 1.2], [0.1, -0.55, -0.6], 48, -0.01)], leg: 78 }, // cara a cara; ele desiste
  { id: "s20", a: 31.65, cam: [c([0.14, -0.5, 0.95], [0.12, -0.53, -0.6], 48, 0.02), c([0.14, -0.5, 1.35], [0.13, -0.53, -0.6], 49)], leg: 78 }, // todo mundo pra fora
  { id: "s21", a: 33.75, cam: [c([-0.34, 1.48, -0.42], [-0.3, 1.43, -2.5], 47, -0.02), c([-0.28, 1.5, -0.68], [-0.3, 1.46, -2.5], 46, 0.02)], leg: 82, seco: true }, // o Tonho de boca cheia de pão
  { id: "s22", a: 35.75, cam: [c([-0.1, 0.2, 2.75], [-0.1, -0.06, -0.6], 52), c([0.0, 0.1, 2.35], [0.0, -0.1, -0.6], 52)], leg: 76 }, // volta ao aquário: emenda no s01
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
