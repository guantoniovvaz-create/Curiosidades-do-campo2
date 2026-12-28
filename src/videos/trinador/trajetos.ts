// Caminhos e momentos (direção). Cenário e personagens LEEM daqui; ninguém inventa outro caminho.
import { V3, cl, mix, ramp, ss } from "./contrato";
/** momentos-chave da voz (s) */
export const T = {
  laranjal: 0.27, fome: 1.6, doutor1: 2.46, mandou: 2.7, encher: 3.15, barril1: 3.5, quebrado: 3.73,
  ze: 5.44, jogado: 5.96, tres: 6.35, carrocas: 6.49, adubo: 7.02, folha1: 7.98, amarela1: 8.67,
  gustavo: 9.95, trouxe1: 10.38, barril2: 10.82, tabua1: 11.53, curta1: 11.82, enche: 12.57, boca1: 13.16,
  tonho: 13.86, riu: 14.18, apostou: 14.64, bone: 15.11, isso: 15.63, minuto: 16.41,
  jogou1: 17.15, balde: 17.58, agua: 18.32, vazou1: 18.6, curta2: 19.44, jogou2: 20.03, dez: 20.51, vazou2: 21.04, curta3: 21.95,
  trouxe2: 22.58, pipa: 22.95, vazou3: 24.02, tudo: 24.35, mesma: 24.99, tabua4: 25.32, curta4: 25.64,
  entao: 26.51, pegou: 27.03, folha2: 27.44, falou: 28.14, aqui: 28.96, tabua5: 29.54, zeFim: 30.13,
  veja2: 30.62, planta: 31.69, barril3: 32.44, nutriente: 33.4, tabua6: 34.15, enche2: 35.14, baixa: 35.92,
  analise: 36.57, folha3: 37.14, mostrou: 37.37, faltava: 37.93, zinco1: 38.38, manganes1: 38.82,
  comum: 39.73, dezA: 40.79, amostras: 40.95, quatro: 41.92, zinco2: 42.51, menos: 42.94,
  mz: 44.1, leva: 44.7, zinco3: 44.99, manganes2: 45.43, direto: 45.88, folha4: 46.47,
  soja: 47.33, potassio: 48.2, encherG: 49.05, grao: 49.41, kmax: 50.11,
  tabua7: 51.56, lugar: 51.97, encheu: 52.89, boca2: 53.5, tonho2: 54.16, pagou: 54.4, banho: 55.37,
  consulte: 56.13, rotulo: 56.87, bula: 57.61, engenheiro: 58.09, agronomo: 58.59, logo: 59.2, fim: 60.933,
};
export const DUR = T.fim;

