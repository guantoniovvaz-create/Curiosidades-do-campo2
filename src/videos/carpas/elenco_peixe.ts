// AS QUATRO CARPAS (estrelas do vídeo): um molde só, em 3D de mentira. A espinha é uma linha que ondula no espaço, cada pedaço do corpo é
// uma elipse, e tudo é projetado na folha: por isso o peixe vira de lado, três quartos ou de frente, dobra o corpo para olhar para trás e
// o traço continua o da casa (contorno ameixa grosso, dois tons, brilho no olho). A boca é a âncora: quem usa diz onde a boca fica.
// Unidades: corpo de ~820 do focinho à raiz do rabo; s = distância a partir da boca; a = ângulo em volta do corpo (0 costas, 90 lado de cá, 180 barriga).
import { INK, Pen, mix, mul, shade } from "../pisa/toon";
import { P2, afina, curva, elipse, rad } from "../mundoSaci/elenco_corpo";
import { casco, suave, tubo } from "../mundoBoi/elenco_bichos";

export type P3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); }, mx = (a: number, b: number, k: number) => a + (b - a) * k, ga = (x: number) => Math.exp(-x * x), T2 = Math.PI * 2;
const BOCA = "#5a1626", LINGUA = "#ec7a84";
const ao = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export type Especie = {
  nome: "capim" | "prateada" | "cabecuda" | "comum"; L: number;
  /** [s, metade de cima, metade de baixo, metade da largura] */
  perfil: [number, number, number, number][];
  sg: number; op: number;
  /** cores das costas até a barriga (0, 38, 78, 122, 165 graus) do corpo e da cabeça */
  corpo: string[]; cabeca: string[];
  escama: { d: number; n: number; p: number; borda: string; alfa: number; lw: number; cheia: boolean };
  olho: { s: number; a: number; R: number; iris: string; fora: number };
  boca: { sJ: number; at: number; ac: number; abre: number; sobe: number; labio: string; lw: number; bico: P2; /** quanto o beiço passa do focinho quando escancara */ larga: number };
  nad: string; nadBaixo: string; dorsal: [number, number, number, "curta" | "comprida"]; anal: [number, number, number]; cauda: [number, number, number]; peito: [number, number, number]; ventral: [number, number];
  bigode?: boolean; mancha?: string; boch: number; ventre: number; sobr: number;
};
export const CAPIM: Especie = {
  nome: "capim", L: 820, perfil: [[0, 30, 32, 44], [40, 66, 54, 66], [110, 100, 82, 88], [200, 118, 102, 102], [300, 126, 116, 104], [430, 122, 120, 98], [560, 100, 98, 76], [680, 70, 66, 46], [770, 50, 48, 28], [820, 47, 45, 22]], sg: 236, op: 34,
  corpo: ["#6f7430", "#a39a40", "#d8bd5c", "#f0dc92", "#fbf2d2"], cabeca: ["#75782f", "#a9a042", "#d9c062", "#f1e09c", "#fbf2d2"],
  escama: { d: 52, n: 8, p: 1.35, borda: "#6d5a22", alfa: 0.85, lw: 5, cheia: true },
  olho: { s: 126, a: 62, R: 43, iris: "#e9a52c", fora: 7 }, boca: { sJ: 74, at: 92, ac: 104, abre: 40, sobe: 12, labio: "#e9c98a", lw: 13, bico: [1, -0.12], larga: 0.12 },
  nad: "#8f8c3e", nadBaixo: "#c2a84e", dorsal: [352, 462, 118, "curta"], anal: [610, 690, 74], cauda: [190, 148, 92], peito: [262, 128, 138], ventral: [430, 92], boch: 132, ventre: 455, sobr: 1,
};
export const PRATEADA: Especie = {
  nome: "prateada", L: 800, perfil: [[0, 26, 34, 40], [40, 56, 78, 60], [110, 96, 122, 74], [200, 132, 154, 80], [300, 156, 176, 80], [430, 154, 178, 72], [560, 120, 136, 56], [680, 78, 82, 36], [760, 54, 54, 24], [800, 50, 50, 20]], sg: 232, op: 40,
  corpo: ["#5d7ea2", "#8fb0cd", "#cfe2f0", "#eef7fc", "#ffffff"], cabeca: ["#5f82a8", "#92b4d2", "#d3e5f1", "#eef6fb", "#ffffff"],
  escama: { d: 27, n: 15, p: 2, borda: "#6d93b4", alfa: 0.5, lw: 3, cheia: false },
  olho: { s: 112, a: 108, R: 31, iris: "#cfd6dc", fora: 6 }, boca: { sJ: 62, at: 70, ac: 97, abre: 50, sobe: 10, labio: "#dbe6ee", lw: 11, bico: [0.8, 0.5], larga: 0.5 },
  nad: "#9db7cc", nadBaixo: "#c6d7e4", dorsal: [380, 470, 112, "curta"], anal: [560, 690, 78], cauda: [210, 176, 84], peito: [256, 140, 150], ventral: [420, 84], boch: 150, ventre: 430, sobr: 0.8,
};
export const CABECUDA: Especie = {
  nome: "cabecuda", L: 860, perfil: [[0, 50, 58, 84], [40, 104, 100, 116], [110, 152, 142, 140], [210, 184, 172, 150], [320, 186, 178, 142], [450, 150, 152, 108], [580, 108, 112, 72], [700, 70, 72, 42], [800, 50, 50, 26], [860, 48, 48, 22]], sg: 322, op: 46,
  corpo: ["#3c4250", "#5b6270", "#868c96", "#c2c2bc", "#ece6d6"], cabeca: ["#3a404e", "#565d6c", "#7d8390", "#bdbcb6", "#ece6d6"],
  escama: { d: 30, n: 13, p: 2, borda: "#3a4150", alfa: 0.5, lw: 3, cheia: false },
  olho: { s: 158, a: 106, R: 26, iris: "#e0b23a", fora: 5 }, boca: { sJ: 104, at: 66, ac: 92, abre: 52, sobe: 10, labio: "#9aa0a8", lw: 17, bico: [0.7, 0.5], larga: 0.3 },
  nad: "#4a5160", nadBaixo: "#6a6f7a", dorsal: [440, 530, 112, "curta"], anal: [610, 720, 74], cauda: [200, 168, 90], peito: [345, 138, 196], ventral: [480, 96], mancha: "#2f3542", boch: 190, ventre: 470, sobr: 1.5,
};
export const COMUM: Especie = {
  nome: "comum", L: 800, perfil: [[0, 34, 34, 42], [40, 70, 50, 64], [110, 116, 78, 88], [200, 164, 104, 104], [300, 196, 122, 110], [400, 188, 128, 104], [540, 140, 112, 80], [670, 86, 72, 48], [750, 58, 52, 30], [800, 54, 50, 24]], sg: 222, op: 34,
  corpo: ["#7c431a", "#b06a26", "#dd9636", "#f2c468", "#fbe6b0"], cabeca: ["#804720", "#b06c2c", "#dc9a42", "#f0c574", "#fbe6b0"],
  escama: { d: 58, n: 7, p: 2.3, borda: "#6e3a14", alfa: 0.85, lw: 5, cheia: true },
  olho: { s: 122, a: 54, R: 35, iris: "#f0b43a", fora: 7 }, boca: { sJ: 56, at: 116, ac: 122, abre: 40, sobe: 6, labio: "#f3bf8c", lw: 15, bico: [0.55, -0.85], larga: 0.1 },
  nad: "#8a4c20", nadBaixo: "#d8622c", dorsal: [286, 660, 104, "comprida"], anal: [600, 676, 74], cauda: [200, 158, 86], peito: [250, 136, 132], ventral: [400, 96], bigode: true, boch: 140, ventre: 420, sobr: 0.9,
};

