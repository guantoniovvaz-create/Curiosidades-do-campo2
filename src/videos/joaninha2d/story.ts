// "Não mate esse bicho" — linha do tempo (tempos da voz em audio_joaninha/words.json, 36,8 s).
// MOLDE NOVO (05/12/2026): 30–40 s; a 1ª frase é a promessa/ameaça em 2ª pessoa; a ciência entra em plaquinhas
// na tela (TAGS) sem parar a história; dois ciclos problema -> solução (pulgão -> joaninha; formiga -> pulgão);
// o fim emenda no começo (loop): o último plano termina exatamente no enquadramento do primeiro.
import * as THREE from "three";
import CAPS from "./captions.json";
import { MAC, LEAF2, onLeaf, leafY, ZE, GUS, KALE, STEM0, STEM1 } from "./world";

export const FPS = 30, TOTAL_S = 37.2, TOTAL = Math.ceil(TOTAL_S * FPS);
export type Cap = { w: string; s: number; e: number; who: "N" | "Z" | "G"; line: string };
export const CAPTIONS = CAPS as Cap[];
/** palavras-chave que a legenda pinta de amarelo */
export const KEYWORDS = ["bicho", "guerra", "pulgão", "joaninha", "dezenas", "formigas", "melzinho", "guarda-costas", "folha"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lv = (a: number[], b: number[], t: number) => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number; macro?: boolean };
const glide = (u: number, p0: number[], l0: number[], f0: number, p1: number[], l1: number[], f1: number, roll = 0, macro = false): Cam => {
  const k = sm(u) * 0.85 + u * 0.15; return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov: lerp(f0, f1, k), roll, macro };
};
/** ponto na folha principal como array (para glide) */
const L = (x: number, y: number, z: number) => { const p = onLeaf(x, z); return [p.x, p.y + y, p.z]; };

// ---------------- bichos na folha (coordenadas locais da folha principal)
export const LARVA0 = [-0.7, 0.25];
/** pulgões da colônia: [x, z, quando é comido (s) ou Infinity] */
export const APHIDS: [number, number, number][] = (() => {
  const out: [number, number, number][] = [[0.35, 0.3, 15.43], [0.75, 0.15, 15.75], [1.15, 0.35, 16.23], [1.55, 0.2, 16.55], [2.35, -0.35, 18.3], [2.7, -0.6, 18.85]];
  const r = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 34; i++) { const x = 1.9 + r(i) * 2.2, z = -1.4 + r(i + 50) * 2.6; if (Math.abs(x - 2.6) < 0.3 && Math.abs(z - 0.4) < 0.3) continue; out.push([x, z, Infinity]); }
  return out;
})();
/** o pulgão que solta o melzinho (24,3–30 s) */
export const HERO_APHID = [2.6, 0.45];
/** come entre o tempo dado e o "vira a folha" (no loop a folha volta cheia) */
export const eaten = (t: number, te: number) => t >= te && t < 33.9;
/** larva: posição x ao longo da folha e se está mordendo */
export const larvaAt = (t: number) => {
  const x = t < 13.6 ? LARVA0[0] : t < 16.7 ? lerp(LARVA0[0], 1.35, sm((t - 13.6) / 3.1)) : t < 33.9 ? 1.35 : LARVA0[0];
  const bite = APHIDS.slice(0, 4).some(([, , te]) => t > te - 0.12 && t < te + 0.12) || (t < 2.7 && t > 1.9);
  const walking = t > 13.6 && t < 16.7;
  return { pos: onLeaf(x, LARVA0[1]), frame: bite ? 2 : walking ? Math.floor(t * 8) % 2 : 0 };
};
/** joaninha adulta: chega voando (17,0–17,9), come, é expulsa pela formiga (29,0) */
export const ladyAt = (t: number) => {
  const land = onLeaf(2.05, -0.55);
  if (t < 17.0 || t > 33.9) return null;
  if (t < 17.9) { const k = sm((t - 17.0) / 0.9); return { pos: V(lerp(land.x - 3, land.x, k), land.y, lerp(land.z + 1, land.z, k)), lift: (1 - k) * 2.2, frame: 1 + (Math.floor(t * 20) % 2) }; }
  if (t < 28.95) { const bite = [18.3, 18.85].some((te) => Math.abs(t - te) < 0.12); return { pos: land.clone().add(V(bite ? 0.08 : 0, 0, 0)), lift: 0, frame: 0 }; }
  const k = clamp01((t - 28.95) / 1.0); return { pos: V(land.x - k * 2.5, land.y, land.z - k * 1.5), lift: 0.1 + k * k * 3, frame: 1 + (Math.floor(t * 20) % 2) };
};
/** formigas: 5 sobem o caule (21,7–24,3) e chegam à folha; a primeira vai até o pulgão-herói e depois enxota a joaninha */
export const antsAt = (t: number) => {
  const out: { pos: THREE.Vector3; roll: number; frame: number; dir: number }[] = [];
  if (t < 20.6 || t >= 33.9) return out;
  const R = 0.5;
  for (let i = 0; i < 5; i++) {
    const t0 = 20.8 + i * 0.45, k = (t - t0) / 2.6; // 2,6 s para subir o caule
    const frame = Math.floor(t * 9 + i) % 2;
    if (k < 1) { const y = lerp(STEM0.y + 0.6, STEM1.y, clamp01(k)); out.push({ pos: V(STEM0.x, y - 0.3, STEM0.z + R), roll: Math.PI / 2, frame, dir: 1 }); continue; }
    // em cima da folha, andando para os pulgões
    const lead = i === 0, k2 = t - (t0 + 2.6);
    let x = -3.0 + k2 * 1.6, z = 0.9 - k2 * 0.15 + i * 0.12;
    if (lead) { // vai até o pulgão-herói, bebe (26,5–27,2), avança na joaninha (28,0–28,95) e fica de guarda
      const xs = t < 26.4 ? lerp(-3.0, HERO_APHID[0] - 0.55, clamp01(k2 / 2.8)) : t < 27.9 ? HERO_APHID[0] - 0.55 : lerp(HERO_APHID[0] - 0.55, 2.05 + 0.5, sm((t - 27.9) / 1.0));
      const zs = t < 27.9 ? lerp(0.9, HERO_APHID[1], clamp01(k2 / 2.8)) : lerp(HERO_APHID[1], -0.55, sm((t - 27.9) / 1.0));
      x = xs; z = zs;
      out.push({ pos: onLeaf(x, z), roll: 0, frame: t > 26.4 && t < 27.9 ? 0 : frame, dir: t > 27.9 ? -1 : 1 }); continue;
    }
    x = Math.min(x, 1.4 + i * 0.25);
    out.push({ pos: onLeaf(x, z), roll: 0, frame, dir: 1 });
  }
  return out;
};
/** gota de melzinho: aparece atrás do pulgão-herói (25,5), a formiga bebe (26,5–27,2) */
export const dewAt = (t: number) => (t < 25.45 || t > 27.25 ? 0 : t < 25.8 ? sm((t - 25.45) / 0.35) : t < 26.5 ? 1 : 1 - sm((t - 26.5) / 0.7));
/** sombra da mão do Zé chegando em cima da larva (gancho e loop) */
export const handAt = (t: number) => (t < 2.7 ? sm((t - 0.3) / 2.2) : t > 34.0 ? sm((t - 34.0) / 3.2) * 0.999 : 0);

