// Reel da Bergvann — SIGNUM (pedido do dono, 08/12/2026, para 09/12 18h30): o MESMO vídeo aprovado da inoculação V2,
// só trocando o produto (o dono: o SIGNUM faz o papel do RIZOLIQ LLI + PREMAX juntos). Fala 13 nova (1,16 s mais
// curta); tempos depois dela recuados. Voz: audio_bergvann_signum/words.json.
// Base: reel de TESTE da Bergvann — "Inoculação da soja" (B05), VERSÃO 2 na linha editorial da @arquivoagro (pedido do
// dono, 08/12/2026): causo do Zé (tratou tudo junto às 6h, a plantadeira quebrou, semente o dia todo no sol, raiz
// pelada) -> por quê (bactéria viva, fermento de pão, fungicida) -> nódulo rosado × branco -> "alguém mediu?" (Embrapa:
// indústria × na mão; reinocular +8% em 4 ensaios) -> nuance (pode tratar antes com o inoculante certo: RIZOLIQ LLI +
// PREMAX, catálogo pp.11–12) -> piada (a plantadeira quebra de novo) -> regra + enquete -> fecho + logo.
// Tempos da voz: audio_bergvann_inoc2/words.json (80,1 s). A boca dos bonecos segue o VOLUME da voz (mouth.json).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { ZE, GUS, SACK, BX } from "./world";
import { BOARD_W, BOARD_H, CW, CH, BoardState } from "./board";

export const FPS = 30, VOICE_S = 79.24, LOGO_S = 2.4, TOTAL_S = VOICE_S + LOGO_S, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["pelada", "sol", "morreram", "vivo", "fungicidas", "nódulo", "rosado", "branco", "Embrapa", "oito", "SIGNUM", "vinte", "rótulo", "mesmo"];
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
type CamFn = (u: number, t: number) => Cam;
const board = (a: number[], b: number[], roll = 0): CamFn => (u) => glide(u, B(a[0], a[1], a[2]), B(a[0], a[1]), a[3] ?? 40, B(b[0], b[1], b[2]), B(b[0], b[1]), b[3] ?? 40, roll);
const zeClose = (roll = 0.03): CamFn => (u) => glide(u, [ZE[0] + 0.45, 1.5, ZE[1] + 1.95], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.35, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, roll);
const gusClose = (roll = -0.02): CamFn => (u) => glide(u, [GUS[0] - 0.5, 1.5, GUS[1] + 1.95], [GUS[0], 1.45, GUS[1]], 32, [GUS[0] - 0.38, 1.5, GUS[1] + 1.7], [GUS[0], 1.48, GUS[1]], 29, roll);
const sackWide: CamFn = (u) => glide(u, [2.5, 4.2, 7.0], [-0.6, 0.6, 0.4], 46, [-0.2, 1.1, 3.4], [-1.1, 0.75, 0.9], 40);
const sackNear: CamFn = (u) => glide(u, [0.6, 1.3, 3.3], [-1.2, 0.8, 0.9], 40, [0.3, 1.25, 2.9], [-1.1, 0.85, 0.9], 38, 0.02);
const twoShot: CamFn = (u) => glide(u, [0.25, 1.4, 5.6], [0.05, 1.15, 1.25], 40, [0.1, 1.4, 5.1], [0.05, 1.18, 1.25], 40);
const ze = (expr: string, more: Partial<ActorPose> = {}) => on("ze", ZE[0], ZE[1], 1, expr, more);
const gus = (expr: string, more: Partial<ActorPose> = {}) => on("gus", GUS[0], GUS[1], -1, expr, more);
const S = (a: number, b: number, cam: CamFn, x: Partial<Seg> = {}): Seg => ({ a, b, cam, actors: () => [], blur: 3, grade: "day", focus: atBoard, ...x });
const faceZ = { focus: face(ZE[0], ZE[1]), blur: 9 }, faceG = { focus: face(GUS[0], GUS[1]), blur: 10 };

