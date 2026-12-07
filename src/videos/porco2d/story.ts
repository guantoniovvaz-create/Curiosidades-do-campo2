// "Não tire a lama" (V08, porco) — linha do tempo (tempos da voz em audio_porco/words.json, 36,7 s).
// Molde curto com loop + GUIA DE ESTILO (07/12/2026): câmera nunca parada; travelling contínuo entre lugares em vez
// de corte (gancho -> drone -> Zé); voo de drone revelando a fazenda e o carro da visita; contra-plongée com
// grande-angular no Zé; câmera seguindo o Gustavo correndo e o jato da mangueira; punch-in na reação; raio-X e corte
// em seção no estúdio escuro com luz de recorte; luz mudando no mesmo plano (meio-dia -> tarde de calor) com o
// termômetro subindo; objeto em primeiro plano (placa do chiqueiro); crossfade de 8 quadros nas trocas de lugar,
// só 2 cortes secos na batida da fala e flash branco antes do plano final, que volta ao 1º quadro (loop).
import * as THREE from "three";
import CAPS from "./captions.json";
import { ZE, GUS, PIG0, STUDIO, XRAY, THERMO, SIGN, LIGHTS, mixLight, LightState } from "./world";
import { PigLook } from "./pig";

export const FPS = 30, TOTAL_S = 36.7, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
/** palavras-chave que a legenda pinta de amarelo */
export const KEYWORDS = ["porco", "lama", "calor", "sua", "ar-condicionado", "mangueira", "ofegante", "seca", "graus"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const ease = (x: number) => { const u = clamp01(x); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; macro?: boolean };
/** movimento suave (ease in/out) com um resto linear: a câmera nunca para de vez */
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0, macro = false): Cam => {
  const k = sm(u) * 0.85 + clamp01(u) * 0.15 + Math.max(0, u - 1) * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll, macro };
};
/** curva de drone (Bézier quadrática) */
const bez = (a: number[], b: number[], c: number[], u: number) => { const k = clamp01(u), m = 1 - k; return V(m * m * a[0] + 2 * m * k * b[0] + k * k * c[0], m * m * a[1] + 2 * m * k * b[1] + k * k * c[1], m * m * a[2] + 2 * m * k * b[2] + k * k * c[2]); };
const S = (x: number, y: number, z: number) => [STUDIO.x + x, STUDIO.y + y, STUDIO.z + z];

// ---------------- elenco
export type Who = "ze" | "gus";
export type Emote = "sweat" | "anger" | "sparkle" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit" | "march"; scale?: number;
  emote?: Emote; wave?: number; headTilt?: number; phase?: number; hose?: boolean; cloth?: boolean };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, facing, expr, ...more });
export type PigPose = PigLook & { pos: THREE.Vector3; dir: number; roll?: number; lift?: number; emote?: Emote };

// ---------------- estado do mundo no tempo
/** terra por cima do lamaçal: o Zé tampa (3,7–5,4 s); o lamaçal volta depois que o Gustavo explica */
export const coverAt = (t: number) => (t < 3.7 ? 0 : t < 5.4 ? sm((t - 3.7) / 1.7) : t < 29.2 ? 1 : 0);
/** carro da visita chegando pela estrada (aparece no voo de drone) */
export const carAt = (t: number) => lerp(-30, -9, sm((t - 2.9) / 3.4));
/** termômetro da cerca */
export const thermoAt = (t: number) => (t < 20.6 ? 33 : t < 22.6 ? lerp(33, 38, sm((t - 20.6) / 2.0)) : t < 30.2 ? 38 : t < 32.3 ? lerp(38, 36, sm((t - 30.2) / 1.7)) : 33);
/** neblina de calor ao fundo */
export const heatAt = (t: number) => (t < 20.6 ? 0.2 : t < 22.6 ? lerp(0.2, 1, sm((t - 20.6) / 2.0)) : t < 32.3 ? 1 : 0.2);
// estúdio: raio-X (14,3–18,1) e corte em seção (23,8–27,6)
export const xrayMud = (t: number) => sm((t - 16.6) / 1.1);
export const xrayHeat = (t: number) => 1 - 0.6 * xrayMud(t);
export const waterFilm = (t: number) => (t < 24.45 ? 0.12 : 0.12 * (1 - sm((t - 24.45) / 0.85)));
export const mudFilm = (t: number) => (t < 25.7 ? 0.22 : lerp(0.22, 0.13, clamp01((t - 25.7) / 1.9)));
export const clockAt = (t: number) => Math.round(30 * clamp01((t - 24.45) / 2.95));
export const slabTemp = (t: number) => ({ w: t < 25.3 ? 34 : lerp(34, 38.5, sm((t - 25.3) / 1.9)), m: lerp(34, 32, clamp01((t - 25.7) / 1.9)) });
/** vapor saindo: água = rajada rápida; lama = fio contínuo */
export const steamAt = (t: number) => ({ w: t > 24.45 && t < 25.35 ? 1 : 0, m: t > 25.6 && t < 27.65 ? 0.55 : 0 });

