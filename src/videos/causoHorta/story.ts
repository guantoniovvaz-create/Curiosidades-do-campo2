// "A horta que sumia de noite" (Causos do Zé — conto de suspense, piloto 11/12/2026). Linha do tempo nos tempos da voz
// (audio_causo_horta/captions.json, 103,9 s). Planos de 1 a 3 s; cena fria na vigília; flashback do dia cinzento;
// meia-noite com a coruja, o barulho e o lampião; o rio de folhas até o formigueiro; o Gustavo revela as saúvas e a
// câmera desce ao corte do subsolo; dica; janela fechando e a fazenda acordada debaixo do quintal.
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, mixLight, LightState, HOUSE, MOUND, ORANGE, ROSE, TRAIL, HOLES, moundY } from "./world";

export const FPS = 30, TOTAL_S = 104.6, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["horta", "pegada", "folhas", "trilha", "barulho", "chão...", "saúvas", "fungo", "noite", "formigueiro", "lampião", "buracos"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
/** crash zoom: o fov cai de repente no instante tz (0,12 s) */
const crash = (c: Cam, t: number, tz: number, f1: number) => { const k = sm((t - tz) / 0.14); c.fov = lerp(c.fov, f1, k); return c; };
/** tempo da palavra n do roteiro (primeira ocorrência a partir de t0) */
export const wordT = (w: string, t0 = 0) => (CAPTIONS.find((c) => c.s >= t0 && c.w.toLowerCase().startsWith(w.toLowerCase()))?.s ?? t0);

// ---------------- elenco
export type Who = "ze" | "gus" | "tonho";
export type Emote = "sweat" | "steam" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit"; scale?: number;
  emote?: Emote; wave?: number; headTilt?: number; take?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: 0, facing, expr, ...more });
/** marcas */
export const VZ = [2.7, 2.1];         // banquinho da vigília
const ZA = [-3.6, 2.7], ZB = [-2.7, -0.2], ZT = [-1.4, -3.6], TON = [-0.9, -5.75], ZM = [7.0, 0.9], GM = [6.25, 1.65], ZD = [1.4, 2.9], GD = [2.55, 2.55];
const SIT_Y = 0.14;
const H0 = HOLES[0], HOLE0 = V(MOUND.x + H0[0], moundY(H0[0], H0[1]), MOUND.z + H0[1]);

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; sec?: number };
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const trailCam = (u: number, side: number, h: number, ahead: number): Cam => {
  const p = TRAIL.getPointAt(u), tg = TRAIL.getTangentAt(u), n = V(-tg.z, 0, tg.x).normalize();
  const q = TRAIL.getPointAt(Math.min(1, u + ahead));
  return { pos: p.clone().addScaledVector(n, side).setY(p.y + h), look: q.clone().setY(q.y + 0.03), fov: 46 };
};
const zeSit = (expr: string, more: Partial<ActorPose> = {}) => on("ze", VZ[0], VZ[1], -1, expr, { mode: "sit", y: SIT_Y, ...more });
const zeStand = (expr: string, more: Partial<ActorPose> = {}) => on("ze", VZ[0], VZ[1], -1, expr, more);

