// "Agouro ou ajuda?" (Causos do Zé — formato "teimoso que tinha razão", teste 11/12/2026). Linha do tempo nos tempos
// da voz (audio_causo_coruja/captions.json, 88,1 s). Narrador conta; as falas do Tonho saem na voz do narrador (a boca
// do boneco acompanha o volume do narrador); só o fecho é do Zé. Muito plano aberto de corpo inteiro com ação, saltos
// de tempo visíveis ("UMA SEMANA DEPOIS", "4 MESES DEPOIS"), noite/dia, e a ciência vira a virada da história.
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, mixLight, LightState, Bill, ZP, TP, HOUSE, ZP_FRONT, TP_FRONT, OWLBOX, HOLE, ROAD_Z, INT_Z, INT_T, ladderZ } from "./world";

export const FPS = 30, TOTAL_S = 88.7, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["casinha", "assombração", "sacos.", "ratoeira,", "veneno", "gordo.", "suindara.", "rasga-mortalha.", "morrer.", "grito.", "filhotes.", "agouro", "algodão", "colheita.", "sabugo,", "inteiro.", "rato.", "setenta", "roedores", "mil", "ratos!"];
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
const A = (p: THREE.Vector3, dx: number, dy: number, dz: number) => [p.x + dx, p.y + dy, p.z + dz];

// ---------------- elenco
export type Who = "ze" | "tonho" | "v1" | "v2";
export type Emote = "sweat" | "steam" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z";
  mode?: "stand" | "sit" | "stroll"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number; hammer?: number; hatOff?: boolean; cotton?: boolean;
  /** boneco de perfil subindo a escada (bodySide "climb"); com hammer, martelando lá em cima */
  side?: boolean };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: 0, facing, expr, ...more });

/** marcas */
const LAD = [-1.45, -0.62];                     // Zé na escada (y = altura do degrau)
const ZY = [-0.9, 0.7], TY = [TP.x - 1.0, TP_FRONT + 1.1];
const FZ = [0.95, 0.5], FT = [2.25, 0.45];      // conversa na cerca
const BLESS = [2.15, 1.6];
const PORCH = [HOUSE.x + 1.2, HOUSE.z + 4.0];
/** golpes do martelo: 0 erguido .. 1 batido */
const hammerAt = (t: number) => { const k = (t * 3.2) % 1; return k < 0.55 ? 0 : k < 0.7 ? (k - 0.55) / 0.15 : 1 - (k - 0.7) / 0.3; };
export const HITS = (a: number, b: number) => { const out: number[] = []; for (let n = Math.ceil(a * 3.2); n / 3.2 < b; n++) out.push(n / 3.2 + 0.7 / 3.2); return out.filter((x) => x >= a && x < b); };