// ---------------- o Gustavo correndo até o Zé (8,75–10,45)
const GUS_RUN: [number, number][] = [[5.6, 4.0], [1.6, 2.9], [GUS[0], GUS[1]]];
export const gusRun = (t: number) => {
  const k = clamp01((t - 8.75) / 1.6), a = k < 0.7 ? k / 0.7 : 1, b = k < 0.7 ? 0 : (k - 0.7) / 0.3;
  const x = k < 0.7 ? lerp(GUS_RUN[0][0], GUS_RUN[1][0], a) : lerp(GUS_RUN[1][0], GUS_RUN[2][0], b), z = k < 0.7 ? lerp(GUS_RUN[0][1], GUS_RUN[1][1], a) : lerp(GUS_RUN[1][1], GUS_RUN[2][1], b);
  return V(x, 0, z);
};
// ---------------- mãos / mangueira
/** mão direita do Zé com a mangueira (para o tubo e o jato) */
export const zeHand = () => V(ZE[0] + 0.34, 0.98, ZE[1] + 0.05);
export const PIG_WASH = V(-0.25, 0, 1.05);
/** jato da mangueira ligado */
export const sprayOn = (t: number) => t > 18.25 && t < 20.1;

// ---------------- planos
export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; pig: (t: number) => PigPose | null;
  light: (t: number) => LightState; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden"; xfade?: boolean; studio?: boolean };
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const noon = () => LIGHTS.noon, hot = () => LIGHTS.hot, studio = () => LIGHTS.studio;
const lyingPig = (t: number, more: Partial<PigPose> = {}): PigPose => ({ pose: "lie", face: "bliss", mud: 1, pos: PIG0.clone(), dir: 1, ...more });
// enquadramento do gancho (é também o último quadro do vídeo, para o loop): o Bolota feliz chafurdando, em close
const HOOK0: [number[], number[], number] = [[PIG0.x + 0.62, 0.55, PIG0.z + 2.75], [PIG0.x + 0.36, 0.48, PIG0.z], 36];
const HOOK1: [number[], number[], number] = [[PIG0.x + 0.58, 0.53, PIG0.z + 2.45], [PIG0.x + 0.36, 0.48, PIG0.z], 35];
const DRONE_END: [number[], number[], number] = [[-0.8, 3.1, 6.2], [-0.75, 0.55, 0.0], 50];
const ZE_LOW: [number[], number[], number] = [[ZE[0] + 0.6, 0.5, ZE[1] + 1.3], [ZE[0], 1.32, ZE[1]], 56];
const PIG_S7 = V(1.0, 0, -0.6);
const THERMO_CAM: [number[], number[], number] = [[2.9, 1.3, 2.45], [1.45, 0.98, -0.5], 48];
const ZE_SHADE = V(1.75, 0, -1.45);

