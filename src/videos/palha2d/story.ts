// "A palhada do Seu Zé" — linha do tempo (tempos da voz em audio_palha/words.json, 63,2 s).
// Formato novo (aprendido das referências): o narrador conta a história; o Zé faz uma coisa que parece errada, o
// vizinho ri, vem o perigo (a tempestade), "Veja só:" explica com o corte do solo, e a virada fecha o vídeo.
import * as THREE from "three";
import CAPS from "./captions.json";
import { H, LIGHTS, mixLight, LightState, LAB, A_X, B_X, TOP_Y } from "./world";

export const FPS = 30, TOTAL_S = 63.4, TOTAL = Math.ceil(TOTAL_S * FPS);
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

// ---------------- elenco
export type Who = "ze" | "gus" | "tonho" | "v1" | "v2" | "v3";
export type Emote = "sweat" | "steam" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit"; scale?: number;
  emote?: Emote; purple?: boolean; wave?: number; headTilt?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: H(x, z), facing, expr, ...more });
// marcas
const ZE = [-1.4, 0.6], TON = [1.0, -3.0], GUS = [-2.6, 1.3];
const crowd = (expr: string, t: number): ActorPose[] => [
  on("v1", 2.3, -3.3, -1, expr, { emote: t > 17.4 ? "laugh" : undefined }), on("v2", 3.25, -3.6, -1, expr), on("v3", 4.0, -3.15, -1, expr === "laugh" ? "grin" : expr, { scale: 0.86 }),
];
// lab: posição do bloco pelado (A) e da palhada (B) no mundo
export const AX = LAB.x + A_X, BX = LAB.x + B_X, LZ = LAB.z;

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden" };
const face = (x: number, z: number, y = 1.45) => () => V(x, H(x, z) + y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();

/** gota em destaque que a câmera acompanha caindo (40,55 -> 43,75) */
export const DROP0 = { a: 40.55, hit: 43.75, x: AX + 0.15, z: LZ + 0.1 };
export const dropY = (t: number) => TOP_Y + 11 * (1 - clamp01((t - DROP0.a) / (DROP0.hit - DROP0.a)));

export const SEGS: Seg[] = [
  { a: 0, b: 3.7, blur: 5, grade: "golden", focus: face(ZE[0], ZE[1]), // gancho: rente à palha, sobe até o Zé largando palha
    cam: (u) => glide(u, [-0.9, 0.75, 2.7], [-1.3, 0.35, 1.0], 46, [-0.5, 1.45, 3.9], [-1.4, 1.15, 0.6], 40, 0.02),
    actors: () => [on("ze", ZE[0], ZE[1], 0, "smile_closed")] },
  { a: 3.7, b: 6.75, blur: 9, grade: "golden", focus: face(TON[0], TON[1]), // o Tonho na cerca, por cima do ombro do Zé
    cam: (u) => glide(u, [-2.4, 1.6, 2.4], [0.9, 1.25, -3.0], 38, [-1.35, 1.6, 0.95], [1.0, 1.4, -3.0], 30, -0.02),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "smile"), on("tonho", TON[0], TON[1], -1, t < 5.75 ? "smile" : "laugh", { emote: t > 5.85 ? "laugh" : undefined })] },
  { a: 6.75, b: 10.66, blur: 10, grade: "golden", focus: face(TON[0], TON[1]), // close no Tonho debochando, mourão em primeiro plano
    cam: (u) => glide(u, [0.35, 1.45, -1.25], [1.0, 1.5, -3.0], 30, [0.62, 1.55, -1.6], [1.0, 1.55, -3.0], 25, 0.03),
    actors: () => [on("tonho", TON[0], TON[1], -1, "grin", { talkExpr: "happy_talk", emote: "laugh" })] },
  { a: 10.66, b: 14.45, blur: 3, grade: "golden", focus: lookPt, // drone subindo o morro pelos sulcos da grade
    cam: (u) => glide(u, [6.5, 2.6, 1.0], [6.0, 1.0, -8], 46, [6.8, 7.2, -10.5], [7.0, 3.0, -22], 44),
    actors: () => [on("tonho", 5.2, -7.2, 0, "smile_closed")] },
  { a: 14.45, b: 16.34, blur: 6, grade: "golden", focus: face(5.2, -7.2), // rente à terra pelada até o Tonho todo orgulhoso
    cam: (u) => glide(u, [4.2, H(4.2, -2.6) + 0.35, -2.6], [5.0, H(5, -7) + 0.6, -7.2], 44, [4.6, H(4.6, -4.4) + 0.9, -4.4], [5.2, H(5.2, -7.2) + 1.35, -7.2], 36),
    actors: () => [on("tonho", 5.2, -7.2, 0, "smile_closed")] },
  { a: 16.34, b: 18.85, blur: 7, grade: "golden", focus: face(3.2, -3.4, 1.35), // vizinhança na cerca rindo, de baixo
    cam: (u) => glide(u, [2.6, 0.75, 1.6], [3.0, 1.45, -3.2], 42, [1.4, 0.9, 1.9], [2.7, 1.5, -3.2], 38),
    actors: (t) => [on("tonho", 1.35, -2.95, -1, t > 17.2 ? "laugh" : "grin"), ...crowd(t > 17.2 ? "laugh" : "grin", t)] },
  { a: 18.85, b: 20.25, blur: 9, grade: "golden", focus: face(ZE[0], ZE[1]), // "virou piada": o Zé suando
    cam: (u) => glide(u, [0.4, 1.5, 3.4], [-1.4, 1.3, 0.6], 36, [-0.2, 1.5, 2.9], [-1.4, 1.4, 0.6], 32),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "nervous", { emote: "sweat" })] },
  { a: 20.25, b: 22.8, blur: 10, grade: "golden", focus: face(ZE[0], ZE[1]), // o Zé se defende
    cam: (u) => glide(u, [-0.9, 1.5, 2.6], [-1.4, 1.45, 0.6], 29, [-1.05, 1.55, 2.25], [-1.4, 1.5, 0.6], 26, -0.03),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "nervous", { talkExpr: "nervous_talk", emote: "sweat" })] },
  { a: 22.8, b: 25.75, blur: 6, grade: "golden", focus: face(GUS[0], GUS[1]), // o Gustavo olha as nuvens (câmera baixa, inclina pro céu)
    cam: (u) => glide(u, [-2.45, 0.6, 3.1], [-2.6, 1.5, 1.3], 44, [-2.45, 0.55, 3.3], [-2.6, 6.5, -14], 50),
    actors: () => [on("gus", GUS[0], GUS[1], 0, "neutral", { headTilt: -6 }), on("ze", ZE[0] + 0.2, ZE[1], -1, "nervous")] },
  { a: 25.75, b: 27.7, blur: 10, grade: "day", focus: face(GUS[0], GUS[1]), // "Espera a primeira chuva grande"
    cam: (u) => glide(u, [-2.15, 1.5, 3.1], [-2.6, 1.45, 1.3], 29, [-2.25, 1.52, 2.8], [-2.6, 1.5, 1.3], 26, 0.02),
    actors: () => [on("gus", GUS[0], GUS[1], 1, "smile", { talkExpr: "smile_talk" }), on("ze", ZE[0] + 0.2, ZE[1], -1, "nervous")] },
  { a: 27.7, b: 31.7, blur: 4, grade: "day", focus: lookPt, // NOITE: tempestade sobre as duas roças
    cam: (u) => glide(u, [-3.5, 3.6, 9.5], [2.0, 1.5, -12], 50, [-2.4, 2.6, 6.6], [2.5, 1.8, -12], 46, -0.02),
    actors: () => [] },
  { a: 31.7, b: 35.7, blur: 7, grade: "day", focus: () => V(-9.3, 1.2, 10.48), // o Zé na varanda com o lampião
    cam: (u) => glide(u, [-8.0, 1.45, 16.8], [-9.2, 1.2, 10.4], 38, [-8.6, 1.3, 13.9], [-9.3, 1.15, 10.4], 34),
    actors: () => [on("ze", -9.3, 10.48, 0, "nervous", { y: 0.62, mode: "sit", emote: "sweat" })] },
  { a: 35.7, b: 38.7, blur: 4, grade: "day", focus: face(4.2, -6.6), // MANHÃ: a roça do Tonho cheia de valetas
    cam: (u) => glide(u, [7.5, 4.8, 1.8], [5.5, 0.8, -8], 46, [4.9, H(4.9, -3.4) + 1.7, -3.4], [4.2, H(4.2, -6.6) + 1.2, -6.6], 38),
    actors: () => [on("tonho", 4.2, -6.6, 0, "shock", { purple: true, emote: "shock" })] },
  { a: 38.7, b: 40.5, blur: 6, grade: "day", focus: face(ZE[0] + 0.2, 0.4), // e a do Zé? do mesmo jeitinho
    cam: (u) => glide(u, [0.2, 2.2, 3.8], [-3.0, 0.6, -6], 44, [-0.7, 1.6, 2.7], [-1.3, 1.15, 0.2], 38),
    actors: () => [on("ze", ZE[0] + 0.2, 0.4, 0, "relief", { emote: "sparkle" })] },
  { a: 40.5, b: 43.95, blur: 2, grade: "day", focus: () => V(DROP0.x, 0, DROP0.z), // LAB: a câmera cai junto com a gota
    cam: (_u, t) => { const y = Math.max(dropY(t), TOP_Y + 0.15), cy = Math.max(y, TOP_Y + 0.55); return { pos: V(DROP0.x + 0.55, cy + 0.12, DROP0.z + 1.15), look: V(DROP0.x, Math.max(y - 0.15, TOP_Y), DROP0.z), fov: 40 }; },
    actors: () => [] },
  { a: 43.95, b: 48.5, blur: 3, grade: "day", focus: () => V(AX, TOP_Y, LZ), // terra pelada: martelinho, grãos voando, crosta
    cam: (u) => glide(u, [AX + 0.3, TOP_Y + 0.6, LZ + 2.4], [AX, TOP_Y - 0.15, LZ], 42, [AX + 0.15, TOP_Y + 0.42, LZ + 1.45], [AX, TOP_Y - 0.05, LZ + 0.1], 36),
    actors: () => [] },
  { a: 48.5, b: 52.1, blur: 3, grade: "day", focus: () => V(AX - 1.0, TOP_Y - 0.3, LZ + 0.2), // enxurrada levando a terra pela beira
    cam: (u) => glide(u, [AX - 0.2, TOP_Y + 0.35, LZ + 2.3], [AX - 0.9, TOP_Y - 0.25, LZ], 42, [AX - 0.9, TOP_Y + 0.05, LZ + 2.6], [AX - 1.15, TOP_Y - 0.55, LZ], 44, -0.03),
    actors: () => [] },
  { a: 52.1, b: 56.72, blur: 3, grade: "day", focus: () => V(BX, TOP_Y - 0.2, LZ + 0.4), // palhada: a gota perde a força e a água entra
    cam: (u) => glide(u, [BX + 0.2, TOP_Y + 0.5, LZ + 2.1], [BX, TOP_Y - 0.1, LZ], 40, [LAB.x + 0.9, TOP_Y - 0.15, LZ + 4.2], [LAB.x + 0.7, LAB.y - 0.05, LZ], 42),
    actors: () => [] },
  { a: 56.72, b: 61.0, blur: 5, grade: "day", focus: face(2.2, 1.6, 1.3), // MANHÃ: o barro do Tonho preso na palhada do Zé
    cam: (u) => glide(u, [6.6, 4.6, -7.0], [4.2, 0.3, -1.2], 46, [3.7, 1.7, 4.8], [2.0, 0.85, -0.4], 42),
    actors: (t) => [on("tonho", 1.3, -2.85, 0, "angry", { purple: true, emote: t > 58.2 ? "steam" : "anger" }), on("ze", 2.2, 1.6, 0, "grin")] },
  { a: 61.0, b: TOTAL_S + 0.2, blur: 9, grade: "day", focus: face(2.2, 1.6), // "Brigado pelo adubo, vizinho!"
    cam: (u) => glide(u, [2.85, 1.5, 3.45], [2.1, 1.42, 1.6], 30, [3.0, 1.55, 3.9], [2.0, 1.35, 1.2], 34, 0.02),
    actors: (t) => [on("ze", 2.2, 1.6, -1, "grin", { talkExpr: "happy_talk", wave: Math.sin(t * 9) }), on("tonho", 1.3, -2.85, 0, "angry", { purple: true, emote: "steam" })] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de lugar com flash branco */
export const FLASH_T = [27.7, 35.7, 40.5, 56.72];
/** raios (noite): começo de cada clarão */
export const STRIKES = [28.55, 29.45, 30.95, 33.4];
export const lightningAt = (t: number) => {
  let v = 0;
  for (const s of STRIKES) { const k = t - s; if (k >= 0 && k < 0.5) v = Math.max(v, k < 0.06 ? 1 : k < 0.1 ? 0.35 : k < 0.15 ? 0.9 : Math.exp(-(k - 0.15) * 10) * 0.8); }
  return v;
};
export const lightAt = (t: number): LightState => {
  if (t < 21.5) return LIGHTS.golden;
  if (t < 27.7) return mixLight(LIGHTS.golden, LIGHTS.storm, sm((t - 21.5) / 5.2));
  if (t < 35.7) return LIGHTS.night;
  if (t < 40.5) return LIGHTS.morning;
  if (t < 56.72) return LIGHTS.lab;
  return LIGHTS.morning;
};
export const stormAt = (t: number) => (t < 21.5 ? 0 : t < 27.7 ? sm((t - 21.5) / 5) : t < 35.7 ? 1 : 0);
export const rainAt = (t: number) => (t < 26.4 ? 0 : t < 27.7 ? 0.45 * sm((t - 26.4) / 1.2) : t < 35.7 ? 1 : 0);
export const isNight = (t: number) => t >= 27.7 && t < 35.7;
export const isAfter = (t: number) => t >= 35.7;
export const inLab = (t: number) => t >= 40.5 && t < 56.72;

// ---------------- fala: boca mexe nas palavras do personagem (o Tonho "fala" a citação do narrador, linha 02)
export const mouthOpen = (who: Who, t: number) => {
  const w = CAPTIONS.find((c) => (who === "ze" ? c.who === "Z" : who === "gus" ? c.who === "G" : who === "tonho" ? c.line === "02" : false) && t >= c.s - 0.03 && t < c.e + 0.02);
  return !!w && ((t - w.s) * 8.5) % 1 < 0.55;
};

// ---------------- gotas no laboratório: (x, z, tHit, bloco)
export type Hit = { x: number; z: number; t: number; b: "A" | "B"; big?: boolean };
const rr = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const HITS: Hit[] = (() => {
  const out: Hit[] = [{ x: DROP0.x, z: DROP0.z, t: DROP0.hit, b: "A", big: true }, { x: BX - 0.1, z: LZ + 0.15, t: 53.05, b: "B", big: true }];
  for (let i = 0, t = 44.2; t < 56.6; i++, t += 0.07 + rr(i) * 0.08) {
    const onA = t < 52.2 ? rr(i + 400) < 0.85 : rr(i + 400) < 0.25;
    out.push({ x: (onA ? AX : BX) + (rr(i + 7) - 0.5) * 1.9, z: LZ + (rr(i + 9) - 0.5) * 1.15, t, b: onA ? "A" : "B" });
  }
  return out;
})();
