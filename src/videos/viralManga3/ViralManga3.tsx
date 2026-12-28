// "MANGA COM LEITE" — PILOTO 3, VÍDEO COMPLETO (20/12/2026). Narração única na "Voz 1" (audio_manga3), fórmula das
// referências (gancho paradoxal → "Veja bem" → aposta → escalada → zombaria → virada → mistério → mecanismo → origem →
// desfecho na última palavra). Visual da referência: bonecos 2D chapados dentro de mundos 3D muito detalhados (o quarto
// em set.ts; o quintal, a padaria e a casa-grande em yard.ts), luz de cinema e câmera que segura com empurrões curtos.
// Ações feitas de verdade: beber (a jarra/copo/manga é desenhada na mão e vai até a boca), sentar (quadril na altura do
// assento, pés no chão), deitar (cartão deitado no travesseiro, corpo dentro da colcha), segurar a corda da vaca (a
// corda 3D sai da mão), esticar a trena (a fita 3D sai da mão), carregar vela (a luz sai da chama) e balde.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
import { drawCow, COW_W, COW_H } from "../vaca2d/cow";
import { Room, Flame, Look } from "./set";
import { Yard, Fazenda, YLook } from "./yard";
import CAPTIONS from "./captions.json";
import MOUTH from "./mouth.json";

const FPS = 30;
export const VIRAL_MANGA3_DUR = 60.56;
export const VIRAL_MANGA3_FRAMES = Math.ceil(VIRAL_MANGA3_DUR * FPS);
type V3 = [number, number, number];
type SetId = "room" | "yard" | "faz";
const OFF: Record<SetId, V3> = { room: [0, 0, 0], yard: [200, 0, 0], faz: [400, 0, 0] };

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
const SEAT_H = 0.475;
const CW = 2.4, CH = (CW * COW_H) / COW_W;
const COW_GEO = (() => { const g = new THREE.PlaneGeometry(CW, CH); g.translate(0, CH * (0.5 - 20 / 800), 0); return g; })();
const HALTER: [number, number] = [1095, 395]; // ponto do cabresto no desenho da vaca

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
};
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Ctx = { t: number; u: number };
type Shot = {
  a: number; set: SetId; look: Look | YLook; clock?: number | ((c: Ctx) => number); cam: [Cam, Cam?]; focus: V3; blur: number;
  actors: (c: Ctx) => Actor[];
  tape?: (c: Ctx) => { who: Who; to: V3; k: number };
  cow?: { x: number; z: number; mirror?: boolean; rope?: (c: Ctx) => Who | null };
  crow?: (c: Ctx) => boolean;
  sepia?: boolean;
  /** esconde o feixe de luz da janela (quando ele cruzaria o rosto de quem está perto da câmera) */
  noShaft?: boolean;
};

// ---------------- helpers de tempo
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ramp = (t: number, a: number, b: number) => ss((t - a) / (b - a));
const talk = (t: number, base: Expr, open: Expr, hz = 7) => (Math.floor(t * hz) % 2 ? open : base);
const blinkAt = (t: number, seed: number) => ((t * 0.43 + seed * 0.37) % 2.9) < 0.1;
const MOUTH08 = (MOUTH as { f0: number; v: number[] }[])[7];
const zeMouth = (t: number) => { const f = Math.round(t * FPS) - MOUTH08.f0; return f >= 0 && f < MOUTH08.v.length && t > 27.0 && MOUTH08.v[f] > 0.32; };
const candle = (who: Who, x: number, z: number, expr: Expr, facing: -1 | 0 | 1 = 0, extra: Partial<Actor> = {}): Actor => ({ who, x, z, expr, facing, prop: ["drink", 0, 0, "candle"], candle: true, ...extra });
const ZE_LIE = { feet: [-1.42, 0.66, -1.22] as V3, head: [-2.95, 1.05, -1.22] as V3 };
const praying = (t: number, who: Who, x: number, z: number, f: -1 | 0 | 1 = 0) => candle(who, x, z, talk(t + x, "pained", "nervous", 1.3), f);

// as 12 vizinhas em volta da cama (atrás da cama, nos pés e no canto da parede), sem cobrir o Zé
const VIGIL = (t: number): Actor[] => [
  praying(t, "lurdes", -2.6, -2.12), praying(t, "cida", -2.15, -2.15), praying(t, "nina", -1.7, -2.12), praying(t, "rosa", -1.25, -2.15, -1), praying(t, "dita", -0.8, -2.1, -1),
  praying(t, "zefa", -0.45, -1.55, -1), praying(t, "ana", -0.4, -0.95, -1), praying(t, "bia", -0.05, -1.95, -1), praying(t, "clara", 0.15, -1.25, -1),
  praying(t, "dora", -2.72, -0.3, 1), praying(t, "eva", 0.35, -0.5, -1), praying(t, "fia", 0.55, -2.05, -1),
];

