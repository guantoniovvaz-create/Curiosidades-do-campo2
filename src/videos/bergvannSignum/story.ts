// Reel da Bergvann — SIGNUM (pedido do dono, 08/12/2026, para 09/12 18h30), HISTÓRIA NOVA no modelo aprovado
// (o dono não quis repetir o vídeo da inoculação trocando só o nome): soja verde-clarinha aos 20 dias -> vizinho diz
// "falta nitrogênio" -> Zé compra ureia -> Gustavo: a soja fabrica o N nos nódulos; nos primeiros dias vive da reserva
// da semente; ureia desliga a fábrica (marmita pro cozinheiro) -> "alguém mediu?" (Embrapa Cerrados: 15 ensaios,
// 6 safras, N tardio; só 2 subiram, sem retorno) -> SIGNUM (catálogo p.13: B. diazoefficiens, nodulação precoce,
// nódulos maiores na raiz principal, até 20 dias de pré-plantio) -> piada (o vizinho pede a ureia; "guarda pro
// milho") -> regra + enquete -> fecho + logo. Voz: audio_bergvann_signum/words.json (76,1 s). Boca pelo volume (mouth.json).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { ZE, GUS, SACK, BX } from "./world";
import { BOARD_W, BOARD_H, CW, CH, BoardState } from "./board";

