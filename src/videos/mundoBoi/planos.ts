// Os 41 planos: início (s), cenário, câmera (arranque com desaceleração do 1º para o 2º enquadramento), foco e desfoque.
import { SetId, V3 } from "./contrato";
import { DUR } from "./trajetos";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; foco: V3; blur: number; crash?: { at: number; k: number }; linear?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "vila", cam: [c([0.1, 1.3, 3.2], [0.05, 1.12, 0.5], 42, 0.02), c([0.05, 1.32, 2.85], [0.05, 1.15, 0.5], 41, 0.02)], foco: [0.05, 1.3, 0.6], blur: 5 }, // o boi de capa pega o convite com a boca
  { id: "s02", a: 1.3, set: "vila", cam: [c([-0.7, 1.05, 6.2], [-0.85, 0.75, 0.6], 54), c([-0.75, 1.05, 5.8], [-0.85, 0.78, 0.6], 53)], foco: [-0.8, 1, 0.8], blur: 3 }, // boi e burro arrumados, na rua
  { id: "s03", a: 2.45, set: "vila", cam: [c([0.55, 1.25, 4.6], [0.7, 1.0, -0.4], 52, -0.02), c([0.62, 1.27, 4.2], [0.78, 1.05, -0.4], 50, -0.02)], foco: [1.4, 1.3, -0.9], blur: 3 }, // a porta abre: o aldeão de queixo caído (a capa)
  { id: "s04", a: 3.55, set: "montanha", cam: [c([0, 6, 20], [0, 13, -60], 52), c([0, 9, 13], [0, 14, -60], 50)], foco: [0, 16, -58], blur: 0, linear: true }, // a montanha e a vila pendurada, de longe
  { id: "s05", a: 5.6, set: "montanha", cam: [c([-8, 21, -20], [0, 19, -58], 48, 0.03), c([-4, 22, -25], [0, 20, -58], 46, 0.02)], foco: [0, 21, -56], blur: 0, linear: true }, // casas penduradas no paredão, sino
  { id: "s06", a: 7.25, set: "montanha", cam: [c([-0.15, 0.32, 1.85], [-0.15, 0.2, 0], 42, 0.03), c([0.2, 0.32, 1.75], [0.2, 0.2, 0], 42, 0.03)], foco: [0, 0.2, 0], blur: 5, linear: true }, // pés descalços na trilha
  { id: "s07", a: 8.7, set: "montanha", cam: [c([0.5, 1.3, 3.3], [0.15, 1.12, 0], 45), c([0.4, 1.33, 2.9], [0.15, 1.15, 0], 44)], foco: [0.1, 1.4, 0], blur: 4 }, // estende a mão, o passarinho pousa
  { id: "s08", a: 9.9, set: "montanha", cam: [c([0.3, 1.45, 1.9], [0.2, 1.34, 0], 42, -0.02), c([0.27, 1.45, 1.7], [0.2, 1.35, 0], 41, -0.02)], foco: [0.2, 1.45, 0], blur: 5 }, // de olho no olho com o passarinho
  { id: "s09", a: 11.0, set: "vila", cam: [c([-1.15, 1.4, 0.55], [-1.05, 1.28, -1.6], 44, 0.02), c([-0.95, 1.4, 0.4], [-0.95, 1.28, -1.6], 43, 0.01)], foco: [-1, 1.4, -1.58], blur: 4, linear: true }, // 15 riscos de giz na parede
  { id: "s10", a: 12.15, set: "vila", cam: [c([0.25, 1.35, 3.4], [0.08, 1.12, 0.2], 46), c([0.2, 1.35, 3.0], [0.08, 1.15, 0.2], 45)], foco: [0.1, 1.4, 0.25], blur: 4 }, // ele com a mão no ombro do amigo
  { id: "s11", a: 13.75, set: "vila", cam: [c([0.35, 0.8, 4.6], [0.12, 0.72, 0.5], 50, 0.03), c([0.33, 0.8, 4.4], [0.12, 0.72, 0.5], 49, 0.03)], foco: [0.1, 0.5, 0.9], blur: 3 }, // o fardo de feno cai
  { id: "s12", a: 14.8, set: "vila", cam: [c([0.0, 1.2, 3.3], [-0.1, 1.05, 0.5], 46, -0.03), c([0.0, 1.2, 3.15], [-0.1, 1.05, 0.5], 45, -0.03)], foco: [-0.1, 1.2, 0.6], blur: 4 }, // o boi mete a cara no quadro
  { id: "s13", a: 15.5, set: "vila", cam: [c([0.2, 1.1, 3.2], [0.15, 0.98, 0.5], 46, 0.03), c([0.2, 1.1, 3.0], [0.15, 0.98, 0.5], 45, 0.03)], foco: [0.2, 1.1, 0.8], blur: 4 }, // o burro brota por baixo
  { id: "s14", a: 16.4, set: "vila", cam: [c([-2.6, 1.6, 1.7], [-3.15, 1.4, -1.5], 44, 0.02), c([-2.7, 1.6, 1.4], [-3.15, 1.42, -1.5], 43, 0.02)], foco: [-3.15, 1.6, -1.4], blur: 4 }, // "Endoidou!" na janela dos fofoqueiros
  { id: "s15", a: 17.4, set: "vila", cam: [c([-2.7, 1.0, 5.2], [-3.0, 2.1, -1.5], 56), c([-2.7, 1.1, 4.8], [-3.0, 2.2, -1.5], 55)], foco: [-3, 2.4, -1.5], blur: 1 }, // janelas abrindo, cabeça por cabeça
  { id: "s16", a: 18.35, set: "vila", cam: [c([-3.75, 1.5, 1.35], [-3.2, 1.4, -1.5], 43, -0.03), c([-3.7, 1.5, 1.15], [-3.2, 1.42, -1.5], 42, -0.04)], foco: [-3.15, 1.6, -1.4], blur: 4 }, // imitando orelha de burro
  { id: "s17", a: 19.75, set: "vila", cam: [c([0.8, 1.42, 2.7], [0.5, 1.28, 0.25], 41), c([0.72, 1.42, 2.4], [0.5, 1.3, 0.25], 40)], foco: [0.5, 1.5, 0.25], blur: 5 }, // o amigo não ri
  { id: "s18", a: 20.95, set: "vila", cam: [c([0.35, 1.1, 4.9], [0.15, 0.85, 0.3], 50), c([0.33, 1.12, 4.5], [0.15, 0.88, 0.3], 49)], foco: [0.2, 1.1, 0.4], blur: 3 }, // veste a capa no boi
  { id: "s19", a: 22.1, set: "montanha", cam: [c([8.3, 1.2, 6.6], [8.9, 1.05, -0.3], 54), c([8.9, 1.2, 6.0], [9.3, 1.08, -0.3], 53)], foco: [9.2, 1.1, 0], blur: 2, linear: true }, // entrando na gruta
  { id: "s20", a: 23.75, set: "vila", cam: [c([0.3, 1.15, 5.8], [0.35, 1.0, -0.2], 52), c([0.3, 1.15, 5.3], [0.35, 1.03, -0.2], 51)], foco: [0.4, 1.2, 0.2], blur: 3 }, // noite de Natal: o povo sai com fogo na mão
  { id: "s21", a: 25.05, set: "montanha", cam: [c([-2.0, 0.75, 5.0], [-1.5, 1.0, 0], 54, 0.02), c([0.6, 0.8, 4.7], [0.8, 1.02, 0], 53, 0.02)], foco: [0, 1.1, 0], blur: 3, linear: true }, // a procissão de tochas
  { id: "s22", a: 27.2, set: "montanha", cam: [c([0, 9, 16], [0, 12, -60], 50), c([0, 12, 4], [0, 14, -60], 49)], foco: [0, 15, -58], blur: 0, crash: { at: 28.35, k: 0.86 }, linear: true }, // o rio de fogo na montanha
  { id: "s23", a: 29.15, set: "gruta", cam: [c([0.15, 1.2, 0.6], [0, 1.1, 4.8], 52), c([0.1, 1.22, 1.0], [0, 1.12, 4.8], 51)], foco: [0, 1.3, 4.5], blur: 4 }, // o povo espia da boca da gruta
  { id: "s24", a: 30.25, set: "gruta", cam: [c([-0.75, 1.2, 2.4], [-0.9, 1.02, -0.35], 43, 0.02), c([-0.78, 1.22, 2.15], [-0.9, 1.05, -0.35], 42, 0.02)], foco: [-0.8, 1.3, -0.35], blur: 5 }, // só o boi
  { id: "s25", a: 31.05, set: "gruta", cam: [c([0.75, 1.05, 2.3], [0.9, 0.88, -0.35], 43, -0.02), c([0.78, 1.05, 2.1], [0.9, 0.9, -0.35], 42, -0.02)], foco: [0.85, 1.1, -0.35], blur: 5 }, // o burro
  { id: "s26", a: 31.75, set: "gruta", cam: [c([0.4, 1.85, 2.4], [0, 0.45, 0], 45, 0.03), c([0.15, 1.6, 1.6], [0, 0.5, 0], 44, 0)], foco: [0, 0.65, 0.05], blur: 4, crash: { at: 32.9, k: 0.8 } }, // o cocho, só palha
  { id: "s27", a: 33.8, set: "gruta", cam: [c([0.12, 1.27, 0.05], [0, 1.12, 3.0], 52), c([0.06, 1.27, 0.2], [0, 1.15, 3.0], 51)], foco: [0, 1.4, 2.6], blur: 4, linear: true }, // o povo se cala
  { id: "s28", a: 35.35, set: "gruta", cam: [c([0.1, 1.2, 4.8], [0, 0.9, -0.5], 49), c([0.05, 1.22, 4.2], [0, 0.95, -0.5], 48)], foco: [0, 1.3, -0.8], blur: 3 }, // ele abre os braços e conta
  { id: "s29", a: 37.3, set: "gruta", cam: [c([0.4, 1.4, 1.35], [0.03, 1.32, -0.9], 41, -0.02), c([0.36, 1.4, 1.1], [0.03, 1.34, -0.9], 40, -0.02)], foco: [0, 1.5, -0.9], blur: 5 }, // o frio: bafo e chama deitando
  { id: "s30", a: 38.55, set: "gruta", cam: [c([0.0, 0.95, 3.1], [0, 0.66, -0.1], 48), c([0.0, 0.95, 2.75], [0, 0.68, -0.1], 47)], foco: [0, 0.8, -0.2], blur: 4 }, // os bichos aquecem a palha com o bafo
  { id: "s31", a: 39.85, set: "gruta", cam: [c([0.35, 1.3, 0.75], [0.55, 1.28, 2.6], 44, 0.02), c([0.38, 1.32, 0.95], [0.55, 1.3, 2.6], 43, 0.02)], foco: [0.55, 1.5, 2.5], blur: 5 }, // o aldeão esfrega os olhos
  { id: "s32", a: 41.25, set: "gruta", cam: [c([0.2, 1.6, 1.45], [0, 0.58, 0], 43, -0.02), c([0.08, 1.4, 1.1], [0, 0.62, 0], 41, 0)], foco: [0, 0.75, 0], blur: 4 }, // um menino dormindo na palha
  { id: "s33", a: 42.9, set: "gruta", cam: [c([0.0, 1.35, 6.0], [0, 0.72, 0.2], 52), c([0.0, 1.3, 5.3], [0, 0.72, 0.2], 51)], foco: [0, 0.9, 0.3], blur: 1, linear: true }, // a alegria do povo
  { id: "s34", a: 45.55, set: "sala", cam: [c([20, 0.62, 2.6], [20, 0.3, 0], 48), c([20.1, 0.55, 1.95], [20, 0.3, 0], 46)], foco: [20, 0.3, 0.1], blur: 4 }, // a mesma cena, de barro
  { id: "s35", a: 46.98, set: "sala", cam: [c([24.35, 0.5, 1.85], [24, 0.3, 0], 46, 0.03), c([24.15, 0.5, 1.75], [24, 0.3, 0], 46, 0.02)], foco: [24, 0.3, 0.1], blur: 4 }, // de madeira
  { id: "s36", a: 47.78, set: "sala", cam: [c([27.7, 0.5, 1.85], [28, 0.3, 0], 46, -0.03), c([27.88, 0.5, 1.75], [28, 0.3, 0], 46, -0.02)], foco: [28, 0.3, 0.1], blur: 4 }, // de papel
  { id: "s37", a: 48.65, set: "sala", cam: [c([0.2, 1.2, 0.35], [0.02, 0.92, -1.3], 46), c([0.12, 1.25, 0.6], [0.0, 0.95, -1.3], 47)], foco: [0, 0.95, -1.2], blur: 4 }, // a mão do Zé pousa o boizinho no presépio
  { id: "s38", a: 50.1, set: "sala", cam: [c([0, 1.35, 3.4], [0, 1.0, -1.2], 56), c([0, 1.38, 3.9], [0, 1.02, -1.2], 57)], foco: [0, 1.2, -0.8], blur: 1 }, // a sala da roça na noite de Natal
  { id: "s39", a: 51.3, set: "sala", cam: [c([-0.2, 1.4, 2.4], [-0.35, 1.24, -0.6], 47, 0.02), c([-0.22, 1.4, 2.15], [-0.35, 1.26, -0.6], 46, 0.02)], foco: [-0.5, 1.4, -0.6], blur: 4 }, // o Zé pergunta com o olhar para quem assiste
  { id: "s40", a: 52.65, set: "sala", cam: [c([0.08, 1.17, 0.62], [0, 0.93, -1.3], 46), c([0.0, 1.12, 0.3], [0, 0.95, -1.3], 45)], foco: [0, 0.95, -1.2], blur: 4, crash: { at: 53.55, k: 0.95 } }, // o presépio
  { id: "s41", a: 54.12, set: "sala", cam: [c([0.95, 1.45, 1.9], [1.35, 1.25, -1.7], 50, -0.02), c([1.0, 1.45, 1.6], [1.38, 1.28, -1.7], 48, -0.03)], foco: [1.6, 1.4, -1.7], blur: 2, crash: { at: 54.4, k: 0.9 } }, // o boi de capa aparece na janela com o convite
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
