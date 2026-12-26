// Os 28 planos: início (s), cenário, câmera (arranque com desaceleração do 1º para o 2º enquadramento), foco e desfoque.
import { SetId, V3 } from "./contrato";
import { DUR } from "./trajetos";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; foco: V3; blur: number; crash?: { at: number; k: number }; linear?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "tanque", cam: [c([0.1, 0.2, 4.3], [0.1, -0.06, -1], 50), c([0.14, 0.12, 3.9], [0.14, -0.08, -1], 49)], foco: [0.2, -0.4, -0.85], blur: 1, linear: true }, // corte do tanque: gente na cerca olhando, a carpa puxa o capim
  { id: "s02", a: 1.5, set: "tanque", cam: [c([0.3, -0.42, 1.35], [0.2, -0.36, -0.85], 44, 0.02), c([0.24, -0.4, 1.05], [0.16, -0.36, -0.85], 42, 0.01)], foco: [0.15, -0.36, -0.8], blur: 4, crash: { at: 1.58, k: 0.84 } }, // cara da carpa sugando a folha feito macarrão
  { id: "s03", a: 3.1, set: "tanque", cam: [c([0.55, 1.05, 3.4], [1.55, 1.12, -0.8], 46, 0.02), c([0.4, 1.1, 3.1], [1.4, 1.15, -0.8], 47, 0.01)], foco: [1.9, 1.2, -0.8], blur: 3 }, // o Zé joga o feixe
  { id: "s04", a: 4.45, set: "tanque", cam: [c([0.5, 0.42, 2.1], [0.35, 0.12, -0.9], 50, -0.03), c([0.5, 0.45, 1.9], [0.35, 0.18, -0.9], 50, -0.03)], foco: [0.35, 0.1, -0.85], blur: 2 }, // o feixe bate na água
  { id: "s05", a: 5.05, set: "tanque", cam: [c([-0.3, 1.25, 0.1], [-0.55, 1.18, -3.0], 44), c([-0.35, 1.25, -0.3], [-0.55, 1.2, -3.0], 43)], foco: [-0.55, 1.4, -3.0], blur: 4 }, // o Tonho cai na risada, debruçado na cerca
  { id: "s06", a: 5.95, set: "tanque", cam: [c([-0.1, 1.35, -0.4], [-0.2, 1.24, -3.0], 47, -0.02), c([-0.05, 1.35, -0.75], [-0.15, 1.27, -3.0], 47, -0.02)], foco: [-0.4, 1.4, -3.0], blur: 4 }, // "Vai criar peixe ou vaca?"; a vaca brota do lado
  { id: "s07", a: 7.65, set: "tanque", cam: [c([0.0, -0.1, 3.6], [0.0, -0.32, -1], 50), c([0.06, -0.14, 3.1], [0.06, -0.36, -1], 49)], foco: [0.1, -0.5, -0.85], blur: 1 }, // corte do tanque: a carpa-capim inteira puxa a primeira folha
  { id: "s08", a: 9.5, set: "tanque", cam: [c([0.75, -0.5, 1.1], [0.3, -0.26, -0.85], 45, -0.03), c([0.68, -0.48, 0.95], [0.3, -0.28, -0.85], 45, -0.03)], foco: [0.25, -0.3, -0.85], blur: 4 }, // folha… por folha
  { id: "s09", a: 10.5, set: "tanque", cam: [c([0.55, 1.35, 1.0], [0.35, 0.02, -0.9], 46, 0.03), c([0.5, 1.2, 0.8], [0.35, 0.05, -1.0], 46, 0.02)], foco: [0.35, 0.02, -0.85], blur: 3 }, // de cima: sobrou só o barbante; o Tonho lá atrás com o riso murchando
  { id: "s10", a: 11.8, set: "tanque", cam: [c([0.05, -0.72, 2.0], [0.0, -0.86, -0.9], 46), c([0.0, -0.74, 1.7], [-0.02, -0.88, -0.9], 45)], foco: [0, -0.9, -0.85], blur: 3 }, // a barriga transparente: o capim rolando inteiro lá dentro
  { id: "s11", a: 13.05, set: "tanque", cam: [c([-0.25, -0.85, 1.75], [-0.1, -1.02, -0.9], 46, 0.02), c([-0.4, -0.88, 1.5], [-0.25, -1.06, -0.9], 45, 0.03)], foco: [-0.3, -1.0, -0.85], blur: 3 }, // sai do outro lado; ela olha para trás sem graça
  { id: "s12", a: 14.65, set: "tanque", cam: [c([-0.1, -0.2, 3.9], [-0.1, -0.5, -1], 51), c([-0.05, -0.05, 4.5], [-0.05, -0.35, -1], 52)], foco: [0, -0.6, -0.9], blur: 0 }, // o verde toma o tanque
  { id: "s13", a: 15.95, set: "tanque", cam: [c([-0.35, 0.55, -0.1], [-0.5, 1.08, -2.6], 47, 0.03), c([-0.38, 0.6, -0.45], [-0.5, 1.12, -2.6], 47, 0.04)], foco: [-0.5, 1.4, -2.5], blur: 3 }, // "Acabou com o tanque!", mãos na cabeça
  { id: "s14", a: 17.15, set: "tanque", cam: [c([0.72, 0.85, 2.25], [1.55, 0.27, -0.5], 48), c([0.78, 0.9, 1.95], [1.62, 0.5, -0.5], 47)], foco: [1.9, 0.9, -0.45], blur: 4, linear: true }, // o Zé, tranquilo, enche um copo no tanque
  { id: "s15", a: 18.2, set: "tanque", cam: [c([1.5, 1.32, 1.5], [1.86, 1.5, -0.7], 43, -0.02), c([1.52, 1.38, 1.1], [1.72, 1.56, -0.65], 42, -0.02)], foco: [1.7, 1.6, -0.65], blur: 4, crash: { at: 19.42, k: 0.42 } }, // o copo contra o sol; a câmera mergulha nele
  { id: "s16", a: 19.7, set: "gota", cam: [c([0.0, 0.0, 3.4], [0, 0, 0], 48, 0.03), c([0.15, 0.05, 2.5], [0.05, 0, 0], 46, 0)], foco: [0, 0, 0], blur: 6 }, // dentro do verde: um jardim de bolinhas vivas
  { id: "s17", a: 20.95, set: "tanque", cam: [c([0.05, -0.8, 1.3], [0.02, -0.92, -1.2], 47), c([0.05, -0.8, 1.05], [0.02, -0.88, -1.2], 47)], foco: [0.02, -0.9, -0.9], blur: 3 }, // a carpa-prateada vem de boca aberta
  { id: "s18", a: 22.65, set: "tanque", cam: [c([0.15, -0.72, 1.25], [0.1, -0.84, -0.7], 43, 0.02), c([0.3, -0.74, 1.1], [0.25, -0.84, -0.7], 42, 0.02)], foco: [0.2, -0.85, -0.65], blur: 3, linear: true }, // de lado: a guelra segura o verde feito peneira
  { id: "s19", a: 23.8, set: "tanque", cam: [c([0.3, -0.95, 1.55], [-0.05, -1.02, -0.8], 47, -0.03), c([0.28, -0.95, 1.4], [-0.05, -1.02, -0.8], 46, -0.03)], foco: [-0.1, -1.0, -0.7], blur: 3, crash: { at: 23.96, k: 0.86 } }, // a cabeçuda surge do escuro verde
  { id: "s20", a: 24.65, set: "tanque", cam: [c([0.2, -0.95, 1.6], [0.15, -1.04, -0.8], 47), c([0.2, -0.95, 1.4], [0.15, -1.04, -0.8], 46)], foco: [0.2, -1.0, -0.75], blur: 3 }, // as pulgas-d'água pulando… e a boca engole a nuvem
  { id: "s21", a: 26.05, set: "tanque", cam: [c([0.0, -0.95, 1.7], [0, -1.05, -0.8], 47, -0.02), c([0.05, -1.75, 1.6], [0.05, -1.98, -0.8], 47, 0.01)], foco: [0, -1.7, -0.75], blur: 3 }, // as sobras descem para a lama
  { id: "s22", a: 27.15, set: "tanque", cam: [c([-0.05, -1.76, 1.5], [0.0, -2.25, -0.8], 47, 0.02), c([0.15, -1.79, 1.3], [0.15, -2.27, -0.8], 46, 0.02)], foco: [0.1, -2.1, -0.75], blur: 3, linear: true }, // a carpa-comum fuça a lama
  { id: "s23", a: 28.45, set: "tanque", cam: [c([0.3, -1.85, 1.0], [0.25, -1.98, -0.75], 42, -0.02), c([0.28, -1.86, 0.82], [0.25, -1.98, -0.75], 41, -0.03)], foco: [0.25, -1.95, -0.7], blur: 4 }, // cara feliz, mastigando com lama no bigode
  { id: "s24", a: 29.55, set: "china", cam: [c([0.1, 3.0, 10.2], [-0.5, 0.35, -12], 50), c([0.3, 3.2, 8.2], [-1.3, 0.3, -12], 49)], foco: [0, 1, 0], blur: 0, linear: true }, // tanques e amoreiras entre montanhas de névoa
  { id: "s25", a: 31.3, set: "china", cam: [c([0.35, 0.95, 3.3], [0.05, 0.62, 0], 45, 0.02), c([0.3, 0.9, 2.8], [0.08, 0.62, 0], 44, 0.01)], foco: [0.05, 0.6, 0.05], blur: 3 }, // o criador dá capim na boca da carpa
  { id: "s26", a: 32.95, set: "tanque", cam: [c([0.05, -0.62, 3.3], [0.05, -0.74, -1], 50), c([0.05, -0.64, 2.95], [0.05, -0.76, -1], 49)], foco: [0.05, -0.9, -0.85], blur: 0 }, // os quatro andares do tanque: um, dois, três!
  { id: "s27", a: 34.8, set: "tanque", cam: [c([0.7, 1.05, 2.9], [1.9, 1.08, -0.8], 45, 0.02), c([0.65, 1.08, 2.6], [1.85, 1.12, -0.8], 45, 0.02)], foco: [1.95, 1.3, -0.8], blur: 3 }, // o Tonho, todo orgulhoso, com o feixe no ombro
  { id: "s28", a: 35.95, set: "tanque", cam: [c([0.06, 0.34, 4.9], [0.06, -0.02, -1], 51), c([0.1, 0.2, 4.3], [0.1, -0.06, -1], 50)], foco: [0.1, -0.1, -1.2], blur: 1, linear: true }, // chama todo mundo; termina no enquadramento exato do s01
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
