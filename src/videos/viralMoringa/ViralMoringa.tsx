// "O ZÉ ENTERROU 30 MORINGAS" — piloto do formato "o doido que tinha razão" (22/12/2026), a partir do estudo dos canais
// virais (automacao/estudo_metodo_viral.md). Narração única na "Voz 1" (audio_moringa). Mesmo motor do piloto aprovado
// "Manga com leite" (bonecos 2D chapados em mundos 3D ricos): a cozinha (set.ts, com a moringa suando, o rádio e a
// folhinha que vira setembro/outubro/novembro), o quintal com as duas hortas (yard.ts + horta.ts: as 30 moringas tampadas
// com pedra, a couve do Tonho que seca, racha e deita) e o corte da terra do segundo "Veja bem" (horta.ts → Corte).
// Sol a pino duro, câmera quase parada com empurrão curto, crash zoom no susto, tremida só no impacto, corte a cada ~1,6 s.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { comDesfoque } from "../pisa/desfoque";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pen, bodyFront, INK, Outfit, Expr, Prop } from "../pisa/toon";
import { Pool } from "../pisa/cast";
import { cardShade, CARD_K } from "../pisa/cardshade";
import { CHAR } from "../pisa/shade";
import { softShadows } from "../formigas/realism";
import { Room, Flame, Look } from "./set";
import { Yard, YLook } from "./yard";
import { Hortas, Corte, drawPig, PIG_W, PIG_H, PIG_COLLAR } from "./horta";
import CAPTIONS from "./captions.json";
import MOUTH from "./mouth.json";

const FPS = 30;
export const VIRAL_MORINGA_DUR = 59.4;
export const VIRAL_MORINGA_FRAMES = Math.ceil(VIRAL_MORINGA_DUR * FPS);
type V3 = [number, number, number];
type SetId = "room" | "yard" | "corte";
const OFF: Record<SetId, V3> = { room: [0, 0, 0], yard: [200, 0, 0], corte: [400, 0, 0] };

