// "MANGA COM LEITE MATA?!" — 1º vídeo no FORMATO VIRAL (regras de 15/12/2026). Linha do tempo nos tempos da voz
// (audio_manga/captions.json, 36,1 s). Gancho com perigo e pergunta gigante no 1º quadro, corte a cada 1,5–2 s,
// 3 escaladas (1 hora → a noite inteira → 1 semana) com folhinha, ciência em 1 frase + copo gigante + carimbo MITO,
// origem contada como "contam que" (sépia), fim que emenda no começo (mesmo enquadramento do copo).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, LightState, LightKey, groundY, HT } from "../fazenda/farm";

export const FPS = 30, TOTAL_S = 36.12, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["PARA,", "Manga", "leite", "mata!", "Mata", "vitamina", "bebeu.", "hora", "vela.", "vivo,", "noite", "vivo!", "semana", "doutor.", "vitamina.", "aguenta", "escravidão,", "inventaram", "beber", "copo,", "Cuidado,"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
const crash = (c: Cam, t: number, tz: number, f1: number) => { const k = sm((t - tz) / 0.14); c.fov = lerp(c.fov, f1, k); return c; };
export const wordT = (w: string, t0 = 0) => (CAPTIONS.find((c) => c.s >= t0 && c.w.toLowerCase().startsWith(w.toLowerCase()))?.s ?? t0);
const T = (w: string, t0: number, d = 0) => wordT(w, t0) + d;
const gy = (x: number, z: number) => Math.max(groundY(x, z), -0.2);

// ---------------- elenco e cenário (no alto do morrinho, na frente do galinheiro do EP01)
export type Who = "ze" | "tonho" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z" | "G";
  mode?: "stand" | "stroll"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: gy(x, z), facing, expr, ...more });
export const TABLE = { x: 0, z: 1.55, top: 0.74 };
export const GLASS = V(-0.17, HT + TABLE.top, 1.6), MANGA = V(0.14, HT + TABLE.top, 1.52), CANDLE = V(0.3, HT + TABLE.top, 1.66);
const ZE = [-0.66, 2.0], TN = [0.66, 2.0], GU = [1.55, 2.15];

