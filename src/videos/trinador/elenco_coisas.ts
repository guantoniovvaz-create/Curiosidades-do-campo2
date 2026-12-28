// OBJETOS na mão da gente: balde com alça, jato e respingo de água, folha amarela de nervura verde, boné, pá, marreta, pulverizador, papel da análise.
// Ângulo em graus, 0 = de pé, + = tomba para a direita da tela. Coordenadas do desenho: x para a direita, y para baixo.
import { INK, Pen, mix, shade } from "../pisa/toon";
import { P2, afina, boneSolto, curva, elipse, gira, rad } from "../mundoSaci/elenco_corpo";
import { suave, tubo } from "../mundoBoi/elenco_bichos";
import { UN, Sprite, V3, cl, emZ, mix as mx, ramp, rnd } from "./elenco_util";

export const AGUA = { base: "#55bdf0", luz: "#e6f8ff", esc: "#1f8fd0" }, ZINCO = { base: "#b9c6d2", luz: "#eef4f8", esc: "#8594a4", dentro: "#5c6875" }, PAU = "#b9824a", FERRO = "#8b95a3";

// ---------------- balde de zinco: 156 de boca, 112 de fundo, 140 de altura
export type Balde = { /** mão que segura a alça (coordenada do desenho); sem ela a alça cai de lado */ mao?: P2; agua?: number; /** boca vista de cima: raio menor da elipse */ boca?: number };
export const balde = (p: Pen, C: P2, ang: number, o: Balde = {}) => {
  const a = rad(ang), G = (q: P2[]): P2[] => q.map(([x, y]) => gira([C[0] + x, C[1] + y], a, C)), ry = o.boca ?? 17, c = mx(1, 0.2, ramp(Math.abs(ang), 15, 80));
  const o1 = G([[76 * c, -62 + 6 * (1 - c)]])[0], o2 = G([[-76 * c, -62 - 6 * (1 - c)]])[0], m: P2 = o.mao ?? G([[c > 0.6 ? 0 : 60, c > 0.6 ? -52 : -20]])[0];
  const arco = (e: P2, s: number) => { const dx = m[0] - e[0], dy = m[1] - e[1]; return curva(e, [e[0] + dx * 0.42 + s * 20 * Math.abs(dy) / (Math.hypot(dx, dy) || 1), e[1] + dy * 0.62], m, 10); };
  const alca = (e: P2, s: number) => { const q = arco(e, s); p.stroke(q, 14); p.stroke(q, 6, "#dfe6ec"); };
  alca(o2, -1);
  const fundo: P2[] = []; for (let i = 0; i <= 10; i++) { const k = (i / 10) * Math.PI; fundo.push([56 * Math.cos(k), 64 + 13 * Math.sin(k)]); }
  const corpo = G([[78, -70], ...fundo, [-78, -70]]);
  p.poly(corpo, ZINCO.base, 9);
  p.clip(corpo, () => {
    p.poly(G([[34, -80], [90, -80], [90, 90], [24, 90]]), ZINCO.esc, 0); p.poly(G([[-58, -80], [-36, -80], [-28, 90], [-44, 90]]), ZINCO.luz, 0);
    for (const y of [-34, 34]) { const w = 78 - ((y + 70) / 134) * 22, q: P2[] = []; for (let i = 0; i <= 12; i++) { const k = (i / 12) * Math.PI; q.push([w * Math.cos(k), y + 13 * Math.sin(k)]); } p.stroke(G(q), 5, mix(ZINCO.esc, INK, 0.4)); p.stroke(G(q.map(([x, z]) => [x, z - 5] as P2)), 4, ZINCO.luz); }
  });
  p.poly(corpo, null, 9);
  const boca = G(elipse(0, -70, 78, ry)); p.poly(boca, ZINCO.dentro, 0);
  if (o.agua) p.clip(boca, () => { p.poly(G(elipse(0, -70 + ry * 0.35, 72, ry * 0.95)), AGUA.base, 0); p.stroke(G([[-44, -70 + ry * 0.2], [-8, -70 + ry * 0.05]]), 5, AGUA.luz); });
  p.poly(boca, null, 13); p.stroke([...boca, boca[0]], 5, ZINCO.luz);
  for (const e of [o1]) { p.dot(e[0], e[1], 10); p.dot(e[0], e[1], 5, "#dfe6ec"); }
  alca(o1, 1);
};
/** as duas mãos presas no balde, em unidades do cartão (y para CIMA): alça e fundo; e a beirada de onde a água cai. B = centro do balde */
export const pegas = (B: P2, ang: number): { alca: P2; fundo: P2; bico: P2 } => {
  const a = rad(ang), s = Math.sign(ang) || 1, d = -a * 0.17, r: P2 = [70 * Math.sin(a), 70 * Math.cos(a)];
  return { alca: [B[0] + r[0] + 108 * Math.sin(d), B[1] + r[1] + 108 * Math.cos(d)], fundo: [B[0] - 74 * Math.sin(a), B[1] - 74 * Math.cos(a)], bico: [B[0] + s * 72 * Math.cos(a) + 70 * Math.sin(a), B[1] - (72 * Math.sin(Math.abs(a)) - 70 * Math.cos(a))] };
};

