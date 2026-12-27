// ELENCO do N02: quem aparece em cada plano. s01–s21 em elenco_dia, s22–s46 (gente) e as mãozinhas em elenco_noite, o menino em elenco_menino.
import { Sprite } from "./contrato";
import { DIA } from "./elenco_dia";
import { NOITE } from "./elenco_noite";
import { MENINO } from "./elenco_menino";
export const cena = (plano: string, t: number, u: number): Sprite[] => (MENINO[plano] ?? DIA[plano] ?? NOITE[plano])?.(t, u) ?? [];
