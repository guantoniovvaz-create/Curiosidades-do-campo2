// T2 "TELEFONE NA VACA?!" (TikTok, 02/01/2027 20h45): tempos, relevo e planos. Metros, câmera olha para -z.
// Planta do CAMPO: rio atrás (z -11), baixada em y 0, curral de telha em CURRAL (x -4.4), cerca lateral em x GX com a porteira entre z -3,6 e -1,4,
// morro subindo de x 3 a x 14, varanda do Zé no alto em CASA (x 16, y 4,8). HORTA, BOLA e FLORIDA são lugares à parte.
import * as THREE from "three";
import type { V3 } from "../mundoBoi/contrato";
import { cl, ss } from "../mundoBoi/contrato";
export type { Sprite, V3 } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
export type SetId = "campo" | "horta" | "bola" | "florida";
export interface Mundo { root: THREE.Group; update(t: number, cam: THREE.Camera, plano: string): void }
export const DUR = 67.0;
/** número inventado, igual em toda vaca e em todo plano */
export const FONE = "9999-0000";
/** relâmpagos (s) */
export const RAIOS = [7.45, 19.85, 22.62, 25.55, 29.95, 33.0];
export const raio = (t: number) => { let k = 0; for (const a of RAIOS) { const d = t - a; if (d >= 0 && d < 0.5) k = Math.max(k, d < 0.07 ? 1 : d < 0.13 ? 0.35 : d < 0.19 ? 0.85 : 0.6 * (1 - (d - 0.19) / 0.31)); } return k; };

// ---------------- relevo
export const CURRAL: V3 = [-4.4, 0, -5.0], CW = 4.8, CD = 3.4, CH = 2.5, CF = CURRAL[2] + CD / 2, GX = 1.0, GZ = -3.6, GL = 2.2, CASA: V3 = [16, 4.8, -4];
const rioZ = (x: number) => -11.5 - 0.22 * Math.pow(Math.max(0, x + 1), 2);
export const alto = (x: number, z: number) => {
  const m = 4.8 * ss((x - 3) / 11), f = 0.05 * Math.max(0, -z - 20) + 0.25 * Math.sin(x * 0.12 + z * 0.09) * cl((-z - 16) / 10);
  const inc = 0.44 * Math.max(0, x + 1), d = Math.abs(z - rioZ(x)) / Math.sqrt(1 + inc * inc), b = 1 - ss((d - 1.5) / 1.3);
  const g = 0.13 * cl((x - 3.8) / 1.2) * (1 - cl((x - 9.6) / 2)) * (Math.sin(1.1 * z) + 0.6 * Math.sin(2.3 * z + 1)); // barranco irregular: a beira da água não fica reta
  return (m + f + g) * (1 - b) - 0.95 * b;
};
export const inclina = (x: number, z: number) => Math.atan((alto(x + 0.4, z) - alto(x - 0.4, z)) / 0.8);
/** 0 = tempo fechado (céu preto, sem chuva), 1 = temporal, 2 = manhã depois */
export const tempo = (t: number, pl: string): 0 | 1 | 2 => pl === "s38" || pl === "s39" ? 0 : t < 19.75 ? 0 : t < 34.7 ? 1 : 2;
const de = (t: number, l: [number, number][]) => { let v = l[0][1]; for (let i = 1; i < l.length; i++) v += (l[i][1] - l[i - 1][1]) * ss(cl((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]))); return v; };
/** nível da água em cada momento */
export const nivel = (t: number, pl: string) => pl === "s39" ? de(t, [[57.1, -0.15], [59.2, 0.12]]) : pl === "s16" ? -0.1 : pl === "s38" ? -0.1 : t < 19.75 ? de(t, [[7.3, -0.42], [8.65, -0.12]]) : t < 21.25 ? -0.12
  : t < 34.7 ? de(t, [[21.25, 0.0], [21.95, 0.09], [22.5, 0.13], [22.55, 0.17], [23.3, 0.46], [23.75, 0.5], [25.4, 0.84], [34, 0.9]]) + 0.02 * Math.sin(t * 1.7) * cl((t - 23.8) / 1) : t < 59 ? 1.38 : -0.3;
