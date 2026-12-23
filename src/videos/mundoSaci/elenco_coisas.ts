// Coisas que os bonecos seguram, no mesmo traço: lampião, colher, trança, peneira, garrafa com rolha.
import { INK, Pen, mix, shade } from "../pisa/toon";
import { Sprite, V3 } from "./contrato";
import { P2, curva, elipse, gira, rad } from "./elenco_corpo";
import { tramaTex } from "./objetos";

/** lampião pendurado na mão (h = mão) */
export const lampiao = (p: Pen, h: P2, bal = 0) => {
  const G = (pts: P2[]) => pts.map((q) => gira(q, rad(bal), h)), [x, y] = h;
  p.stroke(G(elipse(x, y + 26, 24, 30, 180, 360)), 4.5);
  p.poly(G([[x - 20, y + 24], [x + 20, y + 24], [x + 28, y + 40], [x - 28, y + 40]]), "#7c4a2c", 5);
  p.poly(G([[x - 23, y + 40], [x + 23, y + 40], [x + 27, y + 92], [x - 27, y + 92]]), "#ffe9a8", 5);
  p.poly(G([[x, y + 48], [x + 12, y + 70], [x + 7, y + 86], [x - 7, y + 86], [x - 12, y + 70]]), "#ff9d2e", 0); p.poly(G([[x, y + 62], [x + 6, y + 76], [x, y + 86], [x - 6, y + 76]]), "#fff8dc", 0);
  p.stroke(G([[x - 9, y + 42], [x - 11, y + 90]]), 2.5); p.stroke(G([[x + 9, y + 42], [x + 11, y + 90]]), 2.5);
  p.poly(G([[x - 31, y + 92], [x + 31, y + 92], [x + 27, y + 110], [x - 27, y + 110]]), "#7c4a2c", 5); p.dot(x, y, 13.4);
};
/** colher de pau chamuscada, em pé na mão */
export const colher = (p: Pen, h: P2, ang: number) => {
  const G = (pts: P2[]) => pts.map((q) => gira(q, rad(ang), h)), [x, y] = h;
  p.band(G([[x, y + 34], [x, y - 86]]), "#a8713f", 11, 4, "round"); p.poly(G(elipse(x, y - 112, 24, 32)), "#a8713f", 5.5); p.poly(G(elipse(x, y - 112, 15, 22)), "#4a3226", 0);
  p.poly(G(elipse(x - 2, y - 126, 23, 16, 150, 390)), "#3a2d2c", 0); p.dot(x, y, 13.4);
};
export const CRINA = "#f3dfae", CRINA_ESC = "#cfa865";
/** trança firme seguindo uma linha; termina num nó com tufinho. w = largura */
export const tranca = (p: Pen, pts: P2[], w: number, no = true, laco = "#c23b2e") => {
  const seg: number[] = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = seg[seg.length - 1], at = (s: number): [P2, number] => { let i = 1; while (i < pts.length - 1 && seg[i] < s) i++; const k = (s - seg[i - 1]) / Math.max(1e-3, seg[i] - seg[i - 1]); return [[pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k], Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; };
  p.stroke(pts, w * 1.18 + 7, INK); p.stroke(pts, w * 1.05, CRINA_ESC);
  const passo = w * 0.62, n = Math.max(2, Math.floor(L / passo));
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, [c, a] = at(((i + 0.5) / n) * L), q: P2 = [c[0] - Math.sin(a) * s * w * 0.2, c[1] + Math.cos(a) * s * w * 0.2]; p.poly(elipse(q[0], q[1], w * 0.62, w * 0.36, 0, 360, (a * 180) / Math.PI - s * 34, 20), CRINA, Math.max(2.4, w * 0.12)); p.stroke([[q[0] - Math.cos(a - s * 0.6) * w * 0.3, q[1] - Math.sin(a - s * 0.6) * w * 0.3], [q[0] + Math.cos(a - s * 0.6) * w * 0.28, q[1] + Math.sin(a - s * 0.6) * w * 0.28]], Math.max(1.2, w * 0.05), CRINA_ESC); }
  if (!no) return;
  const [e, a] = at(L), d: P2 = [Math.cos(a), Math.sin(a)], nx: P2 = [-d[1], d[0]];
  p.poly([[e[0] + nx[0] * w * 0.3, e[1] + nx[1] * w * 0.3], [e[0] + d[0] * w * 1.7 + nx[0] * w * 0.6, e[1] + d[1] * w * 1.7 + nx[1] * w * 0.6], [e[0] + d[0] * w * 1.35, e[1] + d[1] * w * 1.35], [e[0] + d[0] * w * 1.75 - nx[0] * w * 0.5, e[1] + d[1] * w * 1.75 - nx[1] * w * 0.5], [e[0] - nx[0] * w * 0.3, e[1] - nx[1] * w * 0.3]], CRINA, Math.max(2.4, w * 0.12));
  p.poly(elipse(e[0] + d[0] * w * 0.12, e[1] + d[1] * w * 0.12, w * 0.42, w * 0.62, 0, 360, (a * 180) / Math.PI, 20), laco, Math.max(2.4, w * 0.13));
};
/** trança esticada entre dois pontos do mundo (A = crina, B = mão), num cartão próprio */
export const trancaEntre = (A: V3, B: V3, un: number, folga: number, w: number, fase = 0, no = true): Sprite => {
  const r = (v: number) => Math.round(v / 6) * 6, dx = r((B[0] - A[0]) / un), dy = r((A[1] - B[1]) / un), S = 1000;
  return { id: "tranca", key: `${dx}|${dy}|${folga}|${w}|${fase}`, w: S, h: S, pe: [S / 2, S / 2], un, pos: A, draw: (p) => { const m: P2 = [S / 2 + dx / 2 + fase * 5, S / 2 + dy / 2 + folga]; tranca(p, curva([S / 2, S / 2], m, [S / 2 + dx, S / 2 + dy], 18), w, no); } };
};
export const PEN_R = 0.34;
/** peneira de palha vista de frente (r em unidades); ex = achatamento (1 = de frente) */
export const peneiraMao = (p: Pen, c: P2, r: number, ex = 1, giro = 0) => {
  const E = (k: number) => elipse(c[0], c[1], r * k * ex, r * k, 0, 360, giro);
  p.poly(E(1), "#a8713f", 7);
  // o mesmo trançado da peneira do prego e da que voa (textura `tramaTex`), com as duas travessas
  p.clip(E(0.86), () => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(rad(giro)); g.scale(ex, 1); g.drawImage(tramaTex().image as HTMLCanvasElement, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8); g.fillStyle = "rgba(96,62,28,0.16)"; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); for (const k of [22, 112]) { const a = rad(k + giro); p.stroke([[c[0] - Math.cos(a) * r * ex, c[1] - Math.sin(a) * r], [c[0] + Math.cos(a) * r * ex, c[1] + Math.sin(a) * r]], 5, "#5b3f22"); } });
  p.poly(E(0.86), null, 3.5);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, q = gira([c[0] + Math.cos(a) * r * 0.93 * ex, c[1] + Math.sin(a) * r * 0.93], rad(giro), c); p.dot(q[0], q[1], 4, "#5a3a22"); }
};
/** garrafa com o ventinho preso: c = meio do corpo, ang em graus, rolha 0 (fora) .. 1 (enfiada), fase do rodopio 0..7 */
export const garrafaMao = (p: Pen, c: P2, s: number, ang: number, rolha: number, fase: number) => {
  const G = (pts: P2[]) => pts.map((q) => gira([c[0] + q[0] * s, c[1] + q[1] * s], rad(ang), c));
  // mesma forma da garrafa do cenário (PERFIL_GARRAFA): corpo bojudo, ombro redondo, gargalo fino; vidro que deixa ver atrás
  const lado: P2[] = [[38, 78], [46, 72], [47, 62], [47, -34], [45, -42], [40, -52], [30, -61], [20, -68], [15, -76], [14, -98]], corpo: P2[] = [...lado, ...lado.map(([x, y]) => [-x, y] as P2).reverse()];
  if (rolha > 0) p.poly(G([[-11, -88], [11, -88], [14, -126 - 26 * (1 - rolha)], [-14, -126 - 26 * (1 - rolha)]]), "#c99a63", 4.5);
  p.poly(G(corpo), "rgba(176,222,208,0.5)", 6);
  p.clip(G(corpo), () => {
    // o mesmo vento de dentro da garrafa do s39: funil de poeira macio, fitas que afinam nas pontas e pó miúdo (antes eram arcos grossos, parecia arame)
    const e = p.g.getTransform().a, F = rad(fase * 45), eixo = (h: number) => 5 * h * Math.sin(F + h * 3.4), raio = (h: number) => 8 + 6 * h + 14 * h * h, yy = (h: number) => 66 - 98 * h;
    const funil = (k: number): P2[] => { const L: P2[] = [], R: P2[] = []; for (let i = 0; i <= 12; i++) { const h = i / 12, m = 1 + 0.12 * Math.sin(F + h * 9); L.push([eixo(h) - raio(h) * k * m, yy(h)]); R.push([eixo(h) + raio(h) * k * (2 - m), yy(h)]); } return [...L, ...R.reverse()]; };
    p.g.save(); p.g.filter = `blur(${(3.2 * s * e).toFixed(1)}px)`; p.poly(G(funil(1)), "rgba(226,196,146,0.85)", 0); p.poly(G(funil(0.5)), "rgba(168,128,92,0.5)", 0); p.g.restore();
    for (let i = 0; i < 6; i++) { const h = (i * 0.31 + fase / 8) % 1, a0 = rad(fase * 45 + i * 97), A: P2[] = [], B: P2[] = [];
      for (let j = 0; j <= 16; j++) { const u = j / 16, hh = Math.min(1, h * 0.92 + u * 0.1), a = a0 + u * 3.6, f = Math.max(0, Math.sin(a)), w = 2.7 * Math.sin(Math.PI * u) * (0.25 + 0.75 * f), x = eixo(hh) + Math.cos(a) * raio(hh) * 1.05, y = yy(hh) + Math.sin(a) * raio(hh) * 0.26; A.push([x, y - w]); B.push([x, y + w]); }
      p.poly(G([...A, ...B.reverse()]), `rgba(255,243,214,${(0.9 * Math.sin(Math.PI * Math.min(1, h * 0.9 + 0.08))).toFixed(2)})`, 0); }
    for (let i = 0; i < 20; i++) { const h = (i * 0.137 + fase * 0.125 * (1 + (i % 2))) % 1, a = F + i * 2.4, [q] = G([[eixo(h) + Math.cos(a) * raio(h) * (1.1 + 0.25 * (i % 3)), yy(h) + Math.sin(a) * 5]]); p.dot(q[0], q[1], (1.2 + 0.5 * (i % 3)) * s, i % 6 === 5 ? "#7d5a38" : "#fbe9c0"); }
    p.stroke(G([[-36, -26], [-37, 58]]), 6 * s, "rgba(240,255,250,0.9)"); p.stroke(G([[-7, -92], [-8, -72]]), 4 * s, "#eafaf2"); p.stroke(G([[37, 24], [36, 56]]), 3.4 * s, "rgba(240,255,250,0.8)");
  });
  p.poly(G(corpo), null, 6); p.poly(G([[-18, -106], [18, -106], [18, -95], [-18, -95]]), "#bfe2d4", 5);
};
/** a rolha na mão (s38): topo embaixo da palma, `ang` em graus */
export const rolhaMao = (p: Pen, d: P2, ang: number) => p.poly([[-14, 2], [14, 2], [11, 42], [-11, 42]].map((q) => gira([d[0] + q[0], d[1] + q[1]], rad(ang), d)), "#c99a63", 4.5);
/** braço de perto (s37): manga laranja entrando da esquerda e a mão escura dos bonecos, com dedos, empurrando o fundo da garrafa */
export const bracoZe = (p: Pen, aperto: number, pele = "#1f1524", manga = "#d6553a") => {
  p.poly([[-30, 34], [150, 64], [300, 86], [322, 128], [318, 196], [300, 214], [150, 216], [-30, 238]], manga, 9);
  p.clip([[-30, 34], [150, 64], [300, 86], [322, 128], [318, 196], [300, 214], [150, 216], [-30, 238]], () => { p.poly([[-30, 170], [330, 168], [330, 240], [-30, 260]], shade(manga, 0.72), 0); p.stroke([[70, 70], [96, 120], [88, 160]], 5, shade(manga, 0.6)); p.stroke([[190, 86], [206, 130], [196, 180]], 5, shade(manga, 0.6)); });
  p.poly([[294, 80], [330, 84], [338, 128], [334, 200], [296, 218], [306, 150]], shade(manga, 0.86), 8);
  p.poly([[326, 98], [372, 84], [430, 88], [462, 110], [470, 150], [456, 196], [410, 214], [352, 208], [328, 190]], pele, 9);
  for (let i = 0; i < 4; i++) { const y = 100 + i * 28; p.line([[430, y + 4], [478 + aperto * 5 - i * 3, y + 6], [500 + aperto * 6 - i * 5, y + 10]], i % 2 ? mix(pele, "#7b6790", 0.12) : pele, 22); }
  p.line([[384, 96], [430, 62 - aperto * 4], [472 + aperto * 6, 64]], pele, 25); p.stroke([[466 + aperto * 6, 58], [480 + aperto * 6, 60]], 4, "#54435f");
  p.stroke([[402, 128], [410, 160]], 4, "#54435f"); p.stroke([[352, 120], [348, 176]], 3.5, "#54435f");
};