// ---------------- água
export const gota = (p: Pen, x: number, y: number, r: number, ang = 0, ink = 5) => { const q = suave([[0, -1.75 * r], [0.62 * r, -0.55 * r], [r, 0.3 * r], [0.62 * r, r], [-0.62 * r, r], [-r, 0.3 * r], [-0.62 * r, -0.55 * r]]).map(([a, b]) => gira([x + a, y + b], rad(ang), [x, y])); p.poly(q, "#9bd8f6", 0); p.stroke([...q, q[0]], ink, "#0c4a7c"); if (r > 5) { const l = gira([x - 0.35 * r, y + 0.1 * r], rad(ang), [x, y]); p.dot(l[0], l[1], 0.26 * r, "#ffffff"); } };
/** fita de água que sai da beirada `W` (mundo) e cai até a altura `y1`. ini/fim: por onde anda a ponta e o rabo do jato (0 = beirada, 1 = embaixo) */
export const jorro = (id: string, C: V3, W: V3, z: number, y1: number, o: { ini: number; fim: number; larg?: number; vx?: number; fase: number; cheia?: boolean }): Sprite[] => {
  const ini = Math.round(cl(o.ini) * 16) / 16, fim = Math.round(cl(o.fim) * 16) / 16; if (ini - fim < 0.05) return [];
  const { pos, k } = emZ(C, W, z), un = UN * k, D = Math.max(40, Math.round((pos[1] - y1) / un / 6) * 6), L = o.larg ?? 84, vx = o.vx ?? 60, w = 460, topo = 60, h = Math.round((topo + D + 60) / 0.555 / 10) * 10, y0 = h - D - 60, f = (((Math.round(o.fase * 6) % 6) + 6) % 6) / 6;
  const X = 230 - Math.sign(vx) * 60;
  return [{ id, key: `jr${D}|${L}|${vx}|${ini}|${fim}|${f}`, w, h, pe: [X, y0], un, pos, sombra: 0, draw: (p) => {
    const q = (s: number): P2 => [X + vx * (1 - (1 - s) ** 2.2) + 5 * Math.sin(s * 9 - f * 6.283), y0 + D * (0.12 * s + 0.88 * s ** 1.7)], n = 18, eixo: P2[] = []; for (let i = 0; i <= n; i++) eixo.push(q(fim + ((ini - fim) * i) / n));
    const lg = (s: number) => { const z = fim + (ini - fim) * s; return L * (0.62 + 0.38 * Math.cos(z * 1.5)) * (1 + 0.1 * Math.sin(z * 15 - f * 6.283)) * (fim > 0.02 ? Math.min(1, 0.3 + s * 3) : 1) * (ini < 0.98 ? Math.min(1, 0.45 + (1 - s) * 2.4) : 1); };
    const T = tubo(eixo, lg); p.poly(T, "#3fb0ea", 0); p.clip(T, () => { for (let i = 0; i < 17; i++) { const la = 1.02 * (rnd(i + 2) - 0.5) * L, co = 0.16 + 0.3 * rnd(i + 12), s0 = ((rnd(i + 21) + f) % 1) * 1.2 - 0.15, fi: P2[] = []; for (let u = 0; u <= 5; u++) { const m = q(cl(fim + cl(s0 + (co * u) / 5) * (ini - fim))); fi.push([m[0] + la, m[1]]); } if (s0 + co > 0.02 && s0 < 0.98) p.stroke(fi, L * [0.13, 0.08, 0.055, 0.1][i % 4], ["rgba(18,115,184,0.6)", "#a6e8ff", "#ffffff", "#d8f2ff"][i % 4]); } }); p.stroke([...T, T[0]], 7, "#0c4a7c");
    for (let i = 0; i < 5; i++) { const s = (i / 5 + f / 5) % 1, a = q(cl(fim + s * (ini - fim))), sd = i % 2 ? 1 : -1; if (s * D > 24) gota(p, a[0] + sd * (L * 0.55 + 12 + 14 * rnd(i)), a[1], 7 + 5 * rnd(i + 4), sd * -8, 4.5); }
  } }];
};
/** gotas que saltam de um ponto e caem: k 0..1 é a vida do respingo */
export const respingo = (id: string, pos: V3, un: number, k: number, o: { n?: number; sem?: number; forca?: number; r?: number; abre?: number; lado?: number; /** quanto o chão fica abaixo do ponto (no desenho): gota não passa dele */ chao?: number } = {}): Sprite[] => {
  if (k <= 0 || k >= 1) return []; const { n = 12, sem = 1, forca = 1, r = 13, abre = 70, lado = 0 } = o, q = Math.round(k * 14) / 14, R = Math.round(330 * forca), h = Math.round((2 * R) / 0.99);
  return [{ id, key: `rp${n}|${sem}|${forca}|${r}|${abre}|${lado}|${q}`, w: 2 * R, h, pe: [R, R * 1.2], un, pos, sombra: 0, draw: (p) => { for (let i = 0; i < n; i++) { const a = rad(-90 + lado + abre * (2 * rnd(i + sem * 17) - 1)), v = (0.62 + 0.5 * rnd(i * 3 + sem)) * R * 1.5, x = R + Math.cos(a) * v * q, y = R * 1.2 + Math.sin(a) * v * q + 1.15 * R * q * q * 1.35, g = Math.atan2(Math.sin(a) * v + 3.1 * R * q, Math.cos(a) * v); if (y < Math.min(1.93 * R, R * 1.2 + (o.chao ?? 1e6))) gota(p, x, y, r * (0.6 + 0.8 * rnd(i + 31)) * (1 - 0.45 * q), (g * 180) / Math.PI - 90, 4.5); } } }];
};
/** barra de água em volta das canelas (pé dentro d'água): vai por cima das pernas, no mesmo cartão */
export const naAgua = (p: Pen, x: number, y: number, L: number, fase: number) => { const q: P2[] = []; for (let i = 0; i <= 14; i++) q.push([x - L + (2 * L * i) / 14, y + 7 * Math.sin(i * 1.7 + fase * 6.283) - 10 * Math.sin((i / 14) * Math.PI)]); const F: P2[] = [...q, ...elipse(x, y, L, 82, 0, 180, 0, 18)]; p.poly(F, AGUA.base, 0); p.clip(F, () => { p.poly(elipse(x, y + 78, L * 0.9, 22), AGUA.esc, 0); for (const [a, b, c] of [[-0.62, 16, 46], [0.2, 24, 60], [0.66, 12, 34]]) p.stroke([[x + a * L - c / 2, y + b], [x + a * L + c / 2, y + b]], 6, AGUA.luz); }); p.stroke(q, 9, "#f4fcff"); };