// ---------------- o BARRIL do pomar (3D, do cenário): 11 tábuas, uma curta
/** centro da base no chão */
export const BARRIL: V3 = [0, 0, 0];
/** altura das tábuas inteiras, altura da tábua curta, raio da boca e raio da barriga (m) */
export const ALTO = 1.1, CURTA = 0.48, R_BOCA = 0.36, R_BARRIGA = 0.44;
/** ângulo da tábua curta: 0 = +z (de frente para a câmera), +90° = +x (direita). Ela fica à direita e um pouco para a frente */
export const ANG = (52 * Math.PI) / 180;
/** ponto do topo da tábua curta (de onde a água vaza) */
export const VAZA: V3 = [Math.sin(ANG) * 0.43, CURTA, Math.cos(ANG) * 0.43];
/** antes de 10,2 s (menos no gancho) o barril ainda não chegou; no s08 ele vem rolando na mão do Doutor Gustavo: x do centro, giro em rad */
/** s31 (44,95–47): o Zé pulveriza em outro canto do pomar, sem barril, poça nem boné na frente dele */
export const semBarril31 = (t: number) => t >= 44.95 && t < 47;
export const temBarril = (t: number) => t < 4.38 || (t >= 9.3 && !semBarril31(t));
export const rola = (t: number) => { const k = ss(cl((t - 9.3) / 1.5)); return { x: mix(-1.7, 0, k), giro: (mix(1.7, 0, k)) / R_BARRIGA, deitado: t < 10.8 }; };
/** tábua nova: 0 = curta, 1 = inteira no lugar (batida de martelo em 51,56 e 51,97) */
export const conserto = (t: number) => (t < 51.25 ? 0 : t < 51.56 ? 0.72 : t < 51.97 ? 0.88 : 1);
/** altura da água dentro do barril (m, a partir do chão): nunca passa da tábua curta antes do conserto */
export const nivel = (t: number) => {
  if (t < 4.38) return t < 0.35 ? 0.4 : CURTA + 0.02;
  if (t < 17.3) return 0.05;
  if (t < 19.95) return mix(0.05, CURTA + 0.02, ramp(t, 17.4, 18.5));
  if (t < 22.5) return CURTA + 0.03;
  if (t < 26.45) return CURTA + 0.06 * ramp(t, 23.9, 24.6) + 0.01 * Math.sin(t * 23) * ramp(t, 23.9, 24.4);
  if (t < 51.97) return CURTA - 0.02;
  return mix(CURTA, ALTO + 0.015, ss(cl((t - 52.1) / 1.35)));
};
/** força da água que vaza pela tábua curta, 0..1 (1 = cachoeira do caminhão-pipa) */
export const vaza = (t: number) => (t < 0.3 ? 0.35 : t < 4.38 ? 0.4 + 0.25 * ramp(t, 3.5, 3.75) : t < 18.45 ? 0 : t < 19.95 ? 0.35 : t < 22.5 ? 0.55 : t < 26.45 ? mix(0.3, 1, ramp(t, 23.95, 24.5)) : t < 30.6 ? 0.12 * (1 - ramp(t, 28.5, 30.4)) : 0);
/** poça de lama no chão, raio em m */
export const poca = (t: number) => (semBarril31(t) ? 0 : t < 4.38 ? 0.9 : t < 18.5 ? 0 : t < 51.2 ? mix(0.35, 2.3, ramp(t, 18.6, 26)) : 0.9);
/** jato da mangueira do caminhão-pipa: sai de BICO e cai na boca do barril; 0 = fechado */
export const BICO: V3 = [0.62, 1.62, -0.95];
export const jato = (t: number) => (t < 23.85 || t >= 25.03 ? 0 : ramp(t, 23.9, 24.2)); // no s20 a mangueira já caiu da mão: fica só a cachoeira pela tábua curta
/** o caminhão-pipa entra pela direita, atrás do barril, de ré: x do centro do tanque (z = -4,2) */
export const pipaX = (t: number) => (t < 22.5 ? 14 : mix(6.5, 1.7, ss(cl((t - 22.5) / 1.1))));
/** transbordo final: a água passa da borda (53,6) e o barril tomba para a DIREITA em cima do Tonho (54,9 a 55,37); ângulo em rad */
export const tomba = (t: number) => (t < 54.75 || t >= 56.05 ? 0 : 1.5 * Math.pow(cl((t - 54.75) / 0.6), 2));
/** a onda que cobre o Tonho, 0..1 (o pico é a palavra "banho", 55,37) */
export const onda = (t: number) => (t < 55.05 || t >= 56.05 ? 0 : ramp(t, 55.05, 55.4) * (1 - 0.6 * ramp(t, 55.7, 56.05)));

/** saúde do laranjal: 0 = folha amarela com a nervura verde, laranja miúda; 1 = verde, carregado */
export const saude = (t: number) => (t < 51 ? 0 : 1);
/** a laranjeira herói, de onde o doutor tira a folha: tronco em */
export const PE: V3 = [-1.15, 0, -1.5];
/** a folha amarela que ele arranca (ponto no galho) */
export const FOLHA: V3 = [-0.62, 1.42, -0.95];

// ---------------- BARRILÃO (fala 09): laranjeira nascendo de dentro de um barril gigante, tábuas com o símbolo queimado na madeira
/** ordem das tábuas da esquerda para a direita, na metade da frente, e altura de cada uma (m). A menor é a do zinco */
export const TABUAS: [string, number][] = [["N", 2.3], ["P", 1.95], ["K", 2.15], ["Zn", 0.95], ["Ca", 1.8], ["Mg", 2.05], ["Mn", 1.3]];
/** cada tábua sobe do chão num pulo, uma por vez, de 33,15 a 34,5 */
export const sobeTabua = (i: number, t: number) => ss(cl((t - (32.95 + i * 0.2)) / 0.22));
/** água dentro do barrilão: sobe em 34,64 e para na tábua do zinco (35,65), por onde escorre */
export const nivel9 = (t: number) => mix(0.1, 0.97, ss(cl((t - 34.6) / 1.05)));

// ---------------- GALPÃO: dez folhas pregadas no quadro; quase quatro (3 inteiras e dois terços da 4ª) ficam amarelas
export const amarelou = (i: number, t: number) => (i > 3 ? 0 : cl((t - (41.6 + i * 0.16)) / 0.14) * (i === 3 ? 0.67 : 1));
// ---------------- SOJA: o grão enche dentro da vagem, 0..1
export const grao = (t: number) => ss(cl((t - 48.6) / 0.95));
