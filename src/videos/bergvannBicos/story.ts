// Reel da Bergvann — BICO LEQUE × CONE (B07, 17/12/2026), no FORMATO VIRAL (regras do topo de
// automacao/bergvann/roteiros.md): pergunta gigante no 1º quadro ("VENENO NO VENTO?!"), corte a cada 1,5–2 s,
// regra de 3 com calendário (no outro dia → 1 semana → 2 semanas) e onomatopeias, mecanismo em 1 frase + imagem
// exagerada no raio-X, sem CTA no meio; a última fala do Zé ("agora eu sei tudo de bico!") volta para o 1º plano
// (ele ligando a barra com o bico errado no vento) e a pergunta reaparece -> fecho do rótulo -> logo curta.
// Voz: audio_bico/ (51,12 s). Fontes: Embrapa Algodão (Documentos 13), Agrolink (pontas), Adegas & Gazziero (Embrapa).
import * as THREE from "three";
import CAPS from "./captions.json";
import MOUTH from "./mouth.json";
import { ZE, GUS, TANK, BX, BOOMY } from "./world";
import { BOARD_W, BOARD_H, CW, CH, BoardState } from "./board";

export const FPS = 30, VOICE_S = 51.35, LOGO_S = 1.8, TOTAL_S = VOICE_S + LOGO_S, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
export const KEYWORDS = ["bico", "cone", "leque", "vento", "couve", "queimada", "doença", "dinheiro", "cortina", "garoa", "alvo", "bula", "veneno", "fungo", "mato", "folha", "gota", "Herbicida", "Fungicida"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; macro?: boolean };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};
/** crash zoom: começa 25% mais aberto e fecha rápido nos primeiros 0,25 s do plano */
const crash = (c: Cam, t: number, a: number): Cam => { const k = clamp01((t - a) / 0.25); return { ...c, fov: c.fov * (1 + 0.25 * (1 - sm(k))) }; };
/** ponto da tela do raio-X (coordenadas do canvas) no mundo; dz = distância da câmera à tela */
const B = (cx: number, cy: number, dz = 0) => [BX.x - BOARD_W / 2 + (cx / CW) * BOARD_W, 0.1 + BOARD_H - (cy / CH) * BOARD_H, BX.z + 0.751 + dz];

// ---------------- elenco
export type Who = "ze" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit" | "march"; phase?: number; scale?: number;
  emote?: Emote; wave?: number; headTilt?: number; take?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, facing, expr, ...more });
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);

/** pulverização: liga (0..1), tipo de ponta, vento (0..1, joga a garoa para a direita) e altura do jato (m) */
export type Spray = { on: number; fan: boolean; wind: number; len: number };
export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden"; sun?: number;
  spray?: (t: number) => Spray };
