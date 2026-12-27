// Coisas do elenco: machado, carroça de mão, feixinho de graveto, cipó, novelo, olhos no escuro, folhas grudadas.
import { INK, Pen, mix, shade } from "../pisa/toon";
import { P2, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { luzCima, suave, tubo } from "../mundoBoi/elenco_bichos";
import { Sprite, V3 } from "./elenco_util";

// ---------------- machado
/** machado na mão H; `ang` = para onde o cabo aponta (rad, 0 = direita, cresce para baixo); L = da mão até a cabeça; fio = +1 lâmina no sentido horário do cabo; `crava` = quanto da lâmina some no tronco (0..1); `rabo` = sobra do cabo atrás da mão */
export const machado = (p: Pen, H: P2, ang: number, o: { L?: number; rabo?: number; fio?: 1 | -1; crava?: number; brilho?: number } = {}) => {
  const { L = 300, rabo = 90, fio = 1, crava = 0, brilho = 0 } = o, g = p.g; g.save(); g.translate(H[0], H[1]); g.rotate(ang); g.scale(1, fio);
  const cabo = suave([[-rabo, -5], [-rabo + 26, -13], [-20, -9], [L * 0.6, -10], [L + 34, -11], [L + 36, 11], [L * 0.6, 10], [-20, 12], [-rabo + 30, 13], [-rabo + 2, 16]]);
  p.poly(cabo, "#b27a40", 9); p.clip(cabo, () => { p.stroke([[-rabo, 9], [L + 40, 8]], 9, "#8a5628"); p.stroke([[-rabo + 20, -5], [L, -5]], 4, "#d8a468"); for (const x of [-rabo + 40, 30, L * 0.45]) p.stroke([[x, 1], [x + 36, 2]], 2.6, "#7a4a22"); });
  const lam = (k: number): P2[] => suave([[L - 34, -36], [L + 34, -36], [L + 32, 10], [L + 44, 44], [L + 66, 74], [L + 60, 90], [L + 34, 101], [L, 104], [L - 34, 101], [L - 60, 90], [L - 66, 74], [L - 44, 44], [L - 32, 10]].map(([x, y]) => [x, y * k] as P2)), Q = lam(1);
  const corte = 104 - crava * 62; g.save(); if (crava > 0) { g.beginPath(); g.rect(L - 200, -200, 400, 200 + corte); g.clip(); }
  p.poly(Q, "#8fa0ae", 10); p.clip(Q, () => { p.poly([[L - 90, -50], [L + 90, -50], [L + 90, 0], [L - 90, 0]], "#76838f", 0); p.poly(suave([[L - 90, 70], [L - 50, 78], [L, 84], [L + 50, 78], [L + 90, 70], [L + 90, 130], [L - 90, 130]]), "#e9f2f7", 0); p.stroke(suave([[L - 70, 66], [L - 40, 76], [L, 81], [L + 40, 76], [L + 70, 66]], false), 4, "#5d6b78"); p.stroke([[L - 22, -26], [L - 24, 30]], 7, "#c3d0da"); if (brilho > 0) p.stroke([[L - 70 + 150 * brilho, -60], [L - 120 + 150 * brilho, 120]], 26, "rgba(255,255,255,0.85)"); });
  p.poly(Q, null, 9); g.restore();
  p.poly([[L + 36, -12], [L + 47, -8], [L + 47, 9], [L + 36, 12]], "#b27a40", 7); g.restore();
};
/** estrelinha de brilho na lâmina */
export const faisca = (id: string, pos: V3, un: number, k: number): Sprite => { const q = Math.round(Math.sin(Math.PI * k) * 8) / 8; return { id, key: `fk${q}`, w: 300, h: 300, pe: [150, 150], un, pos, aceso: true, rotZ: k * 0.9, sombra: 0, draw: (p) => { const g = p.g, r = 140 * q + 2, gr = g.createRadialGradient(150, 150, 0, 150, 150, r * 0.7); gr.addColorStop(0, "rgba(255,250,220,0.9)"); gr.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); const S: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, R = i % 2 ? r * 0.12 : r; S.push([150 + Math.cos(a) * R, 150 + Math.sin(a) * R]); } p.poly(S, "#ffffff", 0); } }; };