// ---------------- elenco
const W = (jacket: string, hat: Outfit["hat"], extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a2a2a", boots: INK, hat, ...extra });
const OUT = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  zeBed: { jacket: "#e8e0cc", pants: "#5a4636", boots: INK, hat: "hair", hair: "#4a3424", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#c0392b" }, // de pijama
  tonho: { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" },
  coveiro: { jacket: "#2e2c36", pants: "#2a2830", boots: INK, hat: "tophat", moustache: "#8a8a8a", skin: "#e2c4a4", buttons: "#9a9a9a" },
  padre: { jacket: "#1e1a22", pants: "#1e1a22", boots: INK, hat: "hair", hair: "#c8c8c8", dress: "#1e1a22", skin: "#efc8a4", buttons: "#f4f1ea" },
  delegado: { jacket: "#9a8a5a", pants: "#5a4a32", boots: INK, hat: "cap", cap: "#5a4a2a", moustache: "#1e1410", skin: "#d8a47c", buttons: "#f2c230", build: "stout" },
  balconista: { jacket: "#f4efe2", pants: "#3a3a3a", boots: INK, hat: "cap", cap: "#f4efe2", moustache: "#3a2a20", skin: "#e2b48c", buttons: "#c0392b" },
  senhor: { jacket: "#efe8d8", pants: "#efe8d8", boots: INK, hat: "straw", cap: "#e8dcb0", moustache: "#8a8a8a", skin: "#f0cfae", buttons: "#c9a24a", build: "stout" },
  lurdes: W("#d07a3a", "hair", { hair: "#d8d4cc", dress: "#d07a3a", skin: "#f0c8a0" }),
  cida: W("#8a4a9a", "hair", { hair: "#2a1a14", dress: "#8a4a9a", skin: "#c98f68" }),
  nina: W("#3f8a6a", "bonnet", { dress: "#3f8a6a", skin: "#f3d0b0" }),
  rosa: W("#c25a7a", "bonnet", { dress: "#c25a7a", skin: "#e8b890" }),
  dita: W("#5a6fb0", "hair", { hair: "#9a9a9a", dress: "#5a6fb0", skin: "#d8a47c" }),
  zefa: W("#d9a441", "bonnet", { dress: "#d9a441", skin: "#c98a60" }),
  ana: W("#3a8ab0", "hair", { hair: "#6a3a20", dress: "#3a8ab0", skin: "#f0c8a0" }),
  bia: W("#b04a4a", "bonnet", { dress: "#b04a4a", skin: "#a8724e" }),
  clara: W("#7a9a3a", "hair", { hair: "#e0e0e0", dress: "#7a9a3a", skin: "#f3d0b0" }),
  dora: W("#e07a9a", "hair", { hair: "#3a2418", dress: "#e07a9a", skin: "#c98f68" }),
  eva: W("#4a5a8a", "bonnet", { dress: "#4a5a8a", skin: "#e8b890" }),
  fia: W("#c08a3a", "hair", { hair: "#b0b0b0", dress: "#c08a3a", skin: "#d8a47c" }),
  bento: { jacket: "#6a7a4a", pants: "#4a3a2a", boots: INK, hat: "straw", cap: "#d8c080", moustache: "#bdbdbd", skin: "#e2a982", buttons: "#e8dcc0" },
  joao: { jacket: "#3f8a5a", pants: "#4a3a2a", boots: INK, hat: "straw", cap: "#e0c888", skin: "#a8724e", buttons: "#e8dcc0" },
  chico: { jacket: "#8a5a3a", pants: "#3a3a4a", boots: INK, hat: "cap", cap: "#2f63a8", moustache: "#2a1a10", skin: "#f0c8a0", buttons: "#e8dcc0" },
} satisfies Record<string, Outfit>;
type Who = keyof typeof OUT;
const WHO = Object.keys(OUT) as Who[];
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const BODY_WIDE = (() => { const g = new THREE.PlaneGeometry(900 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })(); // regador esticado não cabe no cartão normal
const SEAT_H = 0.475;
const PIG_GEO = (() => { const g = new THREE.PlaneGeometry(PIG_W, PIG_H); g.translate(0, PIG_H * (0.5 - 22 / 420), 0); return g; })();

type Actor = {
  who: Who; x: number; z: number; expr: Expr; facing?: -1 | 0 | 1; prop?: Prop; scale?: number;
  /** sentado: altura do assento (m); `chair` põe a cadeira do Zé embaixo */
  sit?: number; chair?: boolean;
  lie?: { feet: V3; head: V3 };
  candle?: boolean;
  /** andando (fase do passo) */
  walk?: number;
  /** braço levantado (dedo em riste / apontando / espreguiçando), -1..1 */
  wave?: number;
  /** altura do pé acima do chão (pulo da cerca) e pose de pulo */
  y?: number; jump?: boolean;
};
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Ctx = { t: number; u: number };
type Shot = {
  a: number; set: SetId; look: Look | YLook; clock?: number | ((c: Ctx) => number); cam: [Cam, Cam?]; focus: V3; blur: number; bloom?: number;
  actors: (c: Ctx) => Actor[];
  pig?: { x: number; z: number; mirror?: boolean; rope?: (c: Ctx) => Who | null; /** a corda vem do lado do focinho: passa por trás da cabeça */ atras?: boolean };
  /** crash zoom: no segundo `at` a lente fecha de uma vez para fov * k */
  crash?: { at: number; k: number };
  /** esconde o feixe de luz da janela (quando ele cruzaria o rosto de quem está perto da câmera) */
  noShaft?: boolean;
};

/** chão dentro dos canteiros (a caixa de terra tem 12 cm) */
const inR = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
const bedY = (x: number, z: number) => (inR(Hortas.ZE, x, z) || inR(Hortas.TONHO, x, z) ? 0.12 : 0);
// ---------------- helpers de tempo
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ramp = (t: number, a: number, b: number) => ss((t - a) / (b - a));
const talk = (t: number, base: Expr, open: Expr, hz = 7) => (Math.floor(t * hz) % 2 ? open : base);
const blinkAt = (t: number, seed: number) => ((t * 0.43 + seed * 0.37) % 2.9) < 0.1;
const MOUTHS = MOUTH as { f0: number; v: number[] }[];
/** boca aberta quando o narrador cita a fala do personagem (fala `line`, a partir do segundo `from`) */
const quote = (line: number, t: number, from: number) => { const M = MOUTHS[line], f = Math.round(t * FPS) - M.f0; return t >= from && f >= 0 && f < M.v.length && M.v[f] > 0.3; };
// ---------------- os planos (tempo de início em segundos; cada um vai até o início do próximo)
// os planos (tempo de início em segundos; cada um vai até o início do próximo). Coordenadas do quintal: horta do Zé
// x -6,4..-0,8 / z 1,7..7,2 (moringas em grade, a aberta em -3,15 / 6,6); horta do Tonho x 1,2..6,8; cerca do meio x 0,2;
// torneira e mangueira em (1,0..1,6 / 1,2); casa em z -7; cozinha: mesa em (1,15 / 0,25), moringa em (1,55 / 0,4), folhinha
// na parede do fundo (2,02 / 1,55 / -2,47); corte: moringa no centro, couve em x 0,55, superfície em y 1,25.
const PIG_BET = { x: 1.6, z: 0.4 };
const bet = (t: number): Actor[] => [{ who: "ze", x: -0.45, z: 0.95, expr: talk(t, "grin", "happy_talk", 4), facing: 1, wave: 0.3 + 0.2 * Math.sin(t * 9) },
  { who: "tonho", x: 0.75, z: 0.6, expr: talk(t, "stern", "angry_talk", 5), facing: -1, prop: ["drink", 0, 0, "rope"] }];
const SHOTS: Shot[] = [
  { // 01 "O Zé enterrou trinta moringas no meio da horta.": o Zé com a moringa no colo, as fileiras de pedra até o fundo
    a: 0, set: "yard", look: "noon",
    cam: [{ pos: [-1.3, 1.2, 7.55], look: [-3.6, 0.6, 3.4], fov: 50, roll: -0.02 }, { pos: [-1.45, 1.15, 7.3], look: [-3.65, 0.6, 3.4], fov: 48, roll: -0.02 }], focus: [-2.75, 0.9, 5.55], blur: 4,
    actors: ({ t }) => [{ who: "ze", x: -2.75, z: 5.55, expr: t < 0.9 ? "grin" : "smile_closed", facing: -1, prop: ["drink", 0, 0, "moringa"] }],
  },
  { // 02 "…no meio da horta.": de cima, as 30 pedras em grade e a horta do Tonho do lado
    a: 1.85, set: "yard", look: "noon",
    cam: [{ pos: [-3.0, 7.4, 11.6], look: [-2.2, 0, 4.3], fov: 46 }, { pos: [-3.0, 6.6, 10.6], look: [-2.2, 0, 4.3], fov: 45 }], focus: [-2.5, 0, 4.5], blur: 0,
    actors: () => [{ who: "ze", x: -2.75, z: 5.55, expr: "smile_closed", facing: -1, prop: ["drink", 0, 0, "moringa"] }],
  },
  { // 03 "Cheias de água. E tampou com pedra.": o gargalo cheio d'água visto de cima; a pedra desce e tampa
    a: 2.55, set: "yard", look: "noon",
    cam: [{ pos: [-2.95, 0.95, 7.3], look: [-3.15, 0.15, 6.6], fov: 34 }, { pos: [-2.98, 0.88, 7.15], look: [-3.15, 0.16, 6.6], fov: 32 }], focus: [-3.15, 0.17, 6.6], blur: 6,
    actors: () => [],
  },
  { // 04 "Veja bem: o rádio avisou…": o rádio na mesa da cozinha, o Zé atrás escutando
    a: 4.6, set: "room", look: "morning", clock: 10.0, noShaft: true,
    cam: [{ pos: [1.4, 1.18, 1.55], look: [0.85, 1.0, -0.1], fov: 44 }, { pos: [1.33, 1.15, 1.3], look: [0.85, 1.0, -0.1], fov: 42 }], focus: [0.93, 0.95, 0.1], blur: 5,
    actors: ({ t }) => [{ who: "ze", x: 0.75, z: -0.55, expr: t < 6.2 ? "neutral" : "nervous", sit: SEAT_H, chair: true }],
  },
  { // 05 "…três meses sem chuva.": o Zé na horta olhando o céu sem nuvem, mão na testa
    a: 6.35, set: "yard", look: "noon",
    cam: [{ pos: [-1.15, 0.5, 7.5], look: [-1.78, 1.28, 5.6], fov: 52, roll: 0.03 }, { pos: [-1.2, 0.5, 7.35], look: [-1.78, 1.32, 5.6], fov: 52, roll: 0.04 }], focus: [-1.8, 1.4, 6.4], blur: 3,
    actors: () => [{ who: "ze", x: -1.8, z: 5.6, expr: "nervous", facing: 1, wave: 0.2 }],
  },
  { // 06 "Couve na seca vale ouro.": a lousa da venda: COUVE, TÁ EM FALTA
    a: 7.55, set: "yard", look: "noon",
    cam: [{ pos: [-14.75, 1.1, 1.75], look: [-14.0, 0.82, -0.72], fov: 46 }, { pos: [-14.6, 1.06, 1.35], look: [-14.0, 0.82, -0.72], fov: 46 }], focus: [-14.0, 1.0, -0.72], blur: 8,
    actors: () => [{ who: "balconista", x: -16.95, z: -3.0, expr: "smile", facing: 1 }],
  },
  { // 07 "Então o Tonho apostou o leitão:": no terreiro entre a casa e as hortas, o Tonho com o leitão na corda
    a: 9.05, set: "yard", look: "noon",
    cam: [{ pos: [0.6, 1.29, -2.92], look: [0.6, 0.85, 0.7], fov: 71 }, { pos: [0.6, 1.27, -2.72], look: [0.6, 0.85, 0.7], fov: 70 }], focus: [0.55, 0.9, 0.7], blur: 4,
    actors: ({ t }) => bet(t), pig: { ...PIG_BET, rope: () => "tonho", atras: true },
  },
  { // 08 "…quem tivesse mais couve…": o leitão com a plaquinha APOSTA
    a: 10.95, set: "yard", look: "noon",
    cam: [{ pos: [1.5, 0.62, -1.35], look: [1.56, 0.08, 0.4], fov: 46 }, { pos: [1.52, 0.6, -1.2], look: [1.56, 0.09, 0.4], fov: 45 }], focus: [1.6, 0.3, 0.4], blur: 6,
    actors: ({ t }) => bet(t).filter((a) => a.who === "tonho"), pig: { ...PIG_BET, rope: () => "tonho" },
  },
  { // 09 "…no fim da seca, ganhava.": o Zé aceita, sorrisão; as moringas lá atrás
    a: 12.0, set: "yard", look: "noon",
    cam: [{ pos: [0.05, 1.22, -1.05], look: [-0.45, 1.15, 0.95], fov: 42 }, { pos: [-0.02, 1.21, -0.75], look: [-0.45, 1.15, 0.95], fov: 40 }], focus: [-0.45, 1.2, 0.95], blur: 7,
    actors: ({ t }) => [{ who: "ze", x: -0.45, z: 0.95, expr: t < 12.6 ? "grin" : "laugh", facing: 1, wave: 0.6 }, { who: "tonho", x: 0.75, z: 0.6, expr: "stern", facing: -1, prop: ["drink", 0, 0, "rope"] }],
    pig: { ...PIG_BET, rope: () => "tonho" },
  },
  { // 10 "O Tonho caprichou:": o Tonho todo prosa na horta dele, torneira e mangueira atrás
    a: 13.25, set: "yard", look: "noon",
    cam: [{ pos: [2.95, 1.1, 4.25], look: [1.85, 0.85, 1.35], fov: 46 }, { pos: [2.88, 1.08, 3.95], look: [1.85, 0.85, 1.35], fov: 44 }], focus: [2.15, 1.0, 1.55], blur: 5,
    actors: ({ t }) => [{ who: "tonho", x: 2.15, z: 1.5, expr: talk(t, "grin", "happy_talk", 4), facing: -1, wave: 0.7 + 0.2 * Math.sin(t * 7) }],
  },
  { // 11 "…mangueira nova,": a mangueira verdinha enrolada, brilhando
    a: 14.5, set: "yard", look: "noon",
    cam: [{ pos: [2.35, 0.8, 2.55], look: [1.35, 0.25, 1.15], fov: 44 }, { pos: [2.25, 0.75, 2.35], look: [1.35, 0.25, 1.15], fov: 42 }], focus: [1.5, 0.2, 1.15], blur: 5,
    actors: () => [],
  },
  { // 12 "…regador de bico,": o Tonho regando a couve
    a: 15.2, set: "yard", look: "noon",
    cam: [{ pos: [3.35, 1.2, 5.65], look: [2.78, 0.78, 2.85], fov: 47 }, { pos: [3.3, 1.15, 5.35], look: [2.78, 0.76, 2.85], fov: 45 }], focus: [2.6, 0.8, 2.95], blur: 5,
    actors: ({ t }) => [{ who: "tonho", x: 2.45, z: 2.95, expr: "smile_closed", facing: 1, prop: ["drink", ramp(t, 15.3, 15.65) * 0.9, 0, "can"] }],
  },
  { // 13 "…água duas vezes por dia.": de tarde, regando de novo, a horta brilhando de poça
    a: 16.7, set: "yard", look: "noon",
    cam: [{ pos: [5.0, 1.3, 5.7], look: [3.3, 0.8, 3.0], fov: 48 }, { pos: [4.85, 1.25, 5.4], look: [3.3, 0.8, 3.0], fov: 46 }], focus: [3.45, 0.8, 3.05], blur: 5,
    actors: ({ t }) => [{ who: "tonho", x: 3.45, z: 3.05, expr: "smile_closed", facing: -1, prop: ["drink", 0.3 + ramp(t, 16.8, 17.1) * 0.6, 0, "can"] }],
  },
  { // 14 "E riu da horta do Zé:": o Tonho debruçado na cerca do meio, rindo
    a: 18.1, set: "yard", look: "noon",
    cam: [{ pos: [2.0, 1.2, 5.75], look: [0.3, 0.95, 4.0], fov: 46 }, { pos: [1.85, 1.18, 5.5], look: [0.3, 0.95, 4.0], fov: 44 }], focus: [0.7, 1.1, 4.1], blur: 4,
    actors: ({ t }) => [{ who: "tonho", x: 0.68, z: 4.05, expr: talk(t, "laugh", "grin", 3), facing: -1, wave: 0.2 }],
  },
  { // 15 "Isso é horta ou cemitério de moringa?": rente ao chão, as pedras em fila; crash zoom no Tonho em "cemitério"
    a: 19.6, set: "yard", look: "noon", crash: { at: 20.55, k: 0.55 },
    cam: [{ pos: [-5.65, 0.42, 2.55], look: [0.68, 1.0, 4.05], fov: 40, roll: -0.05 }, { pos: [-5.45, 0.42, 2.6], look: [0.68, 1.05, 4.05], fov: 38, roll: -0.06 }], focus: [0.68, 1.1, 4.05], blur: 3,
    actors: ({ t }) => [{ who: "tonho", x: 0.68, z: 4.05, expr: quote(4, t, 19.6) ? "happy_talk" : "laugh", facing: -1, wave: 0.9 }],
  },
  { // 16 "O Zé só encheu um copo na moringa da cozinha:": a moringa suando na mesa, o Zé enchendo o copo
    a: 21.7, set: "room", look: "morning", clock: 12.2, noShaft: true,
    cam: [{ pos: [2.62, 1.22, 2.2], look: [1.68, 0.98, 0.0], fov: 48 }, { pos: [2.55, 1.2, 2.0], look: [1.69, 0.98, 0.0], fov: 49 }], focus: [1.55, 0.95, 0.4], blur: 6,
    actors: ({ t }) => [{ who: "ze", x: 1.75, z: -0.45, expr: "smile_closed", facing: -1, prop: ["drink", 0.02 + 0.1 * ramp(t, 21.85, 22.45), 0.8, "water"] }], // copo já servido, ele ergue
  },
  { // 17 "Prova. Tá geladinha.": o Tonho bebe e arregala o olho
    a: 23.45, set: "room", look: "morning", clock: 12.25, noShaft: true,
    cam: [{ pos: [0.38, 1.25, 3.2], look: [0.71, 1.08, 0.2], fov: 50 }, { pos: [0.41, 1.22, 2.95], look: [0.71, 1.08, 0.2], fov: 50 }], focus: [0.4, 1.2, 0.9], blur: 5,
    actors: ({ t }) => [{ who: "tonho", x: 0.35, z: 0.95, expr: t < 24.55 ? "smile_closed" : "shock", facing: 1, prop: ["drink", ramp(t, 23.6, 23.95) * (1 - ramp(t, 24.6, 24.9)), 0.85 - 0.6 * ramp(t, 23.95, 24.6), "water"] },
      { who: "ze", x: 1.32, z: -0.45, expr: quote(5, t, 23.9) ? "smile_talk" : "smile", facing: -1 }],
  },
  { // 18 "A vila apelidou de horta do cemitério.": a vila rindo na cerca, a placa pendurada
    a: 25.55, set: "yard", look: "noon",
    cam: [{ pos: [-3.6, 1.45, 14.6], look: [-3.6, 0.9, 8.0], fov: 66 }, { pos: [-3.6, 1.35, 13.9], look: [-3.6, 0.88, 8.0], fov: 65 }], focus: [-3.6, 0.8, 7.8], blur: 4,
    actors: ({ t }) => ([["lurdes", -4.35, 8.4], ["bento", -5.2, 8.6], ["cida", -2.85, 8.4], ["joao", -2.0, 8.6], ["rosa", -4.5, 9.7], ["chico", -2.7, 9.7]] as [Who, number, number][])
      .map(([w, x, z], i): Actor => ({ who: w, x, z, expr: talk(t + i * 0.4, "laugh", "grin", 2.5), facing: x < -3.6 ? 1 : -1, wave: i === 1 || i === 3 ? 0.8 + 0.2 * Math.sin(t * 8 + i) : undefined })),
  },
  { // 19 "E na cozinha, a moringa do Zé vivia suada.": a moringa bem de perto, as gotas escorrendo
    a: 27.75, set: "room", look: "morning", clock: 15.0, noShaft: true,
    cam: [{ pos: [1.78, 0.99, 0.92], look: [1.55, 0.92, 0.4], fov: 36 }, { pos: [1.72, 0.96, 0.78], look: [1.55, 0.91, 0.4], fov: 34 }], focus: [1.58, 0.92, 0.48], blur: 8,
    actors: () => [],
  },
  { // 20 "Então o sol apertou.": de baixo, o sol a pino; a lente fecha em "apertou"
    a: 30.3, set: "yard", look: "noon", crash: { at: 30.95, k: 0.62 },
    cam: [{ pos: [3.4, 0.6, 3.8], look: [3.4 + 22, 0.6 + 41, 3.8 + 17], fov: 58 }, { pos: [3.4, 0.6, 3.8], look: [3.4 + 22, 0.6 + 41.5, 3.8 + 16.5], fov: 56 }], focus: [10, 20, 10], blur: 0,
    actors: () => [],
  },
  { // 21 "Em setembro,": a folhinha da cozinha
    a: 31.7, set: "room", look: "morning", clock: 11.0, noShaft: true,
    cam: [{ pos: [2.17, 1.5, -1.0], look: [2.19, 1.5, -2.47], fov: 44, roll: 0.02 }, { pos: [2.18, 1.5, -1.22], look: [2.19, 1.5, -2.47], fov: 44, roll: 0.03 }], focus: [2.19, 1.55, -2.47], blur: 6,
    actors: () => [],
  },
  { // 22 "…a água do Tonho secava antes do almoço.": as poças sumindo, o Tonho com o regador vazio, suando
    a: 32.5, set: "yard", look: "noon",
    cam: [{ pos: [4.25, 1.4, 6.3], look: [3.3, 0.72, 3.2], fov: 50 }, { pos: [4.15, 1.35, 5.95], look: [3.3, 0.72, 3.2], fov: 49 }], focus: [3.45, 0.7, 3.05], blur: 5,
    actors: () => [{ who: "tonho", x: 3.45, z: 3.05, expr: "nervous", facing: 1, prop: ["drink", 0, 0, "can"] }],
  },
  { // 23 "Em outubro,": a folhinha virou
    a: 34.6, set: "room", look: "morning", clock: 11.0, noShaft: true,
    cam: [{ pos: [2.05, 1.56, -1.02], look: [2.19, 1.5, -2.47], fov: 44, roll: -0.03 }, { pos: [2.07, 1.55, -1.22], look: [2.19, 1.5, -2.47], fov: 44, roll: -0.04 }], focus: [2.19, 1.55, -2.47], blur: 6,
    actors: () => [],
  },
  { // 24 "…a terra dele rachou em quadradinhos.": de cima, a terra rachada e a couve caindo
    a: 35.55, set: "yard", look: "noon",
    cam: [{ pos: [3.55, 1.55, 4.45], look: [3.4, 0.1, 3.5], fov: 50 }, { pos: [3.5, 1.15, 4.1], look: [3.4, 0.1, 3.55], fov: 48 }], focus: [3.4, 0.15, 3.55], blur: 4,
    actors: () => [],
  },
  { // 25 "Em novembro,": a folhinha de novo
    a: 37.3, set: "room", look: "morning", clock: 11.0, noShaft: true,
    cam: [{ pos: [2.31, 1.46, -1.02], look: [2.19, 1.5, -2.47], fov: 44, roll: 0.03 }, { pos: [2.29, 1.47, -1.22], look: [2.19, 1.5, -2.47], fov: 44, roll: 0.04 }], focus: [2.19, 1.55, -2.47], blur: 6,
    actors: () => [],
  },
  { // 26 "…a couve dele deitou no chão,": rente ao chão, a couve murcha; o Tonho chorando atrás
    a: 38.05, set: "yard", look: "noon",
    cam: [{ pos: [3.85, 0.45, 5.35], look: [3.55, 0.38, 7.3], fov: 46 }, { pos: [3.8, 0.43, 5.6], look: [3.55, 0.36, 7.3], fov: 44 }], focus: [3.55, 0.3, 6.5], blur: 5,
    actors: ({ t }) => [{ who: "tonho", x: 4.55, z: 6.95, expr: talk(t, "pained", "nervous", 2), facing: -1 }],
  },
  { // 27 "…mole igual pano de prato.": a couve deitada e o pano de prato pendurado na cerca, igualzinho
    a: 39.75, set: "yard", look: "noon",
    cam: [{ pos: [3.5, 0.55, 5.55], look: [3.45, 0.35, 7.5], fov: 44 }, { pos: [3.5, 0.52, 5.75], look: [3.45, 0.35, 7.5], fov: 42 }], focus: [3.45, 0.45, 7.1], blur: 4,
    actors: () => [],
  },
  { // 28 "O Tonho pulou a cerca do Zé…": o pulo por cima da cerca do meio
    a: 41.2, set: "yard", look: "noon",
    cam: [{ pos: [0.3, 1.15, 7.0], look: [0.2, 1.2, 4.6], fov: 60 }, { pos: [0.28, 1.15, 6.85], look: [0.18, 1.22, 4.6], fov: 58 }], focus: [0.2, 1.1, 4.6], blur: 4,
    actors: ({ t }) => { const k = ramp(t, 41.45, 42.25); return [{ who: "tonho", x: 1.0 - 1.6 * k, z: 4.6, y: 0.95 * Math.sin(Math.PI * k), jump: k > 0.05 && k < 0.95, expr: "nervous", facing: -1, walk: k <= 0.05 ? t * 1.8 : undefined }]; },
  },
  { // 29 "…e travou:": a cara do Tonho; crash zoom em "travou"
    a: 42.4, set: "yard", look: "noon", crash: { at: 42.93, k: 0.6 }, bloom: 0.25,
    cam: [{ pos: [-1.35, 1.2, 6.05], look: [-0.6, 1.2, 4.6], fov: 42 }, { pos: [-1.3, 1.2, 5.9], look: [-0.6, 1.22, 4.6], fov: 41 }], focus: [-0.6, 1.3, 4.6], blur: 7,
    actors: ({ t }) => [{ who: "tonho", x: -0.6, z: 4.6, expr: t < 42.85 ? "nervous" : "shock", facing: -1 }],
  },
  { // 30 "…trinta pés de couve verdinha,": a horta do Zé enorme e verde, o Zé lá no meio sorrindo
    a: 43.3, set: "yard", look: "noon",
    cam: [{ pos: [-0.35, 1.75, 4.7], look: [-4.3, 0.25, 5.0], fov: 52 }, { pos: [-0.55, 1.6, 4.75], look: [-4.3, 0.25, 5.0], fov: 50 }], focus: [-3.5, 0.5, 4.9], blur: 3,
    actors: () => [{ who: "ze", x: -4.25, z: 4.95, expr: "smile_closed", facing: 1 }, { who: "tonho", x: -0.6, z: 3.9, expr: "shock", facing: -1 }],
  },
  { // 31 "…cada um abraçado numa moringa.": a couve abraçando a pedra da moringa
    a: 45.0, set: "yard", look: "noon",
    cam: [{ pos: [-2.4, 0.75, 6.45], look: [-2.95, 0.2, 5.5], fov: 44 }, { pos: [-2.5, 0.68, 6.3], look: [-2.95, 0.2, 5.5], fov: 42 }], focus: [-2.95, 0.22, 5.5], blur: 6,
    actors: () => [{ who: "ze", x: -4.25, z: 4.95, expr: "grin", facing: 1 }],
  },
  { // 32 "Veja bem:": o corte da terra, a moringa enterrada cortada ao meio
    a: 47.2, set: "corte", look: "noon",
    cam: [{ pos: [0, 0.95, 3.5], look: [0, 0.75, 0], fov: 48 }, { pos: [0, 0.9, 3.15], look: [0, 0.72, 0], fov: 47 }], focus: [0, 0.7, 0], blur: 2,
    actors: () => [],
  },
  { // 33 "…barro tem furinho.": a parede de barro bem de perto, cheia de poros
    a: 48.0, set: "corte", look: "noon",
    cam: [{ pos: [0.5, 0.62, 1.05], look: [0.3, 0.55, 0.0], fov: 40 }, { pos: [0.46, 0.6, 0.85], look: [0.3, 0.55, 0.0], fov: 38 }], focus: [0.3, 0.55, 0.0], blur: 3,
    actors: () => [],
  },
  { // 34 "A água sua devagar pela parede,": a água saindo pelos poros e molhando a terra
    a: 49.2, set: "corte", look: "noon",
    cam: [{ pos: [0.35, 0.78, 2.15], look: [0.15, 0.62, 0], fov: 44 }, { pos: [0.3, 0.74, 1.85], look: [0.15, 0.62, 0], fov: 43 }], focus: [0.15, 0.62, 0], blur: 3,
    actors: () => [],
  },
  { // 35 "…igual na moringa da cozinha,": a moringa da cozinha suando
    a: 50.95, set: "room", look: "morning", clock: 15.0, noShaft: true,
    cam: [{ pos: [1.3, 0.98, 1.0], look: [1.55, 0.92, 0.4], fov: 38 }, { pos: [1.36, 0.96, 0.85], look: [1.55, 0.91, 0.4], fov: 36 }], focus: [1.53, 0.92, 0.48], blur: 8,
    actors: () => [],
  },
  { // 36 "…direto na raiz, onde o sol não alcança.": as raízes abraçando a moringa; sobe até o sol na terra de cima
    a: 52.35, set: "corte", look: "noon",
    cam: [{ pos: [0.95, 0.85, 2.15], look: [0.4, 0.68, 0], fov: 46 }, { pos: [0.85, 1.25, 2.3], look: [0.35, 1.2, 0], fov: 50 }], focus: [0.4, 0.8, 0], blur: 3,
    actors: () => [],
  },
  { // 37 "O Tonho entregou o leitão…": a corda passa da mão do Tonho para a do Zé
    a: 54.75, set: "yard", look: "noon",
    cam: [{ pos: [0.2, 1.25, -3.2], look: [0.2, 0.5, 0.7], fov: 60 }, { pos: [0.2, 1.22, -2.95], look: [0.2, 0.48, 0.7], fov: 58 }], focus: [0.2, 0.9, 0.7], blur: 4,
    actors: ({ t }) => { const given = t >= 55.85; return [
      { who: "ze", x: -0.55, z: 0.95, expr: given ? "laugh" : "grin", facing: 1, prop: given ? ["drink", 0, 0, "rope"] : null, wave: given ? undefined : 0 },
      { who: "tonho", x: 0.9, z: 0.6, expr: given ? "pained" : "nervous", facing: -1, prop: given ? null : ["drink", 0, 0, "rope"] }]; },
    pig: { x: 0.2, z: 0.25, rope: ({ t }) => (t >= 55.85 ? "ze" : "tonho") },
  },
  { // 38 "…e voltou pra casa com uma moringa debaixo de cada braço.": o Tonho indo embora pela estrada, uma moringa em cada braço
    a: 56.45, set: "yard", look: "noon",
    cam: [{ pos: [2.1, 1.25, 13.7], look: [2.12, 0.92, 8.5], fov: 52 }, { pos: [2.05, 1.22, 13.0], look: [2.0, 0.92, 8.5], fov: 51 }], focus: [2.6, 1.0, 9.1], blur: 1, bloom: 0.18, // cerca branca atrás das pernas
    actors: ({ t }) => { const u = t - 56.45; return [{ who: "tonho", x: 2.1 + 0.18 * u, z: 9.1, expr: u < 1.2 ? "dazed" : "smile_closed", facing: 1, walk: u * 1.5, prop: ["drink", 0, 0, "moringas2"] },
      { who: "ze", x: 1.4, z: 8.05, expr: "laugh", facing: 1, prop: ["drink", 0, 0, "rope"] }]; },
    pig: { x: 1.12, z: 8.2, rope: () => "ze" },
  },
];
const shotIdx = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; return i; };
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].a : VIRAL_MORINGA_DUR);
// tremidas de impacto nas palavras fortes
const KICKS = [3.66, 10.8, 30.95, 36.2, 42.93, 55.85];
const kickAt = (t: number) => { let k = 0; for (const a of KICKS) { const d = (t - a) * FPS; if (d >= 0 && d < 7) k += (Math.round(d) % 2 ? -1 : 1) * 0.012 * (1 - d / 7); } return k; };

