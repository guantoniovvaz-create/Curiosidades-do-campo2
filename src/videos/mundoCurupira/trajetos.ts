// Caminhos e momentos (direção). Cenário e personagens LEEM daqui; ninguém inventa outro caminho.
import { Hora, V3, cl, eo, mix, ramp } from "./contrato";
/** momentos-chave (s), medidos na voz montada */
export const T = {
  rastro: 1.0, segue: 2.36, longe: 2.97, mata: 5.08, precisa: 6.95, foi: 8.14, machado: 8.78, velha: 10.28,
  golpe1: 11.85, assobio: 12.61, esquerda: 13.52, direita: 14.33, cima: 15.1, golpe2: 16.2, sumiu: 17.05, golpe3: 18.0, tombo: 18.45,
  pegada: 19.09, atras: 20.82, andou1: 21.67, andou2: 22.23, andou3: 22.73, mesma: 23.88, escureceu: 25.14, achou: 26.35, tonto: 26.95,
  compadre: 27.58, rodando: 29.15, quem: 30.07, voce: 30.92, perto: 33.09, cipo: 34.39, puxao: 34.55, novelo: 35.21, ponta: 36.46,
  chao: 37.7, apagou: 38.95, maos: 40.35, pega: 40.75, puxaram: 41.3, escuro: 42.2, daqui: 42.97, dali: 43.89, nada: 44.59, voltou: 46.73,
  fininho: 48.16, viu: 49.58, cabelo: 50.4, brasa: 51.41, pes: 52.51, virados: 52.87, tras: 53.72, contrario: 55.64, eai: 56.7, nome: 58.33, some: 59.35, fim: 60.04,
};
export const DUR = T.fim;
export const GOLPES = [T.golpe1, T.golpe2, T.golpe3];
const TARDE = new Set(["s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18"]);
export const hora = (plano: string): Hora => (plano === "s19" ? "lusco" : TARDE.has(plano) ? "tarde" : "noite");

// ---------- CLAREIRA
/** centro do pé da árvore velha; raio do tronco na altura do peito */
export const ARVORE: V3 = [0, 0, -2.4]; export const RAIO = 1.25;
/** onde o machado bate (frente-esquerda do tronco, virado para (-0.7,0,0.7)); 1º corte em y 1,1; 2º em 1,38; 3º em 0,82 */
export const MARCA: V3 = [-0.88, 1.1, -1.5];
export const cortes = (t: number) => GOLPES.filter((g) => t >= g).length;
/** 0 = trilha aberta; 1 = samambaia, raiz e arbusto fecharam a boca da trilha (x -4,2, z 0,3) */
export const fecha = (t: number) => (t < 40 ? eo((t - 16.72) / 0.6) * (t < 16.72 ? 0 : 1) : 1 - ramp(t, 46.35, 47.15));
/** moitas que tremem com o assobio: E (esquerda), D (direita, a do escuro, de onde saem as mãozinhas) */
export const MOITA_E: V3 = [-3.9, 0, -0.9], MOITA_D: V3 = [2.35, 0, -0.3];
/** nestes planos a moita da direita chega mais perto do novelo: braço de criança é curto */
export const chegaMoita = (plano: string) => (plano === "s34" ? -0.42 : plano === "s35" ? -0.42 : 0);
/** força do tremor de cada moita (0..1) */
export const treme = (t: number) => ({ E: pulso(t, 13.5, 0.75), D: Math.max(pulso(t, 14.3, 0.65), pulso(t, 32.45, 1.2), pulso(t, 40.1, 0.5), 0.6 * pulso(t, 41.9, 0.8)), C: pulso(t, 15.0, 0.65) });
const pulso = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : Math.sin((Math.PI * (t - a)) / d));
/** cipó pendurado que o Zé arranca em T.puxao */
export const CIPO: V3 = [0.55, 1.35, -0.25];
/** novelo no chão e sendo arrastado (o ELENCO desenha o novelo sempre); null = ainda na mão do Zé ou já no escuro */
export const NOVELO: V3 = [1.15, 0, 0.35]; export const NOVELO_R = 0.17;
export const novelo = (t: number): { pos: V3; giro: number } | null => {
  if (t < T.chao || t > 42.5) return null;
  const tranco = 0.03 * pulso(t, T.pega, 0.3), k = ramp(t, T.puxaram, T.escuro);
  return { pos: [mix(NOVELO[0], 2.3, k) + tranco, 0, mix(NOVELO[2], -0.2, k)], giro: -(1.15 * k) / NOVELO_R * 0.6 };
};
/** raiz alta da árvore velha onde ele se senta (assento) — e a pedra de lua que cai em cima */
export const TRONO: V3 = [1.35, 0.85, -1.35];

