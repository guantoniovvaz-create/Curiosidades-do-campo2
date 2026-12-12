// "Como fazer um galinheiro" — linha do tempo nos tempos da voz (audio_como_galinheiro/captions.json, 48,9 s).
// Formato "como fazer": gancho com o Zé fazendo errado, o Doutor Gustavo corrige, e cada PASSO aparece como plaquinha
// enquanto a peça correspondente brota no galinheiro. Fim: galinheiro pronto e cheio, "salva esse vídeo".
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { DAY, LightState, GH, GW, GD, HT, LOW, groundY, Build } from "./world";

export const FPS = 30, TOTAL_S = 48.9, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["galinheiro?", "lugar.", "alaga,", "alto,", "leste", "oeste.", "seis", "trinta!", "trinta", "poleiro.", "ninhos.", "fora...", "maravalha,", "dez", "hotel"];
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
export type Who = "ze" | "gus";
export type Emote = "sweat" | "anger" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "Z" | "G";
  phase?: number; scale?: number; emote?: Emote; wave?: number; take?: number; hammer?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: groundY(x, z), facing, expr, ...more });
/** golpes do martelo: 0 erguido .. 1 batido */
const hammerAt = (t: number) => { const k = (t * 3.2) % 1; return k < 0.55 ? 0 : k < 0.7 ? (k - 0.55) / 0.15 : 1 - (k - 0.7) / 0.3; };
export const HITS = (a: number, b: number) => { const out: number[] = []; for (let n = Math.ceil(a * 3.2); n / 3.2 < b; n++) out.push(n / 3.2 + 0.7 / 3.2); return out.filter((x) => x >= a && x < b); };

