// REEL DA BERGVANN "BARRIL QUEBRADO ENCHE?!" (TRINADOR MZ + K MAX, 28/12/2026 18h30) — CONTRATO entre os arquivos. Só quem conduz mexe aqui.
//   planos.ts / Trinador.tsx / trajetos.ts                    = direção (câmera, tempo, caminhos, cartão da logo)
//   pomar.ts, barrilao.ts, galpao.ts, soja.ts e arquivos cen_* = agente do CENÁRIO; depois, ACABAMENTO (arquivos aca_*)
//   elenco.ts (e o que ele importar, prefixo elenco_)          = agente dos PERSONAGENS
import * as THREE from "three";
export type { Sprite, V3, Luz } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
import type { Luz } from "../mundoBoi/contrato";
export type SetId = "pomar" | "barrilao" | "galpao" | "soja";

/** todo cenário é uma classe que cumpre isto. Coordenadas LOCAIS (metros, y para cima, câmera olha para -z). */
export interface Mundo {
  root: THREE.Group;
  /** 1x por quadro. `plano` = id de planos.ts ("s01"…). Neblina do plano em root.userData.fog (FogExp2 ou null) */
  update(t: number, cam: THREE.Camera, plano: string): void;
  luzes(): Luz[];
  /** cor que a luz ambiente põe no boneco que está em `p` (≈ 1,1,1 em luz cheia) */
  amb(p: THREE.Vector3): THREE.Color;
  grade(): "day" | "golden";
}
