// Os 43 planos: início (s), cenário, câmera (arranque com desaceleração do 1º para o 2º enquadramento), foco e desfoque.
import { SetId, V3 } from "./contrato";
import { DUR } from "./trajetos";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Plano = { id: string; a: number; set: SetId; cam: [Cam, Cam?]; foco: V3; blur: number; crash?: { at: number; k: number }; linear?: boolean };
const c = (pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos, look, fov, roll });
export const PLANOS: Plano[] = [
  { id: "s01", a: 0, set: "terreiro", cam: [c([0.7, 0.45, 5.3], [0, 0.75, 2], 46, 0.03), c([0.6, 0.45, 4.9], [0, 0.8, 2], 45, 0.03)], foco: [0, 0.8, 2], blur: 5 }, // laço apertando o redemoinho
  { id: "s02", a: 1.3, set: "terreiro", cam: [c([0.3, 0.32, 3.7], [0, 0.5, 1.6], 50, -0.04), c([0.25, 0.32, 3.5], [0, 0.42, 1.6], 48, -0.03)], foco: [0, 0.3, 2], blur: 5 }, // o nó se desfaz, a corda cai vazia
  { id: "s03", a: 2.72, set: "bambuzal", cam: [c([0.45, 0.9, 6.6], [0, 1.5, 0], 50), c([0.25, 1.0, 5.2], [0, 1.45, 0], 48)], foco: [0, 1.2, 0], blur: 5 }, // o bambuzal ao luar, um gomo brilhando
  { id: "s04", a: 3.68, set: "bambuzal", cam: [c([0.3, 1.2, 2.0], [0, 1.14, 0], 40, 0.03), c([0.18, 1.16, 1.45], [0, 1.14, 0], 38, 0.02)], foco: [0, 1.13, 0.1], blur: 6 }, // o gomo aceso de perto
  { id: "s05", a: 4.6, set: "bambuzal", cam: [c([0.75, 0.5, 3.4], [0, 1.3, 0], 52, -0.03), c([0.7, 0.55, 3.2], [0, 2.1, 0], 52, -0.02)], foco: [0, 1.6, 0], blur: 4, linear: true }, // sete nós acendendo, um por ano
  { id: "s06", a: 5.9, set: "bambuzal", cam: [c([0.05, 1.16, 1.15], [0, 1.13, 0], 38), c([0.0, 1.14, 0.95], [0, 1.13, 0], 36)], foco: [0, 1.13, 0.05], blur: 5 }, // o gomo por dentro: encolhido, abre os olhos
  { id: "s07", a: 6.95, set: "bambuzal", cam: [c([0.55, 0.95, 2.8], [0, 1.15, 0], 46, 0.02), c([0.5, 0.95, 2.6], [0, 1.2, 0], 46, 0.03)], foco: [0, 1.13, 0.1], blur: 4, crash: { at: 7.32, k: 0.82 } }, // o gomo estala e abre; sai o vento
  { id: "s08", a: 8.05, set: "terreiro", cam: [c([-20, 8.5, 25], [-11, 0, 2], 50), c([-18.5, 8, 23], [-10, 0, 2], 49)], foco: [-12, 0, 8], blur: 0, linear: true }, // do alto: as fazendas, janelas acesas, o vento na estrada
  { id: "s09", a: 9.0, set: "terreiro", cam: [c([-2.5, 1.15, 13.2], [-2.1, 1.5, 8], 50), c([-2.4, 1.15, 12.4], [-2.05, 1.45, 8], 48)], foco: [-2, 1.4, 8], blur: 4 }, // a porteira bate; a tábua FAZENDA DO ZÉ
  { id: "s10", a: 10.15, set: "terreiro", cam: [c([-0.5, 1.2, 1.1], [-0.9, 1.15, -1.8], 42), c([-0.55, 1.2, 0.7], [-0.9, 1.17, -1.8], 41)], foco: [-0.9, 1.3, -1.8], blur: 5 }, // o Zé de lampião, desconfiado
  { id: "s11", a: 10.95, set: "cozinha", cam: [c([0.75, 1.45, 2.5], [-0.98, 0.95, -1.4], 50), c([0.55, 1.4, 2.25], [-1.0, 0.95, -1.4], 49)], foco: [-1.6, 0.8, -1.2], blur: 4 }, // o Zé dorme; um vulto pequeno passa na parede
  { id: "s12", a: 12.85, set: "cozinha", cam: [c([1.2, 1.22, 1.5], [1.15, 0.8, 0.42], 42), c([1.18, 1.16, 1.32], [1.15, 0.8, 0.42], 42)], foco: [1.15, 0.8, 0.44], blur: 6 }, // dedal, tesoura, chave: somem um por um
  { id: "s13", a: 14.38, set: "cozinha", cam: [c([1.0, 1.35, 2.0], [1.15, 1.2, -0.55], 44), c([1.02, 1.33, 1.8], [1.15, 1.22, -0.55], 43)], foco: [1.15, 1.4, -0.55], blur: 4 }, // o Zé e a mesa vazia
  { id: "s14", a: 15.0, set: "cozinha", cam: [c([1.45, 1.3, -1.0], [2.6, 0.98, -2.1], 42, 0.03), c([1.6, 1.27, -1.12], [2.6, 0.98, -2.1], 41, 0.02)], foco: [2.62, 0.95, -2.1], blur: 5 }, // a panela de feijão tremendo sozinha
  { id: "s15", a: 16.1, set: "cozinha", cam: [c([2.0, 1.95, -1.35], [2.62, 0.95, -2.1], 46, -0.04), c([2.1, 1.85, -1.45], [2.62, 0.95, -2.1], 44, -0.05)], foco: [2.62, 0.95, -2.1], blur: 5, crash: { at: 16.17, k: 0.85 } }, // sobe o fumaceiro, o feijão preto
  { id: "s16", a: 16.95, set: "cozinha", cam: [c([1.0, 1.3, 0.6], [1.75, 1.2, -1.35], 42), c([1.05, 1.3, 0.4], [1.75, 1.22, -1.35], 41)], foco: [1.75, 1.4, -1.35], blur: 4 }, // o Zé de cara preta de fuligem, colher na mão
  { id: "s17", a: 17.68, set: "estabulo", cam: [c([0.55, 1.35, 4.6], [-0.05, 1.05, -0.4], 52), c([0.45, 1.3, 4.2], [-0.05, 1.05, -0.4], 51)], foco: [0, 1.2, -0.4], blur: 4 }, // o estábulo no amanhecer, o cavalo de lado
  { id: "s18", a: 19.3, set: "estabulo", cam: [c([-1.15, 1.75, 1.35], [-0.85, 1.62, -0.4], 42, -0.03), c([-0.35, 1.6, 1.25], [-0.42, 1.52, -0.4], 42, -0.02)], foco: [-0.55, 1.6, -0.4], blur: 4, linear: true }, // passeio pela crina trançada
  { id: "s19", a: 20.85, set: "estabulo", cam: [c([-0.55, 1.2, 4.3], [-0.6, 1.0, 0], 50, 0.02), c([-0.55, 1.2, 4.0], [-0.6, 1.0, 0], 49, 0.03)], foco: [-0.8, 1.1, 0.3], blur: 4 }, // o Zé e o Tonho puxando a trança: nada
  { id: "s20", a: 22.25, set: "estabulo", cam: [c([0.85, 1.3, 2.9], [1.35, 1.28, 0.45], 42), c([0.9, 1.3, 2.6], [1.35, 1.3, 0.45], 41)], foco: [1.35, 1.4, 0.45], blur: 5 }, // o Tonho gargalha
  { id: "s21", a: 23.3, set: "estabulo", cam: [c([1.75, 1.15, 2.5], [1.2, 1.35, 0.3], 44, -0.03), c([1.72, 1.15, 2.3], [1.2, 1.36, 0.3], 43, -0.04)], foco: [1.35, 1.4, 0.45], blur: 5 }, // "Isso é rato, compadre!"
  { id: "s22", a: 24.6, set: "estabulo", cam: [c([-1.0, 1.35, 2.7], [-1.45, 1.3, 0.35], 42), c([-1.05, 1.35, 2.45], [-1.45, 1.32, 0.35], 41)], foco: [-1.45, 1.4, 0.35], blur: 5 }, // o Zé, sério
  { id: "s23", a: 25.4, set: "estabulo", cam: [c([-0.7, 1.45, 2.2], [-1.0, 1.4, 0.0], 48, 0.03), c([-0.75, 1.45, 2.0], [-1.0, 1.42, 0.0], 47, 0.02)], foco: [-1.3, 1.4, 0.35], blur: 4 }, // mostra a ponta da trança
  { id: "s24", a: 26.3, set: "estabulo", cam: [c([1.1, 1.35, 2.3], [1.35, 1.22, 0.45], 42), c([1.12, 1.35, 2.15], [1.35, 1.2, 0.45], 42)], foco: [1.35, 1.4, 0.45], blur: 5, crash: { at: 26.5, k: 0.8 } }, // o riso do Tonho morre
  { id: "s25", a: 27.15, set: "terreiro", cam: [c([-0.2, 1.05, 6.4], [0, 1.05, 0], 50), c([-0.15, 1.05, 5.8], [0, 1.05, 0], 49)], foco: [0, 1.1, 0.7], blur: 3 }, // noite: o lampião balança, as folhas andam
  { id: "s26", a: 28.15, set: "terreiro", cam: [c([0.9, 0.35, 3.2], [0, 0.95, -0.9], 54, 0.05), c([0.75, 0.35, 2.9], [0, 1.05, -0.9], 54, 0.07)], foco: [0, 0.9, -0.9], blur: 4 }, // o redemoinho cresce
  { id: "s27", a: 29.2, set: "terreiro", cam: [c([0.1, 1.1, 2.6], [0, 1.15, -0.9], 46), c([0.05, 1.12, 1.4], [0, 1.2, -0.9], 44)], foco: [0, 1.2, -0.9], blur: 5, linear: true }, // entrando nele: dois olhos
  { id: "s28", a: 30.35, set: "terreiro", cam: [c([0.0, 1.15, 1.05], [0, 1.25, -0.9], 42, 0.04), c([0.0, 1.15, 0.85], [0, 1.25, -0.9], 40, 0.06)], foco: [0, 1.25, -0.9], blur: 5 }, // a risada
  { id: "s29", a: 31.05, set: "terreiro", cam: [c([0.0, 1.3, 3.9], [0, 1.25, 0.8], 46), c([0.0, 1.3, 3.6], [0, 1.27, 0.8], 45)], foco: [0, 1.3, 0.8], blur: 4 }, // o susto dos dois
  { id: "s30", a: 31.65, set: "terreiro", cam: [c([0.75, 0.75, 3.1], [1.1, 1.38, 0.7], 46, -0.03), c([0.78, 0.7, 2.95], [1.12, 1.38, 0.7], 56, -0.05)], foco: [1.15, 1.6, 0.7], blur: 4 }, // o boné sobe
  { id: "s31", a: 33.1, set: "terreiro", cam: [c([2.2, 1.2, 5.6], [2.2, 1.15, 0.6], 50), c([4.0, 1.2, 5.4], [4.0, 1.2, 0.4], 50)], foco: [3, 1.2, 0.5], blur: 3, linear: true }, // o Tonho corre atrás
  { id: "s32", a: 34.55, set: "terreiro", cam: [c([-0.7, 1.25, 3.4], [-1.1, 1.3, 0.9], 44), c([-0.75, 1.27, 3.1], [-1.1, 1.32, 0.9], 43)], foco: [-1.25, 1.4, 0.9], blur: 4 }, // o Zé não corre; o Tonho passa ao fundo
  { id: "s33", a: 35.55, set: "terreiro", cam: [c([-0.9, 1.15, 3.35], [-1.44, 1.15, 0.9], 47, 0.02), c([-0.95, 1.15, 3.15], [-1.4, 1.17, 0.9], 46, 0.02)], foco: [-1.5, 1.2, 0.95], blur: 4 }, // pega a peneira do mourão
  { id: "s34", a: 36.45, set: "terreiro", cam: [c([-0.6, 0.55, 2.9], [-1.15, 1.35, 0.9], 48, -0.05), c([-0.65, 0.6, 2.6], [-1.15, 1.38, 0.9], 46, -0.05)], foco: [-1.25, 1.4, 0.9], blur: 5 }, // mira… espera
  { id: "s35", a: 37.3, set: "terreiro", cam: [c([-0.42, 1.0, 5.2], [-0.42, 0.8, 0.9], 54), c([-0.12, 0.95, 4.9], [-0.12, 0.6, 0.9], 51)], foco: [-0.3, 0.8, 0.9], blur: 2 }, // joga; a peneira cai em cima
  { id: "s36", a: 38.2, set: "terreiro", cam: [c([0.35, 0.95, 5.0], [0.3, 0.42, 0.8], 46), c([0.35, 0.85, 3.9], [0.32, 0.4, 0.8], 45)], foco: [0.35, 0.3, 0.9], blur: 3, linear: true }, // silêncio: os dois espiam a peneira
  { id: "s37", a: 39.95, set: "terreiro", cam: [c([-0.2, 0.44, 2.6], [-0.27, 0.08, 0.95], 56), c([-0.02, 0.38, 2.3], [-0.06, 0.07, 0.95], 47)], foco: [0.05, 0.1, 1.0], blur: 5, linear: true }, // a garrafa entra por baixo
  { id: "s38", a: 41.55, set: "terreiro", cam: [c([-0.2, 1.15, 2.9], [-0.5, 0.9, 0.9], 47), c([-0.25, 1.17, 2.6], [-0.48, 0.97, 0.9], 45)], foco: [-0.5, 1.3, 0.9], blur: 5 }, // tampa com a rolha
  { id: "s39", a: 42.95, set: "garrafa", cam: [c([0.25, 0.85, 4.6], [0, 0.75, 0], 40), c([0.1, 0.8, 4.25], [0, 0.73, 0], 40)], foco: [0, 0.7, 0], blur: 5 }, // garrafa escura; acende a brasinha
  { id: "s40", a: 45.55, set: "garrafa", cam: [c([0.15, 0.95, 1.9], [0, 0.78, 0], 36, 0.03), c([0.08, 0.92, 1.65], [0, 0.78, 0], 35, 0.03)], foco: [0, 0.75, 0.05], blur: 4 }, // o gorro vermelho
  { id: "s41", a: 46.75, set: "garrafa", cam: [c([0.1, 0.5, 2.35], [0, 0.31, 0], 36, -0.02), c([0.08, 0.45, 2.5], [0, 0.29, 0], 36, -0.02)], foco: [0, 0.25, 0.05], blur: 4 }, // desce: uma perna só
  { id: "s42", a: 48.05, set: "garrafa", cam: [c([0.0, 0.8, 4.1], [0, 0.47, 0], 40), c([0.0, 0.78, 3.9], [0, 0.45, 0], 39)], foco: [0, 0.7, 0], blur: 4 }, // ele inteiro, o Zé e o Tonho atrás do vidro
  { id: "s43", a: 49.95, set: "garrafa", cam: [c([0.0, 0.78, 3.6], [0, 0.3, 0], 41), c([0.0, 0.78, 3.4], [0, 0.72, 0], 43)], foco: [0, 0.8, 0], blur: 4, crash: { at: 50.05, k: 0.95 }, linear: true }, // a rolha pula
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
