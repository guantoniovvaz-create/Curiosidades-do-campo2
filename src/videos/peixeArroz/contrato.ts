// "PEIXE NO ARROZ?!" (MOLDE CURTO, YouTube, 30/12/2026 20h45): tempos, lugares e planos. Coordenadas locais em metros, câmera olha para -z.
import type { V3 } from "../mundoBoi/contrato";
export type { Sprite, V3, Luz } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
import { mix as mi, ramp as ra } from "../mundoBoi/contrato";
export type SetId = "arrozal" | "china";
export const DUR = 37.6;
/** momentos (s), medidos na voz */
export const T = { morde: [10.72, 11.0, 11.25], pega: 13.68, baixa: 21.88, fuca: 25.95, aduba: 26.9, arroz: 34.38, peixe: 34.98 };
/** água em y 0; lama em FUN; valeta entre VX0 e VX1, com fundo em VALA; barranco em BZ, grama em CHAO; gente em GZ; peixe na rua RUA */
export const FUN = -1.0, VALA = -1.95, VX0 = 1.6, VX1 = 3.3, BZ = -3.2, CHAO = 0.3, GZ = -3.5, RUA = -0.6;
/** quanto o cenário SOBE para a água "baixar" (a água fica parada em y 0) */
export const sobe = (t: number, pl: string) => pl === "s13" ? 2.3 : pl === "s14" || pl === "s15" ? mi(0, 1.05, ra(t, T.baixa, 23.4)) : pl === "s11" ? mi(0, 0.42, ra(t, 17.1, 18.4)) : pl === "s21" || pl === "s22" ? 1.05 : 0;
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** `perto`: mostra a fileira da frente; `leg`: altura da legenda em % */
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number }; perto?: boolean; leg?: number };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "arrozal", perto: true, linear: true, cam: [c([0.0, 0.1, 2.35], [0.0, -0.1, -0.6], 52), c([0.08, 0.05, 2.1], [0.08, -0.1, -0.6], 51)], leg: 74 }, // aquário: o peixe no meio do arroz, o Zé e o Tonho lá atrás
  { id: "s02", a: 2.15, set: "arrozal", linear: true, cam: [c([0.2, -0.48, 1.0], [0.05, -0.5, -0.6], 46, 0.02), c([0.1, -0.46, 0.75], [0.1, -0.5, -0.6], 45, -0.01)], leg: 74 }, // perto: ele vem pela rua de água e olha para quem assiste
  { id: "s03", a: 4.05, set: "arrozal", perto: true, linear: true, cam: [c([0.1, -0.3, 1.6], [0.1, -0.2, -2], 50), c([0.3, 0.85, 1.0], [0.45, 0.85, -3], 50)], crash: { at: 4.7, k: 0.92 }, leg: 74 }, // sai da água para o arrozal; o Zé de braço aberto
  { id: "s04", a: 5.4, set: "arrozal", linear: true, cam: [c([-0.35, 1.45, -1.35], [-0.5, 1.42, -3.5], 46, -0.02), c([-0.4, 1.5, -1.65], [-0.5, 1.46, -3.5], 45, 0.02)], leg: 80 }, // o Tonho na risada
  { id: "s05", a: 7.0, set: "arrozal", linear: true, cam: [c([0.05, -0.5, 1.2], [0.1, -0.5, -0.6], 46), c([0.2, -0.46, 0.95], [0.2, -0.48, -0.6], 45)], leg: 74 }, // boca aberta na frente do pé de arroz
  { id: "s06", a: 8.15, set: "arrozal", linear: true, cam: [c([-0.45, 0.0, 1.95], [-0.4, -0.15, -0.6], 50), c([0.4, 0.0, 1.85], [0.45, -0.15, -0.6], 50)], leg: 74 }, // passa reto
  { id: "s07", a: 10.2, set: "arrozal", linear: true, cam: [c([0.2, -0.58, 1.05], [0.17, -0.7, -0.6], 46, 0.02), c([0.24, -0.56, 0.9], [0.2, -0.7, -0.6], 45)], crash: { at: 10.72, k: 0.94 }, leg: 74 }, // no mato, folha por folha
  { id: "s08", a: 11.7, set: "arrozal", linear: true, cam: [c([0.12, 0.28, 0.5], [0.05, 0.2, -0.6], 42, 0.02), c([0.08, 0.22, 0.42], [0.05, 0.16, -0.6], 42)], crash: { at: 13.68, k: 0.92 }, leg: 74 }, // os bichinhos chupando; o peixe pula
  { id: "s09", a: 14.05, set: "arrozal", linear: true, cam: [c([0.05, -0.42, 0.55], [0.02, -0.45, -0.6], 44, -0.02), c([0.0, -0.42, 0.4], [0.0, -0.45, -0.6], 44)], leg: 74 }, // mastiga, satisfeito
  { id: "s10", a: 14.8, set: "arrozal", linear: true, cam: [c([-0.6, 1.5, -1.45], [-0.5, 1.44, -3.5], 46, 0.02), c([-0.45, 1.5, -1.7], [-0.48, 1.46, -3.5], 45, -0.01)], leg: 80 }, // "E quando a água baixar?"
  { id: "s11", a: 17.1, set: "arrozal", linear: true, cam: [c([0.05, -0.35, 1.5], [0.05, -0.5, -0.6], 48), c([0.05, -0.45, 1.15], [0.05, -0.62, -0.6], 47)], leg: 74 }, // a água desce em cima do peixe
  { id: "s12", a: 18.45, set: "arrozal", linear: true, cam: [c([0.75, 1.5, -1.5], [0.75, 1.48, -3.5], 45, -0.02), c([0.75, 1.52, -1.75], [0.75, 1.5, -3.5], 44)], leg: 80 }, // o Zé: acabou nada
  { id: "s13", a: 19.62, set: "arrozal", linear: true, cam: [c([1.6, -0.35, 2.6], [2.0, -0.75, -0.8], 52), c([2.05, -0.35, 2.35], [2.3, -0.8, -0.8], 51)] }, // cavando a valeta
  { id: "s14", a: 21.8, set: "arrozal", linear: true, cam: [c([0.75, -0.1, 2.6], [0.75, -0.6, -0.6], 52), c([1.95, -0.35, 2.4], [1.95, -0.85, -0.6], 51)], leg: 77 }, // a água baixa e o peixe corre para a valeta
  { id: "s15", a: 23.55, set: "arrozal", linear: true, cam: [c([2.35, -1.4, 0.85], [2.4, -1.45, -0.6], 46, 0.02), c([2.35, -1.38, 0.65], [2.4, -1.43, -0.6], 45)], leg: 74 }, // são e salvo no fundo
  { id: "s16", a: 24.5, set: "arrozal", linear: true, cam: [c([-0.12, -0.62, 1.1], [-0.1, -0.8, -0.6], 46), c([-0.04, -0.62, 0.9], [-0.02, -0.82, -0.6], 45)], leg: 74 }, // afofa a lama
  { id: "s17", a: 26.72, set: "arrozal", linear: true, cam: [c([0.22, -0.6, 1.2], [0.12, -0.7, -0.6], 46, 0.02), c([0.14, -0.6, 1.05], [0.09, -0.72, -0.6], 45, 0.01)], leg: 74 }, // aduba o pé
  { id: "s18", a: 27.85, set: "arrozal", perto: true, linear: true, cam: [c([0.0, -0.3, 1.8], [0.0, -0.18, -0.8], 50), c([0.0, -0.32, 1.5], [0.0, -0.2, -0.8], 50)], leg: 79 }, // na sombra do arroz
  { id: "s19", a: 29.3, set: "china", linear: true, cam: [c([0.4, 2.6, 9.6], [0.4, 0.8, -12], 50), c([0.7, 2.3, 7.6], [0.4, 0.8, -12], 49)] }, // China
  { id: "s20", a: 30.75, set: "china", linear: true, cam: [c([1.2, 1.55, 4.2], [0.75, 0.45, 1.16], 47, 0.02), c([1.1, 1.5, 3.7], [0.8, 0.42, 1.16], 46)] }, // o peixe pula na água entre os pés; o criador olha
  { id: "s21", a: 31.9, set: "arrozal", linear: true, cam: [c([0.02, 1.0, 0.85], [0.04, 1.05, -3.5], 47), c([0.04, 1.1, 0.55], [0.05, 1.12, -3.5], 46)] }, // colheita: feixe e peneira
  { id: "s22", a: 34.25, set: "arrozal", linear: true, cam: [c([0.34, 1.6, -0.65], [0.31, 1.56, -3.5], 48, -0.02), c([0.34, 1.62, -0.8], [0.31, 1.58, -3.5], 48, 0.01)], crash: { at: 34.98, k: 0.92 }, leg: 76 }, // arroz numa mão, peixe na outra
  { id: "s23", a: 35.75, set: "arrozal", perto: true, linear: true, cam: [c([-0.1, 0.16, 2.75], [-0.1, -0.06, -0.6], 52), c([0.0, 0.1, 2.35], [0.0, -0.1, -0.6], 52)], leg: 74 }, // volta ao aquário, com o Tonho de peneira: emenda no s01
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
