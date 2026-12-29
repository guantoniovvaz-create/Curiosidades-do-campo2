// Bichos e coisas novas da comédia do milho, no traço dos bonecos: galinha, porco barrigudo, boi de costas que vira a cabeça, saco rasgado, capim cuspido.
import { INK, Pen } from "../pisa/toon";
import { Bicho, CALMO, cabecaDe, casco, sombraBaixo, luzCima, suave, tubo } from "../mundoBoi/elenco_bichos";
import { P2, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { Sprite, V3, cl } from "./contrato";

const r = (v: number, q: number) => Math.round(v / q) * q;
const GRAO = ["#ffd23a", "#f7b81f", "#ffe06a", "#f2a916"];
const h01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** grão de milho: gota amarela com contorno */
const grao = (p: Pen, x: number, y: number, s: number, i: number) => { const a = h01(i) * 6.3; p.poly(suave([[-s, -s * 0.5], [0, -s * 0.95], [s, -s * 0.5], [s * 0.5, s * 0.8], [-s * 0.5, s * 0.8]].map((q) => gira([x + q[0], y + q[1]], a, [x, y])), true, 4), GRAO[i % 4], s * 0.34); p.dot(x - s * 0.25, y - s * 0.3, s * 0.2, "#fff6c8"); };
type Ex = Partial<Sprite> & { pos: V3 };
const olho = (p: Pen, x: number, y: number, rx: number, ry: number, ol: P2, lid: number, pup: number, pele: string, pena = 0) => {
  const E = elipse(x, y, rx, ry); if (lid >= 0.95) { p.arc(x, y - 2, rx, ry * 0.5, 15, 165, 8); return; }
  p.poly(E, "#fffdf6", 8); p.clip(E, () => { const ix = x + ol[0] * rx * 0.45, iy = y + ol[1] * ry * 0.45; p.dot(ix, iy, pup, INK); p.dot(ix - pup * 0.35, iy - pup * 0.4, pup * 0.34, "#ffffff"); if (lid > 0) { const hh = y - ry + 2 * ry * lid; p.poly([[x - 90, y - ry - 40], [x + 90, y - ry - 40], [x + 90, hh + pena * 14], [x - 90, hh - pena * 14]], pele, 7); } }); p.poly(E, null, 8);
};

// ---------------- GALINHA (700 x 760, pés em 350, 735). giro -1..1 vira a cabeça; asa 0..1 sobe as asas ("não fui eu"); bico 0..1 abre
export type Gal = { giro: number; asa: number; bico: number; lid: number; sob: number; pula: number };
export const galinha = (g0: Gal, e: Ex): Sprite => {
  const g = { giro: r(g0.giro, 0.125), asa: r(g0.asa, 0.125), bico: r(g0.bico, 0.25), lid: r(g0.lid, 0.25), sob: r(g0.sob, 0.25), pula: r(g0.pula, 4) };
  return { id: "galinha", key: JSON.stringify(g), w: 760, h: 800, pe: [380, 775], un: 0.00102, sombra: 0, ...e, draw: (p) => {
    const X = 380, y0 = -g.pula, B = "#fffaf0", S = "#e2d4c2", hx = X + g.giro * 26, hy = 235 + y0;
    for (const s of [-1, 1]) { const x = X + s * 62; p.stroke([[x, 640 + y0 * 0.4], [x, 752]], 27); for (const d of [-34, 0, 34]) p.stroke([[x, 748], [x + d, 768]], 23); p.stroke([[x, 640 + y0 * 0.4], [x, 752]], 13, "#f0a020"); for (const d of [-34, 0, 34]) p.stroke([[x, 748], [x + d, 768]], 11, "#f0a020"); }
    for (const [a, L] of [[-62, 190], [-40, 225], [-18, 205]]) { const c = curva([X + 110, 470 + y0], [X + 180, 400 + y0 + a], [X + 110 + L * Math.cos(rad(a)), 470 + y0 + L * Math.sin(rad(a))]); p.poly(tubo(c, (k) => 74 - 26 * k), S, 9); }
    const C = suave([[X - 100, 330 + y0], [X, 290 + y0], [X + 100, 330 + y0], [X + 190, 470 + y0], [X + 170, 610 + y0], [X + 70, 678 + y0], [X - 70, 678 + y0], [X - 170, 610 + y0], [X - 190, 470 + y0]]);
    p.poly(C, B, 11); sombraBaixo(p, C, 440 + y0, 690 + y0, 0.28, "120,80,60"); for (const [x, y] of [[-50, 520], [20, 560], [60, 500], [-20, 610], [-90, 580], [95, 580]]) p.arc(X + x, y + y0, 24, 16, 20, 160, 5, "#d2bfa8");
    for (const s of [-1, 1]) { const a = 78 - 128 * g.asa, o: P2 = [X + s * 158, 440 + y0], t = (L: number, d: number): P2 => [o[0] + s * L * Math.cos(rad(a + d)), o[1] + L * Math.sin(rad(a + d))]; const W = suave([[o[0] - s * 22, o[1] - 34], t(90, -30), t(196, -16), t(178, 0), t(204, 8), t(168, 20), t(178, 34), t(92, 44), [o[0] - s * 26, o[1] + 46]]); p.poly(W, B, 10); p.clip(W, () => { p.stroke([t(60, 6), t(170, -2)], 5, "#cdb9a0"); p.stroke([t(60, 22), t(160, 18)], 5, "#cdb9a0"); }); }
    // crista, cabeça, pescoço
    const cr = g.giro * -14; p.poly(suave([[hx - 58 + cr, hy - 84], [hx - 66 + cr, hy - 150], [hx - 26 + cr, hy - 128], [hx - 4 + cr, hy - 182], [hx + 24 + cr, hy - 130], [hx + 62 + cr, hy - 156], [hx + 58 + cr, hy - 84]]), "#e5382c", 9);
    const N = casco([...elipse(hx, hy, 112, 116), ...elipse(X, 390 + y0, 104, 70)]); p.poly(N, B, 0); p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 760, 372 + y0); p.g.clip(); p.poly(N, null, 11); p.g.restore();
    const bx = hx + g.giro * 74, by = hy + 26, ab = 40 * g.bico;
    for (const s of [-1, 1]) p.poly(elipse(bx + s * 15, by + 66 + ab * 0.7, 17, 30), "#e5382c", 7);
    for (const s of [-1, 1]) { const k = 1 - 0.35 * Math.max(0, g.giro * s); olho(p, hx + g.giro * 48 + s * 50 * k, hy - 26, 32 * k, 40, [g.giro * 0.7, 0], g.lid, 17, "#f3e2cc"); p.stroke([[hx + g.giro * 48 + s * 26 * k, hy - 88 - 14 * g.sob], [hx + g.giro * 48 + s * 78 * k, hy - 80 + 8 * g.sob]], 9); }
    if (ab > 4) { p.poly(suave([[bx - 30, by + 14], [bx + 30, by + 14], [bx + g.giro * 16, by + 30 + ab]]), "#8a2018", 7); p.poly([[bx - 24, by + 22 + ab * 0.5], [bx + 24, by + 22 + ab * 0.5], [bx + g.giro * 18, by + 40 + ab]], "#f0941a", 7); }
    p.poly(suave([[bx - 38, by + 8], [bx, by - 26], [bx + 38, by + 8], [bx + g.giro * 26, by + 44 - ab * 0.4]]), "#ffb02a", 8);
  } };
};