// ---------------- carroça de mão, vazia, com serra, corda e machado: 1200 x 620, chão em y 590, meio da roda em x 420
export const carroca = (id: string, giro: number, bal: number, pos: V3, un: number): Sprite => {
  const G = ((Math.round(giro * 18) % 6) + 6) % 6 / 18, b = Math.round(bal * 2) / 2;
  return { id, key: `cr|${G.toFixed(3)}|${b}`, w: 1250, h: 740, pe: [420, 704], un, pos, sombra: 0.7, draw: (p) => {
    const M = "#b9793f", E = "#8a5428", C = "#d99e5e", g = p.g; g.save(); g.translate(0, 100); g.save(); g.translate(420, 400); g.rotate(rad(b)); g.translate(-420, -400);
    // varais até a mão de quem puxa
    p.band([[640, 330], [1190, 214]], E, 26, 9, "round");
    // fundo de dentro + coisas em pé na caçamba
    p.poly([[110, 180], [704, 160], [730, 330], [96, 344]], "#6e4120", 10);
    const s = suave([[300, 250], [330, 70], [372, 24], [430, 20], [470, 52], [452, 250]]); p.poly(s, "#c4d0d9", 9); p.clip(s, () => p.stroke([[318, 260], [346, 60]], 14, "#eef5f9")); const den: P2[] = []; for (let i = 0; i <= 11; i++) den.push([468 - i * 1.4 + (i % 2 ? 15 : 0), 60 + i * 17]); p.stroke(den, 8); // serra
    p.poly(suave([[350, 32], [352, -14], [398, -34], [446, -18], [452, 30], [410, 44]]), "#c2502f", 9); p.poly(elipse(402, 2, 24, 14), "#6e4120", 7);
    machado(p, [560, 250], rad(-74), { L: 218, rabo: 30, fio: 1 });
    for (let i = 0; i < 4; i++) { p.poly(elipse(196, 176 - i * 17, 74, 25), "#d9b26a", 8); p.stroke(elipse(196, 176 - i * 17, 50, 13, 0, 180), 4, "#a57f3c"); } p.poly(elipse(196, 124, 42, 11), "#6e4120", 6); // rolo de corda
    for (let i = 0; i < 3; i++) { const y = 206 + i * 52, T: P2[] = [[84 + i * 5, y], [744 - i * 5, y - 14], [742 - i * 5, y + 34], [86 + i * 5, y + 48]]; p.poly(T, i % 2 ? M : C, 9); p.stroke([[130, y + 20], [330, y + 14]], 4, E); p.stroke([[470, y + 24], [650, y + 18]], 4, E); }
    for (const x of [140, 690]) { p.poly([[x - 17, 182], [x + 17, 181], [x + 15, 366], [x - 15, 367]], E, 8); for (const y of [212, 262, 316]) p.dot(x, y, 6, "#2d2020"); }
    p.stroke([[676, 176], [676, 150], [778, 146]], 20); p.stroke([[676, 176], [676, 150], [778, 146]], 10, "#5d6470"); p.g.save(); p.g.translate(776, 150); p.g.scale(1.35, 1.35); lampiaoMao(p, [0, 0], -b * 2, false); p.g.restore(); // o lampião do Tonho, apagado, pendurado na frente
    g.restore();
    p.band([[1010, 252 + b * 8], [1196, 213 + b * 8]], M, 26, 9, "round");
    const c: P2 = [420, 404], r = 188; g.save(); g.translate(c[0], c[1]); g.rotate(G * 6.283); g.translate(-c[0], -c[1]); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; p.band([c, [c[0] + Math.cos(a) * (r - 16), c[1] + Math.sin(a) * (r - 16)]], C, 24, 7); } g.restore();
    g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.arc(c[0], c[1], r - 40, 0, 7, true); g.fillStyle = M; g.fill("evenodd"); p.poly(elipse(c[0], c[1], r, r), null, 10); p.poly(elipse(c[0], c[1], r - 40, r - 40), null, 7); p.poly(elipse(c[0], c[1], r - 11, r - 11), null, 6); p.stroke(elipse(c[0], c[1], r - 5, r - 5), 9, "#5d6470"); p.poly(elipse(c[0], c[1], r + 1, r + 1), null, 8); p.poly(elipse(c[0], c[1], 38, 38), E, 9); p.poly(elipse(c[0], c[1], 15, 15), "#5d6470", 6); g.restore();
  } };
};
/** feixinho de graveto amarrado, meio em (0,0), deitado, comprimento ~L */
export const feixinho = (p: Pen, L = 330) => { const cs = ["#8a5a32", "#a87342", "#74482a", "#b98550", "#93633a", "#7f5230"]; for (let i = 0; i < 8; i++) { const y = -26 + ((i * 37) % 53), a = -10 + ((i * 7) % 20), x = ((i * 53) % 40) - 20, q = tubo(curva([-L / 2 + x, y + a * 0.6], [0, y * 0.72], [L / 2 + x, y - a], 10), (k) => 17 - 5 * k); p.poly(q, cs[i % 6], 6.5); p.stroke(curva([-L / 2 + x + 18, y + a * 0.6 - 3], [0, y * 0.72 - 3], [L / 4 + x, y - a * 0.5 - 3], 8), 2.6, "#d8a873"); } for (const x of [-60, 64]) { p.stroke(curva([x - 6, -36], [x + 9, 0], [x - 4, 36]), 21); p.stroke(curva([x - 6, -36], [x + 9, 0], [x - 4, 36]), 10, "#7d9a3e"); } p.poly(elipse(L / 2 - 6, -30, 17, 9, 0, 360, -30), "#6da23a", 5); };

