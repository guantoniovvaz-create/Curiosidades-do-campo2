// Corpo de LADO (perfil de verdade) para quem anda, golpeia e se arrasta: cabeça do canal, manga, calça e botina como nas carpas.
// Usa a mesma Pose da gente de frente: mD = braço de cá (na frente do corpo), mE = braço de lá; tr = inclinação (+ = para a frente);
// pe/pg [0] = perna de lá, [1] = perna de cá. Desenhado virado para a direita; `esp` vira para a esquerda.
import { Blob, INK, Outfit, Pen, blobPts, headBlob, mix, mul, shade, thickAngle } from "../pisa/toon";
import { CARA, LUZ, Olho, P2, Pose, Rosto, afina, arredonda, boca, curva, gira, rad } from "../mundoSaci/elenco_corpo";
import { suave, tubo } from "../mundoBoi/elenco_bichos";
import { C, Cfg as CfgC, Ganchos, Lugar, M0, Mais, R_TONHO, R_ZE as ZE0, Roupa, gente, mao, pose } from "../carpas/elenco_gente";
import { GENTE, Sprite, V3, cl, naLinha, pz, vivo } from "./elenco_util";
export { C, CARA, M0, R_TONHO, gente, pose };
/** só no desenho de lado: `bota` = tamanho da botina da frente; `atras` = os dois braços (e o que seguram) passam por trás da cabeça */
export type Cfg = CfgC & { bota?: number; atras?: boolean };
/** a camisa do Zé é LARANJA em qualquer luz: de dia/lampião, e no luar (a luz azul come o amarelo, então a tinta é mais amarela) */
const zeCor = (nome: string, jacket: string): Roupa => ({ ...ZE0, nome, o: { ...ZE0.o, jacket } });
export const R_ZE = zeCor("ze_dia", "#f08a2c"), R_ZEL = zeCor("ze_lua", "#ff9634"), R_ZEM = zeCor("ze_meia", "#fb9c34");
/** a mesma roupa com as cores multiplicadas (desconta a luz forte do lampião colado na pessoa) */
export const desconta = (R: Roupa, nome: string, k: [number, number, number]): Roupa => ({ ...R, nome, o: Object.fromEntries(Object.entries(R.o).map(([a, v]) => [a, typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? "#" + [1, 3, 5].map((i, j) => Math.min(255, Math.round(parseInt(v.slice(i, i + 2), 16) * k[j])).toString(16).padStart(2, "0")).join("") : v])) as unknown as Outfit });
export type { Lugar, Mais, Pose, Rosto, Roupa, P2 };

const PANO: [number, number, number] = [0.64, 0.66, 0.74], PELE_S: [number, number, number] = [0.96, 0.86, 0.84], FELTRO: [number, number, number] = [0.62, 0.62, 0.7];
export const F = (o: Olho | [Olho, Olho], sob: number[], b: Rosto["b"], x: Partial<Rosto> = {}): Rosto => ({ o: Array.isArray(o) ? o : [o, o], sob: (sob.length === 2 ? [...sob, ...sob] : sob) as Rosto["sob"], b, bk: 1, ba: 1, olhar: [0, 0], ro: 1, ...x });
/** altura do ombro no desenho de lado e de frente (as mãos contam a partir dele) */
export const medidas = (R: Roupa) => { const HH = 2 * headBlob(R.sem, 118, 1).b, st = R.o.build === "stout", pern = st ? 1.32 : 1.4, tor = st ? 1.15 : 1.1; return { HH, pern, tor, omb: 975 - (pern + tor) * HH + 0.12 * HH, hip: 975 - pern * HH - 0.12 * HH }; };

