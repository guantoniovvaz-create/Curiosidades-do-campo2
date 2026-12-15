// "Os sapos que tomaram conta da Austrália" — teste do formato "só a história" (pedido do dono, 15/12/2026): o Zé
// conta na varanda, à noite, para o Tonho; flashback em 1935 (tom sépia de filme antigo) com o bisavô do Tonho;
// sem lição e sem explicação científica — só a história do começo ao fim, com piada no fecho.
// Linha do tempo nos tempos da voz (audio_sapos/captions.json, 89,35 s).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, LightState, Bill, MAC, CANE_H, PORCH_Y, POND, CRATES, ROAD_Z, N_TOADS, N_HEARTS } from "./world";

export const FPS = 30, TOTAL_S = 89.35, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["sapos", "inteiro.", "Austrália,", "besourinho", "Teimoso", "sapo-cururu,", "tudo.", "cento", "dois", "morreu", "Gordonvale,", "Filhote.", "Milhares",
  "dez", "caixotes!", "marca", "segue,", "desanda.", "alto", "embora", "ração", "língua", "sessenta", "mil", "nunca", "milhão", "Tranquilo.", "Nunca.", "passagem.", "colo", "passagem"];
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
const M = (dx: number, dy: number, dz: number): [number, number, number] => [MAC.x + dx, MAC.y + dy, MAC.z + dz];
const T = (w: string, t0: number, d = 0) => wordT(w, t0) + d;

// ---------------- elenco
export type Who = "ze" | "tonho" | "biso" | "gov1" | "gov2";
export type Emote = "sweat" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z" | "G";
  mode?: "stand" | "stroll"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: 0, facing, expr, ...more });

/** marcas */
const PZ = [-9.6, 1.35], PT = [-9.6, 2.2];          // no pé da varanda: Zé (à direita na tela) e Tonho
const porch = (who: Who, p: number[], facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}) => on(who, p[0], p[1], facing, expr, more);
const PY = 0; void PORCH_Y;
const BI = [8.75, 0.9];                            // bisavô no terreiro dele (caixotes à direita)
const G1 = [7.9, 1.15], G2 = [7.3, 1.6];          // os homens do governo
const BOWL = [8.2, 0.25];                         // vasilha do cachorro (perto da varanda do bisavô)
const LANE = 4.45;                                 // corredor entre duas linhas de cana

