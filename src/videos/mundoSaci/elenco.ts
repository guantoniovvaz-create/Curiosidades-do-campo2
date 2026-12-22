import { INK, Outfit, bodyFront } from "../pisa/toon";
import { GENTE, Sprite } from "./contrato";
/** PROVISÓRIO: o agente dos personagens substitui este arquivo inteiro (contrato em contrato.ts, ações em ROTEIRO.md) */
const ZE: Outfit = { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" };
export const cena = (plano: string, _t: number, _u: number): Sprite[] => plano === "s10" ? [{ id: "ze", key: "ze", w: 600, h: 1000, pe: [300, 975], un: GENTE, pos: [-0.9, 0, -1.8], sombra: 0.3, draw: (p) => bodyFront(p, ZE, { expr: "nervous", mode: "stand", lift: 50, seed: 3 }) }] : [];