export type LightKey = "day" | "golden" | "dusk" | "night";
export type Seg = { a: number; b: number; light: LightKey; int?: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const PERCH = V(HOLE.x, OWLBOX.y - 0.185, OWLBOX.z + 0.22); // pés da coruja em cima da tábua do poleiro
/** Zé de perfil na escada: pés nos degraus (degrau a cada 0,287 m na vertical), mãos no montante; martelando no topo */
const LAD_TOP = 0.526;
const zeLadder = (t: number, y = LAD_TOP, ham = true, phase?: number) =>
  on("ze", OWLBOX.x, ladderZ(y) + 0.07, 1, "stern", { y, phase, side: true, hammer: ham ? hammerAt(t) : undefined });
/** subida: a fase anda 0,72 ciclo/s (meio ciclo = um degrau) e a altura sai da MESMA fase arredondada, para o pé não escorregar */
const zeClimb = (t: number) => { const p = Math.round(Math.min(1, Math.max(0, (t - 16.72) * 0.72)) * 16) / 16;
  return p >= 1 ? zeLadder(t, LAD_TOP, false) : zeLadder(t, Math.max(0, 0.574 * p - 0.05), false, p); };

export const SEGS: Seg[] = [
  // ---- L01 gancho: o Zé pregando a casinha... e a assombração
  { a: 0, b: 1.8, light: "day", blur: 4, focus: () => V(OWLBOX.x, 1.9, ladderZ(1.9) + 0.07),
    cam: (u) => glide(u, [1.05, 1.75, 0.85], [-1.9, 1.75, -0.95], 40, [0.65, 1.8, 0.6], [-1.9, 1.8, -0.95], 36),
    actors: (t) => [zeLadder(t)] },
  { a: 1.8, b: 3.1, light: "day", blur: 3, focus: () => V(OWLBOX.x + 0.3, 1.9, -0.9),
    cam: (u) => glide(u, [0.35, 2.0, -0.45], [-1.9, 1.9, -0.95], 36, [0.15, 2.05, -0.55], [-1.9, 1.92, -0.95], 33),
    actors: (t) => [zeLadder(t)] },
  { a: 3.1, b: 5.59, light: "night", blur: 5, focus: () => HOLE.clone(),
    cam: (u, t) => crash(glide(u, A(HOLE, 0.35, -0.1, 1.6), [HOLE.x, HOLE.y, HOLE.z], 34, A(HOLE, 0.18, -0.05, 1.0), [HOLE.x, HOLE.y, HOLE.z], 30), t, wordT("assombra") + 0.05, 16),
    actors: () => [] },
  // ---- L02 "Veja bem": o paiol e o milho; de noite, alguém rói os sacos
  { a: 5.59, b: 7.0, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-1.0, 5.2, 11.5], [-3.5, 1.2, -2.5], 44, [-1.6, 3.2, 8.6], [-3.6, 1.2, -2.6], 42),
    actors: () => [on("ze", ZY[0], ZY[1], -1, "smile")] },
  { a: 7.0, b: 9.4, light: "day", int: 1, blur: 4, focus: () => V(INT_Z.x - 0.8, 0.5, INT_Z.z - 1.4),
    cam: (u) => glide(u, A(INT_Z, 1.9, 1.1, 2.2), A(INT_Z, -0.6, 0.45, -1.4), 44, A(INT_Z, -0.4, 0.9, 2.0), A(INT_Z, -1.4, 0.45, -1.4), 42),
    actors: () => [] },
  { a: 9.4, b: 11.72, light: "night", int: 0.3, blur: 5, focus: () => V(INT_Z.x - 0.6, 0.5, INT_Z.z - 1.0),
    cam: (u, t) => crash(glide(u, A(INT_Z, 0.6, 0.55, 1.4), A(INT_Z, -0.6, 0.45, -1.2), 42, A(INT_Z, 0.2, 0.5, 0.9), A(INT_Z, -0.7, 0.45, -1.2), 38), t, wordT("roía") - 0.05, 30),
    actors: () => [] },
  // ---- L03 o Tonho: ratoeira, veneno e gato gordo
  { a: 11.72, b: 14.25, light: "day", blur: 3, focus: () => V(TY[0], 1.2, TY[1]),
    cam: (u) => glide(u, [TP.x + 1.6, 1.3, TP_FRONT + 5.8], [TP.x - 0.4, 1.0, TP_FRONT], 44, [TP.x + 1.0, 1.25, TP_FRONT + 4.6], [TP.x - 0.6, 1.0, TP_FRONT], 40),
    actors: (t) => [on("tonho", TY[0], TY[1], -1, t < 13 ? "stern" : "grin", { take: 13.0 })] },
  { a: 14.25, b: 15.62, light: "day", blur: 5, focus: () => V(TP.x - 0.3, 0.05, TP_FRONT + 0.48),
    cam: (u, t) => crash(glide(u, [TP.x - 0.1, 0.42, TP_FRONT + 1.45], [TP.x - 0.35, 0.05, TP_FRONT + 0.45], 44, [TP.x - 0.25, 0.32, TP_FRONT + 1.15], [TP.x - 0.25, 0.06, TP_FRONT + 0.47], 40), t, wordT("veneno", 14) - 0.03, 30),
    actors: () => [] },
  { a: 15.62, b: 16.62, light: "day", blur: 6, focus: () => V(TP.x + 0.5, 0.3, TP_FRONT + 0.75),
    cam: (u) => glide(u, [TP.x + 0.6, 0.45, TP_FRONT + 2.2], [TP.x + 0.5, 0.3, TP_FRONT + 0.75], 34, [TP.x + 0.58, 0.42, TP_FRONT + 1.85], [TP.x + 0.5, 0.3, TP_FRONT + 0.75], 30),
    actors: () => [] },
  // ---- L04 o Zé sobe e prega a casinha
  { a: 16.62, b: 18.3, light: "day", blur: 3, focus: () => V(OWLBOX.x, 1.3, ladderZ(1.3) + 0.07),
    cam: (u) => glide(u, [1.35, 1.15, 0.45], [-1.9, 1.0, -0.85], 42, [1.1, 1.45, 0.3], [-1.9, 1.45, -0.9], 40),
    actors: (t) => [zeClimb(t)] },
  { a: 18.3, b: 19.45, light: "day", blur: 3, focus: () => V(OWLBOX.x + 0.3, 1.9, -0.9),
    cam: (u) => glide(u, [0.45, 1.95, -0.35], [-1.9, 1.9, -0.95], 37, [0.25, 2.0, -0.5], [-1.9, 1.92, -0.95], 34),
    actors: (t) => [zeLadder(t)] },
  { a: 19.45, b: 21.07, light: "day", blur: 3, focus: lookPt,
    cam: (u) => glide(u, A(HOLE, 0.0, 0.05, 0.75), [HOLE.x, HOLE.y, HOLE.z], 38, A(HOLE, -0.2, 0.1, 0.4), [HOLE.x - 6, 0.6, HOLE.z + 16], 46),
    actors: () => [] },
  // ---- L05 uma semana depois: chega a suindara
  { a: 21.07, b: 23.25, light: "dusk", blur: 3, focus: (t) => owlAt(t)?.p ?? HOLE.clone(),
    cam: (u, t) => { const c = glide(u, [1.8, 1.0, 4.6], [-1.6, 1.9, -0.9], 46, [1.2, 1.1, 3.8], [-1.8, 1.95, -0.9], 42); const o = owlAt(t); if (o) c.look.lerp(o.p, 0.75); return c; },
    actors: () => [] },
  { a: 23.25, b: 25.45, light: "dusk", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.32),
    cam: (u) => glide(u, A(PERCH, 0.25, 0.3, 1.35), A(PERCH, 0, 0.3, 0), 34, A(PERCH, 0.12, 0.32, 0.95), A(PERCH, 0, 0.32, 0), 30),
    actors: () => [] },
  { a: 25.45, b: 26.5, light: "dusk", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.38),
    cam: (u) => glide(u, A(PERCH, -0.2, 0.36, 0.8), A(PERCH, 0, 0.38, 0), 30, A(PERCH, -0.16, 0.37, 0.7), A(PERCH, 0, 0.38, 0), 28),
    actors: () => [] },
  // ---- L06 a vila: "rasga-mortalha"
  { a: 26.5, b: 28.45, light: "day", blur: 4, focus: () => V(-4.4, 1.4, 4.3),
    cam: (u) => glide(u, [-2.6, 1.5, 8.2], [-4.4, 1.2, 4.3], 42, [-3.0, 1.45, 7.4], [-4.5, 1.25, 4.3], 38),
    actors: () => [on("v1", -4.9, 4.3, 1, "nervous", { talkExpr: "nervous_talk", lip: "N" }), on("v2", -4.0, 4.45, -1, "stern")] },
  { a: 28.45, b: 30.0, light: "day", blur: 9, focus: face(-4.9, 4.3),
    cam: (u, t) => crash(glide(u, [-4.55, 1.5, 6.0], [-4.9, 1.45, 4.3], 32, [-4.6, 1.5, 5.75], [-4.9, 1.45, 4.3], 30), t, wordT("rasga", 28) - 0.04, 24),
    actors: (t) => [on("v1", -4.9, 4.3, 1, t < 28.9 ? "nervous" : "shock", { emote: t > 28.9 ? "shock" : undefined, take: 28.9 })] },
  // ---- L07 a lenda: grita em cima da casa, alguém morre
  { a: 30.0, b: 33.62, light: "night", blur: 3, focus: () => V(HOUSE.x, 3.2, HOUSE.z),
    cam: (u) => glide(u, [HOUSE.x - 1.5, 0.9, HOUSE.z + 12.5], [HOUSE.x, 3.6, HOUSE.z], 42, [HOUSE.x + 0.1, 3.2, HOUSE.z + 5.6], [HOUSE.x + 0.4, 4.35, HOUSE.z], 26), // empurra até a coruja no telhado
    actors: () => [] },
  // ---- L08 o Tonho benze a cerca; as vizinhas mudam de calçada
  { a: 33.62, b: 35.35, light: "day", blur: 4, focus: face(BLESS[0], BLESS[1], 1.3),
    cam: (u) => glide(u, [4.2, 1.35, 4.6], [BLESS[0] - 0.2, 1.1, BLESS[1]], 40, [3.7, 1.35, 4.0], [BLESS[0] - 0.2, 1.15, BLESS[1]], 36),
    actors: (t) => [on("tonho", BLESS[0], BLESS[1], -1, "nervous", { wave: Math.sin(t * 9) })] },
  { a: 35.35, b: 39.0, light: "day", blur: 2, focus: lookPt,
    cam: (u, t) => { const x = -8.5 + (t - 35.35) * 1.55 + 0.2; return { pos: V(x - 0.6, 2.4, 8.4), look: V(x, 0.8, 3.4), fov: 44 }; },
    actors: (t) => { const x = -8.5 + (t - 35.35) * 1.55, dz = sm((x + 5.5) / 1.6) - sm((x - 0.5) / 1.6);
      return [on("v1", x, ROAD_Z - 0.3 + dz * 0.95, 1, "nervous", { mode: "stroll", phase: (t * 1.4) % 1 }), on("v2", x - 0.75, ROAD_Z - 0.1 + dz * 0.95, 1, "nervous", { mode: "stroll", phase: (t * 1.4 + 0.3) % 1 })]; } },
  // ---- L09 meia-noite: o grito
  { a: 39.0, b: 40.95, light: "night", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [1.5, 1.2, 7.5], [-2.4, 1.8, -1.2], 44, [0.8, 1.3, 6.2], [-2.2, 1.9, -1.2], 40),
    actors: () => [] },
  { a: 40.95, b: 43.4, light: "night", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.35),
    cam: (u, t) => crash(glide(u, A(PERCH, 0.15, 0.25, 1.2), A(PERCH, 0, 0.32, 0), 34, A(PERCH, 0.1, 0.28, 1.0), A(PERCH, 0, 0.34, 0), 32), t, 41.0, 24),
    actors: () => [] },
  // ---- L10 os filhotes
  { a: 43.4, b: 45.0, light: "day", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.1),
    cam: (u) => glide(u, A(PERCH, -0.1, 0.05, 1.5), A(PERCH, 0, 0.02, 0), 34, A(PERCH, -0.05, 0.05, 1.25), A(PERCH, 0, 0.02, 0), 32),
    actors: () => [] },
  { a: 45.0, b: 47.95, light: "night", blur: 3, focus: () => PERCH.clone().setY(PERCH.y + 0.15),
    cam: (u) => glide(u, [0.2, 1.8, 1.6], [-2.7, 1.7, -1.3], 42, [-0.2, 1.9, 1.2], [-2.9, 1.75, -1.4], 40),
    actors: () => [] },
  // ---- L11 o Tonho ri
  { a: 47.95, b: 49.0, light: "day", blur: 3, focus: () => V(1.6, 1.3, 0.5),
    cam: (u) => glide(u, [1.15, 1.5, 6.0], [1.6, 1.05, 0.4], 42, [1.2, 1.45, 5.5], [1.6, 1.05, 0.4], 40),
    actors: (t) => [on("ze", FZ[0], FZ[1], 1, "stern"), on("tonho", FT[0], FT[1], -1, "laugh", { emote: t > 48.4 ? "laugh" : undefined, take: 48.4 })] },
  { a: 49.0, b: 52.0, light: "day", blur: 10, focus: face(FT[0], FT[1]),
    cam: (u) => glide(u, [FT[0] + 0.45, 1.5, FT[1] + 1.75], [FT[0], 1.45, FT[1]], 30, [FT[0] + 0.35, 1.5, FT[1] + 1.5], [FT[0], 1.46, FT[1]], 27),
    actors: () => [on("tonho", FT[0], FT[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", emote: "laugh" })] },
  // ---- L12 o Zé não tira a casinha; dorme com algodão no ouvido
  { a: 52.0, b: 53.5, light: "day", blur: 9, focus: face(ZY[0], ZY[1]),
    cam: (u) => glide(u, [ZY[0] + 0.5, 1.05, ZY[1] + 1.7], [ZY[0], 1.6, ZY[1]], 34, [ZY[0] + 0.45, 1.0, ZY[1] + 1.5], [ZY[0], 1.62, ZY[1]], 32),
    actors: () => [on("ze", ZY[0], ZY[1], -1, "stern", { headTilt: -6 })] },
  { a: 53.5, b: 55.86, light: "night", blur: 9, focus: face(PORCH[0], PORCH[1], 1.15),
    cam: (u) => glide(u, [PORCH[0] + 0.4, 1.2, PORCH[1] + 1.8], [PORCH[0], 1.18, PORCH[1]], 32, [PORCH[0] + 0.3, 1.2, PORCH[1] + 1.55], [PORCH[0], 1.18, PORCH[1]], 30),
    actors: (t) => [on("ze", PORCH[0], PORCH[1], 0, "smile_closed", { mode: "sit", y: 0.14, cotton: t > wordT("algod", 53) - 0.1, headTilt: 8 })] },
  // ---- L13 quatro meses depois: a colheita do Tonho
  { a: 55.86, b: 57.55, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [2.0, 7.5, 13.0], [0, 1.0, -8], 46, [1.5, 3.2, 9.0], [1.0, 1.0, -5], 44),
    actors: () => [] },
  { a: 57.55, b: 59.4, light: "golden", blur: 3, focus: () => V(TP.x - 0.2, 1.2, TP_FRONT + 0.6),
    cam: (u) => glide(u, [TP.x + 1.2, 1.3, TP_FRONT + 4.6], [TP.x - 0.1, 1.1, TP_FRONT], 42, [TP.x + 0.9, 1.25, TP_FRONT + 3.8], [TP.x - 0.1, 1.1, TP_FRONT], 40),
    actors: (t) => [on("tonho", TP.x - 0.15, TP_FRONT + 0.6, 1, t < 58.6 ? "grin" : "shock", { take: 58.6, emote: t > 58.6 ? "shock" : undefined })] },
  { a: 59.4, b: 62.2, light: "golden", int: 0.6, blur: 4, focus: () => V(INT_T.x + 0.3, 0.2, INT_T.z + 0.2),
    cam: (u, t) => crash(glide(u, A(INT_T, 1.2, 0.5, 2.4), A(INT_T, 0.2, 0.15, 0), 46, A(INT_T, 0.3, 0.42, 1.7), A(INT_T, -0.3, 0.15, -0.2), 42), t, wordT("rato", 60) - 0.04, 32),
    actors: () => [] },
  { a: 62.2, b: 65.2, light: "golden", int: 0.6, blur: 5, focus: () => V(INT_T.x + 0.42, 0.45, INT_T.z - 0.62),
    cam: (u) => glide(u, A(INT_T, 1.2, 0.95, 1.6), A(INT_T, 0.42, 0.42, -0.62), 38, A(INT_T, 1.0, 0.9, 1.3), A(INT_T, 0.42, 0.42, -0.62), 34),
    actors: () => [] },
  // ---- L14 o paiol do Zé: saco inteiro, nenhum rato
  { a: 65.2, b: 66.55, light: "golden", blur: 3, focus: () => V(ZP.x + 0.9, 1.2, ZP_FRONT + 0.6),
    cam: (u) => glide(u, [ZP.x + 2.6, 1.3, ZP_FRONT + 4.6], [ZP.x + 0.4, 1.1, ZP_FRONT], 42, [ZP.x + 2.2, 1.3, ZP_FRONT + 3.8], [ZP.x + 0.4, 1.1, ZP_FRONT], 40),
    actors: (t) => [on("tonho", ZP.x + 0.9 - 0.3 * sm((t - 65.2) / 1.2), ZP_FRONT + 0.6, -1, "nervous", { mode: "stroll", phase: (t * 1.4) % 1 })] },
  { a: 66.55, b: 69.0, light: "golden", int: 1, blur: 4, focus: (t) => t < 67.9 ? V(INT_Z.x - 0.6, 0.5, INT_Z.z - 1.4) : V(INT_Z.x + 1.5, 1.4, INT_Z.z + 1.0),
    cam: (u) => glide(u, A(INT_Z, 2.6, 1.3, 3.4), A(INT_Z, -0.2, 0.6, -1.2), 46, A(INT_Z, 2.3, 1.3, 3.0), A(INT_Z, 0.4, 0.8, -0.6), 46),
    actors: (t) => [on("tonho", INT_Z.x + 1.5, INT_Z.z + 1.0, -1, t < wordT("nenhum", 66) ? "nervous" : "shock", { take: wordT("nenhum", 66), emote: t > wordT("nenhum", 66) ? "shock" : undefined })] },
  // ---- L15 quem trabalhou: a rasga-mortalha caçando de noite
  { a: 69.0, b: 70.9, light: "night", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.3),
    cam: (u) => glide(u, A(PERCH, 0.6, -0.9, 2.6), A(PERCH, 0, 0.25, 0), 36, A(PERCH, 0.4, -0.75, 2.0), A(PERCH, 0, 0.28, 0), 32),
    actors: () => [] },
  { a: 70.9, b: 73.05, light: "night", blur: 2, focus: (t) => owlAt(t)?.p ?? V(0, 0.3, 1.5),
    cam: (u, t) => { const c = glide(u, [3.0, 2.6, 6.2], [0.2, 0.6, 1.3], 48, [2.6, 2.8, 5.4], [-0.6, 1.0, 0.4], 46); const o = owlAt(t); if (o) c.look.lerp(o.p, 0.7); return c; },
    actors: () => [] },
  { a: 73.05, b: 76.3, light: "night", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.15),
    cam: (u) => glide(u, A(PERCH, 0.55, 0.05, 1.9), A(PERCH, 0, 0.06, 0), 38, A(PERCH, 0.4, 0.06, 1.6), A(PERCH, 0, 0.06, 0), 36),
    actors: () => [] },
  // ---- L16 a pesquisa: uma família, mais de 3 mil por ano
  { a: 76.3, b: 78.45, light: "night", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-1.0, 1.0, 7.0], [-2.0, 2.6, -1.5], 52, [-1.2, 1.1, 6.4], [-2.0, 2.7, -1.5], 50),
    actors: () => [] },
  { a: 78.45, b: 80.75, light: "night", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.2),
    cam: (u) => glide(u, A(PERCH, 0.2, 0.1, 2.0), A(PERCH, -0.15, 0.08, 0), 40, A(PERCH, 0.15, 0.1, 1.7), A(PERCH, -0.15, 0.08, 0), 38),
    actors: () => [] },
  // ---- L17 o Tonho tira o chapéu
  { a: 80.75, b: 82.6, light: "golden", blur: 3, focus: () => V(1.6, 1.3, 0.5),
    cam: (u) => glide(u, [1.1, 1.5, 6.0], [1.6, 1.05, 0.4], 42, [1.15, 1.45, 5.5], [1.6, 1.05, 0.4], 40),
    actors: (t) => [on("ze", FZ[0], FZ[1], 1, "smile"), on("tonho", FT[0], FT[1], -1, "nervous", { hatOff: t > wordT("chap", 80) - 0.1, take: wordT("chap", 80) - 0.1 })] },
  { a: 82.6, b: 84.6, light: "golden", blur: 10, focus: face(FT[0], FT[1]),
    cam: (u) => glide(u, [FT[0] - 0.2, 1.48, FT[1] + 1.75], [FT[0], 1.45, FT[1]], 30, [FT[0] - 0.15, 1.48, FT[1] + 1.5], [FT[0], 1.46, FT[1]], 27),
    actors: () => [on("tonho", FT[0], FT[1], -1, "nervous", { talkExpr: "nervous_talk", lip: "N", hatOff: true, emote: "sweat" })] },
  // ---- L18 o fecho do Zé
  { a: 84.6, b: wordT("pros", 86) - 0.06, light: "golden", blur: 10, focus: face(FZ[0], FZ[1]),
    cam: (u) => glide(u, [FZ[0] + 0.3, 1.5, FZ[1] + 1.7], [FZ[0], 1.45, FZ[1]], 30, [FZ[0] + 0.24, 1.5, FZ[1] + 1.45], [FZ[0], 1.46, FZ[1]], 27),
    actors: () => [on("ze", FZ[0], FZ[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z" })] },
  { a: wordT("pros", 86) - 0.06, b: TOTAL_S + 0.2, light: "golden", blur: 4, focus: () => PERCH.clone().setY(PERCH.y + 0.3),
    cam: (u, t) => crash(glide(u, A(PERCH, 0.1, 0.3, 1.1), A(PERCH, 0, 0.3, 0), 34, A(PERCH, 0.08, 0.3, 0.95), A(PERCH, 0, 0.31, 0), 32), t, wordT("pros", 86) - 0.02, 26),
    actors: () => [] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- a coruja, os filhotes e os ratos
const fly = (t: number) => (Math.floor(t * 8) % 2 ? 3 : 4);
type OwlPose = { p: THREE.Vector3; f: number; s: number; flip?: boolean };
const perch = (f: number, s = 0.6): OwlPose => ({ p: PERCH.clone(), f, s });
const path = (t: number, a: number, b: number, p0: number[], p1: number[], arc: number, f?: number, s = 0.75): OwlPose => {
  const k = sm((t - a) / (b - a)); const p = lv(p0, p1, k); p.y += Math.sin(k * Math.PI) * arc; return { p, f: f ?? fly(t), s, flip: p1[0] < p0[0] };
};
const PA = [PERCH.x, PERCH.y, PERCH.z];
export const owlAt = (t: number): OwlPose | null => {
  if (t >= 3.1 && t < 5.59) return t > wordT("assombra") + 0.05 ? { p: V(HOLE.x, HOLE.y - 0.414 * 0.62 * 0.4, HOLE.z + 0.012), f: 6, s: 0.4 } : null;
  if (t >= 21.07 && t < 23.25) return t < 22.95 ? path(t, 21.07, 22.95, [0.4, 3.0, 0.6], PA, 0.3) : perch(0);
  if (t >= 23.25 && t < 26.5) return perch(t > 25.2 && t < 25.45 ? 1 : t > 25.45 ? (t > 26.0 ? 1 : 0) : 0);
  if (t >= 30.0 && t < 33.62) return { p: V(HOUSE.x + 0.4, 4.24, HOUSE.z) /* pés em cima da cumeeira (4,2), não dentro do telhado */, f: t > wordT("grita", 30) && t < wordT("grita", 30) + 1.0 ? 2 : 0, s: 1.0 };
  if (t >= 39.0 && t < 43.4) return perch(t > wordT("grito", 39) - 0.05 ? 2 : 0);
  if (t >= 43.4 && t < 47.95) return t < 45 ? null : perch(0);
  if (t >= 69.0 && t < 70.9) return perch(Math.floor(t * 0.9) % 3 === 2 ? 1 : 0);
  if (t >= 70.9 && t < 73.05) { const g = 71.75; return t < g ? path(t, 70.9, g, [-1.8, 2.2, -0.4], [0.9, 0.15, 1.6], 0.1) : path(t, g, 73.05, [0.9, 0.15, 1.6], [-0.4, 2.6, -0.2], 0.2, fly(t) === 3 ? 5 : 5); }
  if (t >= 73.05 && t < 76.3) return t < 73.9 ? path(t, 73.05, 73.9, [PERCH.x + 1.4, PERCH.y + 0.8, PERCH.z + 0.8], PA, 0.1, 5) : perch(5 === 5 && t < 74.6 ? 0 : 0);
  if (t >= 76.3 && t < 78.45) { const k = ((t - 76.3) / 1.05) % 1, out = Math.floor((t - 76.3) / 1.05) % 2 === 0; const far = [3.4, 4.6, 1.6]; /* sai pela frente e por cima, sem atravessar o paiol */
    return out ? path(76.3 + k, 76.3, 77.3, PA, far, 0.4, undefined, 1.1) : path(76.3 + k, 76.3, 77.3, far, PA, 0.4, 5, 1.1); }
  if (t >= 78.45 && t < 80.75) return perch(0);
  if (t >= wordT("pros", 86) - 0.06) return perch(t > 87.55 && t < 87.8 ? 1 : 0);
  return null;
};
export const owl2At = (t: number): OwlPose | null => {
  if (t >= 76.3 && t < 78.45) { const k = ((t - 76.8) / 1.05 + 10) % 1, out = Math.floor((t - 76.8) / 1.05 + 10) % 2 === 0; const far = [-6.6, 4.8, 1.2];
    return out ? path(76.3 + k, 76.3, 77.3, PA, far, 0.5, undefined, 1.1) : path(76.3 + k, 76.3, 77.3, far, PA, 0.5, 5, 1.1); }
  if (t >= 78.45 && t < 80.75) return { p: PERCH.clone().add(V(-0.36, 0.06, -0.02)), f: Math.floor(t) % 3 === 1 ? 1 : 0, s: 0.72 };
  return null;
};
export const chicksAt = (t: number) => (t >= 43.4 && t < 47.95) || (t >= 73.05 && t < 76.3) || (t >= 78.45 && t < 80.75) ? 5 : 0;
export const hissAt = (t: number) => (t >= 45 && t < 47.95) || (t >= 73.9 && t < 76.3);
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const ratsAt = (t: number): Bill[] => {
  const out: Bill[] = [];
  if (t >= 9.4 && t < 11.72) { // ratos roendo os sacos do Zé, de noite
    for (let i = 0; i < 6; i++) { const run = i >= 4, x = INT_Z.x - 2.2 + i * 0.6 + (run ? ((t - 9.4) * 0.9 * (i % 2 ? 1 : -1)) : 0);
      out.push({ x, y: run ? 0 : 0.42 + (i % 2) * 0.12, z: INT_Z.z - 1.55 + (run ? 0.9 : 0.3), f: run ? Math.floor(t * 10 + i) % 2 : 2, s: 0.9, flip: run && i % 2 === 0 }); } }
  if (t >= 59.4 && t < 65.2) { // a festa dos ratos no paiol do Tonho
    for (let i = 0; i < 22; i++) { const sp = 0.6 + rr(i) * 0.8, dir = rr(i + 3) > 0.5 ? 1 : -1, pause = i % 5 === 0;
      const x = INT_T.x - 2.6 + (((rr(i + 7) * 5.2 + (pause ? 0 : dir * t * sp)) % 5.2) + 5.2) % 5.2, z = INT_T.z - 1.4 + rr(i + 9) * 2.6;
      out.push({ x, y: 0, z, f: pause ? 2 : Math.floor(t * 10 + i) % 2, s: 0.8 + rr(i + 11) * 0.3, flip: !pause && dir < 0 }); }
    out.push({ x: INT_T.x + 0.1, y: 0.42, z: INT_T.z - 0.95, f: 2, s: 0.9 }); }
  if (t >= 70.9 && t < 71.75) { const x = -0.8 + (t - 70.9) * 1.9; out.push({ x, y: 0, z: 1.6, f: Math.floor(t * 12) % 2, s: 1.1 }); }
  return out;
};

/** transições e tremores */
export const WHIPS = [3.1, 5.59, 11.72, 21.07, 26.5, 30.0, 39.0, 55.86, 69.0, 80.75];
export const BLACKS: [number, number][] = [[20.85, 21.3], [55.6, 56.1]];
export const SHAKES: [number, number, number][] = [[wordT("assombra") + 0.05, 0.6, 0.03], [41.0, 1.6, 0.03], [28.95, 0.3, 0.02], [wordT("grita", 30), 0.6, 0.015], [wordT("rato", 60) - 0.04, 0.3, 0.02], [wordT("pros", 86), 0.3, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); /* tremor suave (~4 Hz), sem vibrar quadro a quadro */ } } return [x, y]; };

// ---------------- luz
export const lightAt = (t: number): LightState => LIGHTS[segAt(t).light];
export const nightAt = (t: number) => (segAt(t).light === "night" ? 1 : 0);
export const intAt = (t: number) => segAt(t).int ?? 0;
export const harvestAt = (t: number) => (t >= 55.86 ? 1 : 0);
export const houseLitAt = (t: number) => (t >= 30 && t < 33.62) || (t >= 45 && t < 47.95) ? 1 : 0;
export const lampAt = (t: number) => (t >= 53.5 && t < 55.86 ? { p: V(PORCH[0] + 0.5, 0.0, PORCH[1] + 0.2), i: 1 } : { p: V(0, -100, 0), i: 0 });
void mixLight;

// ---------------- plaquinhas, saltos de tempo
export type Tag = { a: number; b: number; text: string; color: string };
export const TAGS: Tag[] = [
  { a: wordT("suindara", 25) - 0.05, b: 26.5, text: "SUINDARA", color: "#ffd23a" },
  { a: wordT("cento", 73) - 0.05, b: 76.3, text: "170 ROEDORES POR FILHOTE", color: "#ffd23a" },
  { a: wordT("três", 78) - 0.05, b: 80.75, text: "+3 MIL ROEDORES POR ANO", color: "#ffd23a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
export const SKIPS: Tag[] = [
  { a: 21.15, b: 23.0, text: "UMA SEMANA DEPOIS", color: "#fff4d8" },
  { a: 56.0, b: 57.9, text: "4 MESES DEPOIS", color: "#fff4d8" },
];

// ---------------- boca pelo volume da voz
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (W: string, f: number) => { for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (lip: "N" | "Z", t: number) => { const f = Math.round(t * FPS), v = level(lip, f), p = level(lip, f - 1); return v > 0.42 || (v > 0.28 && p > 0.42); };
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};
export { ZP };