/** marcas */
const ZL = [LOW.x + 0.15, LOW.z + 0.55];             // Zé martelando o esteio torto na beira do córrego
const GL = [LOW.x + 1.25, LOW.z + 0.85];             // Gustavo chega do lado
const GTOP = [GH.x - 1.25, GH.z + 1.45];               // Gustavo no alto do morro, apontando o lugar
const ZPOST = [GH.x - GW / 2 + 0.42, GH.z + GD / 2 + 0.32]; // Zé martelando o esteio da frente (oeste)
const ZFRONT = [GH.x + 0.35, GH.z + GD / 2 + 0.85], GFRONT = [GH.x + 1.3, GH.z + GD / 2 + 0.95];
const ZIN = [GH.x - 0.55, GH.z - 0.1];              // Zé dentro, pregando o poleiro
const ZNEST = [GH.x - GW / 2 - 1.65, GH.z + 0.5];   // Zé do lado de fora dos ninhos
const PERCH = V(GH.x - 0.35, HT + 0.62, GH.z - GD / 2 + 0.55);
const NEST = V(GH.x - GW / 2 - 0.2, HT + 0.71, GH.z - 0.53 + 2 * 0.35 + 0.1);

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; hens?: number };
const face = (x: number, z: number, dy = 1.45) => () => V(x, groundY(x, z) + dy, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const YL = groundY(ZL[0], ZL[1]);

export const SEGS: Seg[] = [
  // ---- L01 gancho: o Zé martelando o esteio no barro, perto do córrego
  { a: 0, b: 1.42, blur: 10, focus: face(ZL[0], ZL[1]),
    cam: (u) => glide(u, [ZL[0] + 1.35, YL + 1.5, ZL[1] + 1.05], [ZL[0] + 0.03, YL + 1.42, ZL[1]], 30, [ZL[0] + 1.15, YL + 1.5, ZL[1] + 0.9], [ZL[0] + 0.03, YL + 1.44, ZL[1]], 27),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { hammer: hammerAt(t) })] },
  { a: 1.42, b: 2.86, blur: 4, focus: () => V(LOW.x + 0.6, LOW.y + 0.3, LOW.z),
    cam: (u) => glide(u, [LOW.x + 2.4, LOW.y + 0.55, LOW.z + 1.6], [LOW.x + 0.4, LOW.y + 0.3, LOW.z - 0.2], 40, [LOW.x + 1.9, LOW.y + 0.45, LOW.z + 1.9], [LOW.x + 0.2, LOW.y + 0.3, LOW.z - 0.1], 36),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { hammer: hammerAt(t) })] },
  { a: 2.86, b: 3.8, blur: 2, focus: lookPt,
    cam: (u) => glide(u, [LOW.x + 3.2, 2.2, LOW.z + 5.5], [LOW.x - 0.6, 0.0, LOW.z - 0.5], 46, [LOW.x + 4.2, 3.6, LOW.z + 7.2], [LOW.x + 1.6, 0.4, LOW.z - 1.5], 46),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { hammer: hammerAt(t) })] },
  // ---- L02 Zé: "aqui embaixo, perto do córrego"
  { a: 3.8, b: 6.6, blur: 9, focus: face(ZL[0], ZL[1]),
    cam: (u) => glide(u, [ZL[0] + 1.7, YL + 1.45, ZL[1] + 1.0], [ZL[0], YL + 1.38, ZL[1]], 32, [ZL[0] + 1.45, YL + 1.45, ZL[1] + 0.85], [ZL[0], YL + 1.4, ZL[1]], 30),
    actors: (t) => [on("ze", ZL[0], ZL[1], -1, "grin", { talkExpr: "happy_talk", lip: "Z", wave: t > wordT("córrego") ? 0.5 : undefined })] },
  // ---- L03 Gustavo: alaga — vai no alto
  { a: 6.6, b: 7.86, blur: 9, focus: face(GL[0], GL[1]),
    cam: (u) => glide(u, [GL[0] + 0.25, groundY(GL[0], GL[1]) + 1.45, GL[1] + 1.8], [GL[0], groundY(GL[0], GL[1]) + 1.4, GL[1]], 32, [GL[0] + 0.15, groundY(GL[0], GL[1]) + 1.46, GL[1] + 1.5], [GL[0], groundY(GL[0], GL[1]) + 1.42, GL[1]], 29),
    actors: () => [on("gus", GL[0], GL[1], -1, "stern", { talkExpr: "neutral_talk", lip: "G" }), on("ze", ZL[0], ZL[1], 1, "nervous", { emote: "sweat" })] },
  { a: 7.86, b: 9.6, blur: 3, focus: () => V(GTOP[0], HT + 1.0, GTOP[1]),
    cam: (u) => glide(u, [GTOP[0] - 3.2, HT + 1.5, GTOP[1] + 3.4], [GTOP[0] + 0.7, HT + 0.7, GTOP[1] - 0.6], 40, [GTOP[0] - 2.6, HT + 1.6, GTOP[1] + 2.9], [GTOP[0] + 0.8, HT + 0.75, GTOP[1] - 0.7], 36),
    actors: (t) => [on("gus", GTOP[0], GTOP[1], -1, "smile", { talkExpr: "smile_talk", lip: "G", wave: t > wordT("alto") - 0.1 ? 1 : undefined })] },
  { a: 9.6, b: 12.2, blur: 2, focus: lookPt,
    cam: (u) => glide(u, [GH.x - 3.6, HT + 1.9, GH.z + 3.6], [GH.x + 3.0, HT + 0.5, GH.z - 2.6], 46, [GH.x - 3.0, HT + 2.2, GH.z + 3.2], [GH.x + 4.6, HT + 0.2, GH.z - 4.2], 44),
    actors: () => [on("gus", GTOP[0], GTOP[1], 1, "smile", { talkExpr: "smile_talk", lip: "G", wave: 1 })] },
  // ---- L04 passo dois: esteios + leste→oeste
  { a: 12.2, b: 13.66, blur: 6, focus: () => V(ZPOST[0], HT + 1.2, ZPOST[1]),
    cam: (u) => glide(u, [ZPOST[0] + 1.6, HT + 1.4, ZPOST[1] + 2.0], [ZPOST[0] - 0.1, HT + 1.1, ZPOST[1] - 0.3], 38, [ZPOST[0] + 1.2, HT + 1.3, ZPOST[1] + 1.7], [ZPOST[0] - 0.1, HT + 1.1, ZPOST[1] - 0.3], 35),
    actors: (t) => [on("ze", ZPOST[0], ZPOST[1], -1, "stern", { hammer: hammerAt(t) })] },
  { a: 13.66, b: 17.3, blur: 2, focus: () => V(GH.x, HT + 0.6, GH.z),
    cam: (u) => glide(u, [GH.x + 1.4, HT + 7.4, GH.z + 7.0], [GH.x, HT + 0.8, GH.z + 0.3], 42, [GH.x + 0.4, HT + 8.6, GH.z + 6.2], [GH.x, HT + 0.8, GH.z + 0.3], 42),
    actors: (t) => [on("ze", ZPOST[0], ZPOST[1], -1, "stern", { hammer: hammerAt(t) })] },
  // ---- L05 passo três: paredes, tela e telhado sobem; as galinhas chegam
  { a: 17.3, b: 22.07, blur: 3, focus: () => V(GH.x, HT + 0.9, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x - 3.4, HT + 1.6, GH.z + 4.6], [GH.x, HT + 0.9, GH.z], 40, [GH.x + 2.4, HT + 1.4, GH.z + 4.9], [GH.x, HT + 0.8, GH.z], 38),
    actors: () => [] },
  // ---- L06 Zé: cabem trinta!
  { a: 22.07, b: 24.24, blur: 9, focus: face(ZFRONT[0], ZFRONT[1]), hens: 1,
    cam: (u) => glide(u, [ZFRONT[0] + 0.4, HT + 1.45, ZFRONT[1] + 1.8], [ZFRONT[0], HT + 1.4, ZFRONT[1]], 31, [ZFRONT[0] + 0.25, HT + 1.46, ZFRONT[1] + 1.5], [ZFRONT[0], HT + 1.42, ZFRONT[1]], 28),
    actors: (t) => [on("ze", ZFRONT[0], ZFRONT[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", take: 22.1, emote: t > wordT("trinta", 22) ? "laugh" : undefined })] },
  // ---- L07 Gustavo: cinco metros quadrados, trinta galinhas
  { a: 24.24, b: 25.9, blur: 9, focus: face(GFRONT[0], GFRONT[1]), hens: 1,
    cam: (u) => glide(u, [GFRONT[0] - 0.2, HT + 1.45, GFRONT[1] + 1.9], [GFRONT[0], HT + 1.38, GFRONT[1]], 32, [GFRONT[0] - 0.1, HT + 1.45, GFRONT[1] + 1.6], [GFRONT[0], HT + 1.4, GFRONT[1]], 30),
    actors: () => [on("gus", GFRONT[0], GFRONT[1], -1, "smile", { talkExpr: "smile_talk", lip: "G" })] },
  { a: 25.9, b: 27.5, blur: 3, focus: () => V(GH.x, HT + 0.3, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 0.4, HT + 1.25, GH.z + 2.9], [GH.x, HT + 0.3, GH.z], 42, [GH.x - 0.2, HT + 1.15, GH.z + 2.6], [GH.x, HT + 0.3, GH.z], 40),
    actors: () => [] },
  // ---- L08 passo quatro: o poleiro (Zé lá dentro pregando) e a trena nos 25 cm
  { a: 27.5, b: 29.75, blur: 5, focus: () => V(ZIN[0], HT + 1.1, ZIN[1]), hens: 0,
    cam: (u) => glide(u, [GH.x + 1.1, HT + 1.5, GH.z + 0.88], [ZIN[0] - 0.05, HT + 0.95, ZIN[1] - 0.2], 52, [GH.x + 1.0, HT + 1.45, GH.z + 0.8], [ZIN[0] - 0.1, HT + 0.92, ZIN[1] - 0.25], 50),
    actors: (t) => [on("ze", ZIN[0], ZIN[1], -1, "stern", { hammer: hammerAt(t) })] },
  { a: 29.75, b: 33.42, blur: 4, focus: () => PERCH.clone().add(V(0.25, 0, 0)), hens: 0,
    cam: (u) => glide(u, A(PERCH, 0.55, 0.35, 1.25), A(PERCH, 0.05, 0.1, 0), 40, A(PERCH, 0.35, 0.3, 1.1), A(PERCH, 0.1, 0.1, 0), 38),
    actors: () => [] },
  // ---- L09 passo cinco: os ninhos, a tampa por fora e o ovo
  { a: 33.42, b: 36.2, blur: 3, focus: () => NEST.clone(), hens: 1,
    cam: (u) => glide(u, A(NEST, -2.6, 0.75, 1.6), A(NEST, -0.3, 0.2, -0.25), 40, A(NEST, -2.1, 0.65, 1.35), A(NEST, -0.3, 0.2, -0.25), 38),
    actors: () => [] },
  { a: 36.2, b: 39.76, blur: 5, focus: () => NEST.clone().add(V(0, 0.15, 0)), hens: 1,
    cam: (u) => glide(u, A(NEST, -0.85, 1.35, 0.4), A(NEST, -0.08, 0.28, -0.02), 40, A(NEST, -0.72, 1.22, 0.32), A(NEST, -0.08, 0.26, -0.02), 37),
    actors: () => [] },
  // ---- L10 cama de maravalha
  { a: 39.76, b: 44.05, blur: 3, focus: () => V(GH.x, HT + 0.1, GH.z), hens: 0,
    cam: (u) => glide(u, [GH.x + 0.9, HT + 1.6, GH.z + 0.95], [GH.x - 0.3, HT + 0.05, GH.z - 0.3], 46, [GH.x + 0.6, HT + 1.45, GH.z + 0.8], [GH.x - 0.4, HT + 0.08, GH.z - 0.35], 44),
    actors: () => [] },
  // ---- L11 Zé: hotel de galinha
  { a: 44.05, b: 46.19, blur: 9, focus: face(ZFRONT[0], ZFRONT[1]), hens: 1,
    cam: (u) => glide(u, [ZFRONT[0] + 0.35, HT + 1.45, ZFRONT[1] + 1.8], [ZFRONT[0], HT + 1.4, ZFRONT[1]], 31, [ZFRONT[0] + 0.2, HT + 1.46, ZFRONT[1] + 1.5], [ZFRONT[0], HT + 1.42, ZFRONT[1]], 28),
    actors: () => [on("ze", ZFRONT[0], ZFRONT[1], 1, "laugh", { talkExpr: "happy_talk", lip: "Z", emote: "laugh", take: 44.1 })] },
  // ---- L12 o galinheiro pronto, de cima
  { a: 46.19, b: TOTAL_S + 0.2, blur: 2, focus: () => V(GH.x, HT + 0.8, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 1.2, HT + 1.7, GH.z + 4.4], [GH.x, HT + 0.9, GH.z], 40, [GH.x + 2.8, HT + 4.6, GH.z + 8.0], [GH.x, HT + 0.6, GH.z], 42),
    actors: () => [on("ze", GH.x - 0.15, GH.z + GD / 2 + 0.7, 0, "grin", { wave: 1 }), on("gus", GH.x + 0.8, GH.z + GD / 2 + 0.8, 0, "smile")] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- obra: cada peça brota na hora em que é falada
const ramp = (t: number, a: number, d: number) => clamp01((t - a) / d);
export const buildAt = (t: number): Build => ({
  stakes: ramp(t, wordT("alto") - 0.1, 0.8),
  posts: ramp(t, 12.25, 1.2),
  arrow: t >= 13.66 && t < 17.3 ? ramp(t, 13.9, 0.5) : 0,
  sunK: ramp(t, wordT("leste") - 0.1, 2.2),
  mureta: ramp(t, 17.5, 0.7), roof: ramp(t, 18.2, 0.9), screen: ramp(t, 18.9, 0.8), door: ramp(t, 19.5, 0.5),
  perch: ramp(t, 28.0, 1.6), tape: ramp(t, wordT("Vinte", 28) - 0.05, 0.5) * (t < 33.42 ? 1 : 0),
  nests: ramp(t, 33.9, 1.2), lid: ramp(t, wordT("tampa", 36) - 0.05, 0.5), egg: t >= wordT("ovo", 37) - 0.2 ? 1 : 0,
  bed: ramp(t, wordT("cama", 40) - 0.1, 1.6),
});
/** quantas galinhas no chão do galinheiro: 6 no "seis", 30 no "trinta" */
export const henCountAt = (t: number) => {
  if (!segAt(t).hens) return 0;
  if (t < 19.8) return 0;
  if (t < wordT("trinta", 22)) return Math.round(6 * ramp(t, 19.8, 1.6));
  return Math.round(6 + 24 * ramp(t, wordT("trinta", 22) - 0.6, 1.4));
};
/** galinhas no poleiro (só nos planos do poleiro) */
export const perchHensAt = (t: number) => (t >= 30.6 && t < 33.42 ? Math.min(3, Math.floor((t - 30.6) * 2) + 1) : 0);

/** transições e tremores */
export const WHIPS = [3.8, 7.86, 12.2, 17.3, 27.5, 33.42, 39.76, 46.19];
export const SHAKES: [number, number, number][] = [[wordT("alaga"), 0.4, 0.02], [wordT("trinta", 22), 0.35, 0.02], [wordT("hotel", 44), 0.35, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); } } return [x, y]; };
export const lightAt = (_t: number): LightState => DAY;

// ---------------- plaquinhas dos passos
export type Tag = { a: number; b: number; text: string; step?: number };
export const TAGS: Tag[] = [
  { a: wordT("alto") - 0.05, b: 12.2, text: "TERRENO ALTO", step: 1 },
  { a: wordT("leste") - 0.05, b: 17.3, text: "LESTE → OESTE", step: 2 },
  { a: wordT("seis", 19) - 0.05, b: 22.07, text: "ATÉ 6 GALINHAS POR m²", step: 3 },
  { a: wordT("centímetros", 28) - 0.05, b: 33.42, text: "25 cm POR GALINHA", step: 4 },
  { a: wordT("quatro", 34) - 0.05, b: 39.76, text: "1 NINHO : 4 GALINHAS", step: 5 },
  { a: wordT("dez", 41) - 0.05, b: 44.05, text: "CAMA DE 10 cm", step: 6 },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- boca pelo volume da voz
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (W: string, f: number) => { for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (lip: "Z" | "G", t: number) => { const f = Math.round(t * FPS), v = level(lip, f), p = level(lip, f - 1); return v > 0.42 || (v > 0.28 && p > 0.42); };
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};