const atBoard = (t: number, c: Cam) => V(c.look.x, c.look.y, BX.z + 0.751);
type CamFn = (u: number, t: number) => Cam;
const board = (a: number[], b: number[], roll = 0): CamFn => (u) => glide(u, B(a[0], a[1], a[2]), B(a[0], a[1]), a[3] ?? 40, B(b[0], b[1], b[2]), B(b[0], b[1]), b[3] ?? 40, roll);
const zeClose = (roll = 0.03): CamFn => (u) => glide(u, [ZE[0] + 0.45, 1.5, ZE[1] + 1.95], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.35, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, roll);
const gusClose = (roll = -0.02): CamFn => (u) => glide(u, [GUS[0] - 0.5, 1.5, GUS[1] + 1.95], [GUS[0], 1.45, GUS[1]], 32, [GUS[0] - 0.38, 1.5, GUS[1] + 1.7], [GUS[0], 1.48, GUS[1]], 29, roll);
const twoShot: CamFn = (u) => glide(u, [0.25, 1.4, 5.6], [0.05, 1.15, 1.25], 40, [0.1, 1.4, 5.1], [0.05, 1.18, 1.25], 40);
const zeShow: CamFn = (u) => glide(u, [ZE[0] + 0.6, 1.38, ZE[1] + 2.3], [ZE[0] + 0.18, 1.28, ZE[1]], 37, [ZE[0] + 0.5, 1.38, ZE[1] + 2.0], [ZE[0] + 0.18, 1.3, ZE[1]], 35, 0.03);
/** a barra ligada vista de frente, com o Zé no tanque (1º quadro e o loop) */
const sprayCam: CamFn = (u) => glide(u, [-0.1, 2.05, 2.9], [-0.8, 1.45, -1.45], 54, [-0.25, 2.0, 2.5], [-0.7, 1.45, -1.45], 51, 0.02);
/** de cima, a barra passando por cima do milho fechado */
const sprayHigh: CamFn = (u) => glide(u, [1.6, 3.1, 1.4], [0.2, 1.9, -1.6], 44, [0.9, 3.0, 1.1], [-0.3, 1.9, -1.6], 41, -0.02);
/** rente aos bicos, olhando a garoa sair */
const nozzleCam: CamFn = (u) => glide(u, [-0.1, 2.85, 0.6], [-0.9, 1.95, -1.45], 46, [-0.4, 2.8, 0.35], [-1.1, 1.95, -1.45], 42);
const ze = (expr: string, more: Partial<ActorPose> = {}) => on("ze", ZE[0], ZE[1], 1, expr, more);
const gus = (expr: string, more: Partial<ActorPose> = {}) => on("gus", GUS[0], GUS[1], -1, expr, more);
const zeTank = (expr: string, more: Partial<ActorPose> = {}) => on("ze", TANK.x + 0.45, TANK.z - 0.15, 1, expr, more);
const S = (a: number, b: number, cam: CamFn, x: Partial<Seg> = {}): Seg => ({ a, b, cam, actors: () => [], blur: 3, grade: "day", focus: atBoard, ...x });
const faceZ = { focus: face(ZE[0], ZE[1]), blur: 9 }, faceG = { focus: face(GUS[0], GUS[1]), blur: 10 };
const coneWind = (a: number) => (t: number): Spray => ({ on: clamp01((t - a + 0.3) / 0.3), fan: false, wind: 0.6 + 0.4 * sm((t - a) / 0.8), len: BOOMY - 0.5 });
const fanTall = (a: number) => (t: number): Spray => ({ on: clamp01((t - a + 0.3) / 0.3), fan: true, wind: 0, len: BOOMY - 2.0 });
const atBoom = (x = -0.8) => () => V(x, BOOMY - 0.4, -1.45);