// ---------------- PORCO sentado de frente (1000 x 1050, chão em 1010). bar = tamanho da barriga; infla = bochecha cheia; boca 0..1
export type Porco = { bar: number; infla: number; boca: number; lid: number; olhar: P2; feliz: boolean };
export const porco = (o0: Porco, e: Ex): Sprite => {
  const o = { ...o0, bar: r(o0.bar, 0.02), infla: r(o0.infla, 0.25), boca: r(o0.boca, 0.125), lid: r(o0.lid, 0.25), olhar: o0.olhar.map((v) => r(v, 0.25)) as P2 };
  return { id: "porco", key: JSON.stringify(o), w: 1040, h: 1080, pe: [520, 1040], un: 0.00122, sombra: 0.62, ...e, draw: (p) => {
    const X = 520, C = "#ffb9b0", E = "#e88e88", L = "#ffd6ce", hy = 300 - 26 * (o.bar - 1);
    for (const s of [-1, 1]) { const F = suave([[X + s * 120, 900], [X + s * 330, 880], [X + s * 400, 960], [X + s * 380, 1030], [X + s * 200, 1036], [X + s * 100, 1000]]); p.poly(F, E, 11); p.poly(suave([[X + s * 330, 930], [X + s * 412, 940], [X + s * 424, 1000], [X + s * 392, 1040], [X + s * 330, 1030]]), "#7a4444", 9); p.stroke([[X + s * 372, 986], [X + s * 418, 988]], 6); }
    const B = elipse(X, 1030 - 330 * o.bar, 352 * o.bar, 330 * o.bar); p.poly(B, C, 13); sombraBaixo(p, B, 640, 1050, 0.3, "170,50,60"); p.clip(B, () => p.poly(elipse(X, 1060 - 300 * o.bar, 250 * o.bar, 260 * o.bar), L, 0)); luzCima(p, B, [X - 90, 560], 200, "rgba(255,255,255,0.45)"); p.poly(B, null, 13); p.arc(X, 792, 18, 14, 15, 165, 8, "#b8605e");
    for (const s of [-1, 1]) { const c = curva([X + s * 235, 520], [X + s * 400, 600], [X + s * 190 * o.bar, 720]); p.poly(tubo(c, (k) => 96 - 26 * k), C, 11); p.poly(elipse(c[c.length - 1][0], c[c.length - 1][1] + 8, 40, 34), "#7a4444", 9); }
    for (const s of [-1, 1]) { p.poly(suave([[X + s * 60, hy - 130], [X + s * 130, hy - 232], [X + s * 226, hy - 204], [X + s * 214, hy - 90], [X + s * 150, hy - 60]]), E, 11); p.poly(suave([[X + s * 110, hy - 130], [X + s * 146, hy - 190], [X + s * 196, hy - 176], [X + s * 184, hy - 108]]), "#d8706e", 0); }
    const H = elipse(X, hy, 214, 178); p.poly(H, C, 12); luzCima(p, H, [X - 60, hy - 90], 130, "rgba(255,255,255,0.4)");
    if (o.infla > 0) for (const s of [-1, 1]) p.poly(elipse(X + s * 168, hy + 74, 66 * o.infla + 24, 58 * o.infla + 24), C, 10);
    for (const s of [-1, 1]) p.poly(elipse(X + s * 150, hy + 60, 36, 22), "rgba(255,90,100,0.4)", 0);
    if (o.boca > 0.06) { const M = elipse(X, hy + 108 + 30 * o.boca, 66 + 34 * o.boca, 20 + 72 * o.boca); p.poly(M, "#5a1420", 10); p.clip(M, () => p.poly(elipse(X, hy + 170 + 60 * o.boca, 60, 46), "#f0707c", 6)); } else p.arc(X, hy + 78, 74, 40, o.infla > 0 ? 60 : 25, o.infla > 0 ? 120 : 155, 9);
    const S = elipse(X, hy + 32, 88, 62); p.poly(S, "#f7948c", 11); for (const s of [-1, 1]) p.poly(elipse(X + s * 30, hy + 34, 13, 21), "#7a2a2e", 0); p.arc(X, hy + 8, 58, 26, 205, 300, 7, "#ffd0c8");
    for (const s of [-1, 1]) { const x = X + s * 84, y = hy - 52; if (o.feliz) p.arc(x, y + 12, 34, 28, 195, 345, 11); else olho(p, x, y, 34, 40, o.olhar, o.lid, 18, E, 0); p.stroke([[x - 30, y - 62 + s * 6], [x + 30, y - 62 - s * 6]], 10); }
  } };
};

