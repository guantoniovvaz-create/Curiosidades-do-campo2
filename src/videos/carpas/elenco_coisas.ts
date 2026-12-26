// OBJETOS e MIÚDOS do elenco: feixe de capim (na mão, no ombro e no ar), folha na boca do peixe, copo de água verde, pulgas-d'água,
// minhoca, sapinho e a vaca que brota atrás da cerca.
import { INK, Pen, mix, mul, shade } from "../pisa/toon";
import { P2, afina, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { luzCima, sombraBaixo, suave, tubo } from "../mundoBoi/elenco_bichos";
import { Focinho } from "./elenco_peixe";
import { Sprite, V3, cl } from "./contrato";

const T2 = Math.PI * 2, ao = (i: number, k = 1) => { const x = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return x - Math.floor(x); };
export const CAPIM_COR = ["#4f8f26", "#69ad30", "#86c63f", "#3d7a22", "#a4d650"], CORDA = "#d9b26a";
/** uma folha comprida de capim por uma linha: grossa no meio, fina na ponta, nervura clara */
export const folha = (p: Pen, c: P2[], w: number, cor: string, ol = 5) => { const f = tubo(c, (z) => w * Math.pow(Math.sin(Math.PI * (0.1 + 0.88 * z)), 0.7) + 1.5, false); p.poly(f, cor, ol); p.stroke(c.slice(1, -2), Math.max(1.6, w * 0.13), mix(cor, "#f2ffc0", 0.55)); };

// ---------------- feixe: meio em (0,0), deitado no eixo x, ~`L` de comprimento
export const feixe2d = (p: Pen, L: number, bal = 0, esc = 1) => {
  const n = 46, g = p.g; g.save(); g.scale(esc, esc);
  for (const passo of [0, 1, 2]) for (let i = 0; i < n; i++) {
    if (i % 3 !== passo) continue; const s = i % 2 ? 1 : -1, y0 = -38 + 76 * ao(i, 2), l = L * (0.4 + 0.13 * ao(i, 3)), ab = (y0 * 1.5 + 60 * (ao(i, 4) - 0.5)), cai = 26 + 60 * ao(i, 5) + bal * 34 * (0.5 + ao(i, 6)) * s;
    folha(p, curva([-s * 40, y0 * 0.8], [s * l * 0.5, y0 + ab * 0.42 - 12], [s * l, y0 + ab + cai * 0.6], 12), 19 + 9 * ao(i, 7), CAPIM_COR[(i * 7 + passo) % 5], 5.5);
  }
  // barriga do feixe e a corda
  const m = suave([[-52, -46], [0, -54], [52, -46], [58, 0], [52, 46], [0, 54], [-52, 46], [-58, 0]]); p.clip(m, () => { for (let i = 0; i < 9; i++) folha(p, [[-90, -42 + i * 10.5], [0, -46 + i * 11.5], [90, -42 + i * 10.5]], 14, CAPIM_COR[i % 5], 3.5); });
  for (const x of [-13, 5]) { p.stroke(curva([x, -56], [x + 12, 0], [x, 56]), 24); p.stroke(curva([x, -56], [x + 12, 0], [x, 56]), 14, CORDA); for (let k = 0; k < 9; k++) { const y = -46 + k * 11.5, X = x + 12 * (1 - (y / 56) ** 2); p.stroke([[X - 5, y - 4], [X + 5, y + 3]], 2.6, "#9a7434"); } }
  p.stroke(curva([4, 40], [30, 66], [20, 92]), 13); p.stroke(curva([4, 40], [30, 66], [20, 92]), 6.5, CORDA); p.stroke(curva([4, 40], [-16, 70], [-22, 84]), 13); p.stroke(curva([4, 40], [-16, 70], [-22, 84]), 6.5, CORDA);
  g.restore();
};
/** feixe solto (no ar): `pos` = meio dele */
export const feixeSprite = (id: string, pos: V3, un: number, rotZ: number, bal: number, extra: Partial<Sprite> = {}): Sprite => { const b = Math.round(bal * 4) / 4; return { id, key: `fx|${b}`, w: 760, h: 420, pe: [380, 210], un, pos, rotZ, sombra: 0, draw: (p) => { p.g.save(); p.g.translate(380, 210); feixe2d(p, 640, b); p.g.restore(); }, ...extra }; };
/** folhinhas que se soltam */
export const lascas = (id: string, pos: V3, un: number, k: number, sem: number, n = 7): Sprite => { const q = Math.round(k * 14) / 14; return { id, key: `la|${q}|${sem}|${n}`, w: 700, h: 700, pe: [350, 350], un, pos, sombra: 0, draw: (p) => { for (let i = 0; i < n; i++) { const a = ao(i, sem) * T2, r = (60 + 250 * ao(i, sem + 1)) * (1 - Math.pow(1 - q, 2)), x = 350 + Math.cos(a) * r, y = 350 + Math.sin(a) * r * 0.7 + 150 * q * q, b = a + q * 5 * (i % 2 ? 1 : -1), l = 26 + 22 * ao(i, sem + 2); folha(p, curva([x - Math.cos(b) * l, y - Math.sin(b) * l], [x + 8 * Math.sin(b), y - 8 * Math.cos(b)], [x + Math.cos(b) * l, y + Math.sin(b) * l], 8), 14, CAPIM_COR[i % 5], 4.5); } } }; };

/** folha presa na boca do peixe (dentro do cartão dele). `longe` = a outra ponta, em unidades da boca; `estica` 0 = bamba, 1 = retesada; `chega` = quanto dela já entrou (0..1) */
export const folhaNaBoca = (p: Pen, m: Focinho, longe: P2, o: { estica?: number; w?: number; cor?: string; ond?: number; dentro?: number } = {}) => {
  const { estica = 0, w = 30, cor = CAPIM_COR[1], ond = 0, dentro = 46 } = o, a: P2 = [m.c[0] - m.f[0] * dentro, m.c[1] - m.f[1] * dentro], b = longe, d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1), fl = (1 - estica) * d * 0.24;
  const c: P2[] = []; for (let i = 0; i <= 18; i++) { const k = i / 18, s = Math.sin(Math.PI * k) * fl + Math.sin(k * 9 + ond * T2) * 9 * (1 - estica) * k; c.push([a[0] + (b[0] - a[0]) * k + nx * s, a[1] + (b[1] - a[1]) * k + ny * s]); }
  const f = tubo(c, (z) => w * (0.62 + 0.38 * Math.sin(Math.PI * (0.2 + 0.6 * z))) * (z > 0.8 ? 1 - 0.55 * ((z - 0.8) / 0.2) : 1), false); p.poly(f, cor, 7); p.stroke(c.slice(1, -1), w * 0.14, mix(cor, "#f2ffc0", 0.55)); p.stroke(c.slice(1, -1).map(([x, y]) => [x + nx * w * 0.24, y + ny * w * 0.24] as P2), w * 0.12, shade(cor, 0.76));
};