/** estado do peixe. yaw: 0 = de lado virado para a direita, 90 = de frente para a câmera; pitch + = focinho para cima; cy/cp = giro só da cabeça (o corpo dobra) */
export type Peixe = {
  yaw: number; pitch: number; cy: number; cp: number; tilt: number; persp: number; fase: number; amp: number; peito: number;
  ab: number; sorri: number; bico: number; boch: number; barriga: number; raiox: number; giro: number; guelra: number; lama: number; cora: number; masca: number;
  olhar: P2; lid: number; feliz: number; esb: number; pup: number; sob: P2; pisco: number; /** sobrancelha grossa em arco, de espanto simpático (0..1 = quanto subiu) */ arco: number;
};
export const NADA: Peixe = { yaw: 20, pitch: 0, cy: 0, cp: 0, tilt: 0, persp: 0, fase: 0, amp: 1, peito: 0, ab: 0, sorri: 0.4, bico: 0, boch: 0, barriga: 0, raiox: 0, giro: 0, guelra: 0, lama: 0, cora: 0, masca: 0, olhar: [0.25, 0], lid: 0.08, feliz: 0, esb: 0, pup: 1, sob: [0, 0], pisco: 0, arco: 0 };
/** o que quem desenha por cima precisa saber (em unidades da folha, com a boca em 0,0): centro da boca, para onde ela aponta, meia abertura */
export type Focinho = { c: P2; f: P2; cima: P2; meia: number; larg: number };
export type ExtraP = { /** por dentro da boca: depois do escuro, antes do lábio de baixo */ naBoca?: (p: Pen, m: Focinho) => void; atras?: (p: Pen, m: Focinho) => void; frente?: (p: Pen, m: Focinho) => void };

const soma3 = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vet = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = (a: P3): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** monta a geometria do peixe naquele estado */
const molde = (E: Especie, S: Peixe) => {
  const N = 96, L = E.L, ds = L / N, lam = L * 1.02, C: P3[] = [[0, 0, 0]], fr: { f: P3; u: P3; r: P3 }[] = [];
  const quadro = (s: number) => {
    const env = 0.1 + 0.9 * Math.pow(cl(s / L), 1.5), w = Math.sin(T2 * (S.fase - s / lam)) * env * S.amp, h = 1 - ss((s - 50) / (0.62 * L - 50));
    const ps = rad(S.yaw + S.cy * h + 15 * w), th = rad(S.pitch + S.cp * h + 17 * w), cp = Math.cos(ps), sp = Math.sin(ps), ct = Math.cos(th), st = Math.sin(th);
    return { f: [cp * ct, st, sp * ct] as P3, u: [-cp * st, ct, -sp * st] as P3, r: [-sp, 0, cp] as P3 };
  };
  for (let i = 0; i <= N; i++) { fr.push(quadro(i * ds)); if (i < N) C.push(soma3(C[i], quadro((i + 0.5) * ds).f, -ds)); }
  const em = (s: number) => { const x = cl(s / ds, 0, N), i = Math.min(N - 1, Math.floor(x)), k = x - i, a = fr[i], b = fr[i + 1], m = (p: P3, q: P3): P3 => [mx(p[0], q[0], k), mx(p[1], q[1], k), mx(p[2], q[2], k)]; return { c: m(C[i], C[i + 1]), f: m(a.f, b.f), u: m(a.u, b.u), r: m(a.r, b.r) }; };
  const pf = E.perfil, prof = (s: number): P3 => { s = cl(s, 0, L); let i = 0; while (i < pf.length - 2 && s > pf[i + 1][0]) i++; const q = (j: number) => pf[cl(j, 0, pf.length - 1)], t = (s - pf[i][0]) / (pf[i + 1][0] - pf[i][0]); return [1, 2, 3].map((m) => cr(q(i - 1)[m], q(i)[m], q(i + 1)[m], q(i + 2)[m], t)) as P3; };
  const B = E.boca, sJ = B.sJ, ac = B.ac - S.sorri * 17 - Math.max(0, S.sorri - 0.55) * 34, am = (s: number) => mx(B.at, ac, ss(s / sJ * 0.5) * 2 * 0.5 + 0.5 * cl(s / sJ));
  const yc = (() => { const [ht, hb] = prof(sJ), c = Math.cos(rad(ac)); return c > 0 ? ht * c : hb * c; })();
  /** ponto da pele; `lab`: 0 = pelo ângulo, 1 = lábio de cima, 2 = lábio de baixo */
  const pt3 = (s: number, a: number, lab = 0, enc = 1, sobra = 0): P3 => {
    const A = Math.abs(a), c = Math.cos(rad(a)), sn = Math.sin(rad(a)), [ht, hb, w] = prof(s); let y = (c >= 0 ? ht : hb) * c * enc, z = w * Math.sign(sn) * Math.pow(Math.abs(sn), 0.86) * enc, dx = sobra;
    if (S.boch) { const k = S.boch * ga((s - E.boch) / 66) * ga((A - 112) / 40); y *= 1 + 0.8 * k; z *= 1 + 1.45 * k; }
    if (S.barriga) { const k = S.barriga * ga((s - E.ventre) / 170) * ss((A - 50) / 60); y *= 1 + 0.72 * k; z *= 1 + 0.7 * k; }
    const jw = s <= sJ ? 1 : 1 - ss((s - sJ) / (1.3 * sJ));
    if (jw > 0 && (S.ab > 0 || S.masca)) {
      const baixo = lab ? lab === 2 : A > am(s), b = rad(baixo ? B.abre * S.ab : -B.sobe * S.ab) * jw, X = sJ - s + dx, Y = y - yc, X1 = X * Math.cos(b) + Y * Math.sin(b), Y1 = -X * Math.sin(b) + Y * Math.cos(b);
      dx += X1 - X; y = yc + Y1; if (baixo && S.masca) z += S.masca * 9 * jw;
    }
    const F = em(s); return soma3(soma3(soma3(F.c, F.f, dx), F.u, y), F.r, z);
  };
  const ct = Math.cos(rad(S.tilt)), st = Math.sin(rad(S.tilt));
  const pj = (q: P3): P2 => { const y = q[1] * ct + q[2] * st, z = -q[1] * st + q[2] * ct, k = S.persp ? 1 / Math.max(0.35, 1 - (z * S.persp) / 1000) : 1; return [q[0] * k, -y * k]; };
  const zd = (q: P3) => -q[1] * st + q[2] * ct, pt = (s: number, a: number, lab = 0) => pj(pt3(s, a, lab));
  const nor = (s: number, a: number): P3 => { const d1 = soma3(pt3(s + 5, a), pt3(Math.max(0, s - 5), a), -1), d2 = soma3(pt3(s, a + 4), pt3(s, a - 4), -1); return uni(vet(d1, d2)); };
  const vis = (s: number, a: number) => { const n = nor(s, a); return n[2] * ct - n[1] * st; };
  return { E, S, em, prof, pt3, pt, pj, zd, nor, vis, am, sJ, L };
};
type Molde = ReturnType<typeof molde>;

