// Caminhos e momentos (direção). Cenário e personagens LEEM daqui; ninguém inventa outro caminho.
import { V3, cl, eo, mix, ramp, ss } from "./contrato";
/** momentos-chave da voz (s) */
export const T = {
  homem: 0.97, convidou: 1.33, boi1: 1.79, burro1: 2.14, natal1: 3.06, oitocentos: 4.65, vila: 5.87, pendurada: 6.09, montanha: 6.67,
  andava: 7.61, pe: 8.11, chao: 8.36, conversava: 9.26, passarinho: 10.16, quinze: 11.13, chamou: 12.23, amigo: 12.64, tres: 13.43, feno: 14.18, boi2: 15.0, burro2: 15.81,
  endoidou: 16.52, cochichou: 17.37, vai: 18.39, festa: 18.68, bicho: 19.24, naoRiu: 20.4, arrumou: 21.0, tudo: 21.47, levou: 22.25, gruta: 23.2,
  natal2: 24.56, povo: 25.21, subiu: 25.48, tocha: 26.28, vela: 26.67, parecia: 27.91, fogo: 28.56, laDentro: 29.57, soBoi: 30.49, soBurro: 31.12, cocho: 31.94, palha: 32.34, sem: 32.88,
  calou: 34.56, falou: 36.06, menino1: 36.53, assim: 37.25, frio: 38.2, meio: 38.85, bichos: 39.21, jurou: 40.56, viu: 40.98, menino2: 41.47, dormindo: 41.83, alegria: 43.07,
  virou: 45.8, barro: 46.48, madeira: 47.14, papel: 47.96, talvez: 48.75, sala: 50.4, eai: 51.53, voce: 52.1, primeiro: 53.23, presepio: 53.57, janela: 54.3, fim: 55.17,
};
export const DUR = T.fim;
/** porta em arco da VILA: 0 fechada … 1 aberta para dentro */
export const porta = (t: number) => (t < 10 ? eo((t - 2.55) / 0.35) : t > 23.7 && t < 25.1 ? 1 : 0);
/** quantos riscos de giz já há na parede (0..15): um por dia que falta para o Natal */
export const riscos = (t: number) => (t < 11.12 ? 0 : Math.min(15, 1 + Math.floor((t - 11.12) / 0.062)));
/** fardo de feno que cai na VILA (s11): altura do chão; null = não há */
export const FARDO: V3 = [0.1, 0, 0.95];
export const fardo = (t: number): { y: number; amassa: number } | null => {
  if (t < 13.95 || t > 16.4) return null;
  const k = cl((t - 13.95) / 0.25), b = t > 14.2 ? 0.1 * Math.abs(Math.sin((t - 14.2) * 14)) * Math.exp(-(t - 14.2) * 9) : 0;
  return { y: 2.8 * (1 - k * k) + b, amassa: t > 14.2 ? 0.18 * Math.exp(-(t - 14.2) * 10) : 0 };
};
/** janelas da VILA (0 fechada … 1 aberta): A = a dos fofoqueiros (térrea), B, C, D = de cima, abrem uma a uma no s15 */
export const janela = (t: number, q: "A" | "B" | "C" | "D") => (t < 16.4 || t > 19.8 ? 0 : q === "A" ? 1 : eo((t - { B: 17.5, C: 17.72, D: 17.94 }[q]) / 0.16));
/** broche da capa do boi fecha e brilha (s18) */
export const BROCHE = 21.5;
/** subida para a gruta (s19): x do amigo; o boi vem 1,9 m atrás e o burro 3,6 m atrás; todos em z = 0 */
export const subida = (t: number) => mix(7.6, 11.4, cl((t - 22.1) / 1.65));
/** a boca da gruta na MONTANHA fica em x = BOCA: quem passa daí some no escuro */
export const BOCA = 10.9;
/** procissão de perto (s21): deslocamento em x somado à posição de cada pessoa; anda para +x */
export const procissao = (t: number) => 1.35 * (t - 25.05);
/** quanto do caminho em zigue-zague da montanha já tem fogo (0 embaixo … 1 na gruta) */
export const rioDeFogo = (t: number) => (t < 25 ? 0 : mix(0.35, 1, ss((t - 27.2) / 1.5)));
/** luz dourada que nasce no cocho (0..1) */
export const brilho = (t: number) => (t < 39.8 ? 0 : t < 42.9 ? ramp(t, 40.3, 41.5) : t < 45.5 ? 0.35 : 0);
/** o menino na palha: opacidade (0..1). Só aparece no s32 */
export const menino = (t: number) => (t < 41.25 || t > 42.9 ? 0 : ramp(t, 41.25, 41.7));
/** rajada de vento frio na gruta (chamas deitam) */
export const rajada = (t: number) => ramp(t, 37.5, 37.9) * (1 - ramp(t, 38.4, 38.8));
/** na SALA: figurinha do boi na mão do Zé até 49.75; depois pousada no presépio */
export const POUSA = 49.75;
/** boi de verdade na janela da SALA: sobe por trás do peitoril (0 = escondido … 1 = à vista) */
export const surge = (t: number) => eo((t - 54.2) / 0.3);
/** onde o boizinho de barro fica no presépio da SALA, VIRADO PARA O COCHO (focinho para a direita, +x) (o cenário desenha a figura aí depois de POUSA; antes, a mão do elenco traz) */
export const BOIZINHO: V3 = [-0.24, 0.8, -1.1];
/** posições fixas na GRUTA */
export const COCHO: V3 = [0, 0, 0];
export const PALHA_Y = 0.64;