// ---------------- copo de vidro com água verde: base em (0,0), boca para cima; `n` = nível 0..1, `gi` = giro das bolinhas
export const copo = (p: Pen, H: number, n: number, gi: number, incl = 0) => {
  const a = H * 0.33, b = H * 0.42, g = p.g, y = (k: number) => -H * k, lado = (k: number) => a + (b - a) * k, yb = -H * 0.07, V: P2[] = [[-a, 0], ...curva([-a, 0], [0, H * 0.05], [a, 0]), [b, -H], ...curva([b, -H], [0, -H * 1.06], [-b, -H])];
  p.poly(V, "#eafcf4", 0);
  if (n > 0) {
    const yn = y(0.07 + 0.83 * n), ln = lado(0.07 + 0.83 * n) - 5, t = Math.tan(rad(incl)) * ln, A: P2[] = [[-a + 7, yb], ...curva([-a + 7, yb], [0, yb + H * 0.045], [a - 7, yb]), [ln, yn + t], ...curva([ln, yn + t], [0, yn + H * 0.045], [-ln, yn - t])];
    p.poly(A, "#7fce2f", 0); p.clip(A, () => { const gr = g.createRadialGradient(-a * 0.2, yn * 0.55, 6, 0, yn * 0.5, H * 0.72); gr.addColorStop(0, "#e6ff7a"); gr.addColorStop(0.45, "#a2e23c"); gr.addColorStop(1, "#4f9e22"); g.fillStyle = gr; g.fillRect(-b, -H * 1.1, 2 * b, H * 1.2); for (let i = 0; i < 34; i++) { const k = (ao(i, 2) + gi * (i % 3 ? 0.12 : 0.2)) % 1, x = (ao(i, 1) * 2 - 1) * a * 0.96 + 6 * Math.sin(gi * T2 + i), r = H * (0.008 + 0.022 * ao(i, 3) ** 2); p.dot(x, yb + (yn - yb) * k, r * 1.35, "rgba(46,104,22,0.85)"); p.dot(x, yb + (yn - yb) * k, r, i % 3 ? "#d8ff6a" : "#6fc42c"); p.dot(x - r * 0.3, yb + (yn - yb) * k - r * 0.3, r * 0.35, "#ffffff"); } });
    p.poly(elipse(0, yn, ln, H * 0.045, 0, 360, incl), "#c4f25e", 3.5);
  }
  p.poly(elipse(0, -H, b, H * 0.055), null, H * 0.028); p.path(V, true); g.lineWidth = H * 0.038; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  p.stroke([[-b * 0.68, -H * 0.86], [-a * 0.7, -H * 0.2]], H * 0.045, "rgba(255,255,255,0.8)"); p.stroke([[b * 0.72, -H * 0.8], [b * 0.66, -H * 0.55]], H * 0.03, "rgba(255,255,255,0.6)");
};