// ---------------- cipó e novelo
export const CIPO_C = ["#7c8a34", "#94a044", "#6a7630", "#a3ab52", "#87713a", "#76853a"], CIPO_E = "#474f1f", CIPO_L = "#cdd384";
/** corda de cipó: contorno, corpo, luz e nozinhos com folha */
export const cipo = (p: Pen, c: P2[], w = 22, folhas = 0) => { p.stroke(c, w + 13); p.stroke(c, w, CIPO_C[0]); p.stroke(c.map(([x, y]) => [x + w * 0.16, y + w * 0.2] as P2), w * 0.46, CIPO_C[2]); p.stroke(c.map(([x, y]) => [x - w * 0.16, y - w * 0.18] as P2), w * 0.24, CIPO_L); for (let i = 0; i < folhas; i++) { const j = Math.floor(((i + 0.6) / folhas) * (c.length - 1)), a = Math.atan2(c[Math.min(c.length - 1, j + 1)][1] - c[j][1], c[Math.min(c.length - 1, j + 1)][0] - c[j][0]) + (i % 2 ? 1.1 : -1.1); folhinha(p, c[j], a, w * 1.7, i); } };
export const folhinha = (p: Pen, q: P2, a: number, s: number, i = 0) => { const G = (v: P2[]) => v.map(([x, y]) => gira([q[0] + x * s, q[1] + y * s], a, q)); const f = G(suave([[0, 0], [0.45, -0.42], [1.05, -0.36], [1.6, 0], [1.05, 0.36], [0.45, 0.42]])); p.poly(f, i % 3 === 1 ? "#a9bf4a" : i % 3 === 2 ? "#5f8f36" : "#78a83c", Math.max(4, s * 0.2)); p.stroke(G([[0.1, 0], [1.3, 0]]), Math.max(2, s * 0.09), "#466a22"); };
/** novelo de cipó: voltas de verdade em volta de uma bola. giro em graus; ponta = [ângulo, comprimento] da ponta solta (null = escondida) */
export const novelo2d = (p: Pen, c: P2, r: number, giro: number, o: { folhas?: boolean; esc?: number } = {}) => {
  const g = p.g, w = Math.max(9, r * 0.205); g.save(); g.translate(c[0], c[1]); g.rotate(rad(giro)); p.poly(elipse(0, 0, r, r), CIPO_E, r * 0.09 + 3);
  // cada volta é um grande círculo inclinado (meia elipse da frente); camadas com eixos diferentes
  const volta = (eixo: number, d: number, k: number, cor: string) => { // faixa a distância d do centro, eixo em graus, k = curvatura
    const a = rad(eixo), h = Math.sqrt(Math.max(0, 1 - d * d)) * r * 0.985, P: P2[] = []; for (let i = 0; i <= 18; i++) { const u = i / 18, th = Math.PI * u, x = -Math.cos(th) * h, y = d * r * 0.93 + Math.sin(th) * k * h; P.push([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); }
    p.stroke(P, w + Math.max(3.5, r * 0.06)); p.stroke(P, w, cor); p.stroke(P.map(([x, y]) => [x + Math.sin(a) * -w * 0.2, y + Math.cos(a) * w * 0.2] as P2), w * 0.36, shade(cor, 0.74)); p.stroke(P.slice(2, -2).map(([x, y]) => [x + Math.sin(a) * w * 0.2, y - Math.cos(a) * w * 0.2] as P2), w * 0.2, mix(cor, "#f4f2b8", 0.55)); };
  const B = elipse(0, 0, r * 1.02, r * 1.02); p.clip(B, () => {
    for (const [i, d] of [-0.86, -0.62, -0.38, -0.12, 0.14, 0.4, 0.66, 0.88].entries()) volta(-24, d, 0.3, CIPO_C[i % 6]);
    for (const [i, d] of [0.3, 0.55, 0.8].entries()) volta(62, d, 0.34, CIPO_C[(i + 3) % 6]);
    for (const [i, d] of [0.34, 0.6, 0.85].entries()) volta(205, d, 0.36, CIPO_C[(i + 1) % 6]);
    for (const [i, d] of [-0.22, 0.02, 0.26].entries()) volta(-62, d, 0.16, CIPO_C[(i * 2 + 1) % 6]);
  });
  p.poly(elipse(0, 0, r, r), null, r * 0.075 + 3);
  if (o.folhas !== false) { folhinha(p, [r * 0.62, -r * 0.7], -0.7, r * 0.34, 0); folhinha(p, [-r * 0.94, -r * 0.1], 2.7, r * 0.28, 1); folhinha(p, [r * 0.3, r * 0.9], 1.2, r * 0.26, 2); }
  g.restore();
  // luz e sombra fixas (não giram com ele)
  const E = elipse(c[0], c[1], r * 0.985, r * 0.985); luzCima(p, E, [c[0] - r * 0.38, c[1] - r * 0.44], r * 0.95, "rgba(255,250,196,0.34)"); p.clip(E, () => { const s = g.createRadialGradient(c[0] - r * 0.3, c[1] - r * 0.36, r * 0.7, c[0] - r * 0.3, c[1] - r * 0.36, r * 1.5); s.addColorStop(0, "rgba(30,20,44,0)"); s.addColorStop(1, `rgba(30,20,44,${0.5 + (o.esc ?? 0)})`); g.fillStyle = s; g.fillRect(c[0] - r * 1.1, c[1] - r * 1.1, r * 2.2, r * 2.2); });
};
export const UN_NOV = 0.0005;
/** o novelo num cartão próprio: `pos` = centro da bola (m), r em metros */
export const noveloSprite = (id: string, pos: V3, r: number, giro: number, x: Partial<Sprite> & { esc?: number } = {}): Sprite => { const { esc = 0, ...e } = x, G = Math.round(giro / 6) * 6, R = Math.round((r / UN_NOV) / 8) * 8; return { id, key: `nv${R}|${((G % 360) + 360) % 360}|${esc}`, w: 1160, h: 1160, pe: [580, 580], un: UN_NOV, pos, sombra: 0, ...e, draw: (p) => novelo2d(p, [580, 580], R, G, { esc }) }; };

// ---------------- olhos âmbar no escuro
/** par de olhos: ab = abertura 0..1; ri = aperta de riso; conf = confuso (um olho menor, sobrancelha); olhar -1..1; meio do par em `pos`. dist entre os olhos ~0,13 m com un 0,0005 */
export const olhos = (id: string, pos: V3, o: { ab: number; ri?: number; conf?: number; olhar: P2; perto?: number }, x: Partial<Sprite> = {}): Sprite => {
  const q = (v: number, n = 8) => Math.round(v * n) / n, ab = q(o.ab), ri = q(o.ri ?? 0), co = q(o.conf ?? 0), ox = q(o.olhar[0]), oy = q(o.olhar[1]);
  return { id, key: `ol${ab}|${ri}|${co}|${ox}|${oy}`, w: 640, h: 420, pe: [320, 210], un: 0.0005, pos, aceso: true, sombra: 0, ...x, draw: (p) => { const g = p.g; if (ab < 0.05) return; if (ri > 0.55) { for (const s of [-1, 1]) { const cx = 320 + s * 118, hal = g.createRadialGradient(cx, 210, 20, cx, 210, 170); hal.addColorStop(0, "rgba(255,170,40,0.4)"); hal.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = hal; g.fillRect(cx - 200, 0, 400, 420); const A = curva([cx - 76, 244], [cx, 150 + 18 * (1 - ri) * 4], [cx + 76, 244], 16); p.stroke(A, 44, "#e88414"); p.stroke(A, 27, "#ffcf52"); } return; }
    for (const s of [-1, 1]) { const cx = 320 + s * 118, cy = 214 + (co ? s * 12 * co : 0), rx = 74, ry = 84 * ab * (1 - 0.3 * co * (s > 0 ? 1 : 0.2)), hal = g.createRadialGradient(cx, cy, 20, cx, cy, 170); hal.addColorStop(0, `rgba(255,170,40,${0.42 * ab})`); hal.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = hal; g.fillRect(cx - 200, 0, 400, 420);
      g.save(); g.beginPath(); // recorte: pálpebra de baixo sobe no riso, a de cima desce no confuso
      const teto = cy - ry + co * 34, chao = cy + ry - ri * ry * 1.02; const T: P2[] = []; for (let i = 0; i <= 16; i++) { const k = i / 16, xx = cx - rx - 8 + k * (2 * rx + 16); T.push([xx, teto - 14 + co * s * (k - 0.5) * 44]); } for (let i = 16; i >= 0; i--) { const k = i / 16, xx = cx - rx - 8 + k * (2 * rx + 16); T.push([xx, chao + 8 - ri * 44 * Math.sin(Math.PI * k)]); } T.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.clip();
      const E = elipse(cx, cy, rx, ry), gr = g.createRadialGradient(cx, cy + 10, 10, cx, cy, rx * 1.1); gr.addColorStop(0, "#fff0a8"); gr.addColorStop(0.55, "#ffbf3a"); gr.addColorStop(1, "#e07a12"); g.beginPath(); E.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.fillStyle = gr; g.fill();
      const px = cx + ox * 26, py = cy + oy * 26; p.poly(elipse(px, py, 31, Math.min(ry * 0.72, 44)), "#2a120c", 0); p.dot(px - 12, py - 16, 10, "#fff6d8"); g.restore(); }
  } };
};
/** folhas grudadas: lista [x, y, ângulo, tamanho] */
export const grudadas = (p: Pen, L: [number, number, number, number][]) => L.forEach(([x, y, a, s], i) => { const G = (v: P2[]) => v.map(([m, n]) => gira([x + m * s, y + n * s], rad(a), [x, y])), f = G(suave([[-1, 0], [-0.45, -0.5], [0.3, -0.52], [1.05, 0], [0.3, 0.52], [-0.45, 0.5]])); p.poly(f, ["#c98a34", "#7f9a3a", "#b5622c"][i % 3], 5); p.stroke(G([[-0.85, 0], [0.8, 0]]), 3, "#6a4218"); });
void shade;

// ---------------- lampião do elenco (o da mão do Saci, com vidro que apaga) e o brilho dele num cartão aceso
export const LAMP_Y = 68; // da mão até o meio do vidro
export const lampiaoMao = (p: Pen, h: P2, bal = 0, on = true) => {
  const G = (pts: P2[]) => pts.map((q) => gira(q, rad(bal), h)), [x, y] = h, M = "#8a4f2c", E = "#5e331c";
  p.stroke(G(elipse(x, y + 26, 26, 30, 180, 360)), 11); p.stroke(G(elipse(x, y + 26, 26, 30, 180, 360)), 4, "#b9b2b8");
  p.poly(G([[x - 11, y + 8], [x + 11, y + 8], [x + 14, y + 22], [x - 14, y + 22]]), E, 6); p.poly(G([[x - 20, y + 20], [x + 20, y + 20], [x + 31, y + 40], [x - 31, y + 40]]), M, 7);
  const v = G(suave([[x - 23, y + 40], [x + 23, y + 40], [x + 31, y + 66], [x + 25, y + 94], [x - 25, y + 94], [x - 31, y + 66]])); p.poly(v, on ? "#ffe49a" : "#5a6480", 7);
  if (on) { p.poly(G([[x, y + 44], [x + 13, y + 70], [x + 8, y + 90], [x - 8, y + 90], [x - 13, y + 70]]), "#ff9a2a", 0); p.poly(G([[x, y + 60], [x + 7, y + 78], [x, y + 90], [x - 7, y + 78]]), "#fff8dc", 0); } else p.stroke(G([[x, y + 92], [x, y + 80]]), 5, "#2a2030");
  p.stroke(G([[x - 12, y + 46], [x - 18, y + 66], [x - 13, y + 88]]), 3.5, on ? "#fffbe6" : "#aab4cc"); p.stroke(G([[x - 31, y + 67], [x + 31, y + 67]]), 3.5, E);
  p.poly(G([[x - 33, y + 93], [x + 33, y + 93], [x + 29, y + 116], [x - 29, y + 116]]), M, 7); p.stroke(G([[x - 26, y + 101], [x + 14, y + 101]]), 4, "#c07a48");
};
/** halo quente do vidro (cartão aceso, por cima do lampião) */
export const brilhoLamp = (id: string, pos: V3, un: number, I = 1): Sprite => { const k = Math.round(I * 8) / 8; return { id, key: `br${k}`, w: 420, h: 420, pe: [210, 210], un, pos, aceso: true, sombra: 0, draw: (p) => { const g = p.g, a = g.createRadialGradient(210, 210, 6, 210, 210, 205); a.addColorStop(0, `rgba(255,214,120,${0.8 * k})`); a.addColorStop(0.16, `rgba(255,178,70,${0.42 * k})`); a.addColorStop(0.5, `rgba(255,140,40,${0.13 * k})`); a.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = a; g.fillRect(0, 0, 420, 420); } }; };
