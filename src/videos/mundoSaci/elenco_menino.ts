// O MENINO, inteiro só no fim (s39–s43), dentro da garrafa. Menino negro de uns 10 anos, esperto e simpático, no traço dos nossos bonecos.
// Regra do segredo: brasinha só a partir de 43,85 s; gorro a partir de 45,9 s; a perna única a partir de 47,0 s (antes, o ventinho cobre).
// A brasa é uma luzinha num cabinho que ele carrega na mão, longe do rosto: ele não fuma e não sai fumaça.
import { INK, Pen, blobPts, headBlob, thickAngle } from "../pisa/toon";
import { Sprite, cl, mix, ramp, ss } from "./contrato";
import { T } from "./trajetos";
import { LUZ, P2, afina, arredonda, curva, elipse, gira, rad, CURVA } from "./elenco_corpo";

const PELE = "#9c603f", PELE_ESC = "#75412b", PELE_LUZ = "#c08256", VERM = "#d2322b", VERM_ESC = "#94201f", CABELO = "#231418";
type Olho = "ponto" | "feliz" | "pisca" | "aberto" | "meio";
type Boca = "maroto" | "riso" | "o" | "fechada" | "grande";
export type Men = {
  q: P2; tr: number; cb: number; vira: number; mE: P2; mD: P2; fE: boolean; fD: boolean; oE: Olho; oD: Olho; olhar: P2; sob: [number, number]; b: Boca; ba: number;
  gorro: number; bico: number; dobra: number; dedos: number; pePt: number; poeira: number; escuro: number; brasa: number; fase: number;
};
const M0: Men = { q: [0, 0], tr: 0, cb: 0, vira: 0, mE: [-112, 176], mD: [112, 176], fE: true, fD: true, oE: "ponto", oD: "ponto", olhar: [0, 0], sob: [0, 0], b: "maroto", ba: 1, gorro: 1, bico: 0, dobra: 0, dedos: 0, pePt: 0, poeira: 0, escuro: 0, brasa: 1, fase: 0 };
type PassoM = [number, number, Partial<Men>, string?];
const seqM = (t: number, ini: Partial<Men>, ps: PassoM[]): Men => { let P: Men = { ...M0, ...ini }; for (const [a, b, alvo, c = "s"] of ps) { if (t < a) break; const k = CURVA[c]((t - a) / Math.max(1e-3, b - a)), N = { ...P } as Record<string, unknown>, L = (x: unknown, y: unknown): unknown => (typeof x === "number" && typeof y === "number" ? x + (y - x) * k : Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => L(v, y[i])) : k >= 0.35 ? y : x); for (const q of Object.keys(alvo)) N[q] = L((P as Record<string, unknown>)[q], (alvo as Record<string, unknown>)[q]); P = N as Men; } return P; };