// ---------------- elenco
export type Who = "ze" | "gus";
export type Emote = "sweat" | "steam" | "anger" | "sparkle" | "laugh" | "shock";
export type ActorPose = { who: Who; x: number; z: number; y?: number; facing: -1 | 0 | 1; expr: string; talkExpr?: string; mode?: "stand" | "sit"; scale?: number;
  emote?: Emote; purple?: boolean; wave?: number; headTilt?: number };
const on = (who: Who, x: number, z: number, facing: -1 | 0 | 1, expr: string, more: Partial<ActorPose> = {}): ActorPose => ({ who, x, z, facing, expr, ...more });
const face = (x: number, z: number, y = 1.45) => () => V(x, y, z);
const lookPt = (_t: number, c: Cam) => c.look.clone();

export type Seg = { a: number; b: number; cam: (u: number, t: number) => Cam; actors: (t: number) => ActorPose[]; blur: number; focus: (t: number, cam: Cam) => THREE.Vector3; grade: "day" | "golden" };
const LV = (x: number, z: number) => onLeaf(x, z);
// enquadramento do gancho (é também o último quadro do vídeo, para o loop)
const HOOK0: [number[], number[], number] = [L(LARVA0[0] + 0.45, 0.8, LARVA0[1] + 2.1), L(LARVA0[0] + 0.2, 0.3, LARVA0[1]), 34];
const HOOK1: [number[], number[], number] = [L(LARVA0[0] + 0.38, 0.68, LARVA0[1] + 1.8), L(LARVA0[0] + 0.2, 0.3, LARVA0[1]), 33];