/** olho de lado: cabe tudo que a cara pede num olho só */
const olhoL = (p: Pen, k: Olho, x: number, y: number, u: number, look: P2, skin: string, ro: number) => {
  const lx = x + look[0] * 3 * u, ly = y + look[1] * 3 * u, lw = 3.8 * u;
  if (k === "dot") p.ell(lx, ly, 3.8 * u, 5.6 * u, INK, 0); else if (k === "small") p.ell(lx, ly, 3 * u, 4.4 * u, INK, 0);
  else if (k === "lid") { p.ell(lx, y - u, 6.4 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 8 * u, y - u], [x + 8.5 * u, y - u]], lw); }
  else if (k === "slit") { p.ell(lx, y, 6.4 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 8 * u, y], [x + 8.5 * u, y]], lw); }
  else if (k === "happy") p.arc(x, y + 3 * u, 8 * u, 6 * u, 200, 340, lw); else if (k === "dash") p.stroke([[x - 8 * u, y], [x + 8 * u, y]], lw);
  else if (k === "squeeze") p.stroke([[x - 6 * u, y - 5 * u], [x + 6 * u, y], [x - 6 * u, y + 5 * u]], lw);
  else { const rx = 9.4 * u * ro, ry = 11.4 * u * ro; p.ell(x, y, rx, ry, "#ffffff", 2.6 * u); p.dot(x + look[0] * 5 * u * ro + (look[0] ? 0 : 2 * u), y + look[1] * 6 * u * ro, 3.2 * u); if (k === "shockHalf") { p.ell(x, y, rx, ry, skin, 0, 180, 360); p.stroke([[x - rx, y], [x + rx, y]], 2.6 * u); } }
};
const chapeuL = (p: Pen, o: Outfit, hp: P2[], H: Blob) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, cx = 300, hc = 300, crown = hc - H.b, ow = 4.25 * u;
  if (o.hat === "straw") {
    const col = o.cap ?? "#e9cf86", yb = crown + 0.2 * HH, ht = 0.42 * HH, wb = 0.34 * W, wt = 0.27 * W, base: P2[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    const b = [...base.reverse(), [cx - wt, yb - ht], [cx - wt * 0.6, yb - ht - 0.05 * HH], [cx + wt * 0.6, yb - ht - 0.05 * HH], [cx + wt, yb - ht]] as P2[];
    p.shadedFill(b, col, mul(col, FELTRO), LUZ, wt, 0.4); p.clip(b, () => p.band([[cx - wt - 6 * u, yb - 0.1 * HH], [cx + wt + 6 * u, yb - 0.1 * HH]], "#3a2a20", 0.12 * HH, 0.8 * u)); p.poly(b, null, ow);
    p.ell(cx + 3 * u, yb + u, 0.64 * W, 0.075 * HH, shade(col, 0.95), ow, 0, 360, -2); for (const k of [-0.42, -0.2, 0.24, 0.46]) p.stroke([[cx + k * W - 4 * u, yb + 2.5 * u], [cx + k * W + 4 * u, yb + 3 * u]], 1.1 * u, shade(col, 0.72)); return;
  }
  const col = o.cap ?? "#c2402f", cut = crown + 0.235 * HH, n = hp.length, ok = (q: P2) => q[1] < cut, i0 = Math.max(0, hp.findIndex((q, i) => ok(q) && !ok(hp[(i + n - 1) % n]))), arc = [...hp.slice(i0), ...hp.slice(0, i0)].filter(ok).map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
  if (o.hair) { const c = suave([[cx - 48 * u, cut - 4 * u], [cx - 26 * u, cut - 2 * u], [cx - 28 * u, cut + 16 * u], [cx - 36 * u, cut + 27 * u], [cx - 45 * u, cut + 30 * u]]); p.clip(hp, () => { p.poly(c, o.hair!, 0); }); }
  p.shadedFill(arc, col, mul(col, FELTRO), LUZ, H.a, 0.35); p.poly(arc, null, ow); p.stroke(curva([cx - 2 * u, crown - 1 * u], [cx + 8 * u, crown + 10 * u], [cx + 10 * u, cut]), 1.6 * u, shade(col, 0.6)); p.dot(cx - 2 * u, crown - 1.5 * u, 3.2 * u);
  p.poly(suave([[cx + 36 * u, cut - 6 * u], [cx + 58 * u, cut - 4 * u], [cx + 78 * u, cut + 4 * u], [cx + 74 * u, cut + 8 * u], [cx + 54 * u, cut + 5 * u], [cx + 36 * u, cut + 5 * u]]), shade(col, 0.8), ow);
};
/** cabeça de lado com o meio em (300,300) */
const cabecaL = (p: Pen, R: Roupa, P: Pose, rosto?: (p: Pen, u: number) => void) => {
  const o = R.o, H: Blob = { ...headBlob(R.sem, 118, 1), asym: 0.12, rot: rad(3) }, u = (2 * H.a) / 100, hp = blobPts(300, 300, H), g = p.g, stout = o.build === "stout", k0 = P.f, lid = P.lid;
  p.shadedFill(hp, o.skin!, mul(o.skin!, PELE_S), LUZ, H.a); p.clip(hp, () => { const gr = g.createRadialGradient(300 + 22 * u, 300 + 17 * u, 0, 300 + 22 * u, 300 + 17 * u, 15 * u); gr.addColorStop(0, "rgba(232,110,84,0.34)"); gr.addColorStop(1, "rgba(232,110,84,0)"); g.fillStyle = gr; g.fillRect(180, 200, 260, 220); });
  p.inkRing(hp, 5 * u, thickAngle(LUZ));
  p.poly(suave([[300 + 45 * u, 300 + 1 * u], [300 + 54 * u, 300 + 4 * u], [300 + 57 * u, 300 + 10 * u], [300 + 52 * u, 300 + 14 * u], [300 + 44 * u, 300 + 13 * u]]), o.skin!, 3.4 * u); p.poly(suave([[300 + 38 * u, 300 - 1 * u], [300 + 47 * u, 300 + 2 * u], [300 + 49 * u, 300 + 11 * u], [300 + 38 * u, 300 + 13 * u]]), o.skin!, 0);
  g.save(); if (P.hat[0] || P.hat[1] || P.hat[2]) { g.translate(300 + P.hat[0], 300 - H.b + P.hat[1]); g.rotate(rad(P.hat[2])); g.translate(-300, -(300 - H.b)); } chapeuL(p, o, hp, H); g.restore();
  const kk = k0.o[1], k: Olho = lid >= 1 && kk !== "happy" && kk !== "squeeze" ? "dash" : lid > 0 && (kk === "dot" || kk === "small") ? "lid" : kk, x = 300 + 27 * u, by = 300 - (o.hat === "straw" ? 17 : 15) * u, lk = k0.olhar ?? [0, 0];
  olhoL(p, k, x, 300, u, [lk[0], lk[1]], o.skin!, k0.ro ?? 1);
  if (k === "shock" || k === "shockHalf") p.arc(x, by - 4 * u, 8.5 * u, 3 * u, 200, 340, 4 * u); else afina(p, [x + 8 * u, by + k0.sob[2] * u], [x - 7 * u, by - u + k0.sob[3] * u], 5 * u, 2.5 * u);
  boca(p, k0.b, 300 + 33 * u, 300 + 22 * u, u, 0.62 * (k0.bk ?? 1), k0.ba); if (o.moustache) afina(p, [300 + 44 * u, 300 + 14 * u], [300 + 24 * u, 300 + (stout ? 12 : 16.5) * u], stout ? 6 * u : 4.8 * u, 1.8 * u, o.moustache);
  rosto?.(p, u);
};
const joelho = (h: P2, a: P2, l1: number): P2 => { const dx = a[0] - h[0], dy = a[1] - h[1], d = cl(Math.hypot(dx, dy), 1, 2 * l1 - 0.01), k = Math.atan2(dy, dx) - Math.acos(cl(d / (2 * l1), -1, 1)); return [h[0] + l1 * Math.cos(k), h[1] + l1 * Math.sin(k)]; };

