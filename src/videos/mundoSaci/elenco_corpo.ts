// Corpo dos bonecos do piloto "NESSE MUNDO": mesmo traço de pisa/toon.ts (contorno ameixa, cabeça grande, braço de um risco só com
// mão em bolinha, olho de tampa), mas com esqueleto livre: quadril, tronco, cabeça, pés e mãos vão para onde a ação pede.
// toon.ts não é editado (está em uso por outros vídeos); as partes privadas dele que fazem falta foram copiadas para cá.
import { Blob, INK, Outfit, Pen, blobPts, headBlob, mix, mul, shade, thickAngle } from "../pisa/toon";
import { Sprite, V3, GENTE, cl, ss } from "./contrato";

export type P2 = [number, number];
const WHITE = "#ffffff", BOCA = "#5a1e28", LINGUA = "#e86e78";
const SH_SKIN: [number, number, number] = [0.96, 0.86, 0.84], SH_CLOTH: [number, number, number] = [0.64, 0.66, 0.74], SH_FELT: [number, number, number] = [0.62, 0.62, 0.7];
export const LUZ = (-120 * Math.PI) / 180;
export const rad = (d: number) => (d * Math.PI) / 180;
export const gira = (q: P2, a: number, c: P2): P2 => [c[0] + (q[0] - c[0]) * Math.cos(a) - (q[1] - c[1]) * Math.sin(a), c[1] + (q[0] - c[0]) * Math.sin(a) + (q[1] - c[1]) * Math.cos(a)];
/** curva que passa em k */
export const curva = (a: P2, k: P2, b: P2, n = 14): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return out;
};
export const elipse = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a); pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); }
  return pts;
};
export const afina = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2], [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2], [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2], [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- roupas
export const ZE: Outfit = { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" };
export const ZE_CAMA: Outfit = { jacket: "#e8e0cc", pants: "#8a94b0", boots: INK, hat: "hair", hair: "#4a3424", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#c0392b" };
export const TONHO_R: Outfit = { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", hair: "#2a1a10", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" };
const SEED: Record<string, number> = { ze: 3, tonho: 7 };

// ---------------- rosto
export type Olho = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
export type Boca = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "riso" | "queixo" | "torta" | "ronco" | "lingua" | "aperta";
/** o = olhos [esq, dir da tela]; sob = sobrancelhas [dentro, fora] da esquerda e da direita (+ = desce); b = boca; bk = largura; ba = abertura 0..1; olhar = [x, y] -1..1; ro = tamanho do olho arregalado; desce = boca e bigode mais para baixo (para o olho grande não encostar) */
export type Rosto = { o: [Olho, Olho]; sob: [number, number, number, number]; b: Boca; bk?: number; ba?: number; olhar?: P2; ro?: number; desce?: number };
const R = (o: Olho | [Olho, Olho], sob: number[], b: Boca, x: Partial<Rosto> = {}): Rosto => ({ o: Array.isArray(o) ? o : [o, o], sob: (sob.length === 2 ? [sob[0], sob[1], sob[0], sob[1]] : sob) as Rosto["sob"], b, bk: 1, ba: 1, olhar: [0, 0], ro: 1, ...x });
export const CARA = {
  neutro: R("lid", [0, -1], "dash"), serio: R("lid", [3, -2], "frown"), desconfiado: R(["slit", "lid"], [5, -1, -6, -5], "dash"), sobrancelha: R("lid", [4, 0, -12, -9], "dash"),
  medo: R("small", [-5, 3], "wave"), susto: R("shock", [-7, -6], "O"), pavor: R("shock", [-9, -5], "wave", { ro: 1.2 }), esbugalhado: R("shock", [-10, -7], "teeth", { ro: 1.3 }),
  gargalha: R("squeeze", [-5, -4], "riso"), riso: R("happy", [-4, -4], "grin"), sabido: R(["happy", "lid"], [-3, -4, -6, -4], "smirk"), sabidoFala: R(["happy", "lid"], [-3, -4, -6, -4], "grin"),
  torta: R("dot", [-2, 1], "torta"), forca: R("squeeze", [6, -4], "teeth"), forcaB: R(["squeeze", "slit"], [6, -4], "teeth"), ue: R("small", [-7, -6], "o"), procura: R("dot", [-2, -1], "dash"),
  mira: R(["dot", "dash"], [2, -2, 6, 1], "lingua"), alivio: R("happy", [-3, 1], "smileWide"), orgulho: R("happy", [-3, -4], "smile"), curioso: R("dot", [-6, -4], "o"), queixo: R("shock", [-10, -8], "queixo", { ro: 1.15 }),
  dorme: R("happy", [0, 1], "dash"), calmo: R("lid", [0, -1], "smirk"), espia: R("shock", [-6, -4], "aperta", { ro: 0.85 }), corre: R("shock", [-6, 2], "O", { ro: 0.95 }),
};
const olhoCom = (k: Olho, lid: number): Olho => (lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k) : k);
const olho = (p: Pen, kind: Olho, x: number, ey: number, u: number, side: number, look: P2, skin: string, ro: number) => {
  const lx = x + look[0] * 3 * u, ly = ey + look[1] * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ly, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ly, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    default: {
      const r = 11 * u * ro;
      p.ell(x, ey, r, r, WHITE, 2.6 * u); p.dot(x + look[0] * 6 * u * ro - (look[0] ? 0 : side * 1.5 * u), ey + look[1] * 5.5 * u * ro + (look[1] ? 0 : 1.2 * u), 3.1 * u);
      if (kind === "shockHalf") { p.ell(x, ey, r, r, skin, 0, 180, 360); p.stroke([[x - r, ey], [x + r, ey]], 2.6 * u); }
    }
  }
};
const bocaD = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, lingua = false) => {
  p.ell(mx, y, rx, ry, BOCA, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3.4 * u], [mx - rx, y + 3.4 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (lingua) p.clip(elipse(mx, y, rx, ry, 0, 180), () => p.ell(mx + 2 * u, y + 0.86 * ry, 0.52 * rx, 0.36 * ry, LINGUA, 0));
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
export const boca = (p: Pen, kind: Boca, mx: number, my: number, u: number, k = 1, ab = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": bocaD(p, mx, my - u, 12 * u * k, 8 * u * Math.max(0.5, ab), u); break;
    case "laugh": bocaD(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "riso": bocaD(p, mx, my - 3 * u, 20 * u * k, (9 + 13 * ab) * u, u, true); break;
    case "o": p.ell(mx + 3 * u, my, 3.5 * u, 4 * u, BOCA, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u * Math.max(0.35, ab), BOCA, 3.2 * u); break;
    case "queixo": { const ry = (8 + 10 * ab) * u; p.ell(mx, my + 5 * u, 11 * u * k, ry, BOCA, 3.2 * u); p.clip(elipse(mx, my + 5 * u, 10 * u * k, ry - 1.5 * u), () => p.ell(mx, my + 5 * u + 0.8 * ry, 8 * u * k, 0.5 * ry, LINGUA, 0)); break; }
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3 + ab * 3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u); break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, LINGUA, 2.4 * u); break;
    case "lingua": p.stroke([[mx - 7 * u * k, my + 0.5 * u], [mx + 8 * u * k, my - 1.5 * u]], mw); p.ell(mx + 9 * u * k, my + 2.5 * u, 3.8 * u, 5 * u, LINGUA, 2.4 * u, 0, 360, -25); break;
    case "torta": { const s: P2[] = []; for (let i = 0; i <= 12; i++) { const x = i / 12; s.push([mx + (-11 + 22 * x) * u * k, my + (4 * Math.sin(x * 3.1) * (1 - x) * ab - 5 * x * ab + 2.5 * Math.sin(x * 6.28) * (1 - ab)) * u]); } p.stroke(s, 3.6 * u); break; }
    case "ronco": p.ell(mx + 2 * u, my + 1.5 * u, (3 + 4 * ab) * u, (2 + 7 * ab) * u, BOCA, 2.8 * u); break;
    case "aperta": p.arc(mx, my + 1 * u, 4.5 * u * k, 2 * u, 200, 340, mw); break;
  }
};

// ---------------- pose
/** tudo em unidades do desenho; mãos relativas ao meio dos ombros (x para a direita da tela, y para baixo) */
export type Pose = {
  f: Rosto; lid: number; vira: number; q: P2; tr: number; cb: number; cd: P2; pe: [P2, P2]; pg: P2;
  mE: P2; mD: P2; cE: number; cD: number; fE: boolean; fD: boolean; hat: [number, number, number]; careca: boolean; vento: number; fuligem: boolean; esp: boolean; luz: number;
};
export const BASE: Pose = { f: CARA.neutro, lid: 0, vira: 0, q: [0, 0], tr: 0, cb: 0, cd: [0, 0], pe: [[0, 0], [0, 0]], pg: [0, 0], mE: [-118, 204], mD: [118, 204], cE: 1, cD: 1, fE: false, fD: false, hat: [0, 0, 0], careca: false, vento: 0, fuligem: false, esp: false, luz: 0 };
/** curvas de tempo: suave, dispara, passa do ponto e volta, mola, seco */
export const CURVA: Record<string, (k: number) => number> = {
  s: ss, o: (k) => 1 - Math.pow(1 - cl(k), 3), i: (k) => Math.pow(cl(k), 2.4), l: (k) => cl(k), x: (k) => (k > 0 ? 1 : 0),
  b: (k) => { k = cl(k); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); },
  m: (k) => { k = cl(k); return k === 0 || k === 1 ? k : 1 - Math.pow(2, -8 * k) * Math.cos(k * 14); },
};
const entre = (a: unknown, b: unknown, k: number): unknown => {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => entre(x, b[i], k));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) { const o: Record<string, unknown> = {}; for (const q of Object.keys(b)) o[q] = entre((a as Record<string, unknown>)[q], (b as Record<string, unknown>)[q], k); return o; }
  return k >= 0.35 ? b : a;
};
export type Passo = [number, number, Partial<Pose>, string?];
/** sequência de poses: cada passo vai da pose anterior até a nova entre os segundos [a, b] */
export const seq = (t: number, ini: Partial<Pose>, passos: Passo[]): Pose => {
  let P: Pose = { ...BASE, ...ini };
  for (const [a, b, alvo, c = "s"] of passos) {
    if (t < a) break;
    const k = CURVA[c]((t - a) / Math.max(1e-3, b - a)), B: Pose = { ...P, ...alvo }, N = { ...B } as Record<string, unknown>;
    for (const q of Object.keys(alvo)) N[q] = entre((P as Record<string, unknown>)[q], (B as Record<string, unknown>)[q], k);
    P = N as Pose;
  }
  return P;
};
export const soma = (P: Pose, d: Partial<Record<"tr" | "cb" | "vira", number>> & { q?: P2; mE?: P2; mD?: P2; cd?: P2 }): Pose => {
  const s = (a: P2, b?: P2): P2 => (b ? [a[0] + b[0], a[1] + b[1]] : a);
  return { ...P, tr: P.tr + (d.tr ?? 0), cb: P.cb + (d.cb ?? 0), vira: P.vira + (d.vira ?? 0), q: s(P.q, d.q), mE: s(P.mE, d.mE), mD: s(P.mD, d.mD), cd: s(P.cd, d.cd) };
};
const arr = (v: unknown): unknown => (typeof v === "number" ? (Math.abs(v) < 3 ? Math.round(v * 12) / 12 : Math.round(v / 2) * 2) : Array.isArray(v) ? v.map(arr) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, arr(x)])) : v);
/** arredonda a pose: o desenho repete e a chave também */
export const arredonda = <T>(P: T): T => arr(P) as T;
/** relógio do desenho: 12 quadros por segundo (o corpo inteiro se mexe a 30 por posição/giro) */
export const doze = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
export const pisca = (t: number, seed: number) => ((t * 0.43 + seed * 0.37) % 1.25) < 0.07;

