// "NESSE MUNDO" N02 (27/12/2026, 20h45) — CONTRATO entre os arquivos. Só quem conduz mexe aqui.
//   planos.ts / MundoCurupira.tsx / trajetos.ts            = direção (câmera, tempo, caminhos)
//   trilha, clareira, beira (.ts) e arquivos cen_*.ts / aca_*.ts = agente do CENÁRIO, depois ACABAMENTO
//   elenco.ts (e o que ele importar, prefixo elenco_)      = agente dos PERSONAGENS
import * as THREE from "three";
export type { Sprite, V3, Luz } from "../mundoBoi/contrato";
export { GENTE, FPS, cl, ss, eo, ramp, mix } from "../mundoBoi/contrato";
import type { Luz } from "../mundoBoi/contrato";
export type SetId = "trilha" | "clareira" | "beira";
/** hora do plano: tarde = sol dourado de lado; lusco = roxo, quase noite; noite = lua azul + lampião quente */
export type Hora = "tarde" | "lusco" | "noite";

/** todo cenário é uma classe que cumpre isto. Coordenadas LOCAIS (metros, y para cima, câmera olha para -z). */
export interface Mundo {
  root: THREE.Group;
  /** 1x por quadro. `plano` = id de planos.ts ("s01"…). Neblina do plano em root.userData.fog (FogExp2 ou null) */
  update(t: number, cam: THREE.Camera, plano: string): void;
  luzes(): Luz[];
  /** cor que a luz ambiente põe no boneco que está em `p` (noite ≈ 0.42,0.46,0.78; tarde ≈ 1.05,0.98,0.86) */
  amb(p: THREE.Vector3): THREE.Color;
  grade(): "day" | "golden";
}
