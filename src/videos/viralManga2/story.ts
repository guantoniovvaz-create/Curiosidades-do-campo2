// "MANGA COM LEITE MATA?!" — PILOTO DO VISUAL NOVO (19/12/2026). Mesma história do viralManga com o roteiro reescrito
// (virada: o doutor bebe o resto da jarra) e a cena montada como nas referências: quintal da casa do Zé, planos abertos
// com profundidade, luz que muda (tarde → entardecer → noite de velas → manhã), bonecos iluminados pela luz da cena,
// vizinhos rezando, jarra passando de mão em mão, sem texto grande na tela (só a legenda de 1–2 palavras).
// Tempos: audio_manga2/captions.json (46,2 s).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, LightState } from "../fazenda/farm";

export const FPS = 30, TOTAL_S = 46.16, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const wordT = (w: string, t0 = 0) => (CAPTIONS.find((c) => c.s >= t0 && c.w.toLowerCase().startsWith(w.toLowerCase()))?.s ?? t0);

// ---------------- palco: quintal na frente da varanda da casa do Zé (casa em (9.5, 0, -6.5), girada -0.5)
// coordenadas locais: x = para a direita de quem olha a casa, z = da casa para fora (para a câmera), y = altura
const YAW = -0.5, FRONT = V(Math.sin(YAW), 0, Math.cos(YAW)), RIGHT = V(Math.cos(YAW), 0, -Math.sin(YAW));
export const STAGE = V(9.5, 0, -6.5).addScaledVector(FRONT, 3.9);
export const W = (x: number, y: number, z: number) => STAGE.clone().addScaledVector(RIGHT, x).addScaledVector(FRONT, z).setY(y);
export const STAGE_YAW = YAW;
export const TABLE = { x: 0, z: 0.2, top: 0.74 };

// ---------------- luz
export type LKey = "day" | "golden" | "dusk" | "night" | "morning";
const NIGHT: LightState = { ...LIGHTS.night, top: "#050a1c", hor: "#22305c", fog: "#141f3a", fogN: 18, fogF: 120, sun: "#9ab4ff", sunI: 1.0, sunDir: [-0.5, 0.75, -0.45], hemiS: "#4a5a90", hemiI: 0.55, fillI: 0.05, tint: [0.55, 0.6, 0.85] };
const DUSK: LightState = { ...LIGHTS.dusk, top: "#33306a", hor: "#f08a5a", sunDir: [-0.95, 0.18, -0.2], sunI: 1.5, tint: [0.88, 0.74, 0.74] };
const GOLD: LightState = { ...LIGHTS.golden, sunDir: [-0.8, 0.3, -0.55], sunI: 2.4 };
export const L: Record<LKey, LightState> = { day: { ...LIGHTS.day, sunDir: [0.55, 0.8, 0.35] }, golden: GOLD, dusk: DUSK, night: NIGHT, morning: { ...LIGHTS.morning, sunDir: [0.9, 0.35, 0.3] } };
/** cor da luz nos bonecos (cardShade): tint, chão de sombra, ganho geral, cor do lado escuro */
export const CHARL: Record<LKey, { tint: [number, number, number]; shade: number; gain: number; side: [number, number, number]; grad: number }> = {
  day: { tint: [1, 0.97, 0.95], shade: 0.86, gain: 1.03, side: [0.9, 0.9, 0.98], grad: 0.07 },
  golden: { tint: [1, 0.86, 0.72], shade: 0.8, gain: 1.0, side: [0.78, 0.74, 0.95], grad: 0.09 },
  dusk: { tint: [1, 0.74, 0.62], shade: 0.72, gain: 0.86, side: [0.62, 0.6, 0.9], grad: 0.1 },
  night: { tint: [1, 0.66, 0.4], shade: 0.7, gain: 0.74, side: [0.42, 0.5, 0.95], grad: 0.12 },
  morning: { tint: [1, 0.95, 0.88], shade: 0.84, gain: 1.02, side: [0.86, 0.86, 0.98], grad: 0.08 },
};

// ---------------- elenco
export type Who = "ze" | "tonho" | "gus" | "cida" | "bento" | "lurdes";
export type Emote = "sweat" | "anger" | "sparkle" | "laugh" | "shock" | "zzz";
export type ActorPose = { who: Who; x: number; z: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z" | "G";
  mode?: "stand" | "stroll" | "sit"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number; candle?: boolean };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, facing, expr, ...more });