const corEm = (st: string[], a: number) => { const A = [0, 38, 78, 122, 165], x = Math.abs(a); if (x <= 0) return st[0]; for (let i = 0; i < 4; i++) if (x <= A[i + 1]) return mix(st[i], st[i + 1], ss((x - A[i]) / (A[i + 1] - A[i]))); return st[4]; };

/** casca (união das elipses) de um trecho do corpo, como caminho do canvas */
const casca = (g: CanvasRenderingContext2D, aneis: P2[][]) => { g.beginPath(); for (let i = 0; i + 1 < aneis.length; i++) { const h = casco([...aneis[i], ...aneis[i + 1]]); h.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); } };
const contorno = (p: Pen, aneis: P2[][], ol: number, cor: string) => { const g = p.g; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 2 * ol; casca(g, aneis); g.stroke(); g.save(); g.translate(1.5, 3.5); casca(g, aneis); g.stroke(); g.restore(); casca(g, aneis); g.fillStyle = cor; g.fill(); };

/** pinta a pele por retalhos, da costas para a barriga */
const pele = (p: Pen, M: Molde, S0: number[], op: number, st: string[], na = 60, frente = false) => {
  const g = p.g, bico: P2[][] = frente ? [[0.02, 19], [0.36, 17], [0.72, 12]].map(([e, d]) => Array.from({ length: na + 1 }, (_, j) => M.pj(M.pt3(0, -180 + (360 * j) / na, 0, e, d)))) : [], P: P2[][] = [...bico, ...S0.map((s, i) => Array.from({ length: na + 1 }, (_, j) => { const a = -180 + (360 * j) / na; return M.pt(s + (i / (S0.length - 1)) * op * Math.sin(rad(a)) ** 2, a); }))], n = P.length - 1;
  g.lineWidth = 2; g.lineJoin = "round";
  for (let i = n - 1; i >= 0; i--) for (let j = 0; j < na; j++) {
    const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1], ar = (c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0]); if (ar > 0) continue;
    const col = corEm(st, -180 + (360 * (j + 0.5)) / na); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = g.strokeStyle = col; g.fill(); g.stroke();
  }
};
/** faixa da pele entre dois ângulos do lado que aparece (sombra de baixo, brilho molhado) */
const faixa = (p: Pen, M: Molde, s0: number, s1: number, a0: (k: number) => number, a1: (k: number) => number, cor: string, lados = [1, -1]) => { for (const l of lados) { const A: P2[] = [], B: P2[] = []; let v = 0; for (let i = 0; i <= 24; i++) { const k = i / 24, s = mx(s0, s1, k); A.push(M.pt(s, l * a0(k))); B.push(M.pt(s, l * a1(k))); v += M.vis(s, l * (a0(k) + a1(k)) / 2) > 0.05 ? 1 : 0; } if (v > 12) p.poly([...A, ...B.reverse()], cor, 0); } };

const escamas = (p: Pen, M: Molde) => {
  const { E } = M, e = E.escama, g = p.g, hm = 140, cols: number[] = []; let s = E.sg + E.op * 0.3; while (s < E.L - 18) { cols.push(s); const [a, b] = M.prof(s); s += e.d * (0.5 + 0.5 * cl((a + b) / 2 / (hm * 0.86))); }
  const D = 180 / e.n; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = cols.length - 1; i >= 0; i--) for (let j = -e.n; j < e.n; j++) {
    const a = (j + (i % 2 ? 0.5 : 0) + 0.25) * D, A = Math.abs(a); if (A > 176) continue; if (M.vis(cols[i], a) < 0.03) continue;
    const d = (cols[i + 1] ?? cols[i] + e.d * 0.5) - cols[i], ed: P2[] = [];
    for (let k = 0; k <= 8; k++) { const t = -1 + k / 4; ed.push(M.pt(cols[i] + d * (0.15 + 1.08 * (1 - Math.pow(Math.abs(t), e.p))), a + t * D * 0.52)); }
    const fd = 1 - ss((A - 104) / 46), cor = corEm(E.corpo, a), al = e.alfa * (0.25 + 0.75 * fd);
    if (e.cheia) {
      const fr: P2[] = [M.pt(cols[i] - d * 0.7, a + D * 0.42), M.pt(cols[i] - d * 0.7, a - D * 0.42)], j2 = ao(i * 13 + j, 3);
      p.poly([...ed, ...fr], mix(cor, j2 > 0.5 ? "#ffffff" : INK, 0.02 + 0.07 * Math.abs(j2 - 0.5)), 0);
      // meia-lua escura junto da borda e um risco de brilho
      g.globalAlpha = 0.2 * fd + 0.04; p.stroke(ed.map(([x, y], k) => { const c = M.pt(cols[i], a); return [x + (c[0] - x) * 0.16, y + (c[1] - y) * 0.16 + (k ? 0 : 0)] as P2; }), e.lw * 1.9, e.borda);
      g.globalAlpha = 0.34 * fd; const h0 = M.pt(cols[i] + d * 0.02, a - D * 0.22), h1 = M.pt(cols[i] + d * 0.42, a - D * 0.2); p.stroke([h0, h1], e.lw * 1.1, "#fffbe0");
    }
    g.globalAlpha = al; p.stroke(ed, e.lw, e.borda); g.globalAlpha = 1;
  }
  // linha do lado do corpo
  const lin: P2[] = []; for (let k = 0; k <= 20; k++) lin.push(M.pt(mx(E.sg + 34, E.L - 10, k / 20), 84 + 10 * Math.sin((k / 20) * Math.PI)));
  if (M.vis(E.L * 0.5, 88) > 0.2) { g.globalAlpha = 0.5; g.setLineDash([15, 13]); p.stroke(lin, 4.5, mix(e.borda, INK, 0.3)); g.setLineDash([]); g.globalAlpha = 1; }
};