// ---------------- pulga-d'água: corpo de gota transparente, um olhão, dois bracinhos ramificados. 260 x 320, meio do corpo em (130, 190)
export const pulga = (id: string, o: { bate: number; olha: P2; medo?: boolean; ovo?: boolean; cor?: number }, pos: V3, un: number, rotZ = 0, extra: Partial<Sprite> = {}): Sprite => {
  const b = Math.round(o.bate * 6) / 6, ol = o.olha.map((v) => Math.round(v * 4) / 4) as P2;
  return { id, key: `pg|${b}|${ol}|${o.medo ? 1 : 0}|${o.ovo ? 1 : 0}|${o.cor ?? 0}`, w: 300, h: 380, pe: [150, 215], un, pos, rotZ, sombra: 0, draw: (p) => {
    const g = p.g; g.save(); g.translate(150, 215); const C = [["#ffe6c4", "#f2a85e"], ["#ffd9d2", "#ee8f86"], ["#fdf0b8", "#e6bb4a"]][o.cor ?? 0];
    const braco = (s: number) => { const a = rad(-62 + 78 * b), q = (r: number, d: number): P2 => [s * (26 + Math.cos(a + d) * r), -52 + Math.sin(a + d) * r], e = q(64, 0); p.stroke([[s * 22, -50], e], 15); p.stroke([[s * 22, -50], e], 7, C[1]); for (const d of [-0.62, -0.12, 0.4]) { const f: P2 = [e[0] + s * Math.cos(a + d) * 42, e[1] + Math.sin(a + d) * 42]; p.stroke([e, f], 9.5); p.stroke([e, f], 4, C[1]); for (const z of [0.55, 1]) { const m: P2 = [e[0] + (f[0] - e[0]) * z, e[1] + (f[1] - e[1]) * z]; p.stroke([m, [m[0] + s * Math.cos(a + d + 0.7) * 15, m[1] + Math.sin(a + d + 0.7) * 15]], 3.4); } } };
    braco(-1); braco(1);
    // espinho do rabo e casca
    p.poly([[-9, 84], [9, 84], [3, 142], [-1, 142]], C[0], 7);
    const K = suave([[0, -92], [48, -76], [72, -20], [68, 42], [34, 88], [0, 100], [-34, 88], [-68, 42], [-72, -20], [-48, -76]]); p.poly(K, C[0], 9); luzCima(p, K, [-20, -10], 96, "rgba(255,255,255,0.85)"); sombraBaixo(p, K, -20, 110, 0.22, "190,90,40");
    p.clip(K, () => { p.stroke(curva([6, -34], [30, 22], [2, 74], 14), 17, "rgba(96,168,52,0.85)"); p.stroke(curva([6, -34], [30, 22], [2, 74], 14), 7, "#b4e35a"); if (o.ovo) for (const [x, y] of [[-34, 14], [-22, 40], [-42, 44], [-14, 62]]) { p.dot(x, y, 14, "#c9743a"); p.dot(x, y, 10, "#ffd08a"); } p.dot(-30, -8, 8, "#e8524e"); });
    p.stroke(curva([-50, -40], [-58, 0], [-48, 40]), 8, "rgba(255,255,255,0.9)"); p.poly(K, null, 8.5);
    const R = o.medo ? 40 : 33; p.dot(4, -48, R + 7); p.dot(4, -48, R, "#ffffff"); p.dot(4 + ol[0] * 13, -48 + ol[1] * 13, o.medo ? 11 : 17); p.dot(-2 + ol[0] * 13, -55 + ol[1] * 13, o.medo ? 4 : 6.5, "#ffffff");
    if (o.medo) p.poly(elipse(4, 12, 9, 12), "#7a2a2a", 5); else p.arc(4, 2, 13, 9, 20, 160, 5.5);
    g.restore();
  }, ...extra };
};

