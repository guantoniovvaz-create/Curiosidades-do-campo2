// Reel de TESTE da Bergvann — "Inoculação da soja" (B05). Tempos da voz em audio_bergvann_inoc/words.json (40,0 s)
// + 2,4 s do cartão com a logo da Bergvann no fim (pedido do dono, 08/12/2026).
// Molde curto com loop: gancho em 2ª pessoa no raio-X da raiz; o Zé larga a semente inoculada no sol; o Gustavo
// corrige (bactéria viva, plantar no mesmo dia); falsa vitória ("Ganhamos!") -> "Ainda não." -> nódulo cortado
// (rosado × branco); inocular todo ano; produto do catálogo (RIZOLIQ LLI + PREMAX); fecho volta ao 1º quadro.
import * as THREE from "three";
import CAPS from "./captions.json";
import { ZE, GUS, SACK, BX } from "./world";
import { BOARD_W, BOARD_H, CW, CH, BoardState } from "./board";

export const FPS = 30, VOICE_S = 40.4, LOGO_S = 2.4, TOTAL_S = VOICE_S + LOGO_S, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["nitrogênio", "sol", "bactéria", "viva", "mesmo", "bolinhas", "nódulo", "rosado", "branco", "ano", "RIZOLIQ", "PREMAX"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; macro?: boolean };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
/** ponto da tela do raio-X (coordenadas do canvas) no mundo; dz = distância da câmera à tela */
const B = (cx: number, cy: number, dz = 0) => [BX.x - BOARD_W / 2 + (cx / CW) * BOARD_W, 0.1 + BOARD_H - (cy / CH) * BOARD_H, BX.z + 0.751 + dz];

// ---------------- elenco
export type Who = "ze" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit" | "march"; phase?: number; scale?: number;
  emote?: Emote; wave?: number; headTilt?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, facing, expr, ...more });
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden"; sun?: number };
const atBoard = (t: number, c: Cam) => V(c.look.x, c.look.y, BX.z + 0.751);
// enquadramento do gancho (é também o último quadro antes da logo, para o loop)
const HOOK0: [number[], number[], number] = [B(530, 470, 4.3), B(530, 470), 36];
const HOOK1: [number[], number[], number] = [B(520, 450, 3.7), B(520, 450), 34];
// Zé plantando: anda pela fileira
const zePlant = (t: number) => lerp(-2.2, -0.6, clamp01((t - 15.0) / 1.6));