/** jato de capim cuspido: k 0..1 do voo, para baixo e para a câmera */
export const cuspe = (k0: number, e: Ex): Sprite => { const k = r(k0, 0.04); return { id: "cuspe", key: `${k}`, w: 1000, h: 1000, pe: [500, 400], un: 0.0011, aceso: true, ...e, draw: (p) => {
  for (let i = 0; i < 30; i++) { const a = rad(200 + 320 * h01(i + 0.2)), v = 130 + 420 * h01(i + 0.6), q = 1 - Math.pow(1 - k, 1.8), x = 500 + Math.cos(a) * v * q, y = 400 + Math.sin(a) * v * q * 0.7 + 520 * k * k, g = a + k * 5 * (h01(i) - 0.5), L = 34 + 34 * h01(i + 0.8), A: P2 = [x - Math.cos(g) * L, y - Math.sin(g) * L], Z: P2 = [x + Math.cos(g) * L, y + Math.sin(g) * L]; const c = curva(A, [x + 14, y - 14], Z, 8); p.stroke(c, 21); p.stroke(c, 11, ["#6cc23c", "#4f9f2e", "#9be052"][i % 3]); }
  if (k < 0.45) for (const [x, y, R] of [[430, 470, 60], [560, 480, 70], [500, 540, 80]]) p.poly(elipse(x, y + 160 * k, R * (0.5 + k * 1.4), R * (0.4 + k)), `rgba(214,240,170,${0.6 * (1 - k / 0.45)})`, 0);
} }; };
/** capim em cima do Zé (cabeça em L.cab) */
export const capimNoZe = (p: Pen, cab: P2) => { for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, em = i < 7, x = cab[0] + (em ? (i - 3) * 40 : s * (70 + 60 * h01(i))), y = cab[1] + (em ? -120 - 26 * h01(i + 0.3) : 150 + 90 * h01(i + 0.5)), a = rad(-90 + s * (30 + 60 * h01(i + 0.7))), L = 62, c = curva([x, y], [x + Math.cos(a) * L * 0.6 + 12 * s, y + Math.sin(a) * L], [x + Math.cos(a) * L * 1.2, y + Math.sin(a) * L + (em ? 10 : 46)], 8); p.stroke(c, 21); p.stroke(c, 11, ["#6cc23c", "#4f9f2e", "#9be052"][i % 3]); } };

