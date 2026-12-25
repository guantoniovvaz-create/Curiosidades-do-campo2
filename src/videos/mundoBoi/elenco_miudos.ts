// Coisas pequenas e closes do elenco do NT6: o passarinho, os pés descalços na trilha, o Menino na palha, a corda dos bichos e a mão do
// Zé com o boizinho de barro.
import { INK, Pen, shade } from "../pisa/toon";
import { GENTE, Sprite, V3 } from "./elenco_util";
import { P2, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { casco, luzCima, sombraBaixo, suave, tubo } from "./elenco_bichos";

// ---------------- passarinho de peito alaranjado, virado para a esquerda; pé em (150, 196)
export type Passaro = { asa: number; canta: number; cab: number; pisca: boolean; voa: boolean };
export const passaro = (id: string, b: Passaro, pos: V3, r: Partial<Sprite> = {}): Sprite => ({ id, key: JSON.stringify(b), w: 320, h: 250, pe: [150, 198], un: 0.00098, pos, ...r, draw: (p) => {
  const g = p.g, MA = "#7d6a58", ME = "#5c4a40";
  p.poly([[218, 140], [296, 158], [300, 176], [214, 166]], ME, 7); p.stroke([[226, 152], [292, 166]], 4, "#8f7a68"); // rabo
  if (!b.voa) for (const x of [138, 164]) { p.stroke([[x, 176], [x - 2, 196]], 7); p.stroke([[x - 14, 198], [x + 8, 198]], 7); p.stroke([[x, 176], [x - 2, 196]], 3, "#e09a4a"); } else for (const x of [160, 180]) p.stroke([[x, 172], [x + 18, 186]], 5);
  const C = suave([[78, 120], [96, 84], [140, 72], [192, 92], [232, 138], [224, 166], [180, 184], [128, 182], [90, 160]]); p.poly(C, MA, 8);
  p.clip(C, () => { p.poly(elipse(118, 146, 48, 50, 0, 360, 16), "#f0782c", 0); p.poly(elipse(158, 182, 46, 20), "#f8ead2", 0); }); p.poly(C, null, 8);
  g.save(); g.translate(112, 92); g.rotate(rad(b.cab)); g.translate(-112, -92); // cabeça
  const H = elipse(108, 78, 50, 47); p.poly(H, MA, 8); p.clip(H, () => p.poly(elipse(84, 98, 42, 38), "#f0782c", 0)); p.poly(H, null, 8);
  const a = 15 * b.canta; p.poly([[62, 74], [62, 90], [26 - a * 0.3, 84 - a]], "#f2b23c", 6); if (b.canta > 0.1) { p.poly([[62, 84], [64, 96], [32, 90 + a]], "#d8902a", 6); } p.poly([[62, 74], [62, 86], [26 - a * 0.3, 84 - a]], "#f2b23c", 6);
  if (b.pisca) p.arc(92, 72, 12, 8, 200, 340, 6); else { p.dot(92, 70, 14, "#fffdf6"); p.dot(91, 70, 11, INK); p.dot(87, 65, 4.4, "#ffffff"); } p.stroke(curva([110, 34], [120, 22], [134, 26]), 6); g.restore();
  const w = b.voa ? [[-70, -96], [-28, -66], [30, 52]][b.asa] : [36, 34], o: P2 = [152, 118], A = suave(b.voa ? [[o[0] - 26, o[1]], [o[0] - 12 + w[0] * 0.2, o[1] + w[1] * 0.7], [o[0] + 40 + w[0] * 0.3, o[1] + w[1] * 1.15], [o[0] + 78, o[1] + w[1] * 0.6], [o[0] + 52, o[1] + 12], [o[0] + 10, o[1] + 22]] : [[126, 118], [150, 100], [190, 112], [238, 152], [204, 162], [156, 156]]); p.poly(A, ME, 7);
  p.stroke(b.voa ? [[o[0] + 6, o[1] + 6], [o[0] + 44, o[1] + w[1] * 0.8]] : curva([154, 126], [184, 132], [214, 150]), 4, "#94806c");
} });
/** notinhas do canto (sem escrita): três risquinhos que saem do bico */
export const canto = (id: string, k: number, pos: V3): Sprite => ({ id, key: `${Math.round(k * 6)}`, w: 160, h: 160, pe: [150, 90], un: 0.00098, pos, aceso: true, rotZ: -1.15, draw: (p) => { const r = 24 + 60 * (Math.round(k * 6) / 6); for (const a of [-32, 0, 32]) { const c = Math.cos(rad(180 + a)), s = Math.sin(rad(180 + a)); p.stroke([[140 + c * r, 90 + s * r], [140 + c * (r + 26), 90 + s * (r + 26)]], 13); p.stroke([[140 + c * r, 90 + s * r], [140 + c * (r + 26), 90 + s * (r + 26)]], 6, "#fff3c4"); } } });

// ---------------- pés descalços (s06): 1 unidade = 1 mm; chão em y 1120, meio em x 700
/** fa/fb: tornozelo de cada pé [x, altura, giro]; bal = balanço da barra */
export const pesDescalcos = (id: string, near: [number, number, number], far: [number, number, number], bal: number, po: [number, number], pos: V3): Sprite => {
  const n = near.map((v) => Math.round(v)), f = far.map((v) => Math.round(v)), b = Math.round(bal), d = po.map((v) => Math.round(v * 8) / 8);
  return { id, key: JSON.stringify([n, f, b, d]), w: 1400, h: 1160, pe: [700, 1120], un: 0.001, pos, sombra: 0.42, draw: (p) => {
    const PELE = "#e6b286", ESC = "#c48a62", TUN = "#8f6440", TESC = "#5c3d2a";
    const perna = ([x, y, gi]: number[], longe: boolean) => {
      const A: P2 = [700 + x, 1050 - y], jo: P2 = [700 + x * 0.35 + (longe ? 24 : -8), 560], c = curva(jo, [(A[0] + jo[0]) / 2 - 16 + y * 0.2, (A[1] + jo[1]) / 2], [A[0] - 4, A[1] - 26], 14), t = tubo(c, (k) => 176 - 92 * Math.pow(k, 0.7)), cor = longe ? ESC : PELE, G = (q: P2[]) => q.map(([a, z]) => gira([A[0] + a, A[1] + z], rad(gi), [A[0] + (gi > 0 ? 150 : -40), A[1] + 66]));
      p.poly(t, cor, 13); if (!longe) { luzCima(p, t, [c[7][0] - 34, c[7][1]], 90, "rgba(255,238,206,0.45)"); p.stroke(c.slice(5, 12).map(([q, w]) => [q + 40, w] as P2), 7, ESC); } p.poly(t, null, 13);
      const P = G(suave([[-46, -62], [-66, -4], [-70, 44], [-46, 72], [20, 70], [66, 64], [130, 74], [200, 72], [236, 56], [232, 26], [190, 14], [120, -6], [62, -44], [38, -72]])); p.poly(P, cor, 13); if (!longe) luzCima(p, P, [A[0] + 70, A[1] - 10], 100, "rgba(255,238,206,0.4)");
      p.clip(P, () => { p.poly(G([[-90, 52], [250, 52], [250, 90], [-90, 90]]), "rgba(122,82,52,0.55)", 0); p.poly(tubo(c, (k) => (176 - 92 * Math.pow(k, 0.7)) * 0.86), cor, 0); });
      for (const [i, a] of [[0, 126], [1, 153], [2, 180], [3, 206]] as const) { const e = G(elipse(a, 58 - i * 2.5, 17 + i * 1.6, 17 + i * 1.5, 0, 360, 0, 20)); p.poly(e, cor, 7); p.poly(G(elipse(a + 7, 51 - i * 2.5, 7 + i, 6, 0, 360, 0, 14)), longe ? "#dcae8c" : "#fbe0c6", 3.5); }
      const T = G(suave([[196, 66], [198, 34], [226, 24], [252, 38], [254, 60], [234, 74]])); p.poly(T, cor, 8); p.poly(G(elipse(238, 40, 12, 8, 0, 360, 20, 16)), longe ? "#dcae8c" : "#fbe0c6", 4);
      p.poly(G(elipse(-6, -14, 15, 17, 0, 360, 0, 18)), longe ? shade(ESC, 0.94) : "#d9a176", 0); // tornozelo
    };
    perna(f, true); perna(n, false);
    const barra: P2[] = []; for (let i = 0; i <= 10; i++) barra.push([1010 - i * 62 - b * (0.4 + 0.06 * i), 716 + 16 * Math.sin(i * 1.7) + 12 * Math.sin(i * 0.9 + b * 0.05)]);
    const Q: P2[] = [[450, 40], [950, 40], [976, 380], ...suave(barra, false, 5), [424, 380]]; p.poly(Q, TUN, 14);
    p.clip(Q, () => { for (const k of [0, 1, 2, 3, 4]) { const x = 470 + k * 112; p.stroke(curva([x + 30, 60], [x + 6 - b * 0.4, 420], [x - 26 - b, 780], 16), 17, TESC); p.stroke(curva([x + 56, 60], [x + 34 - b * 0.4, 420], [x + 6 - b, 780], 16), 9, "#ab7c52"); } p.stroke(suave(barra, false, 5).map(([x, y]) => [x, y - 22] as P2), 9, "#6f4a30"); const R: P2[] = [[770, 470], [886, 456], [900, 572], [782, 586]]; p.poly(R, "#a87a50", 8); for (let i = 0; i < 4; i++) for (const z of [0.15, 0.4, 0.65, 0.9]) { const q0 = R[i], q1 = R[(i + 1) % 4], m: P2 = [q0[0] + (q1[0] - q0[0]) * z, q0[1] + (q1[1] - q0[1]) * z], v: P2 = [-(q1[1] - q0[1]) / 116, (q1[0] - q0[0]) / 116]; p.stroke([[m[0] - v[0] * 11, m[1] - v[1] * 11], [m[0] + v[0] * 11, m[1] + v[1] * 11]], 6, "#ecd6a8"); } }); p.poly(Q, null, 14);
    const co: [P2, P2, P2][] = [[[850, 30], [862 - b * 0.4, 300], [848 - b, 520]], [[882, 30], [900 - b * 0.4, 260], [892 - b * 0.9, 440]]]; for (const [a, k, e] of co) { const c = curva(a, k, e, 18); p.stroke(c, 38); p.stroke(c, 23, "#e6cc98"); for (let i = 1; i < 18; i += 1) p.stroke([[c[i][0] - 8, c[i][1] - 5], [c[i][0] + 8, c[i][1] + 5]], 4.5, "#a98850"); for (const j of [10, 18]) { p.dot(c[j][0], c[j][1], 25); p.dot(c[j][0], c[j][1], 17, "#e6cc98"); } } // corda de nós
    if (d[1] > 0 && d[1] < 1) for (const [i, s] of [-1, 0.2, 1, 1.7].entries()) { const r = (12 + 30 * d[1]) * (1 - 0.14 * i); p.ell(700 + d[0] + s * (46 + 70 * d[1]) + 40, 1108 - 26 * d[1] - (i % 2) * 14, r, r * 0.72, `rgba(214,190,150,${(0.9 * (1 - d[1])).toFixed(2)})`, 0); }
  } };
};

// ---------------- o Menino dormindo na palha (0,5 m), enrolado em pano claro. Só ternura: sem coroa, sem raios
const desMenino = (r: number) => (p: Pen) => {
    const PANO = "#fdf3dc", PE = "#d9bf92", PELE = "#f9cfa8";
    for (let i = 0; i < 22; i++) { const x = 90 + i * 32, a = -0.5 + ((i * 37) % 10) / 10, L = 60 + ((i * 29) % 50), c: P2[] = curva([x, 500], [x + a * 18, 480 - L * 0.4], [x + a * 46, 486 - L]); p.stroke(c, 13, "#8a6420"); p.stroke(c, 7, i % 3 ? "#edc65a" : "#ffe28a"); }
    const B = suave([[300, 330 - 3 * r], [400, 268 - 5 * r], [540, 262 - 6 * r], [670, 306 - 4 * r], [742, 384], [716, 456], [600, 488], [430, 494], [308, 470], [268, 400]]); p.poly(B, PANO, 11);
    p.clip(B, () => { sombraBaixo(p, B, 300, 500, 0.3, "150,96,60"); for (const [a, k1, e] of [[[340, 300], [420, 390], [380, 500]], [[450, 262], [540, 370], [500, 500]], [[560, 256], [650, 360], [622, 500]], [[660, 296], [724, 380], [706, 470]]] as [P2, P2, P2][]) { p.stroke(curva(a, k1, e), 10, PE); p.stroke(curva([a[0] + 18, a[1]], [k1[0] + 18, k1[1]], [e[0] + 18, e[1]]), 6, "#ffffff"); } p.stroke(curva([290, 420], [500, 452], [740, 372]), 9, PE); }); p.poly(B, null, 11);
    const C = suave([[196, 330], [204, 236], [268, 184], [350, 188], [398, 246], [392, 340], [330, 410], [246, 404]]); p.poly(C, PANO, 11); p.stroke(curva([212, 330], [214, 246], [278, 200]), 6, PE); // capuz do pano
    const H = elipse(302, 306, 84, 80, 0, 360, -8); p.shadedFill(H, PELE, "#eeb48c", rad(-120), 84); luzCima(p, H, [276, 280], 70, "rgba(255,248,224,0.55)"); for (const x of [262, 346]) luzCima(p, H, [x, 336], 26, "rgba(236,96,76,0.5)"); p.poly(H, null, 9);
    p.stroke(curva([286, 230], [306, 218], [318, 236]), 9, "#8a5a34"); p.stroke(curva([304, 228], [326, 224], [330, 246]), 9, "#8a5a34"); p.stroke(curva([318, 236], [312, 250], [302, 244]), 8, "#8a5a34");
    for (const x of [272, 336]) { p.arc(x, 304, 16, 9, 12, 168, 7.5); for (const q of [-0.7, 0, 0.7]) p.stroke([[x + q * 15, 312 - Math.abs(q) * 3], [x + q * 20, 320 - Math.abs(q) * 3]], 4); p.arc(x, 282, 14, 5, 200, 340, 5, "#a06a40"); }
    p.arc(304, 326, 8, 6, 20, 160, 5, "#c07a56"); p.arc(304, 340, 13, 8, 18, 162, 6.5); 
    const M = suave([[356, 366], [380, 348], [410, 358], [412, 386], [386, 398], [360, 390]]); p.poly(M, PELE, 8); for (const x of [376, 390]) p.stroke([[x, 356], [x + 3, 370]], 4, "#c98a64"); // mãozinha
    for (let i = 0; i < 26; i++) { const x = 70 + i * 29, a = -0.6 + ((i * 53) % 12) / 10, L = 34 + ((i * 31) % 42), c: P2[] = curva([x, 540], [x + a * 14, 510 - L * 0.3], [x + a * 40, 512 - L]); p.stroke(c, 14, "#8a6420"); p.stroke(c, 7.5, i % 4 ? "#f0cc64" : "#fff0a8"); }
};
/** três cartões: o clarão, o corpo (pega a luz e tapa os traços de trás) e o mesmo corpo aceso por cima, para o pano ficar claro */
export const oMenino = (t: number, k: number): Sprite[] => {
  const r = Math.round(3 * Math.sin(t * 2.4)) / 3, base = { w: 860, h: 640, pe: [430, 470] as P2, un: 0.00072 }, op = Math.max(0.01, k), corpo: Omit<Sprite, "id"> = { ...base, key: `${r}`, pos: [0, 0.6, 0.06], sy: 1 + 0.012 * Math.sin(t * 2.4), draw: desMenino(r) };
  return [{ ...base, id: "meninoluz", key: "luz", pos: [0, 0.6, 0.0], aceso: true, opac: 0.7 * op, draw: (p) => {
    const g = p.g, gr = g.createRadialGradient(430, 350, 60, 430, 350, 420); gr.addColorStop(0, "rgba(255,226,140,0.75)"); gr.addColorStop(0.5, "rgba(255,206,100,0.3)"); gr.addColorStop(1, "rgba(255,190,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 860, 640);
  } }, { ...corpo, id: "menino", ...(op < 1 ? { opac: op } : {}) }, { ...corpo, id: "meninoclaro", pos: [0, 0.6, 0.064], aceso: true, opac: 0.72 * op }];
};

// ---------------- corda entre dois pontos do mesmo plano z (unidades GENTE)
export const corda = (id: string, a: V3, b: V3, barriga: number): Sprite => {
  const x0 = Math.min(a[0], b[0]), y1 = Math.max(a[1], b[1]), U = (v: number) => Math.round(v / GENTE / 6) * 6, L = Math.max(60, U(Math.abs(b[0] - a[0]))), A: P2 = [40 + U(a[0] - x0), 40 + U(y1 - a[1])], B: P2 = [40 + U(b[0] - x0), 40 + U(y1 - b[1])], h = Math.max(A[1], B[1]) + barriga + 60;
  return { id, key: JSON.stringify([A, B, barriga]), w: L + 80, h, pe: [40, 40], un: GENTE, pos: [x0, y1, a[2]], rotY: 0, draw: (p) => { const c = curva(A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + barriga], B, 26); p.stroke(c, 24); p.stroke(c, 13, "#d8b06a"); for (let i = 1; i < 26; i++) p.stroke([[c[i][0] - 5, c[i][1] - 5], [c[i][0] + 5, c[i][1] + 5]], 3, "#9a7238"); } };
};

// ---------------- o boizinho de barro (s37): as mesmas medidas do bicho 3D de miniaturas.ts, vistas pela câmera do plano
/** `ry` = giro da figura do cenário; `yaw` = giro do cartão; `H`, `D` = altura e distância da câmera até a base, em alturas da figura */
export const boizinho = (id: string, ry: number, yaw: number, H: number, D: number, pos: V3): Sprite => ({ id, key: `${ry}|${Math.round(yaw * 50)}|${Math.round(H * 10)}|${Math.round(D * 5)}`, w: 640, h: 560, pe: [320, 480], un: 0.19 / 420, pos, sombra: 0, draw: (p) => {
  const BA = "#c46a34", BE = "#8f4a26", FO = "#e2a07c", cr = Math.cos(ry), sr = Math.sin(ry), cy = Math.cos(yaw), sy = Math.sin(yaw), K = 420;
  const pj = (x: number, y: number, z: number): [number, number, number] => { const X = x * cr + z * sr, Z = -x * sr + z * cr, u = X * cy - Z * sy, d = X * sy + Z * cy, f = D / (D - d); return [320 + u * f * K, 480 - (H + (y - H) * f) * K, d]; }, P = (x: number, y: number, z: number): P2 => { const q = pj(x, y, z); return [q[0], q[1]]; };
  const bola = (x: number, y: number, z: number, r: number, k = 1) => { const c = P(x, y, z); return elipse(c[0], c[1], r * K, r * K * k); };
  const s0 = Math.sign(pj(0, 0, 0.1)[2] - pj(0, 0, -0.1)[2]) || 1, L = 7;
  const perna = (x: number, z: number, cor: string) => { const a = P(x, 0.36, z), f = P(x, 0.0, z), w = 0.06 * K; p.poly([[a[0] - w * 1.1, a[1]], [a[0] + w * 1.1, a[1]], [f[0] + w, f[1]], [f[0] - w, f[1]]], cor, L); p.poly([[f[0] - w, f[1] - 0.06 * K], [f[0] + w, f[1] - 0.06 * K], [f[0] + w * 1.05, f[1]], [f[0] - w * 1.05, f[1]]], "#4a3430", L * 0.7); };
  p.stroke(curva(P(-0.37, 0.56, 0), P(-0.46, 0.46, 0), P(-0.44, 0.24, 0)), 9); p.poly(bola(-0.442, 0.2, 0, 0.034, 1.5), BE, 5);
  for (const x of [-0.22, 0.2]) perna(x, -0.1 * s0, BE);
  const tronco = casco([...bola(-0.2, 0.46, 0, 0.2), ...bola(0.2, 0.46, 0, 0.2)]), pesc = casco([...bola(0.22, 0.52, 0, 0.13), ...bola(0.43, 0.7, 0, 0.095)]);
  p.poly(tronco, BA, L); for (const x of [-0.22, 0.2]) perna(x, 0.1 * s0, BA); p.clip(tronco, () => { for (const x of [-0.22, 0.2]) p.poly(bola(x, 0.4, 0.1 * s0, 0.08), BA, 0); }); sombraBaixo(p, tronco, 480 - 0.66 * K, 480 - 0.26 * K, 0.35);
  // capa vermelha com barra dourada: as bordas de trás e da frente da casca
  const arco = (x: number, r: number): P2[] => { const o: P2[] = []; for (let j = 0; j <= 14; j++) { const a = -2.05 + (4.1 * j) / 14, y = 0.47 + Math.cos(a) * 0.235 * (Math.cos(a) > 0 ? 1 : 0.9), z = Math.sin(a) * 0.228 * r; if (z * s0 >= -0.12) o.push(P(x, y, z)); } return s0 > 0 ? o : o.reverse(); }, TR = arco(-0.3, 1.12), FR = arco(0.22, 1), CP = casco([...TR, ...FR]);
  p.poly(pesc, BA, L); p.clip(pesc, () => p.poly(bola(0.25, 0.5, 0, 0.12), BA, 0)); p.poly(CP, "#b81c1c", L); p.clip(CP, () => { sombraBaixo(p, CP, 480 - 0.66 * K, 480 - 0.26 * K, 0.3); }); const fim = (a: P2[]) => a[a.length - 1]; p.stroke([fim(TR), fim(FR)], 13); p.stroke([fim(TR), fim(FR)], 4, "#b98a34"); p.stroke(FR, 13); p.stroke(FR, 4, "#b98a34");
  // cabeça
  const hx = 0.45, hy = 0.72, chifre = (s: number) => { const c = [...curva(P(hx - 0.02, hy + 0.08, s * 0.07), P(hx - 0.03, hy + 0.15, s * 0.18), P(hx + 0.02, hy + 0.27, s * 0.17), 10)]; p.poly(tubo(c, (z) => 20 - 14 * z), "#cdbb92", 6); }, orelha = (s: number) => { const c = P(hx - 0.04, hy + 0.045, s * 0.17); p.poly(elipse(c[0], c[1], 0.05 * K, 0.036 * K), BA, 5); };
  chifre(-s0); orelha(-s0); p.poly(bola(hx, hy, 0, 0.125), BA, L); p.clip(bola(hx, hy, 0, 0.125), () => { p.poly(casco([...bola(0.22, 0.52, 0, 0.11), ...bola(0.42, 0.69, 0, 0.08)]), BA, 0); }); p.poly(bola(hx + 0.115, hy - 0.055, 0, 0.085, 0.85), FO, L * 0.8); p.poly(bola(hx, hy + 0.125, 0, 0.06, 0.7), "#a85428", 5);
  for (const s of [-s0, s0]) { const w = pj(hx + 0.066, hy + 0.034, s * 0.086), nz = pj(hx + 0.196, hy - 0.04, s * 0.035); if (w[2] > pj(hx, hy, 0)[2] - 0.02) { p.poly(elipse(w[0], w[1], 0.034 * K, 0.034 * K), "#ffffff", 4); const q = pj(hx + 0.083, hy + 0.036, s * 0.097); p.dot(q[0], q[1], 0.019 * K); } if (nz[2] > pj(hx + 0.115, hy, 0)[2] - 0.02) p.dot(nz[0], nz[1], 0.012 * K); }
  orelha(s0); chifre(s0);
} });

// ---------------- mão do Zé (s37) em duas camadas, para o boizinho ficar entre elas: "polegar" atrás dele, "mao" (palma e dedos) na frente. A base da figura fica em (330, 560)
export const maoZe = (id: string, parte: "polegar" | "mao", aperto: number, pos: V3, un: number, rotZ: number): Sprite => ({ id, key: `${parte}|${Math.round(aperto * 6)}`, w: 1700, h: 1100, pe: [330, 1040], un, pos, rotZ, draw: (p) => {
  p.g.save(); p.g.translate(0, 480); const k = Math.round(aperto * 6) / 6, PELE = "#f3cfa6", E = "#d6a27a", M = "#d6553a", D = 26 * (1 - k); // D: a pinça abrindo
  if (parte === "polegar") { const pol = tubo(curva([570, 270], [520, 350 + D * 0.3], [424 + D * 1.6, 400 - D * 0.4], 12), (z) => 60 - 16 * z); p.poly(pol, PELE, 10); p.g.restore(); return; }
  const mg: P2[] = [[620, 60], [920, -52], [1760, -380], [1760, -60], [960, 178], [676, 262]]; // manga laranja
  p.poly(suave([[600, 90], [640, 60], [686, 96], [716, 220], [700, 262], [650, 270], [606, 200]]), PELE, 10);
  p.poly(mg, M, 11); p.clip(mg, () => { p.stroke([[720, 30], [770, 240]], 9, shade(M, 0.66)); p.stroke([[850, -20], [884, 190]], 9, shade(M, 0.66)); p.stroke([[1040, -90], [1090, 130]], 9, shade(M, 0.7)); p.stroke([[1300, -180], [1330, 40]], 9, shade(M, 0.7)); p.stroke([[640, 250], [960, 168], [1760, -72]], 34, shade(M, 0.76)); }); p.poly([[600, 62], [650, 42], [704, 262], [656, 284]], shade(M, 0.86), 10);
  p.poly(suave([[430, 220], [500, 150], [600, 110], [660, 130], [676, 230], [620, 290], [520, 310], [440, 290]]), PELE, 11);
  for (const [i, x] of [0, 1, 2, 3].entries()) { const c = curva([500 - x * 34, 240 - x * 6], [420 - x * 44 - D * 0.6, 268 + x * 6], [396 - x * 40 - D, 390 - x * 10 - D * 0.4], 12), T = tubo(c, (z) => 52 - 10 * z); p.poly(T, i % 2 ? PELE : "#f7d8b2", 9); const f = c[c.length - 1]; p.arc(f[0] - 4, f[1] + 4, 10, 9, 160, 340, 4, E); const m = c[7]; p.stroke([[m[0] - 14, m[1] - 4], [m[0] + 12, m[1] - 8]], 4, E); }
  p.stroke(curva([560, 170], [600, 200], [604, 250]), 5, E); p.g.restore();
} });
