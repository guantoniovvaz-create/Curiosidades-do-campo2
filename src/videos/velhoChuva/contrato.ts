// T1 "O VELHO E A CHUVA" (TikTok, 29/12/2026 20h45): tempos, relevo e planos. Metros, câmera olha para -z.
import * as THREE from "three";
import type { V3 } from "../mundoBoi/contrato";
import { cl, ss } from "../mundoBoi/contrato";
export type { Sprite, V3 } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
export type SetId = "campo" | "chao" | "lab";
export interface Mundo { root: THREE.Group; update(t: number, cam: THREE.Camera, plano: string): void }
export const DUR = 67.4, NOITE = 49.4;
/** relâmpagos (s) */
export const RAIOS = [50.15, 51.42, 53.2, 56.15, 58.4, 61.9, 65.3];
export const raio = (t: number) => { let k = 0; for (const a of RAIOS) { const d = t - a; if (d >= 0 && d < 0.5) k = Math.max(k, d < 0.07 ? 1 : d < 0.13 ? 0.35 : d < 0.19 ? 0.85 : 0.6 * (1 - (d - 0.19) / 0.31)); } return k; };

// ---------------- relevo: baixada em y 0, rio atrás à esquerda, morro à direita
export const HOUSE: V3 = [-4.6, 0, -5.0], CHEIA = 2.0;
const rioZ = (x: number) => -11.5 - 0.22 * Math.pow(Math.max(0, x + 1), 2);
export const alto = (x: number, z: number) => {
  const m = 4.8 * ss((x - 3) / 11), f = 0.05 * Math.max(0, -z - 20) + 0.25 * Math.sin(x * 0.12 + z * 0.09) * cl((-z - 16) / 10);
  const inc = 0.44 * Math.max(0, x + 1), d = Math.abs(z - rioZ(x)) / Math.sqrt(1 + inc * inc), b = 1 - ss((d - 1.5) / 1.3);
  return (m + f) * (1 - b) - 0.95 * b;
};
export const inclina = (x: number, z: number) => Math.atan((alto(x + 0.4, z) - alto(x - 0.4, z)) / 0.8);
/** nível da água: rio de dia, enchente de madrugada */
export const nivel = (t: number) => t < NOITE ? -0.3 : t < 52.1 ? -0.25 + 0.3 * ss((t - NOITE) / 2.7) : 0.05 + (CHEIA - 0.05) * ss((t - 52.1) / 1.75) + 0.03 * Math.sin(t * 1.7) * cl((t - 53) / 1);

