// Caminhos e momentos (direção). Cenário e personagens LEEM daqui; ninguém inventa outro caminho.
import { V3, cl, eo, mix, ramp } from "./contrato";
/** momentos-chave da voz (s) */
export const T = {
  peixe: 0.9, come: 1.31, capim1: 1.58, olha: 2.11, esse: 2.44, aqui: 2.65,
  ze: 3.34, jogou: 3.46, feixe: 3.84, inteiro: 4.09, tanque1: 4.59, tonho1: 5.33, riu: 5.58, vai: 6.01, criar: 6.21, peixe2: 6.42, vaca: 7.0,
  carpaCapim: 8.21, puxando: 8.87, folha1: 9.61, folha2: 10.03, sobrar: 10.98, nada: 11.26,
  digere: 12.16, mal: 12.52, boa: 13.13, sai: 13.58, lado: 14.16, agua: 14.97, verde1: 15.48,
  acabou1: 16.08, tanque2: 16.71, gritou: 17.19, acabou2: 18.42, nada2: 18.85, esse2: 19.54, verde2: 19.81, comida: 20.22,
  prateada: 21.19, coa: 21.91, agua2: 22.19, peneira: 22.98, cabecuda: 23.96, engole: 24.39, bichinhos: 24.83, nadam: 25.28,
  afunda: 26.5, comum: 27.3, revira: 27.78, lama: 28.25, aproveita: 28.59,
  china: 29.83, ditado: 30.69, trata: 31.51, carpa: 32.31, alimenta: 33.05, mais: 33.68, tres: 33.86, peixes: 34.03,
  agora: 35.0, tonho2: 35.62, chama: 36.03, mundo: 36.55, beira: 36.95, cerca: 37.35, fim: 37.733,
};
export const DUR = T.fim;

// ---------------- medidas do TANQUE (corte: a água é cortada de frente em z = 0, feito aquário)
/** superfície y = 0; lama do fundo em y ≈ FUNDO; barranco de trás em z = BEIRA (grama em y = CHAO) */
export const FUNDO = -2.5, BEIRA = -2.2, CHAO = 0.3;
/** cerca de madeira na beira: x de -7 a 1,35, z = CERCA_Z, régua de cima em y = 1,2; quem espia fica em pé atrás dela em z ≈ -3,1 */
export const CERCA_Z = -2.75, REGUA = 1.2;
/** trapiche (deque): x 1,5..3,1, z -2,4..-0,25, tábuas em y = DEQUE */
export const DEQUE = 0.32;

// ---------------- cor da água: 0 = azul limpa, 1 = caldo verde
export const verde = (t: number) => (t < 3.1 ? 0.35 : t < 14.65 ? 0 : t < 15.95 ? ramp(t, 14.75, 15.6) : t < 26.05 ? 1 : t < 29.55 ? 0.85 : t < 34.8 ? 0.55 : 0.35);
/** s12: a mancha verde nasce em COCO e cresce (raio em m) até tomar tudo; fora do s12 vale o verde(t) por igual */
export const COCO: V3 = [-0.45, -1.0, -0.9];
export const mancha = (t: number) => (t < 14.65 || t >= 15.95 ? 99 : 0.35 + 7 * Math.pow(cl((t - 14.7) / 1.0), 1.7));
/** quanto cocô já saiu (s11), 0..1: bolinhas verdes-pardas que saem em COCO, descem devagar e soltam nuvem verde */
export const coco = (t: number) => (t < 13.5 || t > 15.95 ? 0 : cl((t - 13.5) / 0.9));

