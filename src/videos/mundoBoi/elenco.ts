// ELENCO do NT6 "Boi convidado?!": quem aparece em cada plano, no segundo t (u = segundo dentro do plano).
//   elenco_bichos.ts = o boi e o burro (estrelas) · elenco_povo.ts = gente medieval e chamas · elenco_miudos.ts = passarinho, pés, Menino,
//   corda, mão do Zé · elenco_vila.ts = planos da rua (s01–s20) · elenco_noite.ts = trilha, gruta e sala (s19–s41) · elenco_util.ts = atalhos
import { Sprite } from "./contrato";
import { DIA } from "./elenco_vila";
import { NOITE } from "./elenco_noite";
const PL: Record<string, (t: number, u: number) => Sprite[]> = { ...DIA, ...NOITE };
export const cena = (plano: string, t: number, u: number): Sprite[] => PL[plano]?.(t, u) ?? [];