/** nadadeira: raiz e pontas; borda recortada nos raios, membrana mais clara na ponta */
const nadadeira = (p: Pen, raiz: P2[], ponta: P2[], cor: string, ol = 9, recorte = 0.035, base?: string) => {
  const n = ponta.length, borda: P2[] = []; for (let i = 0; i < n - 1; i++) { const a = ponta[i], b = ponta[i + 1], r = raiz[Math.min(raiz.length - 1, Math.round((i / (n - 1)) * (raiz.length - 1)))]; borda.push(a, [(a[0] + b[0]) / 2 + (r[0] - (a[0] + b[0]) / 2) * recorte, (a[1] + b[1]) / 2 + (r[1] - (a[1] + b[1]) / 2) * recorte]); } borda.push(ponta[n - 1]);
  const F = [...raiz, ...suave(borda, false, 4).reverse()], g = p.g; let cx = 0, cy = 0, ex = 0, ey = 0; for (const [x, y] of raiz) { cx += x / raiz.length; cy += y / raiz.length; } for (const [x, y] of ponta) { ex += x / n; ey += y / n; }
  const gr = g.createLinearGradient(cx, cy, ex, ey); gr.addColorStop(0, base ?? shade(cor, 0.78)); gr.addColorStop(0.55, cor); gr.addColorStop(1, mix(cor, "#ffffff", 0.24)); const aberta: P2[] = [raiz[0], ...suave(borda, false, 4), raiz[raiz.length - 1]]; p.stroke(aberta, ol * 1.55); p.path(F, true); g.fillStyle = gr; g.fill();
  p.clip(F, () => { for (let i = 0; i < n; i++) { const r = raiz[Math.min(raiz.length - 1, Math.round((i / (n - 1)) * (raiz.length - 1)))], q = ponta[i]; p.stroke([[r[0], r[1]], [r[0] + (q[0] - r[0]) * 0.9, r[1] + (q[1] - r[1]) * 0.9]], 4, shade(cor, 0.62)); } });
  p.stroke(aberta, ol * 0.6);
};
const cauda = (p: Pen, M: Molde) => {
  const { E, S, L } = M, [c, h, v] = E.cauda, F = M.em(L), w = Math.sin(T2 * (S.fase - 1.1)) * S.amp, ps = rad(16 * w), th = rad(17 * w), cp = Math.cos(ps), sp = Math.sin(ps);
  const b0: P3 = [0, 0, 0], tr = (q: number, y: number): P2 => { const back = q * Math.cos(th) + y * Math.sin(th), up = y * Math.cos(th) - q * Math.sin(th); let P = soma3(F.c, F.f, -back * cp); P = soma3(P, F.r, -back * sp); return M.pj(soma3(P, F.u, up)); }; void b0;
  const [t, b] = M.prof(L), raiz = [tr(-34, t * 0.95), tr(-34, 0), tr(-34, -b * 0.95)];
  const pts: [number, number][] = [[c * 0.42, h * 0.78], [c * 0.86, h * 1.04], [c * 1.12, h * 1.08], [c * 0.94, h * 0.72], [c * 0.72, h * 0.4], [v, 0], [c * 0.7, -h * 0.4], [c * 0.92, -h * 0.72], [c * 1.08, -h * 1.06], [c * 0.82, -h * 1.0], [c * 0.4, -h * 0.76]];
  const ponta = pts.map(([q, y]) => tr(q, y));
  const cor = E.nome === "comum" ? mix(E.nad, E.nadBaixo, 0.55) : E.nad; nadadeira(p, raiz, ponta, cor, 10, 0.012, mix(E.corpo[1], cor, 0.4));
};
const dorsal = (p: Pen, M: Molde, baixo: boolean) => {
  const { E, S } = M, [a, b, H] = baixo ? E.anal : E.dorsal, comp = !baixo && E.dorsal[3] === "comprida", n = comp ? 14 : 8, raiz: P2[] = [], ponta: P2[] = [], an = baixo ? 180 : 0;
  for (let i = 0; i <= n; i++) {
    const k = i / n, s = mx(a, b, k), F = M.em(s), q = M.pt3(s, an, 0, 0.86), sg = baixo ? -1 : 1, h = comp ? H * (k < 0.08 ? 0.7 + k * 3.8 : 0.52 + 0.48 * Math.pow(1 - k, 2.2) + 0.1 * Math.sin(k * 3)) * (k > 0.94 ? 0.86 : 1) : H * (k < 0.14 ? 0.86 + k : 1 - 0.62 * Math.pow((k - 0.14) / 0.86, 0.8)), bal = 9 * Math.sin(T2 * (S.fase - k * 0.4)) * S.amp;
    raiz.push(M.pj(q)); ponta.push(M.pj(soma3(soma3(soma3(q, F.u, sg * h), F.f, -(comp ? 46 : 54) * (1 - 0.3 * k)), F.r, bal)));
  }
  nadadeira(p, raiz, ponta, baixo ? E.nadBaixo : E.nad, 9);
};
/** peito (tipo 0) e barriga (tipo 1); lado 1 = o de cá */
const remo = (p: Pen, M: Molde, tipo: 0 | 1, lado: 1 | -1) => {
  const { E, S } = M, s = tipo ? E.ventral[0] : E.peito[0], an = tipo ? 158 : E.peito[1], Lr = tipo ? E.ventral[1] : E.peito[2], q = M.pt3(s, lado * an, 0, 0.94), F = M.em(s), raiz: P2[] = [], ponta: P2[] = [], fl = S.peito * (tipo ? 0.4 : 1) * (lado > 0 ? 1 : 0.8), n = 7;
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = rad((tipo ? 28 : 14) + 54 * k + 24 * fl), out = (tipo ? 0.22 : 0.4) + 0.3 * -fl, l = Lr * [1.1, 1.26, 1.24, 1.12, 0.96, 0.8, 0.64, 0.5][i], d: P3 = soma3(soma3([0, 0, 0], F.f, -Math.cos(a)), F.u, -Math.sin(a)), D = uni(soma3(d, F.r, lado * out));
    raiz.push(M.pj(soma3(soma3(q, F.f, 15 - 22 * k), F.u, 9 - 20 * k))); ponta.push(M.pj(soma3(q, D, l)));
  }
  nadadeira(p, raiz, ponta, lado > 0 ? E.nadBaixo : shade(E.nadBaixo, 0.72), 9);
};