/** minhoca feito macarrão, para dentro da boca (no cartão da carpa-comum) */
export const minhoca = (p: Pen, m: Focinho, resta: number, ond: number) => { if (resta <= 0.02) return; const L = 150 * resta, c: P2[] = []; for (let i = 0; i <= 16; i++) { const k = i / 16, x = m.c[0] - m.f[0] * 20 + (m.f[0] * 0.55 + 0.62) * L * k + 16 * Math.sin(k * 8 + ond * T2) * k * resta, y = m.c[1] + L * (0.75 * k - 0.62 * k * k * resta) + 5; c.push([x, y]); } const t = tubo(c, (z) => 24 - 7 * z); p.poly(t, "#e88a86", 7); p.clip(t, () => { for (let i = 1; i < 15; i += 2) { const a = c[i], b = c[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.57; p.stroke([[a[0] - 16 * Math.cos(d), a[1] - 16 * Math.sin(d)], [a[0] + 16 * Math.cos(d), a[1] + 16 * Math.sin(d)]], 3, "#b85a5c"); } }); };

// ---------------- sapinho que pula fora (s04)
export const sapo = (id: string, estica: number, pos: V3, un: number, rotZ: number): Sprite => { const e = Math.round(estica * 5) / 5; return { id, key: `sp|${e}`, w: 420, h: 420, pe: [210, 220], un, pos, rotZ, sombra: 0, draw: (p) => {
  const g = p.g, V = "#7cc043", D = "#4f8a2a"; g.save(); g.translate(210, 220);
  for (const s of [-1, 1]) { const j: P2 = [s * (70 - 26 * e), 50 + 34 * e], f: P2 = [s * (54 - 10 * e), 64 + 96 * e]; p.poly(tubo([[s * 34, 34], j, f], () => 28), D, 7); for (const a of [-0.5, 0, 0.5]) p.stroke([f, [f[0] + s * 14 + 26 * Math.sin(a), f[1] + 26 * Math.cos(a)]], 13), p.stroke([f, [f[0] + s * 14 + 26 * Math.sin(a), f[1] + 26 * Math.cos(a)]], 6, V); const m: P2 = [s * (66 + 20 * e), 14 - 54 * e]; p.poly(tubo([[s * 40, 8], m], () => 21), V, 7); p.dot(m[0], m[1], 14); p.dot(m[0], m[1], 9, V); }
  const K = suave([[-62, -26], [0, -50], [62, -26], [66, 24], [36, 56], [0, 62], [-36, 56], [-66, 24]]); p.poly(K, V, 9); p.clip(K, () => { p.poly(elipse(0, 44, 46, 40), "#f0f7c4", 0); for (const [x, y] of [[-40, -14], [34, -20], [48, 8]]) p.dot(x, y, 8, D); }); p.poly(K, null, 8);
  for (const s of [-1, 1]) { p.dot(s * 34, -48, 27); p.dot(s * 34, -48, 20, "#ffffff"); p.dot(s * 34 + 4, -46, 9); p.dot(s * 34 + 1, -50, 3.6, "#ffffff"); } p.poly(elipse(0, 2, 22, 10 + 12 * e), "#6a1e2c", 6); p.poly(elipse(0, 8 + 8 * e, 13, 6), "#ec7a84", 0); g.restore();
} }; };

// ---------------- a vaca: busto de frente, com pescoço comprido. 900 x 1000; `pe` = base do pescoço (450, 980)
export const vaca = (id: string, o: { masca: number; lid: number; olhar: P2; vira: number; ore: number; feno: boolean }, pos: V3, un: number, extra: Partial<Sprite> = {}): Sprite => {
  const q = { masca: Math.round(o.masca * 5) / 5, lid: Math.round(o.lid * 4) / 4, olhar: o.olhar.map((v) => Math.round(v * 5) / 5) as P2, vira: Math.round(o.vira * 5) / 5, ore: Math.round(o.ore * 4) / 4, feno: o.feno };
  return { id, key: `vc|${JSON.stringify(q)}`, w: 900, h: 1500, pe: [450, 1470], un, pos, sombra: 0, draw: (p) => {
    const g = p.g, B = "#fbf7f0", N = "#3a2e38", R = "#f4abb4", v = q.vira, ow = 13; g.save(); g.translate(450, 0); p.ol = ow;
    // pescoço e peito
    for (const s of [-1, 1]) { const pa = suave([[s * 60, 1100], [s * 80, 1300], [s * 74, 1440], [s * 176, 1440], [s * 178, 1300], [s * 210, 1100]]); p.poly(pa, s < 0 ? B : N, ow); p.poly([[s * 72, 1425], [s * 178, 1425], [s * 184, 1468], [s * 66, 1468]], "#4a3a44", ow * 0.8); }
    const pc = suave([[-120, 420], [-160, 640], [-236, 820], [-262, 1000], [-210, 1150], [0, 1200], [210, 1150], [262, 1000], [236, 820], [160, 640], [120, 420]]); p.poly(pc, B, ow); p.clip(pc, () => { p.poly(suave([[-300, 760], [-130, 690], [-60, 800], [-120, 940], [-310, 960]]), N, 0); p.poly(suave([[110, 560], [240, 640], [300, 820], [150, 780]]), N, 0); const gr = g.createLinearGradient(0, 440, 0, 700); gr.addColorStop(0, "rgba(70,40,80,0.34)"); gr.addColorStop(1, "rgba(70,40,80,0)"); g.fillStyle = gr; g.fillRect(-400, 400, 800, 400); }); p.poly(pc, null, ow);
    // orelhas e chifres
    for (const s of [-1, 1]) { const a = rad(s * (14 + 14 * q.ore * s) + (s < 0 ? 180 : 0)), O = suave([[0, -34], [70, -56], [150, -38], [196, 8], [140, 44], [60, 40], [0, 26]]).map(([x, y]) => gira([s * 128 + 16 * v + x, 208 + y * (s < 0 ? -1 : 1)], a, [s * 128 + 16 * v, 208])); p.poly(O, s < 0 ? N : B, ow); const O2 = suave([[26, -14], [80, -28], [140, -14], [156, 10], [110, 22], [40, 18]]).map(([x, y]) => gira([s * 128 + 16 * v + x, 208 + y * (s < 0 ? -1 : 1)], a, [s * 128 + 16 * v, 208])); p.poly(O2, R, 0); const c = curva([s * 78 + 12 * v, 130], [s * 142 + 12 * v, 92], [s * 132 + 12 * v, 14], 12); p.poly(tubo(c, (z) => 50 - 36 * z), "#eadcb4", ow * 0.9); p.stroke(c.slice(2, 7).map(([x, y]) => [x - 9, y - 6] as P2), 8, "#fff8e0"); }
    // cabeça
    const K = suave([[-128 + 14 * v, 180], [-104 + 14 * v, 112], [14 * v, 92], [104 + 14 * v, 112], [128 + 14 * v, 180], [120 + 18 * v, 270], [94 + 24 * v, 372], [112 + 28 * v, 440], [28 * v, 500], [-112 + 28 * v, 440], [-94 + 24 * v, 372], [-120 + 18 * v, 270]]); p.poly(K, B, ow);
    p.clip(K, () => { p.poly(suave([[-160, 60], [-14 + 14 * v, 80], [-22 + 16 * v, 200], [-40 + 18 * v, 300], [-90 + 20 * v, 360], [-180, 330]]), N, 0); p.poly(suave([[96, 96], [170, 120], [150, 220], [96, 190]]), N, 0); const gr = g.createLinearGradient(-60, 100, 150, 460); gr.addColorStop(0.5, "rgba(70,40,80,0)"); gr.addColorStop(1, "rgba(70,40,80,0.24)"); g.fillStyle = gr; g.fillRect(-300, 60, 600, 480); }); p.poly(K, null, ow);
    // topete
    p.poly(suave([[-62 + 14 * v, 118], [-40 + 14 * v, 74], [-8 + 14 * v, 96], [14 + 14 * v, 62], [38 + 14 * v, 98], [66 + 14 * v, 84], [62 + 14 * v, 132], [30 + 16 * v, 160], [4 + 16 * v, 138], [-26 + 16 * v, 164]]), "#4a3a44", ow * 0.75);
    // olhos caídos de quem não tem pressa
    for (const s of [-1, 1]) { const x = s * 66 + 20 * v, y = 232, C = elipse(x, y, 32, 40); if (q.lid >= 1) { p.arc(x, y - 6, 32, 24, 15, 165, 12); continue; } p.poly(C, "#ffffff", 10); p.clip(C, () => { p.poly(elipse(x + q.olhar[0] * 13, y + 4 + q.olhar[1] * 12, 21, 27), "#2a1a26", 0); p.dot(x - 7 + q.olhar[0] * 13, y - 8 + q.olhar[1] * 12, 7.5, "#ffffff"); p.poly([[x - 50, y - 60], [x + 50, y - 60], [x + 50, y - 40 + 80 * q.lid], [x - 50, y - 40 + 80 * q.lid]], s < 0 ? "#57485a" : "#e6dad6", 0); }); p.poly(C, null, 9); p.stroke([[x - 36, y - 40 + 80 * q.lid], [x + 36, y - 40 + 80 * q.lid]], 11); for (const z of [0, 1, 2]) p.stroke([[x + s * (24 + z * 7), y - 38 + 80 * q.lid + z * 5], [x + s * (38 + z * 9), y - 50 + 80 * q.lid + z * 9]], 6); }
    // focinho que mói de lado
    const m = q.masca * 26, fy = 428 + 8 * Math.abs(q.masca), J = suave([[-92 + 30 * v + m, fy + 24], [30 * v + m, fy + 10], [92 + 30 * v + m, fy + 24], [84 + 30 * v + m, fy + 74], [30 * v + m, fy + 98], [-84 + 30 * v + m, fy + 74]]); p.poly(J, mul(R, [0.9, 0.82, 0.86]), ow * 0.9);
    if (q.feno) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; folha(p, curva([30 * v + m * 0.6 + s * (30 + i * 5), fy + 32], [30 * v + m + s * (92 + i * 10), fy + 40 + i * 4], [30 * v + m + s * (132 + i * 13), fy + 84 + i * 7 + 14 * q.masca * s], 10), 17, CAPIM_COR[i % 5], 6); }
    const Fo = suave([[-106 + 30 * v, 386], [-60 + 30 * v, 350], [30 * v, 342], [60 + 30 * v, 350], [106 + 30 * v, 386], [112 + 30 * v + m * 0.3, 430], [70 + 30 * v + m * 0.3, 462], [30 * v + m * 0.3, 470], [-70 + 30 * v + m * 0.3, 462], [-112 + 30 * v + m * 0.3, 430]]); p.poly(Fo, R, ow * 0.95); luzCima(p, Fo, [-40 + 30 * v, 370], 90, "rgba(255,255,255,0.55)"); for (const s of [-1, 1]) p.poly(elipse(s * 48 + 30 * v, 398, 13, 18, 0, 360, s * 18), "#8a3c4e", 5);
    afina(p, [-46 + 20 * v, 182], [-92 + 20 * v, 176], 11, 5, "#f4ece4"); afina(p, [46 + 20 * v, 182], [92 + 20 * v, 176], 11, 5);
    g.restore();
  }, ...extra };
};
/** a mesma vaca DE LADO, virada para a esquerda, só cabeça e pescoço (o resto dela fica fora do quadro, à direita). `pos` = alto da cabeça, atrás do chifre */
export const vacaLado = (id: string, o: { masca: number; lid: number; olhar: P2; ore: number }, pos: V3, un: number, extra: Partial<Sprite> = {}): Sprite => {
  const q = { masca: Math.round(o.masca * 5) / 5, lid: Math.round(o.lid * 4) / 4, olhar: o.olhar.map((v) => Math.round(v * 5) / 5) as P2, ore: Math.round(o.ore * 4) / 4 };
  return { id, key: `vl|${JSON.stringify(q)}`, w: 1700, h: 1500, pe: [560, 260], un, pos, sombra: 0, draw: (p) => {
    const g = p.g, B = "#fbf7f0", N = "#3a2e38", R = "#f4abb4", ow = 13; g.save(); g.translate(560, 260); p.ol = ow;
    const orelha = (x: number, y: number, a: number, fora: string) => { const G = (P: number[][]) => suave(P.map(([u, v]) => gira([x + u, y + v], a, [x, y])) as P2[]); p.poly(G([[0, -26], [62, -52], [136, -44], [184, -4], [130, 34], [54, 36], [0, 22]]), fora, ow); p.poly(G([[24, -8], [72, -26], [130, -20], [152, 0], [108, 16], [44, 18]]), R, 0); };
    const chifre = (x: number, y: number, k: number) => { const c = curva([x, y], [x + 26 * k, y - 78], [x - 48 * k, y - 118], 12); p.poly(tubo(c, (z) => 50 - 36 * z), "#eadcb4", ow * 0.9); p.stroke(c.slice(2, 7).map(([u, v]) => [u - 8, v] as P2), 8, "#fff8e0"); };
    chifre(-22, -28, 0.8);
    // pescoço comprido, que sai do quadro
    const pc = suave([[-30, 30], [30, -34], [190, -28], [420, 40], [760, 90], [1080, 110], [1080, 1160], [700, 1130], [470, 960], [330, 720], [190, 470], [60, 330], [-40, 230]]); p.poly(pc, B, ow);
    p.clip(pc, () => { p.poly(suave([[150, -80], [420, -20], [430, 170], [330, 270], [190, 210], [130, 80]]), N, 0); p.poly(suave([[470, 420], [660, 330], [860, 460], [840, 700], [640, 790], [480, 640]]), N, 0); const gr = g.createLinearGradient(120, 520, 330, 330); gr.addColorStop(0, "rgba(70,40,80,0.3)"); gr.addColorStop(1, "rgba(70,40,80,0)"); g.fillStyle = gr; g.fillRect(-100, 100, 1200, 1100); p.stroke(curva([96, 250], [210, 330], [300, 520]), 7, "rgba(70,40,80,0.45)"); p.stroke(curva([180, 220], [300, 320], [390, 520]), 7, "rgba(70,40,80,0.4)"); }); p.poly(pc, null, ow);
    // queixo que mói de lado
    const m = q.masca, J = suave([[-350 - 16 * m, 262 + 10 * m], [-270, 236], [-150, 210], [-60, 220], [-96, 276], [-190, 318 + 8 * m], [-290 - 14 * m, 336 + 12 * m], [-344 - 18 * m, 312 + 12 * m]]); p.poly(J, mul(R, [0.92, 0.84, 0.88]), ow * 0.95);
    // cabeça
    const K = suave([[36, 10], [4, -46], [-66, -58], [-128, -20], [-210, 58], [-300, 128], [-368, 176], [-392, 222], [-376, 268], [-310, 284], [-230, 268], [-140, 262], [-50, 236], [24, 168], [48, 90]]); p.poly(K, B, ow);
    p.clip(K, () => {
      p.poly(suave([[60, -80], [-90, -80], [-150, -10], [-176, 60], [-128, 128], [-40, 150], [70, 120]]), N, 0);
      const F = suave([[-262, 60], [-280, 160], [-262, 300], [-420, 320], [-420, 120]]); p.poly(F, R, 0); luzCima(p, F, [-352, 190], 70, "rgba(255,255,255,0.6)");
      const gr = g.createLinearGradient(-190, 250, -170, 110); gr.addColorStop(0, "rgba(70,40,80,0.26)"); gr.addColorStop(1, "rgba(70,40,80,0)"); g.fillStyle = gr; g.fillRect(-420, -80, 520, 420);
      p.stroke(curva([-6, 190], [-50, 208], [-92, 196]), 6, "rgba(70,40,80,0.45)");
    }); p.poly(K, null, ow);
    p.poly(elipse(-350, 208, 13, 19, 0, 360, 24), "#8a3c4e", 5); p.stroke(curva([-374, 266], [-318, 284], [-236, 262], 14), 9); p.arc(-232, 250, 14, 16, -40, 80, 7);
    // capim na boca
    for (let i = 0; i < 5; i++) { const y = 278 + i * 4, l = 70 + 18 * ((i * 3) % 5); folha(p, curva([-300 + i * 10, y], [-372 - l * 0.4, y + 6 + 5 * m], [-372 - l * (i % 2 ? 0.62 : 0.34) - 6 * m, y + 40 + l * 0.7 + 12 * m * (i % 2 ? 1 : -1)], 10), 19, CAPIM_COR[i % 5], 6); }
    // topete, chifre e orelha do lado de cá
    p.poly(suave([[-96, -34], [-120, -2], [-86, -4], [-74, 30], [-44, 2], [-14, 24], [-4, -14], [18, -40], [-20, -72], [-70, -66]]), "#57485a", ow * 0.75); chifre(18, -26, 1); orelha(44, 34, rad(10 + 16 * q.ore), B);
    // olho de quem não tem pressa
    { const x = -128, y = 66, C = elipse(x, y, 34, 42); if (q.lid >= 1) p.arc(x, y - 4, 34, 24, 15, 165, 12); else { p.poly(C, "#ffffff", 10); p.clip(C, () => { p.poly(elipse(x + q.olhar[0] * 13, y + 6 + q.olhar[1] * 12, 22, 28), "#2a1a26", 0); p.dot(x - 6 + q.olhar[0] * 13, y - 4 + q.olhar[1] * 12, 7.5, "#ffffff"); p.poly([[x - 50, y - 60], [x + 50, y - 60], [x + 50, y - 42 + 84 * q.lid], [x - 50, y - 42 + 84 * q.lid]], "#6a5a6e", 0); }); p.poly(C, null, 9); p.stroke([[x - 37, y - 42 + 84 * q.lid], [x + 37, y - 42 + 84 * q.lid]], 11); for (const z of [0, 1, 2]) p.stroke([[x - 24 - z * 7, y - 40 + 84 * q.lid + z * 5], [x - 40 - z * 9, y - 52 + 84 * q.lid + z * 9]], 6); } }
    afina(p, [-98, 8], [-160, -2], 11, 5, "#f4ece4");
    g.restore();
  }, ...extra };
};
export const quant = (x: number, n: number) => Math.round(cl(x, -99, 99) * n) / n;