export const SEGS: Seg[] = [
  { a: 0, b: 2.8, blur: 5, grade: "day", focus: () => LV(LARVA0[0] + 0.2, LARVA0[1]), // GANCHO: larva em close, a sombra da mão chegando
    cam: (u) => glide(u, ...HOOK0, ...HOOK1, 0, true), actors: () => [] },
  { a: 2.8, b: 5.0, blur: 4, grade: "day", focus: face(ZE[0], ZE[1]), // a horta de manhã: drone descendo até o Zé no canteiro
    cam: (u) => glide(u, [3.5, 5.5, 7.5], [0, 0.4, -1.5], 46, [ZE[0] + 1.0, 1.6, ZE[1] + 3.0], [ZE[0], 1.0, ZE[1]], 40),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "shock", { emote: "shock" })] },
  { a: 5.0, b: 7.35, blur: 4, grade: "day", focus: (t, c) => c.look.clone(), // macro: varre a colônia de pulgões até a larva
    cam: (u) => glide(u, L(3.4, 0.6, 1.4), L(2.6, 0.15, 0.1), 40, L(LARVA0[0] + 0.45, 0.8, LARVA0[1] + 2.1), L(LARVA0[0] + 0.2, 0.3, LARVA0[1]), 36, 0.03, true), actors: () => [] },
  { a: 7.35, b: 9.05, blur: 9, grade: "day", focus: face(ZE[0], ZE[1]), // "Mais um! Esse eu esmago!"
    cam: (u) => glide(u, [ZE[0] + 0.45, 1.5, ZE[1] + 1.95], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.35, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, 0.03),
    actors: () => [on("ze", ZE[0], ZE[1], 1, "angry", { talkExpr: "angry_talk", emote: "anger" })] },
  { a: 9.05, b: 11.25, blur: 6, grade: "day", focus: face(0.1, 1.0), // o Doutor Gustavo chega e segura o braço do Zé
    cam: (u) => glide(u, [-0.3, 1.3, 4.8], [-0.5, 1.15, 1.0], 40, [-0.45, 1.3, 4.6], [-0.5, 1.15, 1.0], 40),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "shock", { emote: t > 9.9 ? "shock" : undefined }), on("gus", lerp(2.6, -0.1, sm((t - 9.05) / 0.9)), GUS[1], -1, "stern")] },
  { a: 11.25, b: 13.25, blur: 10, grade: "day", focus: face(-0.1, GUS[1]), // "Para! Isso é filhote de joaninha."
    cam: (u) => glide(u, [0.45, 1.5, 3.55], [-0.1, 1.45, GUS[1]], 30, [0.38, 1.5, 3.35], [-0.1, 1.48, GUS[1]], 28, -0.02),
    actors: () => [on("gus", -0.1, GUS[1], -1, "smile", { talkExpr: "smile_talk" }), on("ze", ZE[0], ZE[1], 1, "nervous", { emote: "sweat" })] },
  { a: 13.25, b: 17.0, blur: 4, grade: "day", focus: (t) => larvaAt(t).pos.clone().add(V(0.2, 0.2, 0)), // ciclo 1: a larva come um, outro, mais um
    cam: (u, t) => { const p = larvaAt(t).pos; const k = sm(u); return { pos: V(p.x + 0.6, p.y + 0.6 - k * 0.08, p.z + 1.95 - k * 0.2), look: V(p.x + 0.22, p.y + 0.22, p.z), fov: 36, roll: 0.02, macro: true }; },
    actors: () => [] },
  { a: 17.0, b: 19.45, blur: 4, grade: "day", focus: () => LV(2.05, -0.55).add(V(0, 0.25, 0)), // a joaninha adulta chega voando e come
    cam: (u) => glide(u, L(0.6, 1.0, 1.6), L(1.6, 0.6, -0.4), 40, L(1.5, 0.6, 1.35), L(2.05, 0.25, -0.5), 36, 0, true), actors: () => [] },
  { a: 19.45, b: 20.65, blur: 9, grade: "day", focus: face(ZE[0], ZE[1]), // "Ganhamos, Doutor!"
    cam: (u) => glide(u, [ZE[0] + 0.4, 1.48, ZE[1] + 1.9], [ZE[0], 1.42, ZE[1]], 32, [ZE[0] + 0.32, 1.5, ZE[1] + 1.7], [ZE[0], 1.45, ZE[1]], 30, -0.03),
    actors: (t) => [on("ze", ZE[0], ZE[1], 1, "grin", { talkExpr: "happy_talk", emote: "sparkle", wave: Math.sin(t * 9) })] },
  { a: 20.65, b: 24.3, blur: 5, grade: "golden", focus: (t, c) => c.look.clone(), // "Ainda não": a fila de formigas subindo o caule
    cam: (u) => { // acompanha a fila subindo (altura da 2ª formiga), de frente para o caule
      const t = 20.65 + u * 3.65, ay = lerp(STEM0.y + 0.6, STEM1.y, clamp01((t - 21.0) / 2.6)) - 0.3;
      return { pos: V(STEM0.x + 0.7 - u * 0.3, ay + 0.35, STEM0.z + 2.6), look: V(STEM0.x, ay + 0.1, STEM0.z + 0.4), fov: 40, roll: -0.04, macro: true }; },
    actors: () => [] },
  { a: 24.3, b: 30.1, blur: 4, grade: "day", focus: () => LV(HERO_APHID[0] - 0.2, HERO_APHID[1]).add(V(0, 0.15, 0)), // "Veja só": melzinho, guarda-costas, joaninha expulsa
    cam: (u) => glide(u, L(HERO_APHID[0] - 0.4, 0.35, HERO_APHID[1] + 1.0), L(HERO_APHID[0] - 0.3, 0.15, HERO_APHID[1]), 34, L(1.9, 0.75, 1.5), L(2.1, 0.3, -0.3), 40, 0, true),
    actors: () => [] },
  { a: 30.1, b: 32.85, blur: 6, grade: "day", focus: face(KALE.x - 0.5, 0.5, 0.9), // o Zé agachado na couve, desconfiado
    cam: (u) => glide(u, [0.35, 1.0, 2.65], [KALE.x - 0.5, 0.85, 0.3], 40, [0.05, 1.0, 2.6], [KALE.x - 0.5, 0.85, 0.3], 40),
    actors: () => [on("ze", KALE.x - 0.55, 0.45, 1, "stern", { mode: "sit" })] },
  { a: 32.85, b: 34.0, blur: 4, grade: "day", focus: () => onLeaf(0.6, 0, LEAF2).add(V(0, 0.2, 0)), // "vira a folha": a câmera gira e acha a colônia escondida
    cam: (u) => { const p0 = onLeaf(-0.6, 1.6, LEAF2), l0 = onLeaf(0.6, 0, LEAF2); const k = sm(u); return { pos: V(p0.x + k * 0.4, p0.y + 0.7 - k * 0.2, p0.z), look: V(l0.x, l0.y + 0.15, l0.z), fov: 40 - k * 4, roll: (1 - k) * Math.PI * 0.5, macro: true }; },
    actors: () => [] },
  { a: 34.0, b: TOTAL_S + 0.2, blur: 5, grade: "day", focus: () => LV(LARVA0[0] + 0.2, LARVA0[1]), // LOOP: volta à larva, a mão chegando de novo
    cam: (u) => glide(Math.min(1, u * (TOTAL_S + 0.2 - 34.0) / (TOTAL_S - 34.0)), L(LARVA0[0] + 1.6, 0.9, LARVA0[1] + 1.9), L(LARVA0[0] + 0.4, 0.35, LARVA0[1]), 40, ...HOOK0, 0, true),
    actors: () => [] },
];
export const segAt = (t: number) => SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
/** trocas de lugar (horta <-> folha) com flash branco curto */
export const FLASH_T = [2.8, 5.0, 7.35, 13.25, 19.45, 20.65, 30.1, 32.85, 34.0];
export const isMacro = (t: number) => !!segAt(t).cam(0, t).macro;