const olho = (p: Pen, M: Molde, lado: 1 | -1) => {
  const { E, S } = M, baixo = E.olho.a > 90, fr = baixo ? cl((S.yaw + S.cy - 45) / 35) : 0, o = { ...E.olho, R: E.olho.R * (1 + 0.16 * fr), s: E.olho.s * (1 - (E.boca.larga > 0.4 ? 0 : 0.34) * fr), a: E.olho.a - (E.boca.larga > 0.4 ? 4 : 15) * fr, fora: E.olho.fora + (E.boca.larga > 0.4 ? 30 : 8) * fr * S.ab }, g = p.g; if (baixo && lado < 0 && S.yaw + S.cy < 45) return; // olho baixo: de lado, o do outro lado não aparece
  const n0 = M.nor(o.s, lado * o.a), n = uni([n0[0] * 0.62, n0[1] * 0.4, n0[2] * 0.62 + 0.42]); if (n0[2] * 0.8 + n[2] * 0.2 < 0.06) return;
  const F = M.em(o.s), up = uni(soma3(F.u, n, -(F.u[0] * n[0] + F.u[1] * n[1] + F.u[2] * n[2]))), fw0 = vet(up, n), fw: P3 = [fw0[0] * lado, fw0[1] * lado, fw0[2] * lado], c = M.pj(soma3(M.pt3(o.s, lado * o.a), n0, o.fora)), R = o.R * (1 + 0.26 * S.esb);
  const m = [fw[0], -fw[1], -up[0], up[1]], det = m[0] * m[3] - m[1] * m[2]; // colunas: frente, baixo
  g.save(); g.transform(m[0], m[1], m[2], m[3], c[0], c[1]);
  const lx = (S.olhar[0] * m[3] - S.olhar[1] * m[2]) / det, ly = (-S.olhar[0] * m[1] + S.olhar[1] * m[0]) / det, ll = Math.max(1, Math.hypot(lx, ly)), ox = (lx / ll) * R * 0.36, oy = (ly / ll) * R * 0.36, cor = corEm(E.cabeca, o.a), palp = mix(cor, INK, 0.16);
  const pis = S.pisco && S.pisco === lado, lid = pis ? 1 : S.lid, fel = pis ? 0 : S.feliz;
  if (fel > 0.85 || pis) { p.arc(0, R * 0.42, R * 0.98, R * 0.92, 202, 338, 11); for (const k of [-1, 1]) p.stroke([[k * R * 1.02, R * 0.12], [k * R * 1.2, R * 0.3]], 6); }
  else if (lid > 0.93) { p.dot(0, 0, R * 0.98, palp); p.arc(0, -R * 0.24, R * 0.98, R * 0.62, 14, 166, 10); }
  else {
    p.dot(0, 0, R + 9); p.dot(0, 0, R, "#ffffff"); const C = elipse(0, 0, R, R), ip = R * 0.72 * (1 - 0.24 * S.esb), pr = R * 0.5 * S.pup * (1 - 0.3 * S.esb);
    p.clip(C, () => {
      p.dot(ox, oy, ip + 3, mix(o.iris, INK, 0.55)); p.dot(ox, oy, ip, o.iris); p.dot(ox, oy, pr, INK); const b = R * 0.2; p.dot(ox - R * 0.2, oy - R * 0.26, b, "#ffffff"); p.dot(ox + R * 0.22, oy + R * 0.24, b * 0.5, "rgba(255,255,255,0.85)");
      g.globalAlpha = 0.18; p.poly(elipse(0, -R * 0.95, R * 1.2, R * 0.62), "#3a2350", 0); g.globalAlpha = 1;
      if (fel > 0.05) { const y = R * (1 - 0.95 * fel); p.poly([[-R * 1.2, R * 1.3], [-R * 1.2, y + R * 0.3], ...curva([-R * 1.1, y + R * 0.34], [0, y - R * 0.16], [R * 1.1, y + R * 0.34]), [R * 1.2, R * 1.3]], palp, 0); p.stroke(curva([-R * 1.1, y + R * 0.34], [0, y - R * 0.16], [R * 1.1, y + R * 0.34]), 7); }
      if (lid > 0.02) { const y = -R + 2 * R * lid, q = curva([-R * 1.1, y + R * 0.1 - S.sob[1] * 0.3], [0, y - R * 0.12 + R * 0.12 * lid], [R * 1.1, y + R * 0.1 + S.sob[0] * 0.3]); p.poly([[-R * 1.3, -R * 1.4], ...q, [R * 1.3, -R * 1.4]], palp, 0); p.stroke(q, 8); }
    });
    p.stroke(elipse(0, 0, R + 4, R + 4), 8);
  }
  // sobrancelha: dentro = lado da boca
  if (S.arco > 0.05) { const y = -R * 1.1 - 13 * S.arco, q = curva([-R * 0.92, y + 15], [R * 0.02, y - 19], [R * 0.96, y + 7], 12); p.stroke(q, 22); p.stroke(q, 11, mix(E.cabeca[0], INK, 0.45)); }
  const k = E.sobr, by = -R * ((k > 1.2 ? 1.42 : 1.2) + 0.12 * S.esb); if (S.sob[0] || S.sob[1] || k > 1.2) afina(p, [R * 0.92, by + S.sob[0]], [-R * 1.02, by + S.sob[1] + 4], 12 * k, 6 * k, mix(E.cabeca[0], INK, 0.72));
  g.restore();
};

