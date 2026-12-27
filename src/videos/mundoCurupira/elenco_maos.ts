// MÃOS DE PERTO: as do Zé (manga laranja) enrolando e escondendo a ponta (s30–s32) e as duas mãozinhas de criança (s34–s38).
// Um molde só: a mão aponta para -x, o punho sai para +x; `esp` espelha. Unidade 0,0005 m.
import { INK, Pen, mix, shade } from "../pisa/toon";
import { P2, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { luzCima, suave, tubo } from "../mundoBoi/elenco_bichos";
export type MaoG = { tipo: "agarra" | "aponta" | "plana" | "palma"; pele: string; manga?: string; braco?: number; /** curva do braço: para onde vai o cotovelo (graus, 0 = reto para +x) */ cot?: number; fecha?: number; linha?: string };
/** parte "tras" = braço, palma e dedão; "frente" = dedos que passam por cima do objeto; "tudo" = as duas */
export const maoGrande = (p: Pen, c: P2, esc: number, ang: number, esp: boolean, m: MaoG, parte: "tras" | "frente" | "tudo" = "tudo") => {
  const g = p.g, { pele, manga, tipo } = m, ink = m.linha ?? INK, E = shade(pele, 0.78), LZ = mix(pele, "#fff3dc", 0.45), ab = m.fecha ?? 1; g.save(); g.translate(c[0], c[1]); g.rotate(rad(ang)); g.scale(esp ? -esc : esc, esc);
  const linha = (q: P2[], w: number, cor: string) => p.stroke(q, w, cor), forma = (q: P2[], cor: string, ol: number) => { p.poly(q, cor, 0); p.path(q, true); g.strokeStyle = ink; g.lineWidth = ol; g.lineJoin = "round"; g.stroke(); };
  const dedo = (a: P2, k: P2, b: P2, w: number, unha = true) => { const cu = curva(a, k, b, 12); linha(cu, w + 17, ink); linha(cu, w, pele); linha(cu.map(([x, y]) => [x + 2, y + w * 0.24] as P2), w * 0.36, E); linha(cu.map(([x, y]) => [x, y - w * 0.12] as P2).slice(1, -1), w * 0.5, pele); linha(cu.slice(4, -2).map(([x, y]) => [x, y - w * 0.26] as P2), w * 0.14, LZ); if (unha) { const d = Math.atan2(b[1] - k[1], b[0] - k[0]), u: P2 = [b[0] + Math.cos(d) * w * 0.16, b[1] + Math.sin(d) * w * 0.16 - w * 0.08]; p.poly(elipse(u[0], u[1], w * 0.25, w * 0.19, 0, 360, (d * 180) / Math.PI), mix(pele, "#ffe9dc", 0.62), 0); } };
  if (parte !== "frente") {
    const cot = rad(m.cot ?? 24), L = m.braco ?? 620, e: P2 = [120 + Math.cos(cot) * L, 34 + Math.sin(cot) * L], eixo = curva([86, 26], [120 + Math.cos(cot * 0.7) * L * 0.45, 30 + Math.sin(cot * 0.7) * L * 0.45], e, 16);
    const bra = tubo(eixo, (k) => (manga ? 128 : 100 + 34 * k), true); forma(bra, pele, 16); p.clip(bra, () => { linha(eixo.map(([x, y]) => [x + 8, y + 36] as P2), 40, E); linha(eixo.map(([x, y]) => [x - 4, y - 30] as P2), 14, LZ); });
    if (manga) { const mg = tubo(eixo.slice(3), (k) => 178 + 40 * k, false); forma(mg, manga, 18); p.clip(mg, () => { linha(eixo.map(([x, y]) => [x + 14, y + 62] as P2), 64, shade(manga, 0.74)); linha(eixo.map(([x, y]) => [x - 8, y - 54] as P2), 18, mix(manga, "#ffd9b0", 0.4)); for (const i of [7, 10]) linha(curva([eixo[i][0] - 30, eixo[i][1] - 70], [eixo[i][0] + 8, eixo[i][1]], [eixo[i][0] - 24, eixo[i][1] + 60]), 7, shade(manga, 0.66)); }); const a = eixo[3], b = eixo[5], n = Math.atan2(b[1] - a[1], b[0] - a[0]), P = tubo([a, [a[0] + Math.cos(n) * 40, a[1] + Math.sin(n) * 40]], () => 196, false); forma(P, shade(manga, 0.86), 16); }
    const palma = suave([[-26, -86], [40, -98], [104, -70], [132, 0], [112, 72], [50, 104], [-22, 94], [-46, 0]]); forma(palma, pele, 16); luzCima(p, palma, [26, -46], 90, "rgba(255,238,210,0.4)"); p.clip(palma, () => { linha(curva([-60, 86], [40, 112], [130, 60]), 34, E); }); p.poly(palma, null, 0);
    if (tipo !== "aponta") dedo([46, -74], [6, -126], [-62 * ab, -134 + 8 * ab], 48); // dedão
  }
  if (parte !== "tras") {
    if (tipo === "agarra") for (let i = 3; i >= 0; i--) { const y = -62 + i * 45, r = [118, 138, 132, 104][i] * ab; dedo([20, y], [-30 - r * 0.3, y - 9 + i * 3], [-r + 12, y + 8 - i], 45 - (i === 3 ? 5 : 0)); }
    else if (tipo === "plana") for (let i = 3; i >= 0; i--) { const y = -58 + i * 42, r = [128, 156, 148, 116][i]; dedo([20, y], [-r * 0.5, y - 3], [-r, y + (i - 1.5) * 6], 43 - (i === 3 ? 5 : 0)); }
    else if (tipo === "palma") for (let i = 3; i >= 0; i--) { const a = rad(-26 + i * 18), r = [150, 172, 164, 132][i]; dedo([10, -50 + i * 34], [Math.cos(a) * -r * 0.6, -36 + i * 26 + Math.sin(a) * r * 0.45], [-Math.cos(a) * r, -30 + i * 20 + Math.sin(a) * r], 42 - (i === 3 ? 5 : 0)); }
    else { dedo([22, 66], [-34, 74], [-10, 92], 42, false); dedo([18, 26], [-48, 34], [-16, 54], 45, false); dedo([18, -16], [-54, -10], [-18, 14], 46, false); dedo([14, -62], [-70, -74], [-168, -66], 47); dedo([50, -10], [2, 4], [-42, -14], 48); }
  }
  g.restore();
};
/** some no escuro: apaga o desenho aos poucos entre os raios r0 e r1 em volta de `c` */
export const someNoEscuro = (p: Pen, c: P2, r0: number, r1: number, W: number, H: number) => { const g = p.g; g.save(); g.globalCompositeOperation = "destination-in"; const a = g.createRadialGradient(c[0], c[1], r0, c[0], c[1], r1); a.addColorStop(0, "rgba(0,0,0,1)"); a.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = a; g.fillRect(0, 0, W, H); g.restore(); };
/** banho de luz fria por cima do que já foi pintado */
export const banho = (p: Pen, cor: string, W: number, H: number) => { const g = p.g; g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = cor; g.fillRect(0, 0, W, H); g.restore(); };
/** clarão de lua vindo de cima, só por cima do que já foi pintado */
export const luar = (p: Pen, c: P2, r: number, W: number, H: number) => { const g = p.g, a = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); a.addColorStop(0, "rgba(222,222,255,0.2)"); a.addColorStop(0.6, "rgba(200,210,255,0.1)"); a.addColorStop(1, "rgba(180,202,255,0)"); g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = a; g.fillRect(0, 0, W, H); g.restore(); };
void gira;