type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number } };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
const P = (id: string, a: number, set: SetId, c0: Cam, c1: Cam, crash?: Plano["crash"]): Plano => ({ id, a, set, cam: [c0, c1], linear: true, crash });
export const PLANOS: Plano[] = [
  P("s01", 0, "campo", c([5.9, 3.0, 4.4], [6.95, 1.95, -2.5], 47), c([6.3, 3.15, 4.0], [7.45, 2.2, -2.5], 46)), // celular com sol; atrás, Zé e boiada morro acima
  P("s02", 2.3, "campo", c([6.0, 2.6, 2.2], [6.7, 2.25, -2.5], 46), c([7.2, 3.0, 2.0], [7.6, 2.75, -2.5], 45)), // Zé tocando
  P("s03", 3.6, "campo", c([-0.8, 4.6, 9.5], [-0.8, 1.3, -5], 50), c([0.6, 5.2, 9.0], [0.4, 1.4, -5], 50)), // a baixada inteira: casa, rio, gado saindo
  P("s04", 4.9, "campo", c([-0.9, 1.75, 1.9], [-1.1, 1.62, -1.05], 46), c([-1.15, 1.75, 1.45], [-1.1, 1.66, -1.05], 45)), // Tonho rindo na cerca
  P("s05", 6.0, "campo", c([-1.9, 1.5, 3.6], [-1.15, 1.35, -1.05], 48, 0.02), c([-0.6, 1.55, 3.3], [-1.05, 1.35, -1.05], 47, -0.03), { at: 6.75, k: 0.86 }), // quase cai
  P("s06", 7.55, "campo", c([-1.3, 1.6, 1.4], [-1.05, 1.85, -1.05], 47, -0.02), c([-1.0, 1.6, 1.15], [-1.05, 1.9, -1.05], 47)), // "Olha esse céu!"
  P("s07", 8.55, "campo", c([-0.7, 1.0, 1.8], [-1.0, 2.7, -1.05], 52, 0.03), c([-1.2, 1.0, 2.0], [-1.0, 3.2, -1.05], 54, -0.02)), // céu limpo
  P("s08", 9.75, "campo", c([-0.6, 1.35, 4.1], [-0.36, 1.15, -0.7], 48), c([-0.4, 1.3, 3.6], [-0.34, 1.12, -0.7], 47), { at: 10.88, k: 0.84 }), // "foi o joelho?"
  P("s09", 11.75, "campo", c([0.75, 1.35, 2.9], [0.5, 1.0, -0.3], 46), c([0.6, 1.15, 2.35], [0.52, 0.85, -0.3], 46)), // aponta pro chão
  P("s10", 13.3, "chao", c([0.4, 0.66, 4.0], [-0.1, 0.8, 0], 46), c([0.0, 0.6, 3.5], [0.0, 0.7, 0], 46)), // uma formiga, depois outra
  P("s11", 15.35, "chao", c([-0.9, 1.5, 4.7], [0.2, 0.5, -0.6], 48), c([0.9, 1.8, 4.9], [0.3, 0.45, -1.0], 49)), // a fila inteira
  P("s12", 17.6, "campo", c([-1.5, 1.6, 2.0], [-1.05, 1.5, -1.05], 46), c([-1.15, 1.6, 1.6], [-1.08, 1.55, -1.05], 45, 0.02)), // "Formiga anda todo dia!"
  P("s13", 19.1, "campo", c([-0.2, 1.5, 4.0], [-0.36, 1.15, -0.7], 48), c([-0.45, 1.5, 3.6], [-0.36, 1.15, -0.7], 47)), // os dois
  P("s14", 20.45, "chao", c([-0.3, 0.5, 2.5], [0.2, 0.42, 0], 46, 0.02), c([0.5, 0.55, 2.4], [0.3, 0.42, 0], 46, -0.02)), // cada uma com folha
  P("s15", 22.2, "chao", c([1.2, 1.9, 4.6], [0.2, 0.45, -0.8], 46), c([-0.5, 2.1, 4.4], [0.0, 0.45, -0.9], 46)), // sem parar
  P("s16", 23.65, "chao", c([1.7, 0.8, 3.3], [2.7, 0.75, -1.4], 47), c([2.3, 0.75, 2.2], [2.75, 0.78, -1.4], 46)), // mercado antes de fechar
  P("s17", 26.0, "campo", c([1.0, 1.5, 4.5], [1.2, 1.15, -1], 49), c([1.3, 1.45, 4.0], [1.35, 1.1, -1], 49)), // abre a porteira
  P("s18", 28.05, "campo", c([8.2, 3.2, 5.6], [7.7, 2.2, -2.5], 47), c([9.4, 3.8, 5.3], [8.8, 2.8, -2.5], 47)), // boi por boi
  P("s19", 29.95, "campo", c([-3.1, 1.55, -0.55], [-3.35, 1.3, -3.0], 54, 0.02), c([-3.25, 1.5, -0.75], [-3.35, 1.38, -3.0], 53)), // "durmo aqui embaixo, no seco!"
  P("s20", 31.75, "campo", c([-12.6, 3.3, -2.3], [0, 1.9, -4.3], 45), c([-12.0, 3.7, -2.2], [0, 2.1, -4.2], 44)), // a casa na baixada, o morro longe
  P("s21", 33.6, "campo", c([10.7, 5.6, -0.2], [10.9, 5.1, -2.9], 44, 0.02), c([10.9, 5.55, -0.6], [10.9, 5.15, -2.9], 43)), // o Zé olha o ar
  P("s22", 35.55, "campo", c([0.25, 1.45, 4.1], [0.46, 1.15, 0.2], 47), c([0.45, 1.4, 3.7], [0.5, 1.15, 0.2], 47)), // balança do ar
  P("s23", 37.2, "campo", c([0.25, 1.3, 2.5], [0.05, 1.2, 0.2], 46, 0.02), c([0.1, 1.5, 2.1], [-0.05, 1.38, 0.2], 46)), // o ar sobe
  P("s24", 38.7, "campo", c([-0.2, 1.4, 1.2], [-0.45, 1.33, -0.85], 38), c([-0.4, 1.36, 0.6], [-0.45, 1.33, -0.85], 38)), // barômetro
  P("s25", 39.92, "campo", c([-3.5, 1.5, -0.65], [-3.38, 1.32, -3.0], 52), c([-3.3, 1.5, -0.85], [-3.35, 1.36, -3.0], 52)), // a gente nem sente
  P("s26", 41.1, "chao", c([1.0, 0.75, 2.9], [0.12, 0.45, 0], 42, 0.03), c([0.7, 0.6, 2.35], [0.12, 0.5, 0], 42)), // a saúva sente
  P("s27", 42.4, "lab", c([-0.4, 1.75, 3.7], [0, 1.25, -0.2], 55), c([0.1, 1.7, 3.3], [0.02, 1.22, -0.2], 55)), // cientista e câmaras
  P("s28", 44.25, "lab", c([1.05, 1.95, 1.35], [0.52, 1.72, 0], 42), c([0.6, 1.75, 1.15], [0.52, 1.6, 0], 42)), // ponteiro caindo, tudo seco
  P("s29", 46.5, "lab", c([0.95, 1.25, 0.95], [0.5, 1.12, 0], 42, -0.02), c([0.6, 1.25, 0.8], [0.5, 1.12, 0], 42)), // cortando
  P("s30", 47.65, "lab", c([0.15, 1.5, 3.65], [0, 1.1, 0], 57), c([-0.05, 1.5, 3.4], [0, 1.08, 0], 57)), // o dobro
  P("s31", NOITE, "campo", c([-3.2, 2.0, 3.4], [-4.3, 1.75, -5], 50), c([-3.5, 1.9, 2.6], [-4.4, 1.8, -5], 50)), // madrugada
  P("s32", 51.15, "campo", c([-0.5, 1.3, 2.4], [-1.2, 1.1, -3], 50, 0.03), c([-1.4, 1.2, 1.6], [-1.6, 1.0, -4], 50, -0.02)), // desaba
  P("s33", 52.15, "campo", c([-1.6, 3.3, 5.6], [-3.6, 1.6, -5], 50), c([-2.4, 4.3, 5.0], [-3.8, 1.9, -5], 50)), // o rio engole
  P("s34", 54.0, "campo", c([0.8, 3.7, 6.4], [-1.4, 2.1, -4], 52), c([-0.8, 3.9, 6.2], [-1.9, 2.2, -4], 52)), // ninguém no pasto
  P("s35", 55.05, "campo", c([10.4, 5.7, 5.0], [11.1, 4.7, -3], 48), c([10.9, 5.7, 4.5], [11.3, 4.75, -3], 48)), // todos no alto
  P("s36", 56.05, "campo", c([-6.2, 4.7, 1.6], [-4.7, 3.5, -5], 46), c([-5.4, 4.5, 0.7], [-4.65, 3.6, -5], 45)), // Tonho no telhado
  P("s37", 57.75, "campo", c([-3.7, 3.7, 1.0], [-4.55, 3.8, -5], 45, 0.02), c([-4.3, 3.9, 0.2], [-4.6, 3.9, -5], 44)), // de pijama
  P("s38", 58.95, "campo", c([-4.4, 4.35, -1.5], [-4.6, 4.2, -5], 42), c([-4.65, 4.35, -1.95], [-4.6, 4.25, -5], 42)), // abraçado no celular
  P("s39", 60.55, "campo", c([-4.9, 4.4, -1.7], [-4.6, 4.2, -5], 43, -0.02), c([-4.7, 4.3, -2.1], [-4.6, 4.15, -5], 43)), // olha a tela
  P("s40", 61.7, "campo", c([-4.62, 4.4, -2.45], [-4.62, 4.12, -5], 44), c([-4.65, 4.34, -2.6], [-4.64, 4.12, -5], 44)), // possibilidade de chuva
  P("s41", 63.6, "campo", c([11.3, 5.75, 0.6], [11.0, 5.2, -3], 44), c([11.05, 5.7, 0.1], [11.0, 5.3, -3], 43)), // o Zé pergunta
  P("s42", 65.45, "campo", c([-12.6, 5.0, -2.9], [0, 4.0, -4.3], 35), c([-11.9, 4.95, -3.0], [0, 4.1, -4.3], 34)), // os dois: telhado e morro
];
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