export const SEGS: Seg[] = [
  // ---- CENA FRIA: a vigília, o lampião apaga, a horta sendo cortada no escuro
  { a: 0, b: 2.45, blur: 10, focus: face(VZ[0], VZ[1], 1.2),
    cam: (u) => glide(u, [2.3, 1.0, 3.95], [2.7, 1.18, 2.1], 30, [2.45, 1.08, 3.45], [2.7, 1.2, 2.1], 26, 0.02),
    actors: (t) => [zeSit(t < 1.7 ? "nervous" : "shock_shut", { headTilt: -4, emote: t > 1.2 ? "sweat" : undefined })] },
  { a: 2.45, b: 5.65, blur: 6, focus: () => V(1.95, 0.3, 0.35),
    cam: (u, t) => crash(glide(u, [2.45, 0.62, 1.75], [1.92, 0.26, 0.45], 40, [2.3, 0.5, 1.4], [1.92, 0.25, 0.48], 34), t, wordT("cortada") - 0.05, 20),
    actors: () => [] },
  // ---- FLASHBACK: segunda-feira, dia cinzento
  { a: 5.65, b: 7.55, blur: 3, focus: lookPt,
    cam: (u) => glide(u, [5.0, 8.0, 15], [-1.2, 0.3, -1.2], 44, [2.4, 3.4, 8.6], [-0.8, 0.3, -0.2], 42),
    actors: () => [] },
  { a: 7.55, b: 9.9, blur: 6, focus: () => V(-1.0, 0.35, 1.05),
    cam: (u) => glide(u, [-0.6, 0.55, 2.35], [-1.0, 0.3, 1.0], 36, [-0.82, 0.42, 1.75], [-1.0, 0.3, 1.0], 30, -0.02),
    actors: () => [] },
  { a: 9.9, b: 11.65, blur: 4, focus: lookPt,
    cam: (u) => glide(u, [-2.3, 0.28, 3.05], [-1.3, 0.0, 2.2], 40, [1.4, 0.28, 3.05], [2.3, 0.0, 2.2], 40),
    actors: () => [] },
  { a: 11.65, b: 14.1, blur: 7, focus: () => V(-5.4, 0.25, 1.6),
    cam: (u) => glide(u, [-4.2, 0.7, 4.3], [-5.4, 0.25, 1.6], 34, [-4.5, 0.6, 3.6], [-5.4, 0.25, 1.6], 30),
    actors: () => [] },
  { a: 14.1, b: 16.75, blur: 10, focus: face(ZA[0], ZA[1]),
    cam: (u) => glide(u, [-3.05, 1.45, 4.45], [-3.6, 1.45, 2.7], 30, [-3.2, 1.5, 4.05], [-3.6, 1.5, 2.7], 26, 0.02),
    actors: () => [on("ze", ZA[0], ZA[1], 1, "angry", { talkExpr: "angry_talk", emote: "anger", take: 14.15 })] },
  { a: 16.75, b: 19.0, blur: 8, focus: face(TON[0], TON[1], 1.4),
    cam: (u) => glide(u, [-2.15, 1.6, -2.35], [-0.9, 1.35, -5.75], 34, [-1.85, 1.58, -2.75], [-0.9, 1.4, -5.75], 30),
    actors: (t) => [on("ze", ZT[0], ZT[1], 1, "stern"), on("tonho", TON[0], TON[1], -1, "nervous", { wave: t > 17.95 && t < 18.85 ? Math.sin((t - 17.95) * 14) : undefined })] },
  { a: 19.0, b: 21.4, blur: 10, focus: face(TON[0], TON[1], 1.45),
    cam: (u) => glide(u, [-0.55, 1.5, -3.95], [-0.9, 1.5, -5.75], 28, [-0.7, 1.48, -4.35], [-0.9, 1.48, -5.75], 24, -0.05),
    actors: () => [on("tonho", TON[0], TON[1], -1, "shock_shut", { emote: "sweat", take: wordT("coisa", 19) })] },
  { a: 21.4, b: 24.75, blur: 4, focus: () => ORANGE.clone().setY(1.5),
    cam: (u) => glide(u, [-3.0, 0.35, 0.4], [-4.4, 1.7, -2.6], 46, [-3.6, 0.45, 0.6], [-4.4, 1.5, -2.6], 42, 0.04),
    actors: () => [] },
  { a: 24.75, b: 26.8, blur: 6, focus: () => ROSE.clone().setY(0.45),
    cam: (u, t) => crash(glide(u, [-2.0, 1.0, 3.6], [-3.1, 0.5, 1.5], 42, [-2.3, 0.85, 3.1], [-3.1, 0.5, 1.5], 38), t, wordT("roseira", 24), 30),
    actors: () => [] },
  { a: 26.8, b: 29.45, blur: 4, focus: () => V(-1.4, 0.16, 0),
    cam: (u) => glide(u, [-1.0, 2.9, 1.6], [-1.6, 0.1, -0.2], 42, [-1.25, 2.4, 1.2], [-1.5, 0.1, -0.2], 38),
    actors: () => [on("ze", ZB[0], ZB[1], 1, "nervous")] },
  { a: 29.45, b: 32.55, blur: 10, focus: face(ZB[0], ZB[1]),
    cam: (u) => glide(u, [-2.2, 1.5, 1.7], [-2.7, 1.45, -0.2], 30, [-2.35, 1.45, 1.25], [-2.7, 1.42, -0.2], 25, 0.06),
    actors: (t) => [on("ze", ZB[0], ZB[1], t < 31 ? 1 : -1, "nervous", { emote: "sweat", headTilt: t < 31 ? 0 : 6 })] },
  { a: 32.55, b: 34.95, blur: 3, focus: lookPt,
    cam: (u) => glide(u, [5.6, 9.5, 4.2], [5.7, 0, 0.2], 44, [5.2, 5.0, 3.6], [6.2, 0, 0.0], 44),
    actors: () => [] },
  { a: 34.95, b: 38.0, blur: 3, focus: lookPt,
    cam: (u) => trailCam(0.36 + 0.2 * u, 0.2, 0.13, 0.08), actors: () => [] },
  { a: 38.0, b: 40.95, blur: 10, focus: face(VZ[0], VZ[1]),
    cam: (u) => glide(u, [2.3, 1.45, 3.95], [2.7, 1.45, 2.1], 28, [2.45, 1.47, 3.4], [2.7, 1.47, 2.1], 23),
    actors: () => [zeStand("angry", { talkExpr: "angry_talk" })] },
  // ---- MEIA-NOITE
  { a: 40.95, b: 43.0, blur: 8, focus: () => V(3.4, 1.45, 0.27),
    cam: (u) => glide(u, [2.85, 1.42, 1.55], [3.4, 1.48, 0.27], 32, [3.0, 1.45, 1.2], [3.4, 1.48, 0.27], 26),
    actors: () => [] },
  { a: 43.0, b: 45.35, blur: 7, focus: () => V(-5.4, 0.25, 1.6),
    cam: (u) => glide(u, [-4.3, 0.65, 4.1], [-5.4, 0.25, 1.6], 32, [-4.6, 0.55, 3.5], [-5.4, 0.25, 1.6], 28),
    actors: () => [] },
  { a: 45.35, b: 47.55, blur: 10, focus: face(VZ[0], VZ[1], 1.2),
    cam: (u) => glide(u, [2.3, 1.12, 3.8], [2.7, 1.18, 2.1], 30, [2.52, 1.18, 3.1], [2.7, 1.2, 2.1], 24),
    actors: (t) => [zeSit("nervous", { emote: "sweat", headTilt: t > 46.2 ? -8 : 0 })] },
  { a: 47.55, b: 50.75, blur: 5, focus: () => V(1.93, 0.27, 0.5),
    cam: (u, t) => { const c = glide(u, [2.25, 0.44, 1.3], [1.93, 0.25, 0.5], 34, [2.1, 0.38, 1.0], [1.93, 0.25, 0.5], 30);
      for (const w of [48.88, 49.64, 49.99]) c.fov -= 3 * Math.exp(-Math.max(0, t - w) * 9) * (t > w ? 1 : 0); return c; },
    actors: () => [] },
  { a: 50.75, b: 52.8, blur: 10, focus: face(VZ[0], VZ[1], 1.2),
    cam: (u) => glide(u, [2.42, 1.05, 3.35], [2.7, 1.15, 2.1], 30, [2.5, 1.1, 3.1], [2.7, 1.18, 2.1], 27),
    actors: () => [zeSit("nervous", { headTilt: 0 })] },
  { a: 52.8, b: 54.75, blur: 5, focus: (t) => t < 53.6 ? V(2.7, 1.3, 2.1) : V(3.05, 0.03, 1.2),
    cam: (u) => glide(u, [2.4, 1.6, 4.4], [2.7, 1.25, 2.1], 40, [3.75, 0.95, 2.0], [3.15, 0.0, 1.05], 34),
    actors: (t) => [zeStand(t < 54.2 ? "nervous" : "shock_shut", { take: wordT("andando", 53), emote: t > 54.2 ? "shock" : undefined })] },
  { a: 54.75, b: 56.05, blur: 10, focus: face(VZ[0], VZ[1]),
    cam: (u, t) => crash(glide(u, [2.48, 1.48, 3.6], [2.7, 1.45, 2.1], 32, [2.55, 1.47, 3.3], [2.7, 1.47, 2.1], 30), t, 54.8, 22),
    actors: () => [zeStand("shock_shut", { talkExpr: "shock", emote: "shock", take: 54.78 })] },
  { a: 56.05, b: 57.85, blur: 4, focus: () => V(3.1, 0.03, 1.15),
    cam: (u) => glide(u, [3.15, 0.2, 1.75], [3.0, 0.02, 1.1], 38, [3.3, 0.16, 1.6], [3.6, 0.02, 0.9], 36),
    actors: () => [] },
  { a: 57.85, b: 60.9, blur: 3, focus: lookPt,
    cam: (u) => glide(u, [3.5, 0.3, 1.9], [4.4, 0.05, 0.6], 44, [4.7, 2.5, 3.0], [6.6, 0.1, 0.1], 44),
    actors: () => [] },
  { a: 60.9, b: 63.8, blur: 4, focus: () => MOUND.clone().setY(0.25),
    cam: (u, t) => crash(glide(u, [6.0, 0.9, 2.4], [8.4, 0.2, -0.5], 42, [6.9, 0.6, 1.5], [8.4, 0.2, -0.5], 36), t, wordT("buracos", 62), 26),
    actors: () => [] },
  { a: 63.8, b: 66.0, blur: 9, focus: face(ZM[0], ZM[1], 0.32),
    cam: (u) => glide(u, [6.35, 0.22, 2.05], [7.0, 0.3, 0.9], 32, [6.55, 0.2, 1.75], [7.0, 0.28, 0.9], 28),
    actors: () => [on("ze", ZM[0], ZM[1], 1, "nervous", { mode: "sit", y: -0.45, headTilt: 26 })] },
  { a: 66.0, b: 68.6, blur: 3, sec: 0.42, focus: lookPt,
    cam: (u) => glide(u, [7.0, 0.35, 4.7], [7.3, 0.1, 3.2], 40, [7.2, -1.5, 5.6], [7.5, -1.7, 3.2], 44),
    actors: () => [on("ze", ZM[0], ZM[1], 1, "nervous", { mode: "sit", y: -0.45, headTilt: 26 })] },
  // ---- O GUSTAVO E A REVELAÇÃO
  { a: 68.6, b: 71.3, blur: 10, focus: face(GM[0], GM[1]),
    cam: (u) => glide(u, [5.75, 1.5, 3.25], [6.25, 1.48, 1.65], 29, [5.9, 1.5, 2.95], [6.25, 1.48, 1.65], 26, -0.02),
    actors: () => [on("gus", GM[0], GM[1], 1, "neutral", { talkExpr: "neutral_talk" })] },
  { a: 71.3, b: 73.95, blur: 3, focus: () => HOLE0.clone(),
    cam: (u) => glide(u, [HOLE0.x - 0.3, HOLE0.y + 0.28, HOLE0.z + 0.6], [HOLE0.x, HOLE0.y, HOLE0.z], 36, [HOLE0.x - 0.18, HOLE0.y + 0.18, HOLE0.z + 0.38], [HOLE0.x + 0.02, HOLE0.y - 0.02, HOLE0.z], 32),
    actors: () => [] },
  { a: 73.95, b: 77.85, blur: 2, sec: 0.92, focus: lookPt,
    cam: (u) => glide(u, [8.1, 1.3, 5.6], [8.4, 0.2, 2.0], 44, [8.3, -3.9, 12.4], [8.3, -3.5, 3.2], 50),
    actors: () => [] },
  { a: 77.85, b: 79.7, blur: 10, focus: face(ZM[0], ZM[1]),
    cam: (u) => glide(u, [6.65, 1.45, 2.6], [7.0, 1.45, 0.9], 29, [6.75, 1.45, 2.3], [7.0, 1.45, 0.9], 26),
    actors: () => [on("ze", ZM[0], ZM[1], -1, "nervous", { talkExpr: "nervous_talk", headTilt: 8 })] },
  { a: 79.7, b: 82.5, blur: 2, sec: 0.95, focus: () => V(7.1, -1.4, 3.2),
    cam: (u) => glide(u, [7.1, -1.25, 4.9], [7.1, -1.4, 3.2], 38, [7.08, -1.32, 4.4], [7.1, -1.42, 3.2], 36),
    actors: () => [] },
  { a: 82.5, b: 84.05, blur: 2, sec: 0.95, focus: () => V(7.15, -1.45, 3.2),
    cam: (u) => glide(u, [7.2, -1.4, 4.05], [7.15, -1.48, 3.2], 34, [7.18, -1.44, 3.85], [7.15, -1.5, 3.2], 32),
    actors: () => [] },
  { a: 84.05, b: 86.6, blur: 2, sec: 0.8, focus: lookPt,
    cam: (u) => glide(u, [1.3, -0.3, 7.2], [1.2, -0.45, 3.2], 50, [1.2, -0.4, 8.4], [1.2, -0.6, 3.2], 52),
    actors: () => [] },
  { a: 86.6, b: 89.45, blur: 3, focus: lookPt,
    cam: (u) => trailCam(0.6 + 0.16 * u, -0.22, 0.14, 0.1), actors: () => [] },
  // ---- DICA
  { a: 89.45, b: 91.8, blur: 6, focus: face(ZD[0], ZD[1], 1.3),
    cam: (u) => glide(u, [1.2, 1.9, 6.6], [1.6, 0.8, 1.6], 40, [1.6, 1.7, 5.6], [1.8, 0.8, 1.6], 38),
    actors: () => [on("ze", ZD[0], ZD[1], 1, "stern"), on("gus", GD[0], GD[1], 1, "neutral")] },
  { a: 91.8, b: 94.0, blur: 4, focus: (t) => TRAIL.getPointAt(0.25 + 0.3 * clamp01((t - 91.8) / 2.2)),
    cam: (u) => glide(u, [2.1, 1.7, 4.1], [3.6, 0.2, 1.0], 40, [2.6, 1.8, 3.9], [5.2, 0.1, 0.4], 40),
    actors: () => [on("gus", GD[0], GD[1], 1, "neutral")] },
  { a: 94.0, b: 95.75, blur: 4, focus: () => MOUND.clone().setY(0.25),
    cam: (u) => glide(u, [5.8, 1.7, 2.9], [8.4, 0.2, -0.5], 38, [6.6, 1.3, 2.2], [8.4, 0.2, -0.5], 34),
    actors: () => [] },
  // ---- FECHO
  { a: 95.75, b: 98.95, blur: 5, focus: () => V(HOUSE.x, 1.6, HOUSE.z + 1.6),
    cam: (u) => glide(u, [HOUSE.x + 0.8, 1.6, HOUSE.z + 11.5], [HOUSE.x, 1.6, HOUSE.z + 1.6], 50, [HOUSE.x + 0.5, 1.6, HOUSE.z + 10.0], [HOUSE.x, 1.6, HOUSE.z + 1.6], 48),
    actors: () => [] },
  { a: 98.95, b: TOTAL_S + 0.2, blur: 2, sec: 0.5, focus: lookPt,
    cam: (u) => glide(Math.min(1, u * 1.15), [HOUSE.x + 1.6, 1.5, HOUSE.z + 8.6], [HOUSE.x + 1.2, 1.2, HOUSE.z + 1.6], 40, [HOUSE.x + 3.6, -3.4, 13.2], [HOUSE.x + 3.4, -3.1, 3.2], 52),
    actors: () => [] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

/** transições: whip (chicote de câmera) e mergulho no preto */
export const WHIPS = [5.65, 21.4, 32.55, 57.85, 73.95, 84.05, 89.45];
export const BLACKS: [number, number][] = [[40.75, 41.25], [95.55, 96.0]];
/** tremores de câmera: [início, duração, força] */
export const SHAKES: [number, number, number][] = [[4.62, 0.9, 0.05], [24.95, 0.35, 0.02], [48.88, 0.2, 0.012], [49.64, 0.2, 0.012], [49.99, 0.25, 0.015], [51.35, 0.3, 0.015], [54.2, 0.5, 0.035], [54.8, 0.9, 0.05], [62.95, 0.4, 0.025], [97.95, 0.3, 0.015]];
export const shakeAt = (t: number) => {
  let x = 0, y = 0;
  for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); /* tremor suave (~4 Hz), sem vibrar quadro a quadro */ } }
  return [x, y];
};

