// "Capim no meio do milho" — piloto no estilo dos reels de referência (12/12/2026). Linha do tempo nos tempos da voz
// (audio_capim_milho/captions.json, 84,0 s). Receita: gancho absurdo e verdadeiro em 3 s, aposta com o vizinho, praga,
// o jeito de sempre falhando, chamada engraçada no meio (curte/segue/marca), salto de tempo com folhinha, ciência com
// número de fonte, piada no fim. Cortes a cada 1 a 2,5 s; zoom macro dentro do cartucho; plaquinhas penduradas.
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, LightState, Bill, BORDER_Z, MAC, N_DROPS, N_SMELLS, ZE_ROWS } from "./world";

export const FPS = 30, TOTAL_S = 84.0, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["capim", "propósito!", "aposta", "inteiro!", "Apostado!", "desmódio.", "desmódio", "lagarta-do-cartucho.", "veneno.", "terceira.", "molhou.", "marca", "segue,", "furado.", "verdinho,", "empurra-puxa.", "empurra-puxa,", "detesta.", "empurra.", "adora.", "puxa.", "vespinhas", "cinquenta", "oitenta", "capim!", "enxada"];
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

// ---------------- elenco
export type Who = "ze" | "tonho" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "laugh" | "shock";
export type Tool = { kind: "hoe" | "spray"; k: number };
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z" | "G";
  mode?: "stand" | "stroll"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number; tool?: Tool };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: 0, facing, expr, ...more });
/** enxada: 0 erguida .. 1 batida no chão */
const hoeAt = (t: number, sp = 1.6) => { const k = (t * sp) % 1; return k < 0.5 ? 0.15 : k < 0.65 ? 0.15 + 0.85 * (k - 0.5) / 0.15 : 1 - 0.85 * (k - 0.65) / 0.35; };
export const HOE_HITS = (a: number, b: number, sp = 1.6) => { const out: number[] = []; for (let n = Math.ceil(a * sp); n / sp < b; n++) out.push((n + 0.65) / sp); return out.filter((x) => x >= a && x < b); };
const hoe = (t: number, sp = 1.6): Tool => ({ kind: "hoe", k: hoeAt(t, sp) });
const spray = (t: number): Tool => ({ kind: "spray", k: 0.5 + 0.5 * Math.sin(t * 9) });

/** marcas */
const FZ = [-0.62, 1.25], FT = [0.62, 1.25];        // conversa na cerca
const HZ = [-3.2, 0.42];                            // Zé capinando na beirada (na frente da faixa de capim)
const GUS = [3.6, 2.3], GT = [2.6, 2.1];            // Doutor Gustavo no terreiro do Tonho
const SPR = [[2.65, -6.5, -1.4], [4.45, -1.6, -6.2], [6.25, -6.6, -1.6]]; // as 3 passadas de veneno (x, z0, z1)
const sprayZ = (i: number, t: number, a: number, b: number) => lerp(SPR[i][1], SPR[i][2], clamp01((t - a) / (b - a)));