// ---------------- chapéus e cabelo (copiados do traço do toon.ts)
const chapeu = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, vira: number, lado: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u, a = H.rot, Rt = (pts: P2[]) => pts.map((q) => gira(q, a, [cx, hc]));
  const deg = (a * 180) / Math.PI;
  if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.235 : 0.42) * HH, keep = (x: number, y: number) => y < cut || (lado && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    const n = hp.length, i0 = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(i0), ...hp.slice(0, i0)].filter(([x, y]) => keep(x, y)).map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0]; for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]); }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), LUZ, H.a, 0.35); p.poly(arc, null, ow);
    if (o.hat === "hair") p.stroke([[cx + (vira < 0 ? -10 : 10) * u, cut - 30 * u], [cx + (vira < 0 ? -2 : 2) * u, cut - 12 * u]], 1.2 * u);
    else if (lado) p.poly(Rt([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
    else { const [px, py] = Rt([[cx + vira * 8 * u, cut + 1.5 * u]])[0]; p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg); }
  } else if (o.hat === "straw") {
    const col = o.cap ?? "#e9cf86", yb = crown + 0.2 * HH, ht = 0.42 * HH, wb = 0.34 * W, wt = 0.27 * W, base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    const body = Rt([...base.reverse(), [cx - wt, yb - ht], [cx - wt * 0.6, yb - ht - 0.05 * HH], [cx + wt * 0.6, yb - ht - 0.05 * HH], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), LUZ, wt, 0.4);
    p.clip(body, () => p.band(Rt([[cx - wt - 6 * u, yb - 0.1 * HH], [cx + wt + 6 * u, yb - 0.1 * HH]]), "#3a2a20", 0.12 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = Rt([[cx, yb + u]])[0];
    p.ell(bx, by, 0.66 * W, 0.075 * HH, shade(col, 0.95), ow, 0, 360, deg);
    for (const k of [-0.42, -0.2, 0.24, 0.46]) { const [x, y] = Rt([[cx + k * W, yb + 2.5 * u]])[0]; p.stroke([[x - 4 * u, y], [x + 4 * u, y + 0.6 * u]], 1.1 * u, shade(col, 0.72)); }
  }
};
/** careca do Tonho: tufos dos lados, brilho e três fios que o vento leva */
const careca = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, vento: number, lado: boolean) => {
  const W = 2 * H.a, u = W / 100, col = o.hair ?? "#2a1a10", crown = hc - H.b;
  for (const s of lado ? [-1] : [-1, 1]) {
    const x = cx + s * 47 * u, y = hc + 1 * u, v = vento * 3 * u, tufo: [number, number, number, number][] = [[-2.5, -13, 4.5, 6.5], [0, -5, 6, 8], [0, 4, 6, 8], [-2.5, 12, 4.5, 6]]; // rente à cabeça
    for (const [dx, dy, rx, ry] of tufo) p.ell(x + s * dx * u + v, y + dy * u, rx * u, ry * u, col, 3.4 * u); for (const [dx, dy, rx, ry] of tufo) p.ell(x + s * dx * u + v, y + dy * u, rx * u, ry * u, col, 0);
    for (const k of [-1.5, 1.8]) p.stroke(curva([x + s * (k - 2) * u + v, y - 13 * u], [x + s * (k + 1.4) * u + v, y], [x + s * (k - 2) * u + v, y + 11 * u]), 1.2 * u, "#5c3e2a"); // fios penteados para baixo
  }
  p.arc(cx - 14 * u, crown + 20 * u, 15 * u, 11 * u, 195, 268, 4.5 * u, "rgba(255,255,255,0.75)"); p.dot(cx + 3 * u, crown + 10 * u, 2.4 * u, "rgba(255,255,255,0.75)");
  for (const k of [-1, 0, 1]) p.stroke(curva([cx + (6 + k * 5) * u, crown + 2.5 * u], [cx + (7 + k * 7 + vento * 7) * u, crown - 8 * u], [cx + (8 + k * 11 + vento * 20) * u, crown - (12 - Math.abs(k) * 3) * u]), 1.8 * u);
};
/** só o boné, para voar sozinho: cartão 300 x 180, pé = meio da aba (150, 120) */
export const boneSolto = (p: Pen) => {
  const col = TONHO_R.cap!, pts: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (Math.PI * i) / 24; pts.push([140 + 92 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.9, 118 + 82 * Math.sin(a)]); }
  p.shadedFill(pts, col, mul(col, SH_FELT), LUZ, 100, 0.35); p.poly(pts, null, 10);
  p.stroke(curva([140, 38], [126, 76], [130, 116]), 3, shade(col, 0.6)); p.dot(140, 36, 7, INK);
  p.poly([[150, 104], [214, 102], [276, 118], [262, 134], [200, 130], [140, 128]], shade(col, 0.8), 10);
};

