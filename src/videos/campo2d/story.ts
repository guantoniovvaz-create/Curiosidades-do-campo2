// Teste 2D: "As formigas fazendeiras" com o Seu Zé e o Doutor Gustavo como bonecos 2D chapados no mundo 3D da fazenda.
// Ritmo das referências medidas: ~3,4 palavras/s, pausas < 0,3 s, câmera sempre andando, poucos cortes (só nas trocas de
// lugar, com flash), closes grandes de rosto nos diálogos, legenda palavra a palavra. Tempos em segundos da voz nova
// (audio2d/words.json). O mundo 3D (FarmWorld) é tocado numa linha do tempo "antiga" (o) remapeada por trecho.
import * as THREE from "three";
import CAPS from "./captions.json";

export const FPS = 30;
export const TOTAL_S = 28.89;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; near?: number };
/** câmera entre duas chaves com suavização (sempre andando) */
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; // nunca para: parte linear por baixo
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll };
};

export type Who = "ze" | "gus";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "run"; dir?: 1 | -1; scale?: number };
export type Seg = {
  a: number; b: number;
  /** trechos [tempo novo, tempo antigo] para tocar o mundo 3D */
  map: [number, number][];
  /** câmera própria (u = 0..1 no trecho); sem ela usa a câmera antiga do episódio 01 */
  cam?: (u: number, t: number) => Cam;
  actors?: (t: number) => ActorPose[];
  blur: number; flash?: boolean;
};
const ZE_STOP = [6.1, 3.5], GUS = [7.3, 3.5], ZE_END = [-2.95, 1.25], GUS_END = [-2.1, 1.0];

