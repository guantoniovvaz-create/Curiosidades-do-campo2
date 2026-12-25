// O POVO do NT6: homem de túnica marrom, amigo, aldeão da capa e a vila medieval. Mesmo traço dos bonecos do canal (contorno ameixa,
// cabeça grande, olho simples), com túnica, manga e mão de verdade. A pose é a mesma `Pose` do mundoSaci (seq, soma, CARA, arredonda).
import { Blob, INK, Pen, blobPts, headBlob, mix, mul, shade, thickAngle } from "../pisa/toon";
import { GENTE, Sprite, V3, cl } from "./contrato";
import { BASE, LUZ, Olho, P2, Pose, Rosto, afina, arredonda, boca, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { ENVELOPE, luzCima, sombraBaixo, suave, tubo } from "./elenco_bichos";

const SH_SKIN: [number, number, number] = [0.94, 0.82, 0.8], SH_PANO: [number, number, number] = [0.62, 0.62, 0.72], FERRO = "#4c4450", PAU = "#8a5a34";
export type Roupa = {
  nome: string; sem: number; pele: string; tunica: string; barra?: string; hem: number; larg?: number; cinto?: "corda" | "couro" | "faixa"; cintoCor?: string; meia: string; pe: "descalco" | string;
  cabeca: "cabelo" | "capuz" | "touca" | "lenco" | "gorro" | "boina" | "tranca" | "calvo" | "coque" | "chapeu"; cor2?: string; cabelo: string; barba?: "curta" | "cheia" | "longa" | "bigode"; barbaCor?: string; nariz: number;
  manto?: string; xale?: string; remendo?: boolean; avental?: string; crianca?: boolean; bochecha?: number; sobr?: string;
};
export const HOMEM: Roupa = { nome: "homem", sem: 3, pele: "#e9bb90", tunica: "#8f6440", hem: 236, cinto: "corda", meia: "#e9bb90", pe: "descalco", cabeca: "cabelo", cabelo: "#5a3822", barba: "curta", barbaCor: "#6a432a", nariz: 1, remendo: true };
export const AMIGO: Roupa = { nome: "amigo", sem: 7, pele: "#eeb48c", tunica: "#34548c", barra: "#23396a", hem: 128, larg: 1.2, cinto: "couro", cintoCor: "#6e4022", meia: "#6b5a4c", pe: "#5a3622", cabeca: "cabelo", cabelo: "#a84a22", barba: "cheia", barbaCor: "#c05a28", nariz: 1.25, manto: "#6d5a4e" };
export const ALDEAO: Roupa = { nome: "aldeao", sem: 5, pele: "#f0b78e", tunica: "#6c7f3a", hem: 170, cinto: "corda", meia: "#7a5a40", pe: "#7a4a2a", cabeca: "capuz", cor2: "#9a5630", cabelo: "#3e2618", barba: "curta", barbaCor: "#553220", nariz: 1.75 };
export const MULHER: Roupa = { nome: "mulher", sem: 11, pele: "#f6cba4", tunica: "#a8424c", hem: 262, larg: 1.02, meia: "#5a4636", pe: "#5a3a2a", cabeca: "touca", cor2: "#fbf5e6", cabelo: "#8a5a30", nariz: 0.8, xale: "#e0b860", bochecha: 0.5 };
export const MENINA: Roupa = { nome: "menina", sem: 14, pele: "#f7cda6", tunica: "#dc9a34", hem: 196, larg: 0.92, meia: "#7a5a48", pe: "#6a4028", cabeca: "tranca", cabelo: "#7a4524", nariz: 0.6, crianca: true, bochecha: 0.8, avental: "#f2e8d2" };
export const VELHO: Roupa = { nome: "velho", sem: 21, pele: "#edc3a2", tunica: "#77708c", hem: 240, cinto: "corda", meia: "#6a5a58", pe: "#4e3a34", cabeca: "calvo", cabelo: "#ece8e0", barba: "longa", barbaCor: "#f2eee6", nariz: 1.5, manto: "#54506a", sobr: "#cfc8c0" };
export const MOCO: Roupa = { nome: "moco", sem: 9, pele: "#d99e70", tunica: "#3c8480", hem: 118, cinto: "couro", cintoCor: "#5e3820", meia: "#c89a4a", pe: "#5a3622", cabeca: "gorro", cor2: "#d23a34", cabelo: "#2c1c16", nariz: 1.05 };
export const LENCO: Roupa = { nome: "lenco", sem: 17, pele: "#d8a077", tunica: "#77508e", hem: 262, meia: "#5a4636", pe: "#4e3226", cabeca: "lenco", cor2: "#4a90b8", cabelo: "#3a221a", nariz: 1.1, avental: "#e6d8bc", bochecha: 0.3 };
export const GORDO: Roupa = { nome: "gordo", sem: 25, pele: "#f4bd98", tunica: "#c8743a", hem: 140, larg: 1.3, cinto: "couro", cintoCor: "#59351f", meia: "#6b5a4c", pe: "#4e3226", cabeca: "boina", cor2: "#5a7f46", cabelo: "#4a2c1a", barba: "bigode", barbaCor: "#4a2c1a", nariz: 1.6, bochecha: 0.6 };
export const AVO: Roupa = { nome: "avo", sem: 31, pele: "#f0cbb0", tunica: "#4f6a78", hem: 266, meia: "#5a4636", pe: "#4e3226", cabeca: "coque", cabelo: "#dcd6d0", nariz: 1.2, xale: "#b8586a", bochecha: 0.4, sobr: "#b8b0aa" };
export const GURI: Roupa = { nome: "guri", sem: 28, pele: "#e6ad80", tunica: "#5f8a4c", hem: 120, larg: 0.95, cinto: "corda", meia: "#a8805a", pe: "#6a4028", cabeca: "gorro", cor2: "#e0902c", cabelo: "#5a3420", nariz: 0.65, crianca: true, bochecha: 0.7 };

export type Mao = "punho" | "aberta" | "tres" | "concha" | "aponta" | "juntas" | "some";
export type Item = "tocha" | "vela" | "lanterna" | "cajado" | "envelope" | "giz" | "gorro" | "corda" | null;
/** o que a Pose não tem: joelho no chão, costas, bochecha corada, lágrima, mão e objeto de cada lado, passo de lado */
export type Mais = { joelho: boolean; costas: boolean; cora: number; frio: number; lagrima: number; lado: boolean; hE: Mao; hD: Mao; iE: Item; iD: Item; aE: number; aD: number; semGorro: boolean; bal: number; luzR: number; corte: number; capinha: number };
export const M0: Mais = { joelho: false, costas: false, cora: 0, frio: 0, lagrima: 0, lado: false, hE: "punho", hD: "punho", iE: null, iD: null, aE: 0, aD: 0, semGorro: false, bal: 0, luzR: 0, corte: 0, capinha: 0 };
const OMBRO = 447;
/** a mão da pose em unidades do desenho (300 = meio, 975 = sola) */
export const maoEm = (P: Pose, q: "E" | "D"): P2 => [300 + P.q[0] + (q === "E" ? P.mE[0] : P.mD[0]), OMBRO + P.q[1] + (q === "E" ? P.mE[1] : P.mD[1])];

// ---------------- olho com brilho
const olhoCom = (k: Olho, lid: number): Olho => (lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k) : k);
const olho = (p: Pen, kind: Olho, x: number, ey: number, u: number, side: number, look: P2, pele: string, ro: number) => {
  const lx = x + look[0] * 3.4 * u, ly = ey + look[1] * 3.4 * u, lw = 3.8 * u, br = (cx: number, cy: number, r: number) => p.dot(cx - r * 0.5, cy - r * 0.7, r * 0.42, "#ffffff");
  switch (kind) {
    case "dot": p.ell(lx, ly, 4.8 * u, 6.9 * u, INK, 0); br(lx, ly, 4.8 * u); break;
    case "small": p.ell(lx, ly, 3.6 * u, 5 * u, INK, 0); br(lx, ly, 3.4 * u); break;
    case "lid": p.ell(lx, ey - u, 7.4 * u, 7 * u, INK, 0, 0, 180); p.dot(lx - 2.6 * u, ey + 1.6 * u, 1.5 * u, "#ffffff"); p.stroke(curva([x - 9.5 * u, ey - 0.4 * u], [x, ey - 1.8 * u], [x + 9.5 * u, ey - 0.4 * u]), lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 3 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8.4 * u, 6.6 * u, 200, 340, lw * 1.05); break;
    case "dash": p.arc(x, ey - 3 * u, 8.5 * u, 4.6 * u, 20, 160, lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    default: { const r = 11.5 * u * ro, px = x + look[0] * 6 * u * ro - (look[0] ? 0 : side * 1.5 * u), py = ey + look[1] * 5.5 * u * ro + (look[1] ? 0 : 1.2 * u); p.ell(x, ey, r, r * 1.08, "#ffffff", 2.8 * u); p.dot(px, py, 4 * u); p.dot(px - 1.4 * u, py - 1.6 * u, 1.3 * u, "#ffffff"); if (kind === "shockHalf") { p.ell(x, ey, r, r * 1.08, pele, 0, 180, 360); p.stroke([[x - r, ey], [x + r, ey]], 2.8 * u); } }
  }
};
// ---------------- mão
const mao = (p: Pen, H: P2, ang: number, tipo: Mao, pele: string, s: number, k = 1) => {
  if (tipo === "some") return;
  const G = (q: P2[]): P2[] => q.map(([x, y]) => gira([H[0] + x * k, H[1] + y * k * s], ang, H)), dedo = (a0: number, L: number, w = 13): P2[] => { const a = rad(a0); return G([[8 * Math.cos(a), 12 * Math.sin(a)], [(14 + L) * Math.cos(a), (14 + L) * Math.sin(a)]]); };
  const linhas = (D: P2[][], w: number) => { for (const d of D) p.stroke(d, w * k + 13); for (const d of D) p.stroke(d, w * k, pele); };
  if (tipo === "aberta" || tipo === "tres" || tipo === "aponta") {
    const D = tipo === "aberta" ? [dedo(-34, 25), dedo(-10, 30), dedo(14, 28), dedo(36, 22)] : tipo === "tres" ? [dedo(-28, 32), dedo(0, 36), dedo(28, 32)] : [dedo(0, 34)];
    p.dot(H[0], H[1], 27 * k); linhas([...D, dedo(tipo === "aberta" ? -78 : 82, tipo === "aberta" ? 18 : 8)], 13); p.dot(H[0], H[1], 20 * k, pele); return;
  }
  if (tipo === "concha") { p.poly(G(suave([[-14, -20], [18, -24], [34, -8], [34, 10], [18, 24], [-14, 20]])), pele, 8); p.stroke(G([[8, -8], [30, -3]]), 3.5, mul(pele, SH_PANO)); p.stroke(G([[8, 6], [30, 7]]), 3.5, mul(pele, SH_PANO)); return; }
  p.dot(H[0], H[1], 28 * k); p.dot(H[0], H[1], 21 * k, pele);
  const esc = mul(pele, [0.7, 0.58, 0.56]); for (const y of [-8, 1, 10]) p.stroke(G([[6, y], [18, y * 1.05]]), 3.4, esc); const t = G(elipse(-3, -15, 13, 8, 0, 360, 12)); p.poly(t, pele, 5.5);
};
// ---------------- o que vai na mão (desenhado antes dos dedos)
const TOCHA_ALT = 104;
const item = (p: Pen, H: P2, it: Item, ang: number, cor?: string) => {
  const g = p.g; g.save(); g.translate(H[0], H[1]); g.rotate(rad(ang));
  if (it === "tocha") { const c = tubo([[0, 92], [0, 0], [0, -62]], (k) => 20 + 6 * k); p.poly(c, PAU, 8); p.stroke([[-4, 84], [-5, -40]], 4, "#b07c4c"); p.poly([[-24, -52], [24, -52], [34, -104], [-34, -104]], FERRO, 8); p.stroke([[-27, -66], [27, -66]], 6, "#8a7c80"); p.stroke([[-31, -92], [31, -92]], 6, "#8a7c80"); }
  else if (it === "vela") { p.poly([[-13, 10], [13, 10], [12, -66], [-12, -66]], "#fff3d6", 7); p.poly(suave([[-13, -58], [-4, -64], [10, -60], [13, -44], [6, -34], [0, -50], [-8, -38]]), "#fffdf4", 0); p.poly(elipse(0, 14, 36, 10), "#a8743c", 7); p.stroke([[0, -66], [0, -76]], 5); }
  else if (it === "lanterna") { p.stroke(curva([-20, 34], [0, 4], [20, 34]), 6, INK); p.poly([[-30, 34], [30, 34], [22, 18], [-22, 18]], FERRO, 7); p.poly([[-26, 34], [26, 34], [30, 108], [-30, 108]], "#ffc65a", 7); p.poly(elipse(0, 80, 14, 24), "#fff6d0", 0); p.stroke([[0, 34], [0, 108]], 5); p.poly([[-36, 108], [36, 108], [32, 122], [-32, 122]], FERRO, 7); }
  else if (it === "cajado") { const c = [...curva([44, -196], [4, -214], [2, -150], 8), [0, -60], [0, 180], [0, 500]] as P2[]; p.poly(tubo(c, () => 17), "#7a5232", 8); p.stroke([[-3, -140], [-3, 460]], 4, "#a8784a"); }
  else if (it === "envelope") ENVELOPE(p, 0, -20, 0, 0.98);
  else if (it === "gorro") { p.poly(suave([[-46, 30], [-50, -4], [-16, -30], [30, -26], [52, 2], [74, 26], [60, 34], [44, 26], [40, 36]]), cor ?? "#d23a34", 8); p.stroke([[-44, 30], [38, 36]], 22); p.stroke([[-44, 30], [38, 36]], 12, mix(cor ?? "#d23a34", "#ffffff", 0.16)); }
  else if (it === "giz") { p.poly([[-7, -44], [7, -44], [8, 6], [-8, 6]], "#ffffff", 6); }
  g.restore();
};
/** ponto da chama de cada objeto, relativo à mão */
const FOGO: Partial<Record<Exclude<Item, null>, [P2, number]>> = { tocha: [[0, -TOCHA_ALT], 1], vela: [[0, -74], 0.42], lanterna: [[0, 84], 0.3] };

// ---------------- o boneco
export const pessoa = (p: Pen, o: Roupa, P: Pose, x: Mais) => {
  const g = p.g, H: Blob = { ...headBlob(o.sem, 118, 1), asym: 0.06 * cl(P.vira, -1, 1), rot: 0 }, W = 2 * H.a, HH = 222, u = W / 100, ow = 5 * u, sole = 975, thick = thickAngle(LUZ), lw = o.larg ?? 1;
  const qx = 300 + P.q[0], bot = 664 + P.q[1], chin = 420 + P.q[1], hip = bot - 27, A = rad(P.tr), Q: P2 = [qx, hip], hem = x.joelho ? sole - 4 : Math.min(sole - 22, bot + o.hem), pano = o.tunica, esc = mul(pano, SH_PANO);
  const T = ([a, b]: P2): P2 => gira([a, b], A * (b < hip ? 1 : Math.max(0, 1 - (b - hip) / 170)), Q), TT = (q: P2[]) => q.map(T);
  const S = (s: number): P2 => T([qx + s * 78 * lw + 5 * P.vira, chin + 36]);
  const mE: P2 = [qx + P.mE[0], OMBRO + P.q[1] + P.mE[1]], mD: P2 = [qx + P.mD[0], OMBRO + P.q[1] + P.mD[1]];
  const Ah = A + rad(P.cb), pesc = gira([qx, chin], A, Q), cab: P2 = gira([pesc[0], pesc[1] - H.b], Ah, pesc); cab[0] += P.cd[0]; cab[1] += P.cd[1];
  const med = (P.pe[0][0] + P.pe[1][0]) / 2;
  // manto atrás
  if (o.manto) { const m = TT(suave([[qx - 60 * lw, chin - 6], [qx - 108 * lw, chin + 60], [qx - 128 * lw + x.bal * 10, bot - 10], [qx - 146 * lw + x.bal * 22, Math.min(sole - 60, bot + 170)], [qx - 40, Math.min(sole - 50, bot + 186)], [qx + 60, Math.min(sole - 50, bot + 186)], [qx + 146 * lw + x.bal * 22, Math.min(sole - 60, bot + 170)], [qx + 128 * lw + x.bal * 10, bot - 10], [qx + 108 * lw, chin + 60], [qx + 60 * lw, chin - 6]])); p.gradFill(m, o.manto, mul(o.manto, SH_PANO), LUZ); p.poly(m, null, ow); }
  // pernas e pés
  if (!x.joelho) for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const h: P2 = [qx + s * 34, hip], f: P2 = [300 + s * 40 + P.pe[i][0], sole - 24 + P.pe[i][1]], d = Math.hypot(f[0] - h[0], f[1] - h[1]), L0 = 316, dob = Math.sqrt(Math.max(0, L0 * L0 - d * d)) * 0.4, dir = x.lado ? 1 : s, k: P2 = [(h[0] + f[0]) / 2 + dir * (3 + dob), (h[1] + f[1]) / 2 - dob * 0.2];
    const t = tubo(curva(h, k, f, 12), (z) => 46 - 14 * z), a = rad(P.pg[i]) * dir; p.poly(t, o.meia, 9); if (x.lado && i === 0) p.poly(t, "rgba(40,16,40,0.2)", 0);
    const E = (q: P2[]) => q.map(([a0, b0]) => gira([f[0] + dir * a0, f[1] + b0], a, f));
    if (o.pe === "descalco") { const pe = E(suave([[-20, -14], [16, -16], [44, 0], [58, 12], [54, 24], [-16, 24], [-26, 8]])); p.poly(pe, o.pele, 8); for (const z of [30, 40, 49]) p.stroke(E([[z, 8 + (z - 30) * 0.3], [z + 2, 20]]), 4, mul(o.pele, [0.6, 0.45, 0.42])); }
    else { const b = E(suave([[-22, -34], [18, -34], [22, -8], [50, 6], [56, 20], [48, 25], [-20, 25], [-26, 4]])); p.poly(b, o.pe, 9); p.stroke(E([[-18, -20], [18, -20]]), 5, shade(o.pe, 0.6)); p.stroke(E([[-18, 20], [50, 20]]), 5, shade(o.pe, 0.55)); }
  }
  const armW = 46 * (o.crianca ? 0.9 : 1), pele = o.pele;
  const braco = (s: 1 | -1) => {
    const M = s < 0 ? mE : mD, c = s < 0 ? P.cE : P.cD, a = S(s), lado = (M[0] - a[0]) - (M[1] - a[1]) * 1.25 * s, sinal = (lado >= 0 ? 1 : -1) * (c < 0 ? -1 : 1), dx = M[0] - a[0], dy = M[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), l = 118, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * 0.62 * Math.abs(c), m: P2 = [(a[0] + M[0]) / 2 - (dy / d) * h * sinal, (a[1] + M[1]) / 2 + (dx / d) * h * sinal];
    const cu = curva(a, m, M, 16), corte = cu.slice(0, 15), an = Math.atan2(M[1] - cu[12][1], M[0] - cu[12][0]), man = tubo(corte, (z) => armW * (0.92 + 0.3 * z), true), hm = s < 0 ? x.hE : x.hD, it = s < 0 ? x.iE : x.iD;
    p.poly(man, mix(pano, INK, 0.08), 9.5); p.clip(man, () => { p.stroke(cu.map(([q, w]) => [q + 9, w + 13] as P2), 20, mix(pano, INK, 0.3)); const e = cu[13], n = rad(90) + an; p.stroke([[e[0] + Math.cos(n) * 40, e[1] + Math.sin(n) * 40], [e[0] - Math.cos(n) * 40, e[1] - Math.sin(n) * 40]], 9, o.barra ?? mix(pano, INK, 0.45)); }); p.poly(man, null, 9.5);
    if (it) item(p, M, it, s < 0 ? x.aE : x.aD, o.cor2);
    if (it === "corda") { p.poly(tubo(curva([M[0] - 10, M[1]], [M[0] - 130, M[1] + 60], [M[0] - 300, M[1] + 4], 16), () => 13), "#d8b06a", 7); }
    mao(p, M, it ? (s < 0 ? Math.PI : 0) + rad((s < 0 ? x.aE : x.aD)) : an, hm, pele, it && s < 0 ? -1 : s, o.crianca ? 0.95 : 1);
  };
  if (!P.fE) braco(-1); if (!P.fD) braco(1);
  // túnica
  const w0 = lw * (o.crianca ? 0.94 : 1), hw = (x.joelho ? 172 : 104 + o.hem * 0.14) * w0 + Math.abs(P.pe[0][0] - P.pe[1][0]) * 0.12, bx = x.bal * 14 + med * 0.35;
  const ld: P2[] = suave([[qx - 40 * w0, chin - 16], [qx - 84 * w0, chin + 12], [qx - 100 * w0, chin + 74], [qx - 88 * w0, chin + 166], [qx - 102 * w0, bot - 6], [qx - hw + bx, hem]], false), rd: P2[] = suave([[qx + hw + bx, hem], [qx + 102 * w0, bot - 6], [qx + 88 * w0, chin + 166], [qx + 100 * w0, chin + 74], [qx + 84 * w0, chin + 12], [qx + 40 * w0, chin - 16]], false);
  const barra: P2[] = []; for (let i = 0; i <= 8; i++) barra.push([qx - hw + bx + (2 * hw * i) / 8, hem + 6 * Math.sin(i * 1.9 + o.sem) + 10 * Math.sin((i / 8) * Math.PI)]);
  const tun = TT([...ld, ...suave(barra, false, 4), ...rd]);
  p.gradFill(tun, pano, esc, LUZ);
  p.clip(tun, () => {
    const cin = chin + 172;
    for (const [k, y] of [[-0.62, 0], [-0.25, 20], [0.2, 10], [0.6, 0]] as const) p.stroke(TT(curva([qx + k * 70 * w0, cin + 26 + y], [qx + k * 92 * w0 + bx * 0.5, (cin + hem) / 2], [qx + k * hw + bx, hem + 14])), 7, mix(pano, INK, 0.34));
    if (o.barra) p.stroke(TT(suave(barra, false, 4).map(([a, b]) => [a, b - 4] as P2)), 30, o.barra);
    if (o.avental && !x.costas) { const a = TT(suave([[qx - 56 * w0, cin - 6], [qx - 66 * w0, hem - 90], [qx - 58 * w0 + bx, hem - 26], [qx + 58 * w0 + bx, hem - 26], [qx + 66 * w0, hem - 90], [qx + 56 * w0, cin - 6]])); p.poly(a, o.avental, 7); p.stroke(TT([[qx - 20, cin + 20], [qx - 24 + bx, hem - 40]]), 5, shade(o.avental, 0.8)); p.stroke(TT([[qx + 24, cin + 20], [qx + 26 + bx, hem - 40]]), 5, shade(o.avental, 0.8)); }
    if (o.remendo && !x.costas) for (const [a, b, c, k, r] of [[30, 40, 44, "#a87a50", 8], [-66, 262, 50, "#74502e", -10]] as const) { const R = TT(([[0, 0], [c, 0], [c, c], [0, c]] as P2[]).map((q) => gira([qx + a + q[0], chin + 40 + b + q[1]], rad(r), [qx + a, chin + 40 + b]))); p.poly(R, k, 4); for (let i = 0; i < 4; i++) { const q0 = R[i], q1 = R[(i + 1) % 4]; for (const z of [0.25, 0.6]) { const m: P2 = [q0[0] + (q1[0] - q0[0]) * z, q0[1] + (q1[1] - q0[1]) * z], n: P2 = [-(q1[1] - q0[1]) / c, (q1[0] - q0[0]) / c]; p.stroke([[m[0] - n[0] * 6, m[1] - n[1] * 6], [m[0] + n[0] * 6, m[1] + n[1] * 6]], 3.5, "#ead2a4"); } } }
    if (!x.costas && !o.xale && o.cabeca !== "capuz") p.stroke(TT(curva([qx - 30 + 6 * P.vira, chin - 6], [qx + 8 * P.vira, chin + 48], [qx + 30 + 6 * P.vira, chin - 6])), 8, mix(pano, INK, 0.5));
  });
  p.inkRing(tun, ow * 0.95, thick);
  const cy0 = chin + 172;
  if (o.cinto) {
    const c = TT(curva([qx - 92 * w0, cy0 - 2], [qx, cy0 + 12], [qx + 92 * w0, cy0 - 2]));
    if (o.cinto === "corda") { p.stroke(c, 24); p.stroke(c, 13, "#e6cc98"); for (let i = 1; i < 14; i += 1) p.stroke([[c[i][0] - 3, c[i][1] - 6], [c[i][0] + 3, c[i][1] + 6]], 3, "#a98850"); const n = T([qx + 26 + 10 * P.vira, cy0 + 12]); for (const [dx, L] of [[-6, 96], [12, 74]] as const) { const e: P2[] = curva(n, [n[0] + dx * 1.4 - x.bal * 6, n[1] + L * 0.55], [n[0] + dx * 1.8 - x.bal * 14, n[1] + L]); p.stroke(e, 21); p.stroke(e, 10, "#e6cc98"); const q = e[e.length - 1]; p.dot(q[0], q[1], 12); p.dot(q[0], q[1], 7.5, "#d4b67c"); const q2 = e[8]; p.dot(q2[0], q2[1], 11); p.dot(q2[0], q2[1], 7, "#e6cc98"); } p.dot(n[0], n[1], 17); p.dot(n[0], n[1], 11, "#e6cc98"); }
    else { p.stroke(c, 40); p.stroke(c, 27, o.cintoCor ?? "#6e4022"); const n = T([qx + 8 * P.vira, cy0 + 11]); if (!x.costas) { p.poly([[n[0] - 19, n[1] - 21], [n[0] + 19, n[1] - 21], [n[0] + 19, n[1] + 21], [n[0] - 19, n[1] + 21]], "#e0b04a", 6); p.poly([[n[0] - 8, n[1] - 9], [n[0] + 8, n[1] - 9], [n[0] + 8, n[1] + 9], [n[0] - 8, n[1] + 9]], o.cintoCor ?? "#6e4022", 4); } }
  }
  // gola do manto, xale e mantelete do capuz
  if (o.manto && !x.costas) { for (const s of [-1, 1]) p.poly(TT(suave([[qx + s * 24, chin - 4], [qx + s * 92 * lw, chin + 10], [qx + s * 112 * lw, chin + 76], [qx + s * 72 * lw, chin + 96], [qx + s * 34, chin + 50]])), o.manto, 9); const b = T([qx + 4, chin + 42]); p.poly(elipse(b[0], b[1], 17, 17), "#d8c08a", 7); }
  if (o.xale) { const X = (s: number) => TT(suave([[qx + s * 20, chin - 10], [qx + s * 92 * w0, chin + 8], [qx + s * 118 * w0, chin + 92], [qx + s * 86 * w0, chin + 138], [qx + s * 20, chin + 128], [qx - s * 26, chin + 84]])); for (const s of [1, -1]) { const q = X(s); p.poly(q, o.xale, 9); p.clip(q, () => { for (const k of [36, 66, 96]) p.stroke(TT(curva([qx + s * 6, chin + k], [qx + s * 60, chin + k + 10], [qx + s * 124, chin + k - 14])), 4.5, shade(o.xale!, 0.72)); }); p.poly(q, null, 9); } if (!x.costas) { const n = T([qx, chin + 92]); p.dot(n[0], n[1], 17); p.dot(n[0], n[1], 10, shade(o.xale, 0.85)); } }
  if (o.cabeca === "capuz") { const m: P2[] = [[qx - 46, chin - 20], [qx - 104 * w0, chin + 6], [qx - 134 * w0, chin + 84]]; for (let i = 0; i <= 8; i++) m.push([qx - 134 * w0 + (268 * w0 * i) / 8, chin + 92 + 30 * Math.sin((i / 8) * Math.PI) + (i % 2 ? 13 : -3)]); m.push([qx + 134 * w0, chin + 84], [qx + 104 * w0, chin + 6], [qx + 46, chin - 20]); const q = TT(m); p.gradFill(q, o.cor2!, mul(o.cor2!, SH_PANO), LUZ); p.poly(q, null, ow * 0.9); if (!x.costas) { const b = T([qx + 6 * P.vira, chin + 44]); p.poly(elipse(b[0], b[1], 15, 15), "#c98a4a", 6); } }
  // cabeça (gira pelo queixo)
  g.save(); g.translate(cab[0], cab[1]); g.rotate(Ah); const hs = o.crianca ? 1.1 : 1; g.scale(hs, hs); cabeca(p, o, P, x, H, u); g.restore();
  if (P.fE) braco(-1); if (P.fD) braco(1);
};
const cabeca = (p: Pen, o: Roupa, P: Pose, x: Mais, H: Blob, u: number) => {
  const hp = blobPts(0, 0, H), ow = 5 * u, v = P.vira, thick = thickAngle(LUZ), a = H.a, b = H.b, pele = o.pele, cor = o.cor2 ?? "#ffffff", cab = o.cabelo, cabE = mul(cab, [0.68, 0.62, 0.66]), tip = x.semGorro && (o.cabeca === "gorro" || o.cabeca === "boina") ? "cabelo" : x.semGorro && o.cabeca === "capuz" ? "cabelo" : o.cabeca;
  const F = P.f, fx = 9 * u * v;
  // atrás da cabeça
  if (tip === "capuz") { const c = suave([[-a * 1.16, b * 0.5], [-a * 1.18, -b * 0.3], [-a * 0.8, -b * 1.06], [-a * 0.1 - 14 * v, -b * 1.34], [a * 0.8, -b * 1.06], [a * 1.18, -b * 0.3], [a * 1.16, b * 0.5], [a * 0.8, b * 1.12], [-a * 0.8, b * 1.12]]); p.gradFill(c, cor, mul(cor, SH_PANO), LUZ); p.poly(c, null, ow); }
  if (tip === "touca" || tip === "lenco") { const c = suave([[-a * 1.08, b * 0.42], [-a * 1.13, -b * 0.3], [-a * 0.78, -b * 1.02], [0, -b * 1.24], [a * 0.78, -b * 1.02], [a * 1.13, -b * 0.3], [a * 1.08, b * 0.42], [a * 0.7, b * 1.04], [-a * 0.7, b * 1.04]]); p.gradFill(c, cor, mul(cor, [0.74, 0.76, 0.86]), LUZ); p.poly(c, null, ow); }
  if (tip === "tranca") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = b * 0.34 + i * 34, q = s * (a * 0.98 + 8 * Math.sin(i * 1.1) + x.bal * 5 * i * 0.4); p.poly(elipse(q, y, 23 - i * 2, 21, 0, 360, s * 20), cab, 7); p.stroke(curva([q - 9, y - 9], [q, y + 4], [q + 9, y - 7]), 3.5, cabE); if (i === 3) { p.poly(elipse(q, y + 24, 12, 7), "#c8323c", 6); p.poly(suave([[q - 10, y + 28], [q + 10, y + 28], [q + 6, y + 52], [q - 6, y + 52]]), cab, 6); } }
  if (tip === "coque") p.poly(elipse(0, -b * 1.16, 44, 36), cab, ow * 0.9);
  if (tip === "cabelo" || tip === "calvo" || tip === "gorro" || tip === "boina") for (const s of [-1, 1]) { const ex = s * a * 0.99 - fx * 0.3; if (!x.costas) { p.poly(elipse(ex, 6 * u, 8.5 * u, 11 * u), pele, ow * 0.85); p.arc(ex, 6 * u, 4 * u, 6 * u, 60, 300, 4, mul(pele, [0.72, 0.56, 0.54])); } }
  if (x.costas) { const c = tip === "capuz" || tip === "touca" || tip === "lenco" || tip === "gorro" || tip === "boina" ? (tip === "gorro" || tip === "boina" ? cab : cor) : tip === "calvo" ? pele : cab; p.shadedFill(hp, c, mul(c, SH_PANO), LUZ, a); if (tip === "cabelo" || tip === "tranca" || tip === "gorro") for (const k of [-0.6, -0.25, 0.1, 0.45]) p.stroke(curva([k * a, -b * 0.7], [k * a * 1.2, 0], [k * a * 1.05, b * 0.72]), 5, mul(c, [0.72, 0.68, 0.72])); if (tip === "tranca") p.stroke([[0, -b * 0.95], [0, b * 0.6]], 5, pele); if (tip === "coque") { for (const k of [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82]) p.stroke(curva([k * a * 0.86, b * 0.72], [k * a * 1.12, -b * 0.25], [k * a * 0.3, -b * 0.93]), 5, mul(c, [0.66, 0.6, 0.64])); p.stroke(curva([-12, -b * 1.38], [22, -b * 1.2], [-6, -b * 1.02]), 5, mul(c, [0.66, 0.6, 0.64])); } if (tip === "capuz" || tip === "lenco" || tip === "touca") p.stroke(curva([-a * 0.5, -b * 0.9], [-a * 0.2, 0], [-a * 0.3, b * 0.9]), 7, mul(c, SH_PANO)); p.inkRing(hp, ow, thick); }
  else { p.shadedFill(hp, pele, mul(pele, SH_SKIN), LUZ, a); luzCima(p, hp, [-a * 0.34, -b * 0.2], a * 0.9, "rgba(255,244,214,0.32)"); }
  if (!x.costas) {
    const co = Math.max(x.cora, o.bochecha ?? 0); if (co) for (const s of [-1, 1]) luzCima(p, hp, [fx + s * 27 * u, 15 * u], 15 * u, `rgba(226,78,60,${0.42 * co})`);
    if (x.luzR) luzCima(p, hp, [0, b * 0.9], a * 1.9, `rgba(255,206,92,${0.6 * x.luzR})`);
    // barba por baixo da boca
    const my = 22 * u, mx = fx * 1.05, bc = o.barbaCor ?? cab, bE = mul(bc, [0.7, 0.64, 0.66]);
    if (o.barba && o.barba !== "bigode") {
      const L = { curta: 0.1, cheia: 0.3, longa: 0.72 }[o.barba], cheia = o.barba !== "curta", low: P2[] = hp.filter((q) => q[1] > b * (cheia ? 0.02 : 0.08)).sort((q, r) => Math.atan2(q[1], q[0]) - Math.atan2(r[1], r[0])).map(([q, r]) => [q * (cheia ? 1.05 : 1.0), r * (cheia ? 1.04 : 1.0) + L * b * Math.pow(cl(r / b), 2.2) * (o.barba === "longa" ? 1 - Math.abs(q / a) * 0.6 : 1)]);
      const z: P2[] = low.map(([q, r], i) => [q, r + (i % 3 === 1 ? 7 * (cheia ? 1.3 : 0.6) : 0)]), topo = suave([[-a * 0.95, b * (cheia ? 0.04 : 0.1)], [-a * 0.84, b * (cheia ? 0.2 : 0.42)], [mx - 26 * u, (cheia ? 17 : 21) * u], [mx - 15 * u, 14.5 * u], [mx, 12 * u], [mx + 15 * u, 14.5 * u], [mx + 26 * u, (cheia ? 17 : 21) * u], [a * 0.84, b * (cheia ? 0.2 : 0.42)], [a * 0.95, b * (cheia ? 0.04 : 0.1)]], false), B = [...topo, ...z];
      p.shadedFill(B, bc, bE, LUZ, a, 0.3); p.clip(B, () => { for (let i = -4; i <= 4; i++) p.stroke(curva([i * 11 * u, 26 * u + (4 - Math.abs(i)) * 5 * u], [i * 11.6 * u, 36 * u + (4 - Math.abs(i)) * 5 * u], [i * 10.6 * u, 47 * u + (4 - Math.abs(i)) * 6 * u]), 4.5, bE); }); p.poly(z, null, 0); p.stroke(z, ow * 0.95); p.stroke(topo, 4.5, bE);
      const rb = Math.max(9, F.b === "O" || F.b === "queixo" ? 13 : 11.5) * u; p.poly(elipse(mx, my + 0.5 * u, rb * (F.bk ?? 1) * 1.05, 6.6 * u), mul(pele, [0.95, 0.76, 0.72]), 0);
    }
    if (tip !== "capuz" && tip !== "touca" && tip !== "lenco") p.inkRing(hp, ow, thick);
    // cabelo
    if (tip === "cabelo" || tip === "tranca" || tip === "coque" || tip === "gorro" || tip === "boina") {
      const linha = tip === "cabelo" ? -0.47 : -0.42, topo = hp.filter((q) => q[1] < b * linha || (tip === "cabelo" && Math.abs(q[0]) > a * 0.86 && q[1] < b * -0.04)).sort((q, r) => Math.atan2(q[0], -q[1]) - Math.atan2(r[0], -r[1])).map(([q, r]) => [q * 1.05, r * 1.06 - 3] as P2);
      if (topo.length > 4) { const [x0, y0] = topo[0], [x1, y1] = topo[topo.length - 1], fr: P2[] = []; const n = 9; for (let i = 1; i < n; i++) { const k = i / n; fr.push([x1 + (x0 - x1) * k, y1 + (y0 - y1) * k - (tip === "cabelo" ? 62 * Math.sin(k * Math.PI) : 30 * Math.sin(k * Math.PI)) + (i % 2 ? 13 : -7) + (tip === "tranca" ? -10 * Math.abs(k - 0.5) : 0)]); } const C = [...topo, ...fr]; p.shadedFill(C, cab, cabE, LUZ, a, 0.35); p.poly(C, null, ow * 0.9); p.clip(C, () => { for (const k of [-0.62, -0.3, 0.02, 0.34, 0.64]) p.stroke(curva([k * a * 0.5 + 6, -b * 1.02], [k * a * 0.9 + 6, -b * 0.8], [k * a * 1.15, -b * 0.42]), 5, cabE); }); if (tip === "tranca") p.stroke([[fx * 0.6, -b * 1.02], [fx * 0.6, -b * 0.76]], 5, pele); }
    }
    if (tip === "calvo") for (const s of [-1, 1]) { const T0 = suave([[s * a * 0.86, -b * 0.56], [s * a * 1.12, -b * 0.4], [s * a * 1.2, -b * 0.02], [s * a * 1.1, b * 0.3], [s * a * 0.94, b * 0.1], [s * a * 0.9, -b * 0.2]]); p.poly(T0, cab, ow * 0.8); p.stroke(curva([s * a * 0.98, -b * 0.4], [s * a * 1.08, -b * 0.1], [s * a * 1.02, b * 0.16]), 4, cabE); }
    // panos em volta do rosto
    if (tip === "capuz" || tip === "touca" || tip === "lenco") {
      const f0 = tip === "capuz" ? 0.86 : 0.88, op = elipse(fx * 0.55, b * 0.1, a * f0, b * (tip === "capuz" ? 0.9 : 0.86)), fora = suave([[-a * 1.14, b * 0.44], [-a * 1.14, -b * 0.36], [-a * 0.76, -b * 1.04], [0, -b * (tip === "capuz" ? 1.24 : 1.2)], [a * 0.76, -b * 1.04], [a * 1.14, -b * 0.36], [a * 1.14, b * 0.44], [a * 0.66, b * 1.06], [0, b * 1.08], [-a * 0.66, b * 1.06]]);
      const g = p.g, anel = () => { g.beginPath(); fora.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); op.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
      const abre = o.barba ? 0.34 : 2; g.save(); g.beginPath(); g.rect(-400, -400, 800, 400 + b * abre); g.clip();
      if (tip !== "capuz") { const fr = suave([[-a * 0.8, -b * 0.3], [-a * 0.4, -b * 0.76], [fx * 0.5, -b * 0.62], [a * 0.4, -b * 0.76], [a * 0.8, -b * 0.3], [a * 0.5, -b * 1.0], [-a * 0.5, -b * 1.0]]); p.poly(fr, cab, 5); }
      anel(); const gr = g.createLinearGradient(-a, -b, a, b); gr.addColorStop(0, cor); gr.addColorStop(1, mul(cor, tip === "capuz" ? [0.7, 0.66, 0.72] : [0.82, 0.84, 0.92])); g.fillStyle = gr; g.fill("evenodd");
      if (tip === "lenco") { g.save(); anel(); g.clip("evenodd"); for (let i = 0; i < 26; i++) p.dot(-a * 1.1 + ((i * 53) % 280), -b * 1.1 + Math.floor(i / 5) * 46 + (i % 2) * 18, 6.5, "#f6e6b4"); g.restore(); }
      p.stroke(op, 8.5); if (tip === "touca") { p.stroke(elipse(fx * 0.55, b * 0.1, a * 0.95, b * 0.93, 150, 390), 5, "#c9c2cc"); for (let i = 0; i < 13; i++) { const q = rad(160 + i * 18.3); p.arc(fx * 0.55 + Math.cos(q) * a * 0.89, b * 0.1 + Math.sin(q) * b * 0.87, 10, 9, (q * 180) / Math.PI + 90, (q * 180) / Math.PI + 270, 4, "#c9c2cc"); } }
      if (tip === "capuz") { p.stroke(elipse(fx * 0.55, b * 0.1, a * 0.95, b * 1.0, 170, 370), 5, mul(cor, SH_PANO)); } g.restore();
      p.stroke(fora.slice(0, 60), ow * 0.9); if (tip === "lenco" && !o.barba) { const n: P2 = [fx * 0.4, b * 1.02]; for (const s of [-1, 1]) p.poly(suave([[n[0], n[1] - 6], [n[0] + s * 46, n[1] + 14], [n[0] + s * 34, n[1] + 46], [n[0] + s * 6, n[1] + 14]]), cor, 7); p.dot(n[0], n[1] + 2, 15); p.dot(n[0], n[1] + 2, 9, mul(cor, [0.8, 0.8, 0.86])); }
    }
    if (tip === "gorro") { const c = suave([[-a * 1.02, -b * 0.4], [-a * 0.98, -b * 0.84], [-a * 0.4, -b * 1.34], [a * 0.3, -b * 1.56], [a * 0.98, -b * 1.34], [a * 1.42, -b * 0.88], [a * 1.24, -b * 0.76], [a * 0.98, -b * 0.94], [a * 0.96, -b * 0.4]]); p.shadedFill(c, cor, mul(cor, SH_PANO), LUZ, a, 0.3); p.stroke(curva([a * 0.4, -b * 1.3], [a * 0.8, -b * 1.16], [a * 0.98, -b * 0.92]), 6, mul(cor, SH_PANO)); p.poly(c, null, ow * 0.95); const bd = curva([-a * 1.05, -b * 0.42], [fx * 0.3, -b * 0.56], [a * 1.02, -b * 0.42]); p.stroke(bd, 48); p.stroke(bd, 34, mix(cor, "#ffffff", 0.16)); }
    if (tip === "boina") { const c = suave([[-a * 1.0, -b * 0.5], [-a * 1.26, -b * 0.86], [-a * 0.7, -b * 1.3], [a * 0.2, -b * 1.36], [a * 1.16, -b * 1.08], [a * 1.2, -b * 0.76], [a * 0.98, -b * 0.5]]); p.shadedFill(c, cor, mul(cor, SH_PANO), LUZ, a, 0.3); p.poly(c, null, ow * 0.95); const bd = curva([-a * 1.0, -b * 0.46], [fx * 0.3, -b * 0.58], [a * 0.98, -b * 0.46]); p.stroke(bd, 34); p.stroke(bd, 21, mul(cor, SH_PANO)); }
    // olhos, sobrancelha, nariz, boca
    const sep = F.o[0] === "shock" || F.o[1] === "shock" ? 13.5 : 14, ey = 0, tinta = o.sobr ?? (o.barbaCor ? mul(o.barbaCor, [0.72, 0.66, 0.68]) : mul(cab, [0.8, 0.76, 0.8]));
    for (const [i, s] of [[0, -1], [1, 1]] as const) {
      const X = fx + s * sep * u * (1 - 0.1 * Math.abs(v) * (s * v > 0 ? 1.6 : 0)), k = olhoCom(F.o[i], P.lid), [dI, dO] = [F.sob[i * 2], F.sob[i * 2 + 1]], by = -(tip === "gorro" || tip === "boina" || tip === "touca" || tip === "lenco" ? 16.5 : 18.5) * u, choque = k === "shock" || k === "shockHalf";
      olho(p, k, X, ey, u, s, F.olhar ?? [0, 0], pele, F.ro ?? 1);
      if (choque) p.stroke(curva([X - s * 9 * u, by + dI * 0.4 * u - 1 * u], [X, by + (dI + dO) * 0.25 * u - 6 * u], [X + s * 10 * u, by + dO * 0.4 * u - 1 * u]), 5.4 * u, tinta); else afina(p, [X - s * 8.5 * u, by + dI * u], [X + s * 9.5 * u, by + dO * u], 6 * u, 3.2 * u, tinta);
      if (P.lid < 1 && o.xale && !choque) for (const z of [0, 1]) p.stroke([[X + s * (8 + z) * u, ey - (2 + z * 3) * u], [X + s * (12 + z) * u, ey - (4 + z * 4) * u]], 3.4);
      if (x.lagrima) { const d = (x.lagrima - 1) % 4; p.ell(X + s * 5 * u, ey + (11 + d * 4.5) * u, 3 * u, 4.6 * u, "#a6dcff", 1.7 * u); }
    }
    const N = o.nariz, nx = fx * 1.75 + (v > 0.2 ? 1 : v < -0.2 ? -1 : 0) * 2 * u, ny = 8 * u, nc = mix(mul(pele, [0.96, 0.82, 0.78]), "#e0563e", 0.4 * Math.max(x.frio, N > 1.4 ? 0.35 : 0)); p.poly(elipse(nx, ny, 6.4 * u * N, 5.6 * u * N), nc, 0); p.arc(nx, ny, 6.4 * u * N, 5.6 * u * N, 15, 190, 2.4 * u, mul(pele, [0.5, 0.34, 0.34])); p.dot(nx - 2 * u * N, ny - 2 * u * N, 1.5 * u * N, "rgba(255,250,235,0.75)");
    boca(p, F.b, mx, my, u, F.bk, F.ba);
    if (o.barba) for (const s of [-1, 1]) afina(p, [mx + s * 1.5 * u, 15 * u], [mx + s * (o.barba === "bigode" ? 21 : 15) * u, (o.barba === "bigode" ? 13 : 18.5) * u], (o.barba === "curta" ? 4.4 : 7) * u, 2 * u, o.barba === "bigode" ? bc : mul(bc, [0.86, 0.8, 0.82]));
  }
};