const bocaP = (p: Pen, M: Molde, ex: ExtraP): Focinho => {
  const { E, S, sJ } = M, B = E.boca, g = p.g, ab = S.ab, F0 = M.em(0), cap = 16;
  const linha = (lab: 1 | 2, bico: number): P2[] => {
    const o: P2[] = [], pos = (s: number, a: number, zk: number, front: number) => {
      let q = M.pt3(s, a, lab); if (front) { const e = M.pt3(0, Math.abs(a), lab), d = M.pt3(0, -Math.abs(a), lab); q = [mx(e[0], d[0], zk), mx(e[1], d[1], zk), mx(e[2], d[2], zk)]; q = soma3(q, F0.f, cap * Math.sin(Math.PI * zk)); q = soma3(q, F0.u, (lab === 1 ? 1 : -1) * (5 + 26 * ab) * Math.sin(Math.PI * zk) * (B.at < 80 && lab === 1 ? 0.5 : 0.7)); }
      const w = front ? 1 : 0.35 + 0.65 * (1 - s / sJ); q = soma3(soma3(q, F0.f, bico * 46 * B.bico[0] * w), F0.u, bico * 46 * B.bico[1] * w); if (bico) { const c = soma3(soma3(M.pt3(0, B.at, 1), M.pt3(0, -B.at, 2)), [0, 0, 0], 0); const cc: P3 = [c[0] / 2 + (F0.f[0] * B.bico[0] + F0.u[0] * B.bico[1]) * bico * 46, c[1] / 2 + (F0.f[1] * B.bico[0] + F0.u[1] * B.bico[1]) * bico * 46, c[2] / 2 + (F0.f[2] * B.bico[0] + F0.u[2] * B.bico[1]) * bico * 46]; q = [mx(q[0], cc[0], bico * 0.42 * w), mx(q[1], cc[1], bico * 0.2 * w), mx(q[2], cc[2], bico * 0.42 * w)]; }
      return M.pj(q);
    };
    for (let i = 0; i <= 8; i++) { const s = sJ * (1 - i / 8); o.push(pos(s, M.am(s), 0, 0)); }
    for (let i = 1; i < 8; i++) o.push(pos(0, B.at, i / 8, 1));
    for (let i = 0; i <= 8; i++) { const s = (sJ * i) / 8; o.push(pos(s, -M.am(s), 0, 0)); }
    if (ab > 0.05 && B.larga) { const k = 1 + B.larga * ab, a = o[8], b = o[16], c: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (lab === 1 ? 1 : -1) * 22 * ab]; return o.map((q, i) => { const w = i < 8 ? i / 8 : i > 16 ? (24 - i) / 8 : 1, e = 1 + (k - 1) * (0.35 + 0.65 * w); return [c[0] + (q[0] - c[0]) * e, c[1] + (q[1] - c[1]) * e] as P2; }); }
    return o;
  };
  const vN = M.vis(sJ * 0.6, M.am(sJ * 0.6)) > -0.1, vF = M.vis(sJ * 0.5, -M.am(sJ * 0.5)) > -0.05, frente = F0.f[2] > -0.15, corta = (q: P2[]) => { const i0 = vN ? 0 : 9, i1 = vF ? (E.olho.a > 90 ? 18 + Math.round(7 * ss((Math.abs(S.yaw + S.cy) - 64) / 14)) : q.length) : frente ? 16 : 9; return q.slice(i0, i1); };
  const U = linha(1, S.bico), D = linha(2, S.bico), lab = B.labio, tinta = Math.max(6, B.lw * 0.5);
  if (S.bico > 0.05) { const t = casco([...linha(1, 0), ...linha(2, 0), ...U, ...D]); const c = corEm(E.cabeca, B.at + 12); p.poly(t, c, 10); for (const k of [0.3, 0.62]) { const q = casco([...linha(1, S.bico * k), ...linha(2, S.bico * k)]); p.poly(q, null, 3.5); } p.poly(t, null, 9); }
  const mU = U[12], mD = D[12], c: P2 = [(mU[0] + mD[0]) / 2, (mU[1] + mD[1]) / 2], ff = M.pj(F0.f), fu = M.pj(F0.u), foc: Focinho = { c, f: ff, cima: fu, meia: Math.hypot(mU[0] - mD[0], mU[1] - mD[1]) / 2, larg: Math.hypot(U[4][0] - U[20][0], U[4][1] - U[20][1]) };
  if (ab > 0.05) {
    const u = corta(U), d = corta(D), R0 = [...u, ...[...d].reverse()]; p.poly(R0, BOCA, 0);
    p.clip(R0, () => { const gr = g.createRadialGradient(c[0] - ff[0] * 60, c[1] - ff[1] * 60, 6, c[0] - ff[0] * 60, c[1] - ff[1] * 60, 40 + 120 * ab); gr.addColorStop(0, "rgba(30,4,20,0.85)"); gr.addColorStop(1, "rgba(30,4,20,0)"); g.fillStyle = gr; g.fillRect(-600, -500, 1000, 1000); if (ab > 0.25) { const t: P2 = [mD[0] - ff[0] * 34 + fu[0] * 4, mD[1] - ff[1] * 34 + fu[1] * 4]; p.poly(elipse(t[0], t[1], 34 + foc.larg * 0.22, 14 + 20 * ab, 0, 360, (Math.atan2(ff[1], ff[0]) * 180) / Math.PI), LINGUA, 0); } });
    ex.naBoca?.(p, foc);
    for (const q of [u, d]) { p.stroke(q, B.lw + 2 * tinta); p.stroke(q, B.lw, lab); p.stroke(q.map(([x, y]) => [x + fu[0] * 3, y + fu[1] * 3] as P2), B.lw * 0.3, mix(lab, "#ffffff", 0.45)); }
  } else {
    const u = corta(U), d = corta(D); ex.naBoca?.(p, foc);
    // boca fechada: beiço claro por baixo, risco de tinta por cima
    p.stroke(d.map(([x, y]) => [x - fu[0] * B.lw * 0.5, y - fu[1] * B.lw * 0.5] as P2), B.lw * 1.1, mix(lab, "#ffffff", 0.12)); p.stroke(u, 9.5); const k = vN ? u[0] : null; if (k) { const f: P2 = [ff[0], ff[1]], s = S.sorri >= 0 ? 1 : -1; p.stroke(curva([k[0] - f[0] * 2 + fu[0] * 13 * s, k[1] - f[1] * 2 + fu[1] * 13 * s], [k[0] - f[0] * 11, k[1] - f[1] * 11], [k[0] - f[0] * 3 - fu[0] * 9 * s, k[1] - f[1] * 3 - fu[1] * 9 * s]), 6.5); }
  }
  return foc;
};