// ---------------- SACO RASGADO (700 x 720): aniagem murcha, "MILHO" escrito, rasgo com milho escorrendo
export const sacoRasgado = (id: string, lado: 1 | -1, e: Ex): Sprite => ({ id, key: `${lado}`, w: 760, h: 740, pe: [380, 690], un: 0.00122, sombra: 0.5, ...e, draw: (p) => {
  const X = 380, S = suave([[X - 150, 690], [X - 226, 610], [X - 220, 420], [X - 170, 250], [X - 90, 176], [X - 120, 96], [X - 30, 128], [X + 40, 70], [X + 90, 150], [X + 108, 190], [X + 186, 290], [X + 226, 450], [X + 220, 620], [X + 150, 690]]);
  p.poly(S, "#d9b377", 12); p.clip(S, () => { for (let i = 0; i < 52; i++) { p.stroke([[X - 260, 60 + i * 13], [X + 260, 64 + i * 13]], 3, "rgba(130,88,40,0.28)"); p.stroke([[X - 260 + i * 11, 50], [X - 256 + i * 11, 700]], 3, "rgba(255,236,190,0.22)"); } for (const [a, b, c] of [[-120, 210, 60], [-20, 170, 90], [70, 200, 40]]) p.stroke(curva([X + a, 190], [X + a + 20, 270], [X + b * 0.3 + a, 360 + c]), 7, "rgba(110,70,34,0.55)"); }); sombraBaixo(p, S, 330, 700, 0.34, "90,50,20"); p.poly(S, null, 12);
  p.stroke(curva([X - 112, 184], [X, 226], [X + 112, 190]), 20); p.stroke(curva([X - 112, 184], [X, 226], [X + 112, 190]), 9, "#8a5a34");
  p.g.save(); p.g.translate(X - 6, 306); p.g.rotate(-0.05); p.g.font = "900 104px NunitoBlack, DejaVu Sans, sans-serif"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillStyle = "#6a3a1c"; p.g.fillText("MILHO", 0, 0, 330); p.g.restore();
  // rasgo
  const q = lado * 40, F: P2[] = [[X + q - 130, 392], [X + q - 60, 420], [X + q - 10, 384], [X + q + 50, 424], [X + q + 128, 396], [X + q + 104, 470], [X + q + 146, 540], [X + q + 112, 640], [X + q - 112, 640], [X + q - 146, 540], [X + q - 96, 480]];
  p.poly(F, "#7a4a16", 11); p.clip(F, () => { for (let i = 0; i < 90; i++) grao(p, X + q - 150 + 300 * h01(i + 0.1), 440 + 210 * h01(i + 0.5), 19, i); }); p.poly(F, null, 11);
  for (const [a, b, c] of [[-130, 392, -26], [-10, 384, 10], [128, 396, 30]]) p.poly([[X + q + a, b], [X + q + a + c, b + 66], [X + q + a + c * 0.2 + 34, b + 26]], "#f0d29a", 7);
  // monte de grão escorrido
  const M: P2[] = []; for (let i = 0; i < 130; i++) { const u = h01(i + 0.15) * 2 - 1, v = h01(i + 0.65); M.push([X + q + u * 250, 706 - v * 130 * (1 - Math.abs(u)) * (1 - 0.2 * v)]); } M.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => grao(p, x, y, 19, i));
} });

