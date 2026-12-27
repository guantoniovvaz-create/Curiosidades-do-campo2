// Os 48 planos: início (s), cenário, câmera (do 1º para o 2º enquadramento), foco e desfoque.
import { SetId, V3 } from "./contrato";
import { DUR } from "./trajetos";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; foco: V3; blur: number; crash?: { at: number; k: number }; linear?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
/** passeio de lado: a mesma moldura em volta do Tonho nos três "andou" */
const lado = (x0: number, x1: number): [Cam, Cam] => [c([x0 + 0.15, 1.15, 3.6], [x0 + 0.15, 0.95, 0], 46), c([x1 + 0.15, 1.15, 3.6], [x1 + 0.15, 0.95, 0], 46)];
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "trilha", cam: [c([0.5, 0.95, 3.1], [0.15, 0.78, 0.1], 48, 0.03), c([1.45, 0.88, 2.9], [1.15, 0.72, 0.1], 47, 0.02)], foco: [0.4, 0.7, 0.1], blur: 4, linear: true }, // o Tonho de lampião seguindo pegadinhas
  { id: "s02", a: 1.62, set: "trilha", cam: [c([2.0, 0.6, 1.9], [3.1, 0.1, 0.2], 54, -0.03), c([6.3, 0.75, 2.1], [7.5, 0.3, -0.1], 54, 0.02)], foco: [3.2, 0.05, 0.35], blur: 3, linear: true }, // o rastro que não acaba
  { id: "s03", a: 2.78, set: "trilha", cam: [c([-8.25, 1.15, 4.4], [-8.25, 1.05, 0], 50), c([-8.25, 1.12, 4.0], [-8.3, 1.02, 0], 49)], foco: [-8.2, 1.0, 0], blur: 3 }, // ele vai embora para a direita; atrás do tronco, dois olhos
  { id: "s04", a: 3.95, set: "beira", cam: [c([-5.5, 3.0, 12.5], [0.6, 3.1, -3], 50), c([-4.6, 2.7, 11.3], [0.7, 2.9, -3], 49)], foco: [0.6, 2, -1], blur: 2, linear: true }, // a mata enorme na beira da fazenda
  { id: "s05", a: 5.5, set: "beira", cam: [c([-0.5, 1.25, 4.7], [-0.25, 1.05, 0], 50), c([-0.2, 1.2, 4.4], [-0.05, 1.03, 0], 50)], foco: [-0.4, 1.1, 0.2], blur: 3 }, // o Zé com um feixinho; o Tonho com a carroça enorme
  { id: "s06", a: 7.5, set: "beira", cam: [c([1.15, 0.6, 3.1], [1.35, 1.15, 0.1], 48, -0.03), c([1.15, 0.65, 2.7], [1.35, 1.2, 0.1], 46, -0.04)], foco: [1.35, 1.3, 0.1], blur: 4, crash: { at: 8.8, k: 0.86 } }, // o machado no ombro brilha
  { id: "s07", a: 9.36, set: "clareira", cam: [c([-0.4, 0.8, 5.2], [-0.4, 1.0, -2.0], 54), c([-0.3, 0.7, 5.4], [-0.1, 5.6, -2.4], 60)], foco: [0, 2.5, -1.5], blur: 2, linear: true }, // a árvore velha, do pé à copa
  { id: "s08", a: 10.8, set: "clareira", cam: [c([-1.35, 1.25, 3.0], [-1.45, 1.08, -1.3], 47), c([-1.35, 1.22, 2.7], [-1.42, 1.08, -1.3], 46)], foco: [-1.5, 1.1, -1.2], blur: 4, crash: { at: 11.85, k: 0.93 } }, // 1ª machadada
  { id: "s09", a: 12.2, set: "clareira", cam: [c([-1.95, 1.42, 1.25], [-1.95, 1.34, -1.15], 42), c([-1.95, 1.42, 0.95], [-1.95, 1.36, -1.15], 41)], foco: [-1.95, 1.4, -1.15], blur: 5 }, // ele gela
  { id: "s10", a: 13.4, set: "clareira", cam: [c([-2.0, 1.3, 2.3], [-3.0, 1.1, -0.8], 50, 0.03), c([-2.1, 1.3, 2.1], [-3.15, 1.1, -0.8], 50, 0.04)], foco: [-3.0, 1.1, -0.8], blur: 3 }, // da esquerda
  { id: "s11", a: 14.2, set: "clareira", cam: [c([-2.75, 1.35, 2.2], [0.3, 0.95, -0.4], 50, -0.03), c([-2.6, 1.35, 2.1], [0.6, 0.95, -0.4], 50, -0.04)], foco: [-1.6, 1.3, 0.4], blur: 2 }, // da direita
  { id: "s12", a: 14.95, set: "clareira", cam: [c([-1.7, 0.4, 1.2], [-1.8, 2.3, -1.2], 58, 0.03), c([-1.7, 0.35, 1.05], [-1.8, 2.6, -1.3], 58, 0.05)], foco: [-1.9, 1.5, -0.7], blur: 3 }, // de cima
  { id: "s13", a: 15.65, set: "clareira", cam: [c([-1.1, 1.2, 1.1], [-1.15, 1.18, -1.4], 46, -0.03), c([-1.08, 1.2, 0.85], [-1.12, 1.2, -1.4], 45, -0.03)], foco: [-1.0, 1.2, -1.4], blur: 4, crash: { at: 16.2, k: 0.9 } }, // 2ª
  { id: "s14", a: 16.6, set: "clareira", cam: [c([-1.0, 1.35, 2.9], [-3.6, 0.85, 0.0], 52), c([-1.25, 1.3, 2.6], [-3.8, 0.8, 0.1], 51)], foco: [-3.9, 0.7, 0.2], blur: 2 }, // a trilha fecha
  { id: "s15", a: 17.55, set: "clareira", cam: [c([-1.6, 1.0, 3.2], [-1.6, 0.92, -1.1], 47, 0.02), c([-1.65, 0.95, 3.0], [-1.7, 0.82, -1.0], 47, 0.03)], foco: [-1.6, 0.9, -1.0], blur: 3 }, // 3ª: o machado prende, ele cai sentado
  { id: "s16", a: 18.7, set: "trilha", cam: [c([0.35, 1.3, 2.5], [-0.12, 0.08, 0.15], 54), c([0.3, 1.25, 2.1], [-0.06, 0.02, 0.15], 56)], foco: [0, 0.08, 0.33], blur: 3 }, // a pegadinha ao lado da botina
  { id: "s17", a: 20.45, set: "trilha", cam: [c([0.45, 1.15, 3.6], [0.35, 0.95, 0], 47), c([1.75, 1.12, 3.5], [1.7, 0.95, 0], 47)], foco: [0.9, 1.0, 0], blur: 3, linear: true }, // e foi atrás
  { id: "s18", a: 21.6, set: "trilha", cam: lado(-9.9, -9.0), foco: [-9.4, 1.0, 0], blur: 3, linear: true }, // andou (tarde)
  { id: "s19", a: 22.22, set: "trilha", cam: lado(8.6, 9.4), foco: [9.0, 1.0, 0], blur: 3, linear: true }, // andou (lusco-fusco)
  { id: "s20", a: 22.72, set: "trilha", cam: lado(16.0, 16.7), foco: [16.4, 1.0, 0], blur: 3, linear: true }, // andou (noite)
  { id: "s21", a: 23.4, set: "clareira", cam: [c([-2.35, 1.35, 3.3], [-1.6, 1.12, -1.0], 48), c([-2.15, 1.3, 2.7], [-1.45, 1.12, -1.1], 47)], foco: [-1.4, 1.15, -1.0], blur: 3, crash: { at: 24.2, k: 0.8 } }, // a MESMA árvore, com os três cortes
  { id: "s22", a: 25.0, set: "clareira", cam: [c([0.4, 1.5, 7.2], [0, 3.6, -2.4], 58), c([0.3, 1.4, 6.5], [0, 3.1, -2.4], 57)], foco: [0, 2.2, -1.5], blur: 2 }, // escureceu
  { id: "s23", a: 26.1, set: "clareira", cam: [c([-0.45, 1.25, 4.1], [-0.4, 1.05, 0.1], 48), c([-0.5, 1.25, 3.8], [-0.45, 1.05, 0.1], 47)], foco: [-0.5, 1.1, 0.1], blur: 4 }, // o Zé acha o Tonho tonto
  { id: "s24", a: 27.5, set: "clareira", cam: [c([-1.05, 1.38, 2.5], [-1.15, 1.32, 0.15], 42, 0.08), c([-1.1, 1.38, 2.25], [-1.15, 1.33, 0.15], 41, -0.08)], foco: [-1.15, 1.4, 0.15], blur: 5, linear: true }, // "Compadre, essa mata…"
  { id: "s25", a: 28.85, set: "clareira", cam: [c([0.2, 0.9, 1.6], [0.25, 12, 0.9], 72, 0), c([0.2, 0.9, 1.6], [0.25, 12, 0.9], 70, 1.7)], foco: [0.2, 8, 1.2], blur: 1, linear: true }, // "…está rodando!": as copas giram
  { id: "s26", a: 29.95, set: "clareira", cam: [c([0.3, 1.42, 2.5], [0.35, 1.36, 0.1], 42), c([0.3, 1.42, 2.25], [0.35, 1.38, 0.1], 41)], foco: [0.35, 1.4, 0.1], blur: 5 }, // "Quem está rodando é você, Tonho."
  { id: "s27", a: 31.15, set: "clareira", cam: [c([0.9, 3.9, 4.9], [-0.35, 0.3, -0.9], 52), c([0.8, 3.7, 4.6], [-0.35, 0.35, -0.9], 51)], foco: [-0.4, 0.3, -0.3], blur: 1 }, // o anel de botina em volta da árvore
  { id: "s28", a: 32.0, set: "clareira", cam: [c([0.55, 1.2, 4.7], [0.75, 1.0, 0], 50), c([0.65, 1.15, 4.1], [0.85, 0.98, 0], 50)], foco: [0.3, 1.1, 0.1], blur: 3 }, // o assobio perto: a moita treme
  { id: "s29", a: 33.85, set: "clareira", cam: [c([0.1, 1.2, 3.4], [0.15, 1.3, -0.1], 47), c([0.12, 1.22, 3.15], [0.17, 1.28, -0.1], 46)], foco: [0.2, 1.3, -0.1], blur: 4 }, // arranca o cipó
  { id: "s30", a: 34.9, set: "clareira", cam: [c([0.15, 1.12, 1.3], [0.15, 1.02, 0], 42, 0.03), c([0.15, 1.1, 1.15], [0.15, 1.02, 0], 41, 0.01)], foco: [0.15, 1.0, 0.02], blur: 4 }, // as mãos enrolam
  { id: "s31", a: 35.85, set: "clareira", cam: [c([0.18, 1.1, 1.05], [0.15, 1.02, 0], 41, -0.03), c([0.17, 1.08, 0.95], [0.15, 1.02, 0], 40, -0.02)], foco: [0.15, 1.0, 0.02], blur: 4 }, // esconde a ponta
  { id: "s32", a: 37.0, set: "clareira", cam: [c([1.0, 0.7, 2.7], [1.0, 0.38, 0.3], 46), c([1.05, 0.62, 2.4], [1.05, 0.33, 0.3], 45)], foco: [1.1, 0.2, 0.35], blur: 4 }, // deixa no chão, na pinta de lua
  { id: "s33", a: 38.15, set: "clareira", cam: [c([-0.95, 1.28, 2.6], [-1.0, 1.22, 0.1], 44), c([-0.95, 1.28, 2.4], [-1.0, 1.24, 0.1], 43)], foco: [-1.0, 1.3, 0.1], blur: 4 }, // sopra o lampião
  { id: "s34", a: 39.4, set: "clareira", cam: [c([1.45, 0.75, 3.3], [1.55, 0.45, 0.1], 46), c([1.45, 0.65, 2.9], [1.55, 0.4, 0.1], 45)], foco: [1.2, 0.2, 0.35], blur: 3, linear: true }, // silêncio: só o novelo e o escuro; as mãozinhas saem e puxam
  { id: "s35", a: 41.1, set: "clareira", cam: [c([1.55, 0.55, 2.2], [1.42, 0.26, 0.05], 48, 0.02), c([1.82, 0.55, 2.0], [1.76, 0.28, -0.05], 47, 0.03)], foco: [1.7, 0.2, 0.1], blur: 4 }, // arrastado para o escuro
  { id: "s36", a: 42.5, set: "clareira", cam: [c([1.25, 1.35, 0.95], [1.3, 1.25, -1.35], 42, 0.02), c([1.25, 1.35, 0.75], [1.3, 1.25, -1.35], 41, 0.04)], foco: [1.3, 1.25, -1.25], blur: 4 }, // vira daqui
  { id: "s37", a: 43.55, set: "clareira", cam: [c([1.7, 1.55, 0.75], [1.32, 1.25, -1.35], 40, -0.05), c([1.65, 1.5, 0.55], [1.32, 1.25, -1.35], 39, -0.07)], foco: [1.3, 1.25, -1.25], blur: 4 }, // vira dali
  { id: "s38", a: 44.45, set: "clareira", cam: [c([1.2, 1.3, 0.55], [1.38, 1.3, -1.35], 42), c([1.28, 1.32, 0.45], [1.43, 1.32, -1.35], 41)], foco: [1.3, 1.3, -1.25], blur: 4 }, // no ouvido, sacode: nada
  { id: "s39", a: 45.35, set: "clareira", cam: [c([-1.3, 1.1, 3.1], [-1.35, 0.95, 0.1], 45), c([-1.3, 1.1, 2.8], [-1.35, 0.97, 0.1], 44)], foco: [-1.35, 1.0, 0.1], blur: 4 }, // os dois espiando, segurando o riso
  { id: "s40", a: 46.1, set: "clareira", cam: [c([-1.0, 1.35, 2.9], [-3.7, 0.95, 0.0], 52), c([-1.4, 1.3, 2.5], [-3.9, 0.9, 0.1], 51)], foco: [-4.0, 0.7, 0.2], blur: 2 }, // a trilha volta
  { id: "s41", a: 47.4, set: "clareira", cam: [c([-2.2, 1.1, 4.5], [-2.2, 0.98, 0.3], 46), c([-2.95, 1.1, 4.4], [-2.95, 0.98, 0.3], 46)], foco: [-2.5, 1.0, 0.3], blur: 3, linear: true }, // de fininho
  { id: "s42", a: 48.8, set: "clareira", cam: [c([-3.1, 1.42, 2.7], [-3.2, 1.34, 0.3], 43), c([-3.15, 1.42, 2.4], [-3.2, 1.36, 0.3], 42)], foco: [-3.2, 1.4, 0.3], blur: 4, crash: { at: 49.5, k: 0.86 } }, // o Zé olha para trás e vê
  { id: "s43", a: 50.15, set: "clareira", cam: [c([0.35, 1.6, 1.6], [1.3, 1.36, -1.35], 42), c([0.75, 1.62, 0.9], [1.32, 1.38, -1.35], 40)], foco: [1.35, 1.55, -1.3], blur: 4 }, // o cabelo vermelho
  { id: "s44", a: 52.05, set: "clareira", cam: [c([1.05, 1.45, 1.15], [1.35, 1.25, -1.35], 42), c([1.05, 0.72, 0.95], [1.28, 0.55, -1.3], 40)], foco: [1.3, 0.7, -1.3], blur: 3 }, // desce até os pés
  { id: "s45", a: 54.2, set: "trilha", cam: [c([0.04, 0.95, 3.8], [0.04, 0.4, 0], 51), c([0.04, 0.9, 3.65], [0.04, 0.36, 0], 51)], foco: [0, 0.6, 0.3], blur: 2, linear: true }, // ele vai para um lado, o Tonho para o outro
  { id: "s46", a: 55.55, set: "beira", cam: [c([-0.75, 1.32, 3.1], [-0.75, 1.22, 0.1], 45), c([-0.75, 1.32, 2.8], [-0.75, 1.24, 0.1], 44)], foco: [-0.75, 1.3, 0.1], blur: 4 }, // o tapa na testa
  { id: "s47", a: 56.3, set: "clareira", cam: [c([1.2, 1.55, 2.6], [1.35, 1.15, -1.35], 40), c([1.25, 1.5, 2.1], [1.35, 1.17, -1.35], 40)], foco: [1.35, 1.5, -1.3], blur: 3 }, // ele inteiro
  { id: "s48", a: 58.2, set: "clareira", cam: [c([1.35, 1.45, 1.9], [1.35, 1.18, -1.35], 43), c([1.35, 1.4, 2.1], [1.35, 1.2, -1.35], 44)], foco: [1.35, 1.5, -1.3], blur: 3, crash: { at: 58.3, k: 0.94 } }, // acha a ponta, assobia e some
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