export const SEGS: Seg[] = [
  S(0, 5.37, board([520, 520, 3.9, 38], [520, 480, 3.2, 36])), // GANCHO: raiz pelada, "cadê os nódulos?"
  S(5.37, 8.1, sackWide, { grade: "golden", sun: 0.4, blur: 5, focus: () => SACK.clone().add(V(0, 0.4, 0)), actors: () => [ze("grin")] }), // 6h da manhã
  S(8.1, 12.31, board([500, 640, 6.2], [500, 620, 5.7], 0.02)), // tudo junto na semente
  S(12.31, 15.35, sackNear, { grade: "golden", sun: 1, blur: 6, focus: () => V(ZE[0], 1.2, ZE[1]), actors: () => [ze("nervous", { emote: "sweat" })] }), // plantadeira quebrou, sol
  S(15.35, 18.55, zeClose(), { ...faceZ, grade: "golden", sun: 1, actors: (t) => [ze("grin", { talkExpr: "happy_talk", wave: Math.sin(t * 6) * 0.5 })] }), // "pus o dobro!"
  S(18.55, 20.25, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" }), ze("nervous")] }), // "não faltou inoculante"
  S(20.25, 22.23, board([500, 680, 4.9], [500, 660, 4.3], 0.02), { grade: "golden" }), // morreram antes
  S(22.23, 26.54, board([512, 720, 7.4], [512, 700, 6.9])), // fermento de pão
  S(26.54, 30.83, board([500, 640, 6.0], [500, 620, 5.5], -0.02)), // fungicida × bactéria
  S(30.83, 33.05, board([512, 560, 4.6], [520, 500, 3.9])), // viva: faz o nódulo
  S(33.05, 37.43, board([512, 560, 3.2], [512, 600, 3.6])), // "veja só": nódulo cortado, rosado
  S(37.43, 40.13, board([512, 600, 3.6], [560, 700, 4.1])), // branco = parado
  S(40.13, 42.4, zeClose(-0.03), { ...faceZ, actors: () => [ze("angry", { talkExpr: "angry_talk", headTilt: 0.1 })] }), // "alguém mediu?"
  S(42.4, 47.52, board([512, 620, 6.6], [512, 600, 6.0])), // Embrapa: indústria × na mão
  S(47.52, 53.14, board([512, 600, 6.4], [512, 580, 5.9])), // +8% em 4 ensaios
  S(53.14, 55.0, zeClose(), { ...faceZ, actors: () => [ze("nervous", { talkExpr: "nervous_talk" })] }), // "nunca pode tratar antes?"
  S(55.0, 56.75, gusClose(0.02), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" })] }), // "pode, com o inoculante certo"
  S(56.75, 60.43, board([470, 640, 3.4], [440, 560, 4.2])), // SIGNUM: semente protegida + calendário (até 20 dias)
  S(60.43, 62.94, sackNear, { sun: 0.4, blur: 6, focus: () => V(ZE[0], 1.2, ZE[1]), actors: () => [ze("whistle")] }), // safra seguinte: quebrou de novo
  S(62.94, 64.35, zeClose(), { ...faceZ, actors: (t) => [ze("grin", { talkExpr: "happy_talk", emote: "sparkle", wave: Math.sin(t * 9) })] }), // "pode quebrar à vontade!"
  S(64.35, 66.22, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk", headTilt: -0.12 })] }), // "dentro do prazo do rótulo"
  S(66.22, 72.39, twoShot, { blur: 6, focus: face(0.05, 1.3, 1.3), actors: () => [gus("smile"), ze("smile")] }), // a regra
  S(72.39, 76.02, board([512, 700, 6.6], [512, 690, 6.2])), // enquete
  S(76.02, TOTAL_S + 0.2, (u, t) => glide(clamp01((t - 76.02) / (VOICE_S - 76.02)), B(512, 560, 5.0), B(512, 560), 40, B(520, 500, 4.2), B(520, 500), 38)), // fecho: raiz cheia de nódulos rosados
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de plano com flash branco curto */
export const FLASH_T = SEGS.slice(1).map((s) => s.a).filter((a) => a < VOICE_S);

/** o que a tela do raio-X mostra em cada momento */
export const boardAt = (t: number): BoardState => {
  if (t < 8.1) return { kind: "root", grow: 0.14, active: 0, n2: 0, question: sm((t - 3.2) / 0.35) };
  if (t < 20.25) return { kind: "treat", k: clamp01((t - 8.2) / 3.9), chem: 0 };
  if (t < 22.23) return { kind: "seeds", die: clamp01((t - 20.35) / 1.6) };
  if (t < 26.54) return { kind: "bread", k: clamp01((t - 22.4) / 2.2), heat: clamp01((t - 24.3) / 0.8) };
  if (t < 30.83) return { kind: "treat", k: 1, chem: clamp01((t - 27.0) / 3.2) };
  if (t < 33.05) return { kind: "root", grow: clamp01((t - 30.9) / 1.8), active: 1, n2: 0, question: 0 };
  if (t < 40.13) return { kind: "cut", n2: sm((t - 35.6) / 0.4) * (1 - sm((t - 37.45) / 0.3)) + 0.25 * sm((t - 37.6) / 0.3), white: clamp01((t - 37.5) / 1.3) };
  if (t < 47.52) return { kind: "compare", day: clamp01((t - 43.4) / 3.6) };
  if (t < 56.75) return { kind: "bars", k: clamp01((t - 47.9) / 3.0) };
  if (t < 72.39) return { kind: "shield", shield: clamp01((t - 57.2) / 0.9), cal: 0 };
  if (t < 76.02) return { kind: "vote", k: clamp01((t - 72.54) / 0.6) };
  return { kind: "root", grow: 1, active: 1, n2: 1, question: 0 };
};

// ---------------- plaquinhas
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
export const TAGS: Tag[] = [
  { a: 0.3, b: 3.0, text: () => "40 DIAS DEPOIS", color: "#ffd23a" },
  { a: 3.1, b: 5.37, text: () => "CADÊ OS NÓDULOS?", color: "#ff6a4a" },
  { a: 5.5, b: 8.1, text: () => "6h DA MANHÃ", color: "#ffd23a" },
  { a: 12.45, b: 14.0, text: () => "PLANTADEIRA QUEBROU", color: "#ff6a4a" },
  { a: 14.0, b: 15.35, text: () => "O DIA TODO NO SOL", color: "#ffd23a" },
  { a: 16.9, b: 18.55, text: () => "2× INOCULANTE", color: "#ffd23a" },
  { a: 20.4, b: 22.23, text: () => "MORRERAM ANTES", color: "#ff6a4a" },
  { a: 22.4, b: 24.4, text: () => "FERMENTO = VIVO", color: "#9fe07a" },
  { a: 24.4, b: 26.54, text: () => "QUENTE = NÃO CRESCE", color: "#ff6a4a" },
  { a: 27.3, b: 30.83, text: () => "FUNGICIDA × BACTÉRIA", color: "#d2a6f2" },
  { a: 31.0, b: 33.05, text: () => "VIVA = NÓDULO", color: "#9fe07a" },
  { a: 34.4, b: 37.43, text: () => "ROSADO = TRABALHANDO", color: "#ff9ab4" },
  { a: 37.6, b: 40.13, text: () => "BRANCO = PARADO", color: "#ffffff" },
  { a: 42.5, b: 44.9, text: () => "A EMBRAPA MEDIU", color: "#ffd23a" },
  { a: 44.9, b: 47.52, text: () => "INDÚSTRIA × NA MÃO", color: "#ffffff" },
  { a: 47.7, b: 50.4, text: () => "REINOCULAR TODO ANO", color: "#9fe07a" },
  { a: 50.4, b: 53.14, text: () => "EMBRAPA · 4 ENSAIOS", color: "#ffd23a" },
  { a: 56.9, b: 58.7, text: () => "SIGNUM", color: "#9fe07a" },
  { a: 58.7, b: 60.43, text: () => "ATÉ 20 DIAS ANTES", color: "#8fd0ff" },
  { a: 60.54, b: 62.94, text: () => "SAFRA SEGUINTE", color: "#ffd23a" },
  { a: 64.44, b: 66.22, text: () => "PRAZO: NO RÓTULO", color: "#ffffff" },
  { a: 66.44, b: 70.04, text: () => "COMUM: MESMO DIA", color: "#ffd23a" },
  { a: 70.14, b: 72.39, text: () => "SIGNUM: PRÉ-INOCULAÇÃO", color: "#9fe07a" },
  { a: 72.54, b: 76.02, text: () => "COMENTA AÍ", color: "#ffd23a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- fala: a boca abre pelo VOLUME da voz do personagem naquele quadro (mouth.json, 30 fps),
// com um pouco de histerese para não piscar; boca do narrador não existe (só Z e G)
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (who: Who, f: number) => { const W = who === "ze" ? "Z" : "G"; for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (who: Who, t: number) => {
  const f = Math.round(t * FPS), v = level(who, f), p = level(who, f - 1);
  return v > 0.42 || (v > 0.28 && p > 0.42);
};
export { GUS };