// ---------------- o feixe de capim NA ÁGUA (3D, do cenário). Na mão e no ar ele é do elenco.
/** onde ele boia nos planos s01, s02, s05–s09, s26 e s28; feixe deitado ao longo de x, 1,1 m de comprimento, folhas penduradas para dentro d'água */
export const BOIA: V3 = [0.35, 0.02, -0.85];
export const BATE = 4.62; // bate na água (respingo grande)
/** puxões da carpa: o feixe treme e afunda um pouco; no segundo seguinte uma folha some */
export const PUXOES = [0.35, 0.95, 1.58, 2.44, 8.87, 9.61, 10.03, 10.32];
export const tranco = (t: number) => { let k = 0; for (const p of PUXOES) if (t >= p && t < p + 0.6) k = Math.max(k, Math.exp(-(t - p) * 7) * Math.cos((t - p) * 22)); return k; };
/** null = não há feixe na água. folhas: 1 = inteiro … 0 = só o barbante boiando */
export const feixe = (t: number): { pos: V3; ang: number; folhas: number } | null => {
  const b = BOIA, s = 0.02 * Math.sin(t * 2.6), y = b[1] + s - 0.05 * tranco(t);
  if (t < 3.1) return { pos: [b[0], y, b[2]], ang: 0.03 * Math.sin(t * 1.9), folhas: 0.8 };
  if (t < 4.45) return null; // na mão do Zé e no ar: elenco
  if (t < BATE) { const k = cl((t - 4.45) / (BATE - 4.45)); return { pos: [mix(0.75, b[0], k), mix(0.95, 0, k * k), b[2]], ang: -0.5 * (1 - k), folhas: 1 }; }
  if (t < 7.65) { const d = t - BATE; return { pos: [b[0], y - 0.22 * Math.exp(-d * 3.5) * Math.cos(d * 9), b[2]], ang: 0.12 * Math.exp(-d * 2.5) * Math.sin(d * 8), folhas: 1 }; }
  if (t < 10.5) return { pos: [b[0], y, b[2]], ang: 0.05 * Math.sin(t * 2) + 0.07 * tranco(t), folhas: 1 - 0.12 * eo((t - 8.87) / 0.3) - 0.26 * eo((t - 9.61) / 0.25) - 0.26 * eo((t - 10.03) / 0.25) - 0.2 * eo((t - 10.32) / 0.18) };
  if (t < 11.8) return { pos: [b[0], y, b[2]], ang: 0.05 * Math.sin(t * 2), folhas: 0 };
  if (t >= 32.95 && t < 34.8) return { pos: [b[0], y, b[2]], ang: 0.04 * Math.sin(t * 2), folhas: 0.6 };
  if (t >= 35.95) return { pos: [b[0], y, b[2]], ang: 0.03 * Math.sin((t - DUR) * 1.9), folhas: 0.8 };
  return null;
};

// ---------------- bocas que puxam a água (o cenário faz as bolinhas verdes correrem para lá e sumirem; atrás do peixe fica um rastro mais limpo)
/** s17: a carpa-prateada vem de frente para a câmera; s18: passa de lado, da esquerda para a direita; ponto = a boca */
export const prateada = (t: number): V3 => (t < 22.65 ? [0.02, mix(-0.95, -0.85, ramp(t, 20.95, 22.65)), mix(-1.9, -0.55, ramp(t, 20.95, 22.65))] : [mix(0.0, 0.6, cl((t - 22.65) / 1.15)), -0.85, -0.7]);
/** s19–s20: a boca da cabeçuda (vem da esquerda, virada para a direita) */
export const cabecuda = (t: number): V3 => (t < 24.65 ? [mix(-0.45, 0.02, eo((t - 23.8) / 0.5)), -1.0, -0.7] : [mix(-0.35, 0.1, ramp(t, 24.65, 25.5)), -1.05, -0.75]);
export const boca = (t: number): { p: V3; raio: number } | null =>
  t >= 21.5 && t < 23.8 ? { p: prateada(t), raio: 0.75 } : t >= 24.95 && t < 25.65 ? { p: cabecuda(t), raio: 0.9 } : null;

/** s22: focinho da carpa-comum enfiado na lama, andando para a direita; a lama levanta em nuvem atrás dele */
export const focinho = (t: number): V3 => [mix(-0.25, 0.45, cl((t - 27.15) / 1.3)), FUNDO + 0.1, -0.75];

/** s15: onde o copo de água verde fica erguido (o elenco desenha; a câmera mergulha nele) */
export const COPO: V3 = [1.62, 1.62, -0.6];
