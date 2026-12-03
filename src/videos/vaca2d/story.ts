// "Por que a vaca rumina" — teste 2D no pasto. Tempos da voz em audio_vaca/words.json (28,33 s).
import * as THREE from "three";
import CAPS from "./captions.json";

export const FPS = 30, TOTAL_S = 28.33, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
export type ActorPose = { who: "ze" | "gus"; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "run"; dir?: 1 | -1; scale?: number };
export type CowState = { xray: boolean; parts: number; bolus?: number; bolusUp?: boolean; rumenK: number; microbes: number; drool: number };
export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; flash?: boolean; focus?: "cow" | "talker" };

export const COW = { x: 0, z: -0.6 };         // centro da Mimosa (de perfil, virada pra +x)
export const HEAD = V(1.05, 1.0, -0.6);        // focinho
const ZE = [-0.7, 1.6], GUS = [1.15, 1.8];
const zeA = (expr: string, talk?: string, f: -1 | 0 | 1 = 1): ActorPose => ({ who: "ze", x: ZE[0], z: ZE[1], facing: f, expr, talkExpr: talk });
const gusA = (expr: string, talk?: string, f: -1 | 0 | 1 = -1): ActorPose => ({ who: "gus", x: GUS[0], z: GUS[1], facing: f, expr, talkExpr: talk });

export const SEGS: Seg[] = [
  { a: 0, b: 4.07, blur: 9, focus: "cow", // gancho: close na Mimosa mastigando, abre e mostra o Zé encucado
    cam: (u) => glide(u, [1.75, 1.12, 1.05], [1.0, 0.98, -0.6], 32, [0.4, 1.45, 5.2], [0.15, 0.95, -0.2], 44, 0.02),
    actors: () => [zeA("nervous")] },
  { a: 4.07, b: 6.7, blur: 9, focus: "talker", // Zé chama o Doutor Gustavo
    cam: (u) => glide(u, [0.2, 1.45, 5.3], [0.2, 1.25, 1.5], 38, [0.0, 1.5, 4.7], [-0.2, 1.35, 1.6], 33, -0.02),
    actors: (t) => [zeA("nervous", "nervous_talk"), gusA(t < 5.0 ? "neutral" : "smile")] },
  { a: 6.7, b: 8.73, blur: 10, focus: "talker", // Gustavo, close
    cam: (u) => glide(u, [-0.1, 1.5, 4.3], [1.0, 1.45, 1.8], 32, [0.2, 1.55, 3.8], [1.12, 1.5, 1.8], 27, 0.03),
    actors: () => [zeA("nervous"), gusA("smile", "smile_talk")] },
  { a: 8.73, b: 11.53, blur: 6, focus: "cow", flash: true, // "Veja só": empurra para a barriga da vaca e liga o raio-X
    cam: (u) => glide(u, [0.5, 1.3, 4.4], [0.1, 0.85, -0.6], 40, [0.25, 0.95, 2.55], [0.15, 0.78, -0.6], 44),
    actors: () => [] },
  { a: 11.53, b: 15.03, blur: 4, focus: "cow", // o capim desce pro rúmen; o rúmen incha no "cem litros"
    cam: (u) => glide(u, [0.25, 0.95, 2.55], [0.2, 0.78, -0.6], 44, [-0.05, 0.85, 1.85], [-0.05, 0.75, -0.6], 46),
    actors: () => [] },
  { a: 15.03, b: 17.69, blur: 4, focus: "cow", // micróbios
    cam: (u) => glide(u, [-0.05, 0.85, 1.85], [-0.05, 0.75, -0.6], 46, [-0.15, 0.8, 1.25], [-0.15, 0.75, -0.6], 50, -0.02),
    actors: () => [] },
  { a: 17.69, b: 21.17, blur: 6, focus: "cow", flash: false, // o bolo volta pra boca; desliga o raio-X e mastiga de novo
    cam: (u) => glide(u, [0.1, 0.95, 2.4], [0.4, 0.82, -0.6], 44, [1.55, 1.1, 1.0], [1.0, 0.98, -0.6], 34),
    actors: () => [] },
  { a: 21.17, b: 23.33, blur: 10, focus: "talker", flash: true, // Zé, close enorme
    cam: (u) => glide(u, [-0.55, 1.5, 3.4], [-0.7, 1.5, 1.6], 34, [-0.62, 1.55, 2.9], [-0.7, 1.55, 1.6], 30, -0.03),
    actors: () => [zeA("nervous", "nervous_talk", 0), gusA("smile")] },
  { a: 23.33, b: 25.93, blur: 8, focus: "talker", // Gustavo e a baba da Mimosa
    cam: (u) => glide(u, [1.9, 1.35, 4.2], [1.15, 1.1, 0.6], 38, [1.75, 1.3, 3.7], [1.1, 1.1, 0.6], 34, 0.02),
    actors: () => [zeA("dazed"), gusA("grin", "happy_talk")] },
  { a: 25.93, b: TOTAL_S + 0.1, blur: 3, focus: "cow", // abre: os três no curral, rindo
    cam: (u) => glide(u, [0.5, 1.5, 5.0], [0.1, 0.9, -0.3], 42, [0.4, 3.1, 10.8], [0.0, 0.6, -0.6], 46),
    actors: () => [zeA("laugh"), gusA("laugh")] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
export const XRAY_ON = 9.0, XRAY_OFF = 19.65;
export const FLASH_T = [XRAY_ON, XRAY_OFF, 21.17];
export const cowAt = (t: number): CowState => {
  const xray = t >= XRAY_ON && t < XRAY_OFF;
  const parts = t < 9.55 ? 0 : t < 10.55 ? 1 : t < 10.75 ? 2 : t < 10.95 ? 3 : 4;
  let bolus: number | undefined, bolusUp = false;
  if (t >= 11.9 && t < 13.4) bolus = sm((t - 11.9) / 1.3);
  if (t >= 18.6 && t < 19.6) { bolus = sm((t - 18.6) / 0.9); bolusUp = true; }
  const rumenK = 1 + 0.16 * Math.sin(Math.PI * clamp01((t - 14.2) / 0.7)) + 0.03 * Math.sin(t * 3);
  const microbes = sm((t - 15.5) / 0.6) * (1 - sm((t - 18.3) / 0.5));
  const drool = sm((t - 24.5) / 1.2);
  return { xray, parts, bolus, bolusUp, rumenK, microbes, drool };
};
/** mastigação: ~1,3 mordida por segundo, parada enquanto o bolo desce */
export const chewAt = (t: number) => (t >= 11.5 && t < 13.5 ? 0 : 0.5 - 0.5 * Math.cos(t * 1.3 * Math.PI * 2));
export const mouthOpen = (who: "Z" | "G", t: number) => {
  const w = CAPTIONS.find((c) => c.who === who && t >= c.s - 0.03 && t < c.e + 0.02);
  return !!w && ((t - w.s) * 8.5) % 1 < 0.55;
};
