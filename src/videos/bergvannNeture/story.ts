// Reel da Bergvann — NETURE (P01 da fila de produtos, pedido do dono 09/12/2026): ênfase no PRODUTO como solução.
// Gancho (doença na 1ª semana, descoberta no pendão) -> Zé quer passar veneno na cigarrinha com o milho já enfezado ->
// Gustavo: a cigarrinha passou a doença cedo (mosquito da dengue) -> Embrapa: até 90% -> "tô perdido?" -> o Gustavo
// tira a caixa do NETURE de trás das costas -> inseticida microbiológico, duas Pseudomonas, contato e ingestão, para de
// comer -> manejo (monitorar desde a emergência, sem tiguera) -> rótulo: mosca-branca e percevejo -> safra seguinte o
// Zé despeja o NETURE no tanque e pulveriza o milho novinho -> milho alto -> "vacina antes da febre" -> regra + enquete
// -> fecho + logo. Voz: audio_bergvann_neture/words.json (72,84 s). Fatos: automacao/bergvann/pesquisa_produtos.md.
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { ZE, GUS, TANK, BX } from "./world";
import { BOARD_W, BOARD_H, CW, CH, BoardState } from "./board";

export const FPS = 30, VOICE_S = 72.84, LOGO_S = 2.4, TOTAL_S = VOICE_S + LOGO_S, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["doença", "pendão", "baixinho", "avermelhada", "cigarrinha", "tarde", "dengue", "febre", "Embrapa", "noventa", "NETURE", "microbiológico", "bactérias", "Pseudomonas", "contato", "comer", "monitorar", "tiguera", "mosca-branca", "percevejo", "vacina", "comecinho"];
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

export type PkgPose = { x: number; y: number; z: number; ry: number; rz: number; s: number; pour?: number };
export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden"; sun?: number;
  pkg?: (t: number) => PkgPose; spray?: (t: number) => number };
const atBoard = (t: number, c: Cam) => V(c.look.x, c.look.y, BX.z + 0.751);
type CamFn = (u: number, t: number) => Cam;
const board = (a: number[], b: number[], roll = 0): CamFn => (u) => glide(u, B(a[0], a[1], a[2]), B(a[0], a[1]), a[3] ?? 40, B(b[0], b[1], b[2]), B(b[0], b[1]), b[3] ?? 40, roll);
const zeClose = (roll = 0.03): CamFn => (u) => glide(u, [ZE[0] + 0.45, 1.5, ZE[1] + 1.95], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.35, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, roll);
const gusClose = (roll = -0.02): CamFn => (u) => glide(u, [GUS[0] - 0.5, 1.5, GUS[1] + 1.95], [GUS[0], 1.45, GUS[1]], 32, [GUS[0] - 0.38, 1.5, GUS[1] + 1.7], [GUS[0], 1.48, GUS[1]], 29, roll);
const fieldWide: CamFn = (u) => glide(u, [2.4, 2.0, 6.2], [-0.6, 0.9, -1.2], 44, [0.9, 1.5, 4.0], [-0.8, 0.8, -1.4], 40);
const twoShot: CamFn = (u) => glide(u, [0.25, 1.4, 5.6], [0.05, 1.15, 1.25], 40, [0.1, 1.4, 5.1], [0.05, 1.18, 1.25], 40);
const reveal: CamFn = (u) => glide(u, [0.1, 1.38, 4.3], [0.4, 1.15, 1.35], 38, [0.15, 1.3, 3.2], [0.3, 1.32, 1.5], 34);
const pour: CamFn = (u) => glide(u, [TANK.x + 1.0, 1.6, TANK.z + 3.2], [TANK.x + 0.4, 1.12, TANK.z], 38, [TANK.x + 0.85, 1.5, TANK.z + 2.7], [TANK.x + 0.35, 1.15, TANK.z], 36);
const sprayCam: CamFn = (u) => glide(u, [-1.9, 1.35, 1.3], [-1.0, 0.55, -1.6], 44, [0.4, 1.3, 1.1], [-0.2, 0.55, -1.6], 44);
const zeShow: CamFn = (u) => glide(u, [ZE[0] + 0.6, 1.38, ZE[1] + 2.3], [ZE[0] + 0.18, 1.28, ZE[1]], 37, [ZE[0] + 0.5, 1.38, ZE[1] + 2.0], [ZE[0] + 0.18, 1.3, ZE[1]], 35, 0.03);
const ze = (expr: string, more: Partial<ActorPose> = {}) => on("ze", ZE[0], ZE[1], 1, expr, more);
const gus = (expr: string, more: Partial<ActorPose> = {}) => on("gus", GUS[0], GUS[1], -1, expr, more);
const S = (a: number, b: number, cam: CamFn, x: Partial<Seg> = {}): Seg => ({ a, b, cam, actors: () => [], blur: 3, grade: "day", focus: atBoard, ...x });
const faceZ = { focus: face(ZE[0], ZE[1]), blur: 9 }, faceG = { focus: face(GUS[0], GUS[1]), blur: 10 };
const wob = (t: number) => 0.06 * Math.sin(t * 2.2);
/** a caixa sai de trás das costas do Gustavo (29,3 s) e para na mão dele, virada para o Zé e a câmera */
const revealPkg = (t: number): PkgPose => {
  const k = sm((t - 29.3) / 0.7), b = 1 + 0.12 * Math.sin(Math.PI * clamp01((t - 29.3) / 0.9));
  return { x: lerp(GUS[0] + 0.12, GUS[0] - 0.4, k), y: lerp(0.78, 1.08, k) + 0.02 * Math.sin(t * 3), z: lerp(GUS[1] - 0.35, GUS[1] + 0.22, k), ry: lerp(0.6, 0.18, k) + wob(t), rz: 0.04, s: b };
};
const gusHold = (t: number): PkgPose => ({ x: GUS[0] - 0.4, y: 1.06 + 0.015 * Math.sin(t * 3), z: GUS[1] + 0.22, ry: 0.18 + wob(t), rz: 0.04, s: 1 });
/** despejar no tanque: o Zé inclina a caixa sobre a boca do tanque */
const pourPkg = (t: number): PkgPose => {
  const k = sm((t - 52.9) / 0.6), p = clamp01((t - 53.4) / 0.2) * (1 - clamp01((t - 54.2) / 0.15));
  return { x: lerp(TANK.x + 0.42, TANK.x + 0.26, k), y: lerp(1.0, 1.22, k), z: TANK.z + 0.12, ry: 0.25, rz: lerp(0.05, 1.75, k), s: 1, pour: p };
};
const zeHold = (t: number): PkgPose => ({ x: ZE[0] + 0.42, y: 1.32 + 0.03 * Math.sin(t * 5), z: ZE[1] + 0.22, ry: -0.2 + wob(t), rz: -0.05, s: 1 });