export type LightKey = "day" | "golden" | "dusk" | "porch";
export type Seg = { a: number; b: number; light: LightKey; macro?: boolean; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const closeOn = (x: number, z: number, y0: number, dx: number, f0 = 30, f1 = 27) => (u: number) =>
  glide(u, [x + dx, y0 + 1.5, z + 1.75], [x, y0 + 1.45, z], f0, [x + dx * 0.8, y0 + 1.5, z + 1.5], [x, y0 + 1.46, z], f1);
/** close na varanda (câmera vem de +x, rosto olhando para o lado) */
const porchClose = (p: number[], dz: number, f0 = 30, f1 = 27) => (u: number) =>
  glide(u, [p[0] + 1.75, PY + 1.5, p[1] + dz], [p[0], PY + 1.45, p[1]], f0, [p[0] + 1.5, PY + 1.5, p[1] + dz * 0.8], [p[0], PY + 1.46, p[1]], f1);

export const SEGS: Seg[] = [
  // ---- L01 noite na varanda: um cururu no degrau; o Zé começa a contar
  { a: 0, b: 1.6, light: "porch", blur: 6, focus: () => V(-8.7, 0.15, 1.8),
    cam: (u) => glide(u, [-7.75, 0.3, 1.95], [-8.7, 0.2, 1.8], 34, [-7.95, 0.28, 1.9], [-8.7, 0.2, 1.8], 30),
    actors: () => [porch("ze", PZ, -1, "smile"), porch("tonho", PT, 1, "neutral")] },
  { a: 1.6, b: 3.35, light: "porch", blur: 3, focus: face(PZ[0], 1.75, PY + 1.3),
    cam: (u) => glide(u, [-5.6, 1.6, 1.75], [-9.6, PY + 1.1, 1.78], 42, [-6.0, 1.58, 1.8], [-9.6, PY + 1.1, 1.78], 40),
    actors: () => [porch("ze", PZ, -1, "smile", { talkExpr: "smile_talk", lip: "Z" }), porch("tonho", PT, 1, "smile")] },
  { a: 3.35, b: 5.0, light: "porch", blur: 10, focus: face(PT[0], PT[1], PY + 1.45),
    cam: (u, t) => crash(porchClose(PT, -0.35)(u), t, T("inteiro", 3.5), 23),
    actors: (t) => [porch("tonho", PT, 1, t < T("inteiro", 3.5) ? "smile" : "shock", { take: T("inteiro", 3.5), emote: t > T("inteiro", 3.5) ? "shock" : undefined })] },
  // ---- L02 Austrália, 1935 (flashback): o canavial; o besourinho comendo a cana
  { a: 5.0, b: 7.25, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-2, 11, 10], [2, 0, -5], 46, [1, 8.5, 7.5], [3, 0, -5.5], 44),
    actors: () => [] },
  { a: 7.25, b: 9.6, light: "golden", macro: true, blur: 5, focus: () => V(...M(0.32, CANE_H - 0.9, 0.05)),
    cam: (u, t) => crash(glide(u, M(1.6, CANE_H - 0.2, 2.6), M(0.3, CANE_H - 0.9, 0), 38, M(1.2, CANE_H - 0.5, 1.9), M(0.3, CANE_H - 0.9, 0), 34), t, T("besourinho", 7), 27),
    actors: () => [] },
  // ---- L03 o bisavô do Tonho, teimoso igualzinho ao bisneto
  { a: 9.6, b: 11.75, light: "golden", blur: 3, focus: (t) => V(BI[0], 1.2, lerp(2.9, BI[1], clamp01((t - 9.6) / 1.9))),
    cam: (u) => glide(u, [7.2, 1.4, 5.9], [8.6, 1.1, 1.6], 42, [7.6, 1.4, 5.3], [8.7, 1.1, 1.2], 40),
    actors: (t) => { const k = clamp01((t - 9.6) / 1.9); return [on("biso", BI[0], lerp(2.9, BI[1], k), 0, "stern", { mode: k < 1 ? "stroll" : "stand", phase: (t * 1.3) % 1 })]; } },
  { a: 11.75, b: 14.0, light: "golden", blur: 10, focus: face(BI[0], BI[1]),
    cam: (u, t) => crash(closeOn(BI[0], BI[1], 0, -0.4)(u), t, T("teimoso", 11.5), 23),
    actors: (t) => [on("biso", BI[0], BI[1], -1, t < T("teimoso", 11.5) ? "stern" : "angry", { take: T("teimoso", 11.5), emote: t > T("teimoso", 11.5) ? "anger" : undefined })] },
  // ---- L04 os homens do governo e a ideia do sapo-cururu
  { a: 14.0, b: 16.45, light: "golden", blur: 3, focus: face((G1[0] + BI[0]) / 2, 1.0, 1.3),
    cam: (u) => glide(u, [8.0, 1.5, 6.6], [8.0, 1.1, 1.1], 42, [8.05, 1.48, 6.0], [8.05, 1.1, 1.1], 40),
    actors: (t) => [on("gov1", G1[0], G1[1], 1, "grin", { wave: Math.sin(t * 6) }), on("gov2", G2[0], G2[1], 1, "smile"), on("biso", BI[0], BI[1], -1, "stern")] },
  { a: 16.45, b: 18.85, light: "golden", macro: true, blur: 5, focus: () => V(...M(-0.7, 0.4, 1.3)),
    cam: (u, t) => crash(glide(u, M(-0.2, 0.75, 4.8), M(-0.6, 0.45, 1.3), 40, M(-0.3, 0.7, 4.2), M(-0.6, 0.45, 1.3), 36), t, T("tudo", 18) - 0.05, 30),
    actors: () => [] },
  // ---- L05 cento e dois sapos... um morreu na viagem
  { a: 18.85, b: 20.45, light: "day", blur: 2, focus: () => V(POND.x, 0.2, POND.z + 1.6),
    cam: (u) => glide(u, [POND.x + 0.6, 1.5, POND.z + 4.2], [POND.x, 0.1, POND.z + 1.4], 44, [POND.x + 0.4, 1.3, POND.z + 3.7], [POND.x, 0.1, POND.z + 1.4], 42),
    actors: () => [] },
  { a: 20.45, b: 21.9, light: "day", blur: 6, focus: () => V(POND.x + 0.15, 0.1, POND.z + 1.85),
    cam: (u, t) => crash(glide(u, [POND.x + 0.5, 0.42, POND.z + 2.9], [POND.x + 0.15, 0.1, POND.z + 1.85], 34, [POND.x + 0.42, 0.38, POND.z + 2.7], [POND.x + 0.15, 0.1, POND.z + 1.85], 31), t, T("morreu", 20.4), 25),
    actors: () => [] },
  // ---- L06 Gordonvale, junho: o açude da fazenda... e o que sapo faz de melhor
  { a: 21.9, b: 24.5, light: "day", blur: 2, focus: () => V(POND.x, 0.2, POND.z),
    cam: (u) => glide(u, [POND.x + 3.5, 2.4, POND.z + 1.4], [POND.x, 0.2, POND.z], 44, [POND.x + 2.9, 2.0, POND.z + 1.0], [POND.x, 0.2, POND.z], 42),
    actors: () => [] },
  { a: 24.5, b: 27.25, light: "day", blur: 6, focus: () => V(POND.x + 1.28, 0.12, POND.z + 1.55),
    cam: (u) => glide(u, [POND.x + 1.4, 0.4, POND.z + 2.75], [POND.x + 1.28, 0.2, POND.z + 1.55], 36, [POND.x + 1.38, 0.38, POND.z + 2.55], [POND.x + 1.28, 0.2, POND.z + 1.55], 32),
    actors: () => [] },
  // ---- L07 filhote, milhares de filhotes
  { a: 27.25, b: 29.1, light: "day", blur: 2, focus: () => V(POND.x, 0.1, POND.z),
    cam: (u, t) => crash(glide(u, [POND.x + 0.3, 3.6, POND.z + 3.3], [POND.x, 0, POND.z], 46, [POND.x + 0.3, 4.4, POND.z + 4.0], [POND.x, 0, POND.z], 50), t, T("milhares", 27.5) - 0.04, 40),
    actors: () => [] },
  // ---- L08 agosto: soltam a sapaiada; o bisavô é o primeiro da fila — "Me dá dez caixotes!"
  { a: 29.1, b: 31.6, light: "day", blur: 4, focus: () => V(LANE, 0.12, 0.4),
    cam: (u) => glide(u, [LANE + 0.25, 0.42, 2.8], [LANE, 0.25, -1.5], 42, [LANE + 0.2, 0.38, 2.0], [LANE, 0.25, -2.5], 40),
    actors: () => [] },
  { a: 31.6, b: 33.25, light: "day", blur: 3, focus: face(BI[0], BI[1], 1.3),
    cam: (u) => glide(u, [8.3, 1.45, 5.4], [8.3, 1.1, 1.05], 40, [8.35, 1.42, 4.8], [8.35, 1.1, 1.05], 38),
    actors: (t) => [on("gov1", G1[0], G1[1], 1, "smile"), on("biso", BI[0], BI[1], -1, "grin", { wave: Math.sin(t * 9), emote: "sparkle" })] },
  { a: 33.25, b: 35.3, light: "day", blur: 9, focus: face(BI[0], BI[1]),
    cam: (u, t) => crash(glide(u, [BI[0] + 0.25, 1.5, BI[1] + 2.0], [BI[0] + 0.3, 1.42, BI[1]], 34, [BI[0] + 0.3, 1.5, BI[1] + 1.85], [BI[0] + 0.35, 1.43, BI[1]], 32), t, T("dez", 33), 28),
    actors: (t) => [on("biso", BI[0], BI[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", take: T("dez", 33), emote: t > T("dez", 33) ? "sparkle" : undefined })] },
  // ---- L09 chamada no meio: marca o amigo e segue
  { a: 35.3, b: 38.2, light: "day", blur: 2, focus: face(BI[0] + 0.3, 1.9, 1.0),
    cam: (u) => glide(u, [7.2, 1.9, 7.4], [8.9, 1.0, 1.6], 42, [7.6, 1.8, 6.6], [8.9, 1.0, 1.6], 40),
    actors: () => [on("biso", BI[0], BI[1], -1, "grin", { emote: "sparkle" })] },
  { a: 38.2, b: 41.3, light: "day", blur: 10, focus: face(BI[0], BI[1]),
    cam: (u, t) => crash(closeOn(BI[0], BI[1], 0, -0.4)(u), t, T("desanda", 39.5) - 0.04, 24),
    actors: (t) => [on("biso", BI[0], BI[1], -1, t < T("desanda", 39.5) ? "grin" : "nervous", { take: T("desanda", 39.5), emote: t > T("desanda", 39.5) ? "sweat" : "sparkle" })] },
  // ---- L10 os sapos chegam no canavial, olham pra cima: o besouro lá no alto
  { a: 41.3, b: 43.35, light: "day", blur: 4, focus: () => V(LANE, 0.12, -1.6),
    cam: (u) => glide(u, [LANE + 0.2, 0.3, 0.4], [LANE, 0.2, -3.5], 40, [LANE + 0.18, 0.28, -0.3], [LANE, 0.25, -4.2], 38),
    actors: () => [] },
  { a: 43.35, b: 45.65, light: "day", macro: true, blur: 4, focus: (t) => V(...M(0.2, lerp(0.6, CANE_H - 0.9, sm((t - 43.5) / 1.7)), 0)),
    cam: (u, t) => { const k = sm((t - 43.6) / 1.6); return { pos: V(...M(-0.1, lerp(0.8, CANE_H - 0.6, k), lerp(4.6, 2.2, k))), look: V(...M(lerp(-0.6, 0.2, k), lerp(0.55, CANE_H - 0.9, k), lerp(1.3, -0.1, k))), fov: 42 }; },
    actors: () => [] },
  // ---- L11 o sapo olha pro besouro, o besouro olha pro sapo... e o sapo vai embora
  { a: 45.65, b: 47.3, light: "day", macro: true, blur: 6, focus: () => V(...M(-0.7, 0.4, 1.3)),
    cam: (u) => glide(u, M(-0.05, 0.3, 3.9), M(-0.6, 0.7, 1.3), 36, M(-0.1, 0.28, 3.6), M(-0.6, 0.75, 1.3), 33),
    actors: () => [] },
  { a: 47.3, b: 48.75, light: "day", macro: true, blur: 6, focus: () => V(...M(0.32, CANE_H - 0.9, 0.05)),
    cam: (u) => glide(u, M(0.45, CANE_H - 1.25, 1.1), M(0.32, CANE_H - 0.95, 0), 34, M(0.42, CANE_H - 1.2, 0.95), M(0.32, CANE_H - 0.95, 0), 31),
    actors: () => [] },
  { a: 48.75, b: 50.9, light: "day", macro: true, blur: 4, focus: (t) => V(...M(lerp(-0.7, -3.0, clamp01((t - 49.6) / 1.2)), 0.4, 1.4)),
    cam: (u) => glide(u, M(-0.2, 1.0, 5.6), M(-0.9, 0.6, 1.3), 44, M(-0.8, 0.95, 5.4), M(-1.9, 0.6, 1.4), 44),
    actors: () => [] },
  // ---- L12 comeu grilo, barata... e a ração do cachorro do bisavô
  { a: 50.9, b: 53.05, light: "day", blur: 6, focus: () => V(LANE - 0.3, 0.12, 0.8),
    cam: (u) => glide(u, [LANE + 0.35, 0.35, 1.9], [LANE - 0.15, 0.12, 0.8], 36, [LANE + 0.3, 0.32, 1.7], [LANE - 0.1, 0.12, 0.8], 33),
    actors: () => [] },
  { a: 53.05, b: 55.3, light: "day", blur: 6, focus: () => V(BOWL[0], 0.15, BOWL[1]),
    cam: (u, t) => crash(glide(u, [BOWL[0] + 0.2, 0.55, BOWL[1] + 1.6], [BOWL[0], 0.15, BOWL[1]], 36, [BOWL[0] + 0.15, 0.5, BOWL[1] + 1.35], [BOWL[0], 0.15, BOWL[1]], 33), t, T("ração", 53) - 0.04, 27),
    actors: () => [] },
  // ---- L13 o cachorro tenta morder... e passa o resto do dia deitado
  { a: 55.3, b: 57.55, light: "day", blur: 4, focus: () => V(BOWL[0] + 0.3, 0.3, BOWL[1]),
    cam: (u) => glide(u, [BOWL[0] + 0.4, 0.85, BOWL[1] + 2.4], [BOWL[0] + 0.35, 0.3, BOWL[1]], 38, [BOWL[0] + 0.35, 0.8, BOWL[1] + 2.1], [BOWL[0] + 0.3, 0.3, BOWL[1]], 36),
    actors: () => [] },
  { a: 57.55, b: 59.95, light: "golden", blur: 4, focus: () => V(BOWL[0] + 0.4, 0.2, BOWL[1]),
    cam: (u, t) => crash(glide(u, [BOWL[0] + 0.55, 0.6, BOWL[1] + 2.0], [BOWL[0] + 0.4, 0.2, BOWL[1]], 38, [BOWL[0] + 0.5, 0.55, BOWL[1] + 1.8], [BOWL[0] + 0.4, 0.2, BOWL[1]], 36), t, T("língua", 58) - 0.04, 30),
    actors: () => [] },
  // ---- L14 1937: mais de sessenta mil sapinhos
  { a: 59.95, b: 62.0, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [4.6, 2.3, 5.4], [3.4, 0.1, 1.6], 44, [4.2, 2.0, 4.8], [3.0, 0.1, 1.4], 42),
    actors: () => [] },
  { a: 62.0, b: 64.05, light: "golden", blur: 3, focus: lookPt,
    cam: (u) => glide(u, [1.2, 1.15, 4.9], [2.2, 0.2, 1.8], 42, [1.4, 1.05, 4.5], [2.4, 0.2, 1.6], 40),
    actors: () => [] },
  // ---- L15 atravessaram rio, estrada, fazenda... e nunca mais pararam
  { a: 64.05, b: 66.0, light: "golden", blur: 3, focus: () => V(1.2, 0.15, ROAD_Z),
    cam: (u) => glide(u, [2.6, 0.45, ROAD_Z + 2.3], [1.0, 0.18, ROAD_Z - 0.2], 40, [2.2, 0.42, ROAD_Z + 2.0], [0.6, 0.18, ROAD_Z - 0.2], 38),
    actors: () => [] },
  { a: 66.0, b: 67.95, light: "dusk", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-1.0, 0.9, ROAD_Z + 3.0], [-4.5, 0.25, ROAD_Z], 42, [-1.4, 1.0, ROAD_Z + 3.3], [-6.5, 0.25, ROAD_Z], 42),
    actors: () => [] },
  // ---- L16 hoje: o mapa da Austrália (camada 2D por cima do drone)
  { a: 67.95, b: 72.9, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0, 14, 12], [0, 0, -5], 46, [0, 16, 13], [0, 0, -5], 48),
    actors: () => [] },
  // ---- L17 e o besouro? continua lá no alto, tranquilo
  { a: 72.9, b: 74.4, light: "day", macro: true, blur: 4, focus: () => V(...M(0.3, CANE_H - 0.9, 0)),
    cam: (u) => glide(u, M(0.6, CANE_H - 2.6, 3.4), M(0.3, CANE_H - 1.3, 0), 40, M(0.5, CANE_H - 1.7, 2.4), M(0.3, CANE_H - 0.95, 0), 36),
    actors: () => [] },
  { a: 74.4, b: 76.0, light: "day", macro: true, blur: 6, focus: () => V(...M(0.32, CANE_H - 0.9, 0.05)),
    cam: (u, t) => crash(glide(u, M(0.45, CANE_H - 1.2, 1.1), M(0.32, CANE_H - 0.95, 0), 32, M(0.42, CANE_H - 1.18, 0.95), M(0.32, CANE_H - 0.95, 0), 30), t, T("tranquilo", 74.5) - 0.04, 24),
    actors: () => [] },
  // ---- L18 de volta à varanda: "E o teu bisavô, Tonho? Admitiu o erro?"
  { a: 76.0, b: 79.05, light: "porch", blur: 10, focus: face(PZ[0], PZ[1], PY + 1.45),
    cam: porchClose(PZ, 0.35),
    actors: () => [porch("ze", PZ, -1, "grin", { talkExpr: "happy_talk", lip: "Z" })] },
  // ---- L19 (flashback) nunca admitiu: os sapos estavam "só de passagem"
  { a: 79.05, b: 81.25, light: "dusk", blur: 3, focus: face(BI[0], BI[1], 1.2),
    cam: (u) => glide(u, [7.6, 1.3, 5.2], [8.7, 0.8, 0.9], 42, [7.9, 1.3, 4.6], [8.7, 0.85, 0.9], 40),
    actors: () => [on("biso", BI[0], BI[1], -1, "stern", { emote: "sweat" })] },
  { a: 81.25, b: 83.45, light: "dusk", blur: 10, focus: face(BI[0], BI[1]),
    cam: closeOn(BI[0], BI[1], 0, -0.4),
    actors: (t) => [on("biso", BI[0], BI[1], -1, "smile_closed", { headTilt: 6 * Math.sin(t * 2.5) })] },
  // ---- L20 nisso, uma coisa pulou no colo do Tonho
  { a: 83.45, b: 86.0, light: "porch", blur: 3, focus: face(PT[0], PT[1], PY + 1.0),
    cam: (u, t) => crash(glide(u, [-6.9, 1.3, PT[1] - 0.25], [PT[0], PY + 0.95, PT[1] - 0.1], 40, [-7.2, 1.3, PT[1] - 0.2], [PT[0], PY + 0.95, PT[1] - 0.1], 38), t, T("pulou", 84) + 0.35, 30),
    actors: (t) => [porch("tonho", PT, 1, t < T("pulou", 84) + 0.35 ? "smile" : "shock", { take: T("pulou", 84) + 0.35, emote: t > T("pulou", 84) + 0.35 ? "shock" : undefined })] },
  // ---- L21 o fecho do Zé
  { a: 86.0, b: TOTAL_S + 0.2, light: "porch", blur: 3, focus: face(PZ[0], 1.75, PY + 1.3),
    cam: (u) => glide(u, [-5.7, 1.6, 1.78], [-9.6, PY + 1.05, 1.78], 41, [-6.1, 1.58, 1.78], [-9.6, PY + 1.05, 1.78], 39),
    actors: () => [porch("ze", PZ, -1, "laugh", { talkExpr: "happy_talk", lip: "Z", emote: "laugh" }), porch("tonho", PT, 1, "nervous", { emote: "sweat" })] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** filme antigo (sépia) no flashback */
export const SEPIA: [number, number][] = [[5.0, 67.95], [79.05, 83.45]];
export const sepiaAt = (t: number) => SEPIA.some(([a, b]) => t >= a && t < b);
/** caixotes do bisavô: aparecem um a um no "Me dá dez caixotes!" */
export const cratesAt = (t: number) => { const a = T("dez", 33); return t < a ? 0 : t < 41.3 ? Math.min(10, 1 + Math.floor((t - a) / 0.14)) : t >= 79.05 && t < 83.45 ? 10 : 0; };

// ---------------- bichos
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const flip2 = (t: number, sp = 4, i = 0) => Math.floor(t * sp + i) % 2;
/** um sapo pulando de (x0,z0) a (x1,z1) entre t0 e t1, em n pulos (arco de altura h) */
const hopper = (t: number, t0: number, t1: number, x0: number, z0: number, x1: number, z1: number, n: number, s: number, h: number, flip = false): Bill => {
  const k = clamp01((t - t0) / (t1 - t0)), ph = (k * n) % 1, air = k > 0 && k < 1 && ph > 0.35;
  const q = air ? (ph - 0.35) / 0.65 : 0, step = Math.floor(k * n) + (air ? q : 0);
  const e = Math.min(1, step / n);
  return { x: lerp(x0, x1, e), y: air ? h * 4 * q * (1 - q) : 0, z: lerp(z0, z1, e), f: air ? 1 : 0, s, flip };
};
const MG = (dx: number, dz: number, f: number, s: number, flip = false, dy = 0): Bill => ({ x: MAC.x + dx, y: MAC.y + dy, z: MAC.z + dz, f, s, flip });
export const toadAt = (t: number): Bill[] => {
  const out: Bill[] = [];
  // L01: o cururu no degrau da varanda, coaxando
  if (t < 1.6) out.push({ x: -8.7, y: 0, z: 1.8, f: flip2(t, 2.2) ? 6 : 0, s: 0.55, flip: false });
  // L04: o sapo-cururu "que come de tudo" (palco macro), língua no "tudo"
  if (t >= 16.45 && t < 18.85) out.push(MG(-0.7, 1.3, t > T("tudo", 18) - 0.1 && t < T("tudo", 18) + 0.5 ? 3 : flip2(t, 1.5) ? 7 : 0, 2.0));
  // L05: os 102 sapos na frente do açude (um deles de barriga pra cima no "morreu")
  if (t >= 18.85 && t < 21.9) for (let i = 0; i < 60; i++) { const r = Math.floor(i / 12), c = i % 12;
    const x = POND.x - 1.65 + c * 0.3 + (rr(i) - 0.5) * 0.08, z = POND.z + 1.35 + r * 0.22 + (rr(i + 5) - 0.5) * 0.06;
    const dead = i === 30 && t > T("morreu", 20.4) - 0.1;
    out.push({ x, y: 0, z, f: dead ? 4 : flip2(t, 1.1, i) && rr(i + 9) > 0.6 ? 6 : 0, s: 0.42, flip: rr(i + 2) > 0.5 }); }
  // L06: em volta do açude; os dois apaixonados
  if (t >= 21.9 && t < 24.5) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + rr(i) * 0.2, r = 1.35 + rr(i + 3) * 0.35;
    out.push({ x: POND.x + Math.cos(a) * r, y: 0, z: POND.z + Math.sin(a) * r, f: flip2(t, 1.3, i) && i % 3 === 0 ? 6 : 0, s: 0.42, flip: Math.cos(a) > 0 }); }
  if (t >= 24.5 && t < 27.25) { out.push({ x: POND.x + 1.1, y: 0, z: POND.z + 1.55, f: t > 25.6 ? 5 : 0, s: 0.45, flip: false }, { x: POND.x + 1.46, y: 0, z: POND.z + 1.55, f: t > 25.9 ? 5 : 0, s: 0.45, flip: true }); }
  // L07: milhares de filhotes brotando em volta do açude
  if (t >= 27.25 && t < 29.1) { const k = clamp01((t - 27.3) / 1.4);
    for (let i = 0; i < N_TOADS; i++) { if (rr(i + 40) > k * 1.1) continue; const a = rr(i) * 6.28, r = 1.3 + rr(i + 1) * 2.0; out.push({ x: POND.x + Math.cos(a) * r, y: Math.abs(Math.sin(t * 7 + i)) * 0.06, z: POND.z + Math.sin(a) * r * 0.8, f: (t * 7 + i) % 3.14 < 1.2 ? 1 : 0, s: 0.2, flip: rr(i + 3) > 0.5 }); } }
  // L08: a sapaiada entrando no canavial
  if (t >= 29.1 && t < 31.6) for (let i = 0; i < 14; i++) out.push(hopper(t, 29.1 + rr(i) * 0.6, 31.6 + rr(i + 1), LANE + (rr(i + 2) - 0.5) * 0.6, 2.4 + rr(i + 3) * 0.8, LANE + (rr(i + 4) - 0.5) * 0.6, -1.6 - rr(i + 5) * 1.5, 4, 0.3, 0.18, false));
  // L10: chegando no canavial; e o sapo olhando pra cima no palco macro
  if (t >= 41.3 && t < 43.35) for (let i = 0; i < 6; i++) out.push(hopper(t, 41.3 + i * 0.12, 43.4, LANE + (rr(i) - 0.5) * 0.5, -0.4 - i * 0.15, LANE + (rr(i + 1) - 0.5) * 0.5, -1.4 - i * 0.25, 3, 0.32, 0.16));
  if (t >= 43.35 && t < 45.65) out.push(MG(-0.7, 1.3, T("cima", 43) - 0.1 < t ? 2 : 0, 2.0));
  if (t >= 45.65 && t < 48.75) out.push(MG(-0.7, 1.3, 2, 2.0));
  if (t >= 48.75 && t < 50.9) { const a = T("embora", 49.5) - 0.3; if (t < a) out.push(MG(-0.7, 1.3, 2, 2.0)); else out.push({ ...hopper(t, a, 51.2, MAC.x - 0.7, MAC.z + 1.3, MAC.x - 3.2, MAC.z + 1.9, 3, 2.0, 0.6, true) }); }
  // L12: grilo, barata (língua no bicho)
  if (t >= 50.9 && t < 53.05) { const g = T("grilo", 50.9), b = T("barata", 51.5); out.push({ x: LANE - 0.3, y: 0, z: 0.8, f: (t > g - 0.15 && t < g + 0.25) || (t > b - 0.15 && t < b + 0.25) ? 3 : 7, s: 0.42, flip: false }); }
  if (t >= 53.05 && t < 57.55) out.push({ x: BOWL[0] + 0.02, y: 0.05, z: BOWL[1] + 0.02, f: t > 55.3 && t < 56.6 ? 6 : flip2(t, 1.4) ? 7 : 0, s: 0.4, flip: false });
  if (t >= 57.55 && t < 59.95) out.push({ x: BOWL[0] + 0.02, y: 0.05, z: BOWL[1] + 0.02, f: 7, s: 0.4, flip: false });
  // L14: sessenta mil — sapos por todo lado
  if (t >= 59.95 && t < 64.05) for (let i = 0; i < N_TOADS; i++) { const k = clamp01((t - 59.95) / 2.5), x = 0.6 + rr(i) * 6.5, z = rr(i + 7) * 2.8 + 0.4;
    if (rr(i + 11) > 0.35 + k * 0.65) continue; const ph = (t * 0.5 + rr(i)) % 1; out.push(hopper(ph * 4, 0, 4, x, z, x + (rr(i + 3) - 0.5) * 1.0, z + 0.5, 2, 0.4, 0.2, rr(i + 4) > 0.5)); }
  // L15: atravessando a estrada, sem parar
  if (t >= 64.05 && t < 66.0) for (let i = 0; i < 24; i++) out.push(hopper(t, 63.8 + rr(i) * 0.9, 66.3 + rr(i + 1) * 0.6, -1.8 + rr(i + 2) * 4.5, ROAD_Z - 1.0 - rr(i + 3) * 0.3, -2.4 + rr(i + 2) * 4.5, ROAD_Z + 1.4, 4, 0.42, 0.2, false));
  if (t >= 66.0 && t < 67.95) for (let i = 0; i < N_TOADS; i++) { const z = ROAD_Z + (rr(i) - 0.5) * 2.2, x0 = 1 - rr(i + 1) * 12;
    out.push(hopper(t, 65.5 + rr(i + 2) * 0.5, 68.5, x0, z, x0 - 3.0, z + (rr(i + 3) - 0.5), 4, 0.42, 0.22, false)); }
  // L19: sapos em volta do bisavô, no fim da vida
  if (t >= 79.05 && t < 81.25) for (let i = 0; i < 22; i++) { const a = rr(i) * 6.28, r = 0.6 + rr(i + 1) * 1.6; out.push({ x: BI[0] + Math.cos(a) * r * 1.3, y: 0, z: BI[1] + 0.6 + Math.sin(a) * r * 0.6, f: flip2(t, 1.2, i) && i % 4 === 0 ? 6 : 0, s: 0.34, flip: rr(i + 3) > 0.5 }); }
  // L20: o cururu do degrau pula no colo do Tonho
  if (t >= 83.45 && t < 86.0) { const a = T("pulou", 84), k = clamp01((t - a) / 0.45);
    if (t < a) out.push({ x: -8.55, y: 0, z: PT[1] - 0.35, f: 0, s: 0.4, flip: true });
    else out.push({ x: lerp(-8.55, PT[0] + 0.16, k), y: lerp(0, PY + 0.82, k) + Math.sin(k * Math.PI) * 0.5, z: lerp(PT[1] - 0.3, PT[1] - 0.05, k), f: k < 1 ? 1 : 0, s: 0.4, flip: true }); }
  if (t >= 86.0) out.push({ x: PT[0] + 0.16, y: PY + 0.82, z: PT[1] - 0.05, f: flip2(t, 1.6) ? 6 : 0, s: 0.4, flip: true });
  return out.slice(0, N_TOADS);
};
export const beetleAt = (t: number): Bill[] => {
  const top = (f: number, s = 1.4): Bill => ({ x: MAC.x + 0.32, y: MAC.y + CANE_H - 0.95, z: MAC.z + 0.05, f, s });
  if (t >= 7.25 && t < 9.6) return [top(0)];
  if (t >= 43.35 && t < 48.75) return [top(t >= 47.3 ? 1 : 0)];
  if (t >= 48.75 && t < 50.9) return [top(0)];
  if (t >= 72.9 && t < 76.0) return [top(t > T("tranquilo", 74.5) - 0.05 ? 2 : 0)];
  return [];
};
export const dogAt = (t: number): Bill[] => {
  if (t >= 55.3 && t < 57.55) { const k = sm((t - 55.4) / 1.4); return [{ x: BOWL[0] + lerp(1.3, 0.62, k), y: 0, z: BOWL[1] - 0.05, f: 0, s: 1.0, flip: true }]; }
  if (t >= 57.55 && t < 59.95) return [{ x: BOWL[0] + 0.72, y: 0, z: BOWL[1] - 0.05, f: 1, s: 1.0, flip: true }];
  return [];
};
export const bowlAt = (t: number): Bill[] => (t >= 53.05 && t < 59.95 ? [{ x: BOWL[0], y: 0, z: BOWL[1], f: 0, s: 1.0 }] : []);
export const bugAt = (t: number): Bill[] => {
  if (t < 50.9 || t >= 53.05) return [];
  const g = T("grilo", 50.9), b = T("barata", 51.5), out: Bill[] = [];
  if (t < g + 0.05) out.push({ x: LANE - 0.05, y: 0, z: 0.8, f: 0, s: 0.8, flip: true });
  if (t < b + 0.05) out.push({ x: LANE + 0.02, y: 0, z: 0.86, f: 1, s: 0.8, flip: true });
  return out;
};
export const heartAt = (t: number): Bill[] => {
  if (t < 25.6 || t >= 27.25) return [];
  return Array.from({ length: N_HEARTS }, (_, i) => { const ph = (t * 0.7 + rr(i)) % 1; return { x: POND.x + 1.3 + (rr(i + 2) - 0.5) * 0.5, y: 0.2 + ph * 0.7, z: POND.z + 1.58, f: 0, s: 0.35 * Math.sin(ph * Math.PI) + 0.001 }; });
};