// ---------------- plaquinhas da ciência (molde novo): entram com estalo, uma por vez
export type Tag = { a: number; b: number; text: (t: number) => string; color: string };
const eatenCount = (t: number) => APHIDS.filter(([, , te]) => eaten(t, te)).length;
export const TAGS: Tag[] = [
  { a: 11.9, b: 13.25, text: () => "FILHOTE DE JOANINHA", color: "#ffd23a" },
  { a: 15.3, b: 17.0, text: (t) => `PULGÕES COMIDOS: ${eatenCount(t)}`, color: "#ffd23a" },
  { a: 17.3, b: 19.45, text: () => "ADULTA: DEZENAS POR DIA", color: "#ffd23a" },
  { a: 25.6, b: 27.9, text: () => "MELZINHO", color: "#ffd23a" },
  { a: 27.95, b: 30.1, text: () => "FORMIGA = GUARDA-COSTAS", color: "#ff6a4a" },
  { a: 32.75, b: 34.0, text: () => "VIU FORMIGA? VIRE A FOLHA", color: "#ffd23a" },
];
export const tagAt = (t: number) => TAGS.find((g) => t >= g.a && t < g.b);

// ---------------- fala: boca mexe nas palavras do personagem
export const mouthOpen = (who: Who, t: number) => {
  const w = CAPTIONS.find((c) => (who === "ze" ? c.who === "Z" : c.who === "G") && t >= c.s - 0.03 && t < c.e + 0.02);
  return !!w && ((t - w.s) * 8.5) % 1 < 0.55;
};
export { leafY };