// marcas no chão (locais)
const ZE = [-0.6, 0.45], TN = [0.62, 0.45], CHAIR = [-1.15, -0.1];

/** câmera em coordenadas locais do palco */
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.8 + u * 0.2;
  return { pos: W(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k)), look: W(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k)), fov: lerp(f0, f1, k), roll };
};
const crash = (c: Cam, t: number, tz: number, f1: number) => { const k = sm((t - tz) / 0.14); c.fov = lerp(c.fov, f1, k); return c; };
/** plano médio (cintura para cima) de um boneco, câmera um pouco abaixo dos olhos, deslizando de lado */
const medium = (x: number, z: number, side: number, dist = 3.3, drift = 0.35) => (u: number) =>
  glide(u, [x + side * 0.7, 1.0, z + dist], [x, 1.02, z], 38, [x + side * (0.7 + drift), 0.98, z + dist - 0.3], [x, 1.04, z], 36);
const face = (x: number, z: number, h = 1.2) => () => W(x, h, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();

export type Seg = { a: number; b: number; light: LKey; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
export const T_BEBEU = wordT("bebeu", 23), T_COPO = wordT("copo", 41), T_PARA2 = wordT("PARA", 42), T_MATA = wordT("MATA", 1);
/** o gancho e o fim usam o mesmo enquadramento (loop): mesa em primeiro plano, de baixo */
const hookCam = (u: number) => glide(u, [-0.3, 0.95, 5.0], [-0.35, 0.95, 0.3], 40, [-0.3, 0.92, 4.5], [-0.3, 0.97, 0.3], 39);
const hookFocus = () => W(ZE[0], 1.15, ZE[1]);
const neighbors = (pray: string): ActorPose[] => [
  on("cida", -2.0, 0.5, 1, pray, { candle: true }), on("bento", 0.8, -0.3, -1, pray, { candle: true }),
  on("lurdes", -0.5, -0.4, -1, pray, { candle: true }), on("tonho", 0.3, 1.1, -1, "nervous", { candle: true, emote: "sweat" })];
const zeChair = (expr: string, more: Partial<ActorPose> = {}) => on("ze", CHAIR[0], CHAIR[1], 0, expr, { mode: "sit", ...more });

export const SEGS: Seg[] = [
  // 01 gancho: o Zé virando a jarra na mesa, o Tonho entrando correndo
  { a: 0, b: 0.95, light: "day", blur: 3, focus: hookFocus, cam: (u) => hookCam(u),
    actors: (t) => { const k = clamp01(t / 0.9); return [on("ze", ZE[0], ZE[1], 1, "smile_closed"),
      on("tonho", lerp(2.4, TN[0], k), lerp(1.1, TN[1], k), -1, "shock", { mode: k < 1 ? "stroll" : "stand", phase: (t * 2.6) % 1, emote: "shock" })]; } },
  // 01 PARA, ZÉ! MANGA COM LEITE MATA! (crash zoom no Tonho)
  { a: 0.95, b: 2.27, light: "day", blur: 9, focus: face(TN[0], TN[1]),
    cam: (u, t) => crash(glide(u, [TN[0] + 0.8, 1.0, TN[1] + 3.0], [TN[0], 1.08, TN[1]], 38, [TN[0] + 0.95, 1.0, TN[1] + 2.7], [TN[0], 1.1, TN[1]], 36), t, T_MATA - 0.05, 22),
    actors: () => [on("tonho", TN[0], TN[1], -1, "shock", { talkExpr: "shock_shut", lip: "N", emote: "shock", take: 1.0 }), on("ze", ZE[0], ZE[1], 1, "smile_closed")] },
  // 02 Mata nada, Tonho. É vitamina! (o Zé baixa a jarra vazia)
  { a: 2.27, b: 4.5, light: "day", blur: 8, focus: face(ZE[0], ZE[1]), cam: medium(ZE[0], ZE[1], -1, 2.0),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", headTilt: -6 }), on("tonho", TN[0], TN[1], -1, "nervous")] },
  // 03 O Zé virou a jarra inteira (jarra vazia na mesa, de baixo)
  { a: 4.5, b: 6.15, light: "day", blur: 6, focus: () => W(TABLE.x - 0.15, TABLE.top + 0.15, TABLE.z),
    cam: (u) => glide(u, [-0.6, 1.0, 1.9], [-0.18, 0.88, 0.22], 34, [-0.5, 0.98, 1.7], [-0.18, 0.9, 0.22], 32),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { emote: "sparkle" }), on("tonho", TN[0], TN[1], -1, "nervous")] },
  // 03 E o Tonho acreditava nessa regra de olho fechado
  { a: 6.15, b: 8.66, light: "day", blur: 8, focus: face(TN[0], TN[1]), cam: medium(TN[0], TN[1], 1, 2.2, 0.5),
    actors: (t) => [on("tonho", TN[0], TN[1], -1, "nervous", { emote: "sweat", headTilt: 4 * Math.sin(t * 4) }), on("ze", ZE[0], ZE[1], 1, "smile")] },
  // 04 Uma hora depois... a vela (entardecer; a chama em primeiro plano)
  { a: 8.66, b: 11.52, light: "dusk", blur: 7, focus: face(TN[0], TN[1]),
    cam: (u) => glide(u, [0.35, 0.95, 2.6], [0.4, 0.95, 0.3], 38, [0.6, 0.95, 2.3], [0.5, 1.0, 0.3], 36),
    actors: () => [on("tonho", TN[0], TN[1] - 0.05, -1, "nervous", { emote: "sweat" }), zeChair("smile_closed")] },
  // 05 De noite, a vizinhança inteira rezando em volta do Zé (grua descendo, lua)
  { a: 11.52, b: 13.3, light: "night", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [1.6, 4.0, 6.6], [-0.6, 0.8, -0.2], 40, [1.1, 2.4, 5.2], [-0.6, 0.9, -0.2], 40),
    actors: (t) => [zeChair("smile_closed", { emote: "zzz" }), ...neighbors(Math.floor(t * 2) % 2 ? "nervous_talk" : "nervous")] },
  // 05 rostos iluminados pelas velas, travelling lateral
  { a: 13.3, b: 15.1, light: "night", blur: 9, focus: face(-2.0, 0.5),
    cam: (u) => glide(u, [-2.7, 1.05, 2.9], [-1.9, 1.0, 0.4], 36, [-0.3, 1.05, 2.9], [0.4, 1.0, -0.2], 36),
    actors: (t) => [zeChair("smile_closed", { emote: "zzz" }), ...neighbors(Math.floor(t * 2.3) % 2 ? "nervous_talk" : "nervous")] },
  // 06 Dá pra rezar mais baixo? Eu tô tentando dormir.
  { a: 15.1, b: 17.95, light: "night", blur: 10, focus: face(CHAIR[0], CHAIR[1], 0.95),
    cam: (u) => glide(u, [CHAIR[0] - 0.55, 1.1, CHAIR[1] + 2.7], [CHAIR[0], 0.85, CHAIR[1]], 36, [CHAIR[0] - 0.7, 1.08, CHAIR[1] + 2.45], [CHAIR[0], 0.86, CHAIR[1]], 34),
    actors: (t) => [zeChair(t < 17.3 ? "stern" : "relief", { talkExpr: t < 17.3 ? "angry_talk" : undefined, lip: "Z" }), ...neighbors("nervous")] },
  // 07 De manhã, o Tonho arrastou o Zé até o Doutor Gustavo (travelling de lado)
  { a: 17.95, b: 20.68, light: "morning", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-2.0, 1.3, 5.6], [-1.5, 0.95, 0.9], 40, [0.9, 1.3, 5.4], [1.2, 0.95, 0.8], 40),
    actors: (t) => { const k = clamp01((t - 17.95) / 2.7); return [
      on("tonho", lerp(-2.2, 0.9, k), 0.9, 1, "nervous", { mode: "stroll", phase: (t * 2.4) % 1, emote: "sweat" }),
      on("ze", lerp(-2.8, 0.1, k), 1.0, 1, "smile_closed", { mode: "stroll", phase: (t * 2.4 + 0.5) % 1, emote: "zzz" }),
      on("gus", 2.3, 0.55, -1, "smile")]; } },
  // 08 Doutor, salva ele! Ele tomou manga com leite!
  { a: 20.68, b: 23.32, light: "morning", blur: 9, focus: face(0.9, 0.9),
    cam: (u, t) => crash(glide(u, [0.2, 1.0, 3.9], [1.3, 1.05, 0.8], 38, [0.15, 1.0, 3.6], [1.3, 1.08, 0.8], 36), t, wordT("tomou", 21) - 0.05, 24),
    actors: () => [on("tonho", 0.9, 0.9, 1, "shock", { talkExpr: "shock_shut", lip: "N", emote: "sweat", take: wordT("salva", 20) }), on("gus", 2.3, 0.55, -1, "smile"), on("ze", 0.1, 1.0, 1, "smile_closed", { emote: "zzz" })] },
  // 09 O doutor olhou a jarra... (de baixo, herói)
  { a: 23.32, b: 24.72, light: "morning", blur: 8, focus: face(2.3, 0.55),
    cam: (u) => glide(u, [1.7, 0.6, 2.9], [2.3, 1.15, 0.55], 38, [1.85, 0.58, 2.6], [2.3, 1.17, 0.55], 36),
    actors: () => [on("gus", 2.3, 0.55, -1, "neutral", { headTilt: -6 })] },
  // 09 ...e bebeu o resto. (o Tonho em primeiro plano, de queixo caído)
  { a: 24.72, b: 25.86, light: "morning", blur: 6, focus: face(2.3, 0.55),
    cam: (u) => glide(u, [0.95, 1.05, 3.3], [2.0, 1.05, 0.55], 38, [1.05, 1.05, 3.1], [2.05, 1.07, 0.55], 36),
    actors: () => [on("gus", 2.3, 0.55, -1, "smile_closed"), on("tonho", 1.35, 1.25, 1, "shock", { emote: "shock", take: T_BEBEU })] },
  // 10 Tonho, isso é vitamina de manga, igual à da padaria.
  { a: 25.86, b: 28.56, light: "morning", blur: 8, focus: face(2.3, 0.55), cam: medium(2.3, 0.55, 1, 2.1, 0.45),
    actors: () => [on("gus", 2.3, 0.55, -1, "smile", { talkExpr: "smile_talk", lip: "G", headTilt: -4 })] },
  // 11 quem passa mal... (os três, a casa ao fundo)
  { a: 28.56, b: 31.45, light: "morning", blur: 3, focus: face(1.45, 0.8),
    cam: (u) => glide(u, [1.75, 1.3, 6.6], [1.45, 0.95, 0.5], 40, [1.35, 1.25, 6.0], [1.45, 0.95, 0.5], 40),
    actors: () => [on("gus", 2.3, 0.55, -1, "smile", { talkExpr: "smile_talk", lip: "G", wave: 0.5 }), on("tonho", 1.45, 0.8, 1, "nervous"), on("ze", 0.65, 0.75, 1, "grin", { emote: "sparkle" })] },
  // 11 O problema é a lactose, não a manga.
  { a: 31.45, b: 33.72, light: "morning", blur: 9, focus: face(2.3, 0.55), cam: medium(2.3, 0.55, -1, 1.8, 0.3),
    actors: () => [on("gus", 2.3, 0.55, -1, "smile", { talkExpr: "smile_talk", lip: "G", headTilt: 5 })] },
  // 12 Então de onde saiu essa história?
  { a: 33.72, b: 35.26, light: "morning", blur: 9, focus: face(1.45, 0.8), cam: medium(1.45, 0.8, 1, 3.0, 0.3),
    actors: () => [on("tonho", 1.45, 0.8, 1, "nervous", { talkExpr: "nervous_talk", lip: "N", headTilt: 8 })] },
  // 13 a versão mais contada... (quadro sépia por cima; aqui o fundo)
  { a: 35.26, b: 40.68, light: "golden", blur: 9, focus: face(2.3, 0.55), cam: medium(2.3, 0.55, -1, 2.0, 0.4),
    actors: () => [on("gus", 2.3, 0.55, -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  // 14 Ah, é? Então me dá um copo, Zé! (o Tonho pega o copo na mesa)
  { a: 40.68, b: 42.76, light: "golden", blur: 7, focus: face(TN[0], TN[1]), cam: medium(TN[0], TN[1], 1, 2.2, 0.4),
    actors: () => [on("tonho", TN[0], TN[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", emote: "sparkle", take: T_COPO })] },
  // 15 PARA, TONHO! (crash zoom no Zé)
  { a: 42.76, b: 44.62, light: "golden", blur: 9, focus: face(ZE[0], ZE[1]),
    cam: (u, t) => crash(glide(u, [ZE[0] - 0.8, 1.0, ZE[1] + 3.0], [ZE[0], 1.08, ZE[1]], 38, [ZE[0] - 0.95, 1.0, ZE[1] + 2.7], [ZE[0], 1.1, ZE[1]], 36), t, T_PARA2 + 0.05, 22),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "shock", { talkExpr: "shock_shut", lip: "Z", emote: "shock", take: T_PARA2 })] },
  // fim = começo: a mesa de baixo, agora o Tonho com o copo na boca (emenda no "PARA, Zé!")
  { a: 44.62, b: TOTAL_S + 0.2, light: "golden", blur: 3, focus: hookFocus, cam: (u) => hookCam(u * 0.7),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "shock", { emote: "shock" }), on("tonho", TN[0], TN[1], -1, "smile_closed")] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
export const lightKeyAt = (t: number) => segAt(t).light;
export const lightAt = (t: number): LightState => L[segAt(t).light];
export const nightAt = (t: number) => { const k = segAt(t).light; return k === "night" ? 1 : k === "dusk" ? 0.3 : 0; };

// ---------------- objetos
/** a jarra de vitamina: onde está (na mão / na boca / na mesa) e quanto tem dentro */
export type Hold = { on: "table" | "hand" | "mouth" | "none"; who?: Who; fill: number };
export const jarAt = (t: number): Hold => {
  if (t < 2.6) return { on: "mouth", who: "ze", fill: 0.6 - 0.5 * clamp01(t / 2.4) };
  if (t < 4.55) return { on: "hand", who: "ze", fill: 0.08 };
  if (t < 17.95) return { on: "table", fill: 0.08 };
  if (t < 23.32) return { on: "hand", who: "tonho", fill: 0.3 };
  if (t < T_BEBEU - 0.05) return { on: "hand", who: "gus", fill: 0.3 };
  if (t < 25.86) return { on: "mouth", who: "gus", fill: 0.3 * (1 - clamp01((t - T_BEBEU) / 0.9)) };
  if (t < 35.26) return { on: "hand", who: "gus", fill: 0.02 };
  return { on: "table", fill: 0.9 };
};
/** o copo do Tonho no fim (o loop): na mesa, depois na mão e na boca dele */
export const glassAt = (t: number): Hold => (t < T_COPO ? { on: "table", fill: 0.9 } : t < 44.62 ? { on: "hand", who: "tonho", fill: 0.9 } : { on: "mouth", who: "tonho", fill: 0.9 });
/** vela da mesa: acesa do entardecer até a manhã */
export const candleAt = (t: number) => (t < 8.9 ? 0 : t < 17.95 ? 1 : 0);
/** cadeira do Zé na varanda (só nas cenas de entardecer/noite) */
export const chairOn = (t: number) => t >= 8.66 && t < 17.95;
export const CHAIR_POS = CHAIR;

// ---------------- quadro sépia "a versão mais contada"
export const SEPIA = { a: 35.26, b: 40.68 };

/** transições e tremores */
export const WHIPS = [0.95, 4.5, 8.66, 11.52, 17.95, 23.32, 28.56, 33.72, 40.68, 42.76, 44.62];
export const SHAKES: [number, number, number][] = [[T_MATA, 0.35, 0.03], [T_BEBEU + 0.1, 0.3, 0.02], [T_PARA2 + 0.05, 0.35, 0.03], [4.75, 0.25, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); } } return [x, y]; };

// ---------------- boca pelo volume da voz
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (Wh: string, f: number) => { for (const m of ML) if (m.who === Wh && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (lip: "N" | "Z" | "G", t: number) => { const f = Math.round(t * FPS), v = level(lip, f), p = level(lip, f - 1); return v > 0.42 || (v > 0.28 && p > 0.42); };
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};