// ---------------- luz
export const lightAt = (t: number): LightState => LIGHTS[segAt(t).light];
export const macroAt = (t: number) => !!segAt(t).macro;

// ---------------- plaquinhas penduradas, folhinha, botões, mapa
export type Tag = { a: number; b: number; text: string; color: string; sub?: string };
export const TAGS: Tag[] = [
  { a: T("sapo-cururu", 16) - 0.05, b: 18.85, text: "SAPO-CURURU", color: "#9be35a" },
  { a: T("cento", 18.8) - 0.05, b: T("morreu", 20.4) - 0.1, text: "102 SAPOS", color: "#ffd23a" },
  { a: T("morreu", 20.4) - 0.1, b: 21.9, text: "101 SAPOS", color: "#ff7a5a" },
  { a: T("milhares", 27.5) - 0.05, b: 29.1, text: "MILHARES DE FILHOTES", color: "#9be35a" },
  { a: T("dez", 33) - 0.05, b: 35.3, text: "10 CAIXOTES", color: "#ffb84a" },
  { a: T("sessenta", 61) - 0.05, b: 64.05, text: "+60 MIL SAPINHOS", color: "#9be35a" },
  { a: T("milhão", 69.5) - 0.05, b: 72.9, text: "+1 MILHÃO DE KM²", color: "#ff7a5a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
export const CALS: Tag[] = [
  { a: 5.05, b: 6.9, text: "AUSTRÁLIA 1935", color: "#8a5a2a" },
  { a: 21.95, b: 23.7, text: "JUNHO", color: "#c2402f" },
  { a: 29.15, b: 30.9, text: "AGOSTO", color: "#d98a1a" },
  { a: 60.0, b: 61.6, text: "1937", color: "#2f6b45" },
  { a: 67.98, b: 69.4, text: "HOJE", color: "#3a8ee6" },
];
export const CTA = { a: 35.3, b: 41.3, mark: T("marca", 37), follow: T("segue", 38.5), like: T("desanda", 39.5) };
export const MAP = { a: 67.95, b: 72.9 };

/** transições e tremores */
export const WHIPS = [5.0, 9.6, 14.0, 18.85, 21.9, 29.1, 41.3, 50.9, 59.95, 67.95, 72.9, 76.0, 79.05, 83.45];
export const SHAKES: [number, number, number][] = [[T("inteiro", 3.5), 0.35, 0.02], [T("teimoso", 11.5), 0.3, 0.02], [T("dez", 33), 0.35, 0.02], [T("milhares", 27.5), 0.4, 0.03], [T("pulou", 84) + 0.35, 0.4, 0.02]];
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