/** dois bigodinhos finos (os do lado de lá só aparecem de frente): o comprido nasce no canto da boca e cai para baixo e para fora; o curto, logo acima, só aponta */
const bigodes = (p: Pen, M: Molde) => {
  const { E, S, sJ } = M, F = M.em(0), w = Math.sin(T2 * S.fase), cor = mix(E.cabeca[2], "#ffffff", 0.18);
  for (const [s, a, L, k] of [[sJ * 1.02, 124, 88, 1], [sJ * 0.86, 104, 40, 0.6]] as const) for (const l of [-1, 1] as const) {
    if (l < 0 && S.yaw + S.cy < 60) continue; const at = k === 1 ? -44 : -34, q = M.pt3(s, l * a), d = soma3(soma3(soma3(q, F.u, -L), F.f, at + 10 * w), F.r, l * 34 * k), m = soma3(soma3(soma3(q, F.u, -L * 0.42), F.f, at * 0.1 - 5 * w), F.r, l * 26 * k), t = tubo(curva(M.pj(q), M.pj(m), M.pj(d), 12), (z) => (k === 1 ? 11 : 9) - 6.5 * z); p.poly(t, l > 0 ? cor : shade(cor, 0.8), 4.5);
  }
};
/** tampa da guelra aberta: por dentro, o pente fino cheio de bolinha verde */
const guelraAberta = (p: Pen, M: Molde) => {
  const { E, S } = M, k = S.guelra, sg = E.sg, g = p.g, a0 = 46, a1 = 146, borda: P2[] = [], dobra: P2[] = [], aba: P2[] = [];
  for (let i = 0; i <= 14; i++) { const a = mx(a0, a1, i / 14), sn = Math.sin(((i / 14)) * Math.PI); borda.push(M.pt(sg + E.op * Math.sin(rad(a)) ** 2 + 4, a)); dobra.push(M.pt(sg - 104 * Math.pow(sn, 0.6), a)); const q = M.pt3(sg + (E.op * Math.sin(rad(a)) ** 2 - 140 * k * Math.pow(sn, 0.7)) , a), n = M.nor(sg - 40, a); aba.push(M.pj(soma3(q, n, 74 * k * sn))); }
  const vao = [...borda, ...[...dobra].reverse()]; p.poly(vao, "#7a1f33", 8);
  p.clip(vao, () => {
    const c = M.pt(sg - 40, 92); const gr = g.createRadialGradient(c[0], c[1], 10, c[0], c[1], 130); gr.addColorStop(0, "#d4475a"); gr.addColorStop(1, "#8e2440"); g.fillStyle = gr; g.fillRect(-900, -600, 1400, 1200);
    // três arcos e os dentes do pente, bem juntos
    for (let r = 0; r < 3; r++) { const arco: P2[] = [], fim: P2[] = []; for (let i = 0; i <= 26; i++) { const a = mx(a0 + 2, a1 - 2, i / 26), sn = Math.sin((i / 26) * Math.PI); arco.push(M.pt(sg - 78 * sn + r * 38 + 4, a)); fim.push(M.pt(sg - 78 * sn + r * 38 + 36, a + 3)); } for (let i = 0; i <= 26; i++) p.stroke([arco[i], fim[i]], 5, "#fff3e4"); p.stroke(arco, 17, "#5e1428"); p.stroke(arco, 9, "#ffd9c8"); }
    for (let i = 0; i < 30; i++) { const a = mx(a0 + 6, a1 - 6, ao(i, 1)), s = sg - 72 * Math.sin(((a - a0) / (a1 - a0)) * Math.PI) + 104 * ao(i, 2), q = M.pt(s, a), r = 7 + 7 * ao(i, 3), some = ao(i, 4) > S.guelra * 1.15; if (some) continue; p.dot(q[0], q[1], r + 3, "#2c5a16"); p.dot(q[0], q[1], r, ao(i, 5) > 0.5 ? "#8fdc3a" : "#5fbf34"); p.dot(q[0] - r * 0.3, q[1] - r * 0.35, r * 0.32, "#f2ffd0"); }
  });
  p.poly(vao, null, 8);
  const tampa = [...aba, ...[...dobra].reverse()]; p.poly(tampa, corEm(E.cabeca, 86), 10); p.clip(tampa, () => { p.stroke(aba.map(([x, y]) => [x + 9, y] as P2), 16, mix(corEm(E.cabeca, 60), INK, 0.12)); }); p.poly(tampa, null, 9);
};
/** barriga transparente: o capim inteiro rodando lá dentro */
const raioX = (p: Pen, M: Molde) => {
  const { E, S } = M, g = p.g, J: P2[] = []; for (let i = 0; i < 48; i++) { const t = (i / 48) * T2, s = E.ventre + 168 * Math.cos(t), a = 112 + 48 * Math.sin(t); J.push(M.pt(s, a)); }
  const c = M.pt(E.ventre, 112), d = M.pt(E.ventre - 60, 112), q = Math.atan2(d[1] - c[1], d[0] - c[0]); g.globalAlpha = 1; p.poly(J, "#e8f3b4", 0);
  p.clip(J, () => {
    const gr = g.createRadialGradient(c[0] - 20, c[1] - 40, 10, c[0], c[1], 210); gr.addColorStop(0, "#fbffe0"); gr.addColorStop(0.6, "#dcec9e"); gr.addColorStop(1, "#a9bf5a"); g.fillStyle = gr; g.fillRect(c[0] - 400, c[1] - 400, 800, 800);
    p.stroke(suave([[c[0] - 150, c[1] + 10], [c[0] - 90, c[1] - 46], [c[0] - 40, c[1] + 30], [c[0] + 20, c[1] - 40], [c[0] + 70, c[1] + 30], [c[0] + 140, c[1] - 20]], false), 44, "rgba(236,140,140,0.35)");
    g.save(); g.translate(c[0], c[1]); g.rotate(q); const V = ["#3f7d22", "#5fa52e", "#7cc23c", "#4c8f28"];
    for (let i = 29; i >= 0; i--) { const t = S.giro * T2 + i * 2.39996, r = 12 + 122 * Math.sqrt((i + 0.5) / 30), x = Math.cos(t) * r * 1.2, y = Math.sin(t) * r * 0.72, an = t + 1.35 + 0.5 * ao(i, 2), l = (34 + 34 * ao(i, 1)) * (0.6 + 0.5 * r / 130), dx = Math.cos(an) * l, dy = Math.sin(an) * l * 0.8, f = tubo(curva([x - dx, y - dy], [x + dy * 0.22, y - dx * 0.22], [x + dx, y + dy], 8), (z) => 15 * Math.sin(Math.PI * (0.12 + 0.84 * z)) + 2, false); p.poly(f, V[i % 4], 3.4); p.stroke([[x - dx * 0.6, y - dy * 0.6], [x + dx * 0.6, y + dy * 0.6]], 2.5, "#c4e87a"); }
    g.restore(); p.stroke(J.slice(26, 42).map(([x, y]) => [x + 6, y + 16] as P2), 13, "rgba(255,255,255,0.75)");
  });
  p.poly(J, null, 13); p.poly(J.map(([x, y]) => [c[0] + (x - c[0]) * 0.965, c[1] + (y - c[1]) * 0.965] as P2), null, 0); const g2 = p.g; g2.lineWidth = 4; g2.strokeStyle = "rgba(255,255,255,0.65)"; p.path(J.map(([x, y]) => [c[0] + (x - c[0]) * 0.945, c[1] + (y - c[1]) * 0.94] as P2), true); g2.stroke();
};