// ---------------- os planos (tempo de início em segundos; cada um vai até o início do próximo)
const SHOTS: Shot[] = [
  { // 01 GANCHO — "Ele bebeu uma jarra inteira de manga com leite…": o Zé vira a jarra, sentado atrás da mesa
    a: 0, set: "room", look: "night", clock: 21.5, noShaft: true,
    cam: [{ pos: [0.62, 1.02, 2.2], look: [1.32, 1.18, -0.6], fov: 44, roll: -0.04 }, { pos: [0.86, 1.08, 1.55], look: [1.38, 1.24, -0.6], fov: 40, roll: -0.02 }], focus: [1.45, 1.15, -0.35], blur: 5,
    actors: ({ t }) => [{ who: "ze", x: 1.45, z: -0.62, expr: t < 0.35 ? "grin" : "smile_closed", sit: SEAT_H, chair: true, prop: ["drink", ramp(t, 0.1, 0.5), 1 - 0.92 * ramp(t, 0.5, 2.45), "jar"] },
      candle("lurdes", 0.62, -3.15, "shock"), candle("bento", 0.98, -3.2, "nervous", -1)],
  },
  { // 02 "…e a vila inteira veio ver ele morrer.": de dentro da varanda, a vila chegando com velas
    a: 2.62, set: "yard", look: "night",
    cam: [{ pos: [0.3, 1.55, -2.35], look: [1.0, 1.15, 3.5], fov: 50 }, { pos: [0.35, 1.5, -1.85], look: [1.0, 1.12, 3.5], fov: 48 }], focus: [1.0, 1.2, 2.2], blur: 4,
    actors: ({ u }) => ([["lurdes", -1.2, 2.2], ["bento", 0.1, 1.7], ["cida", 1.2, 2.4], ["joao", 2.3, 3.0], ["rosa", -0.3, 3.4], ["chico", 1.8, 4.3], ["nina", -1.9, 3.9], ["dita", 3.2, 4.2], ["zefa", 0.8, 5.0]] as [Who, number, number][])
      .map(([w, x, z], i) => candle(w, x, z - 0.55 * u, (["shock", "pained", "nervous"] as Expr[])[i % 3], 0, { walk: u * 1.6 + i * 0.3 })),
  },
  { // 03 "Veja bem: naquela vila, todo mundo jurava…": a vila de cima, à noite
    a: 4.45, set: "yard", look: "night",
    cam: [{ pos: [9.5, 7.5, 13], look: [-3, 0.6, -4], fov: 52 }, { pos: [8.2, 6.4, 10.8], look: [-3, 0.8, -4], fov: 50 }], focus: [0, 1, -3], blur: 0,
    actors: ({ u }) => ([["lurdes", -1.2, 1.0], ["bento", 0.1, 0.6], ["cida", 1.2, 1.2], ["joao", 2.3, 1.6], ["rosa", -0.3, 1.9], ["chico", 1.8, 2.5], ["nina", -1.9, 2.2]] as [Who, number, number][])
      .map(([w, x, z], i) => candle(w, x, z - 0.3 * u, "nervous", 0, { walk: u * 1.4 + i * 0.3 })),
  },
  { // 04 "…que manga com leite matava.": a placa pintada na mangueira
    a: 7.12, set: "yard", look: "night",
    cam: [{ pos: [6.05, 1.5, 3.1], look: [6.42, 1.5, -1.0], fov: 44, roll: 0.03 }, { pos: [6.1, 1.52, 2.35], look: [6.44, 1.52, -1.0], fov: 43, roll: 0.05 }], focus: [6.5, 1.55, -1.0], blur: 7,
    actors: () => [candle("bento", 5.45, -0.55, "nervous", 1)],
  },
  { // 05 "A avó jurava.": a avó no fogão, dedo em riste
    a: 8.47, set: "room", look: "night", clock: 21.8, noShaft: true,
    cam: [{ pos: [0.65, 1.35, 1.25], look: [2.1, 1.3, -1.6], fov: 46, roll: 0.03 }, { pos: [0.82, 1.34, 0.8], look: [2.1, 1.3, -1.6], fov: 44, roll: 0.03 }], focus: [2.0, 1.4, -1.55], blur: 8,
    actors: ({ t }) => [{ who: "lurdes", x: 2.0, z: -1.6, expr: talk(t, "angry", "angry_talk"), facing: -1, wave: Math.sin(t * 16) }],
  },
  { // 06 "O padre jurava.": o padre atrás da cama, debaixo do oratório
    a: 9.82, set: "room", look: "night", clock: 21.8,
    cam: [{ pos: [-0.65, 1.0, 1.1], look: [-1.55, 1.45, -2.2], fov: 46, roll: -0.07 }, { pos: [-0.78, 1.0, 0.65], look: [-1.58, 1.45, -2.2], fov: 44, roll: -0.07 }], focus: [-1.5, 1.6, -2.05], blur: 8,
    actors: ({ t }) => [{ who: "padre", x: -1.5, z: -2.1, expr: talk(t, "stern", "talk"), wave: 0.4 + 0.6 * Math.sin(t * 12) }],
  },
  { // 07 "Até o delegado jurava.": o delegado na porta, câmera baixa e torta
    a: 10.72, set: "room", look: "night", clock: 21.8,
    cam: [{ pos: [-0.2, 0.8, 2.55], look: [-2.6, 1.35, 0.85], fov: 48, roll: 0.12 }, { pos: [-0.45, 0.8, 2.25], look: [-2.6, 1.38, 0.85], fov: 46, roll: 0.13 }], focus: [-2.55, 1.5, 0.9], blur: 7,
    actors: ({ t }) => [{ who: "delegado", x: -2.5, z: 0.95, expr: talk(t, "angry", "angry_talk"), facing: 1, wave: Math.sin(t * 14) }],
  },
  { // 08 "Então o Zé apostou com o vizinho Tonho:": no terreiro, o Tonho segura a vaca pela corda, o Zé aponta
    a: 12.05, set: "yard", look: "night",
    cam: [{ pos: [0.55, 1.3, 6.4], look: [0.75, 0.95, 0.0], fov: 46 }, { pos: [0.58, 1.27, 5.7], look: [0.75, 0.95, 0.0], fov: 45 }], focus: [0.2, 1.1, 1.0], blur: 5,
    actors: ({ t }) => [{ who: "ze", x: -0.1, z: 1.6, expr: talk(t, "grin", "happy_talk", 5), facing: 1, wave: 0.2 }, { who: "tonho", x: 0.45, z: 0.5, expr: "stern", facing: -1, prop: ["drink", 0, 0, "rope"] }],
    cow: { x: 1.9, z: -0.4, mirror: true, rope: () => "tonho" },
  },
  { // 09 "…se amanhecesse vivo, ganhava a vaca dele.": a vaca com a plaquinha APOSTA
    a: 14.25, set: "yard", look: "night",
    cam: [{ pos: [2.4, 1.05, 2.5], look: [1.15, 0.78, -0.4], fov: 42 }, { pos: [2.25, 1.02, 1.95], look: [1.12, 0.78, -0.4], fov: 40 }], focus: [1.05, 0.7, -0.4], blur: 7,
    actors: () => [{ who: "ze", x: -0.1, z: 1.6, expr: "grin", facing: 1 }, { who: "tonho", x: 0.45, z: 0.5, expr: "nervous", facing: 1, prop: ["drink", 0, 0, "rope"] }],
    cow: { x: 1.9, z: -0.4, mirror: true, rope: () => "tonho" },
  },
  { // 10 "O Tonho chegou com uma vela acesa.": na porta do quarto
    a: 16.57, set: "room", look: "night", clock: 21.9,
    cam: [{ pos: [-0.2, 1.35, 2.95], look: [-2.4, 1.2, 0.6], fov: 46 }, { pos: [-0.5, 1.32, 2.5], look: [-2.35, 1.2, 0.6], fov: 44 }], focus: [-2.2, 1.3, 0.9], blur: 6,
    actors: ({ u }) => [candle("tonho", -2.62 + 0.35 * eo(u / 1.2), 0.95, "nervous", 1, { walk: u < 1.2 ? u * 1.8 : undefined })],
  },
  { // 11 "Às dez da noite,": o relógio
    a: 18.47, set: "room", look: "night", clock: 22.0,
    cam: [{ pos: [-0.62, 1.98, -0.95], look: [-0.45, 2.12, -2.48], fov: 42 }, { pos: [-0.58, 2.04, -1.25], look: [-0.45, 2.14, -2.48], fov: 40 }], focus: [-0.45, 2.15, -2.48], blur: 6,
    actors: () => [],
  },
  { // 12 "…doze vizinhas rezavam em volta da cama.": a vigília aberta
    a: 19.2, set: "room", look: "night", clock: 22.05,
    cam: [{ pos: [-0.9, 2.1, 2.5], look: [-1.75, 0.85, -1.2], fov: 54 }, { pos: [-1.0, 1.98, 2.15], look: [-1.8, 0.85, -1.2], fov: 52 }], focus: [-1.6, 1.0, -1.3], blur: 3,
    actors: ({ t }) => [{ who: "zeBed", x: 0, z: 0, expr: "whistle", lie: ZE_LIE }, ...VIGIL(t), candle("tonho", 0.9, 0.35, "pained", -1)],
  },
  { // 13 "À meia-noite,": o relógio gira até a meia-noite
    a: 21.72, set: "room", look: "night", clock: ({ u }) => 22.05 + 1.95 * eo(u / 0.45),
    cam: [{ pos: [-0.66, 1.96, -1.0], look: [-0.45, 2.12, -2.48], fov: 42, roll: 0.05 }, { pos: [-0.6, 2.03, -1.3], look: [-0.45, 2.14, -2.48], fov: 40, roll: 0.06 }], focus: [-0.45, 2.15, -2.48], blur: 6,
    actors: () => [],
  },
  { // 14 "…o coveiro chegou com uma fita métrica, pra medir o caixão.": a trena sai da mão até a cabeceira
    a: 22.5, set: "room", look: "night", clock: 0.05,
    cam: [{ pos: [0.8, 1.35, 1.55], look: [-1.6, 0.85, -1.1], fov: 56, roll: 0.06 }, { pos: [0.6, 1.3, 1.2], look: [-1.65, 0.85, -1.1], fov: 55, roll: 0.07 }], focus: [-1.2, 0.9, -0.8], blur: 4,
    actors: ({ t }) => [{ who: "zeBed", x: 0, z: 0, expr: t < 24.6 ? "neutral" : "shock_shut", lie: ZE_LIE },
      { who: "coveiro", x: -0.75, z: -0.45, expr: t < 23.2 ? "stern" : "neutral", facing: -1, prop: ["drink", 0, 0, "tape"] },
      praying(t, "cida", -1.6, -2.15), praying(t, "lurdes", -2.3, -2.12), praying(t, "nina", -1.1, -2.12)],
    tape: ({ t }) => ({ who: "coveiro", to: [-2.5, 0.95, -0.95], k: ramp(t, 23.6, 24.7) }),
  },
  { // 15 "E o Zé, deitado, só pedia:": a vigília vista do pé da cama
    a: 25.42, set: "room", look: "night", clock: 0.3,
    cam: [{ pos: [-0.25, 1.5, 1.0], look: [-2.3, 0.9, -1.2], fov: 48 }, { pos: [-0.45, 1.45, 0.75], look: [-2.35, 0.9, -1.2], fov: 46 }], focus: [-2.0, 1.0, -1.25], blur: 6,
    actors: ({ t }) => [{ who: "zeBed", x: 0, z: 0, expr: "angry", lie: ZE_LIE }, ...VIGIL(t).slice(0, 6)],
  },
  { // 16 "Dá pra rezar mais baixo? Eu tô tentando dormir.": close do Zé falando, vela do criado-mudo na frente
    a: 27.0, set: "room", look: "night", clock: 0.4,
    cam: [{ pos: [-2.0, 1.25, 1.0], look: [-2.45, 0.95, -1.22], fov: 44, roll: 0.03 }, { pos: [-2.08, 1.22, 0.65], look: [-2.5, 0.96, -1.22], fov: 42, roll: 0.04 }], focus: [-2.7, 1.0, -1.22], blur: 9,
    actors: ({ t }) => [{ who: "zeBed", x: 0, z: 0, expr: zeMouth(t) ? "angry_talk" : "angry", lie: ZE_LIE }, praying(t, "cida", -1.7, -2.15), praying(t, "nina", -1.25, -2.12, -1)],
  },
  { // 17 "Então o galo canta…": madrugada, o galo no mourão
    a: 30.32, set: "yard", look: "dawn",
    cam: [{ pos: [8.7, 1.3, 4.3], look: [10.6, 1.6, 1.6], fov: 40 }, { pos: [9.25, 1.36, 3.45], look: [10.6, 1.62, 1.6], fov: 35 }], focus: [10.6, 1.55, 1.6], blur: 7,
    actors: () => [], crow: ({ t }) => t > 30.72 && t < 31.62,
  },
  { // 18 "…e alguma coisa acontece.": amanhece no quarto; as vizinhas cochilando, o Zé abre os olhos
    a: 31.68, set: "room", look: "morning", clock: 5.5,
    cam: [{ pos: [-1.0, 1.6, 1.7], look: [-2.3, 0.9, -1.2], fov: 44 }, { pos: [-1.3, 1.45, 0.95], look: [-2.4, 0.92, -1.2], fov: 40 }], focus: [-2.5, 1.0, -1.22], blur: 7,
    actors: ({ t }) => [{ who: "zeBed", x: 0, z: 0, expr: t < 32.55 ? "relief" : "shock", lie: ZE_LIE },
      { who: "cida", x: -2.15, z: -2.15, expr: "dazed" }, { who: "nina", x: -1.7, z: -2.12, expr: "relief" }, { who: "rosa", x: -1.25, z: -2.15, expr: "dazed", facing: -1 }],
  },
  { // 19 "O Zé levanta.": sentado na beira da cama, espreguiçando; as vizinhas levam um susto
    a: 33.17, set: "room", look: "morning", clock: 5.6,
    cam: [{ pos: [-0.75, 1.3, 2.45], look: [-1.85, 0.98, -0.7], fov: 48 }, { pos: [-0.85, 1.25, 2.05], look: [-1.9, 0.98, -0.7], fov: 46 }], focus: [-1.9, 1.1, -0.4], blur: 5,
    actors: ({ u }) => [{ who: "zeBed", x: -1.9, z: -0.95, expr: u < 0.25 ? "shock_shut" : "grin", sit: Room.BED.top, wave: Math.sin(u * 5) * 0.5 + 0.5 },
      { who: "cida", x: -2.6, z: -2.12, expr: "shock" }, { who: "nina", x: -1.25, z: -2.12, expr: "shock", facing: -1 }, { who: "rosa", x: -0.45, z: -1.6, expr: "shock_shut", facing: -1 },
      { who: "tonho", x: 0.35, z: -0.6, expr: "shock", facing: -1 }],
  },
  { // 20 "Com fome.": na mesa, comendo manga; o Tonho de boca aberta
    a: 34.37, set: "room", look: "morning", clock: 5.7,
    cam: [{ pos: [1.0, 1.25, 2.3], look: [1.6, 1.1, -0.4], fov: 46 }, { pos: [1.1, 1.22, 1.85], look: [1.6, 1.12, -0.4], fov: 43 }], focus: [1.45, 1.15, -0.35], blur: 5,
    actors: ({ u }) => [{ who: "zeBed", x: 1.45, z: -0.62, expr: "smile_closed", sit: SEAT_H, chair: true, prop: ["drink", ramp(u, 0.05, 0.3), 0, "mango"] },
      { who: "tonho", x: 2.3, z: 0.55, expr: "shock", facing: -1 }],
  },
  { // 21 "Mas espera… se não mata,": a vila de manhã debaixo da mangueira, coçando a cabeça
    a: 35.22, set: "yard", look: "morning",
    cam: [{ pos: [2.9, 0.95, 6.6], look: [5.6, 1.5, -1.0], fov: 48, roll: -0.04 }, { pos: [3.7, 1.0, 5.0], look: [5.8, 1.55, -1.0], fov: 46, roll: -0.03 }], focus: [5.0, 1.3, 1.3], blur: 5,
    actors: ({ t }) => ([["lurdes", 3.6, 1.6, "nervous"], ["bento", 4.6, 0.9, "dazed"], ["cida", 5.5, 1.9, "nervous"], ["joao", 6.6, 1.2, "shock_shut"], ["rosa", 7.5, 2.0, "nervous"], ["chico", 4.3, 2.7, "dazed"], ["padre", 6.2, 2.8, "nervous"], ["delegado", 7.6, 3.1, "dazed"]] as [Who, number, number, Expr][])
      .map(([w, x, z, e], i) => ({ who: w, x, z, expr: e, facing: (i % 2 ? -1 : 1) as -1 | 1, wave: i % 3 === 0 ? 0.8 + 0.2 * Math.sin(t * 6 + i) : undefined })),
  },
  { // 22 "…por que a vila inteira jurava que matava?": a placa de manhã
    a: 37.27, set: "yard", look: "morning",
    cam: [{ pos: [5.95, 1.5, 2.6], look: [6.45, 1.5, -1.05], fov: 44, roll: -0.04 }, { pos: [6.1, 1.52, 1.85], look: [6.48, 1.52, -1.05], fov: 42, roll: -0.06 }], focus: [6.5, 1.55, -1.0], blur: 7,
    actors: () => [{ who: "bento", x: 5.35, z: -0.45, expr: "nervous", facing: 1, wave: 0.9 }, { who: "lurdes", x: 7.6, z: -0.5, expr: "dazed", facing: -1 }],
  },
  { // 23 "Veja bem: manga com leite é só vitamina,": a padaria da vila
    a: 39.3, set: "yard", look: "morning",
    cam: [{ pos: [-14.1, 1.6, 5.3], look: [-16.2, 1.85, -2.0], fov: 52 }, { pos: [-14.6, 1.5, 3.2], look: [-16.1, 1.55, -2.0], fov: 50 }], focus: [-15.4, 1.3, -1.5], blur: 4,
    actors: ({ u }) => [{ who: "balconista", x: -16.95, z: -3.0, expr: "smile", facing: 1 },
      { who: "zeBed", x: -15.35, z: -1.5, expr: "smile_closed", facing: -1, prop: ["drink", ramp(u, 0.2, 0.6), 0.8 - 0.6 * ramp(u, 0.6, 1.5), "glass"] }],
  },
  { // 24 "…igual à da padaria.": a lousa VITAMINA DE MANGA
    a: 40.87, set: "yard", look: "morning",
    cam: [{ pos: [-14.75, 1.12, 1.65], look: [-14.0, 1.0, -0.72], fov: 46 }, { pos: [-14.6, 1.08, 1.15], look: [-14.0, 1.0, -0.72], fov: 46 }], focus: [-14.0, 1.0, -0.72], blur: 8,
    actors: () => [],
  },
  { // 25 "Quem passa mal com a mistura passaria mal com leite puro:": o Tonho bebe leite puro e passa mal
    a: 42.92, set: "yard", look: "morning",
    cam: [{ pos: [-15.6, 1.4, 1.2], look: [-16.1, 1.28, -1.6], fov: 46 }, { pos: [-15.65, 1.38, 0.75], look: [-16.1, 1.28, -1.6], fov: 44 }], focus: [-15.85, 1.35, -1.3], blur: 7,
    actors: ({ t }) => [{ who: "tonho", x: -15.85, z: -1.3, expr: t < 44.3 ? "smile_closed" : talk(t, "pained", "nervous", 3), facing: 0, prop: ["drink", ramp(t, 43.0, 43.35) * (1 - ramp(t, 44.1, 44.4)), 1 - 0.85 * ramp(t, 43.35, 44.1), "milk"] },
      { who: "balconista", x: -16.95, z: -3.0, expr: t < 44.3 ? "smile" : "shock", facing: 1 }],
  },
  { // 26 "…o problema é a lactose, não a manga.": a garrafa com a etiqueta LACTOSE, depois as mangas
    a: 45.3, set: "yard", look: "morning",
    cam: [{ pos: [-16.05, 1.34, -1.1], look: [-16.25, 1.2, -2.1], fov: 40 }, { pos: [-15.75, 1.32, -1.1], look: [-15.6, 1.15, -2.2], fov: 42 }], focus: [-15.95, 1.18, -2.15], blur: 4,
    actors: () => [],
  },
  { // 27 "E a explicação mais contada vem da escravidão:": flashback em sépia, a casa-grande
    a: 47.87, set: "faz", look: "morning", sepia: true,
    cam: [{ pos: [7.5, 2.3, 17], look: [0, 3.0, -4], fov: 50 }, { pos: [6.0, 2.1, 13.5], look: [0, 3.0, -4], fov: 50 }], focus: [0, 2.5, -2], blur: 2,
    actors: () => [{ who: "senhor", x: 2.8, z: 3.0, expr: "stern", facing: -1 }],
  },
  { // 28 "…diziam que a mistura matava,": o senhor aponta para os latões
    a: 50.22, set: "faz", look: "morning", sepia: true,
    cam: [{ pos: [3.3, 1.45, 7.7], look: [2.35, 1.15, 3.0], fov: 46 }, { pos: [3.15, 1.4, 6.9], look: [2.35, 1.15, 3.0], fov: 44 }], focus: [2.6, 1.3, 3.0], blur: 6,
    actors: ({ t }) => [{ who: "senhor", x: 2.8, z: 3.0, expr: talk(t, "angry", "angry_talk"), facing: -1, wave: 0.6 + 0.3 * Math.sin(t * 10) }],
  },
  { // 29 "…pra ninguém beber o leite da casa-grande.": os latões acorrentados com cadeado
    a: 51.47, set: "faz", look: "morning", sepia: true,
    cam: [{ pos: [1.45, 1.25, 7.3], look: [1.22, 0.55, 3.4], fov: 42 }, { pos: [1.4, 1.15, 6.5], look: [1.22, 0.55, 3.4], fov: 40 }], focus: [1.25, 0.5, 3.5], blur: 6,
    actors: () => [],
  },
  { // 30 "O Tonho entregou a vaca.": de manhã, a corda passa da mão do Tonho para a do Zé
    a: 53.8, set: "yard", look: "morning",
    cam: [{ pos: [0.6, 1.3, 6.6], look: [0.8, 0.95, 0.2], fov: 46 }, { pos: [0.62, 1.27, 5.9], look: [0.8, 0.95, 0.2], fov: 45 }], focus: [0.3, 1.1, 1.2], blur: 5,
    actors: ({ t }) => { const given = t >= 54.45; return [
      { who: "zeBed", x: 0.0, z: 1.7, expr: given ? "laugh" : "grin", facing: 1, prop: given ? ["drink", 0, 0, "rope"] : null, wave: given ? undefined : 0 },
      { who: "tonho", x: 0.6, z: 0.9, expr: given ? "pained" : "nervous", facing: -1, prop: given ? null : ["drink", 0, 0, "rope"] }]; },
    cow: { x: 2.05, z: -0.2, mirror: true, rope: ({ t }) => (t >= 54.45 ? "zeBed" : "tonho") },
  },
  { // 31 "E na mesma manhã, a vila inteira correu pro pé de manga…": debaixo da mangueira, a vila vem correndo
    a: 55.6, set: "yard", look: "morning",
    cam: [{ pos: [5.55, 1.45, 0.1], look: [2.6, 1.05, 8.0], fov: 52 }, { pos: [5.45, 1.4, 0.45], look: [2.6, 1.05, 8.0], fov: 50 }], focus: [3.5, 1.2, 5.5], blur: 4,
    actors: ({ u }) => ([["bento", 2.0, 9.6], ["cida", 3.4, 10.4], ["joao", 1.0, 11.2], ["rosa", 4.2, 11.8], ["chico", 2.6, 12.4], ["nina", 0.2, 12.8], ["zefa", 3.6, 13.6], ["dita", 1.6, 14.2], ["padre", 4.6, 14.8], ["delegado", 0.8, 15.4]] as [Who, number, number][])
      .map(([w, x, z], i) => ({ who: w, x: x + 0.25 * u, z: z - 2.0 * u, expr: (["laugh", "grin", "happy_talk"] as Expr[])[i % 3], prop: ["drink", 0, 0, "bucket"] as Prop, walk: u * 2.6 + i * 0.37 })),
  },
  { // 32 "…cada um com um balde de leite.": todo mundo debaixo da mangueira, baldes na mão, mangas lá em cima
    a: 58.52, set: "yard", look: "morning",
    cam: [{ pos: [3.4, 0.75, 5.6], look: [6.0, 2.3, -1.2], fov: 52, roll: 0.03 }, { pos: [3.7, 0.8, 4.9], look: [6.1, 2.4, -1.2], fov: 50, roll: 0.04 }], focus: [5.2, 1.4, 1.2], blur: 4,
    actors: ({ t }) => ([["bento", 4.0, 1.6], ["cida", 5.0, 1.0], ["joao", 6.1, 1.5], ["rosa", 7.2, 1.0], ["chico", 4.6, 2.6], ["nina", 6.8, 2.4], ["zefa", 5.6, 2.9], ["padre", 8.0, 2.1], ["delegado", 3.4, 2.8]] as [Who, number, number][])
      .map(([w, x, z], i): Actor => ({ who: w, x, z, expr: talk(t + i * 0.3, "laugh", "grin", 2), prop: ["drink", 0, 0, "bucket"], facing: i % 2 ? -1 : 1 }))
      .concat([{ who: "zeBed", x: 2.5, z: 2.0, expr: "laugh", facing: 1, prop: ["drink", 0, 0, "rope"] }]),
    cow: { x: 1.2, z: 1.4, mirror: false, rope: () => "zeBed" },
  },
];
const shotIdx = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++; return i; };
const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].a : VIRAL_MANGA3_DUR);
// tremidas de impacto nas palavras fortes
const KICKS = [7.73, 15.79, 22.05, 38.5, 46.49, 54.45];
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
/** a vaca de cartão (desenho de vaca2d/cow.ts) com a plaquinha APOSTA no pescoço e o cabresto */
const drawCowSign = (g: CanvasRenderingContext2D, chew: number, blink: number, mirror: boolean) => {
  drawCow(g, { chew, blink });
  g.lineWidth = 5; g.strokeStyle = "#6a4a2a"; g.beginPath(); g.moveTo(905, 330); g.lineTo(870, 470); g.moveTo(960, 330); g.lineTo(1000, 470); g.stroke();
  g.save(); g.translate(935, 525); g.rotate(-0.06); if (mirror) g.scale(-1, 1); // a vaca espelhada não pode espelhar a palavra
  g.fillStyle = "#f2e2b8"; g.strokeStyle = "#3a2418"; g.lineWidth = 8; g.beginPath(); g.rect(-115, -55, 230, 110); g.fill(); g.stroke();
  g.font = "900 70px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#c0302a"; g.fillText("APOSTA", 0, 4, 210);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = "#8a5a34"; g.beginPath(); g.ellipse(1080, 380, 52, 40, 0.2, 0, Math.PI * 2); g.stroke();
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.85, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), v3 = new THREE.Vector3();
const AMB: Record<string, THREE.Color> = {
  "room:night": new THREE.Color(0.36, 0.38, 0.62), "room:morning": new THREE.Color(1.0, 0.95, 0.9),
  "yard:night": new THREE.Color(0.42, 0.46, 0.78), "yard:dawn": new THREE.Color(1.0, 0.84, 0.78), "yard:morning": new THREE.Color(1.0, 0.97, 0.92), "faz:morning": new THREE.Color(1.0, 0.97, 0.92),
};
const HAND = new Map<string, [number, number]>();

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, si = shotIdx(t), S = SHOTS[si];
  const u = t - S.a, dur = shotEnd(si) - S.a, ctx: Ctx = { t, u };
  const { camera, scene } = useThree();
  const room = useMemo(() => new Room(), []);
  const yard = useMemo(() => { const y = new Yard(); y.root.position.set(...OFF.yard); return y; }, []);
  const faz = useMemo(() => { const f = new Fazenda(); f.root.position.set(...OFF.faz); return f; }, []);
  const actorsG = useMemo(() => new THREE.Group(), []);
  const world = useMemo(() => { const g = new THREE.Group(); g.add(room.root, yard.root, faz.root, actorsG); noInkFallback(g); return g; }, [room, yard, faz, actorsG]);
  const pool = useMemo(() => new Pool(), []);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(actorsG)])) as Record<Who, Card>, [actorsG]);
  const cow = useMemo(() => {
    const mat = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide })), m = new THREE.Mesh(COW_GEO, mat);
    m.layers.set(NOINK); m.renderOrder = 1; m.castShadow = true; actorsG.add(m);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#140f24", transparent: true, opacity: 0.4, depthWrite: false })); sh.layers.set(NOINK); actorsG.add(sh);
    return { m, mat, sh, req: undefined as { tex?: THREE.Texture } | undefined };
  }, [actorsG]);
  const tape = useMemo(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.012), new THREE.MeshLambertMaterial({ color: "#f2c230", emissive: "#6a4a00" })); m.castShadow = true; actorsG.add(m); return m; }, [actorsG]);
  const rope = useMemo(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: "#b38e55" })); m.castShadow = true; actorsG.add(m); return m; }, [actorsG]);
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
  room.root.visible = S.set === "room"; yard.root.visible = S.set === "yard"; faz.root.visible = S.set === "faz";
  const off = new THREE.Vector3(...OFF[S.set]);
  if (S.set === "room") { if (room.look !== S.look) room.setLook(S.look as Look); const c = S.clock; room.setClock(typeof c === "function" ? c(ctx) : c ?? 21.5); }
  if (S.set === "yard" && yard.look !== S.look) yard.setLook(S.look as YLook);

  // ---- câmera: arranque com desaceleração (ease-out) e depois segura quase parada
  const cam = camera as THREE.PerspectiveCamera, [c0, c1] = S.cam, k = c1 ? eo(u / Math.max(0.5, dur * 0.9)) : 0, B = c1 ?? c0;
  const P = new THREE.Vector3(...c0.pos).lerp(new THREE.Vector3(...B.pos), k).add(off), L = new THREE.Vector3(...c0.look).lerp(new THREE.Vector3(...B.look), k).add(off);
  cam.position.copy(P); cam.up.set(0, 1, 0); cam.lookAt(L); cam.rotateZ((c0.roll ?? 0) + ((B.roll ?? 0) - (c0.roll ?? 0)) * k + kickAt(t));
  cam.fov = c0.fov + (B.fov - c0.fov) * k; cam.near = 0.05; cam.far = S.set === "room" ? 60 : 700; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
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
  if (S.set === "yard") yard.update(t, camLocal, S.crow ? S.crow(ctx) : false, [amb.r, amb.g, amb.b]);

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
      base = new THREE.Vector3(A.x, 0, A.z).add(off);
      const toCam = new THREE.Vector3(cam.position.x - base.x, 0, cam.position.z - base.z).normalize();
      if (A.sit !== undefined) base.addScaledVector(toCam, 0.27); // na beira do assento, do lado da câmera
      basis = new THREE.Matrix4().makeRotationY(Math.atan2(cam.position.x - base.x, cam.position.z - base.z));
    }
    const d = cam.position.distanceTo(v3.set(base.x, base.y + 1.0, base.z));
    const [w, h, kk] = d < 2.2 ? [1800, 3000, 3.0] : d < 4.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const mode = A.sit !== undefined ? "sit" : A.walk !== undefined ? "march" : "stand";
    const phase = A.walk !== undefined ? Math.round((A.walk % 1) * 12) / 12 : 0;
    const blink = !A.lie && blinkAt(t, WHO.indexOf(A.who)) && !["smile_closed", "relief", "dazed", "laugh"].includes(A.expr);
    const wave = A.wave !== undefined ? Math.round(A.wave * 8) / 8 : undefined;
    const prop: Prop | null = !A.prop ? null : Array.isArray(A.prop) ? ((A.prop as unknown[]).map((x) => (typeof x === "number" ? Math.round(x * 24) / 24 : x)) as unknown as Prop) : A.prop;
    const rkey = `${A.who}|${A.expr}|${A.facing ?? 0}|${mode}|${phase}|${blink}|${wave}|${JSON.stringify(prop)}|${seatU?.toFixed(0) ?? "-"}`;
    cd.req = pool.req(rkey, w, h, kk, (pen: Pen) => bodyFront(pen, OUT[A.who], { expr: A.expr, mode, phase, lift: 50, facing: A.facing ?? 0, blink, seed: WHO.indexOf(A.who) * 2 + 3,
      look: (A.facing ?? 0) * 0.6, prop, seat: seatU, wave, onHand: (hx, hy) => { HAND.set(rkey, [hx, hy]); } }));
    cd.mesh.position.copy(base); cd.mesh.quaternion.setFromRotationMatrix(basis);
    const breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(A.who));
    cd.mesh.scale.set(sc, sc * breathe, 1); cd.mesh.updateMatrixWorld();
    cd.shadow.visible = !A.lie; cd.shadow.position.set(base.x, base.y + 0.012, base.z); cd.shadow.scale.set((0.3 * sc) / SCALE, 1, 0.16);
    cd.rkey = rkey;
    cd.mat.color.copy(tintAt(v3.set(base.x, base.y + (A.lie ? 0.2 : A.sit !== undefined ? 0.9 : 1.2), base.z)));
  }
  // ---- a vaca
  cow.m.visible = cow.sh.visible = !!S.cow;
  if (S.cow) {
    const chew = Math.round((0.5 + 0.5 * Math.sin(t * 7)) * 4) / 4, bl = blinkAt(t, 40) ? 1 : 0;
    const mir = !!S.cow.mirror; cow.req = pool.req(`cow|${chew}|${bl}|${mir}`, 1800, 1200, 1.5, (pen: Pen) => drawCowSign((pen as unknown as { g: CanvasRenderingContext2D }).g, chew, bl, mir));
    const b = new THREE.Vector3(S.cow.x, 0, S.cow.z).add(off);
    cow.m.position.copy(b); cow.m.rotation.set(0, Math.atan2(cam.position.x - b.x, cam.position.z - b.z), 0); cow.m.scale.set(S.cow.mirror ? -1 : 1, 1, 1); cow.m.updateMatrixWorld();
    cow.mat.color.copy(tintAt(v3.set(b.x, 1.0, b.z)));
    cow.sh.position.set(b.x, 0.012, b.z); cow.sh.scale.set(1.05, 1, 0.35);
  }
  pool.flush();
  if (S.cow && cow.req?.tex && cow.mat.map !== cow.req.tex) { cow.mat.map = cow.req.tex; cow.mat.needsUpdate = true; }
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
  // trena do coveiro: da mão até a cabeceira, esticando
  const tp = S.tape?.(ctx); tape.visible = false;
  if (tp) { const a = handWorld.get(tp.who); if (a && tp.k > 0.01) { const b = a.clone().lerp(new THREE.Vector3(...tp.to).add(off), tp.k); tape.visible = true; tape.position.copy(a).add(b).multiplyScalar(0.5); tape.scale.set(Math.max(0.01, a.distanceTo(b)), 1, 1);
    tape.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), b.clone().sub(a).normalize()); } }
  // corda da vaca: da mão de quem segura até o cabresto, com barriga
  rope.visible = false;
  const holder = S.cow?.rope?.(ctx);
  if (S.cow && holder) { const a = handWorld.get(holder); if (a) {
    const hb = new THREE.Vector3((CW * (HALTER[0] - 600)) / 1200, (CH * (780 - HALTER[1])) / 800, 0.01).applyMatrix4(cow.m.matrixWorld);
    const mid = a.clone().lerp(hb, 0.5); mid.y -= 0.12 + 0.08 * a.distanceTo(hb);
    rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, hb), 24, 0.012, 6, false); rope.visible = true; } }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.05, new THREE.Vector3(...S.focus).add(off).sub(cam.position).dot(fwd));
  fx.lens.cInf = S.blur;
  gradeFor(fx.grade, S.look === "morning" && !S.sepia ? "day" : "golden");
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
/** riscos e poeira de filme antigo por cima do flashback */
const Film: React.FC<{ f: number }> = ({ f }) => {
  const r = (i: number) => { const x = Math.sin((f + i * 7.13) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((i) => r(i) > 0.4 && <line key={i} x1={r(i + 10) * 1080} y1="0" x2={r(i + 10) * 1080 + (r(i + 20) - 0.5) * 30} y2="1920" stroke="#3a2410" strokeOpacity={0.2 + 0.25 * r(i + 30)} strokeWidth={2 + 3 * r(i + 40)} />)}
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={r(i + 50) * 1080} cy={r(i + 70) * 1920} r={1.5 + 5 * r(i + 90)} fill="#2a1808" fillOpacity={0.3 * r(i + 110)} />)}
    </svg>
  );
};

const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
// passagens: escurecida na virada noite -> madrugada; flash branco entrando e saindo do flashback
const DIPS: { t: number; col: string; w: number }[] = [{ t: 30.32, col: "#05040a", w: 0.22 }, { t: 47.87, col: "#fff6e0", w: 0.16 }, { t: 53.8, col: "#fff6e0", w: 0.16 }];
export const ViralManga3: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, S = SHOTS[shotIdx(t)];
  const nocap = (getInputProps() as { nocap?: boolean }).nocap;
  let dip = 0, dipCol = "#000"; for (const d of DIPS) { const o = 1 - Math.abs(t - d.t) / d.w; if (o > dip) { dip = o; dipCol = d.col; } }
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <style>{FONT}</style>
      <AbsoluteFill style={{ filter: S.sepia ? "sepia(0.92) saturate(0.85) contrast(1.08) brightness(1.03)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.05, far: 700 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {S.sepia && <Film f={f} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,${S.sepia ? 0.5 : 0.32}) 100%)` }} />
      {dip > 0 && <AbsoluteFill style={{ background: dipCol, opacity: Math.min(1, dip * 1.3) }} />}
      {!nocap && <Caption t={t} />}
    </AbsoluteFill>
  );
};
