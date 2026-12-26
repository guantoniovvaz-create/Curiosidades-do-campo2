// A GENTE do vídeo das carpas: Zé, Tonho, a vila e o criador chinês. Cabeça, rosto e pose são os do canal (mundoSaci/elenco_corpo); aqui o corpo
// ganha manga, mão de verdade e perna de calça, para segurar feixe, copo e régua da cerca.
import { Blob, INK, Outfit, Pen, blobPts, headBlob, mix, mul, shade, thickAngle } from "../pisa/toon";
import { BASE, LUZ, Olho, P2, Pose, Rosto, TONHO_R, ZE, afina, arredonda, cabeca, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { suave, tubo } from "../mundoBoi/elenco_bichos";
import { GENTE, Sprite, V3 } from "./contrato";

const PANO: [number, number, number] = [0.64, 0.66, 0.74];
export type Mao = "punho" | "aberta" | "aponta" | "chifre" | "palma" | "segura" | "copo" | "some";
export type Roupa = { nome: string; sem: number; o: Outfit; manga?: "curta"; tipo?: "mulher" | "menino" | "velho" | "cone"; saia?: number; crianca?: boolean };
export const R_ZE: Roupa = { nome: "ze", sem: 3, o: ZE }, R_TONHO: Roupa = { nome: "tonho", sem: 7, o: TONHO_R };
export const R_MULHER: Roupa = { nome: "mulher", sem: 11, tipo: "mulher", saia: 210, o: { jacket: "#d9a441", pants: "#5a4636", boots: "#6a3a2a", hat: "hair", hair: "#3a2418", skin: "#c98f68", buttons: "#fff3da" } };
export const R_MENINO: Roupa = { nome: "menino", sem: 14, tipo: "menino", crianca: true, manga: "curta", o: { jacket: "#3f9a6a", pants: "#4a5a8a", boots: "#7a4a2a", hat: "hair", hair: "#6a3a20", skin: "#f0c8a0", buttons: "#e8f4d8" } };
export const R_VELHO: Roupa = { nome: "velho", sem: 21, tipo: "velho", o: { jacket: "#efe8d8", pants: "#6a5a4a", boots: INK, hat: "hair", hair: "#ece8e0", moustache: "#dcd6cc", skin: "#e2a982", buttons: "#a8792c" } };
export const R_CRIADOR: Roupa = { nome: "criador", sem: 5, tipo: "cone", manga: "curta", o: { jacket: "#2d4676", pants: "#59616e", boots: "#3a3034", hat: "hair", hair: "#3c3a40", skin: "#efc69a", buttons: "#c9d3e6" } };

export type Lugar = { E: P2; D: P2; aE: number; aD: number; cab: P2; giro: number; u: number; queixo: number };
/** o que a Pose não tem. `naE`/`naD` desenham o objeto atrás dos dedos daquela mão; `so` separa corpo e braços em dois cartões */
export type Mais = { hE: Mao; hD: Mao; gE: number; gD: number; lado: boolean; so?: "corpo" | "bracos" };
export type Ganchos = { tras?: (p: Pen, m: Lugar) => void; meio?: (p: Pen, m: Lugar) => void; naE?: (p: Pen, m: Lugar) => void; naD?: (p: Pen, m: Lugar) => void; frente?: (p: Pen, m: Lugar) => void; rosto?: (p: Pen, u: number) => void };
export const M0: Mais = { hE: "punho", hD: "punho", gE: 0, gD: 0, lado: false };

export const mao = (p: Pen, H: P2, ang: number, tipo: Mao, pele: string, s: number) => {
  if (tipo === "some") return;
  const G = (q: P2[]): P2[] => q.map(([x, y]) => gira([H[0] + x, H[1] + y * s], ang, H)), dedo = (a0: number, L: number): P2[] => { const a = rad(a0); return G([[8 * Math.cos(a), 12 * Math.sin(a)], [(14 + L) * Math.cos(a), (14 + L) * Math.sin(a)]]); };
  const linhas = (D: P2[][], w: number) => { for (const d of D) p.stroke(d, w + 13); for (const d of D) p.stroke(d, w, pele); };
  if (tipo === "aberta" || tipo === "aponta" || tipo === "chifre") {
    const D = tipo === "aberta" ? [dedo(-34, 25), dedo(-10, 30), dedo(14, 28), dedo(36, 22), dedo(-80, 18)] : tipo === "aponta" ? [dedo(0, 38), dedo(80, 8)] : [dedo(-30, 40), dedo(34, 40), dedo(-84, 14)];
    p.dot(H[0], H[1], 27); linhas(D, 13); p.dot(H[0], H[1], 20, pele);
    if (tipo === "chifre") for (const y of [-6, 7]) p.stroke(G([[12, y], [23, y]]), 9, pele), p.stroke(G([[24, y - 5], [28, y], [24, y + 5]]), 4);
    return;
  }
  if (tipo === "palma") { p.poly(G(suave([[-14, -20], [18, -24], [36, -10], [36, 8], [18, 22], [-14, 20]])), pele, 8); for (const y of [-7, 5]) p.stroke(G([[12, y], [33, y]]), 3.5, mul(pele, PANO)); return; }
  // abraça o copo: dedos deitados por cima do vidro, dedão atrás
  if (tipo === "copo") { const ds = [-24, -8, 8, 23].map((y, i) => [[H[0] + 26, H[1] + y * 1.05], [H[0] - 30 + (i === 3 ? 10 : i === 0 ? 5 : 0), H[1] + y * 1.05 + 2]] .map((q) => gira(q as P2, ang, H))); const pm = gira([H[0] + 24, H[1] + 2], ang, H); p.dot(pm[0], pm[1], 38); for (const d of ds) p.stroke(d, 29); p.dot(pm[0], pm[1], 30, pele); for (const d of ds) p.stroke(d, 16, pele); return; }
  // mão fechada: os nós dos dedos marcam o contorno, um vinco entre cada dedo e o dedão deitado por cima, preso na palma (bola com risco parecia bola de beisebol)
  const esc = mul(pele, [0.62, 0.5, 0.5]), gr = tipo === "segura" ? 1 : 0;
  p.poly(G(suave([[-20, -15], [-4, -21], [11, -22], [21, -17], [20, -11], [26, -6], [24, 0], [26, 6], [21, 11], [20, 18], [9, 23], [-6, 21], [-20, 14]])), pele, 8.5);
  for (const [y, x0] of [[-10.5, 9], [0, 7], [10.5, 8]]) p.stroke(G([[x0, y], [21, y]]), 3.6, esc);
  const dd: P2[] = G(suave([[-12, -19], [0, -26], [13 + 3 * gr, -24 + 4 * gr], [17 + 3 * gr, -17 + 4 * gr], [10 + 2 * gr, -12 + 3 * gr], [0, -12], [-9, -6]], false)); p.poly(dd, pele, 0); p.stroke(dd, 5);
};

const corpo = (p: Pen, R: Roupa, P: Pose, x: Mais, k: Ganchos) => {
  const o = R.o, g = p.g, stout = o.build === "stout", H: Blob = { ...headBlob(R.sem, 118, 1), asym: 0.075 * P.vira, rot: 0 }, W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, thick = thickAngle(LUZ), ow = 5 * u;
  const pern = stout ? 1.32 : 1.4, tor = stout ? 1.15 : 1.1, tw = stout ? 0.94 : 0.8, qx = 300 + P.q[0], bot = sole - pern * HH + P.q[1], chin = bot - tor * HH, hip = bot - 0.12 * HH, A = rad(P.tr), Q: P2 = [qx, hip], omb = sole - (pern + tor) * HH + 0.12 * HH;
  const T: Blob = { a: ((tw / 2) * W) / 1.06, b: 0.5 * (bot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: stout ? 0.17 : 0.12, asym: 0.04 * P.vira, rot: 0, noise: 0.006, seed: R.sem + 7 }, tx = qx + 3 * u * P.vira;
  const S = (s: number): P2 => gira([tx + s * 0.8 * T.a, chin + 0.17 * HH], A, Q), mE: P2 = [qx + P.mE[0], omb + P.q[1] + P.mE[1]], mD: P2 = [qx + P.mD[0], omb + P.q[1] + P.mD[1]];
  const Ah = A + rad(P.cb), pesc = gira([qx, chin], A, Q), cab: P2 = gira([pesc[0], pesc[1] - H.b], Ah, pesc); cab[0] += P.cd[0]; cab[1] += P.cd[1];
  const pele = o.skin!, armW = R.crianca ? 38 : 42;
  const arco = (s: 1 | -1) => { const M = s < 0 ? mE : mD, c = s < 0 ? P.cE : P.cD, a = S(s), lado = M[0] - a[0] - (M[1] - a[1]) * 1.25 * s, sinal = (lado >= 0 ? 1 : -1) * (c < 0 ? -1 : 1), dx = M[0] - a[0], dy = M[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), l = 122, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * 0.62 * Math.abs(c); return curva(a, [(a[0] + M[0]) / 2 - (dy / d) * h * sinal, (a[1] + M[1]) / 2 + (dx / d) * h * sinal], M, 16); };
  const cE = arco(-1), cD = arco(1), an = (c: P2[]) => Math.atan2(c[16][1] - c[12][1], c[16][0] - c[12][0]), L: Lugar = { E: mE, D: mD, aE: an(cE) + rad(x.gE), aD: an(cD) + rad(x.gD), cab, giro: Ah, u, queixo: pesc[1] };
  p.rot = null;
  const braco = (s: 1 | -1) => {
    const cu = s < 0 ? cE : cD, M = s < 0 ? mE : mD, curta = R.manga === "curta", fim = curta ? 9 : 15, jac = mix(o.jacket, INK, 0.06);
    if (curta) { const f = tubo(cu.slice(7), (z) => 27 - 4 * z); p.poly(f, pele, 9); p.clip(f, () => p.stroke(cu.map(([q, w]) => [q + 6, w + 9] as P2), 11, mul(pele, [0.93, 0.8, 0.78]))); p.poly(f, null, 8); }
    // manga em traço grosso: em cotovelo muito dobrado o contorno em polígono se cruzava e fazia uma estrela preta
    const man = cu.slice(0, fim), W0 = armW * (curta ? 1.1 : 1.04), e = man[fim - 1], b = man[fim - 2], n = Math.atan2(e[1] - b[1], e[0] - b[0]) + rad(90), h = W0 * 0.42; p.stroke(man, W0 + 19); p.stroke(man, W0, jac);
    p.stroke(man.map(([q, w]) => [q + 6, w + 9] as P2), W0 - 24, mix(o.jacket, INK, 0.28)); p.stroke(man.map(([q, w]) => [q - 3, w - 5] as P2), W0 - 16, jac); p.stroke([[e[0] + Math.cos(n) * h, e[1] + Math.sin(n) * h], [e[0] - Math.cos(n) * h, e[1] - Math.sin(n) * h]], curta ? 13 : 8, curta ? mix(o.jacket, "#ffffff", 0.22) : mix(o.jacket, INK, 0.45));
    (s < 0 ? k.naE : k.naD)?.(p, L); mao(p, M, s < 0 ? (x.hE === "copo" ? rad(x.gE) : L.aE) : x.hD === "copo" ? rad(x.gD) : L.aD, s < 0 ? x.hE : x.hD, pele, s);
  };
  if (x.so !== "bracos") {
    k.tras?.(p, L);
    // pernas de calça e botina; o joelho dobra sozinho quando o quadril desce
    const calca = mix(o.pants, INK, 0.05), L0 = Math.hypot(7 * u, sole - 24 - (sole - pern * HH - 0.12 * HH));
    for (const [i, s] of [[0, -1], [1, 1]] as const) {
      const h: P2 = [qx + s * 31, hip], f: P2 = [300 + s * 42 + P.pe[i][0], sole - 24 + P.pe[i][1]], d = Math.hypot(f[0] - h[0], f[1] - h[1]), dob = Math.sqrt(Math.max(0, L0 * L0 - d * d)) * 0.44, dir = x.lado ? 1 : s, j: P2 = [(h[0] + f[0]) / 2 + dir * (3 + dob), (h[1] + f[1]) / 2 - dob * 0.25], a = rad(P.pg[i]) * dir;
      const pn = tubo(curva(h, j, f, 12), (z) => (R.tipo === "mulher" ? 28 : 50 - 12 * z)); p.poly(pn, R.tipo === "mulher" ? pele : calca, 9.5); p.clip(pn, () => p.stroke(curva([h[0] + 12, h[1]], [j[0] + 14, j[1]], [f[0] + 13, f[1]], 12), 15, mix(o.pants, INK, 0.26))); p.poly(pn, null, 9);
      const b = suave([[-22, -34], [18, -34], [22, -8], [50, 6], [56, 20], [48, 25], [-20, 25], [-26, 4]]).map(([q, w]) => gira([f[0] + dir * q, f[1] + w], a, f)), bc = o.boots === INK ? "#4a3430" : o.boots; p.poly(b, bc, 9); p.stroke([[-20, 18], [50, 18]].map(([q, w]) => gira([f[0] + dir * q, f[1] + w], a, f)), 5, shade(bc, 0.55));
    }
    if (R.saia) { const hem = Math.min(sole - 40, bot + R.saia), V = suave([[tx - T.a * 0.8, bot - 90], [tx - T.a * 1.05, bot], [tx - T.a * 1.5, hem], [tx, hem + 16], [tx + T.a * 1.5, hem], [tx + T.a * 1.05, bot], [tx + T.a * 0.8, bot - 90]]); p.gradFill(V, o.jacket, mul(o.jacket, PANO), LUZ); p.poly(V, null, ow * 0.9); p.clip(V, () => { for (const z of [-0.6, 0, 0.55]) p.stroke(curva([tx + z * T.a, bot - 20], [tx + z * T.a * 1.2, bot + 60], [tx + z * T.a * 1.5, hem + 10]), 7, mix(o.jacket, INK, 0.3)); }); }
    if (!P.fE && x.so !== "corpo") braco(-1); if (!P.fD && x.so !== "corpo") braco(1);
    p.rot = A ? [A, qx, hip] : null; const tp = blobPts(tx, bot - T.b, T); p.gradFill(tp, o.jacket, mul(o.jacket, PANO), LUZ);
    p.clip(tp, () => { const bx = tx + 6 * u * P.vira; if (R.tipo !== "mulher") { p.stroke([[bx, chin], [bx, bot]], 3.4, mix(o.jacket, INK, 0.4)); for (let i = 0; i < 4; i++) { const y = chin + 0.16 * HH + i * 0.2 * HH; p.dot(bx + 1, y, 3 * u); p.dot(bx + 1, y, 2.1 * u, o.buttons ?? "#f4e7c8"); } } else p.stroke(curva([tx - 40, chin - 4], [tx, chin + 52], [tx + 40, chin - 4]), 9, "#fff3da"); if (!R.saia) { p.stroke([[tx - T.a, bot - 22], [tx + T.a, bot - 22]], 26, mix(o.pants, INK, 0.4)); p.stroke([[bx - 12, bot - 22], [bx + 12, bot - 22]], 18, "#d8b04a"); } });
    p.inkRing(tp, ow, thick);
    if (R.tipo !== "mulher") for (const s of [-1, 1]) p.poly([[tx + 5 * P.vira + s * 4, chin + 6], [tx + 5 * P.vira + s * 40, chin - 8], [tx + 5 * P.vira + s * 46, chin + 16], [tx + 5 * P.vira + s * 16, chin + 30]], mix(o.jacket, "#ffffff", 0.16), 7);
    p.rot = null; k.meio?.(p, L);
    g.save(); g.translate(cab[0], cab[1]); g.rotate(Ah); const hs = R.crianca ? 1.13 : 1; g.scale(hs, hs); g.translate(-300, -300);
    if (R.tipo === "mulher") { const c = o.hair!, a = H.a, b = H.b; for (const s of [-1, 1]) { const m = suave([[300 + s * a * 0.5, 300 - b * 0.9], [300 + s * a * 1.14, 300 - b * 0.3], [300 + s * a * 1.2, 300 + b * 0.5], [300 + s * a * 1.08, 300 + b * 1.14], [300 + s * a * 0.6, 300 + b * 1.0]]); p.poly(m, c, ow * 0.9); p.stroke(curva([300 + s * a * 0.98, 300 - b * 0.2], [300 + s * a * 1.08, 300 + b * 0.4], [300 + s * a * 0.94, 300 + b * 0.94]), 5, mix(c, "#ffffff", 0.18)); } }
    if (R.tipo === "cone") for (const s of [-1, 1]) p.poly(elipse(300 + s * H.a * 0.97, 300 + 5 * u, 7.5 * u, 10 * u), pele, ow * 0.85);
    cabeca(p, R.tipo === "cone" ? { ...o, hat: null } : o, R.tipo === "velho" ? { ...P, careca: true } : P, R.sem);
    if (R.tipo === "mulher") { const y = 300 - H.b * 0.6; for (const s of [-1, 1]) p.poly(suave([[300 + H.a * 0.52, y], [300 + H.a * 0.52 + 24, y + s * 22 - 6], [300 + H.a * 0.52 + s * 4 + 26, y + s * 26]]), "#d8433c", 6); p.dot(300 + H.a * 0.52, y, 12); p.dot(300 + H.a * 0.52, y, 7, "#f0645a"); for (const s of [-1, 1]) for (const z of [0, 1]) void z, p.dot(300 + s * H.a * 0.9, 300 + H.b * 0.42, 6.5, "#f6d25a"); }
    if (R.tipo === "menino") { for (const [q, w] of [[-34, 12], [-27, 17], [31, 12], [38, 17]]) p.dot(300 + q * u + 4 * u * P.vira, 300 + w * u, 1.5 * u, "#c98a5a"); const c = o.hair!; for (const [q, h] of [[-10, 15], [4, 19], [17, 13]]) p.poly([[300 + (q - 8) * u, 300 - H.b + 3 * u], [300 + (q + 5) * u, 300 - H.b - h * u], [300 + (q + 8) * u, 300 - H.b + 3 * u]], c, 5.5); p.poly(elipse(300, 300 - H.b + 7 * u, 22 * u, 6 * u), c, 0); }
    if (R.tipo === "cone") cone(p, H, u, P);
    k.rosto?.(p, u); g.restore();
  }
  if (x.so === "corpo") return;
  if (P.fE || x.so) braco(-1); if (P.fD || x.so) braco(1);
  k.frente?.(p, L);
};
/** cabelo curto e o chapéu de palha cônico de trabalho */
const cone = (p: Pen, H: Blob, u: number, P: Pose) => {
  const a = H.a, b = H.b, v = 5 * u * P.vira, y = 300 - b * 0.52, col = "#e6c67c", esc = "#b98f48", hair = "#4a464c";
  for (const s of [-1, 1]) p.poly(suave([[300 + s * a * 0.72, y - 8], [300 + s * a * 1.02, y], [300 + s * a * 1.0, y + 40], [300 + s * a * 0.88, y + 30]]), hair, 6);
  p.stroke(curva([300 - a * 0.92, y + 14], [300 + v * 0.4, 300 + b * 1.12], [300 + a * 0.92, y + 14], 18), 4.5, "#7a5a34");
  const ap: P2 = [300 + v * 0.7, y - b * 1.18], lx = a * 1.52, C: P2[] = [ap, ...curva([300 + lx, y + 4], [300 + v, y + 32], [300 - lx, y + 4], 20)];
  const S = suave([[ap[0] - 9, ap[1] + 3], ap, [ap[0] + 9, ap[1] + 3]], false); const K: P2[] = [...S, ...C.slice(1)];
  p.shadedFill(K, col, mul(col, [0.72, 0.64, 0.62]), LUZ, a * 1.5, 0.35);
  p.clip(K, () => { for (let i = -6; i <= 6; i++) p.stroke([ap, [300 + (i / 6) * lx, y + 34]], 3, esc); for (const z of [0.34, 0.56, 0.78]) p.stroke(curva([ap[0] - lx * z, ap[1] + (y + 4 - ap[1]) * z], [ap[0], ap[1] + (y + 34 - ap[1]) * z], [ap[0] + lx * z, ap[1] + (y + 4 - ap[1]) * z], 14), 3.4, esc); p.stroke(curva([300 + lx, y + 4], [300 + v, y + 32], [300 - lx, y + 4], 20), 22, mix(col, INK, 0.18)); });
  p.poly(K, null, 5 * u);
};

export type Cfg = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "sombra" | "opac" | "aceso" | "rotY">> & { pos: V3; larg?: number; un?: number; esp?: boolean; tag?: string; /** folga acima da cabeça, em unidades */ topo?: number; /** folga abaixo da sola, em unidades */ baixo?: number; g?: Ganchos };
/** cartão de uma pessoa; `pos` = sola do pé */
export const gente = (id: string, R: Roupa, P0: Pose, x0: Partial<Mais>, c: Cfg): Sprite => {
  const P = arredonda(P0), x: Mais = { ...M0, ...x0 }, { larg = 700, un, esp, tag, topo = 60, baixo = 0, g: k = {}, ...r } = c; x.gE = Math.round(x.gE / 3) * 3; x.gD = Math.round(x.gD / 3) * 3;
  return { id, key: `${R.nome}|${larg}|${topo}|${esp ? 1 : 0}|${tag ?? ""}|${JSON.stringify(P)}|${JSON.stringify(x)}`, w: larg, h: 1000 + topo + baixo, pe: [larg / 2, 975 + topo], un: (un ?? GENTE) * (R.crianca ? 0.74 : 1), sombra: 0, ...r, draw: (p) => { p.g.save(); p.g.translate(larg / 2, topo); if (esp) p.g.scale(-1, 1); p.g.translate(-300, 0); corpo(p, R, P, x, k); p.g.restore(); } };
};

// ---------------- caras deste vídeo (nenhuma é a do Natal)
const F = (o: Olho | [Olho, Olho], sob: number[], b: Rosto["b"], x: Partial<Rosto> = {}): Rosto => ({ o: Array.isArray(o) ? o : [o, o], sob: (sob.length === 2 ? [...sob, ...sob] : sob) as Rosto["sob"], b, bk: 1, ba: 1, olhar: [0, 0], ro: 1, ...x });
export const C = {
  queixoCaido: F("shock", [-8, -5], "queixo", { ro: 1.02, ba: 0.55, bk: 0.8 }), pasma: F("shock", [-6, -7], "o", { ro: 0.95 }), uau: F("shock", [-9, -8], "O", { ro: 1.1, ba: 0.7, bk: 0.9 }), boba: F(["shock", "shock"], [-4, -8, -9, -4], "queixo", { ro: 0.92, ba: 0.4, bk: 0.7 }),
  dono: F(["lid", "happy"], [-4, -7, -6, -6], "smileWide", { bk: 0.95 }), orgulho: F("happy", [-6, -5], "smileWide", { bk: 1.1 }), estufado: F("lid", [-5, -6], "smirk", { bk: 1.1 }),
  deboche: F(["lid", "slit"], [1, -5, -9, -5], "grin", { ba: 0.7 }), gargalha: F("squeeze", [-7, -3], "riso", { ba: 0.8 }), semAr: F("squeeze", [-9, 0], "riso", { ba: 1.1, bk: 0.9 }), limpa: F(["happy", "squeeze"], [-6, -3], "laugh"),
  murcha1: F("lid", [-3, -2], "grin", { ba: 0.5, bk: 0.8 }), murcha2: F("dot", [-1, 0], "torta", { ba: 0.4 }), ue: F("small", [-5, -3], "o"), gelou: F("shock", [-11, -6], "wave", { ro: 1.24 }),
  desespero: F("shock", [-12, 2], "queixo", { ro: 1.22, ba: 0.9 }), berro: F("shock", [-12, 1], "O", { ro: 1.12, bk: 1.25 }),
  manso: F("lid", [-2, -2], "smirk"), calmo: F("happy", [-2, -1], "smile", { bk: 0.9 }), faz: F(["squeeze", "slit"], [5, -3], "teeth", { bk: 0.8 }), solta: F("dot", [-4, -5], "laugh", { bk: 0.7 }), mira: F(["dot", "slit"], [2, -3, 3, 0], "lingua"),
  sabe: F(["lid", "lid"], [-5, -6, -3, -4], "smirk", { bk: 1.15 }), pisca: F(["happy", "lid"], [1, 0, -3, -2], "smileWide", { bk: 0.9 }), chama: F("happy", [-7, -6], "riso", { ba: 0.7, bk: 0.85 }), sereno: F("dot", [-3, -2], "smile", { bk: 0.9 }), contente: F("happy", [-3, -2], "smileWide", { bk: 0.85 }),
};
/** altura do ombro no desenho (as mãos da Pose contam a partir dele) */
export const ombro = (R: Roupa) => { const HH = 2 * headBlob(R.sem, 118, 1).b, st = R.o.build === "stout"; return 975 - ((st ? 1.32 : 1.4) + (st ? 1.15 : 1.1)) * HH + 0.12 * HH; };
/** onde está a mão (ou o meio das duas) no mundo, para um boneco com a sola em `pos` */
export const maoMundo = (R: Roupa, P: Pose, pos: V3, q: "E" | "D" | "meio", un = GENTE): V3 => { const e: P2 = P.mE, d: P2 = P.mD, m: P2 = q === "E" ? e : q === "D" ? d : [(e[0] + d[0]) / 2, (e[1] + d[1]) / 2]; return [pos[0] + (P.q[0] + m[0]) * un, pos[1] + (975 - ombro(R) - P.q[1] - m[1]) * un, pos[2]]; };
/** mão num ponto do mundo → valor para mE / mD */
export const maoPara = (R: Roupa, q: P2, pos: V3, alvo: P2, un = GENTE): P2 => [(alvo[0] - pos[0]) / un - q[0], 975 - ombro(R) - q[1] - (alvo[1] - pos[1]) / un];
export const pose = (d: Partial<Pose>): Pose => ({ ...BASE, ...d });
export { afina };
