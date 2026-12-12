// "Como fazer um galinheiro" V2 — receita dos "como fazer" que estouram (episodios/como-01-galinheiro/MODELOS.md):
// em cada passo o Zé faz do jeito errado, o desastre aparece na tela, a cena REBOBINA (o tempo da cena corre para
// trás) e o Doutor Gustavo mostra o jeito certo, que brota no galinheiro. Barra "PASSO N DE 6" o tempo todo, gambá
// de vilão, confete e "comenta" no fim. Tempos: audio_como_galinheiro2/words.json (voz de 90,5 s).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { DAY, NIGHT, STORM, HOT, mixLight, LightState, GH, GW, GD, HT, LOW, groundY, Build, BUSHX } from "./world";

export const FPS = 30, TOTAL_S = 90.5, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["errar", "lugar.", "chuva.", "alaga,", "alto,", "posição.", "calor.", "leste", "oeste.", "tamanho.", "cinquenta", "bicar.", "seis", "trinta.", "tela.", "gambá.", "mureta", "tela", "poleiro.", "cocô.", "vinte", "maravalha", "ninhos.", "quatro", "fora.", "hotel", "comenta"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
export const wordT = (w: string, t0 = 0) => (CAPTIONS.find((c) => c.s >= t0 && c.w.toLowerCase().startsWith(w.toLowerCase()))?.s ?? t0);
const A = (p: THREE.Vector3, dx: number, dy: number, dz: number) => [p.x + dx, p.y + dy, p.z + dz];

// ---------------- rebobinar: [início, fim, até onde volta]. Dentro do trecho o tempo da cena corre para trás.
export const REWINDS: [number, number, number][] = [[12.45, 13.5, 6.98], [26.6, 27.8, 20.7], [39.95, 41.13, 33.91], [52.2, 53.33, 47.99], [63.3, 64.48, 59.29], [76.45, 77.62, 71.78]];
export const rewindAt = (t: number) => REWINDS.find(([a, b]) => t >= a && t < b);
/** tempo da cena (o que a câmera, os bonecos e a obra seguem) */
export const sceneT = (t: number) => { const r = rewindAt(t); if (!r) return t; const [a, b, back] = r; const k = (t - a) / (b - a); return a - (a - back) * (k * k * (3 - 2 * k)); };

// ---------------- barra de passos: passo k começa no "Passo k" e fica pronto no fim da fala do Gustavo
export const STEPS = [
  { name: "O LUGAR", a: 5.48, done: 17.36 }, { name: "A POSIÇÃO", a: 17.81, done: 31.79 }, { name: "O TAMANHO", a: 32.24, done: 45.86 },
  { name: "A TELA", a: 46.31, done: 57.32 }, { name: "O POLEIRO", a: 57.77, done: 69.63 }, { name: "OS NINHOS", a: 70.08, done: 81.75 },
];
/** carimbo vermelho de "deu errado" no começo de cada desastre */
export const FAILS = [10.73, 22.65, 37.6, 50.39, 61.25, 73.34];
/** "NHAC!" do gambá */
export const NHACS = [51.62, 75.05];

// ---------------- elenco
export type Who = "ze" | "gus";
export type Emote = "sweat" | "anger" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; lip?: "Z" | "G";
  phase?: number; scale?: number; emote?: Emote; wave?: number; take?: number; hammer?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, y: groundY(x, z), facing, expr, ...more });
const hammerAt = (t: number) => { const k = (t * 3.2) % 1; return k < 0.55 ? 0 : k < 0.7 ? (k - 0.55) / 0.15 : 1 - (k - 0.7) / 0.3; };
export const HITS = (a: number, b: number) => { const out: number[] = []; for (let n = Math.ceil(a * 3.2); n / 3.2 < b; n++) out.push(n / 3.2 + 0.7 / 3.2); return out.filter((x) => x >= a && x < b); };