// ---------------- BOI de costas (unidades do boi do mundoBoi, cascos em 1250). `yaw` 180 = olhando para o cocho; menos de 100 = cara por cima do ombro
export type BoiC = { yaw: number; hx: number; hy: number; masca: number; ore: number; rabo: number; cara: Partial<Bicho>; milho: number; fala: number; sobra: boolean; /** 0..1 a bola de milho desce pela garganta (boca fechada); -1 = não */ gole?: number };
const HS = 1.3;
const nuca = (p: Pen, b: BoiC) => { // cabeça vista de trás, em unidades da cabeça
  const s0 = Math.sin(rad(b.yaw)), m = b.masca; const PELO = "#a84f28", ESC = "#7a3319";
  for (const s of [-1, 1]) p.poly(elipse(s * 98 + s0 * 60, 74 + 5 * m, 56 + 9 * m * s + 5 * m, 50 + 4 * m), "#dd9a82", 10); // bochechas cheias aparecendo dos dois lados
  if (s0 > 0.15) p.poly(elipse(s0 * 150, 100, 88, 66), "#eeb096", 10);
  for (const s of [-1, 1]) { const B: P2 = [s * 104, -40], a = rad((s > 0 ? 12 : 168) + s * b.ore), w = 36; const f = suave(([[-20, -22], [40, -w], [104, -w * 0.8], [142, 0], [104, w * 0.8], [40, w], [-20, 22]] as P2[]).map((q) => gira([B[0] + q[0], B[1] + q[1]], a, B))); p.poly(f, ESC, 9);
    const c = curva([s * 78, -88], [s * 176, -150], [s * 172, -256], 18), H = tubo(c, (k) => 58 * (1 - k) + 9); p.poly(H, "#f3e4c0", 9); p.clip(H, () => { p.stroke(c.slice(13), 60, "#5a4038"); p.stroke(c.map(([x, y]) => [x + s * 16, y + 12] as P2).slice(0, 13), 14, "#d2b98a"); }); p.poly(H, null, 9); }
  const S = casco([...elipse(0, -6, 122, 114), ...elipse(s0 * 30, 96, 88, 60)]); p.shadedFill(S, PELO, ESC, rad(-120), 165, 0.3); luzCima(p, S, [-34, -66], 120, "rgba(255,214,160,0.3)"); p.poly(S, null, 10);
  p.poly(suave([[-66, -86], [-52, -132], [-26, -112], [0, -146], [24, -112], [54, -134], [66, -86], [30, -58], [12, -78], [-6, -50], [-26, -78]]), "#d9753a", 8);
};
const bocaCheia = (p: Pen, b: BoiC) => { // milho entre o focinho e o queixo, e uma espiga atravessada
  const s0 = Math.sin(rad(b.yaw)), cx = s0 * 128, y = 184 + 4 * b.masca, k = Math.max(0.6, Math.cos(rad(b.yaw)));
  p.g.save(); p.g.translate(cx + 46 * k, y - 2); p.g.rotate(-0.2 + 0.05 * b.masca); const E = suave([[-20, -34], [70, -36], [112, -24], [130, 0], [112, 24], [70, 36], [-20, 34]]); p.poly(E, "#ffc62e", 9); p.clip(E, () => { for (let i = 0; i < 7; i++) for (let j = -1; j < 2; j++) p.arc(14 + i * 19, j * 22, 9, 10, 0, 360, 4, "#c98410"); }); p.poly(E, null, 9); p.g.restore();
  const M = suave([[cx - 92 * k, y - 34], [cx, y - 26], [cx + 92 * k, y - 34], [cx + 84 * k, y + 20], [cx + 40 * k, y + 46], [cx - 40 * k, y + 46], [cx - 84 * k, y + 20]]); p.poly(M, "#5a1420", 10); p.clip(M, () => { for (let i = 0; i < 46; i++) grao(p, cx + (h01(i + 0.1) * 2 - 1) * 90 * k, y - 30 + 78 * h01(i + 0.5), 17, i); }); p.poly(M, null, 9);
  for (let i = 0; i < 9; i++) grao(p, cx + (i - 4) * 19 * k, y + 34 + 12 * Math.cos((i - 4) * 0.5) + 3 * b.masca * (i % 2 ? 1 : -1), 17, i + 60);
};
export const boiCostas = (b0: BoiC, e: Ex): Sprite => {
  const b: BoiC = { ...b0, yaw: r(b0.yaw, 2), hx: r(b0.hx, 2), hy: r(b0.hy, 2), masca: r(b0.masca, 0.25), ore: r(b0.ore, 4), rabo: r(b0.rabo, 0.1), milho: r(b0.milho, 0.25), fala: r(b0.fala, 0.2), gole: r(b0.gole ?? -1, 0.1) };
  return { id: "boi", key: JSON.stringify(b), w: 1100, h: 1560, pe: [550, 1510], un: 0.0016, sombra: 0.72, ...e, draw: (p) => {
    const g = p.g, X = 550, PELO = "#a84f28", ESC = "#7a3319"; g.save(); g.translate(X, 260);
    // pescoço e cabeça ficam ALÉM do lombo
    const N = casco([...elipse(0, 640, 176, 120), ...elipse(b.hx * 0.75, b.hy + 70, 118, 120)]); p.poly(N, PELO, 11); sombraBaixo(p, N, 360, 700, 0.4); const go = b.gole ?? -1; if (go >= 0) { const G = elipse(0, 440 + 120 * go, 104, 62); p.poly(elipse(0, 440 + 120 * go, 148, 58), PELO, 11); p.poly(G, "#c4683a", 0); p.arc(0, 440 + 120 * go, 104, 58, 20, 160, 9); }
    g.save(); g.translate(b.hx, b.hy); g.scale(HS, HS);
    if (b.yaw > 95) nuca(p, b);
    else { const m = Math.max(b.milho, (b.gole ?? -1) >= 0 ? 1 - (b.gole ?? 0) : 0); if (m > 0) for (const s of [-1, 1]) p.poly(elipse(Math.sin(rad(b.yaw)) * 100 + s * 96, 134, 30 + 34 * m, 32 + 26 * m), "#dd9a82", 10); cabecaDe(p, "boi", { ...CALMO, capa: 0, yaw: b.yaw, masca: b.masca, ab: b.milho > 0 ? 0.6 * b.milho : b.fala, ...b.cara }); if (b.milho > 0) { g.save(); g.translate(0, 160); g.scale(0.4 + 0.6 * b.milho, b.milho); g.translate(0, -160); bocaCheia(p, b); g.restore(); } if (b.sobra) { grao(p, Math.sin(rad(b.yaw)) * 170 - 64, 128, 18, 3); grao(p, Math.sin(rad(b.yaw)) * 170 + 74, 152, 16, 6); } }
    g.restore();
    // pernas, garupa, rabo
    for (const s of [-1, 1]) { const c = curva([s * 132, 860], [s * 176, 1010], [s * 136, 1196], 12), P = tubo(c, (k) => 186 - 108 * Math.min(1, k * 1.5) + (k > 0.85 ? 12 : 0)); p.poly(P, PELO, 11); sombraBaixo(p, P, 880, 1250, 0.25); p.poly([[s * 136 - 44, 1190], [s * 136 + 44, 1190], [s * 136 + 54, 1250], [s * 136 - 54, 1250]], "#3c2a2a", 10); p.stroke([[s * 136, 1204], [s * 136, 1246]], 7, "#8a6a60"); }
    const T = suave([[-96, 548], [0, 530], [96, 548], [196, 610], [258, 740], [262, 880], [206, 990], [90, 1010], [0, 960], [-90, 1010], [-206, 990], [-262, 880], [-258, 740], [-196, 610]]); p.shadedFill(T, PELO, ESC, rad(-120), 300, 0.3); luzCima(p, T, [-90, 640], 210, "rgba(255,200,140,0.4)"); p.poly(T, null, 12); for (const s of [-1, 1]) p.stroke(curva([s * 30, 760], [s * 58, 880], [s * 18, 968]), 7, ESC); p.stroke([[0, 760], [0, 958]], 8, ESC);
    const q = b.rabo, c = curva([0, 566], [30 * q, 740], [130 * q, 900], 16), z = c[c.length - 1]; p.poly(tubo(c, (k) => 46 - 20 * k), "#c4683a", 10); p.poly(suave([[z[0] - 24, z[1] - 22], [z[0] + 24, z[1] - 22], [z[0] + 44 + 26 * q, z[1] + 70], [z[0] + 10 + 50 * q, z[1] + 156], [z[0] - 40 + 26 * q, z[1] + 66]]), "#4a261c", 10);
    g.restore();
  } };
};
/** grãozinho caindo da boca */
export const cai = (id: string, k: number, e: Ex): Sprite => ({ id, key: "g", w: 60, h: 60, pe: [30, 30], un: 0.0013, rotZ: k * 7, opac: cl((1 - k) * 8), ...e, draw: (p) => grao(p, 30, 30, 18, 2) });