export const FPS = 30, VOICE_S = 76.1, LOGO_S = 2.4, TOTAL_S = VOICE_S + LOGO_S, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["verde-clarinha", "nitrogênio", "ureia", "fabrica", "nódulos", "reserva", "desliga", "marmita", "Embrapa", "dois", "SIGNUM", "precoce", "vinte", "milho", "rosado"];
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
  S(0, 3.99, board([512, 520, 5.4, 38], [512, 500, 4.8, 36])), // GANCHO: soja verde-clarinha
  S(3.99, 7.78, sackWide, { blur: 5, focus: () => SACK.clone().add(V(0, 0.4, 0)), actors: () => [ze("grin")] }), // comprou ureia
  S(7.78, 11.04, zeClose(), { ...faceZ, actors: (t) => [ze("angry", { talkExpr: "angry_talk", wave: Math.sin(t * 7) * 0.4 })] }), // "comigo não!"
  S(11.04, 15.24, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" }), ze("nervous")] }), // "soja não precisa de ureia"
  S(15.24, 19.27, board([512, 560, 6.6], [512, 520, 5.8], 0.02)), // fábrica: N₂ do ar nos nódulos
  S(19.27, 24.94, board([512, 520, 5.4], [512, 500, 4.8])), // reserva da semente -> nódulo liga
  S(24.94, 27.11, board([512, 560, 6.0], [512, 560, 5.4], -0.02)), // ureia: fábrica desliga
  S(27.11, 30.06, board([560, 560, 6.2], [560, 540, 5.6])), // marmita pro cozinheiro
  S(30.06, 32.67, zeClose(-0.03), { ...faceZ, actors: () => [ze("angry", { talkExpr: "angry_talk", headTilt: 0.1 })] }), // "alguém mediu?"
  S(32.67, 40.15, board([512, 620, 6.6], [512, 600, 6.0])), // Embrapa: 15 ensaios, só 2 subiram
  S(40.15, 42.6, zeClose(), { ...faceZ, actors: () => [ze("nervous", { talkExpr: "nervous_talk" })] }), // "o que eu faço?"
  S(42.6, 44.3, gusClose(0.02), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" })] }), // "começa pela semente"
  S(44.3, 53.2, board([512, 520, 4.8], [540, 500, 4.4])), // SIGNUM: nodulação precoce na raiz principal + 20 dias
  S(53.2, 56.31, sackNear, { sun: 0.4, blur: 6, focus: () => V(ZE[0], 1.2, ZE[1]), actors: () => [ze("whistle")] }), // safra seguinte: vizinho quer a ureia
  S(56.31, 59.12, zeClose(), { ...faceZ, actors: (t) => [ze("grin", { talkExpr: "happy_talk", emote: "sparkle", wave: Math.sin(t * 9) })] }), // "pode levar!"
  S(59.12, 61.56, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk", headTilt: -0.12 })] }), // "guarda pro milho"
  S(61.56, 65.6, twoShot, { blur: 6, focus: face(0.05, 1.3, 1.3), actors: () => [gus("smile"), ze("smile")] }), // a regra
  S(65.6, 69.47, board([512, 560, 3.6], [512, 600, 3.9])), // corta o nódulo: rosado = fábrica ligada
  S(69.47, 72.45, board([512, 700, 6.6], [512, 690, 6.2])), // enquete
  S(72.45, TOTAL_S + 0.2, (u, t) => glide(clamp01((t - 72.45) / (VOICE_S - 72.45)), B(512, 560, 5.0), B(512, 560), 40, B(520, 500, 4.2), B(520, 500), 38)), // fecho: raiz cheia de nódulos
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de plano com flash branco curto */
export const FLASH_T = SEGS.slice(1).map((s) => s.a).filter((a) => a < VOICE_S);

/** o que a tela do raio-X mostra em cada momento */
export const boardAt = (t: number): BoardState => {
  if (t < 15.24) return { kind: "plants", green: 0, coty: 0.25 };
  if (t < 19.27) return { kind: "root", grow: clamp01((t - 15.3) / 1.6), active: 1, n2: sm((t - 16.3) / 0.6), question: 0 };
  if (t < 24.94) return { kind: "plants", green: clamp01((t - 22.1) / 2.4), coty: 1 - clamp01((t - 21.0) / 3.0) * 0.8 };
  if (t < 27.11) return { kind: "root", grow: 1, active: 1, n2: 1 - sm((t - 25.6) / 0.6), question: 0, urea: clamp01((t - 25.0) / 1.9) };
  if (t < 32.67) return { kind: "chef", k: clamp01((t - 27.2) / 2.6) };
  if (t < 40.15) return { kind: "trials", k: clamp01((t - 33.9) / 2.4), hit: clamp01((t - 37.8) / 0.6), money: clamp01((t - 39.1) / 0.5) };
  if (t < 65.6) return { kind: "root", grow: clamp01((t - 46.0) / 4.0), active: 1, n2: 0, question: 0, crown: 1, cal: clamp01((t - 50.8) / 1.0) };
  if (t < 69.47) return { kind: "cut", n2: sm((t - 68.1) / 0.4), white: 0 };
  if (t < 72.45) return { kind: "vote", k: clamp01((t - 69.6) / 0.6), q: "JÁ VIU UREIA NA SOJA?", a: "JÁ VI", b: "NUNCA VI" };
  return { kind: "root", grow: 1, active: 1, n2: 1, question: 0 };
};

// ---------------- plaquinhas
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
export const TAGS: Tag[] = [
  { a: 0.3, b: 3.99, text: () => "SOJA VERDE-CLARINHA", color: "#ffd23a" },
  { a: 4.1, b: 7.78, text: () => "SACO DE UREIA", color: "#ffffff" },
  { a: 7.9, b: 11.04, text: () => "20 DIAS DE SOJA", color: "#ffd23a" },
  { a: 12.6, b: 15.24, text: () => "SOJA FABRICA O N", color: "#9fe07a" },
  { a: 15.4, b: 19.27, text: () => "N₂ DO AR → NÓDULO", color: "#8fd0ff" },
  { a: 22.0, b: 24.94, text: () => "NÓDULO CEDO = FÁBRICA CEDO", color: "#9fe07a" },
  { a: 25.0, b: 27.11, text: () => "UREIA = FÁBRICA DESLIGA", color: "#ff6a4a" },
  { a: 27.2, b: 30.06, text: () => "MARMITA PRONTA", color: "#ffd23a" },
  { a: 32.8, b: 33.9, text: () => "A EMBRAPA MEDIU", color: "#ffd23a" },
  { a: 33.9, b: 37.5, text: () => "15 ENSAIOS · 6 SAFRAS", color: "#ffffff" },
  { a: 37.5, b: 40.15, text: () => "SÓ 2 SUBIRAM · SEM LUCRO", color: "#ff8a6a" },
  { a: 44.35, b: 47.6, text: () => "SIGNUM", color: "#9fe07a" },
  { a: 47.6, b: 50.4, text: () => "NODULAÇÃO PRECOCE", color: "#ff9ab4" },
  { a: 50.4, b: 53.2, text: () => "ATÉ 20 DIAS ANTES", color: "#8fd0ff" },
  { a: 53.3, b: 56.31, text: () => "SAFRA SEGUINTE", color: "#ffd23a" },
  { a: 59.3, b: 61.56, text: () => "MILHO PRECISA DE N", color: "#ffd23a" },
  { a: 61.7, b: 65.6, text: () => "SOJA INOCULADA: SEM N DO SACO", color: "#9fe07a" },
  { a: 65.7, b: 69.47, text: () => "ROSADO = FÁBRICA LIGADA", color: "#ff9ab4" },
  { a: 69.6, b: 72.45, text: () => "COMENTA AÍ", color: "#ffd23a" },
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