export const SEGS: Seg[] = [
  { // 1. gancho: Zé em choque na horta comida (dia), câmera empurra no rosto
    a: 0, b: 1.6, map: [[0, 1.75], [1.6, 2.8]], blur: 9,
    cam: (u) => glide(u, [1.0, 1.25, 5.6], [0.1, 0.95, 1.4], 44, [0.45, 1.35, 4.15], [0.25, 1.25, 2.7], 34, 0.03),
    actors: () => [{ who: "ze", x: 0.25, z: 2.75, facing: 0, expr: "shock" }],
  },
  { // 2. "em uma noite só, pra formigas": a alface sumindo à noite (câmera antiga do episódio)
    a: 1.6, b: 4.0, map: [[1.6, 3.4], [4.0, 6.95]], blur: 7, flash: true,
  },
  { // 3. Zé corre até o Doutor Gustavo e reclama (câmera acompanha de lado e fecha no rosto bravo)
    a: 4.0, b: 7.4, map: [[4.0, 10.2], [5.4, 11.7], [7.4, 13.9]], blur: 9, flash: true,
    cam: (u, t) => {
      if (t < 5.4) { const k = sm((t - 4.0) / 1.4); const x = lerp(0.6, 6.1, k); return { pos: V(x + 0.15, 1.3, 7.2 - k * 0.5), look: V(x + 0.35, 1.0, 3.4), fov: 44 }; }
      return glide((t - 5.4) / 2.0, [6.2, 1.4, 6.8], [6.6, 1.15, 3.45], 40, [6.0, 1.55, 5.3], [6.1, 1.55, 3.5], 30, -0.04);
    },
    actors: (t) => {
      const k = sm((t - 4.0) / 1.4), run = t < 5.35;
      return [
        { who: "ze", x: lerp(0.6, ZE_STOP[0], k), z: lerp(3.25, ZE_STOP[1], k), facing: run ? 1 : 1, expr: "angry", talkExpr: "angry_talk", mode: run ? "run" : "stand", dir: 1 },
        { who: "gus", x: GUS[0], z: GUS[1], facing: -1, expr: t < 4.6 ? "neutral" : "shock" },
      ];
    },
  },
  { // 4. Doutor Gustavo explica, sorrindo (sobre o ombro do Zé, close)
    a: 7.4, b: 10.0, map: [[7.4, 15.0], [10.0, 18.5]], blur: 10,
    cam: (u) => glide(u, [5.35, 1.5, 5.6], [7.0, 1.4, 3.5], 34, [5.75, 1.55, 5.05], [7.25, 1.5, 3.5], 27, 0.03),
    actors: (t) => [
      { who: "ze", x: ZE_STOP[0], z: ZE_STOP[1], facing: 1, expr: "angry" },
      { who: "gus", x: GUS[0], z: GUS[1], facing: -1, expr: "smile", talkExpr: "smile_talk" },
    ],
  },
  { // 5a. "Veja só: no formigueiro" — a câmera mergulha no buraco do formigueiro
    a: 10.0, b: 10.85, map: [[10.0, 8.2], [10.85, 8.9]], blur: 5,
    cam: (u) => ({ ...glide(u, [-3.55, 0.75, 4.75], [-4.5, 0.15, 3.5], 44, [-4.42, 0.32, 3.62], [-4.5, 0.0, 3.47], 60), near: 0.02 }),
  },
  { // 5b. operárias picam, mastigam, fazem a massa (câmera antiga descendo na câmara)
    a: 10.85, b: 15.0, map: [[10.85, 21.2], [12.35, 22.96], [13.31, 25.6], [14.43, 27.06], [15.0, 27.6]], blur: 4.5, flash: true,
  },
  { // 6. plantam o fungo
    a: 15.0, b: 17.15, map: [[15.0, 27.7], [16.17, 28.62], [17.15, 29.9]], blur: 4.5,
  },
  { // 7a. "é esse fungo que elas comem": a formiga fazendeira de chapéu
    a: 17.15, b: 18.4, map: [[17.15, 32.0], [18.4, 33.6]], blur: 4.5,
  },
  { // 7b. "há mais de cinquenta milhões de anos": floresta antiga
    a: 18.4, b: 21.4, map: [[18.4, 34.2], [21.4, 37.9]], blur: 3, flash: true,
  },
  { // 8. Zé, close enorme no rosto (fim de tarde, a fila passando)
    a: 21.4, b: 23.95, map: [[21.4, 53.6], [23.95, 56.0]], blur: 10, flash: true,
    cam: (u) => glide(u, [-2.55, 1.35, 3.6], [-2.85, 1.38, 1.25], 36, [-2.72, 1.45, 2.75], [-2.92, 1.5, 1.25], 30, -0.03),
    actors: () => [
      { who: "ze", x: ZE_END[0], z: ZE_END[1], facing: 0, expr: "nervous", talkExpr: "nervous_talk" },
      { who: "gus", x: GUS_END[0], z: GUS_END[1], facing: -1, expr: "smile" },
    ],
  },
  { // 9. Doutor Gustavo fecha a piada (dois em quadro)
    a: 23.95, b: 26.45, map: [[23.95, 56.4], [26.45, 58.9]], blur: 7,
    cam: (u) => glide(u, [-2.1, 1.3, 4.1], [-2.5, 1.2, 1.15], 36, [-2.3, 1.35, 3.55], [-2.45, 1.3, 1.15], 33, 0.02),
    actors: (t) => [
      { who: "ze", x: ZE_END[0], z: ZE_END[1], facing: 1, expr: t < 25.6 ? "nervous" : "dazed" },
      { who: "gus", x: GUS_END[0], z: GUS_END[1], facing: -1, expr: "grin", talkExpr: "happy_talk" },
    ],
  },
  { // 10. "Siga para mais curiosidades do campo": câmera sobe e abre, os dois rindo
    a: 26.45, b: TOTAL_S + 0.1, map: [[26.45, 59.0], [TOTAL_S, 63.0]], blur: 3,
    cam: (u) => glide(u, [-2.35, 1.35, 3.6], [-2.5, 1.15, 1.15], 34, [-2.0, 2.6, 7.2], [-2.6, 0.9, 1.2], 44, 0.0),
    actors: () => [
      { who: "ze", x: ZE_END[0], z: ZE_END[1], facing: 1, expr: "laugh" },
      { who: "gus", x: GUS_END[0], z: GUS_END[1], facing: -1, expr: "laugh" },
    ],
  },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** tempo antigo do mundo 3D para o tempo novo t */
export const oldTime = (t: number) => {
  const m = segAt(t).map;
  if (t <= m[0][0]) return m[0][1];
  for (let i = 1; i < m.length; i++) if (t <= m[i][0]) return m[i - 1][1] + ((t - m[i - 1][0]) / (m[i][0] - m[i - 1][0])) * (m[i][1] - m[i - 1][1]);
  return m[m.length - 1][1];
};
/** quem está falando agora e se a boca está aberta (sílabas ~9 por segundo dentro da palavra) */
export const mouthOpen = (who: "Z" | "G", t: number) => {
  const w = CAPTIONS.find((c) => c.who === who && t >= c.s - 0.03 && t < c.e + 0.02);
  if (!w) return false;
  return ((t - w.s) * 8.5) % 1 < 0.55;
};
export const FLASH_T = SEGS.filter((s) => s.flash).map((s) => s.a);