// ---------------- chama acesa por si (cartão extra, preso no mesmo ponto do boneco)
export const chamaDraw = (p: Pen, f: number, deita = 0, halo: boolean | "curto" = true) => { // 360 x 420, base em (180, 320)
  const g = p.g, w = (k: number) => 10 * Math.sin((f / 8) * Math.PI * 2 + k * 2.4), L = deita * 90;
  if (halo === "curto") { const gr = g.createRadialGradient(180, 236, 10, 180, 236, 118); gr.addColorStop(0, "rgba(255,184,40,0.6)"); gr.addColorStop(0.5, "rgba(255,170,30,0.26)"); gr.addColorStop(0.8, "rgba(255,160,20,0.07)"); gr.addColorStop(1, "rgba(255,160,20,0)"); g.fillStyle = gr; g.fillRect(40, 100, 280, 270); }
  else if (halo) { const gr = g.createRadialGradient(180 + L * 0.4, 250, 10, 180 + L * 0.4, 250, 172); gr.addColorStop(0, "rgba(255,190,80,0.55)"); gr.addColorStop(0.45, "rgba(255,150,50,0.2)"); gr.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = gr; g.fillRect(0, 60, 360, 360); }
  const gota = (s: number, h: number, c: string, ol: number) => { const x = 180, y = 326, P = suave([[x - 40 * s, y - 14], [x - 50 * s + w(0) * 0.4 + L * 0.1, y - 62 * s], [x - 26 * s + w(1) + L * 0.4, y - 118 * s * h], [x + w(2) * 1.2 + L, y - 190 * s * h], [x + 20 * s + w(3) * 0.8 + L * 0.5, y - 120 * s * h], [x + 50 * s + w(4) * 0.4 + L * 0.2, y - 66 * s], [x + 38 * s, y - 14], [x, y]]); p.poly(P, c, ol); };
  gota(1.05, 1 + 0.06 * Math.sin(f * 2.1), "#ff7a1e", 8); gota(0.72, 1.02 + 0.08 * Math.sin(f * 1.7 + 1), "#ffc02e", 0); gota(0.4, 1.05, "#fff6c4", 0);
  const fa = (f * 23) % 90; p.dot(180 + 34 * Math.sin(f * 1.9) + L * 0.8, 150 - fa * 0.8, 5, "#ffcf5a"); p.dot(180 - 30 * Math.sin(f * 1.3 + 2) + L * 0.7, 190 - fa, 4, "#ffa53a");
};
export type CfgP = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "sombra" | "opac" | "aceso" | "rotY">> & { pos: V3; larg?: number; un?: number; esp?: boolean; /** câmera olhando para +z (s23): a chama sai para o outro lado do cartão */ virado?: boolean; t?: number; deita?: number; /** corta o desenho nesta altura (y do desenho): busto na janela */ corta?: number; esc?: number };
/** cartão de uma pessoa (mais o da chama, se segura fogo). Pés em `pos`. */
export const gentil = (id: string, o: Roupa, P0: Pose, x0: Partial<Mais>, c: CfgP): Sprite[] => {
  const P = arredonda(P0), x = arredonda({ ...M0, ...x0 }), { larg = 760, esp, virado, t = 0, deita = 0, corta, esc = 1, un: un0, ...r } = c, un = (un0 ?? GENTE) * (o.crianca ? 0.76 : 1) * esc, pe: P2 = [larg / 2, corta ?? 975], top = 60;
  const S: Sprite = { id, key: `${o.nome}|${larg}|${esp ? 1 : 0}|${corta ?? 0}|${JSON.stringify(P)}|${JSON.stringify(x)}`, w: larg, h: (corta ?? 1000) + top, pe: [pe[0], pe[1] + top], un, sombra: corta ? 0 : 0.32 * (o.crianca ? 0.8 : 1), ...r, draw: (p) => { p.g.save(); p.g.translate(larg / 2, top); if (esp) p.g.scale(-1, 1); p.g.translate(-300, 0); pessoa(p, o, P, x); p.g.restore(); } };
  const out = [S], d = esp ? -1 : 1;
  for (const [q, it, a] of [["E", x.iE, x.aE], ["D", x.iD, x.aD]] as const) { const fo = it && FOGO[it]; if (!fo) continue; const h = maoEm(P, q), b = gira([h[0] + fo[0][0], h[1] + fo[0][1]], rad(a), h), f = Math.floor(t * 12 + o.sem) % 8, k = fo[1], bal = a + deita * 30, off: P2 = [(b[0] - 300) * d, b[1] - pe[1]]; out.push({ id: `${id}_f${q}`, key: `ch|${f}|${Math.round(deita * 4)}${virado ? "|v" : ""}`, w: 360, h: 420, un: un * k * 1.05, pe: [180 - off[0] / (k * 1.05), 320 - off[1] / (k * 1.05)], pos: [r.pos[0], r.pos[1], r.pos[2] + (virado ? -0.012 : 0.012)], rotZ: r.rotZ, sx: r.sx, sy: r.sy, aceso: true, draw: (p) => chamaDraw(p, f, Math.round(deita * 4) / 4, virado ? "curto" : true) }); void bal; }
  return out;
};
export const pose = (d: Partial<Pose>): Pose => ({ ...BASE, ...d });
export const cara = (r: Rosto, d: Partial<Rosto>): Rosto => ({ ...r, ...d });