/** desenha o peixe com a boca em (0, 0) */
export const peixe = (p: Pen, E: Especie, S: Peixe, ex: ExtraP = {}) => {
  const M = molde(E, S), g = p.g, perto = M.em(0).f[2], n = 26; p.rot = null; p.ol = 10;
  const anel = (s: number, op = 0, enc = 1, dx = 0): P2[] => Array.from({ length: 30 }, (_, j) => { const a = -180 + 12 * j; return M.pj(M.pt3(s + op * Math.sin(rad(a)) ** 2, a, 0, enc, dx)); });
  const Sb = Array.from({ length: n + 1 }, (_, i) => mx(E.sg - 26, E.L, i / n)), Sh = Array.from({ length: 15 }, (_, i) => E.sg * Math.pow(i / 14, 1.25));
  const foc0: Focinho = { c: [0, 0], f: M.pj(M.em(0).f), cima: M.pj(M.em(0).u), meia: 0, larg: 0 }; ex.atras?.(p, foc0);
  const lados = [1, -1] as const, dePerto = (s: number, l: 1 | -1) => l * M.em(s).r[2] > 0.3;
  const corpo = () => {
    dorsal(p, M, true); dorsal(p, M, false);
    for (const l of lados) for (const t of [1, 0] as const) if (!dePerto(t ? E.ventral[0] : E.peito[0], l) && !(l < 0 && !t && S.cy > 30)) remo(p, M, t, l); // cabeça virada para trás: a do lado de lá vira um risco preto pendurado, sai
    const A = Sb.map((s) => anel(s)); contorno(p, A, 10, E.corpo[2]);
    g.save(); casca(g, A); g.clip(); pele(p, M, Sb, 0, E.corpo); escamas(p, M);
    faixa(p, M, E.sg - 20, E.L, (k) => 172 - 48 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + k)), 0.6), () => 184, "rgba(92,48,96,0.17)"); faixa(p, M, E.sg + 30, E.L - 70, (k) => 21 + 5 * Math.sin(k * 7), (k) => 21 + 13 * Math.sin(Math.PI * Math.pow(k, 0.7)), "rgba(255,255,240,0.42)");
    for (const z of [10, 22, 34, 46, 58, 70]) faixa(p, M, E.sg - 20, E.sg + z, () => 20, () => 160, "rgba(60,26,60,0.032)");
    g.restore(); cauda(p, M); if (S.raiox) raioX(p, M);
    for (const l of lados) if (dePerto(E.ventral[0], l)) remo(p, M, 1, l);
  };
  const cabeca = () => {
    const A = [anel(0, 0, 0.36, 17), anel(0, 0, 0.72, 12), ...Sh.map((s, i) => anel(s, (i / 14) * E.op))]; contorno(p, A, 10.5, E.cabeca[2]);
    g.save(); casca(g, A); g.clip(); pele(p, M, Sh, E.op, E.cabeca, 60, true);
    if (E.mancha) for (let i = 0; i < 34; i++) { const s = 30 + 280 * ao(i, 1), a = -150 + 300 * ao(i, 2), r = 9 + 20 * ao(i, 3) ** 2; if (M.vis(s, a) < 0.15 || Math.abs(Math.abs(a) - E.olho.a) + Math.abs(s - E.olho.s) * 0.5 < 34) continue; g.globalAlpha = 0.34; p.poly(suave(Array.from({ length: 7 }, (_, k) => M.pt(s + r * (0.8 + 0.5 * ao(i, k + 4)) * Math.cos((k / 7) * T2), a + (r * 0.5 * (0.8 + 0.5 * ao(i, k + 14))) * Math.sin((k / 7) * T2)))), E.mancha, 0); g.globalAlpha = 1; }
    { const al = 0.15 * (1 - ss((S.yaw + S.cy - 30) / 24)); if (al > 0.01) faixa(p, M, 4, E.sg + 30, (k) => 176 - 46 * Math.sin(Math.PI * 0.62 * k), () => 184, `rgba(92,48,96,${al})`); } faixa(p, M, 40, E.sg - 34, () => 20, (k) => 20 + 14 * Math.sin(Math.PI * k), "rgba(255,255,240,0.45)");
    if (S.boch > 0.05) for (const l of lados) if (M.vis(E.boch, l * 108) > 0.2) { const c = M.pt(E.boch - 6, l * 104), r = 52 + 30 * S.boch, gr = g.createRadialGradient(c[0] - 12, c[1] - 16, 4, c[0], c[1], r); gr.addColorStop(0, `rgba(255,255,236,${0.6 * S.boch})`); gr.addColorStop(1, "rgba(255,255,236,0)"); g.fillStyle = gr; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); }
    if (S.boch > 0.3) for (const l of lados) if (M.vis(E.boch, l * 108) > 0.15) { g.globalAlpha = cl((S.boch - 0.3) * 2) * 0.55; p.stroke(Array.from({ length: 13 }, (_, i) => { const t = mx(-0.9, 1.5, i / 12); return M.pt(E.boch + 74 * Math.cos(t), l * (112 + 34 * Math.sin(t))); }), 6.5, mix(E.cabeca[1], INK, 0.6)); g.globalAlpha = 1; }
    if (S.cora > 0.02) for (const l of lados) if (M.vis(E.olho.s + 10, l * 100) > 0.15) { const c = M.pt(E.olho.s + 6, l * (E.olho.a + 42)), r = 44, gr = g.createRadialGradient(c[0], c[1], 4, c[0], c[1], r); gr.addColorStop(0, `rgba(236,88,84,${0.62 * S.cora})`); gr.addColorStop(1, "rgba(236,88,84,0)"); g.fillStyle = gr; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); }
    if (S.lama) for (let i = 0; i < 26; i++) { const s = 4 + 74 * ao(i, 7), a = (i % 2 ? 1 : -1) * (70 + 90 * ao(i, 8)), q = M.pt(s, a), r = (6 + 15 * ao(i, 9)) * S.lama; if (M.vis(s, a) > 0) p.poly(suave(Array.from({ length: 6 }, (_, k) => [q[0] + r * (0.8 + 0.4 * ao(i, k)) * Math.cos((k / 6) * T2), q[1] + r * 0.8 * (0.8 + 0.4 * ao(i, k + 9)) * Math.sin((k / 6) * T2)] as P2)), i % 3 ? "#7a5636" : "#5e4028", 0); }
    // dobra da bochecha: risco curvo atrás da boca
    if (S.boch < 0.3) for (const l of lados) if (M.vis(E.sg * 0.62, l * 100) > 0.25) { g.globalAlpha = 0.5; p.stroke(Array.from({ length: 11 }, (_, i) => { const a = mx(76, 138, i / 10); return M.pt(E.sg * 0.62 + 24 * Math.sin((i / 10) * Math.PI), l * a); }), 5, mix(E.cabeca[1], INK, 0.45)); g.globalAlpha = 1; }
    g.restore();
    for (const l of lados) for (const d of [0, 1]) if (M.vis(44, l * 40) > 0.12) { const q = M.pt(E.olho.s * 0.42 + d * 13, l * (E.olho.a < 90 ? E.olho.a * 0.8 : 46) + d * 2); p.dot(q[0], q[1], 4.6); }
  };
  const resto = () => { olho(p, M, -1); olho(p, M, 1); const f = bocaP(p, M, ex); if (E.bigode) bigodes(p, M); ex.frente?.(p, f); return f; };
  if (perto > -0.45) { corpo(); cabeca(); if (S.guelra > 0.02) guelraAberta(p, M); if (perto < 0.94) { for (const l of lados) if (dePerto(E.peito[0], l)) remo(p, M, 0, l); } resto(); }
  else { cabeca(); resto(); corpo(); for (const l of lados) if (dePerto(E.peito[0], l)) remo(p, M, 0, l); }
};