class Card {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; shadow: THREE.Mesh; req?: { tex?: THREE.Texture }; flame: Flame; light: THREE.PointLight; rkey?: string;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    this.mesh.receiveShadow = true; this.mesh.castShadow = true;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#140f24", transparent: true, opacity: 0.45, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    this.flame = new Flame(0.8, "#ffb050", 0.4); this.flame.g.visible = false;
    this.light = new THREE.PointLight("#ffa850", 0, 0, 2); this.light.visible = false;
    parent.add(this.mesh, this.shadow, this.flame.g, this.light);
  }
}
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.85, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), v3 = new THREE.Vector3();
const AMB: Record<string, THREE.Color> = {
  "room:night": new THREE.Color(0.36, 0.38, 0.62), "room:morning": new THREE.Color(1.0, 0.95, 0.9),
  "yard:night": new THREE.Color(0.42, 0.46, 0.78), "yard:dawn": new THREE.Color(1.0, 0.84, 0.78), "yard:morning": new THREE.Color(1.0, 0.97, 0.92), "yard:noon": new THREE.Color(1.04, 1.0, 0.94), "corte:noon": new THREE.Color(1.0, 0.96, 0.9),
};
const HAND = new Map<string, [number, number]>();

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, si = shotIdx(t), S = SHOTS[si];
  const u = t - S.a, dur = shotEnd(si) - S.a, ctx: Ctx = { t, u };
  const { camera, scene } = useThree();
  const room = useMemo(() => new Room(), []);
  const yard = useMemo(() => { const y = new Yard(); y.root.position.set(...OFF.yard); return y; }, []);
  const hortas = useMemo(() => { const h = new Hortas(); yard.root.add(h.root); return h; }, [yard]);
  const corte = useMemo(() => { const c = new Corte(); c.root.position.set(...OFF.corte); return c; }, []);
  const actorsG = useMemo(() => new THREE.Group(), []);
  const world = useMemo(() => { const g = new THREE.Group(); g.add(room.root, yard.root, corte.root, actorsG); noInkFallback(g); return g; }, [room, yard, corte, actorsG, hortas]);
  const pool = useMemo(() => new Pool(), []);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(actorsG)])) as Record<Who, Card>, [actorsG]);
  const pig = useMemo(() => {
    const mat = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide })), m = new THREE.Mesh(PIG_GEO, mat);
    m.layers.set(NOINK); m.renderOrder = 1; m.castShadow = true; actorsG.add(m);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#140f24", transparent: true, opacity: 0.4, depthWrite: false })); sh.layers.set(NOINK); actorsG.add(sh);
    return { m, mat, sh, req: undefined as { tex?: THREE.Texture } | undefined };
  }, [actorsG]);
  const rope = useMemo(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: "#b38e55" })); m.castShadow = true; m.layers.set(NOINK); actorsG.add(m); return m; }, [actorsG]); // sem contorno: o traço aparecia por cima do focinho do leitão
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.golden, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl), size = useThree((st) => st.size);
  const desfoque = comDesfoque(useVideoConfig().id);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink);
    if (desfoque) { c.addPass(new EffectPass(camera, fx.lens.pre)); c.addPass(new EffectPass(camera, fx.lens.main)); }
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx, desfoque]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { composer.render(dt); }, 1);
  softShadows(gl);
  scene.background = new THREE.Color("#05060c");

  // ---- qual mundo aparece
  room.root.visible = S.set === "room"; yard.root.visible = S.set === "yard"; corte.root.visible = S.set === "corte";
  const off = new THREE.Vector3(...OFF[S.set]);
  if (S.set === "room") { if (room.look !== S.look) room.setLook(S.look as Look); const c = S.clock; room.setClock(typeof c === "function" ? c(ctx) : c ?? 21.5); }
  if (S.set === "yard" && yard.look !== S.look) yard.setLook(S.look as YLook);
  hortas.update(t);
  room.setMonth(t < 34.6 ? 0 : t < 37.3 ? 1 : 2); room.sweat(t); room.cupLid.visible = t < 21.7 || t > 25.55; room.chairR.visible = t < 21.7 || t > 23.45;
  corte.update(t, ramp(t, 49.3, 51.2));

  // ---- câmera: arranque com desaceleração (ease-out) e depois segura quase parada
  const cam = camera as THREE.PerspectiveCamera, [c0, c1] = S.cam, k = c1 ? eo(u / Math.max(0.5, dur * 0.9)) : 0, B = c1 ?? c0;
  const P = new THREE.Vector3(...c0.pos).lerp(new THREE.Vector3(...B.pos), k).add(off), L = new THREE.Vector3(...c0.look).lerp(new THREE.Vector3(...B.look), k).add(off);
  cam.position.copy(P); cam.up.set(0, 1, 0); cam.lookAt(L); cam.rotateZ((c0.roll ?? 0) + ((B.roll ?? 0) - (c0.roll ?? 0)) * k + kickAt(t));
  cam.fov = (c0.fov + (B.fov - c0.fov) * k) * (S.crash ? 1 - (1 - S.crash.k) * eo((t - S.crash.at) / 0.16) : 1); cam.near = 0.05; cam.far = S.set === "room" ? 60 : 700; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  const camLocal = { position: cam.position.clone().sub(off), quaternion: cam.quaternion } as unknown as THREE.Camera;
  const actors = S.actors(ctx);

  if (S.set === "room") {
    room.update(t, cam); room.shaft.visible = !S.noShaft;
    const sit = actors.find((a) => a.sit !== undefined && a.chair); room.chairZe.visible = !!sit;
    if (sit) { room.chairZe.position.set(sit.x, 0, sit.z); room.chairZe.rotation.y = Math.atan2(cam.position.x - sit.x, cam.position.z - sit.z); }
  }
  CHAR.uCharTint.value.set(1, 1, 1); CHAR.uCharShade.value = 1; CHAR.uGrad.value = 0.06; CHAR.uBodyGrad.value = 0.12; CHAR.uSideTint.value.set(0.9, 0.88, 1.0); CARD_K.uGain.value = 1.0;
  // os bonecos não recebem luz pontual: a cor da luz que chega no peito de cada um vira a cor do cartão
  const warm = S.set === "room" ? room.warm() : [];
  if (S.set === "yard" && yard.porch.visible) warm.push({ p: yard.porch.getWorldPosition(new THREE.Vector3()), col: yard.porch.color, I: yard.porch.intensity });
  for (const c of Object.values(cards)) if (c.light.visible) warm.push({ p: c.light.position.clone(), col: c.light.color, I: c.light.intensity });
  const amb = AMB[`${S.set}:${S.look}`] ?? AMB["yard:morning"];
  const tintAt = (p: THREE.Vector3) => {
    const c = amb.clone();
    for (const w of warm) { const d2 = w.p.distanceToSquared(p); c.add(w.col.clone().multiplyScalar((w.I * 0.16) / (0.12 + d2))); }
    const m = Math.max(c.r, c.g, c.b); if (m > 1.15) c.multiplyScalar(1.15 / m);
    return c;
  };
  if (S.set === "yard") yard.update(t, camLocal, false, [amb.r, amb.g, amb.b]);

  // ---- bonecos 2D
  for (const key of WHO) { const cd = cards[key]; cd.mesh.visible = cd.shadow.visible = cd.flame.g.visible = cd.light.visible = false; }
  const handWorld = new Map<Who, THREE.Vector3>();
  for (const A of actors) {
    const cd = cards[A.who], sc = A.scale ?? SCALE;
    cd.mesh.visible = true;
    const seatU = A.sit !== undefined ? A.sit / (SU * sc) : undefined;
    let base: THREE.Vector3, basis: THREE.Matrix4;
    if (A.lie) { // deitado: o cartão gira só em volta do eixo do corpo (pés -> cabeça), a cabeça fica sempre no travesseiro
      base = new THREE.Vector3(...A.lie.feet).add(off);
      const up = new THREE.Vector3(...A.lie.head).add(off).sub(base).normalize(), mid = base.clone().addScaledVector(up, 0.7);
      const n = cam.position.clone().sub(mid); n.addScaledVector(up, -n.dot(up)).normalize(); const rx = new THREE.Vector3().crossVectors(up, n).normalize();
      basis = new THREE.Matrix4().makeBasis(rx, up, n);
    } else {
      base = new THREE.Vector3(A.x, (A.y ?? 0) + (S.set === "yard" ? bedY(A.x, A.z) : 0), A.z).add(off);
      const toCam = new THREE.Vector3(cam.position.x - base.x, 0, cam.position.z - base.z).normalize();
      if (A.sit !== undefined) base.addScaledVector(toCam, 0.27); // na beira do assento, do lado da câmera
      basis = new THREE.Matrix4().makeRotationY(Math.atan2(cam.position.x - base.x, cam.position.z - base.z));
    }
    const d = cam.position.distanceTo(v3.set(base.x, base.y + 1.0, base.z));
    const [w, h, kk] = d < 2.2 ? [1800, 3000, 3.0] : d < 4.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const mode = A.sit !== undefined ? "sit" : A.jump ? "fall" : A.walk !== undefined ? "march" : "stand";
    const phase = A.walk !== undefined ? Math.round((A.walk % 1) * 12) / 12 : 0;
    const blink = !A.lie && blinkAt(t, WHO.indexOf(A.who)) && !["smile_closed", "relief", "dazed", "laugh"].includes(A.expr);
    const wave = A.wave !== undefined ? Math.round(A.wave * 8) / 8 : undefined;
    const prop: Prop | null = !A.prop ? null : Array.isArray(A.prop) ? ((A.prop as unknown[]).map((x) => (typeof x === "number" ? Math.round(x * 24) / 24 : x)) as unknown as Prop) : A.prop;
    const rkey = `${A.who}|${A.expr}|${A.facing ?? 0}|${mode}|${phase}|${blink}|${wave}|${JSON.stringify(prop)}|${seatU?.toFixed(0) ?? "-"}`;
    const wide = Array.isArray(prop) && prop[3] === "can" && (A.facing ?? 0) === 1; cd.mesh.geometry = wide ? BODY_WIDE : BODY;
    cd.req = pool.req(rkey, wide ? w * 1.5 : w, h, kk, (pen: Pen) => { if (wide) pen.g.translate(150, 0); bodyFront(pen, OUT[A.who], { expr: A.expr, mode, phase, lift: 50, facing: A.facing ?? 0, blink, seed: WHO.indexOf(A.who) * 2 + 3,
      look: (A.facing ?? 0) * 0.6, prop, seat: seatU, wave, onHand: (hx, hy) => { HAND.set(rkey, [hx, hy]); } }); });
    cd.mesh.position.copy(base); cd.mesh.quaternion.setFromRotationMatrix(basis);
    const breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(A.who));
    cd.mesh.scale.set(sc, sc * breathe, 1); cd.mesh.updateMatrixWorld();
    cd.shadow.visible = !A.lie; cd.shadow.position.set(base.x, off.y + (S.set === "yard" ? bedY(A.x, A.z) : 0) + 0.012, base.z); cd.shadow.scale.set((0.3 * sc) / SCALE, 1, 0.16);
    cd.rkey = rkey;
    cd.mat.color.copy(tintAt(v3.set(base.x, base.y + (A.lie ? 0.2 : A.sit !== undefined ? 0.9 : 1.2), base.z)));
  }
  // ---- o leitão da aposta
  pig.m.visible = pig.sh.visible = !!S.pig;
  if (S.pig) {
    const bl = blinkAt(t, 40), mir = !!S.pig.mirror;
    pig.req = pool.req(`pig|${bl}|${mir}`, 1200, 840, 2, (pen: Pen) => drawPig((pen as unknown as { g: CanvasRenderingContext2D }).g, bl, true, mir));
    const b = new THREE.Vector3(S.pig.x, 0, S.pig.z).add(off), bob = Math.abs(Math.sin(t * 5)) * 0.01;
    pig.m.position.copy(b).setY(b.y + bob - 0.028); pig.m.rotation.set(0, Math.atan2(cam.position.x - b.x, cam.position.z - b.z), 0); pig.m.scale.set(mir ? -1 : 1, 1, 1); pig.m.updateMatrixWorld();
    pig.mat.color.copy(tintAt(v3.set(b.x, 0.5, b.z)));
    pig.sh.position.set(b.x, 0.012, b.z); pig.sh.scale.set(0.42, 1, 0.16);
  }
  pool.flush();
  if (S.pig && pig.req?.tex && pig.mat.map !== pig.req.tex) { pig.mat.map = pig.req.tex; pig.mat.needsUpdate = true; }
  for (const A of actors) {
    const cd = cards[A.who], r = cd.req; if (r?.tex && cd.mat.map !== r.tex) { cd.mat.map = r.tex; cd.mat.needsUpdate = true; }
    const hd = cd.rkey ? HAND.get(cd.rkey) : undefined;
    if (hd) handWorld.set(A.who, new THREE.Vector3((hd[0] - 300) * SU, (975 - hd[1]) * SU, 0.02).applyMatrix4(cd.mesh.matrixWorld));
    const hw = handWorld.get(A.who);
    if (A.candle && hw) { // brilho e luz no meio da chama desenhada (≈ 108 unidades acima da mão)
      const wick = new THREE.Vector3(0, 108 * SU * (A.scale ?? SCALE), 0.03).applyQuaternion(cd.mesh.quaternion);
      cd.flame.g.visible = true; cd.flame.g.position.copy(hw).add(wick); cd.flame.update(t, cam, WHO.indexOf(A.who));
      cd.flame.f.visible = false;
      cd.light.visible = true; cd.light.position.copy(cd.flame.g.position).add(new THREE.Vector3(0, 0.1, 0)).addScaledVector(fwd.set(0, 0, 1).applyQuaternion(cd.mesh.quaternion), 0.12);
      cd.light.intensity = 0.9 * (1 + 0.1 * Math.sin(t * 21 + WHO.indexOf(A.who)));
    }
  }
  // corda da vaca: da mão de quem segura até o cabresto, com barriga
  rope.visible = false;
  const holder = S.pig?.rope?.(ctx);
  if (S.pig && holder) { const a = handWorld.get(holder); if (a) {
    const hb = new THREE.Vector3((PIG_W * (PIG_COLLAR[0] - 300)) / 600, (PIG_H * (398 - PIG_COLLAR[1])) / 420, -0.05).applyMatrix4(pig.m.matrixWorld);
    const mid = a.clone().lerp(hb, 0.5); mid.y -= 0.12 + 0.08 * a.distanceTo(hb);
    let curva: THREE.Curve<THREE.Vector3> = new THREE.QuadraticBezierCurve3(a, mid, hb);
    if (S.pig.atras) { // some atrás da nuca e reaparece só na coleira
      const nuca = new THREE.Vector3((PIG_W * (540 - 300)) / 600, (PIG_H * (398 - 146)) / 420, -0.06).applyMatrix4(pig.m.matrixWorld);
      const m2 = a.clone().lerp(nuca, 0.5); m2.y -= 0.1; const cp = new THREE.CurvePath<THREE.Vector3>(); cp.add(new THREE.QuadraticBezierCurve3(a, m2, nuca)); cp.add(new THREE.LineCurve3(nuca, hb)); curva = cp; }
    rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(curva, 24, 0.017, 6, false); rope.visible = true; } }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.05, new THREE.Vector3(...S.focus).add(off).sub(cam.position).dot(fwd));
  fx.lens.cInf = S.blur; fx.bloom.intensity = S.bloom ?? 0.85;
  gradeFor(fx.grade, S.look === "dawn" || S.look === "night" ? "golden" : "day");
  return <primitive object={world} dispose={null} />;
};

