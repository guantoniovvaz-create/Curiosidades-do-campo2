// O menino antes da hora: só sombra, mãozinha, olhos e riso no escuro. NADA de gorro, brasa ou perna única aqui (regra do segredo).
import { Pen } from "../pisa/toon";
import { Sprite, V3, cl, mix, ramp } from "./contrato";
import { T } from "./trajetos";
import { P2, curva, doze, elipse, rad } from "./elenco_corpo";

const borrar = (p: Pen, n: number, fn: () => void) => { p.g.save(); p.g.filter = `blur(${(n * p.g.getTransform().a).toFixed(1)}px)`; fn(); p.g.restore(); };
/** encolhido, abraçado nos joelhos, queixo quase no joelho (cabe em 200 x 330, chão em 330) */
const encolhido = (p: Pen, cab: number, inc: number, col: string) => {
  const hy = 128 - cab;
  p.poly([...curva([44, 330], [2, 250], [52, 176], 12), ...curva([52, 176], [100, 150], [148, 176], 8), ...curva([148, 176], [198, 250], [156, 330], 12)], col, 0); p.poly(elipse(100, 318, 70, 20), col, 0);
  p.poly(elipse(100 + inc, hy, 80, 75), col, 0); for (let i = 0; i < 9; i++) { const a = rad(-172 + i * 20.5); p.dot(100 + inc + Math.cos(a) * 72, hy + Math.sin(a) * 68, 15, col); } // cabelo crespinho
};
const olhoAceso = (p: Pen, x: number, y: number, r: number, ab: number, dx: number, cor = "#ffd23c") => {
  const g = p.g, h = g.createRadialGradient(x, y, 0, x, y, r * 3.1); h.addColorStop(0, "rgba(255,190,50,0.55)"); h.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 3.1, 0, 7); g.fill();
  if (ab <= 0.12) { p.stroke([[x - r, y], [x + r, y]], r * 0.26, cor); return; }
  p.poly(elipse(x, y, r, r * 1.18 * ab), cor, 0); p.clip(elipse(x, y, r, r * 1.18 * ab), () => { p.poly(elipse(x - r * 0.1, y - r * 0.2, r * 0.8, r * 0.9), "#fff0a0", 0); p.poly(elipse(x + dx * r * 0.42, y, r * 0.42, r * 0.6), "#3a1c14", 0); p.dot(x + dx * r * 0.42 - r * 0.15, y - r * 0.24, r * 0.13, "#fffbe0"); });
};
const s04 = (t: number): Sprite[] => { // só a sombra dele na casca acesa do bambu
  const q = doze(t), cab = Math.round(6 + 7 * Math.sin((q - 3.7) * 5) + 14 * ramp(q, 4.12, 4.28) - 12 * ramp(q, 4.4, 4.5)), inc = Math.round(8 * Math.sin((q - 3.7) * 7.5));
  return [{ id: "vulto", key: `b${cab}|${inc}`, w: 260, h: 380, pe: [130, 366], un: 0.00098, pos: [0, 0.925, 0.121], opac: 0.62, aceso: true, sy: 1 + 0.025 * Math.sin(t * 5), draw: (p) => { p.g.translate(30, 34); borrar(p, 6, () => encolhido(p, cab, inc, "#4a1c08")); p.g.translate(-30, -34); } }];
};
const s06 = (t: number): Sprite[] => {
  const q = doze(t), ac = ramp(q, 6.02, 6.16), pc = (q > 6.42 && q < 6.52) || (q > 6.62 && q < 6.7), ab = q < 6.07 ? 0 : pc ? 0.1 : cl(0.35 + (q - 6.07) * 6), dx = q < 6.3 ? 0 : q < 6.62 ? -0.8 : 0.5, cab = Math.round(4 + 26 * ac), inc = q > 6.7 ? 6 : 0;
  return [{ id: "vulto", key: `o${cab}|${ab.toFixed(1)}|${dx}|${inc}`, w: 320, h: 420, pe: [160, 392], un: 0.00094, pos: [0, 0.925, 0.0], aceso: true, opac: 1, sy: 1 + 0.014 * Math.sin(t * 5), draw: (p) => { const g = p.g; g.save(); g.translate(60, 54);
    borrar(p, 5, () => encolhido(p, cab + 5, inc, "rgba(255,168,64,0.75)")); encolhido(p, cab, inc, "#23131c");
    const L = "#6e4022"; p.arc(100, 262, 40, 50, 196, 344, 4, L); p.stroke(curva([34, 214], [26, 274], [92, 284]), 4.5, L); p.stroke(curva([166, 214], [174, 274], [104, 290]), 4.5, L); p.stroke([[88, 276], [106, 296]], 4, L); // joelho e braços em volta
    p.arc(100 + inc, 128 - cab, 82, 77, 196, 258, 5, "#a8622c"); p.stroke(curva([26, 250], [22, 220], [40, 190]), 4, "#a8622c");
    if (q >= 6.07) for (const s of [-1, 1]) olhoAceso(p, 100 + inc + s * 30, 134 - cab, 18, ab, dx); g.restore(); } }];
};
/** sombra de criança na parede: de perfil para a esquerda, só cabeça, tronco e braço; embaixo ela se desfaz */
const sombraMenino = (p: Pen, inc: number, dedo: number, fase: number) => {
  const c = "#0e0b20", g = p.g; g.save(); g.translate(300, 620); g.rotate(rad(inc)); g.translate(-300, -620);
  p.poly(elipse(300, 220, 128, 122), c, 0); p.poly([[186, 236], [164, 262], [190, 272]], c, 0); for (let i = 0; i < 9; i++) { const a = rad(-165 + i * 19); p.dot(306 + Math.cos(a) * 118, 214 + Math.sin(a) * 114, 21, c); } // cabelo crespinho
  p.poly([[262, 320], [338, 320], [346, 372], [254, 372]], c, 0); p.poly(elipse(304, 500, 84, 158), c, 0);
  const s = Math.sin((fase / 8) * Math.PI * 2) * 60 * (1 - dedo), H: P2 = dedo > 0.5 ? [152, 292] : [196 - s, 560], E: P2 = dedo > 0.5 ? [158, 430] : [206 - s * 0.4, 480]; p.stroke(curva([272, 408], E, H), 40, c); p.dot(H[0], H[1], 28, c); if (dedo > 0.5) p.stroke([[H[0] + 2, H[1] - 4], [H[0] + 6, H[1] - 62]], 17, c);
  p.stroke(curva([340, 410], [410 + s * 0.4, 490], [396 + s, 570]), 38, c); p.dot(396 + s, 572, 26, c); g.restore();
  g.globalCompositeOperation = "destination-out"; const gr = g.createLinearGradient(0, 540, 0, 690); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, 540, 640, 300); g.globalCompositeOperation = "source-over";
};
const s11 = (t: number): Sprite[] => {
  const q = doze(t), a = ramp(t, 11.12, 11.86), b = ramp(t, 12.42, 12.84), x = mix(mix(0.62, -0.62, a), -2.5, Math.pow(b, 1.3)), anda = (t > 11.12 && t < 11.86) || t > 12.42, pulo = anda ? Math.abs(Math.sin((t - 11.12) * 9.4)) : 0;
  const inc = Math.round(anda ? -6 : -10 * ramp(q, 11.9, 12.05)), dedo = q > 12.08 && q < 12.42 ? 1 : 0, fase = anda ? Math.floor(q * 10) % 8 : 0;
  return [{ id: "sombra", key: `${inc}|${dedo}|${fase}`, w: 640, h: 700, pe: [300, 640], un: 0.00172, pos: [x, 0.72 + 0.07 * pulo, -2.4], rotY: 0, opac: 0.6 * ramp(t, 11.12, 11.3), aceso: true, sx: 1 - 0.05 * pulo, sy: 1 + 0.07 * pulo, draw: (p) => borrar(p, 3, () => sombraMenino(p, inc, dedo, fase)) }];
};
/** onde estão as três coisas em cima da mesa (cozinha.ts) e de que lado vem a mão */
const COISAS: { t: number; p: V3; de: P2; ang: number }[] = [{ t: T.dedal, p: [1.05, 0.85, 0.66], de: [-0.3, -0.3], ang: -48 }, { t: T.tesoura, p: [1.16, 0.865, 0.66], de: [0.03, -0.46], ang: -86 }, { t: T.chave, p: [1.275, 0.86, 0.66], de: [0.3, -0.3], ang: -132 }];
const maozinha = (p: Pen, fecha: boolean) => { // bracinho vindo da esquerda, mão gordinha de criança aberta ou agarrando
  const c = "#120d24"; p.poly([[-520, 92], [230, 112], [262, 122], [262, 170], [230, 176], [-520, 198]], c, 0); p.poly(elipse(300, 144, 56, 50), c, 0);
  if (fecha) { for (const [x, y] of [[344, 116], [354, 142], [346, 168], [326, 186]]) p.dot(x, y, 20, c); p.stroke([[290, 108], [326, 94]], 28, c); }
  else { for (const [x, y] of [[388, 92], [408, 126], [402, 162], [374, 194]]) p.stroke([[318, 132 + (y - 140) * 0.45], [x, y + 4]], 29, c); p.stroke(curva([284, 112], [294, 82], [324, 62]), 28, c); }
};
const s12 = (t: number): Sprite[] => {
  for (const c of COISAS) { const u = t - c.t; if (u < -0.2 || u > 0.2) continue; const k = u < 0 ? 1 - Math.pow(cl(-u / 0.2), 1.8) : 1 - Math.pow(cl((u - 0.03) / 0.17), 1.6), fecha = u > -0.02;
    return [{ id: "mao", key: fecha ? "f" : "a", w: 970, h: 260, pe: [830, 140], un: 0.00068, pos: [mix(c.p[0] + c.de[0], c.p[0], k), mix(c.p[1] + c.de[1], c.p[1], k), c.p[2]], rotZ: -rad(c.ang), aceso: true, opac: 0.86, draw: (p) => { p.g.translate(500, 0); borrar(p, 2.5, () => maozinha(p, fecha)); p.g.translate(-500, 0); } }]; }
  return [];
};
const s27 = (t: number): Sprite[] => {
  if (t < 29.56) return []; const q = doze(t), u = q - 29.58, pc = q > 29.98 && q < 30.08, ab = pc ? 0.1 : q > 30.14 ? 0.55 : Math.round(cl(0.12 + u * 6, 0, 1.12 - 0.12 * ramp(q, 29.75, 29.85)) * 8) / 8, dx = q < 29.8 ? 0 : q < 30.0 ? -0.8 : q < 30.16 ? 0.8 : 0;
  return [{ id: "olhos", key: `${ab}|${dx}`, w: 620, h: 360, pe: [310, 180], un: 0.0011, pos: [0.02 * Math.sin(t * 3), 1.22 + 0.02 * Math.sin(t * 6), -0.34], rotZ: 0.05 * Math.sin(t * 4) - (q > 30.14 ? 0.08 : 0), aceso: true, opac: ramp(t, 29.56, 29.64), draw: (p) => { for (const s of [-1, 1]) olhoAceso(p, 310 + s * 112, 180, 54, ab, dx); } }];
};
const s28 = (t: number): Sprite[] => {
  const q = doze(t), rindo = q >= 30.46, h = rindo ? Math.round(3 * Math.abs(Math.sin((q - 30.46) * 17))) / 3 : 0, larga = Math.round(ramp(q, 30.36, 30.5) * 4) / 4;
  return [{ id: "olhos", key: `r${h}|${larga}`, w: 760, h: 640, pe: [380, 260], un: 0.00098, pos: [0.012 * Math.sin(t * 41), 1.29 + (rindo ? 0.028 * Math.abs(Math.sin(t * 17)) : 0), -0.3], rotZ: 0.05 * Math.sin(t * 13), aceso: true, opac: 1, draw: (p) => {
    const g = p.g, h0 = g.createRadialGradient(380, 300, 40, 380, 300, 340); h0.addColorStop(0, "rgba(255,170,40,0.4)"); h0.addColorStop(1, "rgba(255,140,20,0)"); g.fillStyle = h0; g.fillRect(0, 0, 760, 640);
    for (const s of [-1, 1]) { p.arc(380 + s * 120, 214 + 8 * h, 58, 50 + 6 * h, 196, 344, 31, "#ffbe32"); p.arc(380 + s * 120, 214 + 8 * h, 58, 50 + 6 * h, 200, 340, 14, "#fff0a0"); }
    const w = 90 + 98 * larga, y = 338, f = 34 + 54 * larga * (0.45 + 0.55 * h), top: P2[] = curva([380 - w, y - 26], [380, y + 22], [380 + w, y - 26], 20), bot: P2[] = curva([380 + w, y - 26], [380, y + 22 + f * 1.25], [380 - w, y - 26], 20); // meia-lua do riso
    p.poly([...top, ...bot], "#ffc236", 0); g.save(); p.clip([...top, ...bot], () => { p.poly(elipse(380, y + 22 + f * 0.35, w * 0.62, f * 0.55), "#fff0a0", 0); }); g.restore(); } }];
};
export const vulto = (plano: string, t: number): Sprite[] => (plano === "s04" ? s04(t) : plano === "s06" ? s06(t) : plano === "s11" ? s11(t) : plano === "s12" ? s12(t) : plano === "s27" ? s27(t) : plano === "s28" ? s28(t) : []);
