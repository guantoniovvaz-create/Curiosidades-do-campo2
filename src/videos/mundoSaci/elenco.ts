// ELENCO do piloto "NESSE MUNDO": quem aparece em cada plano, no segundo t (u = segundo dentro do plano).
//   elenco_corpo.ts = boneco de esqueleto livre (Zé, Tonho) · elenco_coisas.ts = o que eles seguram · elenco_roca.ts = atuação dos dois
//   elenco_cavalo.ts = o cavalo de tranças · elenco_vulto.ts = o menino antes da hora (sombra, mão, olhos, riso)
//   elenco_menino.ts = o menino dentro da garrafa (brasa 43,85 · gorro 45,9 · perna 47,0)
import { Sprite } from "./contrato";
import { cavalo } from "./elenco_cavalo";
import { CAV23, roca } from "./elenco_roca";
import { menino } from "./elenco_menino";
import { vulto } from "./elenco_vulto";
const ESTABULO = ["s17", "s18", "s19", "s20", "s21", "s22", "s23", "s24"];
export const cena = (plano: string, t: number, _u: number): Sprite[] => [...(ESTABULO.includes(plano) ? cavalo(plano, t, plano === "s23" ? CAV23 : plano === "s17" ? 0.14 : 0) : []), ...vulto(plano, t), ...roca(plano, t), ...menino(plano, t)];