// ---------------- legenda: 1–2 palavras por bloco, branca com contorno grosso
type Cap = { w: string; s: number; e: number; line: string };
type Block = { words: Cap[]; s: number; e: number };
const CAPS = CAPTIONS as Cap[];
const BLOCKS: Block[] = (() => {
  const out: Block[] = []; let cur: Cap[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPS.forEach((w, i) => {
    const prev = CAPS[i - 1];
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 2 || len > 11 || /[.,:!?…]$/.test(prev.w) || prev.line !== w.line || w.s - prev.e > 0.3)) push();
    cur.push(w);
  }); push(); return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.5 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.2));
  if (i < 0) return null;
  const c = BLOCKS[i], k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 1.12 - 0.12 * ss(k);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: "68%", textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 92, color: "#ffffff", letterSpacing: 1, WebkitTextStroke: "22px #0b0910", paintOrder: "stroke fill" }}>
        {c.words.map((w) => w.w.replace(/["“”]/g, "").replace(/[.,:…]+$/, "")).join(" ")}</span>
    </div>
  );
};
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
// passagens: escurecida na virada noite -> madrugada; flash branco entrando e saindo do flashback
const DIPS: { t: number; col: string; w: number }[] = [{ t: 47.2, col: "#fff6e0", w: 0.14 }, { t: 54.75, col: "#fff6e0", w: 0.14 }];
/** segura o quadro até a letra carregar: as placas e a folhinha são pintadas uma vez só, na criação do cenário */
const useFontReady = () => {
  const [ready, set] = React.useState(false), [h] = React.useState(() => delayRender("fonte NunitoBlack"));
  useEffect(() => { document.fonts.load('900 64px "NunitoBlack"').catch(() => undefined).then(() => { set(true); continueRender(h); }); }, [h]);
  return ready;
};
export const ViralMoringa: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, S = SHOTS[shotIdx(t)];
  const ready = useFontReady();
  const nocap = (getInputProps() as { nocap?: boolean }).nocap;
  let dip = 0, dipCol = "#000"; for (const d of DIPS) { const o = 1 - Math.abs(t - d.t) / d.w; if (o > dip) { dip = o; dipCol = d.col; } }
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <style>{FONT}</style>
      <AbsoluteFill>
        {ready && <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.05, far: 700 }}>
          <Inner />
        </ThreeCanvas>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.3) 100%)` }} />
      {dip > 0 && <AbsoluteFill style={{ background: dipCol, opacity: Math.min(1, dip * 1.3) }} />}
      {!nocap && <Caption t={t} />}
    </AbsoluteFill>
  );
};