// ---------- TRILHA (corredor no eixo x; o Tonho anda SEMPRE para a direita, no sentido dos DEDOS das pegadas)
/** pegadas pequenas (0,19 m), fixas no barro: x de -13 a 21 a cada 0,36 m, z 0,35 ± 0,07, DEDOS apontando para +x */
export const PEGADAS: { x: number; z: number; pe: "e" | "d" }[] = Array.from({ length: 95 }, (_, i) => ({ x: -13 + i * 0.36, z: 0.35 + (i % 2 ? 0.07 : -0.07), pe: i % 2 ? "e" : "d" }));
/** s45: ele anda para a ESQUERDA e as pegadas vão ficando para trás dele (só existem as de x maior que `corte`) */
export const meninoX = (t: number) => mix(0.16, -0.5, cl((t - 54.2) / 1.35));
export const pegadaExiste = (t: number, plano: string, x: number) => plano !== "s45" || x > meninoX(t) + 0.06;
/** x do Tonho nos planos em que ele anda de lado (z = 0) */
export const tonhoX = (t: number): number => {
  if (t < 1.62) return mix(-0.5, 0.65, t / 1.62);
  if (t < 3.95) return mix(-8.1, -7.3, cl((t - 2.78) / 1.17));
  if (t < 21.6) return mix(0, 1.5, cl((t - 20.45) / 1.15) ** 1.4);
  if (t < 22.22) return mix(-9.9, -9.0, (t - 21.6) / 0.62);
  if (t < 22.72) return mix(8.6, 9.4, (t - 22.22) / 0.5);
  if (t < 23.4) return mix(16.0, 16.7, (t - 22.72) / 0.68);
  return mix(0.38, 0.76, cl((t - 54.2) / 1.35)); // s45, ao fundo (z -0,8)
};
/** tronco caído que ele pula no s19 */
export const TRONCO_CAIDO: V3 = [9.0, 0.24, 0];

/** lampião aceso (luz quente). O desenho na mão é do elenco; o CENÁRIO põe a luz aqui. null = apagado ou sem lampião */
export const lampiao = (plano: string, t: number): { p: V3; I: number } | null => {
  const tr = 0.93 + 0.07 * Math.sin(t * 17) * Math.sin(t * 7.3);
  if (["s01", "s03", "s20"].includes(plano)) return { p: [tonhoX(t) + 0.42, 0.78, 0.15], I: tr };
  if (plano === "s17" || plano === "s18" || plano === "s19") return { p: [tonhoX(t) + 0.42, 0.78, 0.15], I: 0.45 * tr };
  if (plano === "s45") return { p: [tonhoX(t) + 0.42, 0.78, -0.65], I: 0.8 * tr };
  if (plano === "s21") return { p: [mix(-3.0, -1.95, eo((t - 23.4) / 0.7)), 1.25, 0.05], I: tr };
  if (plano === "s22") return { p: [0.1, 0.25, 0.35], I: 0.7 * tr };
  if (plano === "s23") return { p: [mix(1.5, 0.45, eo((t - 26.1) / 0.6)), 1.0, 0.35], I: tr };
  if (["s24", "s26", "s27", "s28", "s29", "s30", "s31", "s32"].includes(plano)) return { p: plano === "s30" || plano === "s31" ? [-0.35, 1.25, 0.6] : plano === "s29" ? [-0.42, 0.6, 0.5] : [0.05, 1.0, 0.4], I: tr * (plano === "s28" ? 0.86 + 0.1 * Math.sin(t * 12) * Math.sin(t * 5.1) : 1) };
  if (plano === "s33") return t < T.apagou ? { p: [-0.72, 1.05, 0.5], I: tr } : null;
  if (plano === "s46") return { p: [-0.35, 1.0, 0.45], I: tr };
  return null; // do sopro (38,95) até o s45 é só lua
};
/** luz de brasa do cabelo dele (só do s42 em diante): reflexo no rosto do Zé, na raiz e nas folhas */
export const brasa = (plano: string, t: number): { p: V3; I: number } | null => {
  if (plano === "s42") return { p: [-1.9, 1.6, 0.4], I: 0.7 * ramp(t, 49.3, 49.75) };
  if (plano === "s43" || plano === "s44") return { p: [1.35, 1.75, -1.2], I: 0.8 };
  if (plano === "s45") return { p: [meninoX(t), 1.15, 0.45], I: 0.7 };
  if (plano === "s47" || plano === "s48") return { p: [1.35, 2.15, -1.15], I: t < T.some ? 0.9 : 0.9 * (1 - ramp(t, T.some, T.some + 0.35)) };
  return null;
};
