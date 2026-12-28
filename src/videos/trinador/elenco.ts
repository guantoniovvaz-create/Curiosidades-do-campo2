// ELENCO do reel "BARRIL QUEBRADO ENCHE?!": quem aparece em cada plano. A atuação está em elenco_a.ts (s01–s14), elenco_b.ts (s15–s22) e elenco_c.ts (s26–s38);
// a gente em elenco_gente.ts, os objetos em elenco_coisas.ts, os sacos em elenco_saco.ts.
import type { Sprite } from "./contrato";
import type { Lista } from "./elenco_util";
import { A } from "./elenco_a";
import { B } from "./elenco_b";
import { C3 } from "./elenco_c";
const TODOS: Lista = { ...A, ...B, ...C3 };
/** cartões do plano no segundo t (u = segundos desde o começo do plano) */
export const cena = (plano: string, t: number, u: number): Sprite[] => TODOS[plano]?.(t, u) ?? [];