export const SEGS: Seg[] = [
  { a: 0, b: 3.85, blur: 3, grade: "day", focus: atBoard, // GANCHO: raio-X da raiz da soja com nódulos rosados e N₂ entrando
    cam: (u) => glide(u, ...HOOK0, ...HOOK1), actors: () => [] },
  { a: 3.85, b: 7.0, blur: 5, grade: "golden", sun: 1, focus: () => SACK.clone().add(V(0, 0.4, 0)), // manhã -> tarde: o saco no sol, o Zé ao lado
    cam: (u) => glide(u, [2.5, 4.2, 7.0], [-0.6, 0.6, 0.4], 46, [-0.2, 1.1, 3.4], [-1.1, 0.75, 0.9], 40),
    actors: () => [on("ze", ZE[0], ZE[1], -1, "smile", { emote: "sweat" })] },
  { a: 7.0, b: 9.45, blur: 9, grade: "golden", sun: 1, focus: face(ZE[0], ZE[1]), // "Depois eu planto. As bactéria aguenta!"
    cam: (u) => glide(u, [ZE[0] + 0.45, 1.5, ZE[1] + 1.95], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.35, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, 0.03),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", wave: Math.sin(t * 6) * 0.5 })] },
  { a: 9.45, b: 11.1, blur: 10, grade: "golden", sun: 1, focus: face(GUS[0], GUS[1]), // "Não aguentam! Inoculante é bactéria viva"
    cam: (u) => glide(u, [GUS[0] - 0.5, 1.5, GUS[1] + 1.95], [GUS[0], 1.45, GUS[1]], 32, [GUS[0] - 0.38, 1.5, GUS[1] + 1.7], [GUS[0], 1.48, GUS[1]], 29, -0.02),
    actors: () => [on("gus", GUS[0], GUS[1], -1, "angry", { talkExpr: "angry_talk" }), on("ze", ZE[0], ZE[1], 1, "nervous")] },
  { a: 11.1, b: 12.88, blur: 3, grade: "golden", focus: atBoard, // raio-X: sementes no sol, as bactérias morrendo
    cam: (u) => glide(u, B(500, 680, 4.9), B(500, 680), 40, B(500, 660, 4.3), B(500, 660), 40, 0.02), actors: () => [] },
  { a: 12.88, b: 15.0, blur: 7, grade: "day", focus: face(GUS[0], GUS[1]), // "Inocula por último e planta no mesmo dia."
    cam: (u) => glide(u, [0.25, 1.4, 5.6], [0.05, 1.15, 1.25], 40, [0.1, 1.4, 5.1], [0.05, 1.18, 1.25], 40),
    actors: () => [on("gus", GUS[0], GUS[1], -1, "smile", { talkExpr: "smile_talk" }), on("ze", ZE[0], ZE[1], 1, "nervous", { emote: "sweat" })] },
  { a: 15.0, b: 16.6, blur: 5, grade: "day", focus: (t) => V(zePlant(t), 1.2, -1.5), // o Zé plantando na hora, pela fileira
    cam: (u) => glide(u, [0.9, 1.6, 1.9], [-1.9, 0.8, -1.5], 40, [0.9, 1.5, 1.6], [-0.9, 0.85, -1.5], 38),
    actors: (t) => [on("ze", zePlant(t), -1.48, 1, "grin", { mode: "march", phase: (Math.floor(t * 6) % 4) / 4 })] },
  { a: 16.6, b: 18.2, blur: 3, grade: "day", focus: atBoard, // semanas depois: raiz cheia de bolinhas
    cam: (u) => glide(u, B(512, 560, 4.6), B(512, 560), 40, B(520, 500, 3.9), B(520, 500), 40), actors: () => [] },
  { a: 18.2, b: 19.75, blur: 9, grade: "day", focus: face(ZE[0], ZE[1]), // "Ganhamos, Doutor!"
    cam: (u) => glide(u, [ZE[0] + 0.4, 1.48, ZE[1] + 1.9], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.32, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, -0.03),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", emote: "sparkle", wave: Math.sin(t * 9) })] },
  { a: 19.75, b: 21.95, blur: 3, grade: "golden", focus: atBoard, // "Ainda não. Bolinha tem que trabalhar." — nódulos parados, "?"
    cam: (u) => glide(u, B(600, 420, 3.0), B(600, 420), 36, B(560, 460, 3.4), B(560, 460), 38, -0.03), actors: () => [] },
  { a: 21.95, b: 27.65, blur: 3, grade: "day", focus: atBoard, // "Veja só": nódulo cortado, rosado (N₂ entrando) × branco (X)
    cam: (u) => glide(u, B(512, 560, 3.0), B(512, 560), 40, B(560, 680, 4.0), B(560, 680), 40), actors: () => [] },
  { a: 27.65, b: 30.85, blur: 6, grade: "day", focus: face(GUS[0], GUS[1]), // "E inocule todo ano"
    cam: (u) => glide(u, [-0.15, 1.4, 5.6], [0.05, 1.15, 1.25], 40, [0.2, 1.4, 5.0], [0.1, 1.18, 1.25], 40),
    actors: () => [on("gus", GUS[0], GUS[1], -1, "smile", { talkExpr: "smile_talk" }), on("ze", ZE[0], ZE[1], 1, "smile")] },
  { a: 30.85, b: 32.2, blur: 10, grade: "day", focus: face(GUS[0], GUS[1]), // "Quer adiantar?"
    cam: (u) => glide(u, [GUS[0] - 0.45, 1.5, GUS[1] + 1.9], [GUS[0], 1.45, GUS[1]], 32, [GUS[0] - 0.35, 1.5, GUS[1] + 1.7], [GUS[0], 1.48, GUS[1]], 29, 0.02),
    actors: () => [on("gus", GUS[0], GUS[1], -1, "smile", { talkExpr: "smile_talk" })] },
  { a: 32.2, b: 36.85, blur: 3, grade: "day", focus: atBoard, // RIZOLIQ LLI + PREMAX: escudo em volta das bactérias na semente
    cam: (u) => glide(u, B(470, 640, 3.4), B(470, 640), 40, B(440, 560, 4.2), B(440, 560), 40), actors: () => [] },
  { a: 36.85, b: TOTAL_S + 0.2, blur: 3, grade: "day", focus: atBoard, // LOOP: volta à raiz no enquadramento do gancho
    cam: (u, t) => glide(clamp01((t - 36.85) / (VOICE_S - 36.85)), B(420, 700, 4.6), B(420, 700), 40, ...HOOK0), actors: () => [] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de lugar com flash branco curto */
export const FLASH_T = [3.85, 11.1, 12.88, 16.6, 19.75, 21.95, 32.2, 36.85];

/** o que a tela do raio-X mostra em cada momento */
export const boardAt = (t: number): BoardState => {
  if (t < 11.1 && t >= 3.85) return { kind: "root", grow: 1, active: 1, n2: 1, question: 0 };
  if (t < 3.85) return { kind: "root", grow: 1, active: 1, n2: 1, question: 0 };
  if (t < 12.88) return { kind: "seeds", die: clamp01((t - 11.25) / 1.4) };
  if (t < 19.75) return { kind: "root", grow: clamp01((t - 16.6) / 1.4), active: 0.15, n2: 0, question: 0 };
  if (t < 21.95) return { kind: "root", grow: 1, active: 0.15, n2: 0, question: sm((t - 20.9) / 0.35) };
  if (t < 27.65) return { kind: "cut", n2: sm((t - 23.0) / 0.4) * (1 - sm((t - 25.9) / 0.3)) + 0.25 * sm((t - 26.0) / 0.3), white: clamp01((t - 25.85) / 1.3) };
  if (t < 36.85) return { kind: "shield", shield: clamp01((t - 34.1) / 0.9), cal: sm((t - 35.4) / 0.35) };
  return { kind: "root", grow: 1, active: 1, n2: 1, question: 0 };
};

// ---------------- plaquinhas
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
export const TAGS: Tag[] = [
  { a: 1.2, b: 3.85, text: () => "NITROGÊNIO DO AR", color: "#ffd23a" },
  { a: 5.0, b: 7.0, text: () => "SEMENTE NO SOL", color: "#ff6a4a" },
  { a: 10.3, b: 12.88, text: () => "BACTÉRIA VIVA", color: "#ff6a4a" },
  { a: 13.4, b: 15.0, text: () => "PLANTE NO MESMO DIA", color: "#ffd23a" },
  { a: 23.0, b: 25.9, text: () => "ROSADO = TRABALHANDO", color: "#ff9ab4" },
  { a: 26.0, b: 27.65, text: () => "BRANCO = PARADO", color: "#ffffff" },
  { a: 28.0, b: 30.85, text: () => "INOCULE TODO ANO", color: "#ffd23a" },
  { a: 32.45, b: 34.1, text: () => "RIZOLIQ LLI", color: "#9fe07a" },
  { a: 34.1, b: 35.4, text: () => "+ PREMAX", color: "#8fd0ff" },
  { a: 35.4, b: 36.85, text: () => "PRÉ-INOCULAÇÃO", color: "#ffd23a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- fala: boca mexe nas palavras do personagem
export const mouthOpen = (who: Who, t: number) => {
  const w = CAPTIONS.find((c) => (who === "ze" ? c.who === "Z" : c.who === "G") && t >= c.s - 0.03 && t < c.e + 0.02);
  return !!w && ((t - w.s) * 8.5) % 1 < 0.55;
};
export { GUS };