/** marcas */
export const LOWC = V(LOW.x + 0.9, groundY(LOW.x + 0.9, LOW.z - 0.2), LOW.z - 0.2);          // galinheiro errado na baixada
const ZL = [LOW.x + 0.05, LOW.z + 1.55];                          // Zé na frente do galinheiro da baixada
const GL = [LOW.x + 1.35, LOW.z + 1.75];
const GTOP = [GH.x - 1.25, GH.z + 1.45];
const ZFRONT = [GH.x - 0.35, GH.z + GD / 2 + 0.85], GFRONT = [GH.x + 1.3, GH.z + GD / 2 + 0.95];
const PERCH = V(GH.x - 0.35, HT + 0.62, GH.z - GD / 2 + 0.55);
const NEST = V(GH.x - GW / 2 - 0.2, HT + 0.71, GH.z - 0.53 + 2 * 0.35 + 0.1);
const EGGS = V(BUSHX.x + 0.35, groundY(BUSHX.x, BUSHX.z), BUSHX.z + 0.3);
const YL = groundY(ZL[0], ZL[1]);

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; hens?: number };
const face = (x: number, z: number, dy = 1.45) => () => V(x, groundY(x, z) + dy, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();
const closeZ = (p: number[], extra: Partial<ActorPose> = {}, expr = "grin", talk = "happy_talk") => ({
  focus: face(p[0], p[1]), blur: 9,
  cam: (u: number) => { const y = groundY(p[0], p[1]); return glide(u, [p[0] + 0.35, y + 1.45, p[1] + 1.8], [p[0], y + 1.4, p[1]], 31, [p[0] + 0.2, y + 1.46, p[1] + 1.5], [p[0], y + 1.42, p[1]], 28); },
  actors: () => [on("ze", p[0], p[1], 1, expr, { talkExpr: talk, lip: "Z", ...extra })],
});
const closeG = (p: number[], expr = "smile", talk = "smile_talk") => ({
  focus: face(p[0], p[1]), blur: 9,
  cam: (u: number) => { const y = groundY(p[0], p[1]); return glide(u, [p[0] - 0.2, y + 1.45, p[1] + 1.9], [p[0], y + 1.38, p[1]], 32, [p[0] - 0.1, y + 1.45, p[1] + 1.6], [p[0], y + 1.4, p[1]], 30); },
  actors: () => [on("gus", p[0], p[1], -1, expr, { talkExpr: talk, lip: "G" })],
});
const coopWide = (k = 1) => (u: number) => glide(u, [GH.x - 3.0 * k, HT + 1.6, GH.z + 4.4 * k], [GH.x, HT + 0.8, GH.z], 40, [GH.x + 2.2 * k, HT + 1.5, GH.z + 4.6 * k], [GH.x, HT + 0.75, GH.z], 38);
const coopIn = (u: number) => glide(u, [GH.x + 0.9, HT + 1.55, GH.z + 0.95], [GH.x - 0.3, HT + 0.12, GH.z - 0.3], 48, [GH.x + 0.65, HT + 1.45, GH.z + 0.8], [GH.x - 0.4, HT + 0.12, GH.z - 0.35], 46);

export const SEGS: Seg[] = [
  // ---- L01 "Esse é o Seu Zé" — o Zé na baixada, a madeira do lado
  { a: 0, b: 2.5, blur: 10, focus: face(ZL[0], ZL[1]),
    cam: (u) => glide(u, [ZL[0] + 1.2, YL + 1.5, ZL[1] + 1.0], [ZL[0] + 0.03, YL + 1.42, ZL[1]], 30, [ZL[0] + 1.0, YL + 1.5, ZL[1] + 0.85], [ZL[0] + 0.03, YL + 1.44, ZL[1]], 27),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { wave: t > 0.5 ? 0.5 + 0.5 * Math.sin(t * 6) : undefined })] },
  { a: 2.5, b: 5.48, blur: 4, focus: face(ZL[0], ZL[1], 1.0),
    cam: (u) => glide(u, [ZL[0] + 1.1, YL + 1.2, ZL[1] + 2.4], [ZL[0] + 0.15, YL + 0.85, ZL[1] - 0.2], 40, [ZL[0] + 1.5, YL + 1.35, ZL[1] + 3.0], [ZL[0] + 0.2, YL + 0.8, ZL[1] - 0.3], 42),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { hammer: hammerAt(t), emote: t > wordT("errar") ? "laugh" : undefined })] },
  // ---- L02 "Passo um: o lugar" — o sítio de cima: o morro e o córrego
  { a: 5.48, b: 6.98, blur: 2, focus: lookPt,
    cam: (u) => glide(u, [-1.5, 10.5, 14.0], [-4.6, 0.0, -0.2], 48, [-0.8, 11.5, 15.0], [-4.2, 0.0, -0.4], 48),
    actors: () => [on("ze", ZL[0], ZL[1], 1, "grin")] },
  // ---- L03 o Zé na beira do córrego; o galinheiro dele brota atrás
  { a: 6.98, b: 10.6, blur: 4, focus: face(ZL[0], ZL[1], 1.2),
    cam: (u) => glide(u, [ZL[0] + 1.6, YL + 1.9, ZL[1] + 5.2], [ZL[0] + 0.55, YL + 0.8, ZL[1] - 0.9], 44, [ZL[0] + 1.3, YL + 1.8, ZL[1] + 4.6], [ZL[0] + 0.55, YL + 0.8, ZL[1] - 0.9], 42),
    actors: (t) => [on("ze", ZL[0], ZL[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", wave: t > wordT("Água") ? 1 : undefined })] },
  // ---- L04 a chuva: a baixada enche, o Zé no meio da água
  { a: 10.6, b: 12.45, blur: 2, focus: () => LOWC.clone().add(V(0, 0.6, 0)), hens: 1,
    cam: (u) => glide(u, A(LOWC, 2.6, 2.4, 6.4), A(LOWC, -0.7, 0.3, 0.6), 46, A(LOWC, 3.2, 3.0, 7.4), A(LOWC, -0.7, 0.2, 0.6), 48),
    actors: () => [on("ze", ZL[0], ZL[1], 0, "nervous", { emote: "sweat" })] },
  // ---- L05 Gustavo: baixada alaga — e no alto do morro as estacas brotam
  { a: 12.45, b: 15.2, ...closeG(GL, "stern", "neutral_talk") },
  { a: 15.2, b: 17.81, blur: 3, focus: () => V(GTOP[0] + 0.6, HT + 0.8, GTOP[1] - 0.6),
    cam: (u) => glide(u, [GTOP[0] - 3.0, HT + 1.6, GTOP[1] + 3.4], [GTOP[0] + 0.9, HT + 0.6, GTOP[1] - 0.8], 42, [GTOP[0] - 2.4, HT + 1.7, GTOP[1] + 2.9], [GTOP[0] + 1.0, HT + 0.6, GTOP[1] - 0.9], 38),
    actors: (t) => [on("gus", GTOP[0], GTOP[1], 1, "smile", { talkExpr: "smile_talk", lip: "G", wave: t > wordT("alto", 15) - 0.1 ? 1 : undefined })] },
  // ---- L06 "Passo dois: a posição" — de cima, os esteios no morro
  { a: 17.81, b: 19.49, blur: 2, focus: () => V(GH.x, HT + 0.6, GH.z),
    cam: (u) => glide(u, [GH.x + 1.4, HT + 7.0, GH.z + 6.6], [GH.x, HT + 0.8, GH.z + 0.3], 42, [GH.x + 0.6, HT + 7.8, GH.z + 6.0], [GH.x, HT + 0.8, GH.z + 0.3], 42),
    actors: () => [] },
  // ---- L07 o Zé vira a frente para o sol da tarde (o galinheiro gira)
  { a: 19.49, b: 22.4, blur: 3, focus: face(ZFRONT[0] + 0.9, ZFRONT[1] + 0.9, 1.2),
    cam: (u) => glide(u, [GH.x + 0.4, HT + 2.2, GH.z + 5.6], [GH.x - 0.2, HT + 0.9, GH.z], 42, [GH.x + 0.9, HT + 2.4, GH.z + 6.0], [GH.x - 0.2, HT + 0.9, GH.z], 42),
    actors: (t) => [on("ze", ZFRONT[0] + 0.9, ZFRONT[1] + 0.9, -1, "grin", { talkExpr: "happy_talk", lip: "Z", wave: t > wordT("sol", 19) ? 1 : undefined })] },
  // ---- L08 três da tarde: sol de lado entrando inteiro, galinhas de bico aberto
  { a: 22.4, b: 24.5, blur: 2, focus: () => V(GH.x, HT + 0.6, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x - 4.2, HT + 2.6, GH.z + 2.2], [GH.x + 0.3, HT + 0.3, GH.z], 42, [GH.x - 3.6, HT + 2.4, GH.z + 1.8], [GH.x + 0.3, HT + 0.3, GH.z], 40),
    actors: () => [] },
  { a: 24.5, b: 26.6, blur: 9, focus: face(GH.x - 2.0, GH.z + 1.6), hens: 1,
    cam: (u) => glide(u, [GH.x - 2.0 + 0.4, HT + 1.45, GH.z + 1.6 + 1.7], [GH.x - 2.0, HT + 1.4, GH.z + 1.6], 31, [GH.x - 2.0 + 0.25, HT + 1.46, GH.z + 1.6 + 1.45], [GH.x - 2.0, HT + 1.42, GH.z + 1.6], 28),
    actors: () => [on("ze", GH.x - 2.0, GH.z + 1.6, 1, "nervous", { emote: "sweat" })] },
  // ---- L09 Gustavo: leste para oeste — a seta e o sol passando por cima
  { a: 26.6, b: 29.9, ...closeG(GFRONT) },
  { a: 29.9, b: 32.24, blur: 2, focus: () => V(GH.x, HT + 0.6, GH.z),
    cam: (u) => glide(u, [GH.x + 1.4, HT + 7.4, GH.z + 7.0], [GH.x, HT + 0.8, GH.z + 0.3], 42, [GH.x + 0.4, HT + 8.4, GH.z + 6.4], [GH.x, HT + 0.8, GH.z + 0.3], 42),
    actors: () => [] },
  // ---- L10 "Passo três: o tamanho" — o galinheiro vazio por dentro
  { a: 32.24, b: 33.91, blur: 3, focus: () => V(GH.x, HT + 0.2, GH.z), cam: coopIn, actors: () => [] },
  // ---- L11 Zé: cabe cinquenta! — e elas entram todas
  { a: 33.91, b: 35.7, ...closeZ(ZFRONT), actors: (t) => [on("ze", ZFRONT[0], ZFRONT[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", take: 33.95, emote: t > wordT("cinquenta", 33) ? "laugh" : undefined })] },
  { a: 35.7, b: 37.6, blur: 3, focus: () => V(GH.x, HT + 0.3, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 0.4, HT + 2.5, GH.z + 2.6], [GH.x, HT + 0.2, GH.z - 0.1], 44, [GH.x - 0.1, HT + 2.3, GH.z + 2.3], [GH.x, HT + 0.2, GH.z - 0.1], 42), actors: () => [] },
  // ---- L12 apertadas, se bicando: penas voando
  { a: 37.6, b: 39.95, blur: 3, focus: () => V(GH.x, HT + 0.25, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 0.3, HT + 1.9, GH.z + 1.7], [GH.x - 0.1, HT + 0.2, GH.z - 0.1], 46, [GH.x + 0.1, HT + 1.8, GH.z + 1.5], [GH.x - 0.1, HT + 0.2, GH.z - 0.1], 42), actors: () => [] },
  // ---- L13 Gustavo: até seis por m², aqui trinta
  { a: 39.95, b: 43.6, ...closeG(GFRONT) },
  { a: 43.6, b: 46.31, blur: 3, focus: () => V(GH.x, HT + 0.3, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 0.4, HT + 2.4, GH.z + 2.6], [GH.x, HT + 0.2, GH.z - 0.1], 44, [GH.x - 0.2, HT + 2.2, GH.z + 2.3], [GH.x, HT + 0.2, GH.z - 0.1], 42), actors: () => [] },
  // ---- L14 "Passo quatro: a tela" — as frestas da cerquinha
  { a: 46.31, b: 47.99, blur: 4, focus: () => V(GH.x + 0.3, HT + 0.45, GH.z + GD / 2), hens: 1,
    cam: (u) => glide(u, [GH.x + 0.9, HT + 0.55, GH.z + GD / 2 + 1.3], [GH.x + 0.3, HT + 0.45, GH.z + GD / 2], 40, [GH.x + 0.7, HT + 0.5, GH.z + GD / 2 + 1.0], [GH.x + 0.3, HT + 0.45, GH.z + GD / 2], 38), actors: () => [] },
  // ---- L15 Zé: cerquinha já segura!
  { a: 47.99, b: 50.2, ...closeZ(ZFRONT), hens: 1, actors: (t) => [on("ze", ZFRONT[0], ZFRONT[1], 1, "grin", { talkExpr: "happy_talk", lip: "Z", hammer: t > 49.0 ? hammerAt(t) : undefined })] },
  // ---- L16 de noite chega o gambá e passa pela fresta
  { a: 50.2, b: 52.2, blur: 3, focus: (t) => { const g = gambaAt(t); return g ? V(g.x, HT + 0.2, g.z) : V(GH.x, HT + 0.3, GH.z + GD / 2); }, hens: 1,
    cam: (u) => glide(u, [GH.x - 0.9, HT + 0.9, GH.z + GD / 2 + 2.6], [GH.x + 1.0, HT + 0.25, GH.z + GD / 2 + 0.2], 44, [GH.x - 0.5, HT + 0.8, GH.z + GD / 2 + 2.2], [GH.x + 0.6, HT + 0.25, GH.z + GD / 2], 42), actors: () => [] },
  // ---- L17 Gustavo: mureta, tela bem presa, porta fechada
  { a: 52.2, b: 55.4, ...closeG(GFRONT) },
  { a: 55.4, b: 57.77, blur: 3, focus: () => V(GH.x, HT + 0.8, GH.z), hens: 1, cam: coopWide(), actors: () => [] },
  // ---- L18 "Passo cinco: o poleiro"
  { a: 57.77, b: 59.29, blur: 3, focus: () => V(GH.x, HT + 0.2, GH.z), hens: 1, cam: coopIn, actors: () => [] },
  // ---- L19 Zé: dorme no chão mesmo
  { a: 59.29, b: 61.1, ...closeZ(ZFRONT), hens: 1 },
  // ---- L20 de noite, em cima do cocô
  { a: 61.1, b: 63.3, blur: 3, focus: () => V(GH.x, HT + 0.1, GH.z), hens: 1, cam: coopIn, actors: () => [] },
  // ---- L21 Gustavo: poleiro 25 cm; maravalha 10 cm
  { a: 63.3, b: 66.6, ...closeG(GFRONT) },
  { a: 66.6, b: 68.2, blur: 4, focus: () => PERCH.clone().add(V(0.25, 0, 0)), hens: 0,
    cam: (u) => glide(u, A(PERCH, 0.55, 0.35, 1.25), A(PERCH, 0.05, 0.1, 0), 40, A(PERCH, 0.35, 0.3, 1.1), A(PERCH, 0.1, 0.1, 0), 38), actors: () => [] },
  { a: 68.2, b: 70.08, blur: 3, focus: () => V(GH.x, HT + 0.1, GH.z), hens: 0, cam: coopIn, actors: () => [] },
  // ---- L22 "Passo seis: os ninhos" — a parede oeste, vazia
  { a: 70.08, b: 71.78, blur: 3, focus: () => NEST.clone(), hens: 1,
    cam: (u) => glide(u, A(NEST, -2.6, 0.75, 1.6), A(NEST, -0.3, 0.2, -0.25), 40, A(NEST, -2.1, 0.65, 1.35), A(NEST, -0.3, 0.2, -0.25), 38), actors: () => [] },
  // ---- L23 Zé: botam por aí
  { a: 71.78, b: 73.3, ...closeZ(ZFRONT, { wave: 1 }), hens: 1 },
  // ---- L24 ovos no mato... e o gambá achou
  { a: 73.3, b: 76.45, blur: 3, focus: () => EGGS.clone().add(V(0, 0.15, 0)),
    cam: (u) => glide(u, A(EGGS, 0.75, 0.6, 1.9), A(EGGS, 0.25, 0.1, 0), 44, A(EGGS, 0.6, 0.5, 1.6), A(EGGS, 0.2, 0.1, 0), 40), actors: () => [] },
  // ---- L25 Gustavo: um ninho para cada quatro, tampa para fora
  { a: 76.45, b: 79.6, blur: 3, focus: () => NEST.clone(), hens: 1,
    cam: (u) => glide(u, A(NEST, -2.6, 0.75, 1.6), A(NEST, -0.3, 0.2, -0.25), 40, A(NEST, -2.1, 0.65, 1.35), A(NEST, -0.3, 0.2, -0.25), 38), actors: () => [] },
  { a: 79.6, b: 82.55, blur: 5, focus: () => NEST.clone().add(V(0, 0.15, 0)), hens: 1,
    cam: (u) => glide(u, A(NEST, -0.85, 1.35, 0.4), A(NEST, -0.08, 0.28, -0.02), 40, A(NEST, -0.72, 1.22, 0.32), A(NEST, -0.08, 0.26, -0.02), 37), actors: () => [] },
  // ---- L26 o gambá volta... e fica do lado de fora
  { a: 82.55, b: 85.15, blur: 3, focus: (t) => { const g = gambaAt(t); return g ? V(g.x, HT + 0.2, g.z) : V(GH.x, HT + 0.3, GH.z + GD / 2); }, hens: 1,
    cam: (u) => glide(u, [GH.x - 0.9, HT + 0.9, GH.z + GD / 2 + 2.4], [GH.x + 0.9, HT + 0.3, GH.z + GD / 2 + 0.2], 44, [GH.x - 0.5, HT + 0.8, GH.z + GD / 2 + 2.0], [GH.x + 0.5, HT + 0.3, GH.z + GD / 2 + 0.1], 42), actors: () => [] },
  // ---- L27 Zé: hotel de galinha!
  { a: 85.15, b: 87.11, ...closeZ(ZFRONT, { emote: "laugh", take: 85.2 }, "laugh", "happy_talk"), hens: 1 },
  // ---- L28 o galinheiro pronto; "comenta aí"
  { a: 87.11, b: TOTAL_S + 0.2, blur: 2, focus: () => V(GH.x, HT + 0.8, GH.z), hens: 1,
    cam: (u) => glide(u, [GH.x + 1.0, HT + 1.6, GH.z + 4.6], [GH.x, HT + 0.9, GH.z], 40, [GH.x + 2.2, HT + 3.4, GH.z + 7.2], [GH.x, HT + 0.7, GH.z], 42),
    actors: () => [on("ze", GH.x - 0.15, GH.z + GD / 2 + 0.7, 0, "grin", { wave: 1 }), on("gus", GH.x + 0.8, GH.z + GD / 2 + 0.8, 0, "smile", { wave: 0.5 })] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];

// ---------------- gambá
const path = (t: number, a: number, b: number, p0: number[], p1: number[]) => { const k = clamp01((t - a) / (b - a)); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k)]; };
export function gambaAt(t: number): Build["gamba"] {
  const walk = (t: number) => Math.floor(t * 8) % 2;
  if (t >= 50.5 && t < 52.45) {   // vem pela direita, passa pela fresta da cerquinha, NHAC
    const [x, z] = t < 51.3 ? path(t, 50.5, 51.3, [GH.x + 2.2, GH.z + GD / 2 + 0.45], [GH.x + 0.42, GH.z + GD / 2 + 0.15]) : path(t, 51.3, 51.6, [GH.x + 0.42, GH.z + GD / 2 + 0.15], [GH.x + 0.42, GH.z + GD / 2 - 0.35]);
    return { x, z, y: HT + 0.01, f: t >= 51.6 ? 2 : walk(t), flip: true };
  }
  if (t >= 74.3 && t < 76.6) {    // chega na moita e come os ovos
    const [x, z] = path(t, 74.3, 75.0, [EGGS.x + 1.3, EGGS.z + 0.4], [EGGS.x + 0.38, EGGS.z + 0.05]);
    return { x, z, f: t >= 75.0 ? 3 : walk(t), flip: true };
  }
  if (t >= 82.6 && t < 85.3) {    // volta, dá de cara na tela e fica triste
    const [x, z] = path(t, 82.6, 83.5, [GH.x + 1.9, GH.z + GD / 2 + 0.5], [GH.x + 0.35, GH.z + GD / 2 + 0.16]);
    const bump = t > 83.5 && t < 84.0 ? 0.03 * Math.sin((t - 83.5) * 40) : 0;
    return { x: x + bump, z, y: HT + 0.01, f: t >= wordT("fora", 83) - 0.1 ? 4 : t < 83.5 ? walk(t) : 0, flip: true };
  }
  return null;
}

// ---------------- a obra: tudo em função do tempo da cena
const ramp = (t: number, a: number, d: number) => clamp01((t - a) / d);
const win = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) => Math.min(ramp(t, a, fi), 1 - ramp(t, b - fo, fo));
export const buildAt = (t: number): Build => {
  const low = t < 12.47;                                                   // passo 1 errado: na baixada
  const posts = low ? ramp(t, 7.3, 0.8) : ramp(t, wordT("alto", 15) + 0.3, 1.0);
  const roofFence = low ? ramp(t, 7.8, 0.9) : ramp(t, 19.6, 1.0);
  const fence = t < 53.6 ? roofFence : 1 - ramp(t, 53.6, 0.6);           // a cerquinha sai quando o Gustavo fala da mureta
  return {
    at: low ? 0 : 1, rot: t >= 19.49 && t < 26.7 ? ramp(t, wordT("virar", 19), 1.0) : 0,
    flood: low ? ramp(t, 10.9, 1.4) : 0,
    stakes: low ? 0 : ramp(t, wordT("alto", 15) - 0.1, 0.6),
    posts, roof: roofFence, fence,
    mureta: ramp(t, wordT("Mureta", 53) - 0.05, 0.6), screen: ramp(t, wordT("tela", 54) - 0.05, 0.7), door: ramp(t, wordT("porta", 55) - 0.05, 0.5),
    arrow: t >= 29.9 && t < 32.24 ? ramp(t, 30.0, 0.5) : 0, sunK: ramp(t, 30.2, 1.8),
    sun2: t >= 21.0 && t < 26.7 ? ramp(t, 21.4, 1.0) : 0,
    perch: ramp(t, wordT("Poleiro", 64) - 0.1, 1.2), tape: ramp(t, wordT("vinte", 64) - 0.05, 0.5) * (t < 68.2 ? 1 : 0),
    bed: ramp(t, wordT("maravalha", 66) - 0.1, 1.4),
    poop: t >= 59.29 && t < 64.5 ? ramp(t, 61.4, 1.2) : 0,
    nests: ramp(t, wordT("ninho", 77) - 0.1, 1.2), lid: ramp(t, wordT("tampa", 78) - 0.05, 0.5), egg: t >= wordT("ovo", 79) - 0.2 ? 1 : 0,
    eggsOut: t >= wordT("mato", 73) - 0.1 && t < 76.6 ? 1 : 0,
    feathers: t >= 37.6 && t < 40.0 ? win(t, 37.7, 40.0, 0.4, 0.2) : t >= 51.6 && t < 52.3 ? win(t, 51.6, 52.3, 0.1, 0.2) : 0,
    gamba: gambaAt(t),
  };
};
/** quantas galinhas no galinheiro */
export const henCountAt = (t: number) => {
  if (!segAt(t).hens) return 0;
  if (t < 12.47) return t >= 8.6 ? Math.round(6 * ramp(t, 8.6, 1.2)) : 0;           // passo 1 errado: 6 na baixada
  if (t < 32.24) return t >= 22.4 && t < 26.7 ? 12 : 0;                               // passo 2 errado: 12 no calor
  if (t < 40.0) return t >= 35.7 ? Math.round(50 * ramp(t, 35.75, 1.5)) : 0;          // passo 3 errado: 50
  if (t < wordT("seis", 41)) return 0;
  if (t < wordT("trinta", 42)) return Math.round(6 * ramp(t, wordT("seis", 41), 0.8));
  if (t < 46.0) return Math.round(6 + 24 * ramp(t, wordT("trinta", 42) - 0.3, 1.0));
  if (t >= 51.65 && t < 52.45) return 29;                                              // o gambá levou uma
  return 30;
};
/** galinhas se bicando (tremem e pulam) */
export const peckAt = (t: number) => (t >= 37.6 && t < 40.0 ? 1 : 0);
/** galinhas no poleiro (só no plano do poleiro do jeito certo) */
export const perchHensAt = (t: number) => (t >= 66.6 && t < 68.2 ? 3 : 0);
/** galinhas dormindo no chão (passo 5 errado) */
export const henSleepAt = (t: number) => t >= 61.1 && t < 64.5;

/** chicotes nas trocas grandes (fora dos rebobinados) */
export const WHIPS = [5.48, 17.81, 32.24, 46.31, 57.77, 70.08, 87.11];
export const SHAKES: [number, number, number][] = [[10.9, 0.5, 0.02], [wordT("cinquenta", 33), 0.35, 0.02], [51.62, 0.4, 0.03], [75.05, 0.3, 0.015], [wordT("hotel", 85), 0.35, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); } } return [x, y]; };
export const lightAt = (t: number): LightState => {
  if (t >= 10.5 && t < 12.5) return mixLight(DAY, STORM, ramp(t, 10.5, 0.5));
  if (t >= 21.0 && t < 26.7) return mixLight(DAY, HOT, ramp(t, 21.3, 1.2));
  if (t >= 50.2 && t < 52.4) return mixLight(DAY, NIGHT, ramp(t, 50.2, 0.4));
  if (t >= 61.0 && t < 63.5) return mixLight(DAY, NIGHT, ramp(t, 61.0, 0.4));
  if (t >= 82.4 && t < 85.2) return mixLight(DAY, NIGHT, 0.75 * ramp(t, 82.4, 0.4));
  return DAY;
};
export const rainAt = (t: number) => (t >= 10.6 && t < 12.5 ? ramp(t, 10.6, 0.3) : 0);

// ---------------- plaquinhas do jeito certo (texto embaixo do selo "PASSO N")
export type Tag = { a: number; b: number; text: string; step?: number };
export const TAGS: Tag[] = [
  { a: wordT("alto", 15) - 0.05, b: 17.81, text: "TERRENO ALTO", step: 1 },
  { a: wordT("leste", 28) - 0.05, b: 32.24, text: "LESTE → OESTE", step: 2 },
  { a: wordT("seis", 41) - 0.05, b: 46.31, text: "ATÉ 6 GALINHAS POR m²", step: 3 },
  { a: wordT("Mureta", 53) - 0.05, b: 57.77, text: "MURETA + TELA", step: 4 },
  { a: wordT("vinte", 64) - 0.05, b: wordT("maravalha", 66) - 0.1, text: "25 cm POR GALINHA", step: 5 },
  { a: wordT("maravalha", 66) - 0.05, b: 70.08, text: "CAMA DE 10 cm", step: 5 },
  { a: wordT("quatro", 77) - 0.05, b: 82.55, text: "1 NINHO : 4 GALINHAS", step: 6 },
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
