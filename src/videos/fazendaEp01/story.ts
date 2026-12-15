// A FAZENDA DO ZÉ — EP. 1: o galinheiro (teste pedido pelo dono, 15/12/2026). Linha do tempo nos tempos da voz
// (audio_fazenda01/captions.json, 75,98 s). Receita do modelo do capim: cortes de 1,5 a 2,5 s, closes grandes,
// plaquinhas penduradas com a medida de cada passo (fonte Embrapa/Sebrae), chamada no meio, folhinha no salto de tempo,
// o Tonho teimoso perde e a piada fecha. A obra vai brotando peça por peça no lote do morrinho.
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { LIGHTS, LightState, LightKey, Bill, groundY, LOT } from "../fazenda/farm";
import { CoopBuild, COOP_DONE, COOP_NONE, GW, GD } from "../fazenda/coop";

export const FPS = 30, TOTAL_S = 76.6, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["galinheiro", "galinheiro!", "dezesseis", "córrego", "alto,", "leste", "oeste.", "seis", "trinta.", "mureta", "tela", "Tela?", "Bobagem!", "marca", "segue,", "poleiro.", "Vinte", "cinco", "centímetros", "ninhos.", "quatro", "tampa", "fora.", "maravalha.", "Dez", "porta", "gambá", "fresta.", "ovo?", "fora!", "Comenta"];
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
const HT = LOT.galinheiro.y;

// ---------------- elenco
export type Who = "ze" | "tonho" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "laugh" | "shock";
export type Tool = { kind: "hoe" | "spray" | "hammer"; k: number };
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "N" | "Z" | "G";
  mode?: "stand" | "stroll"; phase?: number; scale?: number; emote?: Emote; wave?: number; headTilt?: number; take?: number; tool?: Tool };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: gy(x, z), facing, expr, ...more });
/** martelo: 0 erguido .. 1 batido */
const hamAt = (t: number, sp = 2.2) => { const k = (t * sp) % 1; return k < 0.55 ? 0.1 : k < 0.68 ? 0.1 + 0.9 * (k - 0.55) / 0.13 : 1 - 0.9 * (k - 0.68) / 0.32; };
const hammer = (t: number): Tool => ({ kind: "hammer", k: hamAt(t) });
export const HAMMER_SPANS: [number, number][] = [[15.5, 17.75], [29.75, 31.6]];
export const HAMMER_HITS = (() => { const out: number[] = []; for (const [a, b] of HAMMER_SPANS) for (let n = Math.ceil(a * 2.2); (n + 0.68) / 2.2 < b; n++) { const h = (n + 0.68) / 2.2; if (h >= a) out.push(h); } return out; })();

/** marcas no morrinho (o galinheiro ocupa x -1,25..1,25 e z -1..1; a frente com a porta é +z) */
const ZE = [-0.45, 1.95], TN = [0.45, 1.95], GU = [0.5, 2.0];
const ZH = [-1.8, 1.4];                 // Zé martelando a estaca do canto da frente-oeste
const GW_ = [-2.35, -0.85];            // Gustavo do lado oeste (ninhos)
const ZN = [-2.05, 0.5];               // Zé na tampa do ninho, por fora
const ZD = [1.55, 1.6];                // Zé na porta
const TC = [-10.85, 2.55];             // Tonho no sítio dele
const TM = [-2.75, 1.45];              // Tonho de manhã, pedindo ovo