export const SEGS: Seg[] = [
  { a: 0, b: 2.9, blur: 4, grade: "day", light: noon, focus: () => PIG0.clone().add(V(0.45, 0.42, 0)), // GANCHO: o Bolota feliz na lama
    cam: (u) => glide(u, ...HOOK0, ...HOOK1, 0.02), actors: () => [], pig: (t) => lyingPig(t, { roll: 0.05 * Math.sin(t * 2.2) }) },
  { a: 2.9, b: 6.1, blur: 3, grade: "day", light: noon, focus: (t, c) => c.look.clone(), // travelling: sobe em drone (carro da visita na estrada) e desce no Zé tampando o lamaçal
    cam: (u) => { if (u < 0.45) { const k = ease(u / 0.45); return { pos: bez(HOOK1[0], [PIG0.x + 0.6, 3.2, PIG0.z + 5.5], [0.5, 9, 9.5], k), look: bez(HOOK1[1], [0, 0.5, -3], [0, 0, -11], k), fov: lerp(HOOK1[2], 52, k) }; }
      const k = ease((u - 0.45) / 0.55); return { pos: bez([0.5, 9, 9.5], [-0.5, 5, 8.5], DRONE_END[0], k), look: bez([0, 0, -11], [-0.5, 0, -3], DRONE_END[1], k), fov: lerp(52, DRONE_END[2], k) }; },
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, t < 5.3 ? "stern" : "angry", { emote: t > 5.3 ? "anger" : undefined })],
    pig: (t) => t < 3.65 ? lyingPig(t, { roll: 0.05 * Math.sin(t * 2.2) }) : ({ pose: "stand", face: t > 4.0 ? "shock" : "happy", mud: 1, pos: V(0.75, 0, 0.75), dir: -1, emote: t > 4.2 ? "shock" : undefined }) },
  { a: 6.1, b: 8.75, blur: 8, grade: "day", light: noon, focus: face(ZE[0], ZE[1], 1.5), // contra-plongée grande-angular: "Porco sujo, não!"
    cam: (u) => u < 0.22 ? glide(u / 0.22, ...DRONE_END, [ZE[0] + 0.66, 0.58, ZE[1] + 1.45], ZE_LOW[1], 55) : glide((u - 0.22) / 0.78, [ZE[0] + 0.66, 0.58, ZE[1] + 1.45], ZE_LOW[1], 55, ...ZE_LOW, -0.03),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "angry", { talkExpr: "angry_talk", emote: "anger", hose: true })],
    pig: () => ({ pose: "stand", face: "shock", mud: 1, pos: V(0.75, 0, 0.75), dir: -1 }) },
  { a: 8.75, b: 10.45, blur: 5, grade: "day", light: noon, xfade: true, focus: (t) => gusRun(t).add(V(0, 1.3, 0)), // a câmera corre na frente do Gustavo
    cam: (u, t) => { const g = gusRun(t); return { pos: g.clone().add(V(-1.9, 0.78, 0.55 + 0.25 * u)), look: g.clone().add(V(0, 1.05, -0.1)), fov: 46, roll: 0.03 * Math.sin(t * 9) }; },
    actors: (t) => { const g = gusRun(t); return [on("gus", g.x, g.z, 0, "shock", { mode: t < 10.25 ? "march" : "stand", phase: (t * 2.6) % 1, emote: "sweat" })]; },
    pig: () => null },
  { a: 10.45, b: 11.45, blur: 6, grade: "day", light: noon, focus: face((ZE[0] + GUS[0]) / 2, 1.4), // CORTE SECO na fala: dois personagens, o Zé assustado
    cam: (u) => glide(u, [-1.1, 1.75, 5.2], [-1.2, 1.15, 1.0], 40, [-1.2, 1.72, 5.0], [-1.2, 1.15, 1.0], 40),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "shock", { emote: "shock", hose: true }), on("gus", GUS[0], GUS[1], -1, "nervous", { talkExpr: "nervous_talk" })],
    pig: () => ({ pose: "stand", face: "happy", mud: 1, pos: V(0.6, 0, -0.4), dir: -1 }) },
  { a: 11.45, b: 14.2, blur: 10, grade: "day", light: noon, focus: face(GUS[0], GUS[1], 1.5), // PUNCH-IN no Gustavo: "porco quase não sua!"
    cam: (u) => { const k = (u * 2.75) / 0.3; return k < 1 ? glide(k, [-1.2, 1.72, 5.0], [-1.2, 1.15, 1.0], 40, [GUS[0] - 0.45, 1.5, GUS[1] + 1.85], [GUS[0], 1.48, GUS[1]], 32) : glide((u * 2.75 - 0.3) / 2.45, [GUS[0] - 0.45, 1.5, GUS[1] + 1.85], [GUS[0], 1.48, GUS[1]], 32, [GUS[0] - 0.36, 1.5, GUS[1] + 1.62], [GUS[0], 1.5, GUS[1]], 30, -0.02); },
    actors: () => [on("gus", GUS[0], GUS[1], -1, "nervous", { talkExpr: "nervous_talk" }), on("ze", ZE[0], ZE[1], 1, "nervous", { emote: "sweat", hose: true })],
    pig: () => ({ pose: "stand", face: "happy", mud: 1, pos: V(0.6, 0, -0.4), dir: -1 }) },
  { a: 14.2, b: 18.1, blur: 3, grade: "day", light: studio, xfade: true, studio: true, focus: () => XRAY.clone(), // ESTÚDIO: raio-X, o calor preso no corpo; a lama sobe e o calor sai
    cam: (u) => { const a = lerp(-0.42, 0.3, ease(u)), r = lerp(4.6, 4.2, u); return { pos: V(XRAY.x + Math.sin(a) * r, XRAY.y + 0.25 - 0.15 * u, XRAY.z + Math.cos(a) * r), look: XRAY.clone().add(V(0.12, 0.02, 0)), fov: 44 }; },
    actors: () => [], pig: () => null },
  { a: 18.1, b: 20.1, blur: 5, grade: "day", light: noon, xfade: true, focus: (t, c) => c.look.clone(), // segue o jato da mangueira do Zé até o Bolota
    cam: (u) => glide(u, [ZE[0] + 0.9, 1.3, ZE[1] + 1.55], [ZE[0] + 0.45, 1.0, ZE[1]], 46, [PIG_WASH.x + 0.1, 1.05, PIG_WASH.z + 1.35], [PIG_WASH.x + 0.05, 0.5, PIG_WASH.z - 0.2], 44),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", hose: true, emote: "sparkle" })],
    pig: (t) => ({ pose: "stand", face: t > 18.9 ? "bliss" : "shock", mud: t > 18.95 ? 2 : t > 18.55 ? 0.5 : 1, pos: PIG_WASH.clone(), dir: -1 }) },
  { a: 20.1, b: 22.95, blur: 4, grade: "day", light: (t) => mixLight(LIGHTS.noon, LIGHTS.hot, sm((t - 20.6) / 1.9)), focus: () => PIG_S7.clone().add(V(0.4, 0.7, 0)), // CORTE SECO "Ainda não.": a luz muda no mesmo plano, o termômetro sobe
    cam: (u) => glide(u, ...THERMO_CAM, [THERMO_CAM[0][0] - 0.12, 1.1, THERMO_CAM[0][2] - 0.1], THERMO_CAM[1], 41),
    actors: () => [], pig: (t) => ({ pose: "stand", face: t > 22.2 ? "hot" : "happy", mud: t < 21.4 ? 2 : 0, pos: PIG_S7.clone(), dir: 1, emote: t > 22.3 ? "sweat" : undefined }) },
  { a: 22.95, b: 23.8, blur: 7, grade: "day", light: hot, focus: () => PIG_S7.clone().add(V(0.5, 0.8, 0)), // PUNCH-IN no Bolota ofegante
    cam: (u) => glide(u, [PIG_S7.x + 0.95, 0.88, PIG_S7.z + 1.5], [PIG_S7.x + 0.5, 0.78, PIG_S7.z], 36, [PIG_S7.x + 0.85, 0.85, PIG_S7.z + 1.35], [PIG_S7.x + 0.5, 0.78, PIG_S7.z], 34),
    actors: () => [], pig: () => ({ pose: "stand", face: "hot", mud: 0, pos: PIG_S7.clone(), dir: 1, emote: "sweat" }) },
  { a: 23.8, b: 27.6, blur: 3, grade: "day", light: studio, xfade: true, studio: true, focus: (t, c) => c.look.clone(), // ESTÚDIO "Veja só": corte em seção da pele, água × lama
    cam: (u, t) => {
      if (t < 24.45) return glide((t - 23.8) / 0.65, S(-2.0, 1.75, 10.4), S(-2.1, 1.45, 5.4), 50, S(-1.2, 1.75, 10.7), S(-1.05, 1.45, 5.0), 50);
      if (t < 25.6) return glide((t - 24.45) / 1.15, S(-1.2, 1.75, 10.7), S(-1.05, 1.45, 5.0), 50, S(-0.95, 1.73, 10.5), S(-1.0, 1.45, 5.0), 50);
      return glide((t - 25.6) / 2.0, S(-0.95, 1.73, 10.5), S(-1.0, 1.45, 5.0), 50, S(0.9, 1.7, 10.3), S(0.85, 1.45, 5.0), 50);
    },
    actors: (t) => [on("gus", STUDIO.x - 2.3, STUDIO.z + 5.4, 1, "smile", { talkExpr: "smile_talk", y: STUDIO.y, wave: 0.5 + 0.5 * Math.sin(t * 5) })], pig: () => null },
  { a: 27.6, b: 29.25, blur: 9, grade: "day", light: hot, xfade: true, focus: face(ZE_SHADE.x, ZE_SHADE.z, 1.2), // "igual pano molhado na testa": o Zé na sombra com o pano
    cam: (u) => glide(u, [ZE_SHADE.x + 0.6, 1.0, ZE_SHADE.z + 2.3], [ZE_SHADE.x, 0.95, ZE_SHADE.z], 36, [ZE_SHADE.x + 0.5, 1.0, ZE_SHADE.z + 2.05], [ZE_SHADE.x, 0.97, ZE_SHADE.z], 34, 0.02),
    actors: () => [on("ze", ZE_SHADE.x, ZE_SHADE.z, 1, "relief", { mode: "sit", cloth: true })], pig: () => null },
  { a: 29.25, b: 32.3, blur: 4, grade: "day", light: (t) => mixLight(LIGHTS.hot, LIGHTS.noon, sm((t - 30.2) / 1.8) * 0.6), xfade: true, focus: () => PIG0.clone().add(V(0.3, 0.35, 0)), // o Bolota rola na lama de novo
    cam: (u) => glide(u, [PIG0.x + 1.7, 0.75, PIG0.z + 2.7], [PIG0.x + 0.25, 0.4, PIG0.z], 40, [PIG0.x - 0.5, 0.7, PIG0.z + 2.85], [PIG0.x + 0.15, 0.4, PIG0.z], 40),
    actors: () => [], pig: (t) => lyingPig(t, { roll: 0.22 * Math.sin(t * 4.2), lift: 0.04 * Math.abs(Math.sin(t * 4.2)) }) },
  { a: 32.3, b: 35.0, blur: 4, grade: "day", light: noon, xfade: true, focus: (t, c) => c.look.clone(), // grua: da placa do chiqueiro (1º plano) até o chiqueiro inteiro
    cam: (u) => glide(u, [SIGN.x + 0.2, 0.95, SIGN.z + 1.75], [SIGN.x - 0.1, 0.85, SIGN.z], 44, [0.4, 3.0, 6.9], [-0.35, 0.45, -0.6], 46),
    actors: () => [on("ze", -1.45, -2.15, 1, "grin", { talkExpr: "happy_talk" }), on("gus", 0.95, -2.2, -1, "smile")],
    pig: (t) => lyingPig(t, { roll: 0.05 * Math.sin(t * 2.2) }) },
  { a: 35.0, b: TOTAL_S + 0.2, blur: 4, grade: "day", light: noon, focus: () => PIG0.clone().add(V(0.45, 0.42, 0)), // LOOP: volta ao enquadramento do gancho
    cam: (u) => glide(Math.min(1, u * (TOTAL_S + 0.2 - 35.0) / (TOTAL_S - 35.0)), [PIG0.x + 1.7, 1.05, PIG0.z + 2.7], [PIG0.x + 0.3, 0.42, PIG0.z], 40, ...HOOK0, 0.02),
    actors: () => [], pig: (t) => lyingPig(t, { roll: 0.05 * Math.sin(t * 2.2) }) },
];
export const segIdx = (t: number) => { const i = SEGS.findIndex((s) => t >= s.a && t < s.b); return i < 0 ? SEGS.length - 1 : i; };
export const segAt = (t: number) => SEGS[segIdx(t)];
/** crossfade de 8 quadros: nos primeiros quadros de um plano com xfade, o plano anterior continua por cima, sumindo */
export const XF = 8 / FPS;
export const xfadeAt = (t: number) => { const i = segIdx(t), s = SEGS[i]; if (!s.xfade || i === 0 || t - s.a >= XF) return null; return { prev: i - 1, k: 1 - (t - s.a) / XF }; };
/** flash branco antes do plano final */
export const FLASH_T = [35.0];

// ---------------- plaquinhas da ciência
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
export const TAGS: Tag[] = [
  { a: 11.6, b: 12.6, text: () => "PORCO QUASE NÃO SUA", color: "#ffd23a" },
  { a: 12.6, b: 14.2, text: () => "LAMA = AR-CONDICIONADO", color: "#ffd23a" },
  { a: 24.55, b: 25.7, text: () => "ÁGUA SECA RÁPIDO", color: "#ff6a4a" },
  { a: 30.4, b: 32.3, text: () => "ATÉ 2 °C A MENOS", color: "#ffd23a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- fala: boca mexe nas palavras do personagem
export const mouthOpen = (who: Who, t: number) => {
  const w = CAPTIONS.find((c) => (who === "ze" ? c.who === "Z" : c.who === "G") && t >= c.s - 0.03 && t < c.e + 0.02);
  return !!w && ((t - w.s) * 8.5) % 1 < 0.55;
};
export { THERMO };