export type Seg = { a: number; b: number; light: LightKey; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
const face = (x: number, z: number, h = 1.45) => () => V(x, gy(x, z) + h, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const close = (x: number, z: number, side: number, crashT?: number, f1 = 24) => (u: number, t: number) => {
  const y = gy(x, z); const c = glide(u, [x + side * 0.45, y + 1.5, z + 1.75], [x, y + 1.45, z], 30, [x + side * 0.35, y + 1.5, z + 1.5], [x, y + 1.46, z], 27);
  return crashT === undefined ? c : crash(c, t, crashT, f1);
};
/** o copo e a manga em cima da mesa (1º e último quadro: o loop) */
const glassCam = (u: number) => glide(u, [0.04, HT + 1.42, 3.95], [0.0, HT + 1.05, 1.5], 42, [0.02, HT + 1.38, 3.6], [0.0, HT + 1.05, 1.5], 40);
const glassFocus = () => V(-0.1, HT + TABLE.top + 0.1, 1.7);
const hookCast = () => [on("ze", -0.36, 1.18, 1, "grin", { wave: 0.6 }), on("tonho", 0.38, 1.18, -1, "shock", { emote: "shock" })];
const bothDay = (t: number, ze: Partial<ActorPose> = {}, tn: Partial<ActorPose> = {}) => [on("ze", ZE[0], ZE[1], 1, "smile", ze), on("tonho", TN[0], TN[1], -1, "nervous", tn)];
void bothDay;

export const T_PARA = 0.15, T_GLUP = 4.7, T_BEBEU = T("Ele", 5), T_HORA = T("Uma", 5.5), T_VELA = T("vela", 7), T_NOITE = T("noite", 10.5), T_SEMANA = T("semana", 15.5);
export const T_VITA = T("vitamina", 19), T_CONTAM = T("Contam", 26), T_COPO = T("copo", 32), T_CUIDADO = T("Cuidado", 33);
export const SEGS: Seg[] = [
  // 01 o copo de leite e a manga: o perigo + a pergunta gigante
  { a: 0, b: 0.8, light: "day", blur: 4, focus: glassFocus, cam: (u) => glassCam(u), actors: hookCast },
  // 01 o Tonho: PARA, ZÉ!
  { a: 0.8, b: 2.15, light: "day", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1, 0.82, 22),
    actors: () => [on("tonho", TN[0], TN[1], -1, "shock", { talkExpr: "shock_shut", lip: "N", emote: "shock", take: 0.85 })] },
  // 02 o Zé: mata nada
  { a: 2.15, b: 3.35, light: "day", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", headTilt: -6 })] },
  // 02 "você já tomou vitamina de manga?" — para quem assiste
  { a: 3.35, b: 4.64, light: "day", blur: 3, focus: face(-0.2, 2.0, 1.2),
    cam: (u) => glide(u, [0.0, HT + 1.45, 6.2], [0, HT + 1.0, 1.9], 42, [0.0, HT + 1.4, 5.5], [0, HT + 1.0, 1.9], 40),
    actors: () => [on("ze", ZE[0], ZE[1], 0, "grin", { talkExpr: "happy_talk", lip: "Z", wave: 0.5 }), on("tonho", TN[0], TN[1], -1, "nervous", { emote: "sweat" })] },
  // GLUP GLUP: o copo esvaziando
  { a: 4.64, b: 5.74, light: "day", blur: 5, focus: glassFocus,
    cam: (u) => glide(u, [-0.32, HT + 1.08, 2.55], [-0.17, HT + TABLE.top + 0.09, 1.6], 30, [-0.28, HT + 1.04, 2.4], [-0.17, HT + TABLE.top + 0.08, 1.6], 26), actors: () => [] },
  // 03 ele bebeu... 1 hora depois
  { a: 5.74, b: 7.25, light: "day", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1, T_BEBEU + 0.3, 23),
    actors: () => [on("tonho", TN[0], TN[1], -1, "shock", { emote: "shock", take: T_BEBEU + 0.3 })] },
  // a vela acesa
  { a: 7.25, b: 9.51, light: "dusk", blur: 4, focus: () => CANDLE.clone().add(V(0, 0.2, 0)),
    cam: (u) => glide(u, [0.55, HT + 1.0, 2.6], [0.3, HT + TABLE.top + 0.2, 1.66], 34, [0.48, HT + 0.98, 2.35], [0.3, HT + TABLE.top + 0.2, 1.66], 30),
    actors: () => [on("tonho", TN[0], TN[1], -1, "nervous", { emote: "sweat" })] },
  // 04 Tô vivo, Tonho.
  { a: 9.51, b: 11.15, light: "dusk", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", emote: t > 9.8 ? "sparkle" : undefined })] },
  // 05 a noite inteira (folhinha), o Tonho de vigia com a vela
  { a: 11.15, b: 12.9, light: "night", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [2.4, HT + 2.2, 6.0], [0, HT + 0.9, 1.8], 44, [1.9, HT + 1.9, 5.2], [0, HT + 0.9, 1.8], 42),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "smile"), on("tonho", TN[0], TN[1], -1, "nervous", { emote: "sweat" })] },
  { a: 12.9, b: 14.4, light: "night", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1),
    actors: (t) => [on("tonho", TN[0], TN[1], -1, "nervous", { talkExpr: "nervous_talk", lip: "N", emote: "sweat", headTilt: 5 * Math.sin(t * 3) })] },
  // 06 Ainda tô vivo!
  { a: 14.4, b: 15.99, light: "night", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1, 14.55, 23),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "laugh", { talkExpr: "happy_talk", lip: "Z", emote: "laugh", take: 14.55 })] },
  // 07 uma semana depois: o Tonho chega puxando o doutor
  { a: 15.99, b: 18.16, light: "morning", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [3.6, HT + 1.6, 5.4], [1.4, HT + 0.95, 2.0], 42, [3.1, HT + 1.5, 4.8], [1.2, HT + 0.95, 2.0], 40),
    actors: (t) => { const k = clamp01((t - 16.1) / 1.8); return [on("ze", ZE[0], ZE[1], 1, "smile"),
      on("tonho", lerp(3.4, TN[0], k), lerp(2.6, TN[1], k), -1, "nervous", { mode: k < 1 ? "stroll" : "stand", phase: (t * 2.2) % 1, emote: "sweat" }),
      on("gus", lerp(4.3, GU[0], k), lerp(2.8, GU[1], k), -1, "smile", { mode: k < 1 ? "stroll" : "stand", phase: (t * 2.2 + 0.5) % 1 })]; } },
  // 08 Doutor, ele tomou manga com leite!
  { a: 18.16, b: 20.49, light: "morning", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1, T("tomou", 17) - 0.05, 23),
    actors: () => [on("tonho", TN[0], TN[1], -1, "shock", { talkExpr: "shock_shut", lip: "N", emote: "sweat", take: T("tomou", 17) })] },
  // 09 o doutor: é vitamina (copo gigante + carimbo MITO)
  { a: 20.49, b: 22.45, light: "morning", blur: 10, focus: face(GU[0], GU[1]), cam: close(GU[0], GU[1], 1),
    actors: () => [on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G", headTilt: -5 })] },
  { a: 22.45, b: 24.72, light: "morning", blur: 3, focus: face(0.4, 2.0, 1.2),
    cam: (u) => glide(u, [0.5, HT + 1.5, 5.9], [0.4, HT + 1.0, 1.9], 44, [0.45, HT + 1.45, 5.2], [0.4, HT + 1.0, 1.9], 42),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { emote: "sparkle" }), on("tonho", TN[0], TN[1], 1, "nervous"), on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G", wave: 0.5 })] },
  // 10 então de onde saiu essa história?
  { a: 24.72, b: 26.46, light: "morning", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1),
    actors: () => [on("tonho", TN[0], TN[1], 1, "nervous", { talkExpr: "nervous_talk", lip: "N", headTilt: 8 })] },
  // 11 contam que... (o quadro sépia por cima; aqui só o fundo)
  { a: 26.46, b: 28.7, light: "golden", blur: 10, focus: face(GU[0], GU[1]), cam: close(GU[0], GU[1], -1), actors: () => [on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  { a: 28.7, b: 31.33, light: "golden", blur: 10, focus: face(GU[0], GU[1]), cam: close(GU[0], GU[1], 1), actors: () => [on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  // 12 Ah, é? Então me dá um copo!
  { a: 31.33, b: 33.4, light: "day", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1, T_COPO - 0.05, 23),
    actors: () => [on("tonho", TN[0], TN[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", emote: "laugh", take: T_COPO })] },
  // 13 Cuidado, Tonho... (o Zé de esperto) → volta no copo, igual ao 1º quadro
  { a: 33.4, b: 35.0, light: "day", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", headTilt: -8, emote: "sparkle" })] },
  { a: 35.0, b: TOTAL_S + 0.2, light: "day", blur: 4, focus: glassFocus, cam: (u) => glassCam(u * 0.6), actors: () => [on("ze", -0.36, 1.18, 1, "grin", { wave: 0.6 }), on("tonho", 0.38, 1.18, -1, "grin")] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- objetos da cena
/** nível do leite no copo (1 cheio, 0 vazio) */
export const milkAt = (t: number) => (t < 4.75 ? 1 : t < 5.6 ? 1 - sm((t - 4.75) / 0.85) : t < 33.4 ? 0.05 : 1);
/** vela: 0 apagada/sem vela; >0 acesa (tamanho) */
export const candleAt = (t: number) => (t < 7.3 || t >= 18.16 ? 0 : t < 15.99 ? 1 : 0.35);



// ---------------- luz
export const lightAt = (t: number): LightState => LIGHTS[segAt(t).light];
export const nightAt = (t: number) => { const k = segAt(t).light; return k === "night" ? 1 : k === "dusk" ? 0.25 : 0; };

// ---------------- textos na tela
export type Tag = { a: number; b: number; text: string; color: string; sub?: string };
export const TAGS: Tag[] = [
  { a: T("Quem", 22) - 0.05, b: 24.72, text: "QUEM PASSA MAL?", color: "#7fd0ff", sub: "quem não aguenta leite (lactose)" },
  { a: T_CONTAM - 0.05, b: 28.7, text: "CONTAM QUE…", color: "#c89a5a", sub: "no tempo da escravidão" },
  { a: 28.7, b: 31.33, text: "PRA NINGUÉM BEBER", color: "#c89a5a", sub: "o leite da fazenda" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
export const CALS: Tag[] = [
  { a: T_HORA - 0.05, b: 7.6, text: "1 HORA DEPOIS", color: "#e8733a" },
  { a: T_NOITE - 0.25, b: 12.9, text: "A NOITE INTEIRA", color: "#2a3a6a" },
  { a: T_SEMANA - 0.4, b: 17.6, text: "1 SEMANA DEPOIS", color: "#2f6b45" },
];
/** pergunta gigante (1º quadro e de novo no fim, para o loop) */
export const QUESTION = { text: ["MANGA COM", "LEITE MATA?!"], spans: [[0, 2.15], [35.0, TOTAL_S + 1]] as [number, number][] };
/** onomatopeias escritas */
export type Ono = { a: number; d: number; text: string; x: number; y: number; rot: number; color: string; size: number };
export const ONOS: Ono[] = [
  { a: 0.85, d: 1.1, text: "PARA!", x: 0.24, y: 0.47, rot: -10, color: "#ff4a3a", size: 150 },
  { a: 4.75, d: 0.5, text: "GLUP!", x: 0.3, y: 0.28, rot: -10, color: "#ffffff", size: 130 },
  { a: 5.15, d: 0.55, text: "GLUP!", x: 0.68, y: 0.38, rot: 9, color: "#ffffff", size: 140 },
  { a: 7.4, d: 0.8, text: "FSSS…", x: 0.66, y: 0.25, rot: 6, color: "#ffd23a", size: 110 },
  { a: 11.3, d: 1.4, text: "TIC… TAC…", x: 0.5, y: 0.42, rot: -4, color: "#cfe0ff", size: 100 },
  { a: 14.55, d: 0.8, text: "VIVO!", x: 0.72, y: 0.22, rot: 8, color: "#9be35a", size: 120 },
  { a: T_COPO + 0.1, d: 0.9, text: "SLURP?", x: 0.3, y: 0.24, rot: -8, color: "#ffd23a", size: 110 },
];
/** copo gigante de vitamina + carimbo MITO */
export const VITA = { a: T_VITA - 0.1, b: 22.45, stamp: T_VITA + 0.35 };
/** quadro sépia "contam que" (latão de leite com cadeado) */
export const SEPIA = { a: T_CONTAM - 0.1, b: 31.33 };

/** transições e tremores */
export const WHIPS = [0.8, 4.64, 7.25, 11.15, 15.99, 20.49, 24.72, 31.33, 35.0];
export const SHAKES: [number, number, number][] = [[0.85, 0.35, 0.03], [T_BEBEU + 0.3, 0.3, 0.02], [14.55, 0.25, 0.015], [VITA.stamp, 0.3, 0.025], [T_COPO, 0.25, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); } } return [x, y]; };

// ---------------- boca pelo volume da voz
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (W: string, f: number) => { for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (lip: "N" | "Z" | "G", t: number) => { const f = Math.round(t * FPS), v = level(lip, f), p = level(lip, f - 1); return v > 0.42 || (v > 0.28 && p > 0.42); };
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};