export type Seg = { a: number; b: number; light: LightKey; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3 };
const face = (x: number, z: number, h = 1.45) => () => V(x, gy(x, z) + h, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
/** close de rosto (a lente e o recuo de close ficam no componente quando blur >= 9) */
const close = (x: number, z: number, side: number, crashT?: number, f1 = 24) => (u: number, t: number) => {
  const y = gy(x, z); const c = glide(u, [x + side * 0.45, y + 1.5, z + 1.75], [x, y + 1.45, z], 30, [x + side * 0.35, y + 1.5, z + 1.5], [x, y + 1.46, z], 27);
  return crashT === undefined ? c : crash(c, t, crashT, f1);
};

export const SEGS: Seg[] = [
  // ---- L01 a fazenda vista do alto: o lote vazio piscando
  { a: 0, b: 2.3, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [2, 15, 16], [0, HT, -1], 44, [1.2, 9, 10.5], [0, HT, 0], 42), actors: () => [on("ze", ZE[0], ZE[1], 1, "smile"), on("tonho", TN[0], TN[1], -1, "smile")] },
  { a: 2.3, b: 3.85, light: "day", blur: 3, focus: face(0, ZE[1], 1.25),
    cam: (u) => glide(u, [0.2, HT + 1.45, 6.9], [0, HT + 1.05, 1.95], 40, [0.1, HT + 1.42, 6.3], [0, HT + 1.05, 1.95], 38),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "smile", { talkExpr: "smile_talk", lip: "Z", wave: 0.5 }), on("tonho", TN[0], TN[1], -1, "smile")] },
  { a: 3.85, b: 5.95, light: "day", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1, T("galinheiro", 3.5) - 0.04),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", take: T("galinheiro", 3.5), emote: t > T("galinheiro", 3.5) ? "sparkle" : undefined })] },
  // ---- L02 o Tonho: "bate quatro tábuas na beira do córrego"
  { a: 5.95, b: 7.9, light: "day", blur: 10, focus: face(TN[0], TN[1]), cam: close(TN[0], TN[1], 1),
    actors: (t) => [on("tonho", TN[0], TN[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", take: 6.15, emote: t > 6.3 ? "laugh" : undefined })] },
  { a: 7.9, b: 9.75, light: "day", blur: 2, focus: face(TN[0], TN[1], 1.2),
    cam: (u) => glide(u, [2.9, HT + 1.6, 3.4], [-6, 0.2, 1.8], 46, [2.6, HT + 1.5, 3.2], [-8.4, 0.0, 1.8], 44),
    actors: (t) => [on("tonho", 0.4, 2.6, -1, "grin", { talkExpr: "happy_talk", lip: "N", wave: Math.sin(t * 7) })] },
  // ---- L03 o Gustavo: passo um, lugar alto e o vento levando o cheiro
  { a: 9.75, b: 11.3, light: "day", blur: 10, focus: face(GU[0], GU[1]), cam: close(GU[0], GU[1], 1),
    actors: () => [on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G", headTilt: -6 })] },
  { a: 11.3, b: 13.3, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-9.6, 0.35, 5.2], [0, HT + 0.6, 0.6], 40, [-9.0, 0.6, 6.4], [0, HT + 0.6, 0.6], 38),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "smile"), on("gus", GU[0], GU[1], -1, "smile", { wave: 0.5 })] },
  { a: 13.3, b: 15.4, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [11.5, 2.3, 1.8], [0, HT + 0.5, 0], 38, [10.6, 2.2, 1.6], [0, HT + 0.5, 0], 36),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "smile"), on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  // ---- L04 o Zé finca as estacas
  { a: 15.4, b: 17.8, light: "day", blur: 3, focus: face(ZH[0], ZH[1], 1.0),
    cam: (u) => glide(u, [-0.6, HT + 1.25, 4.4], [-1.45, HT + 0.75, 1.2], 40, [-0.9, HT + 1.15, 3.8], [-1.45, HT + 0.7, 1.15], 38),
    actors: (t) => [on("ze", ZH[0], ZH[1], 1, "grin", { tool: hammer(t) })] },
  // ---- L05 passo dois: comprido de leste pra oeste; o sol passa por cima
  { a: 17.8, b: 19.65, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0.3, HT + 3.6, 7.4], [0, HT + 0.3, 0.6], 46, [0.2, HT + 3.0, 6.6], [0, HT + 0.3, 0.6], 46),
    actors: () => [on("gus", 2.1, 2.2, -1, "smile", { talkExpr: "smile_talk", lip: "G", wave: 0.6 })] },
  { a: 19.65, b: 22.45, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0.4, HT + 1.1, 6.6], [0, HT + 1.5, 0.6], 52, [0.2, HT + 1.15, 6.1], [0, HT + 1.6, 0.6], 52),
    actors: () => [on("gus", 2.1, 2.2, -1, "smile", { talkExpr: "smile_talk", lip: "G" }), on("ze", -2.0, 2.3, 1, "smile", { headTilt: 8 })] },
  // ---- L06 Zé: "e o tamanho, doutor?"
  { a: 22.45, b: 23.85, light: "day", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "nervous", { talkExpr: "nervous_talk", lip: "Z", headTilt: 8 })] },
  // ---- L07 até 6 galinhas por m²; 5 m² cabe 30
  { a: 23.85, b: 25.5, light: "day", blur: 10, focus: face(GU[0], GU[1]), cam: close(GU[0], GU[1], 1),
    actors: () => [on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  { a: 25.5, b: 27.8, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [0.4, HT + 8.4, 4.2], [0, HT, 0.5], 44, [0.3, HT + 7.6, 3.6], [0, HT, 0.5], 42),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "smile"), on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  { a: 27.8, b: 29.7, light: "day", blur: 3, focus: face(0, ZE[1], 1.25),
    cam: (u) => glide(u, [0.15, HT + 1.45, 6.9], [0.05, HT + 1.05, 1.95], 40, [0.1, HT + 1.42, 6.3], [0.05, HT + 1.05, 1.95], 38),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { emote: t > 28.6 ? "sparkle" : undefined, take: 28.6 }), on("gus", GU[0], GU[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  // ---- L08 passo três: mureta de tijolo e tela bem presa
  { a: 29.7, b: 31.65, light: "day", blur: 3, focus: () => V(-0.6, HT + 0.3, 1.0),
    cam: (u) => glide(u, [0.7, HT + 1.0, 5.4], [-1.2, HT + 0.5, 1.0], 36, [0.5, HT + 0.95, 5.0], [-1.2, HT + 0.5, 1.0], 34),
    actors: (t) => [on("ze", ZH[0], ZH[1], 1, "smile", { tool: hammer(t) })] },
  { a: 31.65, b: 33.5, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [3.8, HT + 1.9, 4.8], [0, HT + 0.9, 0], 44, [3.3, HT + 1.8, 4.3], [0, HT + 0.95, 0], 42),
    actors: () => [on("ze", ZE[0] - 0.6, ZE[1] + 0.2, 1, "grin"), on("gus", GU[0] + 0.5, GU[1], -1, "smile")] },
  // ---- L09 o Tonho no galinheiro de tábua dele: "Tela? Bobagem!"
  { a: 33.5, b: 34.85, light: "day", blur: 2, focus: face(TC[0], TC[1], 1.2),
    cam: (u) => glide(u, [-8.4, 1.5, 6.6], [-11.4, 0.8, 1.8], 42, [-8.8, 1.45, 6.0], [-11.4, 0.85, 1.8], 40),
    actors: (t) => [on("tonho", TC[0], TC[1], -1, "laugh", { talkExpr: "happy_talk", lip: "N", emote: "laugh", take: T("Bobagem", 33.5), wave: Math.sin(t * 7) })] },
  { a: 34.85, b: 36.35, light: "day", blur: 10, focus: face(TC[0], TC[1]), cam: close(TC[0], TC[1], 1),
    actors: () => [on("tonho", TC[0], TC[1], -1, "grin", { talkExpr: "happy_talk", lip: "N", emote: "laugh" })] },
  // ---- L10 chamada no meio: marca o vizinho e segue
  { a: 36.35, b: 38.7, light: "day", blur: 3, focus: face(TC[0], TC[1], 1.2),
    cam: (u) => glide(u, [-9.6, 1.4, 5.4], [-10.9, 1.05, 2.5], 40, [-9.9, 1.38, 4.8], [-10.9, 1.05, 2.5], 38),
    actors: (t) => [on("tonho", TC[0], TC[1], -1, "nervous", { headTilt: 6 * Math.sin(t * 3) })] },
  { a: 38.7, b: 41.7, light: "day", blur: 10, focus: face(ZE[0], ZE[1]), cam: close(ZE[0], ZE[1], -1),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { emote: "sparkle" })] },
  // ---- L11 passo quatro: o poleiro (dentro do galinheiro)
  { a: 41.7, b: 43.65, light: "day", blur: 3, focus: () => V(-0.1, HT + 0.56, -0.45),
    cam: (u) => glide(u, [0.85, HT + 1.15, 0.75], [-0.2, HT + 0.55, -0.45], 46, [0.7, HT + 1.05, 0.6], [-0.2, HT + 0.55, -0.45], 44),
    actors: () => [] },
  { a: 43.65, b: 45.95, light: "day", blur: 5, focus: () => V(-0.35, HT + 0.67, -0.41),
    cam: (u) => glide(u, [-0.3, HT + 0.95, 0.25], [-0.35, HT + 0.66, -0.42], 36, [-0.3, HT + 0.9, 0.12], [-0.35, HT + 0.66, -0.42], 32),
    actors: () => [] },
  { a: 45.95, b: 47.95, light: "day", blur: 3, focus: () => V(0, HT + 0.56, -0.45),
    cam: (u) => glide(u, [1.05, HT + 1.25, 0.8], [-0.3, HT + 0.55, -0.45], 50, [0.95, HT + 1.3, 0.85], [-0.4, HT + 0.55, -0.45], 52),
    actors: () => [] },
  // ---- L12 passo cinco: os ninhos, do lado de fora da parede oeste
  { a: 47.95, b: 49.9, light: "day", blur: 2, focus: () => V(-1.45, HT + 0.55, 0),
    cam: (u) => glide(u, [-4.6, HT + 1.4, 1.6], [-1.3, HT + 0.6, 0], 42, [-4.1, HT + 1.3, 1.3], [-1.3, HT + 0.6, 0], 40),
    actors: () => [on("gus", GW_[0], GW_[1], 1, "smile")] },
  { a: 49.9, b: 51.45, light: "day", blur: 4, focus: () => V(-1.45, HT + 0.55, 0),
    cam: (u) => glide(u, [-2.9, HT + 0.9, 0.7], [-1.45, HT + 0.55, -0.02], 40, [-2.7, HT + 0.85, 0.55], [-1.45, HT + 0.55, -0.02], 38),
    actors: () => [] },
  // ---- L13 tampa virada pra fora: pega o ovo sem entrar
  { a: 51.45, b: 53.4, light: "day", blur: 10, focus: face(GW_[0], GW_[1]), cam: close(GW_[0], GW_[1], -1),
    actors: () => [on("gus", GW_[0], GW_[1], 1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  { a: 53.4, b: 55.25, light: "day", blur: 4, focus: () => V(-1.45, HT + 0.75, 0),
    cam: (u) => glide(u, [-2.6, HT + 1.6, 0.5], [-1.45, HT + 0.6, 0.0], 42, [-2.45, HT + 1.5, 0.4], [-1.45, HT + 0.6, 0.0], 40),
    actors: () => [] },
  // ---- L14 passo seis: maravalha no chão; as galinhas entram
  { a: 55.25, b: 57.4, light: "day", blur: 3, focus: () => V(0, HT + 0.08, 0),
    cam: (u) => glide(u, [0.9, HT + 1.5, 0.75], [-0.2, HT + 0.05, -0.2], 46, [0.75, HT + 1.35, 0.6], [-0.2, HT + 0.05, -0.2], 44),
    actors: () => [] },
  { a: 57.4, b: 59.4, light: "day", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [2.0, HT + 1.4, 5.2], [0.2, HT + 0.7, 0.4], 42, [1.7, HT + 1.35, 4.6], [0.2, HT + 0.7, 0.4], 40),
    actors: () => [on("ze", ZD[0] + 0.3, ZD[1] + 0.3, -1, "grin")] },
  // ---- L15 a porta fechada toda noite
  { a: 59.4, b: 61.6, light: "dusk", blur: 3, focus: face(ZD[0], ZD[1], 1.3),
    cam: (u) => glide(u, [3.2, HT + 1.45, 4.2], [1.2, HT + 1.0, 1.3], 40, [2.8, HT + 1.4, 3.7], [1.2, HT + 1.0, 1.3], 38),
    actors: () => [on("ze", ZD[0], ZD[1], -1, "grin", { talkExpr: "happy_talk", lip: "Z", wave: 0.3 })] },
  // ---- L16 naquela noite: o gambá rodeia e não acha fresta
  { a: 61.6, b: 64.35, light: "night", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [3.6, HT + 2.6, 5.0], [0, HT + 0.4, 0], 44, [3.0, HT + 2.3, 4.4], [0, HT + 0.4, 0], 42), actors: () => [] },
  { a: 64.35, b: 65.85, light: "night", blur: 5, focus: () => V(0.4, HT + 0.18, 1.5),
    cam: (u) => glide(u, [1.0, HT + 0.45, 2.85], [0.4, HT + 0.22, 1.45], 34, [0.9, HT + 0.42, 2.6], [0.4, HT + 0.2, 1.45], 30), actors: () => [] },
  // ---- L17 já no do Tonho...
  { a: 65.85, b: 67.25, light: "night", blur: 2, focus: () => V(-11.5, 0.5, 1.6),
    cam: (u) => glide(u, [-9.4, 1.4, 5.0], [-11.6, 0.6, 1.4], 42, [-9.7, 1.3, 4.5], [-11.6, 0.6, 1.4], 38), actors: () => [] },
  // ---- L18 de manhã: o Tonho pede um ovo
  { a: 67.25, b: 69.35, light: "morning", blur: 10, focus: face(TM[0], TM[1]), cam: close(TM[0], TM[1], -1),
    actors: () => [on("tonho", TM[0], TM[1], 1, "nervous", { talkExpr: "nervous_talk", lip: "N", emote: "sweat", headTilt: 6 })] },
  // ---- L19 o Zé abre a tampa do ninho por fora
  { a: 69.35, b: 71.85, light: "morning", blur: 3, focus: () => V(-1.6, HT + 0.8, 0.2),
    cam: (u, t) => crash(glide(u, [-6.2, HT + 1.2, 2.6], [-1.55, HT + 0.75, 0.05], 46, [-5.8, HT + 1.15, 2.4], [-1.55, HT + 0.75, 0.05], 44), t, T("fora", 70.5) - 0.04, 28),
    actors: (t) => [on("ze", -2.0, -0.55, 1, "grin", { talkExpr: "happy_talk", lip: "Z", wave: 0.25, take: T("fora", 70.5), emote: t > T("fora", 70.5) ? "sparkle" : undefined }),
      on("tonho", -2.6, 1.0, 1, "nervous", { emote: "sweat" })] },
  // ---- L20 a fazenda do alto, com a primeira obra pronta
  { a: 71.85, b: TOTAL_S + 0.2, light: "golden", blur: 2, focus: lookPt,
    cam: (u) => glide(u, [2.6, HT + 2.6, 7.0], [0, HT + 0.8, 0], 42, [5, 14, 17], [0, HT, -1.5], 46),
    actors: () => [on("ze", -1.75, 1.25, 1, "grin", { wave: 0.6 }), on("gus", 1.8, 1.25, -1, "smile"), on("tonho", -2.45, 1.95, 1, "nervous")] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- a obra, etapa por etapa
const ramp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
export const coopAt = (t: number): CoopBuild => {
  if (t >= 61.6) return { ...COOP_DONE, lid: t >= 69.35 ? ramp(t, T("fora", 70.5) - 0.45, T("fora", 70.5)) : 0, egg: t >= 69.35 ? 1 : 0 };
  const b: CoopBuild = { ...COOP_NONE };
  b.stakes = ramp(t, 15.55, 17.6); b.arrow = t >= 17.8 && t < 22.45 ? ramp(t, 18.0, 18.8) : 0; b.sunK = clamp01((t - 19.75) / 2.5);
  b.posts = ramp(t, 19.1, 21.9); b.mureta = ramp(t, 30.2, 31.5); b.screen = ramp(t, 31.8, 32.9); b.roof = ramp(t, 32.6, 33.4);
  b.perch = ramp(t, 42.4, 43.3); b.tape = t >= 43.65 && t < 47.95 ? ramp(t, 43.9, 44.8) : 0;
  b.nests = ramp(t, 48.9, 49.8); b.lid = t >= 53.4 && t < 55.25 ? ramp(t, 53.75, 54.3) : 0; b.egg = t >= 53.4 && t < 55.25 ? 1 : 0;
  b.bed = ramp(t, 56.2, 56.9); b.door = ramp(t, 56.95, 57.35);
  b.doorOpen = t < 59.4 ? 1 : 1 - ramp(t, T("fechada", 59.5) - 0.1, T("fechada", 59.5) + 0.45);
  return b;
};
export const markerAt = (t: number) => (t < 2.3 ? 1 : 0);
/** galinhas do Zé dentro do galinheiro (aparecem quando a porta abre) e as do Tonho (somem depois do gambá) */
export const zeHensAt = (t: number) => t >= 57.4;
export const tonhoHensAt = (t: number) => t < 66.35;

// ---------------- gambá e penas
const walk = (t: number) => (Math.floor(t * 8) % 2);
export const gambaAt = (t: number): Bill | null => {
  if (t >= 61.6 && t < 64.35) { const a = -0.2 + (t - 61.6) / 2.75 * 5.3, x = Math.cos(a) * 1.95, z = Math.sin(a) * 1.55; return { x, y: gy(x, z) + 0.01, z, f: walk(t), s: 0.85, flip: -Math.sin(a) < 0 }; }
  if (t >= 64.35 && t < 65.85) return { x: 0.4, y: HT + 0.01, z: 1.45, f: t > T("fresta", 64.5) - 0.3 ? 4 : 0, s: 0.85, flip: true };
  if (t >= 65.85 && t < 67.25) { const k = clamp01((t - 65.85) / 0.6), out = t > 66.55; const x = out ? lerp(-11.35, -10.0, clamp01((t - 66.55) / 0.7)) : lerp(-10.1, -11.35, k), z = out ? lerp(1.9, 2.9, clamp01((t - 66.55) / 0.7)) : lerp(2.9, 1.9, k);
    return { x, y: gy(x, z) + 0.01, z, f: out ? 3 : k < 1 ? walk(t) : 2, s: 0.85, flip: !out }; }
  return null;
};
export const feathersAt = (t: number) => (t >= 66.2 && t < 67.25 ? { n: sm((t - 66.2) / 0.3), at: V(-11.6, 0.2, 1.4) } : null);

// ---------------- luz
export const lightAt = (t: number): LightState => LIGHTS[segAt(t).light];
export const nightAt = (t: number) => { const k = segAt(t).light; return k === "night" ? 1 : k === "dusk" ? 0.25 : 0; };

// ---------------- plaquinhas penduradas, folhinha, botões
export type Tag = { a: number; b: number; text: string; color: string; sub?: string };
export const TAGS: Tag[] = [
  { a: 0.1, b: 2.3, text: "A FAZENDA DO ZÉ", color: "#ffd23a", sub: "EPISÓDIO 1: O GALINHEIRO" },
  { a: T("dezesseis", 4) - 0.05, b: 5.95, text: "16 GALINHAS", color: "#ff9a4a" },
  { a: T("Passo", 11) - 0.05, b: 13.3, text: "PASSO 1: LUGAR ALTO", color: "#9be35a", sub: "que não alaga" },
  { a: 13.3, b: 15.4, text: "VENTO LEVA O CHEIRO", color: "#7fd0ff", sub: "pra longe da casa" },
  { a: T("Passo", 17.8) - 0.05, b: 19.65, text: "PASSO 2: LESTE → OESTE", color: "#ffd23a", sub: "comprido nesse sentido" },
  { a: 19.75, b: 22.45, text: "SOL PASSA POR CIMA", color: "#ffb84a", sub: "entra pouco lá dentro" },
  { a: T("Até", 23.9) - 0.05, b: 25.5, text: "ATÉ 6 GALINHAS POR m²", color: "#ff9a4a", sub: "Sebrae" },
  { a: T("cinco", 26) - 0.05, b: 27.8, text: "5 m² → CABE 30", color: "#ffd23a" },
  { a: T("dezesseis", 27.9) - 0.05, b: 29.7, text: "PRAS 16: SOBRA ESPAÇO", color: "#9be35a" },
  { a: T("Passo", 29.7) - 0.05, b: 33.5, text: "PASSO 3: MURETA + TELA", color: "#e8735a", sub: "tijolo embaixo, tela bem presa" },
  { a: T("Passo", 41.7) - 0.05, b: 45.95, text: "PASSO 4: POLEIRO", color: "#c89bff", sub: "25 cm por galinha (Embrapa)" },
  { a: 45.95, b: 47.95, text: "2 × 2 m = 16 LUGARES", color: "#c89bff" },
  { a: T("Passo", 47.95) - 0.05, b: 51.45, text: "PASSO 5: NINHOS", color: "#ffb84a", sub: "1 ninho pra cada 4 galinhas" },
  { a: T("Assim", 53.5) - 0.05, b: 55.25, text: "TAMPA PRA FORA", color: "#9be35a", sub: "pega o ovo sem entrar" },
  { a: T("Passo", 55.2) - 0.05, b: 59.4, text: "PASSO 6: MARAVALHA", color: "#e6cf8e", sub: "10 cm, sempre seca (Embrapa)" },
  { a: T("Episódio", 71.8) - 0.05, b: 73.1, text: "OBRA 1: PRONTA!", color: "#9be35a" },
  { a: 73.1, b: TOTAL_S, text: "QUAL A PRÓXIMA OBRA?", color: "#ffd23a", sub: "comenta aí" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
export const CALS: Tag[] = [
  { a: 61.65, b: 63.4, text: "NAQUELA NOITE", color: "#2a3a6a" },
  { a: 67.3, b: 68.9, text: "NO OUTRO DIA", color: "#2f6b45" },
];
export const CTA = { a: 36.35, b: 41.7, mark: T("marca", 38.5), follow: T("segue", 39.8), like: T("começando", 40.9) };

/** transições e tremores */
export const WHIPS = [5.95, 11.3, 15.4, 17.8, 25.5, 29.7, 33.5, 41.7, 47.95, 55.25, 61.6, 65.85, 67.25, 71.85];
export const SHAKES: [number, number, number][] = [[T("galinheiro", 3.5), 0.3, 0.02], [T("Bobagem", 33.5), 0.3, 0.02], [T("fora", 70.5), 0.35, 0.02],
  ...HAMMER_HITS.map((h): [number, number, number] => [h, 0.12, 0.006])];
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
void GW; void GD;