const membro = (p: Pen, S: P2, H: P2, fora: number, c: number, l: number, u: number, col: string, mao = true) => {
  // o cotovelo escolhe o lado natural: para baixo e para fora do corpo (c = -1 inverte)
  const lado = (H[0] - S[0]) * 1 + (H[1] - S[1]) * -1.25 * fora, sinal = (lado >= 0 ? 1 : -1) * (c < 0 ? -1 : 1);
  const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * 0.62, m: P2 = [(S[0] + H[0]) / 2 + ((-dy / d) * h + 0) * sinal, (S[1] + H[1]) / 2 + (dx / d) * h * sinal];
  p.stroke(curva(S, m, H), 5.2 * u, col); if (mao) p.dot(H[0], H[1], 5.7 * u);
};
export type Maos = { E: P2; D: P2; u: number; cab: P2; queixo: number; ombro: number };
export type Extra = { /** atrás do corpo */ tras?: (p: Pen, m: Maos) => void; /** entre o tronco e os braços da frente */ meio?: (p: Pen, m: Maos) => void; /** por cima de tudo */ frente?: (p: Pen, m: Maos) => void; so?: "corpo" | "bracos" };

/** boneco de frente (ou 3/4: vira -1..1). Origem: 300 = meio, 975 = sola. */
export const boneco = (p: Pen, o: Outfit, P: Pose, semente: number, ex: Extra = {}) => {
  const stout = o.build === "stout", tw = stout ? 0.92 : 0.8, torso = stout ? 1.15 : 1.1, legs = stout ? 1.32 : 1.4;
  const H: Blob = { ...headBlob(semente, 118, 1) }; H.asym = 0.075 * P.vira; H.rot = 0;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, thick = thickAngle(LUZ), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5);
  const qx = 300 + P.q[0], torsoBot = sole - legs * HH + P.q[1], chin = torsoBot - torso * HH, hipY = torsoBot - 0.12 * HH, hc = chin - H.b, A = rad(P.tr), Q: P2 = [qx, hipY];
  const ombroY = sole - legs * HH - torso * HH + 0.12 * HH;
  const T: Blob = { a: ((tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: stout ? 0.17 : 0.12, asym: 0.04 * P.vira, rot: 0, noise: 0.006, seed: semente + 7 };
  const tcx = qx + 3 * u * P.vira, S = (s: number): P2 => gira([tcx + s * 0.85 * T.a, chin + 0.12 * HH], A, Q);
  const mE: P2 = [300 + P.q[0] + P.mE[0], ombroY + P.q[1] + P.mE[1]], mD: P2 = [300 + P.q[0] + P.mD[0], ombroY + P.q[1] + P.mD[1]];
  const Ah = A + rad(P.cb), pesc = gira([qx, chin], A, Q), cab: P2 = gira([pesc[0], pesc[1] - H.b], Ah, pesc); cab[0] += P.cd[0]; cab[1] += P.cd[1];
  const M: Maos = { E: mE, D: mD, u, cab, queixo: pesc[1], ombro: ombroY + P.q[1] };
  p.rot = null; ex.tras?.(p, M);
  if (ex.so !== "bracos") {
  // pernas: o joelho dobra sozinho quando o quadril desce
  const L0 = Math.hypot(7 * u, sole - 4 * u - (sole - legs * HH - 0.12 * HH));
  for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const h: P2 = [qx + s * 15 * u, hipY], f: P2 = [300 + s * 22 * u + P.pe[i][0], sole - 4 * u + P.pe[i][1]], d = Math.hypot(f[0] - h[0], f[1] - h[1]);
    const dobra = Math.sqrt(Math.max(0, L0 * L0 - d * d)) * 0.42, k: P2 = [(h[0] + f[0]) / 2 + s * (1.5 * u + dobra), (h[1] + f[1]) / 2 - dobra * 0.25];
    p.stroke(curva(h, k, f), 5.8 * u, legCol);
    const g = rad(P.pg[i]) * s, d1 = gira([f[0] - s * 3 * u, f[1]], g, f), d2 = gira([f[0] + s * 13 * u, f[1] + 0.5 * u], g, f);
    p.stroke([d1, d2], 7.5 * u, o.boots);
  }
  }
  const l = 0.5 * HH;
  if (ex.so !== "bracos") {
  if (!P.fE) membro(p, S(-1), mE, -1, P.cE, l, u, armCol); if (!P.fD) membro(p, S(1), mD, 1, P.cD, l, u, armCol);
  // tronco
  p.rot = A ? [A, qx, hipY] : null;
  if (P.vento) { const s = Math.sign(P.vento), v = Math.abs(P.vento), y = torsoBot; p.poly([[tcx + s * 0.5 * T.a, y - 30 * u], [tcx + s * (T.a + 16 * u * v), y - 18 * u], [tcx + s * (T.a + 26 * u * v), y - 6 * u], [tcx + s * (T.a + 10 * u * v), y - 1 * u], [tcx + s * 0.4 * T.a, y - 3 * u]], shade(o.jacket, 0.82), 3 * u); }
  const tp = blobPts(tcx, torsoBot - T.b, T);
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), LUZ);
  p.clip(tp, () => { for (let i = 0; i < 4; i++) { const y = chin + 0.12 * HH + i * 0.2 * HH, x = tcx + 6 * u * P.vira; p.dot(x, y, 3 * u, INK); p.dot(x, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); } });
  p.inkRing(tp, ow, thick); p.rot = null;
  }
  ex.meio?.(p, M);
  // cabeça (gira pelo queixo)
  if (ex.so !== "bracos") { const g = p.g; g.save(); g.translate(cab[0], cab[1]); g.rotate(Ah); g.translate(-300, -300); cabeca(p, o, P, semente); g.restore(); }
  if (ex.so === "corpo") return;
  if (P.fE) membro(p, S(-1), mE, -1, P.cE, l, u, armCol); if (P.fD) membro(p, S(1), mD, 1, P.cD, l, u, armCol);
  ex.frente?.(p, M);
};
/** só a cabeça, com o meio em (300, 300) */
export const cabeca = (p: Pen, o: Outfit, P: Pose, semente: number) => {
  const H: Blob = { ...headBlob(semente, 118, 1), asym: 0.075 * P.vira, rot: 0 }, u = (2 * H.a) / 100, ow = 5 * u, skin = o.skin!, g = p.g, hp = blobPts(300, 300, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), LUZ, H.a);
  if (P.fuligem) fuligem(p, hp, u);
  if (P.luz) { const gr = g.createRadialGradient(300 + 34 * u * Math.sign(P.luz), 300 + 50 * u, 8 * u, 300 + 20 * u * Math.sign(P.luz), 300 + 30 * u, 95 * u); gr.addColorStop(0, `rgba(255,160,50,${0.62 * Math.abs(P.luz)})`); gr.addColorStop(1, "rgba(255,120,30,0)"); p.clip(hp, () => { g.fillStyle = gr; g.fillRect(100, 100, 400, 400); }); }
  p.inkRing(hp, ow, thickAngle(LUZ));
  if (P.careca) careca(p, o, H, 300, 300, P.vento, false);
  else if (P.hat[0] || P.hat[1] || P.hat[2]) { g.save(); g.translate(300 + P.hat[0], 300 - H.b + P.hat[1]); g.rotate(rad(P.hat[2])); g.translate(-300, -(300 - H.b)); chapeu(p, o, hp, H, 300, 300, P.vira, false); g.restore(); }
  else chapeu(p, o, hp, H, 300, 300, P.vira, false);
  rostoFrente(p, 300, 300, u, P, skin, o, !P.careca && o.hat === "straw", o.build === "stout");
};
const rostoFrente = (p: Pen, cx: number, cy: number, u: number, P: Pose, skin: string, o: Outfit, aba: boolean, stout: boolean) => {
  const F = P.f, fx = cx + 7 * u * P.vira, sep = F.o[0] === "shock" || F.o[1] === "shock" ? 12.5 * Math.max(1, (F.ro ?? 1) * 0.92) : 13, tinta = INK;
  for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const x = fx + s * sep * u, k = olhoCom(F.o[i], P.lid), [dI, dO] = [F.sob[i * 2], F.sob[i * 2 + 1]], by = cy - (aba ? 17 : !P.careca && o.hat === "cap" ? 14.5 : 20) * u;
    olho(p, k, x, cy, u, s, F.olhar ?? [0, 0], skin, F.ro ?? 1);
    if (k === "shock" || k === "shockHalf") p.arc(x, by - (6 + 7 * ((F.ro ?? 1) - 1)) * u - (o.hat === "cap" && !P.careca ? 5 * u : 0), 9 * u, 3 * u, 200, 340, 4 * u, tinta);
    else afina(p, [x - s * 8.5 * u, by + dI * u], [x + s * 8.5 * u, by + dO * u], 5 * u, 2.5 * u, tinta);
  }
  const mx = cx + 8 * u * P.vira, my = cy + (20 + (F.desce ?? 0)) * u, by0 = cy + (F.desce ?? 0) * u;
  boca(p, F.b, mx, my, u, F.bk, F.ba);
  if (o.moustache) for (const s of [-1, 1]) afina(p, [mx + s * 1.5 * u, by0 + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, by0 + (P.fuligem ? 8 : stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, o.moustache);
  if (F === CARA.medo || F.b === "wave") p.ell(cx + 40 * u * (P.vira < 0 ? -1 : 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
/** fuligem: manchas de carvão por cima do rosto, com a pele aparecendo em volta e nos riscos (sujeira, não cor de pele) */
const fuligem = (p: Pen, hp: P2[], u: number) => p.clip(hp, () => {
  const g = p.g, nuvem = (x: number, y: number, rx: number, ry: number, c: string, k: number) => { g.beginPath(); for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2, r = 1 + 0.09 * Math.sin(a * 5 + k) + 0.06 * Math.sin(a * 9 + k * 2); const X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fillStyle = c; g.fill(); };
  // testa, bochechas e queixo borrados; em volta dos olhos e do bigode a pele fica limpa (ele fechou os olhos na hora do fumaceiro)
  const C = "#6a5c58", D = "#4f4444";
  nuvem(300 - 4 * u, 300 - 30 * u, 34 * u, 11 * u, C, 1); nuvem(300 + 12 * u, 300 - 33 * u, 16 * u, 7 * u, D, 2);
  nuvem(300 - 35 * u, 300 + 15 * u, 13 * u, 16 * u, C, 3); nuvem(300 - 38 * u, 300 + 20 * u, 7 * u, 8 * u, D, 5); nuvem(300 + 35 * u, 300 + 13 * u, 12 * u, 17 * u, C, 4); nuvem(300 + 38 * u, 300 + 8 * u, 6 * u, 8 * u, D, 1);
  nuvem(300 + 4 * u, 300 + 40 * u, 24 * u, 9 * u, C, 6); nuvem(300 - 6 * u, 300 + 42 * u, 10 * u, 5 * u, D, 2); nuvem(300 + 2 * u, 300 + 7 * u, 5 * u, 4 * u, C, 2);
  for (const k of [-1, 0, 1]) p.stroke([[300 + (22 + k * 5) * u, 300 + 26 * u], [300 + (31 + k * 5) * u, 300 + 33 * u]], 2.2 * u, C); // dedada
  for (const [x, y, r] of [[-22, 30, 1.8], [20, -20, 1.6], [-44, -8, 2.2], [27, 38, 1.8], [44, -14, 2]]) p.dot(300 + x * u, 300 + y * u, r * u, D);
});

// ---------------- de lado (virado para a direita da tela; `esp` vira para a esquerda)
export type PoseLado = { f: Rosto; lid: number; fase: number; corre: number; inc: number; agacha: number; ponta: number; mP: P2; mL: P2; careca: boolean; vento: number; passada: number; cb: number; esp: boolean };
export const LADO: PoseLado = { f: CARA.neutro, lid: 0, fase: 0, corre: 0, inc: 0, agacha: 0, ponta: 0, mP: [10, 200], mL: [-14, 196], careca: false, vento: 0, passada: 1, cb: 0, esp: false };
const joelho = (h: P2, a: P2, l1: number): P2 => { const dx = a[0] - h[0], dy = a[1] - h[1], d = cl(Math.hypot(dx, dy), 1, 2 * l1 - 0.01), k = Math.atan2(dy, dx) - Math.acos(cl(d / (2 * l1), -1, 1)); return [h[0] + l1 * Math.cos(k), h[1] + l1 * Math.sin(k)]; };
export const bonecoLado = (p: Pen, o: Outfit, P: PoseLado, semente: number, ex: { frente?: (p: Pen, m: { P: P2; u: number; cab: P2 }) => void } = {}) => {
  const g = p.g; g.save(); if (P.esp) { g.translate(600, 0); g.scale(-1, 1); }
  const stout = o.build === "stout", H: Blob = { ...headBlob(semente, 118, 1), asym: 0.12, rot: rad(3) }, W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u, thick = thickAngle(LUZ), ow = 5 * u;
  const torso = stout ? 1.15 : 1.1, legLen = ((stout ? 1.32 : 1.4) + 0.12) * HH - 4 * u, l1 = legLen / 2, near = mix(o.pants, INK, 0.55), far = mix(o.pants, INK, 0.75), two = Math.PI * 2;
  let hipY = ankY - legLen * (1 - 0.42 * P.agacha) * 0.985;
  const legs: { a: P2; pitch: number; near: boolean }[] = [];
  if (P.corre) { // corrida: fase de voo, perna de trás chuta alto
    const S = 400 * P.passada; hipY -= 26 * P.corre * Math.abs(Math.sin(two * P.fase)) - 14;
    for (const [ph, n] of [[0.5, false], [0, true]] as const) { const c = (((P.fase + ph) % 1) + 1) % 1; if (c < 0.36) { const s = c / 0.36; legs.push({ a: [300 + S * (0.42 - 0.95 * s), ankY], pitch: rad(s > 0.7 ? 40 * (s - 0.7) / 0.3 : 0), near: n }); } else { const s = (c - 0.36) / 0.64; legs.push({ a: [300 + S * (-0.53 + 0.95 * ss(s)), ankY - 150 * Math.sin(Math.PI * Math.pow(s, 0.8))], pitch: rad(70 * Math.sin(Math.PI * s) * (1 - 1.3 * s)), near: n }); } }
  } else { const s = P.fase ? Math.sin(two * P.fase) : 0, c = P.fase ? Math.cos(two * P.fase) : 0, pt = P.ponta * 13 * u; legs.push({ a: [300 - (4 + 13 * c * P.passada) * u - 8 * u * P.agacha, ankY - pt * 0.5 - Math.max(0, -s) * 16 * u], pitch: rad(38 * P.ponta), near: false }, { a: [300 + (4 + 13 * c * P.passada) * u + 10 * u * P.agacha, ankY - pt * 0.5 - Math.max(0, s) * 16 * u], pitch: rad(38 * P.ponta), near: true }); hipY -= pt * 0.7; }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - torso * HH, A = rad(P.inc), Q: P2 = [300, hipY], hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) { const k = joelho([hip[0] + (L.near ? 0 : -5 * u), hipY], L.a, l1); p.stroke([[hip[0] + (L.near ? 0 : -5 * u), hipY], k, L.a], 5.8 * u, L.near ? near : far); const c = Math.cos(L.pitch), s = Math.sin(L.pitch); p.stroke([[L.a[0] - 3 * u * c, L.a[1] - 3 * u * s], [L.a[0] + 13 * u * c, L.a[1] + 13 * u * s + 0.5 * u]], 7.5 * u, o.boots); }
  const T: Blob = { a: (stout ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06, rot: 0, noise: 0.006, seed: semente + 7 }, tcx = 300 + 2 * u, S = gira([tcx + 0.05 * T.a, chin + 0.14 * HH], A, Q), l = 0.5 * HH;
  const hP: P2 = [S[0] + P.mP[0], S[1] + P.mP[1]], hL: P2 = [S[0] + P.mL[0], S[1] + P.mL[1]];
  membro(p, S, hL, -0.5, 1, l, u, mix(o.jacket, INK, 0.68));
  p.rot = A ? [A, 300, hipY] : null;
  if (P.vento) { const v = Math.abs(P.vento); p.poly([[tcx - 0.5 * T.a, torsoBot - 34 * u], [tcx - T.a - 18 * u * v, torsoBot - 24 * u], [tcx - T.a - 24 * u * v, torsoBot - 8 * u], [tcx - 0.4 * T.a, torsoBot - 3 * u]], shade(o.jacket, 0.82), 3 * u); }
  const tp = blobPts(tcx, torsoBot - T.b, T); p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), LUZ); p.clip(tp, () => { for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons!); } }); p.inkRing(tp, ow, thick); p.rot = null;
  const pesc = gira([300 + 4 * u, chin], A, Q), Ah = A * 0.45 + rad(P.cb), cab = gira([pesc[0], pesc[1] - H.b], Ah, pesc);
  g.save(); g.translate(cab[0], cab[1]); g.rotate(Ah); g.translate(-300, -300);
  const hp = blobPts(300, 300, H); p.shadedFill(hp, o.skin!, mul(o.skin!, SH_SKIN), LUZ, H.a); p.inkRing(hp, ow, thick);
  if (P.careca) careca(p, o, H, 300, 300, -P.vento, true); else chapeu(p, o, hp, H, 300, 300, 1, true);
  const F = P.f, ex2 = 300 + 27 * u, k = olhoCom(F.o[1], P.lid), by = 300 - (o.hat === "straw" ? 17 : 20) * u, lk = F.olhar ?? [0, 0];
  olho(p, k, ex2, 300, u, 1, [lk[0] || 0.6, lk[1]], o.skin!, F.ro ?? 1);
  if (k === "shock" || k === "shockHalf") p.arc(ex2, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u); else afina(p, [ex2 + 8 * u, by + F.sob[2] * u], [ex2 - 7 * u, by - u + F.sob[3] * u], 5 * u, 2.5 * u);
  p.stroke([[300 + 44 * u, 300 + 4 * u], [300 + 47.5 * u, 300 + 9 * u], [300 + 43 * u, 300 + 10 * u]], 3 * u);
  boca(p, F.b, 300 + 33 * u, 300 + 21 * u, u, 0.62, F.ba);
  if (o.moustache) afina(p, [300 + 41 * u, 300 + 13.5 * u], [300 + 25 * u, 300 + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, o.moustache);
  g.restore();
  membro(p, S, hP, -0.5, 1, l, u, mix(o.jacket, INK, 0.5));
  ex.frente?.(p, { P: hP, u, cab }); g.restore();
};

// ---------------- cartões prontos
type Cfg = Partial<Pick<Sprite, "rotZ" | "sx" | "sy" | "sombra" | "opac" | "aceso" | "rotY">> & { pos: V3; larg?: number; un?: number; tag?: string; ex?: Extra };
/** boneco de frente num cartão (larg = largura em unidades, para objeto comprido não cortar) */
export const gente = (id: "ze" | "tonho", o: Outfit, P0: Pose, c: Cfg): Sprite => {
  const P = arredonda(P0), w = c.larg ?? 600, { ex, larg: _l, tag, ...r } = c, sem = SEED[id];
  return { id, key: `${w}|${tag ?? ""}|${o.jacket}|${JSON.stringify(P)}`, w, h: 1000, pe: [w / 2, 975], un: GENTE, sombra: 0.3, ...r, draw: (p) => { p.g.save(); p.g.translate(w / 2 - 300, 0); if (P.esp) { p.g.translate(600, 0); p.g.scale(-1, 1); } boneco(p, o, P, sem, ex); p.g.restore(); } };
};
export const genteLado = (id: "ze" | "tonho", o: Outfit, P0: Partial<PoseLado>, c: Omit<Cfg, "ex"> & { ex?: Parameters<typeof bonecoLado>[4] }): Sprite => {
  const P = arredonda({ ...LADO, ...P0 }), w = c.larg ?? 700, { ex, larg: _l, tag, ...r } = c, sem = SEED[id];
  return { id, key: `L${w}|${tag ?? ""}|${JSON.stringify(P)}`, w, h: 1000, pe: [w / 2, 975], un: GENTE, sombra: 0.3, ...r, draw: (p) => { p.g.save(); p.g.translate(w / 2 - 300, 0); bonecoLado(p, o, P, sem, ex); p.g.restore(); } };
};
