// OS SACOS, desenhados a partir das fotos do dono (public/bergvann/produtos/trinador_mz.jpg e trinador_k_max.jpg). Só o nome e o peso são letra de
// verdade; o resto do rótulo é risquinho (nada de registro, dose ou composição). Folha de 640 x 960; (0,0) = meio da base do saco.
import { INK, Pen, mix } from "../pisa/toon";
import { P2, curva, rad } from "../mundoSaci/elenco_corpo";
import { suave } from "../mundoBoi/elenco_bichos";
import { GENTE, Sprite, V3, rnd } from "./elenco_util";

const VINHO = "#7d1243", ROSA = "#d3265f", ROSA2 = "#ecaebf", MAG = "#a3195a", MAG2 = "#7f1247", FONTE = "NunitoBlack, DejaVu Sans, sans-serif";
export const SACO = 1.5; // altura / largura
const SIL: P2[] = suave([[-296, -4], [-306, -60], [-318, -240], [-314, -480], [-316, -720], [-300, -890], [-302, -952], [-150, -946], [0, -954], [150, -946], [302, -952], [300, -890], [316, -720], [314, -480], [318, -240], [306, -60], [296, -4], [150, -10], [0, -2], [-150, -10]], true, 5);
const risquinhos = (g: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, cor: string, sem: number, passo = 20) => { g.fillStyle = cor; for (let i = 0; i < n; i++) { let q = x; const fim = x + w * (0.62 + 0.38 * rnd(i + sem)); let k = 0; while (q < fim) { const l = 18 + 44 * rnd(i * 7 + k + sem); g.fillRect(q, y + i * passo, Math.min(l, fim - q), 7); q += l + 9; k++; } } };
const texto = (g: CanvasRenderingContext2D, s: string, x: number, y: number, tam: number, cor: string, larg: number, contorno?: [string, number], eixo: CanvasTextAlign = "center") => { let f = tam; g.textAlign = eixo; g.textBaseline = "alphabetic"; g.font = `900 ${f}px ${FONTE}`; while (g.measureText(s).width > larg && f > 10) { f -= 2; g.font = `900 ${f}px ${FONTE}`; } g.lineJoin = "round"; if (contorno) { g.strokeStyle = contorno[0]; g.lineWidth = contorno[1]; g.strokeText(s, x, y); } g.fillStyle = cor; g.fillText(s, x, y); return f; };
/** letras em arco: cada letra gira em volta de um centro lá embaixo */
const arco = (g: CanvasRenderingContext2D, s: string, y: number, tam: number, R: number, larg: number, corte: number) => {
  g.font = `900 ${tam}px ${FONTE}`; const w = [...s].map((c) => g.measureText(c).width + 4), W = w.reduce((a, b) => a + b, 0), k = larg / W;
  for (const passe of [0, 1]) { let a = -W / 2; [...s].forEach((c, i) => { const z = ((a + w[i] / 2) * k) / R; a += w[i]; g.save(); g.translate(Math.sin(z) * R, y + R - Math.cos(z) * R); g.rotate(z); g.transform(k, 0, -0.14 * k, k, 0, 0); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; if (!passe) { g.lineWidth = corte / k; g.strokeStyle = "#140a12"; g.strokeText(c, 0, 0); } else { g.fillStyle = "#ffffff"; g.fillText(c, 0, 0); } g.restore(); }); }
};
const base = (p: Pen, x: number, y: number, w: number, ang: number, fn: (g: CanvasRenderingContext2D, e: number) => void, cor: string, dobra: string) => {
  const g = p.g, e = w / 640; g.save(); g.translate(x, y); g.rotate(rad(ang)); g.scale(e, e);
  p.poly(SIL, cor, 0); p.clip(SIL, () => {
    fn(g, e);
    // volume: beira de sombra à direita, luz à esquerda, vincos do plástico e a solda de cima e de baixo
    const gr = g.createLinearGradient(-320, 0, 320, 0); gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(0.16, "rgba(255,255,255,0)"); gr.addColorStop(0.72, "rgba(40,10,40,0)"); gr.addColorStop(1, "rgba(40,10,40,0.3)"); g.fillStyle = gr; g.fillRect(-340, -970, 680, 980);
    for (const [a, b, c] of [[[-300, -700], [-272, -640], [-296, -560]], [[300, -420], [270, -360], [298, -280]], [[-300, -220], [-262, -170], [-292, -90]], [[210, -930], [226, -890], [204, -850]], [[-190, -20], [-172, -58], [-196, -96]]] as [P2, P2, P2][]) p.stroke(curva(a, b, c), 7, dobra);
    for (const yy of [-918, -34]) { p.stroke([[-330, yy], [330, yy]], 5, dobra); }
  });
  p.poly(SIL, null, 9 / e); g.restore();
};
export const sacoMZ = (p: Pen, x: number, y: number, w: number, ang = 0) => base(p, x, y, w, ang, (g) => {
  // moldura cor de vinho com o topo em curva
  g.fillStyle = VINHO; g.fillRect(-262, -900, 524, 848);
  const J = suave([[-226, -800], [-60, -812], [90, -752], [226, -812], [226, -90], [-226, -90]], true, 6); void J;
  g.beginPath(); g.moveTo(-226, -86); g.lineTo(-226, -800); g.bezierCurveTo(-90, -806, 60, -720, 226, -806); g.lineTo(226, -86); g.closePath(); g.fillStyle = "#fbf8f4"; g.fill();
  // bolinhas cor-de-rosa no canto de cima
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = 212 - i * 38 - (j % 2) * 16, z = -806 + j * 34 + i * 3, r = 13 - i * 1.7 - j * 1.1; if (r > 2.5) p.dot(q, z, r, i + j < 2 ? "#f07a9c" : ROSA); }
  // selo e nome
  g.fillStyle = VINHO; g.beginPath(); g.roundRect(-204, -762, 172, 34, 17); g.fill(); g.fillStyle = "#ffffff"; g.fillRect(-188, -748, 140, 6);
  texto(g, "Trinador", 0, -590, 150, "#17121a", 428);
  texto(g, "MZ", 0, -412, 214, VINHO, 400);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const a = rad(120 + i * 15), r = 50 + j * 15; p.dot(-158 + Math.cos(a) * r, -482 + Math.sin(a) * r, 5 - j * 0.9, ROSA); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const a = rad(-60 + i * 15), r = 50 + j * 15; p.dot(158 + Math.cos(a) * r, -482 + Math.sin(a) * r, 5 - j * 0.9, ROSA); }
  risquinhos(g, -204, -368, 410, 4, "rgba(40,30,50,0.5)", 3); risquinhos(g, -204, -276, 320, 3, "rgba(40,30,50,0.34)", 11);
  // faixa do pé
  g.fillStyle = ROSA; g.fillRect(-204, -204, 250, 98); g.fillStyle = ROSA2; g.fillRect(46, -204, 160, 98);
  for (let i = 0; i < 3; i++) { const q = -160 + i * 78; p.dot(q, -155, 27, i === 1 ? "#ffffff" : ROSA); g.beginPath(); g.arc(q, -155, 27, 0, 6.283); g.lineWidth = 5; g.strokeStyle = "#ffffff"; g.stroke(); p.stroke([[q, -138], [q, -166]], 5, i === 1 ? VINHO : "#ffffff"); p.stroke(curva([q, -152], [q - 9, -160], [q - 13, -170]), 5, i === 1 ? VINHO : "#ffffff"); p.stroke(curva([q, -152], [q + 9, -160], [q + 13, -170]), 5, i === 1 ? VINHO : "#ffffff"); }
  g.beginPath(); g.arc(128, -155, 45, 0, 6.283); g.fillStyle = "#17121a"; g.fill(); texto(g, "10 kg", 128, -143, 34, "#ffffff", 78);
}, "#f4f1ec", "rgba(70,40,70,0.24)");
export const sacoKMAX = (p: Pen, x: number, y: number, w: number, ang = 0) => base(p, x, y, w, ang, (g) => {
  const gr = g.createLinearGradient(-200, -960, 300, 0); gr.addColorStop(0, "#b8246a"); gr.addColorStop(0.5, MAG); gr.addColorStop(1, MAG2); g.fillStyle = gr; g.fillRect(-340, -970, 680, 980);
  for (let i = 0; i < 70; i++) p.dot(-250 + 560 * rnd(i), -930 + 900 * rnd(i + 90), 2.4, "rgba(255,190,220,0.5)");
  // lateral branca curva, à esquerda
  g.beginPath(); g.moveTo(-340, -900); g.quadraticCurveTo(-268, -880, -232, -690); g.quadraticCurveTo(-186, -430, -262, -190); g.quadraticCurveTo(-292, -90, -340, -60); g.closePath(); g.fillStyle = "#f6f2ec"; g.fill(); g.lineWidth = 6; g.strokeStyle = "rgba(60,10,40,0.45)"; g.stroke();
  g.save(); g.translate(-254, -462); g.rotate(rad(90)); texto(g, "TRINADOR K MAX", 0, 0, 36, "#17121a", 330); g.restore();
  arco(g, "TRINADOR", -690, 118, 1250, 452, 30); arco(g, "K MAX", -520, 176, 1150, 424, 34);
  g.save(); g.transform(1, 0, -0.16, 1, 0, 0); texto(g, "10 KG", -270, -414, 76, "#ffffff", 210, undefined, "left"); g.restore(); p.stroke([[70, -430], [262, -430]], 5, "#ffffff");
  risquinhos(g, -150, -370, 410, 5, "rgba(255,255,255,0.62)", 5); risquinhos(g, -160, -258, 380, 3, "rgba(255,255,255,0.42)", 21);
  p.stroke([[-190, -172], [250, -172]], 4, "#ffffff"); g.fillStyle = "#ffffff"; g.fillRect(168, -150, 78, 78); for (const s of [-1, 1]) p.poly(suave([[207, -84], [207 + s * 26, -104], [207 + s * 24, -134], [207 + s * 4, -112]]), MAG, 0);
  risquinhos(g, -60, -128, 200, 2, "rgba(255,255,255,0.55)", 33, 24);
}, MAG, "rgba(255,210,235,0.3)");
void mix; void INK;
/** o saco sozinho num cartão. `pos` = meio da base; w = largura em metros. O desenho mora na metade de baixo da folha (o sombreado muda na altura 0,57) */
export const saco = (id: string, qual: "mz" | "kmax", pos: V3, w: number, o: { rotZ?: number; sx?: number; sy?: number; rotY?: number; sombra?: number } = {}): Sprite => ({ id, key: `sc${qual}`, w: 700, h: 1800, pe: [350, 1770], un: w / 640, pos, sombra: 0, ...o, draw: (p) => (qual === "mz" ? sacoMZ : sacoKMAX)(p, 350, 1770, 640) });
void GENTE;