// ---------------- luz e estado do mundo
export const NIGHT0 = 40.95;
export const lightAt = (t: number): LightState => {
  if (t < 2.45) return LIGHTS.night;
  if (t < 5.65) return LIGHTS.night;
  if (t < 38) return LIGHTS.gray;
  if (t < NIGHT0) return mixLight(LIGHTS.gray, LIGHTS.dusk, sm((t - 38) / 1.6));
  if (t >= 66 && t < 68.6) return LIGHTS.dark;
  return LIGHTS.night;
};
export const nightAt = (t: number) => (t < 5.65 || t >= NIGHT0 ? 1 : 0);
/** lampião: posição e brilho (0 = apagado) */
export const lampAt = (t: number): { p: THREE.Vector3; i: number } => {
  const ground = V(3.02, 0, 2.38);
  if (t < 5.65) { const k = t < 1.75 ? 1 : t < 2.3 ? (1 - (t - 1.75) / 0.55) * (0.6 + 0.4 * Math.sin(t * 60)) : 0; return { p: ground, i: Math.max(0, k) }; }
  if (t < NIGHT0) return { p: V(0, -100, 0), i: 0 };
  const lit = wordT("acendeu", 50) + 0.25;
  if (t < 52.8) return { p: ground, i: t < lit ? 0 : Math.min(1, (t - lit) / 0.15) * (t - lit < 0.3 ? 1.5 - (t - lit) * 1.6 : 1) };
  if (t < 60.9) return { p: V(VZ[0] + 0.33, 0.62, VZ[1] + 0.1), i: 1 };
  if (t < 89.45) return { p: V(7.55, 0, 0.62), i: t >= 66 && t < 68.6 ? 0.5 : 1 };
  if (t < 95.75) return { p: V(ZD[0] + 0.33, 0.62, ZD[1] + 0.1), i: 1 };
  return { p: V(0, -100, 0), i: 0 };
};
/** lanterna do Gustavo */
export const torchAt = (t: number): { on: number; p: THREE.Vector3; aim: THREE.Vector3 } => {
  if (t >= 68.6 && t < 79.7) return { on: 1, p: V(GM[0] + 0.3, 1.05, GM[1] + 0.05), aim: MOUND.clone().setY(0.25) };
  if (t >= 89.45 && t < 95.75) { const u = 0.2 + 0.8 * sm((t - 91.6) / 3.6); return { on: 1, p: V(GD[0] + 0.3, 1.05, GD[1] + 0.05), aim: TRAIL.getPointAt(Math.min(0.99, u)) }; }
  return { on: 0, p: V(0, -100, 0), aim: V(0, -101, 0) };
};
/** rio de folhas: quantas formigas na trilha (0..1, 2 = o dobro) */
export const riverAt = (t: number) => (t < 5.65 ? 1 : t < NIGHT0 ? 0 : t < 87.3 ? 1 : 1 + sm((t - 87.3) / 1.2));
export const shutterAt = (t: number) => sm((t - (wordT("fechada", 97) - 0.2)) / 0.45);
export const houseLitAt = (t: number) => (t >= 95.55 && t < 99 ? 1 - sm((t - (wordT("fechada", 97) + 0.35)) / 0.3) : 0);

// ---------------- plaquinhas (2 a 4, uma por vez) e o selo CAUSOS DO ZÉ no comecinho
export type Tag = { a: number; b: number; text: string; color: string };
export const TAGS: Tag[] = [
  { a: wordT("saúvas", 71) - 0.05, b: 73.9, text: "SAÚVAS", color: "#ffd23a" },
  { a: wordT("cinco", 74) - 0.05, b: wordT("centenas", 76) - 0.1, text: "+5 METROS DE FUNDO", color: "#ffd23a" },
  { a: wordT("centenas", 76) - 0.05, b: 77.85, text: "CENTENAS DE SALAS", color: "#ffd23a" },
  { a: wordT("dobro", 87) - 0.1, b: 89.4, text: "O DOBRO À NOITE", color: "#ff6a4a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- fala: a boca abre pelo VOLUME da voz (mouth.json, 30 fps) com histerese
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (who: Who, f: number) => { const W = who === "ze" ? "Z" : who === "gus" ? "G" : "-"; for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (who: Who, t: number) => { const f = Math.round(t * FPS), v = level(who, f), p = level(who, f - 1); return v > 0.42 || (v > 0.28 && p > 0.42); };
/** "take" de desenho animado: estica e achata o boneco em 0,35 s */
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};
