// Os 38 planos: início (s), cenário, câmera (arranque com desaceleração do 1º para o 2º enquadramento), foco e desfoque.
import { SetId, V3 } from "./contrato";
import { DUR } from "./trajetos";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; foco: V3; blur: number; crash?: { at: number; k: number }; linear?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "pomar", cam: [c([0.25, 1.35, 4.2], [0.05, 0.95, -0.2], 50), c([0.2, 1.3, 3.8], [0.05, 0.93, -0.2], 49)], foco: [0, 0.9, 0], blur: 2, linear: true }, // o Zé vira o balde no barril; a água esguicha pela tábua curta; Tonho ri, laranjal amarelo atrás
  { id: "s02", a: 1.5, set: "pomar", cam: [c([-0.35, 1.5, 0.9], [-0.95, 1.35, -1.5], 44, 0.02), c([-0.45, 1.45, 0.55], [-0.95, 1.33, -1.5], 43, 0.01)], foco: [-0.85, 1.4, -1.1], blur: 4 }, // laranjeira murcha, folha amarela, laranjinha miúda
  { id: "s03", a: 2.3, set: "pomar", cam: [c([0.35, 1.5, 1.7], [-0.45, 1.42, -0.9], 42, -0.02), c([0.3, 1.5, 1.45], [-0.45, 1.44, -0.9], 41, -0.02)], foco: [-0.5, 1.5, -0.9], blur: 5 }, // o doutor aponta o barril, sério
  { id: "s04", a: 3.1, set: "pomar", cam: [c([1.35, 0.95, 1.75], [0.12, 0.79, 0.05], 53, 0.03), c([1.3, 0.9, 1.6], [0.16, 0.75, 0.08], 52, 0.03)], foco: [0.3, 0.6, 0.25], blur: 4, crash: { at: 3.6, k: 0.88 } }, // a tábua curta esguichando
  { id: "s05", a: 4.38, set: "pomar", cam: [c([0.4, 1.3, 2.9], [-0.35, 0.85, -1.2], 48), c([0.3, 1.25, 2.6], [-0.4, 0.85, -1.2], 47)], foco: [-0.3, 1.0, -1.0], blur: 3 }, // o Zé joga pá de adubo no pé da laranjeira
  { id: "s06", a: 5.9, set: "pomar", cam: [c([2.6, 3.6, 5.4], [0.1, 0.5, -1.2], 48, -0.02), c([1.8, 3.4, 5.4], [0, 0.5, -1.2], 48, -0.01)], foco: [0, 0.6, -0.8], blur: 1, linear: true }, // três carroças de adubo em fila, vazias
  { id: "s07", a: 7.65, set: "pomar", cam: [c([-0.35, 1.7, 0.15], [-0.62, 1.41, -0.95], 38), c([-0.40, 1.7, 0.02], [-0.62, 1.42, -0.95], 37)], foco: [-0.62, 1.42, -0.95], blur: 4 }, // a folha amarela com a nervura verde
  { id: "s08", a: 9.3, set: "pomar", cam: [c([-0.22, 1.2, 4.15], [-0.42, 0.85, 0], 53, 0.02), c([0.05, 1.2, 3.7], [-0.25, 0.85, 0], 49)], foco: [-0.6, 0.9, 0], blur: 2, linear: true }, // o doutor chega rolando o barril
  { id: "s09", a: 11.05, set: "pomar", cam: [c([1.0, 0.95, 1.65], [0.2, 0.62, 0.1], 44, -0.03), c([0.92, 0.9, 1.4], [0.24, 0.58, 0.14], 43, -0.02)], foco: [0.33, 0.55, 0.27], blur: 5, crash: { at: 11.5, k: 0.8 } }, // a tábua curta, o dedo do doutor bate nela
  { id: "s10", a: 12.5, set: "pomar", cam: [c([0.15, 1.45, 2.5], [-0.3, 1.3, -0.3], 46), c([0.1, 1.45, 2.2], [-0.3, 1.32, -0.3], 45)], foco: [-0.4, 1.4, -0.3], blur: 4 }, // "Enche até a boca": entrega o balde
  { id: "s11", a: 13.62, set: "pomar", cam: [c([0.35, 1.35, 2.1], [0.72, 1.35, -0.3], 45, 0.03), c([0.4, 1.35, 1.85], [0.72, 1.37, -0.3], 44, 0.02)], foco: [0.8, 1.4, -0.3], blur: 4 }, // o Tonho cai na risada
  { id: "s12", a: 14.6, set: "pomar", cam: [c([0.75, 1.4, 2.5], [0.43, 1.12, -0.1], 48, -0.02), c([0.7, 1.4, 2.3], [0.41, 1.12, -0.1], 47, -0.02)], foco: [0.4, 1.2, 0], blur: 3 }, // tira o boné e pendura na tábua alta do barril
  { id: "s13", a: 15.55, set: "pomar", cam: [c([0.45, 1.45, 1.5], [0.7, 1.45, -0.3], 42, 0.02), c([0.48, 1.45, 1.25], [0.7, 1.46, -0.3], 41, 0.03)], foco: [0.75, 1.5, -0.3], blur: 5 }, // "Isso eu encho num minuto!", mostra um dedo
  { id: "s14", a: 17.05, set: "pomar", cam: [c([-0.6, 1.55, 3.1], [0.2, 0.95, -0.1], 47, -0.02), c([-0.5, 1.5, 2.8], [0.2, 0.92, -0.1], 46, -0.01)], foco: [0.2, 1.0, 0], blur: 2 }, // o Tonho vira o 1º balde
  { id: "s15", a: 18.2, set: "pomar", cam: [c([1.45, 0.75, 1.5], [0.3, 0.42, 0.2], 46, 0.03), c([1.35, 0.7, 1.35], [0.32, 0.4, 0.22], 45, 0.03)], foco: [0.38, 0.45, 0.3], blur: 4 }, // a água sobe e escapa pela tábua curta
  { id: "s16", a: 19.95, set: "pomar", cam: [c([0.5, 1.7, 3.9], [0.15, 0.8, -0.3], 50, 0.03), c([0.3, 1.65, 3.6], [0.12, 0.8, -0.3], 50, 0.02)], foco: [0.2, 0.9, 0], blur: 2 }, // balde atrás de balde, dez no chão
  { id: "s17", a: 21.0, set: "pomar", cam: [c([1.2, 0.35, 1.9], [0.45, 0.5, 0.1], 48, -0.04), c([1.15, 0.38, 1.7], [0.48, 0.52, 0.1], 47, -0.03)], foco: [0.45, 0.45, 0.2], blur: 4 }, // vaza mais, na bota do Tonho; ele olha para baixo
  { id: "s18", a: 22.5, set: "pomar", cam: [c([-0.7, 1.3, 4.3], [0.6, 1.25, -2.5], 52, 0.02), c([-0.6, 1.25, 4.0], [0.55, 1.25, -2.5], 51, 0.01)], foco: [0.9, 1.3, -3.6], blur: 1 }, // o caminhão-pipa chega de ré
  { id: "s19", a: 23.8, set: "pomar", cam: [c([-0.55, 1.55, 3.0], [0.2, 1.1, -0.3], 49, -0.03), c([-0.4, 1.5, 2.7], [0.2, 1.08, -0.3], 48, -0.02)], foco: [0.2, 1.1, 0], blur: 2 }, // o jato entra no barril, o Tonho segura a mangueira brava
  { id: "s20", a: 25.05, set: "pomar", cam: [c([1.6, 0.8, 2.4], [0.51, 0.5, 0.1], 50, 0.04), c([1.7, 0.75, 2.2], [0.56, 0.45, 0.15], 49, 0.04)], foco: [0.5, 0.45, 0.3], blur: 2, crash: { at: 25.55, k: 0.82 } }, // cachoeira pela mesma tábua, os baldes vão embora boiando
  { id: "s21", a: 26.45, set: "pomar", cam: [c([0.15, 1.5, 1.7], [-0.47, 1.36, -1.0], 44, 0.02), c([0.05, 1.5, 1.4], [-0.49, 1.38, -1.0], 43, 0.01)], foco: [-0.62, 1.42, -0.95], blur: 4 }, // o doutor arranca a folha amarela
  { id: "s22", a: 28.05, set: "pomar", cam: [c([0.75, 1.3, 2.3], [-0.05, 1.12, -0.1], 45), c([0.7, 1.25, 1.95], [-0.02, 1.1, -0.05], 44)], foco: [0, 1.2, 0.1], blur: 3 }, // mostra a folha para o Zé, em cima da tábua curta
  { id: "s23", a: 30.55, set: "barrilao", cam: [c([0.3, 1.9, 8.6], [0, 2.0, 0], 50), c([0.1, 1.8, 7.6], [0, 1.95, 0], 50)], foco: [0, 1.8, 0.8], blur: 1, linear: true }, // a laranjeira dentro do barril gigante
  { id: "s24", a: 32.95, set: "barrilao", cam: [c([-1.5, 1.5, 5.0], [-0.4, 1.25, 0], 48, -0.03), c([1.1, 1.45, 5.0], [0.3, 1.2, 0], 48, 0.03)], foco: [0, 1.2, 1.2], blur: 1, linear: true }, // cada tábua pula do chão com o símbolo queimado
  { id: "s25", a: 34.6, set: "barrilao", cam: [c([0.5, 1.75, 4.9], [0, 1.08, 0.6], 46, 0.02), c([0.3, 1.5, 4.2], [0, 1.02, 1.0], 45, 0.01)], foco: [0, 0.95, 1.25], blur: 2, crash: { at: 35.7, k: 0.86 } }, // a água sobe e para na tábua do zinco
  { id: "s26", a: 36.4, set: "galpao", cam: [c([0.5, 1.55, 2.6], [0, 1.2, -0.6], 47, 0.02), c([0.35, 1.5, 2.3], [0, 1.2, -0.6], 46, 0.01)], foco: [0, 1.3, -0.5], blur: 3 }, // o doutor abre o resultado da análise para o Zé
  { id: "s27", a: 37.85, set: "galpao", cam: [c([0.05, 1.75, 0.75], [0, 0.93, 0.05], 42, -0.03), c([0.02, 1.68, 0.6], [0, 0.93, 0.05], 40, -0.02)], foco: [0, 0.93, 0.05], blur: 2 }, // o papel na bancada: as barras do zinco e do manganês lá embaixo
  { id: "s28", a: 39.45, set: "galpao", cam: [c([0.5, 1.65, 1.6], [0.05, 1.75, -1.9], 47, 0.01), c([0.35, 1.65, 1.3], [0.05, 1.76, -1.9], 46)], foco: [0, 1.75, -1.9], blur: 2, linear: true }, // dez folhas pregadas no quadro
  { id: "s29", a: 41.55, set: "galpao", cam: [c([-0.1, 1.7, 0.6], [-0.02, 1.76, -1.9], 46), c([-0.05, 1.7, 0.35], [0, 1.76, -1.9], 45)], foco: [0, 1.75, -1.9], blur: 1 }, // quase quatro amarelam
  { id: "s30", a: 43.45, set: "galpao", cam: [c([0.25, 1.5, 2.2], [0, 1.25, -0.5], 46), c([0.15, 1.45, 1.8], [0, 1.24, -0.5], 44)], foco: [0, 1.25, -0.4], blur: 3 }, // o saco do TRINADOR MZ na mão do doutor
  { id: "s31", a: 44.95, set: "pomar", cam: [c([0.75, 1.45, 2.5], [-0.28, 1.22, -1.0], 48, -0.02), c([0.6, 1.45, 2.25], [-0.3, 1.24, -1.0], 47, -0.02)], foco: [-0.45, 1.4, -0.9], blur: 3 }, // o Zé pulveriza a folha da laranjeira
  { id: "s32", a: 47.0, set: "soja", cam: [c([0.5, 1.5, 5.0], [0, 0.95, -2], 50), c([0.3, 1.2, 3.9], [0, 0.85, -2], 49)], foco: [0, 0.8, -0.6], blur: 1, linear: true }, // a lavoura de soja no fim da tarde
  { id: "s33", a: 48.35, set: "soja", cam: [c([0.22, 0.72, 1.15], [0, 0.62, 0], 40, 0.03), c([0.16, 0.7, 0.92], [0, 0.62, 0], 38, 0.02)], foco: [0, 0.62, 0.02], blur: 5 }, // o grão engorda dentro da vagem
  { id: "s34", a: 49.7, set: "soja", cam: [c([-0.35, 1.5, 2.3], [0.05, 1.22, -0.6], 46, -0.02), c([-0.25, 1.45, 1.95], [0.05, 1.22, -0.6], 45, -0.01)], foco: [0, 1.25, -0.6], blur: 3 }, // o saco do K MAX no ombro do doutor, no meio da soja
  { id: "s35", a: 51.25, set: "pomar", cam: [c([0.45, 1.35, 3.0], [-0.11, 0.9, 0], 50, 0.02), c([0.4, 1.3, 2.8], [-0.09, 0.9, 0], 49, 0.02)], foco: [0.2, 0.9, 0.2], blur: 3 }, // o Zé bate a tábua nova no lugar; laranjal verde
  { id: "s36", a: 52.4, set: "pomar", cam: [c([0.55, 2.3, 1.75], [0.03, 1.0, 0], 44, -0.02), c([0.45, 2.05, 1.55], [0.03, 1.02, 0], 43, -0.01)], foco: [0, 1.08, 0.1], blur: 3 }, // a água sobe até a boca, estufa na beirada
  { id: "s37", a: 53.85, set: "pomar", cam: [c([0.35, 1.45, 4.0], [0.4, 1.0, -0.1], 50, 0.01), c([0.45, 1.4, 3.7], [0.5, 0.98, -0.1], 50, 0.02)], foco: [0.5, 1.0, 0], blur: 2 }, // o Tonho estica a mão para pegar o boné… e leva o banho
  { id: "s38", a: 56.05, set: "pomar", cam: [c([0.2, 1.45, 3.6], [0, 1.18, -0.3], 48), c([0.05, 1.42, 3.0], [0, 1.2, -0.3], 47)], foco: [0, 1.3, -0.2], blur: 2, linear: true }, // o doutor com o saco e o rótulo, o Zé ao lado, o Tonho pingando
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