// ---------------- folha de laranjeira: amarela entre as nervuras, nervura verde; B = cabinho, cresce no rumo do ângulo
export const folha = (p: Pen, B: P2, ang: number, L: number, verde = 0) => {
  const a = rad(ang), W = L * 0.27, G = (q: P2[]): P2[] => q.map(([x, y]) => gira([B[0] + x, B[1] + y], a, B)), lam = mix("#f6d43c", "#4f9a3a", verde), nv = mix("#4c9440", "#2f6a2c", verde), c0 = L * 0.16;
  p.stroke(G([[0, 0], [0, -c0]]), 15); p.stroke(G([[0, 0], [0, -c0]]), 7, nv);
  const F = G(suave([[0, -c0], [W * 0.62, -L * 0.3], [W, -L * 0.52], [W * 0.78, -L * 0.76], [W * 0.26, -L * 0.94], [0, -L], [-W * 0.26, -L * 0.94], [-W * 0.78, -L * 0.76], [-W, -L * 0.52], [-W * 0.62, -L * 0.3]]));
  p.poly(F, lam, 0);
  p.clip(F, () => {
    p.poly(G([[W * 0.35, 0], [W * 1.4, 0], [W * 1.4, -L * 1.1], [W * 0.1, -L * 1.1]]), mix(lam, "#c98a1c", 0.22), 0);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = -L * (0.27 + i * 0.135), r = curva([0, y], [s * W * 0.55, y - L * 0.055], [s * W * 1.05, y - L * 0.15], 8); p.stroke(G(r), L * 0.044, mix(nv, lam, 0.5)); p.stroke(G(r), L * 0.02, nv); }
    p.stroke(G([[0, -c0], [0, -L]]), L * 0.062, mix(nv, lam, 0.45)); p.stroke(G([[0, -c0 * 0.6], [0, -L * 0.97]]), L * 0.03, nv);
    p.stroke(G(curva([-W * 0.5, -L * 0.32], [-W * 0.8, -L * 0.52], [-W * 0.52, -L * 0.76])), 5, "rgba(255,255,255,0.55)");
  });
  p.poly(F, null, 8);
};