// medidas do desenho: 640 x 1000; meio em x 320, sola em y 960; cabeça em y 330; ombro em y 470; cintura em y 660
const CX = 320, SOLA = 960, OMBRO = 474, CINT = 668;
const membro = (p: Pen, S: P2, H: P2, fora: number, w: number) => { // braço de pele com contorno, cotovelo para fora/baixo
  const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(1, Math.hypot(dx, dy)), l = 208, sn = dx + dy * -1.2 * fora >= 0 ? 1 : -1, h = Math.sqrt(Math.max(0, l * l - d * d)) * 0.42, m: P2 = [(S[0] + H[0]) / 2 - (dy / d) * h * sn, (S[1] + H[1]) / 2 + (dx / d) * h * sn], C = curva(S, m, H, 18);
  p.stroke(C, w + 17, INK); p.stroke(C, w, PELE); p.stroke(C.map(([x, y]) => [x - w * 0.2, y - w * 0.16] as P2).slice(2, -3), w * 0.22, PELE_LUZ);
};
/** mãozinha: punho com polegar, ou aberta para o aceno */
const mao = (p: Pen, h: P2, ang: number, aberta: boolean, esp: boolean) => {
  const e = esp ? -1 : 1, G = (q: P2[]) => q.map(([x, y]) => gira([h[0] + x * e, h[1] + y], rad(ang * e), h));
  if (aberta) for (const [x, y] of [[-22, -38], [-8, -50], [8, -49], [23, -37]]) { p.stroke(G([[x * 0.55, -8], [x, y]]), 27, INK); }
  if (aberta) p.stroke(G([[-16, 6], [-38, -8]]), 27, INK);
  p.poly(G(elipse(0, 0, 25, 23)), PELE, 8.5);
  if (aberta) { for (const [x, y] of [[-22, -38], [-8, -50], [8, -49], [23, -37]]) p.stroke(G([[x * 0.5, -4], [x, y]]), 12.5, PELE); p.stroke(G([[-12, 5], [-38, -8]]), 12.5, PELE); p.poly(G(elipse(0, 2, 13, 11)), "#b07a5a", 0); }
  else { p.stroke(G([[-6, -12], [14, -14]]), 4, PELE_ESC); for (const y of [-3, 6, 14]) p.stroke(G([[10, y], [22, y]]), 3.4, PELE_ESC); }
};
/** a brasinha na ponta de um cabinho de bambu, segura na mão como quem leva uma lanterna */
const brasinha = (p: Pen, h: P2, k: number, f: number, e = 1) => {
  const a: P2 = [h[0] - 26 * e, h[1] + 12], b: P2 = [h[0] + 42 * e, h[1] - 16]; p.band([a, b], "#c79a5a", 9, 4.5, "round");
  p.poly([[b[0] - 6 * e, b[1] - 24], [b[0] + 30 * e, b[1] - 26], [b[0] + 26 * e, b[1] + 12], [b[0] + 2 * e, b[1] + 14]], "#6b3a26", 6.5);
  const c: P2 = [b[0] + 12 * e, b[1] - 27], r = 15 + 2 * f; if (k > 0) { p.poly(elipse(c[0], c[1], r, 9 + f), "#ff7a1e", 0); p.poly(elipse(c[0], c[1] + 1, r * 0.62, 5.5 + f * 0.6), "#ffd65a", 0); } p.poly(elipse(c[0], c[1], 17, 10), null, 5);
};
const perna = (p: Pen, P: Men, qx: number, qy: number) => { // uma perna só, no meio do corpo: coxa saindo da bermuda, joelho, canela e pé inteiro
  const top = qy + 96, dob = P.dobra, tz: P2 = [CX, SOLA - 34 - 26 * P.pePt], j: P2 = [mix(qx, CX, 0.5) + 54 * dob, (top + tz[1]) / 2 - 4];
  const eixo = curva([qx, top], j, tz, 20), larg = (i: number) => { const s = i / 20; return 33 - 9 * s + 5.5 * Math.sin(cl((s - 0.42) / 0.4) * Math.PI) - 4 * Math.sin(cl((s - 0.28) / 0.2) * Math.PI); };
  const lado = (sg: number) => eixo.map((q, i) => { const a = eixo[Math.max(0, i - 1)], b = eixo[Math.min(20, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / l) * larg(i) * sg, q[1] + ((b[0] - a[0]) / l) * larg(i) * sg] as P2; });
  const ang = 34 * P.pePt, G = (q: P2[]) => q.map((v) => gira(v, rad(ang), [tz[0] - 6, tz[1] + 6])), y = tz[1];
  const pe = G([[CX - 27, y - 22], [CX - 34, y + 8], [CX - 32, y + 32], [CX - 6, y + 35], [CX + 40, y + 35], [CX + 78, y + 34], [CX + 88, y + 22], [CX + 74, y + 8], [CX + 48, y - 2], [CX + 24, y - 24]]);
  const L = [...lado(1), ...lado(-1).reverse()];
  p.poly(pe, null, 18); p.poly(L, null, 18); p.poly(pe, PELE, 0); p.poly(L, PELE, 0); // contorno por fora dos dois: tornozelo sem risco no meio
  p.clip(L, () => { p.stroke(lado(-1).map(([x, yy]) => [x + 2, yy] as P2), 17, PELE_ESC); p.stroke(lado(1).map(([x, yy]) => [x + 14, yy] as P2).slice(2, 18), 7, PELE_LUZ); }); p.clip(pe, () => p.poly(G([[CX - 40, y + 26], [CX + 90, y + 26], [CX + 90, y + 44], [CX - 40, y + 44]]), PELE_ESC, 0));
  const jm = eixo[8]; p.arc(jm[0] + 2 + 8 * dob, jm[1], 15, 9, 20, 160, 4.5, PELE_ESC); p.arc(jm[0] + 2 + 8 * dob, jm[1] - 5, 17, 9, 205, 325, 3.5, PELE_ESC); // joelho
  p.arc(...(G([[CX - 16, y - 12]])[0] as P2), 7, 7, 60, 250, 4, PELE_ESC); // tornozelo
  for (let i = 0; i < 5; i++) { const up = P.dedos * (i % 2 ? 5 : 9), r = i === 0 ? 13.5 : 10.5 - i * 0.6, [x, yy] = G([[CX + 84 - i * 15.5, y + (i === 0 ? 20 : 23) - up + (i ? i * 0.8 : 0)]])[0]; p.poly(elipse(x, yy, r, r * 0.94), PELE, 6.5); p.arc(x + 1, yy - r * 0.25, r * 0.45, r * 0.32, 200, 340, 3, "#e9b795"); }
};
const gorro = (p: Pen, k: number, bico: number) => { // gorro mole de pano, a ponta cai para o lado; k = quanto já entrou na cabeça
  const y = -128 * (1 - k), b = bico * 16, C: P2[] = [[-117, -28], [-112, -78], [-74, -138], [-10, -172], [58, -168], [112 + b * 0.6, -128], [152 + b, -72 + Math.abs(b) * 0.3], [170 + b * 1.3, -16], [150 + b * 1.3, 4], [126 + b, -8], [116 + b * 0.6, -48], [100, -62], [116, -28]];
  const S: P2[] = []; for (let i = 0; i < C.length; i++) { const q = (j: number) => C[(j + C.length) % C.length], [a, c, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let s = 0; s < 1; s += 0.125) { const f = (m: 0 | 1) => 0.5 * (2 * c[m] + (d[m] - a[m]) * s + (2 * a[m] - 5 * c[m] + 4 * d[m] - e[m]) * s * s + (3 * c[m] - a[m] - 3 * d[m] + e[m]) * s * s * s); S.push([CX + f(0), 330 + f(1) + y]); } }
  p.shadedFill(S, VERM, VERM_ESC, LUZ, 150, 0.4, 0.9, 1.35); p.clip(S, () => { p.stroke(curva([CX + 60, 330 - 160 + y], [CX + 96, 330 - 112 + y], [CX + 104, 330 - 58 + y]), 6, VERM_ESC); p.stroke(curva([CX - 62, 330 - 118 + y], [CX - 12, 330 - 142 + y], [CX + 34, 330 - 134 + y]), 7, "#ee6a5a"); p.stroke(curva([CX + 118 + b, 330 - 104 + y], [CX + 134 + b, 330 - 66 + y], [CX + 146 + b, 330 - 20 + y]), 5, VERM_ESC); });
  p.poly(S, null, 11);
  const F: P2[] = [...curva([CX - 121, 330 - 44 + y], [CX, 330 - 62 + y], [CX + 121, 330 - 44 + y], 12), ...curva([CX + 119, 330 - 10 + y], [CX, 330 - 28 + y], [CX - 119, 330 - 10 + y], 12)]; p.shadedFill(F, "#e04a3e", VERM_ESC, LUZ, 130, 0.4, 1, 1.4); p.poly(F, null, 10);
};
const rosto = (p: Pen, P: Men) => {
  const u = 2.36, fx = CX + 7 * u * P.vira, y = 346;
  for (const [s, k, sb] of [[-1, P.oE, P.sob[0]], [1, P.oD, P.sob[1]]] as const) {
    const x = fx + s * 34, lx = x + P.olhar[0] * 6, ly = y + P.olhar[1] * 6;
    if (k === "feliz") p.arc(x, y + 8, 20, 17, 200, 340, 9.5); else if (k === "pisca") { p.stroke(curva([x - 21, y + 2], [x, y + 13], [x + 21, y - 3]), 10); p.stroke([[x + s * 19, y - 2], [x + s * 29, y - 9]], 6); }
    else { const h = k === "aberto" ? 25 : k === "meio" ? 15 : 20; p.poly(elipse(x, y, 18.5, h), "#fffaf2", 5.5); p.clip(elipse(x, y, 18.5, h), () => { p.poly(elipse(lx + s * -1.5, ly + 1, 11.5, 15.5), INK, 0); p.dot(lx - s * 1.5 - 4, ly - 6, 4.2, "#ffffff"); }); if (k === "meio") p.stroke([[x - 21, y - h * 0.72], [x + 21, y - h * 0.72]], 7.5); }
    afina(p, [x - s * 20, y - 35 + sb * 0.8], [x + s * 21, y - 39 + sb], 11, 6, CABELO);
  }
  p.arc(fx + 7 * P.vira, y + 27, 12, 8, 25, 155, 5, PELE_ESC); p.arc(fx + 7 * P.vira - 4, y + 20, 10, 6, 200, 300, 4, PELE_LUZ); // nariz pequeno
  const mx = fx + 8 * P.vira, my = y + 52;
  if (P.b === "maroto") { p.stroke(curva([mx - 26, my - 2], [mx + 4, my + 17], [mx + 34, my - 12]), 8.5); p.stroke(curva([mx + 30, my - 18], [mx + 38, my - 13], [mx + 37, my - 4]), 5.5); }
  else if (P.b === "o") p.poly(elipse(mx, my + 2, 11, 13), "#5a1e28", 7); else if (P.b === "fechada") p.stroke(curva([mx - 17, my], [mx, my + 7], [mx + 17, my]), 8);
  else { const w = P.b === "grande" ? 46 : 38, h = (P.b === "grande" ? 38 : 27) * mix(0.55, 1, P.ba), Q: P2[] = [...curva([mx - w, my - 11], [mx, my - 3], [mx + w, my - 11], 12), ...curva([mx + w, my - 11], [mx + 2, my + h], [mx - w, my - 11], 16)]; p.poly(Q, "#5a1e28", 0); p.clip(Q, () => { p.poly(elipse(mx + 3, my + h * 0.92, w * 0.5, h * 0.5), "#e86e78", 0); p.poly([...curva([mx - w, my - 16], [mx, my - 6], [mx + w, my - 16], 10), ...curva([mx + w, my - 4], [mx, my + 7], [mx - w, my - 4], 10)], "#fffaf2", 0); }); p.poly(Q, null, 7); for (const s of [-1, 1]) p.arc(mx + s * (w + 3), my - 12, 6, 8, s > 0 ? 270 : 90, s > 0 ? 450 : 270, 4, PELE_ESC); }
};
/** desenha o menino inteiro (origem: 320 = meio, 960 = sola) */
export const desenhaMenino = (p: Pen, P: Men) => {
  const g = p.g, qx = CX + P.q[0], qy = CINT + P.q[1], A = rad(P.tr), Q: P2 = [qx, qy + 20], S = (s: number): P2 => gira([qx + s * 66, OMBRO + 10 + P.q[1]], A, Q), hE: P2 = [CX + P.q[0] + P.mE[0], OMBRO + P.q[1] + P.mE[1]], hD: P2 = [CX + P.q[0] + P.mD[0], OMBRO + P.q[1] + P.mD[1]];
  const thick = thickAngle(LUZ), acena = P.mD[1] < -60 && P.mD[0] > 130, acenaE = P.mE[1] < -60 && P.mE[0] < -130;
  if (P.poeira < 0.95) perna(p, P, qx, qy);
  if (!P.fE) { membro(p, S(-1), hE, -1, 25); mao(p, hE, 0, acenaE, true); } if (!P.fD) { membro(p, S(1), hD, 1, 25); mao(p, hD, 0, acena, false); }
  p.rot = A ? [A, Q[0], Q[1]] : null;
  // tronco e bermuda vermelha de uma boca só, com a alça atravessada
  const TB = { a: 80, b: 122, nTop: 2.2, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 12 }, tp = blobPts(qx, OMBRO + 92 + P.q[1], TB);
  p.gradFill(tp, PELE, PELE_ESC, LUZ, 0.3); p.clip(tp, () => { p.poly(elipse(qx - 30, OMBRO + 58 + P.q[1], 26, 40), "rgba(215,150,104,0.35)", 0); p.arc(qx + 4, qy - 34, 5, 6, 20, 200, 4.5, PELE_ESC); p.band([[qx - 74, OMBRO - 22 + P.q[1]], [qx + 58, qy + 4]], VERM, 25, 5); });
  p.inkRing(tp, 11, thick);
  const by = qy - 14, B: P2[] = [...curva([qx - 81, by], [qx, by + 9], [qx + 81, by], 10), ...curva([qx + 84, by + 30], [qx + 74, by + 76], [qx + 57, by + 126], 8), ...curva([qx + 57, by + 126], [qx, by + 140], [qx - 57, by + 126], 10), ...curva([qx - 57, by + 126], [qx - 74, by + 76], [qx - 84, by + 30], 8)];
  p.gradFill(B, VERM, VERM_ESC, LUZ, 0.3); p.clip(B, () => { p.stroke(curva([qx - 60, by + 112], [qx, by + 124], [qx + 60, by + 112]), 4.5, VERM_ESC); p.stroke(curva([qx + 34, by + 20], [qx + 26, by + 56], [qx + 36, by + 92]), 5, VERM_ESC); p.stroke(curva([qx - 46, by + 24], [qx - 40, by + 56], [qx - 48, by + 84]), 6, "#ee6a5a"); }); p.poly(B, null, 10.5);
  p.stroke(curva([qx - 79, by + 17], [qx, by + 27], [qx + 79, by + 17]), 5, VERM_ESC); p.dot(qx + 52, by + 7, 11, INK); p.dot(qx + 52, by + 7, 7.5, "#f2d16a"); p.rot = null;
  // cabeça
  const pe = gira([qx, OMBRO - 34 + P.q[1]], A, Q), Ah = A + rad(P.cb); g.save(); g.translate(pe[0], pe[1]); g.rotate(Ah); g.translate(-CX, -(OMBRO - 34));
  const H = { ...headBlob(11, 122, 1), asym: 0.06 * P.vira, rot: 0, b: 113 }, hp = blobPts(CX, 330, H);
  if (P.gorro > 0.02) p.poly(elipse(CX, 318, 118, 104), CABELO, 0); else { for (let i = 0; i < 13; i++) { const a = rad(-186 + i * 16); p.dot(CX + Math.cos(a) * 106, 322 + Math.sin(a) * 104, 27, INK); } for (let i = 0; i < 13; i++) { const a = rad(-186 + i * 16); p.dot(CX + Math.cos(a) * 104, 322 + Math.sin(a) * 102, 22, CABELO); } }
  p.shadedFill(hp, PELE, PELE_ESC, LUZ, H.a, 0.45, 0.95, 1.3); p.clip(hp, () => { p.poly(elipse(CX - 44, 300, 44, 30, 0, 360, -24), "rgba(222,160,112,0.32)", 0); if (P.brasa && !P.gorro) return; });
  p.clip(hp, () => { for (const s of [-1, 1]) for (const [dx, dy, r] of [[118, -16, 20], [116, 6, 15], [112, 22, 10]]) p.dot(CX + s * dx, 330 + dy, r, CABELO); if (P.gorro < 0.98) { const c: P2[] = [[CX - 130, 200], [CX + 130, 200], [CX + 130, 300]]; for (let i = 8; i >= 0; i--) c.push([CX - 112 + i * 28, 292 - 22 * Math.sin((i / 8) * Math.PI) + (i % 2 ? 9 : 0)]); p.poly(c, CABELO, 0); for (let i = 0; i < 10; i++) p.arc(CX - 92 + i * 20, 262 - (i % 3) * 15, 8, 6, 180, 400, 3, "#4a3034"); } });
  p.inkRing(hp, 12, thick); rosto(p, P); if (P.gorro > 0.02) gorro(p, P.gorro, P.bico); g.restore();
  if (P.fE) { membro(p, S(-1), hE, -1, 25); if (P.brasa) brasinha(p, hE, P.brasa, P.fase % 3, -1); mao(p, hE, 0, false, true); }
  if (P.fD) { membro(p, S(1), hD, 1, 25); mao(p, hD, acena ? 6 : 0, acena, false); }
  if (P.poeira > 0) poeira(p, P.poeira, P.fase);
  if (P.escuro > 0) { g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(20,12,24,${P.escuro})`; g.fillRect(0, 0, 640, 1000); g.globalCompositeOperation = "source-over"; if (P.brasa) { g.save(); g.beginPath(); g.rect(0, 0, 640, 1000); g.ellipse(hE[0], hE[1], 27, 25, 0, 0, Math.PI * 2, true); g.clip("evenodd"); brasinha(p, hE, P.brasa, P.fase % 3, -1); g.restore(); } } // a brasa acende por cima do escuro, mas o cabinho continua dentro da mão fechada
};
/** o ventinho que gira da cintura para baixo e esconde a perna até a hora */
const poeira = (p: Pen, k: number, f: number) => { for (let i = 0; i < 8; i++) { const y = 944 - i * 34 * (0.6 + 0.4 * k), r = (52 + i * 17) * (0.75 + 0.25 * k), a = f * 45 + i * 63; if (i > 7 * k + 0.5) break; const c = ["#8a6a4c", "#b08c62", "#6e5240"][i % 3]; p.poly(elipse(CX, y, r, 24), c, 0); p.stroke(elipse(CX, y, r, 23, a, a + 210), 11, INK); p.stroke(elipse(CX, y, r, 23, a, a + 210), 5, "#d8b98a"); p.poly(elipse(CX + Math.cos(rad(a)) * r, y + Math.sin(rad(a)) * 22, 13, 7, 0, 360, a), "#7d9a4a", 4); } };

// ------------------------------------------------------------------ atuação
const UN = 0.00108, doze = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
const cartao = (P0: Men, x: number, y: number, r: Partial<Sprite> = {}): Sprite => { const P = arredonda(P0); return { id: "menino", key: JSON.stringify(P), w: 640, h: 1000, pe: [320, 962], un: UN, pos: [x, y, 0], ...r, draw: (p) => desenhaMenino(p, P) }; };
/** s39: no escuro só um vulto e a brasinha que nasce */
const s39 = (t: number): Sprite[] => {
  const q = doze(t); if (t < T.acendeu - 0.35) return []; const k = Math.round(ramp(q, T.acendeu - 0.02, T.acendeu + 0.2) * 5) / 5, olho = q > 44.85 ? ((q > 45.2 && q < 45.29) ? 0.1 : cl((q - 44.85) * 6, 0.12, 1)) : 0, f = Math.floor(q * 9) % 3, dx = q > 45.3 ? 0 : 0.7;
  return [{ id: "vulto", key: `${k}|${olho.toFixed(1)}|${f}|${dx}`, w: 640, h: 1000, pe: [320, 962], un: UN, pos: [0, 0.05, 0], aceso: true, opac: ramp(t, T.acendeu - 0.35, T.acendeu), sy: 1 + 0.012 * Math.sin(t * 3), draw: (p) => {
    const g = p.g, e = g.getTransform().a, B: P2 = [208, 566], corpo = (c: string) => { p.poly(elipse(CX, 352, 112, 106), c, 0); p.poly(elipse(CX, 566, 92, 142), c, 0); p.stroke(curva([256, 486], [196, 540], [222, 592]), 40, c); p.stroke(curva([384, 486], [436, 560], [404, 640]), 40, c); };
    g.save(); g.filter = `blur(${(3.2 * e).toFixed(1)}px)`; corpo("rgba(16,10,22,0.92)"); g.restore();
    if (k > 0) { const L = g.createRadialGradient(B[0], B[1], 6, B[0], B[1], 250 + 14 * f); L.addColorStop(0, `rgba(255,150,40,${0.62 * k})`); L.addColorStop(0.35, `rgba(255,110,24,${0.26 * k})`); L.addColorStop(1, "rgba(255,90,10,0)"); g.fillStyle = L; g.fillRect(0, 250, 520, 600);
      g.save(); g.beginPath(); g.ellipse(CX, 352, 110, 104, 0, 0, 7); g.clip(); const R = g.createRadialGradient(236, 452, 8, 236, 452, 150); R.addColorStop(0, `rgba(255,150,60,${0.55 * k})`); R.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = R; g.fillRect(180, 240, 300, 240); g.restore(); }
    if (k > 0) { p.poly(elipse(B[0], B[1], 17 * k + f, 12 * k + f * 0.6), "#ff7a1e", 0); p.poly(elipse(B[0], B[1], 10 * k, 7 * k), "#ffe07a", 0); }
    if (olho > 0) for (const s of [-1, 1]) { p.poly(elipse(CX + s * 36, 360, 17, 20 * olho), "#ffb84a", 0); if (olho > 0.4) p.poly(elipse(CX + s * 36 + dx * -7, 362, 8, 11), "#2a1210", 0); }
    if (f >= 0) for (let i = 0; i < 6; i++) { const a = f * 40 + i * 75, y = 930 - i * 40, r = 60 + i * 18; p.stroke(elipse(CX, y, r, 17, a, a + 130), 5, "rgba(190,140,90,0.5)"); } // o ventinho em volta, no chão
  } }];
};
const vivo = (t: number) => 1 + 0.01 * Math.sin(t * 3.1);
const s40 = (t: number): Sprite[] => {
  const q = doze(t), P = seqM(q, { gorro: 0, escuro: 0.62, poeira: 1, brasa: 1, cb: 8, tr: 3, oE: "meio", oD: "meio", olhar: [0, 0.8], b: "fechada", mD: [96, 60], mE: [-128, 92], sob: [2, 2] }, [
    [45.55, 45.86, { escuro: 0.26 }, "s"], [45.7, 45.84, { mD: [84, -170], cb: 11, q: [0, 12] }, "s"], [T.gorro - 0.04, T.gorro + 0.08, { gorro: 1, escuro: 0, cb: -4, q: [0, -10], oE: "aberto", oD: "aberto", olhar: [0, 0], b: "riso", ba: 0.8, sob: [-9, -9], mD: [108, -150] }, "b"],
    [46.12, 46.26, { cb: 7, bico: 1, mD: [96, -126], oE: "feliz", oD: "feliz" }, "b"], [46.28, 46.4, { cb: -6, bico: -0.8, mD: [112, -140] }, "b"], [46.46, 46.6, { cb: 3, bico: 0, mD: [112, 150], q: [0, 0], oE: "ponto", oD: "meio", b: "maroto", sob: [-10, -1] }, "b"]]);
  P.fase = Math.floor(q * 10) % 8; return [cartao(P, 0, 0.05, { sy: vivo(t), rotZ: 0.012 * Math.sin(t * 4) })];
};
/** pulinho: agacha, sobe, cai e assenta; devolve [altura em unidades do mundo, dobra 0..1, achatamento] */
const pulo = (t: number, a: number, alt: number): [number, number, number] => { const u = t - a; if (u < -0.1 || u > 0.46) return [0, 0, 1]; if (u < 0) { const k = ss((u + 0.1) / 0.1); return [0, 0.9 * k, 1 - 0.07 * k]; } if (u < 0.28) { const k = u / 0.28; return [alt * 4 * k * (1 - k), 0.25 + 0.3 * Math.sin(k * Math.PI), 1 + 0.07 * (1 - Math.abs(2 * k - 1))]; } const k = (u - 0.28) / 0.18; return [0, 0.8 * (1 - ss(k)), 1 - 0.09 * (1 - ss(k))]; };
const soma2 = (...v: [number, number, number][]) => v.reduce((a, b) => [a[0] + b[0], Math.max(a[1], b[1]), a[2] * b[2]] as [number, number, number], [0, 0, 1]);
const s41 = (t: number): Sprite[] => {
  const q = doze(t), P = seqM(q, { poeira: 1, brasa: 1, b: "maroto", mE: [-116, 160], mD: [112, 150], olhar: [0, 0.4] }, [[46.88, T.perna, { poeira: 0 }, "s"], [47.0, 47.1, { mD: [146, 92], mE: [-140, 110], b: "riso" }, "b"]]);
  const [y, , s] = soma2(pulo(t, 47.08, 0.1), pulo(t, 47.52, 0.075)); P.dobra = soma2(pulo(q, 47.08, 1), pulo(q, 47.52, 1))[1]; P.q = [P.q[0], P.q[1] + 34 * P.dobra]; P.pePt = cl(y * 9); P.dedos = q > 47.84 ? Math.abs(Math.sin((q - 47.84) * 16)) : 0; P.fase = Math.floor(q * 10) % 8;
  return [cartao(P, 0.0, 0.05 + y, { sy: s * vivo(t), sx: 1 + (1 - s) * 0.6 })];
};
const AKIMBO: Partial<Men> = { mE: [-88, 176], mD: [88, 176], fE: true, fD: true };
const s42 = (t: number): Sprite[] => {
  const q = doze(t), ac = q > 48.38 && q < 48.96 ? Math.sin((q - 48.38) * 21) : 0, P = seqM(q, { ...AKIMBO, brasa: 1, b: "maroto", sob: [-10, 0], oD: "meio" }, [
    [48.14, 48.26, { cb: 7, q: [0, 10], oE: "feliz", oD: "feliz" }, "s"], [48.28, 48.42, { mD: [170, -96], cb: -7, tr: -4, q: [0, -4], b: "grande", ba: 1, oE: "ponto", oD: "ponto", sob: [-10, -10], bico: 0.8 }, "b"], [48.96, 49.1, { mD: [88, 176], tr: 4, cb: 7, b: "riso", ba: 0.6, vira: 0.7, olhar: [0.6, 0], bico: -0.6 }, "b"],
    [49.42, 49.54, { cb: -7, tr: -3, vira: -0.7, olhar: [-0.6, 0], sob: [-2, -12] }, "b"], [49.78, 49.9, { cb: 0, tr: 0, vira: 0, olhar: [0, 0], b: "maroto", bico: 0, sob: [-10, 0], oD: "meio" }, "b"]]);
  if (ac) { P.mD = [P.mD[0] + 20 * ac, P.mD[1] - 6 * Math.abs(ac)]; P.ba = 0.6 + 0.4 * Math.abs(ac); }
  const [y, , s] = soma2(pulo(t, 48.34, 0.05), pulo(t, 49.12, 0.035)); P.dobra = soma2(pulo(q, 48.34, 1), pulo(q, 49.12, 1))[1] * 0.7; P.q = [P.q[0], P.q[1] + 26 * P.dobra]; P.fase = Math.floor(q * 9) % 3;
  return [cartao(P, 0, 0.05 + y, { sy: s * vivo(t) })];
};
const s43 = (t: number): Sprite[] => {
  const q = doze(t), sobe = t - T.poc, P = seqM(q, { ...AKIMBO, brasa: 1, b: "maroto", sob: [-10, 0], oD: "meio" }, [
    [50.0, 50.14, { q: [0, -12], cb: -4, b: "riso", ba: 0.7, oD: "ponto", sob: [-10, -10] }, "b"], [50.32, 50.42, { q: [0, 2], cb: 9, tr: 4, oD: "pisca", b: "maroto", sob: [-12, 5], bico: 0.9 }, "b"], [50.62, 50.7, { oD: "feliz", oE: "feliz", b: "grande", cb: 0, tr: 0, bico: 0 }, "s"], [50.74, 50.93, { dobra: 1, q: [0, 58], cb: 5, mE: [-150, 120], mD: [150, 120] }, "s"], [T.poc, T.poc + 0.08, { dobra: 0, q: [0, 0], cb: 0, mE: [-140, -228], mD: [140, -228], fE: false, fD: false, pePt: 1, b: "grande", ba: 1 }, "o"]]);
  P.fase = Math.floor(q * 9) % 3; if (sobe < 0) return [cartao(P, 0, 0.05, { sy: vivo(t) * (1 - 0.06 * ramp(t, 50.76, 50.93)) })];
  // sobe girando: afina para passar no gargalo, com o ventinho em volta
  const k = cl(sobe / 0.62), y = 0.05 + 3.1 * Math.pow(k, 1.7), giro = Math.cos(sobe * 26), fino = mix(1, 0.62, ramp(k, 0, 0.16)); P.fase = Math.floor(q * 12) % 8;
  return k >= 1 ? [] : [cartao(P, 0.03 * Math.sin(sobe * 30), y, { sx: (Math.abs(giro) < 0.42 ? 0.42 * Math.sign(giro || 1) : giro) * fino, sy: 1 + 0.12 * ramp(k, 0, 0.35) }),
    { id: "giro", key: `g${P.fase}`, w: 520, h: 1000, pe: [260, 940], un: UN, pos: [0, y - 0.1, 0.02], sx: fino * 1.05, sy: 1.25, draw: (p) => { for (let i = 0; i < 9; i++) { const yy = 900 - i * 92, r = 96 + i * 13, a = P.fase * 45 + i * 57; p.stroke(elipse(260, yy, r, 24, a, a + 128), 13, INK); p.stroke(elipse(260, yy, r, 24, a, a + 128), 6, i % 2 ? "#d8b98a" : "#b98f62"); if (i % 2) p.poly(elipse(260 + Math.cos(rad(a)) * r, yy + Math.sin(rad(a)) * 24, 15, 8, 0, 360, a), "#8fae4a", 5); } } }];
};
export const menino = (plano: string, t: number): Sprite[] => (plano === "s39" ? s39(t) : plano === "s40" ? s40(t) : plano === "s41" ? s41(t) : plano === "s42" ? s42(t) : plano === "s43" ? s43(t) : []);