export const SEGS: Seg[] = [
  // 01 GANCHO: "PARA, Zé! Esse bico vai jogar o veneno no vento!"
  S(0, 1.25, sprayCam, { blur: 4, focus: atBoom(), spray: coneWind(-1), actors: () => [zeTank("grin")] }),
  S(1.25, 2.8, gusClose(-0.04), { ...faceG, actors: () => [gus("angry", { talkExpr: "angry_talk", wave: 0.75, take: 1.25 })] }),
  // 02 "Bico é bico, Doutor. Serve pra tudo!"
  S(2.8, 4.2, zeClose(), { ...faceZ, actors: () => [ze("grin", { talkExpr: "happy_talk", headTilt: -0.08 })] }),
  S(4.2, 5.6, zeShow, { ...faceZ, actors: (t) => [ze("grin", { talkExpr: "happy_talk", wave: Math.sin(t * 6) * 0.5, emote: "sparkle" })] }),
  // 03 herbicida no mato com bico cone -> no outro dia a couve queimada
  S(5.6, 7.75, board([300, 470, 7.6], [480, 480, 7.0])),
  S(7.75, 10.3, board([560, 560, 6.8], [580, 600, 5.9], 0.02)),
  // 04 "Foi o vento!"
  S(10.3, 11.7, zeClose(-0.04), { ...faceZ, actors: () => [ze("angry", { talkExpr: "angry_talk", emote: "anger", take: 10.35 })] }),
  // 05 fungicida no milho fechado, bico leque de gota grossa
  S(11.7, 13.4, sprayHigh, { blur: 4, focus: atBoom(0.2), spray: fanTall(11.7), sun: 0.2 }),
  S(13.4, 15.1, nozzleCam, { blur: 5, focus: atBoom(-0.9), spray: fanTall(11.7), sun: 0.2 }),
  // 06 uma semana depois: a gota ficou em cima, a doença embaixo nem sentiu
  S(15.1, 16.95, board([512, 420, 7.6], [512, 440, 7.0])),
  S(16.95, 18.85, board([360, 620, 5.6], [330, 640, 5.0], -0.02)),
  // 07 "Então o veneno tá fraco! Vou comprar um mais forte!"
  S(18.85, 20.3, zeClose(), { ...faceZ, actors: () => [ze("angry", { talkExpr: "angry_talk", emote: "anger", take: 20.29 })] }),
  S(20.3, 21.7, zeShow, { ...faceZ, actors: (t) => [ze("angry", { talkExpr: "angry_talk", wave: Math.sin(t * 8) * 0.6 })] }),
  // 08 duas semanas, dois tanques, dinheiro indo embora
  S(21.7, 23.2, board([512, 520, 7.6], [512, 520, 7.1])),
  S(23.2, 24.9, board([512, 400, 6.0], [512, 360, 5.4], 0.02)),
  // 09 "Calma, Zé. O veneno tá bom. O bico é que tá trocado."
  S(24.9, 26.5, gusClose(), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk" })] }),
  S(26.5, 28.0, twoShot, { blur: 6, focus: face(0.05, 1.3, 1.3), actors: () => [gus("smile", { talkExpr: "smile_talk", wave: 0.5 }), ze("nervous", { emote: "shock", take: 26.6 })] }),
  // 10 o leque: cortina de gotas, igual na barra toda, pro mato
  S(28.0, 29.6, board([512, 470, 7.6], [512, 470, 7.1])),
  S(29.6, 31.35, board([512, 520, 6.4], [470, 540, 5.8], -0.02)),
  // 11 o cone: garoa fina que entra nas folhas, pro fungo e pro bicho; só que o vento leva
  S(31.35, 33.2, board([512, 470, 7.6], [512, 470, 7.1])),
  S(33.2, 35.5, board([512, 560, 6.0], [512, 580, 5.4], 0.02)),
  S(35.5, 37.4, nozzleCam, { blur: 5, focus: atBoom(-0.9), spray: (t) => ({ on: 1, fan: false, wind: sm((t - 35.8) / 1.0), len: BOOMY - 2.0 }), sun: 0.2 }),
  // 12 "Então é lei: leque no mato, cone na folha?"
  S(37.4, 39.0, zeShow, { ...faceZ, actors: () => [ze("smile", { talkExpr: "smile_talk", headTilt: 0.1 })] }),
  S(39.0, 40.75, board([512, 440, 7.6], [512, 430, 7.1])),
  // 13 "Quase. Quem manda é o alvo e a bula do produto. Na dúvida, pergunta pro agrônomo."
  S(40.75, 42.6, gusClose(0.02), { ...faceG, actors: () => [gus("smile", { talkExpr: "smile_talk", headTilt: -0.06 })] }),
  S(42.6, 45.2, board([512, 430, 7.6], [512, 420, 6.8])),
  // 14 "Pronto, Doutor! Agora eu sei tudo de bico!" -> LOOP: ele liga a barra no vento de novo (= 1º quadro)
  S(45.2, 46.55, zeClose(-0.03), { ...faceZ, actors: () => [ze("grin", { talkExpr: "happy_talk", emote: "sparkle", take: 45.3 })] }),
  S(46.55, 47.75, zeShow, { ...faceZ, actors: (t) => [ze("grin", { talkExpr: "happy_talk", wave: Math.sin(t * 7) * 0.6 })] }),
  S(47.75, TOTAL_S + 0.2, (u, t) => sprayCam(clamp01((t - 47.75) / 4) * 0.6, t), { blur: 4, focus: atBoom(), spray: coneWind(47.75), actors: () => [zeTank("grin")] }),
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** câmera do plano, com crash zoom na entrada */
export const camAt = (t: number) => { const s = segAt(t), u = clamp01((t - s.a) / (s.b - s.a)); return crash(s.cam(u, t), t, s.a); };

/** o que a tela do raio-X mostra em cada momento */
export const boardAt = (t: number): BoardState => {
  if (t < 7.75) return { kind: "drift", k: clamp01((t - 5.6) / 0.8), wind: sm((t - 6.2) / 1.0) };
  if (t < 15.1) return { kind: "burn", k: clamp01((t - 8.4) / 1.8) };
  if (t < 21.7) return { kind: "canopy", k: clamp01((t - 15.2) / 3.2) };
  if (t < 28.0) return { kind: "money", k: clamp01((t - 21.7) / 2.5) };
  if (t < 31.35) return { kind: "fan", k: clamp01((t - 28.0) / 1.6) };
  if (t < 39.0) return { kind: "cone", k: clamp01((t - 31.35) / 1.6), wind: sm((t - 35.6) / 1.0) };
  return { kind: "rule", k: clamp01((t - 39.0) / 0.7), q: clamp01((t - 40.3) / 0.3), alvo: clamp01((t - 42.65) / 0.6) };
};
/** a lavoura: novinha no herbicida (gancho e loop), alta e fechada no fungicida */
export const fieldAt = (t: number): ["young" | "tall", number] => (t < 11.7 || t >= 45.2 ? ["young", 1] : ["tall", 1]);

// ---------------- textos na tela (formato viral)
export type Tag = { a: number; b: number; text: string; color: string; sub?: string };
/** plaquinha pendurada (só em plano de gente, nunca em cima do raio-X) */
export const TAGS: Tag[] = [
  { a: 2.85, b: 4.2, text: "BICO É BICO?", color: "#ffd23a" },
  { a: 41.1, b: 42.6, text: "QUEM MANDA É O ALVO", color: "#9fe07a", sub: "e a bula do produto" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);
/** regra de 3: o calendário vira a página */
export const CALS: Tag[] = [
  { a: 7.8, b: 9.6, text: "NO OUTRO DIA", color: "#e8733a" },
  { a: 15.15, b: 16.9, text: "1 SEMANA DEPOIS", color: "#2f6b45" },
  { a: 21.72, b: 23.15, text: "2 SEMANAS DEPOIS", color: "#8a2a2a" },
];
/** pergunta gigante (1º quadro e de novo no loop) */
export const QUESTION = { text: ["VENENO", "NO VENTO?!"], spans: [[0, 1.25], [47.75, VOICE_S]] as [number, number][] };
export type Ono = { a: number; d: number; text: string; x: number; y: number; rot: number; color: string; size: number };
export const ONOS: Ono[] = [
  { a: 0.16, d: 1.05, text: "PARA!", x: 0.66, y: 0.46, rot: -10, color: "#ff4a3a", size: 150 },
  { a: 6.5, d: 1.0, text: "FIUUU!", x: 0.68, y: 0.3, rot: 8, color: "#ffffff", size: 130 },
  { a: 12.1, d: 0.8, text: "CHUÁ!", x: 0.3, y: 0.3, rot: -8, color: "#cfeeff", size: 130 },
  { a: 13.9, d: 0.7, text: "PLOC!", x: 0.7, y: 0.36, rot: 10, color: "#ffd23a", size: 130 },
  { a: 17.2, d: 1.0, text: "XIII…", x: 0.7, y: 0.28, rot: 6, color: "#ff8a6a", size: 120 },
  { a: 36.75, d: 0.9, text: "FIUUU!", x: 0.66, y: 0.3, rot: 8, color: "#ffffff", size: 130 },
];
/** transições (chicote) e tremores */
export const WHIPS = [1.25, 5.6, 11.7, 15.1, 21.7, 24.9, 28.0, 31.35, 37.4, 45.2, 47.75];
export const SHAKES: [number, number, number][] = [[0.16, 0.35, 0.03], [10.35, 0.3, 0.02], [20.29, 0.3, 0.02], [26.6, 0.25, 0.015]];
export const shakeAt = (t: number) => { let x = 0, y = 0; for (const [a, d, s] of SHAKES) { const k = t - a; if (k >= 0 && k < d) { const e = s * (1 - k / d); x += 0.6 * e * Math.sin(k * 26 + a); y += 0.6 * e * Math.cos(k * 21 + a * 2); } } return [x, y]; };
export const takeScale = (t: number, t0?: number): [number, number] => {
  if (t0 === undefined) return [1, 1];
  const k = t - t0; if (k < 0 || k > 0.4) return [1, 1];
  const y = k < 0.08 ? 1 + 1.6 * k : k < 0.2 ? 1.13 - 1.6 * (k - 0.08) : 0.94 + 0.3 * (k - 0.2);
  return [1 / Math.sqrt(y), Math.min(1.13, y)];
};

// ---------------- fala: a boca abre pelo VOLUME da voz do personagem naquele quadro (mouth.json, 30 fps)
type MouthLine = { who: "N" | "Z" | "G"; f0: number; v: number[] };
const ML = MOUTH as MouthLine[];
const level = (who: Who, f: number) => { const W = who === "ze" ? "Z" : "G"; for (const m of ML) if (m.who === W && f >= m.f0 && f < m.f0 + m.v.length) return m.v[f - m.f0]; return 0; };
export const mouthOpen = (who: Who, t: number) => {
  const f = Math.round(t * FPS), v = level(who, f), p = level(who, f - 1);
  return v > 0.42 || (v > 0.28 && p > 0.42);
};
export { GUS };