// ---------------- boné vermelho solto: em pé na beira da tábua. `pos` = meio da aba
export const bone = (id: string, pos: V3, o: { un?: number; esp?: boolean; rotZ?: number; sx?: number; sy?: number; molhado?: boolean } = {}): Sprite => { const { un = UN * 1.02, molhado, ...r } = o, e = r.esp ? -1 : 1; return { id, key: `bn${molhado ? 1 : 0}|${e}`, w: 300, h: 330, pe: [150, 270], un, pos, sombra: 0, sx: r.sx, sy: r.sy, rotZ: r.rotZ, draw: (p) => { p.g.save(); if (e < 0) { p.g.translate(300, 0); p.g.scale(-1, 1); } p.g.translate(0, 150); boneSolto(p); if (molhado) { gota(p, 250, 152, 9); gota(p, 96, 146, 8); } p.g.restore(); } }; };

/** onde o boné fica pendurado: na ponta da primeira tábua alta à direita da curta (84,7°), a mais perto do Tonho */
export const BONE: V3 = [0.365, 1.085, 0.045];

// ---------------- pá com adubo, marreta, tábua
export const pa = (p: Pen, A: P2, ang: number, carga: number) => {
  // A = mão da frente; a lâmina fica para +x (ang 0 = deitada)
  const a = rad(ang), G = (q: P2[]): P2[] => q.map(([x, y]) => gira([A[0] + x, A[1] + y], a, A));
  p.stroke(G([[-190, 0], [130, 0]]), 27); p.stroke(G([[-190, 0], [130, 0]]), 15, PAU); p.stroke(G([[-186, -3], [120, -3]]), 4, mix(PAU, "#ffffff", 0.4));
  p.stroke(G([[-196, -26], [-196, 26]]), 27); p.stroke(G([[-196, -26], [-196, 26]]), 15, shade(PAU, 0.8));
  const L = G(suave([[122, -14], [150, -44], [232, -40], [272, 0], [232, 40], [150, 44], [122, 14]])); p.poly(L, FERRO, 9); p.clip(L, () => p.stroke(G([[130, 24], [262, 22]]), 22, shade(FERRO, 0.7))); p.stroke(G([[126, 0], [206, 0]]), 7, shade(FERRO, 0.6)); p.poly(L, null, 9);
  if (carga > 0) { const M = suave([[142, -14], [158, -44 * carga - 14], [192, -74 * carga - 10], [226, -52 * carga - 12], [252, -10], [226, 6], [160, 6]]); p.poly(G(M), "#f3dcd6", 9); p.clip(G(M), () => { for (let i = 0; i < 16; i++) { const q = G([[148 + rnd(i) * 98, -62 * carga * rnd(i + 9)]])[0]; p.dot(q[0], q[1], 5.5, i % 3 ? "#e6a9a4" : "#ffffff"); } }); }
};
/** adubo no ar: punhado que voa de A para B (k 0..1) */
export const punhado = (id: string, A: V3, B: V3, k: number, sem = 1): Sprite[] => { if (k <= 0 || k >= 1) return []; const q = Math.round(k * 12) / 12, h = 0.34; return [{ id, key: `pu${sem}|${q}`, w: 500, h: 500, pe: [250, 250], un: UN, sombra: 0, pos: [mx(A[0], B[0], k), mx(A[1], B[1], k) + h * 4 * k * (1 - k), mx(A[2], B[2], k)], draw: (p) => { for (let i = 0; i < 26; i++) { const a = rnd(i + sem * 40) * 6.283, r = (0.35 + 0.65 * rnd(i + 7 * sem)) * (50 + 150 * q), x = 250 + Math.cos(a) * r, y = 250 + Math.sin(a) * r * 0.62; p.dot(x, y, 15 - (i % 4) * 2.4); p.dot(x, y, 10 - (i % 4) * 2, i % 3 ? "#f3dcd6" : "#e6a9a4"); } } }]; };
export const marreta = (p: Pen, A: P2, ang: number, L = 180) => {
  const a = rad(ang), G = (q: P2[]): P2[] => q.map(([x, y]) => gira([A[0] + x, A[1] + y], a, A)); // cabeça para -y quando ang = 0
  p.stroke(G([[0, 46], [0, -L]]), 29); p.stroke(G([[0, 46], [0, -L]]), 17, PAU); p.stroke(G([[-4, 40], [-4, -L]]), 4, mix(PAU, "#ffffff", 0.4));
  const C = G([[-62, -L - 34], [62, -L - 34], [62, -L + 34], [-62, -L + 34]]); p.poly(C, "#6f7b8a", 10); p.clip(C, () => { p.stroke(G([[-70, -L - 22], [70, -L - 22]]), 12, "#a9b5c2"); p.stroke(G([[-70, -L + 26], [70, -L + 26]]), 18, "#4d5764"); }); p.poly(C, null, 10); for (const s of [-1, 1]) p.stroke(G([[s * 44, -L - 32], [s * 44, -L + 32]]), 6);
};
/** estalo do golpe: risquinhos e lascas em volta de (0,0), k 0..1 */
export const estalo = (id: string, pos: V3, k: number, un = UN): Sprite[] => { if (k <= 0 || k >= 1) return []; const q = Math.round(k * 7) / 7; return [{ id, key: `es${q}`, w: 420, h: 420, pe: [210, 210], un, pos, sombra: 0, draw: (p) => { for (let i = 0; i < 9; i++) { const a = rad(-180 + i * 22.5), r0 = 46 + 90 * q, r1 = r0 + 58 * (1 - q); p.stroke([[210 + Math.cos(a) * r0, 210 + Math.sin(a) * r0], [210 + Math.cos(a) * r1, 210 + Math.sin(a) * r1]], 15 * (1 - q * 0.6)); p.stroke([[210 + Math.cos(a) * r0, 210 + Math.sin(a) * r0], [210 + Math.cos(a) * r1, 210 + Math.sin(a) * r1]], 7 * (1 - q * 0.6), "#fff6cf"); } for (let i = 0; i < 6; i++) { const a = rad(-160 + i * 28), r = 60 + 130 * q, x = 210 + Math.cos(a) * r, y = 210 + Math.sin(a) * r + 110 * q * q, g = rad(i * 50 + q * 200); p.poly([[-13, -4], [13, -6], [10, 5], [-11, 6]].map(([u, v]) => gira([x + u, y + v], g, [x, y])), "#e0a868", 4); } } }]; };