/** frente da enchente correndo no pasto (z da beira), só no plano s15 */
export const frenteZ = (t: number) => -6.6 + 9.6 * Math.pow(cl((t - 19.75) / 1.5), 1.1);

/** no s16 a água entra no curral pelo lado da câmera: z da beira e altura da lâmina */
export const rasa = (t: number) => ({ z: -4.55 - 2.6 * cl((t - 21.25) / 0.75), y: 0.045 + 0.1 * ss(cl((t - 21.7) / 0.8)) });

type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; linear?: boolean; crash?: { at: number; k: number } };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
const P = (id: string, a: number, set: SetId, c0: Cam, c1: Cam, crash?: Plano["crash"]): Plano => ({ id, a, set, cam: [c0, c1], linear: true, crash });
export const PLANOS: Plano[] = [
  P("s01", 0, "campo", c([-1.15, 1.7, 4.2], [-1.12, 0.85, -1.3], 50), c([-1.05, 1.68, 3.95], [-1.0, 0.87, -1.3], 49.5)), // Zé pinta o número na vaca, céu preto
  P("s02", 1.25, "campo", c([-0.95, 4.0, 5.3], [-0.7, 0.5, -3.0], 50), c([-0.55, 3.8, 4.9], [-0.65, 0.55, -3.0], 49)), // em cada vaca
  P("s03", 2.35, "campo", c([5.0, 2.3, 2.6], [1.45, 0.75, -2.5], 50), c([5.2, 2.3, 2.0], [2.95, 0.78, -3.0], 50)), // abre a porteira
  P("s04", 3.75, "campo", c([-2.6, 1.5, 1.0], [-2.5, 1.3, -1.6], 48), c([-2.55, 1.55, 0.6], [-2.5, 1.35, -1.6], 46), { at: 3.9, k: 0.9 }), // "Endoidou!"
  P("s05", 5.45, "campo", c([-1.0, 1.9, 5.0], [-0.9, 0.75, -1.8], 50), c([-0.8, 1.88, 4.9], [-0.85, 0.76, -1.8], 49.5)), // "Tá vendendo vaca por telefone?"
  P("s06", 7.3, "campo", c([-1.0, 1.7, -7.0], [-3.2, -0.6, -11.5], 52), c([-1.2, 1.4, -7.6], [-3.4, -0.5, -11.5], 52)), // o rio subindo
  P("s07", 8.65, "campo", c([-3.9, 2.1, 4.6], [-4.15, 0.95, -3.0], 50), c([-4.0, 1.9, 3.5], [-4.15, 0.98, -3.0], 50)), // Tonho e o curral
  P("s08", 10.4, "campo", c([-4.1, 1.7, 1.5], [-4.35, 0.95, -3.0], 50), c([-4.2, 1.65, 0.7], [-4.38, 0.98, -3.0], 50)), // empurra a porteira
  P("s09", 11.7, "campo", c([-2.6, 1.5, 2.6], [-4.2, 2.1, -4.4], 52), c([-3.2, 2.4, 2.4], [-4.3, 2.0, -4.4], 52)), // telhado, parede
  P("s10", 12.5, "campo", c([-4.45, 1.25, -1.75], [-4.42, 1.03, -3.2], 44), c([-4.4, 1.22, -1.9], [-4.4, 1.03, -3.2], 43)), // cadeado
  P("s11", 13.7, "campo", c([3.7, 1.6, 0.6], [3.3, 1.0, -3.3], 47), c([3.65, 1.55, 0.2], [3.3, 1.02, -3.3], 46)), // Zé na porteira aberta, com a corda
  P("s12", 15.05, "campo", c([3.5, 1.4, -0.3], [3.68, 0.98, -3.4], 46), c([3.6, 1.35, -0.6], [3.68, 0.98, -3.4], 45)), // amarra
  P("s13", 16.95, "campo", c([3.3, 2.6, 6.2], [3.2, 0.8, -2.6], 50), c([4.4, 3.0, 6.0], [4.1, 1.0, -2.6], 50)), // o gado sobe
  P("s14", 18.6, "campo", c([-2.55, 1.4, 0.5], [-2.5, 1.0, -1.6], 47), c([-2.5, 1.4, 0.2], [-2.5, 1.02, -1.6], 46), { at: 18.72, k: 0.88 }), // "Vai perder tudo!"
  P("s15", 19.75, "campo", c([-1.9, 2.7, 3.4], [-3.1, 0.5, -4.4], 50, 0.02), c([-2.1, 2.9, 3.8], [-3.2, 0.55, -4.2], 50)), // a água chega
  P("s16", 21.25, "campo", c([-4.7, 0.85, -3.45], [-4.62, 0.28, -6.2], 46), c([-4.5, 0.8, -3.5], [-4.5, 0.26, -6.2], 46)), // casco
  P("s17", 22.55, "campo", c([-4.1, 1.35, -0.7], [-4.35, 0.85, -4.0], 48), c([-4.3, 1.35, -0.9], [-4.4, 0.92, -4.0], 47)), // joelho
  P("s18", 23.75, "campo", c([-2.2, 3.0, 3.6], [-4.1, 1.3, -4.4], 50), c([-3.0, 3.2, 3.0], [-4.2, 1.35, -4.4], 50)), // o curral na enchente
  P("s19", 25.4, "campo", c([-4.3, 1.6, -0.8], [-4.4, 1.0, -4.0], 46), c([-4.4, 1.55, -1.0], [-4.4, 1.0, -4.0], 46), { at: 25.6, k: 0.88 }), // armadilha
  P("s20", 26.6, "campo", c([2.0, 1.95, 2.9], [2.4, 0.8, -2.2], 50), c([2.9, 1.95, 2.5], [3.2, 0.85, -2.2], 50)), // vaca sabe nadar
  P("s21", 27.95, "campo", c([-4.55, 1.62, -0.35], [-4.4, 1.08, -3.2], 46), c([-4.45, 1.58, -0.6], [-4.4, 1.06, -3.2], 45)), // não sabe abrir cadeado
  P("s22", 29.85, "campo", c([-1.7, 2.0, 1.2], [-2.4, 1.05, -2.4], 48, -0.02), c([-2.7, 1.9, 1.0], [-3.25, 1.05, -2.5], 47, 0.02)), // Tonho com água na cintura
  P("s23", 31.7, "campo", c([-4.45, 1.46, -1.7], [-4.4, 1.05, -3.1], 43), c([-4.4, 1.42, -1.85], [-4.4, 1.05, -3.1], 42)), // abre o cadeado
  P("s24", 32.95, "campo", c([-3.3, 2.7, 4.2], [-3.75, 0.8, -2.6], 50), c([-3.1, 2.9, 4.8], [-3.65, 0.8, -2.2], 50)), // escapou todo mundo
  P("s25", 34.7, "campo", c([3.6, 4.2, 8.6], [-1.8, 0.6, -6], 50), c([5.2, 5.0, 8.2], [-1.6, 0.5, -6], 50)), // o pasto virou lago
  P("s26", 36.75, "campo", c([16.1, 6.5, 1.0], [15.95, 6.0, -3.2], 47), c([16.0, 6.45, 0.4], [15.95, 6.02, -3.2], 46)), // Zé na varanda
  P("s27", 38.45, "campo", c([20.4, 7.7, 4.2], [14.3, 4.9, -3.4], 50), c([20.7, 7.9, 3.9], [13.9, 4.8, -3.5], 50)), // sem uma vaca: a varanda e o lago vazio
  P("s28", 39.4, "campo", c([16.4, 6.4, 1.5], [16.36, 5.9, -3.0], 48), c([16.4, 6.4, 1.0], [16.36, 5.9, -3.0], 47)), // "Eu avisei..."
  P("s29", 41.3, "campo", c([16.17, 6.35, -0.6], [16.17, 6.02, -3.2], 46), c([16.18, 6.34, -0.66], [16.17, 6.02, -3.2], 46)), // o telefone toca
  P("s30", 43.0, "horta", c([0.0, 1.8, 5.5], [0.0, 0.85, -0.8], 50), c([0.05, 1.75, 5.0], [0.03, 0.87, -0.8], 49.5)), // a dona da horta liga
  P("s31", 44.55, "horta", c([-0.7, 1.4, 3.4], [-0.5, 0.75, -1.0], 49), c([-0.45, 1.35, 3.0], [-0.45, 0.78, -1.0], 48)), // a vaca comendo a couve
  P("s32", 46.0, "campo", c([16.5, 6.5, 1.2], [16.45, 5.9, -3.0], 47), c([16.45, 6.45, 0.8], [16.45, 5.92, -3.0], 46)), // tocou de novo
  P("s33", 46.95, "bola", c([0.5, 2.1, 7.2], [0.3, 0.75, -1.8], 50), c([0.15, 2.05, 6.8], [0.25, 0.78, -1.8], 50)), // três no campo de futebol
  P("s34", 48.7, "florida", c([-1.1, 1.5, 4.6], [-0.5, 2.1, -3], 52), c([-0.5, 1.5, 4.2], [-0.3, 2.15, -3], 52)), // Flórida, terra de furacão
  P("s35", 50.4, "florida", c([5.9, 1.7, 5.0], [6.15, 1.05, -1.2], 49), c([6.05, 1.7, 4.5], [6.15, 1.07, -1.2], 48)), // ensinam aos criadores
  P("s36", 52.05, "florida", c([6.0, 1.5, 1.5], [6.1, 1.25, -1.1], 45), c([6.12, 1.5, 1.2], [6.1, 1.25, -1.1], 44)), // não prender no galpão
  P("s37", 53.6, "florida", c([7.2, 1.5, 1.8], [7.1, 1.25, -1.1], 45), c([7.08, 1.5, 1.5], [7.1, 1.25, -1.1], 44)), // pintar nome e telefone
  P("s38", 55.4, "campo", c([9.25, 5.0, 4.8], [9.65, 3.5, -2.6], 48), c([9.8, 5.1, 4.6], [10.15, 3.7, -2.6], 48)), // levar pro alto
  P("s39", 57.05, "campo", c([2.6, 4.6, 9.4], [6.4, 1.4, -4], 48), c([3.5, 5.0, 9.2], [7.25, 1.6, -4], 48)), // antes da água chegar
  P("s40", 59.2, "campo", c([-0.3, 2.9, 4.8], [-0.35, 0.7, -2.3], 50), c([-0.2, 2.8, 4.3], [-0.3, 0.72, -2.3], 49)), // as do Zé voltaram todas
  P("s41", 60.95, "campo", c([-3.9, 1.9, 4.4], [-3.85, 0.8, -2.0], 50), c([-3.95, 1.85, 3.95], [-3.75, 0.82, -2.0], 49)), // as do Tonho também
  P("s42", 62.2, "campo", c([-3.1, 1.9, 5.0], [-3.3, 0.8, -2.0], 50), c([-3.2, 1.87, 4.75], [-3.3, 0.81, -2.0], 50)), // de quem são?
  P("s43", 63.95, "campo", c([3.05, 1.5, 1.3], [3.02, 1.05, -1.9], 46), c([3.05, 1.5, 0.95], [3.05, 1.08, -1.9], 46)), // "E você,"
  P("s44", 64.75, "campo", c([2.45, 1.9, 4.1], [2.3, 0.8, -2.4], 50), c([2.45, 1.88, 3.65], [2.32, 0.82, -2.4], 50)), // "teria aberto a porteira?"
];
/** 0 = porteira do pasto fechada, 1 = aberta e encostada na estaca */
export const abreK = (t: number) => ss(cl((t - 2.5) / 1.05));
export const planoIdx = (t: number) => { let i = 0; while (i < PLANOS.length - 1 && t >= PLANOS[i + 1].a - 1e-6) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