/** manga em traço grosso com punho, mais a mão */
export const braco = (p: Pen, a: P2, M: P2, s: number, c: number, jaq: string, pele: string, tipo: Mais["hE"], g: number, naMao?: (ang: number) => void, w = 42) => {
  const lado = M[0] - a[0] - (M[1] - a[1]) * 1.25 * s, sn = (lado >= 0 ? 1 : -1) * (c < 0 ? -1 : 1), dx = M[0] - a[0], dy = M[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), l = 122, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * 0.62 * Math.abs(c), cu = curva(a, [(a[0] + M[0]) / 2 - (dy / d) * h * sn, (a[1] + M[1]) / 2 + (dx / d) * h * sn], M, 16);
  const ang = Math.atan2(cu[16][1] - cu[12][1], cu[16][0] - cu[12][0]) + rad(g), man = cu.slice(0, 15), e = man[14], b = man[13], n = Math.atan2(e[1] - b[1], e[0] - b[0]) + rad(90), hh = w * 0.42;
  p.stroke(man, w + 19); p.stroke(man, w, jaq); p.stroke(man.map(([q, z]) => [q + 6, z + 9] as P2), w - 24, mix(jaq, INK, 0.24)); p.stroke(man.map(([q, z]) => [q - 3, z - 5] as P2), w - 16, jaq); p.stroke([[e[0] + Math.cos(n) * hh, e[1] + Math.sin(n) * hh], [e[0] - Math.cos(n) * hh, e[1] - Math.sin(n) * hh]], 8, mix(jaq, INK, 0.42));
  naMao?.(ang); mao(p, M, ang, tipo, pele, s); return ang;
};
const corpoL = (p: Pen, R: Roupa, P: Pose, x: Mais, k: Ganchos, bota0 = 1, atras = false) => {
  const o = R.o, g = p.g, stout = o.build === "stout", { HH, pern, tor, omb } = medidas(R), W = 236, sole = 975, H = headBlob(R.sem, 118, 1), thick = thickAngle(LUZ), A = rad(P.tr), pele = o.skin!;
  const qx = 300 + P.q[0], bot = sole - pern * HH + P.q[1], chin = bot - tor * HH, hip = bot - 0.12 * HH, Q: P2 = [qx, hip], S = gira([qx + 6, chin + 0.17 * HH], A, Q), mE: P2 = [qx + P.mE[0], omb + P.q[1] + P.mE[1]], mD: P2 = [qx + P.mD[0], omb + P.q[1] + P.mD[1]];
  const pesc = gira([qx + 8, chin], A, Q), Ah = A * 0.4 + rad(P.cb), cab: P2 = gira([pesc[0], pesc[1] - H.b], Ah, pesc); cab[0] += P.cd[0]; cab[1] += P.cd[1];
  const L: Lugar = { E: mE, D: mD, aE: 0, aD: 0, cab, giro: Ah, u: 2.36, queixo: pesc[1] }, jac = mix(o.jacket, INK, 0.06), jacL = mix(o.jacket, INK, 0.3);
  p.rot = null; const bE = () => { braco(p, [S[0] + 4, S[1]], mE, -0.5, P.cE, P.fE ? jac : jacL, pele, x.hE, x.gE, (a) => { L.aE = a; k.naE?.(p, L); }); }, bD = () => { braco(p, S, mD, -0.5, P.cD, jac, pele, x.hD, x.gD, (a) => { L.aD = a; k.naD?.(p, L); }); };
  if (x.so !== "bracos") {
    k.tras?.(p, L); const l1 = ((pern + 0.12) * HH - 24) / 2, cal = mix(o.pants, INK, 0.05), bc = o.boots === INK ? "#4a3430" : o.boots!;
    const perna = (i: 0 | 1) => { const h: P2 = [qx + (i ? 6 : -8), hip], a: P2 = [300 + (i ? 6 : -10) + P.pe[i][0], sole - 24 + P.pe[i][1]], j = joelho(h, a, l1), cor = i ? cal : mix(cal, INK, 0.38), ang = rad(P.pg[i]), G = (q: P2[]) => q.map(([c, d]) => gira([a[0] + c, a[1] + d], ang, [a[0] - 6, a[1] + 14]));
      const eixo = suave([h, [(h[0] + j[0]) / 2, (h[1] + j[1]) / 2], j, [(a[0] + j[0]) / 2, (a[1] + j[1]) / 2], a], false, 5), pn = tubo(eixo, (z) => 58 - 18 * z); p.poly(pn, cor, 9.5); p.clip(pn, () => p.stroke(eixo.map(([q, w]) => [q - 13, w + 3] as P2), 16, mix(cor, INK, 0.3))); p.poly(pn, null, 9);
      const bota = i ? bota0 : 1 + (bota0 - 1) * 0.3, B = (q: P2[]) => G(q.map(([c, d]) => [c * bota, 25 + (d - 25) * (1 + (bota - 1) * 0.72)] as P2)), b = B(suave([[-23, -36], [18, -36], [22, -8], [50, 5], [58, 20], [48, 25], [-20, 25], [-27, 4]])); p.poly(b, i ? bc : mix(bc, INK, 0.35), 9); p.stroke(B([[-20, 18], [50, 18]]), 5 * bota, shade(bc, 0.55)); if (i) p.stroke(B([[-20, -24], [16, -24]]), 5, shade(bc, 0.6)); if (bota > 1.2 && i) for (const c of [2, 14, 26]) p.stroke(B([[c - 6, -14 + c * 0.55], [c + 5, -22 + c * 0.7]]), 6, "#e8d2a0"); };
    perna(0); if (!P.fE && !atras && x.so !== "corpo") bE(); perna(1);
    const T: Blob = { a: (stout ? 0.37 : 0.31) * W, b: 0.5 * (bot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: stout ? 0.16 : 0.1, asym: 0.06, rot: 0, noise: 0.006, seed: R.sem + 7 }, tx = qx + 4; p.rot = A ? [A, qx, hip] : null; const tp = blobPts(tx, bot - T.b, T); p.gradFill(tp, o.jacket, mul(o.jacket, PANO), LUZ);
    p.clip(tp, () => { for (let i = 0; i < 3; i++) { const y = chin + 0.2 * HH + i * 0.24 * HH; p.dot(tx + 0.82 * T.a, y, 7); p.dot(tx + 0.82 * T.a, y, 4.8, o.buttons ?? "#f4e7c8"); } p.stroke([[tx - T.a * 1.2, bot - 22], [tx + T.a * 1.2, bot - 22]], 26, mix(o.pants, INK, 0.4)); p.stroke([[tx + T.a * 0.78, bot - 22], [tx + T.a * 0.96, bot - 22]], 18, "#d8b04a"); p.stroke(curva([tx - T.a * 0.5, chin + 70], [tx - T.a * 0.35, bot - 90], [tx - T.a * 0.6, bot - 40]), 5, mix(o.jacket, INK, 0.25)); });
    p.inkRing(tp, 11.8, thick); p.poly([[tx + 8, chin + 8], [tx + 44, chin - 6], [tx + 58, chin + 14], [tx + 30, chin + 30]], mix(o.jacket, "#ffffff", 0.16), 7); p.rot = null; k.meio?.(p, L); if (atras) { bE(); bD(); }
    g.save(); g.translate(cab[0], cab[1]); g.rotate(Ah); g.translate(-300, -300); cabecaL(p, R, P, k.rosto); g.restore();
  }
  if (x.so === "corpo") return;
  if (!atras) { if (P.fE || x.so) bE(); bD(); } k.frente?.(p, L);
};
/** cartão de uma pessoa de lado; `pos` = sola do pé */
export const perfil = (id: string, R: Roupa, P0: Pose, x0: Partial<Mais>, c: Cfg): Sprite => {
  const P = arredonda(P0), x: Mais = { ...M0, ...x0 }, { larg = 800, un, esp, tag, topo = 60, baixo = 30, bota = 1, atras = false, g: k = {}, ...r } = c; x.gE = Math.round(x.gE / 3) * 3; x.gD = Math.round(x.gD / 3) * 3;
  return { id, key: `P${R.nome}|${larg}|${topo}|${baixo}|${esp ? 1 : 0}|${bota}|${atras ? 1 : 0}|${tag ?? ""}|${JSON.stringify(P)}|${JSON.stringify(x)}`, w: larg, h: 1000 + topo + baixo, pe: [larg / 2, 975 + topo], un: un ?? GENTE, sombra: 0.32, ...r, draw: (p) => { p.g.save(); p.g.translate(larg / 2, topo); if (esp) p.g.scale(-1, 1); p.g.translate(-300, 0); corpoL(p, R, P, x, k, bota, atras); p.g.restore(); } };
};
/** pessoa pronta (frente ou perfil): pisca e respira */
const pronto = (P: Pose, t: number, s: number): Pose => ({ ...P, lid: Math.max(P.lid, pz(t, s)) });
export const deFrente = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number): Sprite => gente(id, R, pronto(P, t, R.sem), x, { sy: vivo(t, R.sem), sombra: 0.32, ...c });
export const deLado = (id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number): Sprite => perfil(id, R, pronto(P, t, R.sem), x, { sy: vivo(t, R.sem), ...c });
/** corpo e braços em dois cartões com alguma coisa 3D ou outro cartão no meio */
export const emDois = (fn: typeof deFrente, id: string, R: Roupa, P: Pose, x: Partial<Mais>, c: Cfg, t: number, cam: V3, perto: number): [Sprite, Sprite] => { const f = naLinha(cam, c.pos, c.un ?? GENTE, perto); return [fn(id, R, P, { ...x, so: "corpo" }, c, t), fn(`${id}_b`, R, P, { ...x, so: "bracos" }, { ...c, pos: f.pos, un: f.un, sombra: 0 }, t)]; };
/** mão num ponto do cartão (x do meio, y para cima da sola, em unidades) → valor de mE / mD */
export const maoEm = (R: Roupa, q: P2, alvo: P2): P2 => [alvo[0] - q[0], 975 - medidas(R).omb - q[1] - alvo[1]];
/** rosto falando: `v` = abertura da boca da voz */
export const falando = (f: Rosto, v: number): Rosto => (v < 0.1 ? { ...f, b: "o", bk: 0.7, ba: 0.6 } : v < 0.5 ? { ...f, b: "o", bk: 0.9 + 0.4 * v } : { ...f, b: "O", bk: 0.8 + 0.35 * v, ba: Math.min(1, v) });