// ---------------- pulverizador costal
export const tanque = (p: Pen, x: number, y: number) => { // x, y = meio do tanque
  const q = suave([[x - 58, y - 108], [x + 44, y - 112], [x + 64, y - 70], [x + 66, y + 84], [x + 46, y + 116], [x - 56, y + 116], [x - 66, y + 80], [x - 66, y - 76]]); p.poly(q, "#f2f0e6", 10); p.clip(q, () => { p.poly([[x + 16, y - 130], [x + 90, y - 130], [x + 90, y + 130], [x + 26, y + 130]], "#cfcfcb", 0); p.poly([[x - 90, y + 62], [x + 90, y + 62], [x + 90, y + 130], [x - 90, y + 130]], "#2f7fb8", 0); p.stroke([[x - 80, y + 62], [x + 80, y + 62]], 7); p.poly([[x - 90, y - 8], [x + 90, y - 8], [x + 90, y + 60], [x - 90, y + 60]], "rgba(134,196,226,0.55)", 0); }); p.poly(q, null, 10);
  p.poly(suave([[x - 34, y - 134], [x + 30, y - 134], [x + 36, y - 108], [x - 40, y - 108]]), "#2f7fb8", 8);
};
export const lanca = (p: Pen, M: P2, ang: number, L = 260) => { const a = rad(ang), G = (q: P2[]): P2[] => q.map(([x, y]) => gira([M[0] + x, M[1] + y], a, M)); p.stroke(G([[-20, 0], [L, 0]]), 20); p.stroke(G([[-20, 0], [L, 0]]), 9, "#d9b24a"); p.poly(G([[-46, -17], [34, -15], [34, 15], [-46, 17]]), "#2f7fb8", 8); p.poly(G([[L - 6, -14], [L + 20, -10], [L + 20, 10], [L - 6, 14]]), "#d8433c", 7); return G([[L + 22, 0]])[0]; };
/** névoa fina: leque de vapor claro com gotinha miúda que anda; sai de `pos` e vai para a esquerda (esp) ou direita */
export const nevoa = (id: string, pos: V3, un: number, o: { L?: number; abre?: number; ang?: number; fase: number; I?: number; esp?: boolean }): Sprite => {
  const { L = 620, abre = 26, ang = -14, I = 1, esp } = o, f = (((Math.round(o.fase * 8) % 8) + 8) % 8) / 8, i1 = Math.round(I * 8) / 8, w = L + 80, h = 760;
  return { id, key: `nv${L}|${abre}|${ang}|${f}|${i1}|${esp ? 1 : 0}`, w, h, pe: [esp ? w - 40 : 40, 380], un, pos, sombra: 0, opac: 0.97, draw: (p) => {
    const g = p.g; g.save(); if (esp) { g.translate(w, 0); g.scale(-1, 1); } g.translate(40, 380); g.rotate(rad(ang)); const ea = rad(abre), P = Math.max(0.05, i1) * L, vis = 0.2 + 0.8 * i1 * i1;
    for (let c = 0; c < 26; c++) { const s = ((c / 26 + f * 1.0) % 1), r = s * P, a = ea * (2 * rnd(c + 3) - 1) * 0.85, x = Math.cos(a) * r, y = Math.sin(a) * r, R = 16 + 92 * s, al = 0.16 * vis * (1 - s * 0.5) * Math.min(1, s * 6), gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,255,255,${al})`); gr.addColorStop(1, "rgba(235,248,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill(); }
    for (let c = 0; c < 260; c++) { const s = (rnd(c) + f * (1 + (c % 2))) % 1, r = (0.04 + 0.96 * s) * P, a = ea * (2 * rnd(c + 60) - 1), x = Math.cos(a) * r, y = Math.sin(a) * r + 18 * s * s; g.fillStyle = `rgba(255,255,255,${vis * (0.95 - 0.4 * s)})`; g.beginPath(); g.arc(x, y, 1.7 + 2.3 * rnd(c + 5), 0, 6.283); g.fill(); }
    g.restore(); } };
};
/** óculos de proteção (de lado) e luva por cima da mão já desenhada */
export const oculosLado = (p: Pen, u: number) => { p.g.save(); p.g.translate(0, -4 * u); p.stroke([[300 - 48 * u, 300 - 3 * u], [300 + 14 * u, 300 - 2 * u]], 9 * u); p.stroke([[300 - 48 * u, 300 - 3 * u], [300 + 14 * u, 300 - 2 * u]], 5 * u, "#39424e"); const q = suave([[300 + 12 * u, 300 - 13 * u], [300 + 42 * u, 300 - 14 * u], [300 + 46 * u, 300 - 2 * u], [300 + 40 * u, 300 + 13 * u], [300 + 14 * u, 300 + 13 * u], [300 + 9 * u, 300]]); p.poly(q, "rgba(178,228,246,0.42)", 6 * u); p.stroke([...q, q[0]], 2.6 * u, "#f2f6f8"); p.stroke([[300 + 19 * u, 300 - 8 * u], [300 + 15 * u, 300 + 4 * u]], 2.6 * u, "rgba(255,255,255,0.9)"); p.g.restore(); afina(p, [300 + 46 * u, 300 + 16.5 * u], [300 + 22 * u, 300 + 20 * u], 6.4 * u, 2 * u, "#3a2a20"); };

// ---------------- papel da análise (mesma ordem do papel da bancada): N P K Ca Mg altos e verdes, Zn e Mn baixos e vermelhos
export const papel = (p: Pen, x: number, y: number, w: number, h: number, abre = 1) => {
  const g = p.g, H = h * abre, F: P2[] = [[x, y], [x + w, y], [x + w, y + H], [x, y + H]]; p.poly(F, "#fffaf0", 9);
  p.clip(F, () => {
    g.fillStyle = "#2f6b45"; g.fillRect(x, y, w, h * 0.17); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(w * 0.098)}px NunitoBlack, DejaVu Sans, sans-serif`; g.fillText("ANÁLISE DE FOLHA", x + w / 2, y + h * 0.09);
    const B: [string, number][] = [["N", 0.84], ["P", 0.72], ["K", 0.78], ["Ca", 0.9], ["Mg", 0.7], ["Zn", 0.2], ["Mn", 0.24]], y1 = y + h * 0.84, hb = h * 0.56, pw = (w * 0.9) / 7;
    B.forEach(([n, v], i) => { const c = v > 0.5 ? "#4fa84a" : "#d8402f", X = x + w * 0.05 + i * pw + pw * 0.16, bw = pw * 0.68; g.fillStyle = c; g.fillRect(X, y1 - hb * v, bw, hb * v); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(X, y1 - hb * v, bw, hb * v); g.fillStyle = v > 0.5 ? INK : "#c0301f"; g.font = `900 ${Math.round(w * 0.078)}px NunitoBlack, DejaVu Sans, sans-serif`; g.fillText(n, X + bw / 2, y + h * 0.91); });
    p.stroke([[x + w * 0.04, y1], [x + w * 0.96, y1]], 5);
  });
  // a ponta de baixo ainda enrolada
  if (abre < 0.98) { const r = 9 + 15 * (1 - abre); p.poly([[x - 5, y + H - r], [x + w + 5, y + H - r], [x + w + 5, y + H + r], [x - 5, y + H + r]], "#efe6d2", 8); p.stroke([[x, y + H + r * 0.4], [x + w, y + H + r * 0.4]], 5, "#cdbf9f"); }
};
export { boneSolto };