export type LightKey = "day" | "golden" | "dusk";
export type Seg = { a: number; b: number; light: LightKey; macro?: boolean; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const T = (w: string, t0: number, d = 0) => wordT(w, t0) + d;

export const SEGS: Seg[] = [
  // ---- L01 gancho: o velho plantando capim no meio do milho... de propósito!
  { a: 0, b: 1.45, light: "day", blur: 4, focus: face(HZ[0], HZ[1], 1.1),
    cam: (u) => glide(u, [HZ[0] + 2.2, 1.0, HZ[1] + 3.2], [HZ[0] - 0.2, 1.0, HZ[1] - 0.4], 42, [HZ[0] + 1.6, 1.05, HZ[1] + 2.6], [HZ[0] - 0.2, 1.0, HZ[1] - 0.4], 40),
    actors: (t) => [on("ze", HZ[0], HZ[1], -1, "grin", { tool: hoe(t) })] },
  { a: 1.45, b: 3.45, light: "day", blur: 9, focus: face(HZ[0], HZ[1]),
    cam: (u, t) => crash(glide(u, [HZ[0] + 0.6, 1.45, HZ[1] + 1.8], [HZ[0], 1.42, HZ[1]], 34, [HZ[0] + 0.5, 1.45, HZ[1] + 1.6], [HZ[0], 1.43, HZ[1]], 32), t, T("propós", 2), 24),
    actors: (t) => [on("ze", HZ[0], HZ[1], -1, t < T("propós", 2) ? "smile" : "grin", { take: T("propós", 2), emote: t > T("propós", 2) ? "sparkle" : undefined, tool: { kind: "hoe", k: 0.15 } })] },
  // ---- L02 as duas roças, a cerca no meio; o Tonho do outro lado
  { a: 3.45, b: 5.35, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0, 13, 12], [0, 0, -5], 46, [0, 9.5, 8.5], [0, 0, -5.5], 46) /* drone sobre as duas roças */,
    actors: () => [on("ze", FZ[0] - 0.8, FZ[1], 1, "smile"), on("tonho", FT[0] + 0.8, FT[1], -1, "grin")] },
  { a: 5.35, b: 7.4, light: "day", blur: 3, focus: face(FT[0] + 0.8, FT[1], 1.2),
    cam: (u) => glide(u, [FT[0] + 3.4, 1.4, FT[1] + 4.2], [FT[0] + 0.6, 1.1, FT[1]], 42, [FT[0] + 2.6, 1.35, FT[1] + 3.3], [FT[0] + 0.7, 1.1, FT[1]], 38),
    actors: (t) => [on("tonho", FT[0] + 0.8, FT[1], -1, "grin", { wave: Math.sin(t * 8), take: 6.2 })] },
  // ---- L03 o Tonho ri e propõe a aposta
  { a: 7.4, b: 9.3, light: "day", blur: 3, focus: face(0, FT[1], 1.2),
    cam: (u) => glide(u, [0.2, 1.4, 5.6], [0, 1.05, 1.0], 40, [0.1, 1.38, 4.9], [0, 1.05, 1.0], 38),
    actors: (t) => [on("ze", FZ[0], FZ[1], 1, "smile"), on("tonho", FT[0], FT[1], -1, "laugh", { emote: t > 7.85 ? "laugh" : undefined, take: 7.85, talkExpr: "happy_talk", lip: "N" })] },
  { a: 9.3, b: 11.55, light: "day", blur: 10, focus: face(FT[0], FT[1]),
    cam: (u) => glide(u, [FT[0] + 0.5, 1.5, FT[1] + 1.75], [FT[0], 1.45, FT[1]], 30, [FT[0] + 0.4, 1.5, FT[1] + 1.5], [FT[0], 1.46, FT[1]], 27),
    actors: () => [on("tonho", FT[0], FT[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", emote: "laugh" })] },
  { a: 11.55, b: 13.8, light: "day", blur: 3, focus: face(FT[0], FT[1], 1.3),
    cam: (u) => glide(u, [-1.7, 1.35, 3.6], [0.3, 1.2, 1.2], 40, [-1.4, 1.35, 3.1], [0.3, 1.2, 1.2], 37),
    actors: (t) => [on("ze", FZ[0], FZ[1], 1, "stern"), on("tonho", FT[0], FT[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", wave: Math.sin(t * 6) })] },
  // ---- L04 "Apostado!"
  { a: 13.8, b: 15.0, light: "day", blur: 10, focus: face(FZ[0], FZ[1]),
    cam: (u, t) => crash(glide(u, [FZ[0] - 0.35, 1.5, FZ[1] + 1.7], [FZ[0], 1.45, FZ[1]], 30, [FZ[0] - 0.3, 1.5, FZ[1] + 1.5], [FZ[0], 1.46, FZ[1]], 28), t, 13.9, 24),
    actors: () => [on("ze", FZ[0], FZ[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", take: 13.9, emote: "sparkle" })] },
  // ---- L05 o Zé planta a faixa de capim em volta... e o desmódio no meio das linhas
  { a: 15.0, b: 16.65, light: "day", blur: 3, focus: face(HZ[0], HZ[1], 1.1),
    cam: (u) => glide(u, [HZ[0] + 2.6, 1.1, HZ[1] + 3.0], [HZ[0] - 0.6, 0.8, HZ[1] - 0.3], 44, [HZ[0] + 2.1, 1.1, HZ[1] + 2.5], [HZ[0] - 0.8, 0.8, HZ[1] - 0.3], 42),
    actors: (t) => [on("ze", HZ[0], HZ[1], -1, "smile", { tool: hoe(t, 1.8) })] },
  { a: 16.65, b: 18.0, light: "day", blur: 3, focus: lookPt,
    cam: (u) => glide(u, [-0.2, 0.55, 1.9], [-6, 0.5, BORDER_Z], 46, [-0.6, 0.6, 1.6], [-7, 0.5, BORDER_Z], 44) /* rente à faixa de capim brotando */,
    actors: () => [] },
  { a: 18.0, b: 19.6, light: "day", blur: 3, focus: lookPt,
    cam: (u) => glide(u, [(ZE_ROWS[1] + ZE_ROWS[2]) / 2, 2.6, 1.6], [(ZE_ROWS[1] + ZE_ROWS[2]) / 2, 0, -2.6], 46, [(ZE_ROWS[1] + ZE_ROWS[2]) / 2, 2.3, 0.6], [(ZE_ROWS[1] + ZE_ROWS[2]) / 2, 0, -3.4], 44),
    actors: () => [] },
  { a: 19.6, b: 21.35, light: "day", blur: 5, focus: () => V((ZE_ROWS[2] + ZE_ROWS[3]) / 2, 0.1, -2.6),
    cam: (u) => glide(u, [(ZE_ROWS[2] + ZE_ROWS[3]) / 2 + 0.25, 0.42, -1.85], [(ZE_ROWS[2] + ZE_ROWS[3]) / 2, 0.08, -2.6], 36, [(ZE_ROWS[2] + ZE_ROWS[3]) / 2 + 0.2, 0.34, -2.05], [(ZE_ROWS[2] + ZE_ROWS[3]) / 2, 0.08, -2.6], 32),
    actors: () => [] },
  // ---- L06 um mês depois: chega a praga (mariposas no fim de tarde, lagarta no cartucho)
  { a: 21.35, b: 23.35, light: "dusk", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [5.5, 2.4, 3.6], [4.4, 1.6, -3], 46, [5.0, 2.3, 2.8], [4.6, 1.7, -3.5], 44),
    actors: () => [] },
  { a: 23.35, b: 25.1, light: "day", macro: true, blur: 5, focus: () => V(...M(0, 0.98, 0)),
    cam: (u, t) => crash(glide(u, M(0.3, 2.3, 1.5), M(0, 0.95, 0), 42, M(0.2, 1.9, 1.1), M(0, 0.95, 0), 38), t, T("lagarta-do", 23), 30),
    actors: () => [] },
  // ---- L07 dentro do miolo, comendo as folhas novas
  { a: 25.1, b: 26.9, light: "day", macro: true, blur: 6, focus: () => V(...M(0, 1.0, 0.05)),
    cam: (u) => glide(u, M(0.1, 1.48, 0.58), M(0, 0.98, 0), 36, M(0.08, 1.4, 0.48), M(0, 0.98, 0), 34),
    actors: () => [] },
  { a: 26.9, b: 28.85, light: "day", macro: true, blur: 4, focus: lookPt,
    cam: (u) => glide(u, M(-0.3, 1.7, 1.0), M(0, 0.95, 0), 40, M(-0.5, 2.3, 1.8), M(0, 0.9, 0), 44),
    actors: () => [] },
  // ---- L08 o Tonho e o veneno: três passadas
  { a: 28.85, b: 30.6, light: "day", blur: 3, focus: (t) => V(SPR[0][0], 1.2, sprayZ(0, t, 28.85, 30.6)),
    cam: (u, t) => { const z = sprayZ(0, t, 28.85, 30.6); return { pos: V(SPR[0][0] + 0.2, 2.3, z + 2.2), look: V(SPR[0][0], 1.0, z), fov: 42 }; },
    actors: (t) => [on("tonho", SPR[0][0], sprayZ(0, t, 28.85, 30.6), 0, "stern", { mode: "stroll", phase: (t * 1.3) % 1, tool: spray(t) })] },
  { a: 30.6, b: 31.8, light: "day", blur: 3, focus: (t) => V(SPR[1][0], 1.2, sprayZ(1, t, 30.6, 31.8)),
    cam: (u) => glide(u, [SPR[1][0] + 0.3, 3.4, 0.4], [SPR[1][0], 0.8, -3.0], 44, [SPR[1][0] + 0.3, 3.2, -0.6], [SPR[1][0], 0.8, -4.3], 44),
    actors: (t) => [on("tonho", SPR[1][0], sprayZ(1, t, 30.6, 31.8), 0, "nervous", { mode: "stroll", phase: (t * 1.3) % 1, tool: spray(t) })] },
  { a: 31.8, b: 32.6, light: "day", blur: 3, focus: lookPt,
    cam: (u) => glide(u, [SPR[1][0] + 0.15, 3.3, -1.5], [SPR[1][0], 0.9, -4.9], 42, [SPR[1][0] + 0.15, 3.2, -2.0], [SPR[1][0], 0.9, -5.3], 40),
    actors: (t) => [on("tonho", SPR[1][0], -4.6 - (t - 31.8) * 0.8, 0, "nervous", { mode: "stroll", phase: (t * 1.3) % 1, tool: spray(t) })] },
  { a: 32.6, b: 34.0, light: "day", blur: 9, focus: face(SPR[2][0], 0.5),
    cam: (u) => glide(u, [SPR[2][0] + 0.4, 1.5, 0.5 + 1.7], [SPR[2][0], 1.45, 0.5], 30, [SPR[2][0] + 0.3, 1.5, 0.5 + 1.5], [SPR[2][0], 1.46, 0.5], 28),
    actors: (t) => [on("tonho", SPR[2][0], 0.5, 0, "angry", { emote: "sweat", tool: spray(t) })] },
  // ---- L09 a lagarta, escondida no cartucho, nem molhou
  { a: 34.0, b: 35.6, light: "day", macro: true, blur: 4, focus: () => V(...M(0, 1.0, 0)),
    cam: (u) => glide(u, M(0.2, 2.6, 1.6), M(0, 0.95, 0), 40, M(0.15, 2.2, 1.2), M(0, 0.95, 0), 38),
    actors: () => [] },
  { a: 35.6, b: 37.3, light: "day", macro: true, blur: 6, focus: () => V(...M(0, 0.98, 0.05)),
    cam: (u, t) => crash(glide(u, M(0.1, 1.46, 0.56), M(0, 0.98, 0), 34, M(0.08, 1.4, 0.48), M(0, 0.98, 0), 32), t, T("molhou", 36) - 0.05, 26),
    actors: () => [] },
  // ---- L10 chamada no meio: marca o vizinho e segue
  { a: 37.3, b: 39.65, light: "day", blur: 3, focus: face(0, FT[1], 1.2),
    cam: (u) => glide(u, [0.1, 1.45, 5.4], [0, 1.1, 1.0], 40, [0.0, 1.42, 4.7], [0, 1.1, 1.0], 38),
    actors: (t) => [on("ze", FZ[0], FZ[1], 1, "smile"), on("tonho", FT[0], FT[1], -1, "nervous", { headTilt: 6 * Math.sin(t * 3) })] },
  { a: 39.65, b: 42.4, light: "day", blur: 10, focus: face(FZ[0], FZ[1]),
    cam: (u) => glide(u, [FZ[0] - 0.4, 1.5, FZ[1] + 1.75], [FZ[0], 1.45, FZ[1]], 30, [FZ[0] - 0.3, 1.5, FZ[1] + 1.5], [FZ[0], 1.46, FZ[1]], 27),
    actors: () => [on("ze", FZ[0], FZ[1], 1, "grin", { emote: "sparkle" })] },
  // ---- L11 colheita: o milho do Tonho todo furado
  { a: 42.4, b: 44.35, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [6.5, 4.2, 5.0], [5.0, 0.8, -4], 46, [5.8, 3.4, 3.6], [5.0, 0.9, -4.5], 44),
    actors: () => [] },
  { a: 44.35, b: 46.55, light: "golden", blur: 9, focus: face(3.55, 0.0),
    cam: (u, t) => crash(glide(u, [3.95, 1.5, 1.7], [3.55, 1.45, 0], 32, [3.85, 1.5, 1.5], [3.55, 1.46, 0], 30), t, T("furado", 44) - 0.04, 26),
    actors: (t) => [on("tonho", 3.55, 0.0, 0, t < T("furado", 44) ? "nervous" : "shock", { take: T("furado", 44), emote: t > T("furado", 44) ? "shock" : "sweat" })] },
  // ---- L12 e o do Zé, verdinho
  { a: 46.55, b: 48.95, light: "golden", blur: 3, focus: face(-2.65, 0.15, 1.3),
    cam: (u) => glide(u, [-0.6, 1.5, 3.3], [-2.8, 1.1, -0.6], 42, [-1.2, 1.5, 2.6], [-3.0, 1.2, -0.8], 38),
    actors: (t) => [on("ze", -2.65, 0.45, 1, "grin", { emote: t > T("verdinho", 46) ? "sparkle" : undefined, take: T("verdinho", 46) })] },
  // ---- L13 o Tonho vai tirar satisfação com o Doutor Gustavo
  { a: 48.95, b: 51.8, light: "golden", blur: 3, focus: (t) => V(lerp(0.9, GT[0], clamp01((t - 49) / 2.2)), 1.2, GT[1]),
    cam: (u) => glide(u, [1.2, 1.5, 6.2], [1.8, 1.1, GT[1]], 42, [2.4, 1.45, 5.6], [3.0, 1.1, GT[1]], 40),
    actors: (t) => { const k = clamp01((t - 49) / 2.2); return [on("tonho", lerp(0.9, GT[0], k), GT[1], k < 1 ? 1 : 1, "angry", { mode: k < 1 ? "stroll" : "stand", phase: (t * 1.4) % 1 }), on("gus", GUS[0], GUS[1], -1, "smile")]; } },
  // ---- L14 o Gustavo explica: armadilha de cheiro, empurra-puxa
  { a: 51.8, b: 55.8, light: "golden", blur: 10, focus: face(GUS[0], GUS[1]),
    cam: (u) => glide(u, [GUS[0] - 0.45, 1.5, GUS[1] + 1.75], [GUS[0], 1.45, GUS[1]], 30, [GUS[0] - 0.35, 1.5, GUS[1] + 1.5], [GUS[0], 1.46, GUS[1]], 27),
    actors: () => [on("gus", GUS[0], GUS[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  // ---- L15 o desmódio fede pra mariposa: ela chega, sente e vai embora (o empurra)
  { a: 55.8, b: 58.1, light: "day", blur: 2, focus: (t) => mothAt(t)[0] ? V(mothAt(t)[0].x, mothAt(t)[0].y, mothAt(t)[0].z) : V(-2.6, 0.6, -3),
    cam: (u) => glide(u, [-1.0, 2.2, 1.2], [-2.6, 0.9, -3.2], 46, [-1.3, 2.0, 0.5], [-2.8, 1.0, -3.4], 44),
    actors: () => [] },
  { a: 58.1, b: 59.85, light: "day", blur: 6, focus: () => V(-2.65, 1.25, -3.0),
    cam: (u) => glide(u, [-2.45, 1.32, -2.0], [-2.65, 1.24, -3.0], 34, [-2.5, 1.3, -2.25], [-2.65, 1.24, -3.0], 30),
    actors: () => [] },
  { a: 59.85, b: 61.45, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-1.6, 2.4, 2.4], [-1.5, 1.2, -3], 44, [-1.2, 2.5, 2.8], [-0.4, 1.5, -2.5], 46),
    actors: () => [] },
  // ---- L16 o capim da beirada atrai: ela bota os ovos lá (o puxa)
  { a: 61.45, b: 63.4, light: "day", blur: 3, focus: lookPt,
    cam: (u) => glide(u, [-2.2, 0.9, 2.6], [-3.4, 0.7, BORDER_Z], 44, [-2.6, 0.95, 2.1], [-3.6, 0.75, BORDER_Z], 40),
    actors: () => [] },
  { a: 63.4, b: 65.0, light: "day", blur: 6, focus: () => V(-3.5, 0.92, BORDER_Z + 0.08),
    cam: (u) => glide(u, [-3.3, 1.0, BORDER_Z + 1.1], [-3.5, 0.9, BORDER_Z], 34, [-3.35, 1.0, BORDER_Z + 0.9], [-3.5, 0.9, BORDER_Z], 30),
    actors: () => [] },
  { a: 65.0, b: 66.6, light: "day", blur: 6, focus: () => V(-3.5, 0.74, BORDER_Z + 0.08),
    cam: (u, t) => crash(glide(u, [-3.4, 0.82, BORDER_Z + 0.75], [-3.5, 0.74, BORDER_Z], 32, [-3.42, 0.8, BORDER_Z + 0.62], [-3.5, 0.74, BORDER_Z], 30), t, T("puxa", 65) - 0.04, 24),
    actors: () => [] },
  // ---- L17 e as vespinhas caçam as lagartas
  { a: 66.6, b: 68.05, light: "day", macro: true, blur: 4, focus: lookPt,
    cam: (u) => glide(u, M(0.8, 1.9, 1.4), M(0.1, 1.05, 0), 42, M(0.5, 1.7, 1.0), M(0.05, 1.0, 0), 38),
    actors: () => [] },
  { a: 68.05, b: 69.8, light: "day", macro: true, blur: 6, focus: (t) => V(...M(0, 1.05 + Math.max(0, t - 68.5) * 0.25, 0.05)),
    cam: (u) => glide(u, M(0.12, 1.5, 0.7), M(0, 1.0, 0), 36, M(0.1, 1.7, 0.85), M(0, 1.25, 0), 38),
    actors: () => [] },
  // ---- L18 a pesquisa: 250 roças na África, lagarta caiu mais de 80%
  { a: 69.8, b: 72.8, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-4.8, 11, 9], [-4.8, 0, -5], 46, [-2.4, 13, 11], [0, 0, -5.5], 50),
    actors: () => [] },
  { a: 72.8, b: 76.5, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0, 2.3, 6.6], [0, 0.95, 0.2], 46, [0, 2.1, 5.8], [0, 1.0, 0.0], 44),
    actors: () => [on("ze", FZ[0], FZ[1] + 0.3, 1, "grin"), on("tonho", FT[0] + 0.3, FT[1] + 0.3, -1, "nervous", { emote: "sweat" })] },
  // ---- L19 no dia seguinte: o Tonho de enxada na mão
  { a: 76.5, b: 78.45, light: "day", blur: 3, focus: (t) => V(lerp(1.8, -1.4, clamp01((t - 76.6) / 1.8)), 1.2, 1.6),
    cam: (u) => glide(u, [0.6, 1.4, 6.0], [0.2, 1.1, 1.6], 42, [-0.4, 1.4, 5.4], [-0.8, 1.1, 1.6], 40),
    actors: (t) => { const k = clamp01((t - 76.6) / 1.8); return [on("tonho", lerp(1.8, -1.4, k), 1.6 + Math.sin(k * Math.PI) * 0.6 /* contorna a ponta da cerca */, -1, "nervous", { mode: k < 1 ? "stroll" : "stand", phase: (t * 1.3) % 1, tool: { kind: "hoe", k: 0.1 }, emote: "sweat" }), on("ze", -2.6, 1.5, 1, "grin")]; } },
  { a: 78.45, b: 80.25, light: "day", blur: 10, focus: face(-1.4, 1.6),
    cam: (u) => glide(u, [-1.0, 1.5, 1.6 + 1.75], [-1.4, 1.45, 1.6], 30, [-1.08, 1.5, 1.6 + 1.5], [-1.4, 1.46, 1.6], 27),
    actors: () => [on("tonho", -1.4, 1.6, -1, "nervous", { emote: "sweat", tool: { kind: "hoe", k: 0.1 } })] },
  // ---- L20 o fecho do Zé
  { a: 80.25, b: 81.6, light: "day", blur: 10, focus: face(-2.6, 1.5),
    cam: (u) => glide(u, [-2.95, 1.5, 1.5 + 1.75], [-2.6, 1.45, 1.5], 30, [-2.88, 1.5, 1.5 + 1.5], [-2.6, 1.46, 1.5], 27),
    actors: () => [on("ze", -2.6, 1.5, 1, "smile", { talkExpr: "smile_talk", lip: "Z" })] },
  { a: 81.6, b: TOTAL_S + 0.2, light: "day", blur: 3, focus: face(-3.0, 0.5, 1.1),
    cam: (u, t) => crash(glide(u, [-1.2, 1.3, 3.4], [-2.6, 0.9, 0.6], 42, [-1.5, 1.3, 3.0], [-2.6, 0.95, 0.6], 40), t, T("capim", 82) - 0.05, 32),
    actors: (t) => [on("tonho", -3.0, 0.5, -1, t < T("capim", 82) ? "nervous" : "shock", { tool: t < T("arranca", 81) ? hoe(t, 1.7) : { kind: "hoe", k: 0.05 }, take: T("capim", 82), emote: t > T("capim", 82) ? "shock" : undefined }),
      on("ze", -1.6, 1.3, -1, "smile", { talkExpr: "smile_talk", lip: "Z" })] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- estado das plantas
export const growAt = (t: number) => (t < 21.35 ? 0.62 : 1);
export const capimAt = (t: number) => (t < 3.45 ? 1 : t < 15.0 ? 0 : t < 18.0 ? sm((t - 15.1) / 2.6) : 1);
export const desmoAt = (t: number) => (t < 3.45 ? 1 : t < 18.0 ? 0 : t < 21.35 ? sm((t - 18.05) / 2.6) : 1);
export const damageAt = (t: number) => (t < 25 ? 0 : t < 42.4 ? 0.5 * sm((t - 25) / 15) : t < 72.8 ? 1 : 0.6);
export const macroBadAt = (t: number) => (t >= 26.9 && t < 37.3 ? 1 : 0);

// ---------------- bichos e partículas
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const flap = (t: number, i = 0) => (Math.floor(t * 12 + i) % 2);
export const larvaAt = (t: number): Bill[] => {
  const C = (f: number, s = 0.55, dy = 0): Bill => ({ x: MAC.x - 0.12, y: MAC.y + 0.93 + dy, z: MAC.z + 0.08, f, s });
  if (t >= 23.35 && t < 25.1) return t > T("lagarta-do", 23) - 0.1 ? [C(flap(t / 2))] : [];
  if (t >= 25.1 && t < 28.85) return [C(flap(t / 2))];
  if (t >= 34.0 && t < 37.3) return [C(t > 35.0 ? 2 : flap(t / 2), 0.55, -0.02)];
  if (t >= 66.6 && t < 68.5) return [C(flap(t / 2))];
  if (t >= 68.5 && t < 69.8) return []; // a vespinha carrega
  return [];
};
export const waspAt = (t: number): Bill[] => {
  if (t >= 66.6 && t < 68.5) { const k = sm((t - 66.6) / 1.9); return [{ x: MAC.x + lerp(1.4, 0.05, k), y: MAC.y + lerp(1.8, 1.12, k), z: MAC.z + lerp(0.8, 0.12, k), f: flap(t), s: 0.6 }]; }
  if (t >= 68.5 && t < 69.8) return [{ x: MAC.x + 0.02, y: MAC.y + 1.12 + (t - 68.5) * 0.3, z: MAC.z + 0.12, f: 2, s: 0.6 }];
  return [];
};
export const mothAt = (t: number): Bill[] => {
  if (t >= 21.35 && t < 23.35) return [0, 1, 2].map((i) => ({ x: 3.0 + i * 1.6 + Math.sin(t * 2 + i) * 0.4, y: 1.9 + Math.sin(t * 3 + i * 2) * 0.2 - (t - 21.35) * 0.15, z: -2.5 - i * 0.8, f: flap(t, i), s: 0.6 }));
  if (t >= 55.8 && t < 58.1) { const k = sm((t - 55.8) / 2.3); return [{ x: lerp(-1.7, -2.65, k), y: lerp(1.75, 1.3, k), z: lerp(-0.4, -3.0, k), f: flap(t), s: 0.8 }]; }
  if (t >= 58.1 && t < 59.85) return [{ x: -2.65, y: 1.25 + Math.sin(t * 5) * 0.02, z: -3.0, f: t > T("sente", 58) ? 2 : flap(t), s: 0.32 }];
  if (t >= 59.85 && t < 61.45) { const k = sm((t - 59.85) / 1.5); return [{ x: lerp(-2.4, -0.7, k), y: lerp(1.3, 2.0, k), z: lerp(-3.0, 0.2, k), f: k < 0.15 ? 2 : flap(t), s: 0.7 }]; }
  if (t >= 61.45 && t < 63.4) { const k = sm((t - 61.45) / 1.95); return [{ x: lerp(-1.2, -3.45, k), y: lerp(1.6, 1.0, k), z: lerp(1.0, BORDER_Z + 0.1, k), f: flap(t), s: 0.32 }]; }
  if (t >= 63.4 && t < 65.0) return [{ x: -3.5, y: 0.98, z: BORDER_Z + 0.1, f: 3, s: 0.26 }];
  if (t >= 65.0 && t < 66.6) return [{ x: -3.5 + (t - 65) * 0.2, y: 0.98 + (t - 65) * 0.35, z: BORDER_Z + 0.12, f: flap(t), s: 0.24 }];
  return [];
};
export const eggsAt = (t: number): Bill[] => (t >= 64.4 && t < 66.6 ? [{ x: -3.5, y: 0.72, z: BORDER_Z + 0.09, f: 0, s: 0.32 * sm((t - 64.4) / 0.4) + 0.001 }] : []);
export const smellAt = (t: number): Bill[] => {
  const out: Bill[] = [];
  if (t >= 55.8 && t < 61.45) for (let i = 0; i < N_SMELLS; i++) { const ph = (t * 0.6 + rr(i)) % 1, x = -0.9 - rr(i + 3) * 4.2, z = -1.0 - rr(i + 5) * 4.0;
    out.push({ x: x + Math.sin(t * 2 + i) * 0.05, y: 0.15 + ph * 1.4, z, f: 0, s: 0.5 * Math.sin(ph * Math.PI) + 0.001 }); }
  if (t >= 61.45 && t < 65.0) for (let i = 0; i < 10; i++) { const ph = (t * 0.55 + rr(i + 20)) % 1, x = -2.0 - rr(i + 23) * 3.2;
    out.push({ x, y: 0.7 + ph * 1.0, z: BORDER_Z + (rr(i + 25) - 0.5) * 0.3, f: 1, s: 0.42 * Math.sin(ph * Math.PI) + 0.001 }); }
  return out;
};
/** gotinhas: nuvem saindo do bico do Tonho (nas tomadas de campo) ou caindo no cartucho e espirrando de volta */
export const dropsAt = (t: number, pose?: ActorPose): Bill[] => {
  const out: Bill[] = [];
  if (pose?.tool?.kind === "spray") for (let i = 0; i < N_DROPS; i++) { const ph = (t * 1.6 + rr(i)) % 1;
    out.push({ x: pose.x + 0.55 + ph * 0.5 + (rr(i + 2) - 0.5) * 0.3, y: 0.85 - ph * 0.8 + (rr(i + 4) - 0.5) * 0.1, z: pose.z + (rr(i + 6) - 0.5) * 0.4, f: 0, s: 1.2 * (1 - ph) + 0.001 }); }
  if (t >= 34.0 && t < 37.3) for (let i = 0; i < N_DROPS; i++) { const ph = (t * 0.9 + rr(i)) % 1, a = rr(i + 9) * 6.28, r = 0.3 + rr(i + 11) * 0.9;
    const bounce = ph > 0.7; out.push({ x: MAC.x + Math.cos(a) * r * (bounce ? 1 + (ph - 0.7) * 2 : 1), y: MAC.y + (bounce ? 1.25 + (ph - 0.7) * 1.2 - (ph - 0.7) ** 2 * 5 : 2.6 - ph * 1.9), z: MAC.z + Math.sin(a) * r, f: 0, s: 2.2 }); }
  return out;
};

// ---------------- luz
export const lightAt = (t: number): LightState => LIGHTS[segAt(t).light];
export const macroAt = (t: number) => !!segAt(t).macro;

// ---------------- plaquinhas penduradas, folhinha, botões
export type Tag = { a: number; b: number; text: string; color: string; sub?: string };
export const TAGS: Tag[] = [
  { a: T("prestar", 11) - 0.05, b: 15.0, text: "APOSTA: 1 ANO DE CAPINA", color: "#ffd23a" },
  { a: T("capim", 16) - 0.05, b: 18.0, text: "CAPIM NA BEIRADA", color: "#9be35a" },
  { a: T("desmódio", 20) - 0.05, b: 21.35, text: "DESMÓDIO NO MEIO", color: "#c89bff" },
  { a: T("lagarta-do", 23) - 0.05, b: 28.85, text: "LAGARTA-DO-CARTUCHO", color: "#ff7a5a" },
  { a: T("Passou", 30) - 0.05, b: T("Passou", 31.7) - 0.05, text: "VENENO: 1ª PASSADA", color: "#7fd0ff" },
  { a: T("Passou", 31.7) - 0.05, b: T("Passou", 32.5) - 0.05, text: "VENENO: 2ª PASSADA", color: "#7fd0ff" },
  { a: T("Passou", 32.5) - 0.05, b: 34.0, text: "VENENO: 3ª PASSADA", color: "#7fd0ff" },
  { a: T("empurra-puxa", 54) - 0.05, b: 55.8, text: "EMPURRA-PUXA", color: "#ffd23a" },
  { a: T("empurra", 60.5) - 0.05, b: 61.45, text: "DESMÓDIO = EMPURRA", color: "#c89bff" },
  { a: T("puxa", 66) - 0.05, b: 66.6, text: "CAPIM = PUXA", color: "#9be35a" },
  { a: T("vespinhas", 68) - 0.05, b: 69.8, text: "VESPINHAS CAÇAM A LAGARTA", color: "#ffb84a" },
  { a: T("duzentas", 71) - 0.05, b: 72.8, text: "250 ROÇAS NA ÁFRICA", color: "#ffd23a", sub: "Midega e outros, 2018" },
  { a: T("oitenta", 75) - 0.1, b: 76.5, text: "−82% DE LAGARTA", color: "#9be35a", sub: "Midega e outros, 2018" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
export const CALS: Tag[] = [
  { a: 21.4, b: 23.2, text: "1 MÊS DEPOIS", color: "#c2402f" },
  { a: 42.45, b: 44.2, text: "COLHEITA", color: "#d98a1a" },
  { a: 76.55, b: 78.3, text: "DIA SEGUINTE", color: "#2f6b45" },
];
/** chamada no meio: botões que pulam na hora da palavra */
export const CTA = { a: 37.3, b: 42.4, mark: T("marca", 39), follow: T("segue", 40), like: T("final", 41) };

/** transições e tremores */
export const WHIPS = [3.45, 15.0, 21.35, 23.35, 28.85, 34.0, 42.4, 55.8, 61.45, 66.6, 69.8, 76.5];
export const SHAKES: [number, number, number][] = [[T("propós", 2), 0.35, 0.02], [T("lagarta-do", 23), 0.35, 0.02], [T("furado", 44), 0.3, 0.02], [T("capim", 82), 0.4, 0.02]];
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
