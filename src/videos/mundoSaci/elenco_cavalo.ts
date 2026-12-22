// O cavalo do Zé, de lado, no mesmo traço dos bonecos (contorno ameixa, cor chapada com meia-sombra). Virado para a esquerda.
// Desenho 1600 x 1350, cascos em y 1310, x 850 = meio; 0,0017 m por unidade: focinho em x -1,39 m, crina de (-0,85, 1,9) a (-0,35, 1,46).
import { INK, Pen } from "../pisa/toon";
import { Sprite, V3, cl } from "./contrato";
import { P2, afina, curva, elipse, gira, rad } from "./elenco_corpo";
import { CRINA, CRINA_ESC, tranca } from "./elenco_coisas";

export type Cavalo = { rabo: number; orelha: number; lid: number; olho: P2; aceno: number; bal: number; masca: number; sob: number };
const PELO = "#c07a40", PELO_ESC = "#935428", CLARO = "#f4e6cf", CASCO = "#4a342c", FOC = "#dba27c";
const suave = (P: P2[], fecha = true, n = 7): P2[] => { const o: P2[] = [], L = P.length; for (let i = 0; i < (fecha ? L : L - 1); i++) { const q = (j: number) => P[fecha ? (j + L) % L : cl(j, 0, L - 1)], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const s = k / n, f = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * s + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * s * s + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * s * s * s); o.push([f(0), f(1)]); } } if (!fecha) o.push(P[L - 1]); return o; };
const TRONCO = suave([[455, 640], [505, 480], [640, 436], [820, 474], [990, 452], [1130, 440], [1240, 500], [1284, 620], [1262, 770], [1170, 846], [1010, 868], [820, 890], [640, 886], [510, 840], [452, 740]]);
const PESCOCO = suave([[452, 760], [436, 640], [404, 520], [372, 430], [330, 320], [336, 214], [396, 186], [470, 226], [560, 318], [650, 440], [660, 600], [580, 760]]);
const CABECA = suave([[352, 176], [276, 178], [214, 238], [150, 318], [82, 378], [38, 430], [34, 492], [70, 536], [140, 542], [214, 508], [300, 468], [378, 420], [416, 330], [404, 230]]);
const FOCINHO = suave([[112, 356], [60, 398], [30, 440], [30, 500], [70, 542], [142, 548], [176, 500], [170, 420]]);
const CRISTA: P2[] = suave([[392, 184], [470, 222], [560, 312], [650, 436]], false, 12);
const LACOS = ["#c23b2e", "#3f79bd", "#e0a22c"];
const sombraBaixo = (p: Pen, pts: P2[], y0: number, y1: number, a = 0.3) => p.clip(pts, () => { const g = p.g, gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0.35, "rgba(70,34,40,0)"); gr.addColorStop(1, `rgba(70,34,40,${a})`); g.fillStyle = gr; g.fillRect(0, y0, 1600, y1 - y0); });
const perna = (p: Pen, x: number, topo: number, tras: boolean, longe: boolean) => {
  const c = longe ? PELO_ESC : PELO, meia = longe ? "#cbb79c" : CLARO, w = tras ? 66 : 46;
  const P = suave(tras ? [[x - w, topo], [x + w * 0.9, topo - 20], [x + 58, topo + 130], [x + 44, topo + 220], [x + 40, 1130], [x + 30, 1262], [x - 34, 1262], [x - 30, 1130], [x - 20, topo + 230], [x - 58, topo + 130]] : [[x - w, topo], [x + w, topo], [x + 40, topo + 170], [x + 34, 1070], [x + 28, 1150], [x + 32, 1262], [x - 32, 1262], [x - 28, 1150], [x - 36, 1070], [x - 42, topo + 170]]);
  p.poly(P, c, 10); p.clip(P, () => { p.poly([[x - 90, 1150], [x - 20, 1138], [x + 20, 1158], [x + 90, 1142], [x + 90, 1300], [x - 90, 1300]], meia, 0); p.poly([[x + 12, topo], [x + 90, topo], [x + 90, 1300], [x + 12, 1300]], "rgba(70,34,40,0.16)", 0); }); p.poly(P, null, 10);
  p.poly([[x - 33, 1254], [x + 33, 1254], [x + 42, 1310], [x - 46, 1310]], CASCO, 9); p.stroke([[x - 32, 1272], [x + 8, 1272]], 4, "#7a5a4c");
};
export const desenhaCavalo = (p: Pen, c: Cavalo) => {
  // rabo: comprido, cor de creme, varre de um lado para o outro
  const s = Math.sin((c.rabo / 12) * Math.PI * 2), s2 = Math.sin((c.rabo / 12) * Math.PI * 2 - 1.1);
  const R0 = suave([[1246, 486], [1316, 500 - 8 * s], [1372 + 26 * s, 610], [1396 + 58 * s, 760], [1390 + 92 * s2, 900], [1360 + 118 * s2, 1018], [1330 + 104 * s2, 930], [1300 + 70 * s2, 960], [1310 + 40 * s, 780], [1290 + 14 * s, 640], [1256, 560]]);
  p.poly(R0, CRINA, 10); p.clip(R0, () => { for (const k of [0, 1, 2]) p.stroke(curva([1284 + k * 22, 520], [1330 + k * 22 + 44 * s, 720], [1322 + k * 22 + 96 * s2, 960], 16), 5, CRINA_ESC); });
  perna(p, 598, 770, false, true); perna(p, 1080, 760, true, true);
  p.poly(TRONCO, PELO, 10); sombraBaixo(p, TRONCO, 436, 900, 0.42);
  p.clip(TRONCO, () => { p.poly(elipse(1140, 560, 90, 60, 0, 360, -14), "rgba(255,226,180,0.16)", 0); p.poly(elipse(800, 520, 170, 34, 0, 360, 4), "rgba(255,226,180,0.13)", 0); });
  p.stroke(curva([1100, 640], [1062, 740], [1098, 836]), 5, PELO_ESC);
  perna(p, 522, 760, false, false); perna(p, 1186, 748, true, false);
  p.poly(PESCOCO, PELO, 10); sombraBaixo(p, PESCOCO, 300, 860, 0.3);
  p.clip(TRONCO, () => p.poly(elipse(560, 690, 122, 118), PELO, 0)); p.stroke(curva([470, 640], [500, 760], [588, 812]), 5, PELO_ESC); // o pescoço emenda no peito
  // cabeça: gira na nuca
  const g = p.g; g.save(); g.translate(384, 330); g.rotate(rad(c.aceno)); g.translate(-384, -330);
  const orelha = (x: number, y: number, a: number, longe: boolean) => { const G = (q: P2[]) => q.map((v) => gira(v, rad(a), [x, y])); p.poly(G(suave([[x - 28, y + 14], [x - 34, y - 46], [x - 6, y - 112], [x + 26, y - 50], [x + 26, y + 14]])), longe ? PELO_ESC : PELO, 9); if (!longe) p.poly(G(suave([[x - 14, y], [x - 18, y - 42], [x - 4, y - 84], [x + 12, y - 44], [x + 10, y]])), "#e9b79a", 0); };
  orelha(318, 186, -16 - c.orelha * 0.4, true);
  p.poly(CABECA, PELO, 10); sombraBaixo(p, CABECA, 260, 560, 0.24);
  p.clip(CABECA, () => p.poly(suave([[262, 176], [220, 236], [156, 318], [92, 382], [60, 420], [96, 428], [170, 372], [232, 296], [284, 220]]), CLARO, 0)); // frente aberta
  p.clip(CABECA, () => p.poly(FOCINHO, FOC, 0)); p.poly(CABECA, null, 10);
  orelha(368, 192, c.orelha, false);
  const m = c.masca; // boca mastigando, com um capim no canto
  p.poly(suave([[52 + 6 * m, 518], [96, 528 + 10 * m], [150, 520 + 6 * m], [146, 552 + 14 * m], [96, 562 + 16 * m], [58 + 4 * m, 546 + 10 * m]]), FOC, 8);
  p.stroke(curva([46, 508], [104, 530 + 6 * m], [172, 494]), 7); p.stroke(curva([164, 482], [178, 492], [178, 506]), 5);
  p.stroke(curva([76, 522 + 4 * m], [16, 540 + 14 * m], [-22 + 90, 598 + 10 * m]), 9, INK); p.stroke(curva([76, 522 + 4 * m], [16, 540 + 14 * m], [-22 + 90, 598 + 10 * m]), 4.5, "#c9c25a");
  p.poly(elipse(66, 444, 11, 17, 0, 360, 28), "#5a2c28", 0); p.arc(68, 440, 19, 24, 200, 330, 4.5, PELO_ESC);
  // olho grande e manso; o branco aparece quando ele olha de rabo de olho
  const ex = 262, ey = 300, rx = 27, ry = 34;
  if (c.lid >= 1) { p.arc(ex, ey - 4, 27, 15, 15, 165, 8); for (const k of [-16, 0, 16]) p.stroke([[ex + k, ey + 11 - Math.abs(k) * 0.3], [ex + k * 1.3, ey + 22 - Math.abs(k) * 0.3]], 4.5); }
  else {
    p.poly(elipse(ex, ey, rx, ry), "#fffaf0", 6); p.clip(elipse(ex, ey, rx, ry), () => { p.poly(elipse(ex + c.olho[0] * 11, ey + 3 + c.olho[1] * 10, 19, 25), INK, 0); p.dot(ex + c.olho[0] * 11 - 6, ey - 7 + c.olho[1] * 10, 6, "#ffffff"); if (c.lid > 0) { p.poly([[ex - 40, ey - 50], [ex + 40, ey - 50], [ex + 40, ey - 34 + 68 * c.lid], [ex - 40, ey - 38 + 68 * c.lid]], PELO, 0); p.stroke([[ex - 40, ey - 38 + 68 * c.lid], [ex + 40, ey - 34 + 68 * c.lid]], 7); } });
    p.poly(elipse(ex, ey, rx, ry), null, 6); p.stroke([[ex + 24, ey - 16], [ex + 38, ey - 26]], 5); p.stroke([[ex + 27, ey - 4], [ex + 42, ey - 9]], 5);
  }
  afina(p, [ex - 26, ey - 52 - c.sob], [ex + 26, ey - 58 - c.sob * 0.3], 10, 5, PELO_ESC);
  p.stroke(curva([352, 440], [396, 400], [404, 342]), 5, PELO_ESC);
  tranca(p, curva([350, 178], [306, 214], [300 + c.bal * 8, 262 + 66]), 31, true, LACOS[2]); // topete também virou trança
  g.restore();
  // a crina inteira em tranças finas e firmes, da nuca à cernelha
  const N = 9; for (let i = N - 1; i >= 0; i--) { const q = CRISTA[Math.round((i / (N - 1)) * (CRISTA.length - 1) * 0.97)], L = 196 + 26 * Math.sin(i * 2.3) + i * 5, b = c.bal * (9 + (i % 3) * 5); tranca(p, curva([q[0] + 2, q[1] + 4], [q[0] + 20 + b * 0.4, q[1] + L * 0.5], [q[0] + 6 + b, q[1] + L], 18), 32, true, LACOS[i % 3]); }
  for (let i = 0; i < N; i++) { const q = CRISTA[Math.round((i / (N - 1)) * (CRISTA.length - 1) * 0.97)]; p.poly(elipse(q[0], q[1] - 2, 25, 17, 0, 360, 38), CRINA, 6); p.arc(q[0] + 2, q[1], 13, 7, 200, 330, 3, CRINA_ESC); }
};
const nove = (t: number) => Math.floor(t * 9 + 1e-6) / 9;
/** estado do cavalo no segundo t de cada plano: manso, mastigando, nem liga para ninguém */
const estado = (plano: string, t: number): Cavalo => {
  const q = nove(t), c: Cavalo = { rabo: Math.floor(q * 7) % 12, orelha: 6, lid: 0.18, olho: [-0.4, 0], aceno: 0, bal: 0, masca: Math.round(cl(0.5 + 0.5 * Math.sin(q * 9)) * 3) / 3, sob: 0 };
  const orelhada = (a: number) => (q >= a && q < a + 0.36 ? [22, -12, 16, 6][Math.min(3, Math.floor((q - a) * 9))] : 0);
  if (plano === "s17") { c.orelha += orelhada(18.1) + orelhada(18.9); c.aceno = Math.round(3 * Math.sin((q - 17.7) * 2.6)); c.bal = Math.round(2 * Math.sin(q * 5)) / 2; if (q > 18.45 && q < 18.6) c.lid = 1; if (q > 18.85) { c.olho = [0.7, 0.1]; c.sob = 6; } }
  else if (plano === "s18") { c.bal = Math.round(2 * Math.sin(q * 4)) / 2; c.orelha += orelhada(19.45); if (q > 19.75) { c.olho = [0.9, 0.1]; c.lid = 0.3; c.sob = 10; } if (q > 20.3 && q < 20.42) c.lid = 1; if (q > 20.42) { c.lid = 0.38; c.masca = 0; } }
  else if (plano === "s19") { c.lid = 0.42; c.olho = [-0.5, 0]; c.bal = Math.floor(q * 5) % 2 ? 0.5 : -0.5; c.aceno = Math.round(1.5 * Math.sin(q * 6)); if (q > 21.2 && q < 21.34) c.lid = 1; if (q > 21.55) { c.olho = [0.9, 0.3]; c.lid = 0.34; c.sob = 12; } }
  else if (plano === "s23") { const n = q < 25.9 ? 0 : Math.sin(cl((q - 25.9) / 0.44) * Math.PI) + Math.sin(cl((q - 26.0 - 0.44 * 0.7) / 0.3) * Math.PI) * 0.7; c.aceno = -Math.round(15 * n); c.olho = q > 25.55 ? [-0.9, 0.2] : [0.3, 0]; c.lid = 0.22; c.sob = q > 25.55 ? 8 : 0; c.bal = Math.round(2 * n) / 2; if (q > 25.72 && q < 25.84) c.lid = 1; }
  else if (((q * 0.43) % 1.3) < 0.08) c.lid = 1;
  return c;
};
export const cavalo = (plano: string, t: number, dx = 0): Sprite[] => {
  const c = estado(plano, t), key = JSON.stringify(c), pos: V3 = [dx, 0, -0.4], respira = 1 + 0.008 * Math.sin(t * 2.2), perto = plano === "s18" || plano === "s23" || plano === "s22";
  if (perto) return [{ id: "cavaloperto", key, w: 880, h: 960, pe: [850 + 30, 1310 + 60], un: 0.0017, pos, sy: respira, draw: (p) => { p.g.save(); p.g.translate(30, 60); desenhaCavalo(p, c); p.g.restore(); } }]; // recorte da frente do cavalo, em letra grande
  return [{ id: "cavalo", key, w: 1600, h: 1350, pe: [850, 1310], un: 0.0017, pos, sy: respira, sombra: 0.95, draw: (p) => desenhaCavalo(p, c) }];
};
