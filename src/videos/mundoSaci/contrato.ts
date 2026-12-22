// "NESSE MUNDO" (piloto do Saci) — CONTRATO entre os arquivos. Só quem conduz mexe aqui.
//   planos.ts / MundoSaci.tsx / trajetos.ts  = direção (câmera, tempo, caminhos)
//   bambuzal, terreiro, cozinha, estabulo, garrafa, vento, objetos (.ts) = agente do CENÁRIO, depois ACABAMENTO
//   elenco.ts (e o que ele importar, prefixo elenco_) = agente dos PERSONAGENS
import * as THREE from "three";
import type { Pen } from "../pisa/toon";

export type V3 = [number, number, number];
export type SetId = "bambuzal" | "terreiro" | "cozinha" | "estabulo" | "garrafa";
/** luz quente que pinta os bonecos (coordenada local do cenário) */
export type Luz = { p: THREE.Vector3; col: THREE.Color; I: number };

/** todo cenário é uma classe que cumpre isto. Coordenadas LOCAIS (metros, y para cima, câmera olha para -z). */
export interface Mundo {
  root: THREE.Group;
  /** 1x por quadro: anima fogo, folhas, vento, objetos que somem, luz do plano. `plano` = id de planos.ts ("s01"…) */
  update(t: number, cam: THREE.Camera, plano: string): void;
  luzes(): Luz[];
  /** cor que a luz ambiente põe nos bonecos (noite ≈ 0.42,0.46,0.78; dia ≈ 1,1,1) */
  amb(): THREE.Color;
  grade(): "day" | "golden";
}

/** um desenho 2D em cartão virado para a câmera */
export type Sprite = {
  /** um cartão por id ("ze", "tonho", "menino", "cavalo", "bone", "olhos"…); nunca dois iguais no mesmo quadro */
  id: string;
  /** chave de cache: mesmo desenho = mesma chave. Arredonde tudo que varia (fase em 12 passos etc.) */
  key: string;
  /** tamanho da área de desenho, em unidades (gente: 600 x 1000) */
  w: number; h: number;
  /** ponto do desenho que fica em `pos` (gente: [300, 975] = sola do pé) */
  pe: [number, number];
  /** metros por unidade (gente adulta: GENTE) */
  un: number;
  /** posição local no cenário */
  pos: V3;
  /** giro no plano do cartão (rad), em volta do `pe` */
  rotZ?: number;
  /** estica/achata em volta do `pe` */
  sx?: number; sy?: number;
  /** ângulo fixo em volta de y (sombra na parede, coisa encostada); sem isto o cartão vira para a câmera */
  rotY?: number;
  /** raio da sombra no chão (m); 0 = sem sombra */
  sombra?: number;
  /** true = aceso por si (brasa, olho no escuro): não escurece com a noite */
  aceso?: boolean;
  /** < 1 = transparente (sombra na parede, vulto) */
  opac?: number;
  /** draw recebe a caneta já na escala das unidades; pen.g é o canvas 2D cru */
  draw: (pen: Pen) => void;
};
export const GENTE = 0.00216 * 0.86;
export const FPS = 30;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const ramp = (t: number, a: number, b: number) => ss((t - a) / (b - a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
