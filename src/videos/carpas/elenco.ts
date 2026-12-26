// ELENCO das carpas (agente dos personagens). cena(plano, t, u) = os cartões 2D do segundo t; nada guarda estado, tudo sai de t.
//   elenco_peixe.ts = desenho dos peixes · elenco_gente.ts = desenho das pessoas · elenco_coisas.ts = feixe, copo, pulga, vaca, sapo
//   elenco_agua.ts = atuação dentro d'água · elenco_terra.ts = atuação das pessoas · elenco_util.ts = relógio, boca da voz, cartão do peixe
import { Sprite } from "./contrato";
import { AGUA } from "./elenco_agua";
import { TERRA } from "./elenco_terra";
export const cena = (plano: string, t: number, u: number): Sprite[] => [...(TERRA[plano]?.(t, u) ?? []), ...(AGUA[plano]?.(t, u) ?? [])];
