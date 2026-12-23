// Caminhos das coisas que se mexem pela cena (direção). Cenário e personagens LEEM daqui; ninguém inventa outro caminho.
import { V3, cl, eo, mix, ramp } from "./contrato";
/** momentos-chave da voz (s) */
export const T = {
  corda: 1.25, bambu: 3.71, sete: 4.84, esperando: 6.07, sai: 7.35, fazenda: 8.3, dessavez: 9.02, doZe: 10.3,
  dedal: 13.37, tesoura: 13.79, chave: 14.24, queimou: 16.17, trancada: 20.13, no: 21.74, rato: 23.35, trança: 26.14, tonho: 26.46,
  vento: 27.58, rodou: 27.85, dentro: 29.25, risada: 30.5, subiu: 32.4, atras: 33.4, peneira: 36.04, esperou: 36.57, jogou: 37.42, emcima: 37.86,
  silencio: 38.72, enfiou: 40.08, garrafa: 40.69, tampou: 41.76, rolha: 42.24, acendeu: 43.85, brasinha: 44.41, gorro: 45.9, perna: 47.0, eai: 48.3, saci: 50.07, poc: 50.95, fim: 52.0,
};
export const DUR = T.fim;
/** redemoinho no TERREIRO e na estrada: centro no chão, raio da base, altura e força (0..1); null = não há */
export const vento = (t: number): { x: number; z: number; r: number; alt: number; f: number } | null => {
  if (t < 2.72) { const k = eo((t - 1.5) / 1.0); return { x: 0.05 * Math.sin(t * 5), z: 2 - 2.6 * k, r: 0.34, alt: 1.5, f: 1 }; } // s01–s02: laçado; escapa para o fundo
  if (t >= 8.05 && t < 9.0) { const k = (t - 8.05) / 0.95; return { x: mix(-16, -9, k), z: mix(15, 7.5, k) + Math.sin(k * 9) * 0.6, r: 0.5, alt: 2.4, f: 1 }; } // s08: vem pela estrada
  if (t >= 9.0 && t < 10.9) { const a = cl((t - 9.0) / 0.36), b = cl((t - 9.36) / 0.16), d = cl((t - 9.52) / 0.68); return { x: -3.5 + 1.05 * a + 0.4 * b + 0.4 * d, z: 10.4 - 1.45 * a - 0.95 * b - 2.9 * d, r: 0.32, alt: 1.5, f: 1 }; } // s09: empurra a porteira fechada, ela estoura (9,3–9,5) e ele passa pelo vão
  if (t >= 27.5 && t < 34.55) { const f = ramp(t, 27.6, 28.5); return { x: 0.12 * Math.sin(t * 2.1), z: -0.9, r: mix(0.15, 0.55, f), alt: mix(0.4, 2.5, f), f }; } // s25–s31
  if (t >= 34.55 && t < T.emcima) { const k = ramp(t, 35.6, 37.4); return { x: mix(3.4, 0.35, k), z: mix(-1.6, 0.9, k), r: mix(0.5, 0.3, k), alt: mix(2.2, 1.0, k), f: 1 }; } // s32–s35: vem para o Zé
  return null;
};
/** peneira: null enquanto está pendurada no mourão ou na mão (desenhada pelo elenco); depois voa e cai de boca para baixo */
export const MOURAO: V3 = [-2.05, 0, 0.95];
export const PENEIRA_CHAO: V3 = [0.35, 0.05, 0.9];
/** quando sai da mão: um quadro depois de `jogou`, já por cima do chapéu (antes ela atravessava a cabeça do Zé) */
export const LARGOU = T.jogou + 0.03;
export const peneira = (t: number): { pos: V3; rot: V3 } | null => {
  if (t < LARGOU || t > 43) return null;
  const k = cl((t - T.jogou) / (T.emcima - T.jogou)), A: V3 = [-0.95, 1.25, 1.0], B = PENEIRA_CHAO;
  const tremer = t > T.emcima && t < 38.65 ? (1 - ramp(t, 38.2, 38.65)) : 0;
  const passa = 0.3 * ramp(k, 0.25, 0.6) * (1 - ramp(k, 0.75, 1)); // adianta no meio do voo: descendo reto ela cortava a aba do chapéu e o rosto
  return { pos: [mix(A[0], B[0], k) + passa, mix(A[1], B[1], k) + 1.1 * Math.sin(Math.PI * k) * (1 - 0.25 * k) + 0.02 * tremer * Math.abs(Math.sin(t * 40)), mix(A[2], B[2], k)],
    rot: [Math.PI * eo(k) + 0.06 * tremer * Math.sin(t * 47), (1 - k) * 2.2, 0.06 * tremer * Math.sin(t * 39)] };
};
/** boné do Tonho no ar (o elenco desenha); null = na cabeça ou fora de cena */
export const TONHO: V3 = [1.15, 0, 0.7];
export const bone = (t: number): { pos: V3; rotZ: number; k?: number } | null => {
  if (t < T.subiu || t > 36.4) return null;
  if (t < 33.1) { const k = (t - T.subiu) / 0.7; const F = 0.8, x = TONHO[0] + 0.1 * Math.sin(t * 9), y = 1.72 + 0.75 * eo(k); return { pos: [mix(0.78, x, F), mix(0.7, y, F), mix(2.95, TONHO[2], F)], rotZ: 0.35 * Math.sin(t * 11), k: F }; } // mais perto da câmera do s30 e menor na mesma medida (igual na tela): as fitas do vento cortavam o boné no meio
  if (t < 34.55) { const k = (t - 33.1) / 1.45; return { pos: [mix(1.6, 4.9, k), 2.25 + 0.25 * Math.sin(t * 6), mix(0.7, 0.2, k)], rotZ: t * 5 }; }
  const k = (t - 34.55) / 1.85; return { pos: [mix(3.6, -4.2, k), 2.3 + 0.2 * Math.sin(t * 6), -2.4], rotZ: -t * 5 };
};
/** garrafa deitada entrando por baixo da peneira (s37); boca para +x */
export const garrafaChao = (t: number): V3 | null => (t >= 39.95 && t < 41.55 ? [mix(-0.45, 0.045, ramp(t, 40.05, 41.35)), 0.062, 1.02] /* entra até o ombro, com 1 cm de folga do aro */ : null);
/** quantos nós do bambu já acenderam (0..7) */
export const nosAcesos = (t: number) => (t < T.sete ? 0 : Math.min(7, 1 + Math.floor((t - T.sete) / 0.15)));