export const SEGS: Seg[] = [
  S(0, 3.88, board([512, 500, 7.0, 38], [512, 490, 6.4, 37])), // GANCHO: milho novinho + cigarrinha passando a doença
  S(3.88, 8.45, fieldWide, { blur: 5, focus: () => V(-0.6, 0.8, -1.4), actors: () => [ze("nervous", { emote: "sweat" })] }), // milho baixinho, avermelhado
  S(8.45, 11.0, zeClose(), { ...faceZ, actors: (t) => [ze("angry", { talkExpr: "angry_talk", emote: "anger", wave: Math.sin(t * 7) * 0.4 })] }), // "passo veneno!"
  S(11.0, 13.2, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" }), ze("nervous")] }), // "agora é tarde"
  S(13.2, 15.35, board([512, 500, 7.8], [512, 490, 7.3], 0.02)), // infecta cedo -> enfezado semanas depois
  S(15.35, 19.0, board([512, 510, 7.8], [512, 500, 7.2])), // mosquito da dengue
  S(19.0, 20.55, zeClose(-0.03), { ...faceZ, actors: () => [ze("nervous", { talkExpr: "nervous_talk", headTilt: 0.1 })] }), // "quanto derruba?"
  S(20.55, 24.25, board([512, 500, 7.8], [512, 490, 7.2])), // Embrapa: até 90%
  S(24.25, 25.62, zeClose(), { ...faceZ, actors: () => [ze("nervous", { talkExpr: "nervous_talk", emote: "sweat" })] }), // "tô perdido?"
  S(25.62, 29.25, gusClose(0.02), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" })] }), // "no próximo, protege desde o começo"
  S(29.25, 32.6, reveal, { blur: 7, focus: () => V(GUS[0] - 0.4, 1.1, GUS[1] + 0.22), pkg: revealPkg, actors: (t) => [gus("grin", { talkExpr: "happy_talk", emote: t < 31 ? "sparkle" : undefined }), ze("grin", { emote: t > 30.2 && t < 31.6 ? "shock" : undefined })] }), // OLHA AQUI: NETURE
  S(32.6, 35.55, board([512, 480, 7.4], [512, 470, 6.8])), // a caixa + duas Pseudomonas
  S(35.55, 40.35, board([512, 500, 7.6], [512, 490, 7.0], -0.02)), // atacam a cigarrinha: para de comer
  S(40.35, 45.35, board([512, 470, 7.8], [512, 470, 7.3])), // manejo: monitorar + sem tiguera
  S(45.35, 47.35, zeShow, { ...faceZ, actors: () => [ze("smile", { talkExpr: "smile_talk", headTilt: -0.08 })] }), // "serve só pra cigarrinha?"
  S(47.35, 51.8, board([512, 470, 7.8], [512, 470, 7.3])), // rótulo: cigarrinha, mosca-branca, percevejo
  S(51.8, 54.4, pour, { blur: 6, focus: () => V(TANK.x + 0.3, 1.0, TANK.z), pkg: pourPkg, actors: () => [on("ze", TANK.x + 0.78, TANK.z + 0.12, -1, "grin")] }), // SAFRA SEGUINTE: despeja no tanque
  S(54.4, 56.15, sprayCam, { blur: 4, focus: () => V(-0.6, 0.6, -1.5), spray: (t) => clamp01((t - 54.45) / 0.3) }), // pulveriza o milho novinho
  S(56.15, 59.5, fieldWide, { sun: 0.5, blur: 5, focus: () => V(ZE[0], 1.2, ZE[1]), actors: (t) => [ze("grin", { emote: "sparkle", wave: Math.sin(t * 6) })] }), // milho alto, espiga cheia
  S(59.5, 61.85, zeShow, { ...faceZ, sun: 0.3, pkg: zeHold, actors: () => [ze("grin", { talkExpr: "happy_talk", emote: "sparkle" })] }), // "vacina antes da febre!"
  S(61.85, 66.5, twoShot, { blur: 6, focus: face(0.05, 1.3, 1.3), pkg: gusHold, actors: () => [gus("smile"), ze("smile")] }), // a regra
  S(66.5, 69.15, board([512, 500, 7.8], [512, 500, 7.3])), // enquete
  S(69.15, TOTAL_S + 0.2, (u, t) => glide(clamp01((t - 69.15) / (VOICE_S - 69.15)), B(512, 540, 7.4), B(512, 540), 40, B(512, 560, 6.4), B(512, 560), 38)), // fecho: milho alto + caixa
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de plano com flash branco curto */
export const FLASH_T = SEGS.slice(1).map((s) => s.a).filter((a) => a < VOICE_S);

/** o que a tela do raio-X mostra em cada momento */
export const boardAt = (t: number): BoardState => {
  if (t < 3.88) return { kind: "hook", k: clamp01(t / 1.2) };
  if (t < 15.35) return { kind: "timeline", k: clamp01((t - 13.25) / 1.9) };
  if (t < 19.0) return { kind: "dengue", k: 1, hit: clamp01((t - 16.8) / 0.7) };
  if (t < 24.25) return { kind: "loss", k: clamp01((t - 21.4) / 2.0) };
  if (t < 35.55) return { kind: "pkg", k: clamp01((t - 32.6) / 0.45), bact: clamp01((t - 33.2) / 1.6) };
  if (t < 40.35) return { kind: "attack", k: clamp01((t - 35.7) / 2.2), stop: clamp01((t - 38.8) / 1.0) };
  if (t < 47.35) return { kind: "manejo", a: clamp01((t - 42.3) / 0.5), b: clamp01((t - 43.85) / 0.9) };
  if (t < 66.5) return { kind: "targets", k: clamp01((t - 47.4) / 3.0) };
  if (t < 69.15) return { kind: "vote", k: clamp01((t - 66.6) / 0.6), q: "CIGARRINHA NA SUA REGIÃO?", a: "JÁ DEU PROBLEMA", b: "AINDA NÃO" };
  return { kind: "field", k: clamp01((t - 69.3) / 0.5) };
};
/** a lavoura: enfezada até a safra seguinte; novinha na pulverização; alta depois */
export const fieldAt = (t: number): ["sick" | "young" | "tall", number] => t < 51.8 ? ["sick", 1] : t < 56.15 ? ["young", clamp01((t - 54.4) / 1.7)] : ["tall", 1];

// ---------------- plaquinhas
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
export const TAGS: Tag[] = [
  { a: 0.3, b: 3.88, text: () => "CIGARRINHA-DO-MILHO", color: "#ffd23a" },
  { a: 4.0, b: 8.45, text: () => "MILHO ENFEZADO", color: "#ff8a6a" },
  { a: 11.1, b: 13.2, text: () => "A DOENÇA VEIO CEDO", color: "#ffd23a" },
  { a: 15.45, b: 19.0, text: () => "TARDE DEMAIS", color: "#ff8a6a" },
  { a: 20.6, b: 24.25, text: () => "EMBRAPA: ATÉ 90%", color: "#ffd23a" },
  { a: 25.7, b: 29.25, text: () => "PROTEGER DESDE O COMEÇO", color: "#9fe07a" },
  { a: 29.4, b: 32.6, text: () => "NETURE", color: "#9fe07a" },
  { a: 32.7, b: 35.55, text: () => "INSETICIDA MICROBIOLÓGICO", color: "#8fd0ff" },
  { a: 35.65, b: 40.35, text: () => "PSEUDOMONAS × CIGARRINHA", color: "#9fe07a" },
  { a: 40.45, b: 45.35, text: () => "MANEJO COMPLETO", color: "#ffd23a" },
  { a: 47.45, b: 51.8, text: () => "TAMBÉM NO RÓTULO", color: "#ffffff" },
  { a: 51.9, b: 56.15, text: () => "SAFRA SEGUINTE", color: "#ffd23a" },
  { a: 56.2, b: 59.5, text: () => "MILHO ALTO, ESPIGA CHEIA", color: "#9fe07a" },
  { a: 61.95, b: 66.5, text: () => "MANEJA NO COMECINHO", color: "#9fe07a" },
  { a: 66.6, b: 69.15, text: () => "COMENTA AÍ", color: "#ffd23a" },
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
