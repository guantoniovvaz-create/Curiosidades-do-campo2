// KIT DE PEDRA, FOGO E CÉU do "boi convidado" (agente do cenário).
//   pedraTex/pedraMat  alvenaria irregular, calçamento e rocha pintados com relevo (mapa de normais), 1024, emenda perfeita
//   Malha              junta caixas, quads e casas num desenho só (textura em metros, cor por vértice)
//   casa               casinha medieval de pedra (parede, telhado, janelas acesas ou escuras) para a vila de longe
//   Ceu                domo em shader: dia, tarde, anoitecer e noite estrelada, com nuvem
//   Fogo / Velas       chama de tocha (deita com o vento) e velas instanciadas
//   pedregulhos, moitas, ciprestes, capim, Neve, serra
//   balanca / Pano / Poeira  vento na folha e no capim, pano pendurado que ondula, poeira que brilha na luz (acabamento)
// Tudo com semente fixa: os 4 navegadores do render desenham igual. Nada tem texto.
import * as THREE from "three";
import { ctex, rng, jit } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { TAU, U, brilhoTex, haloTex, encara, lamb, latheG, rnd } from "../mundoSaci/objetos";
import { V3 } from "./contrato";
export { TAU, U, brilhoTex, haloTex, encara, lamb, latheG, rnd };
export { mesh, box, cylG, at, semTinta, madeira, nevoa, fumoTex, Nuvem } from "../mundoSaci/objetos";
export { ctex, rep, rng } from "../bridge/paint";
export { ao } from "../formigas/realism";
export { NOINK } from "../pisa/ink";

// ---------------- ruído
const RS = 64, RT = (() => { const r = rng(77), a = new Float32Array(RS * RS); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
const vnoise = (x: number, y: number, per = RS) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (a: number) => ((a % per) + per) % per, g = (a: number, b: number) => RT[(m(b) % RS) * RS + (m(a) % RS)]; return (g(ix, iy) * (1 - u) + g(ix + 1, iy) * u) * (1 - v) + (g(ix, iy + 1) * (1 - u) + g(ix + 1, iy + 1) * u) * v; };
/** ruído em camadas, 0..1 */
export const fbm = (x: number, y: number, oit = 4) => { let s = 0, a = 0.5, n = 0; for (let k = 0; k < oit; k++) { s += a * vnoise(x * (1 << k) + k * 13.7, y * (1 << k) + k * 7.3); n += a; a *= 0.5; } return s / n; };

// ---------------- pedra pintada: cada pedra é uma célula com cor, tombo e quina próprios
export type PedraO = { n: [number, number]; cols: string[]; junta: string; folga?: number; jit?: number; /** 2 = redonda, 4 = quase quadrada */ p?: number; /** fiada: linhas alternadas */ fiada?: boolean; tombo?: number; torce?: number; musgo?: number; geada?: number; forca?: number; S?: number };
const PC = new Map<string, { map: THREE.CanvasTexture; nor: THREE.CanvasTexture }>();
export const pedraTex = (key: string, o: PedraO) => {
  const hit = PC.get(key); if (hit) return hit;
  const S = o.S ?? 1024, [nx, ny] = o.n, r = rng(key.length * 97 + key.charCodeAt(key.length - 1) * 7), J = o.jit ?? 0.7, p = o.p ?? 3, F = o.folga ?? 0.09, tb = o.tombo ?? 0.35, tw = o.torce ?? 0;
  const cx: number[] = [], cy: number[] = [], w: number[] = [], tx: number[] = [], ty: number[] = [], col: number[][] = [], c = new THREE.Color();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { cx.push(i + 0.5 + (r() - 0.5) * J + (o.fiada && j % 2 ? 0.5 : 0)); cy.push(j + 0.5 + (r() - 0.5) * J * (o.fiada ? 0.45 : 1)); w.push((r() - 0.5) * 0.18); tx.push((r() - 0.5) * tb); ty.push((r() - 0.5) * tb); c.set(jit(r, o.cols[Math.floor(r() * o.cols.length) % o.cols.length], 0.12, 5, 0.2)); const s = c.clone().convertLinearToSRGB(); col.push([s.r * 255, s.g * 255, s.b * 255]); }
  c.set(o.junta); const js = c.clone().convertLinearToSRGB(), jc = [js.r * 255, js.g * 255, js.b * 255], H = new Float32Array(S * S), mk = (W: number) => { const cv = document.createElement("canvas"); cv.width = cv.height = W; return cv; };
  const cv = mk(S), g = cv.getContext("2d")!, im = g.createImageData(S, S), D = im.data;
  // ruído fino e largo, com emenda (período 32 e 8)
  const NF = new Float32Array(256 * 256), NL = new Float32Array(256 * 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { NF[y * 256 + x] = vnoise(x / 8, y / 8, 32) * 0.5 + vnoise(x / 4 + 9, y / 4 + 3, 64) * 0.3 + vnoise(x / 2 + 5, y / 2 + 11, 64) * 0.2; NL[y * 256 + x] = vnoise(x / 32, y / 32, 8) * 0.6 + vnoise(x / 16 + 3, y / 16 + 5, 16) * 0.4; }
  const amo = (A: Float32Array, x: number, y: number) => { const X = ((x % 256) + 256) % 256, Y = ((y % 256) + 256) % 256, i = X | 0, j = Y | 0, fx = X - i, fy = Y - j, i2 = (i + 1) & 255, j2 = (j + 1) & 255; return (A[j * 256 + i] * (1 - fx) + A[j * 256 + i2] * fx) * (1 - fy) + (A[j2 * 256 + i] * (1 - fx) + A[j2 * 256 + i2] * fx) * fy; };
  const ex = nx / S, ey = ny / S, mu = o.musgo ?? 0, ge = o.geada ?? 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nl = amo(NL, (x * 256) / S, (y * 256) / S), nf = amo(NF, (x * 1024) / S, (y * 1024) / S), dw = tw ? (nl - 0.5) * tw : 0, dv = tw ? (amo(NL, (x * 256) / S + 90, (y * 256) / S + 40) - 0.5) * tw : 0;
    const gx = x * ex + dw + (nf - 0.5) * 0.12, gy = y * ey + dv + (nf - 0.5) * 0.12, bx = Math.floor(gx), by = Math.floor(gy); let d1 = 9, d2 = 9, id = 0, qx = 0, qy = 0;
    for (let j = -1; j <= 1; j++) for (let i = o.fiada ? -2 : -1; i <= 1; i++) { const jj = (((by + j) % ny) + ny) % ny, ii = (((bx + i) % nx) + nx) % nx, k = jj * nx + ii, dx = gx - (bx + i + cx[k] - ii), dy = gy - (by + j + cy[k] - jj), ax = Math.abs(dx), ay = Math.abs(dy), d = (p === 2 ? Math.sqrt(ax * ax + ay * ay) : Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p)) - w[k]; if (d < d1) { d2 = d1; d1 = d; id = k; qx = dx; qy = dy; } else if (d < d2) d2 = d; }
    const e = d2 - d1, k = Math.min(1, Math.max(0, (e - F * 0.55) / (F * 0.9))), q = Math.min(1, Math.max(0, (e - F) / 0.34)), alt = k * (0.55 + 0.45 * Math.sqrt(q)), i4 = (y * S + x) * 4;
    H[y * S + x] = alt + (qx * tx[id] + qy * ty[id]) * k * 2 + (nf - 0.5) * 0.34 * (0.4 + k * 0.6);
    const C = col[id], luz = 0.8 + 0.2 * Math.min(1, q * 1.6) + (-(qx * tx[id] + qy * ty[id]) * 0.8 - qy * 0.12) * k + (nf - 0.5) * 0.3 + (nl - 0.5) * 0.24, a = k;
    let R = C[0] * luz * a + jc[0] * (0.75 + nf * 0.5) * (1 - a), G = C[1] * luz * a + jc[1] * (0.75 + nf * 0.5) * (1 - a), B = C[2] * luz * a + jc[2] * (0.75 + nf * 0.5) * (1 - a);
    if (mu) { const m = Math.min(1, Math.max(0, (nl * 0.75 + nf * 0.35 + (1 - k) * 0.28 - (1.02 - mu)) * 6)) * 0.85; R += (74 + nf * 50 - R) * m; G += (98 + nf * 60 - G) * m; B += (42 + nf * 20 - B) * m; }
    if (ge) { const m = Math.min(1, Math.max(0, ((1 - nl) * 0.7 + nf * 0.5 + alt * 0.25 - (1.12 - ge)) * 5)) * 0.8; R += (226 - R) * m; G += (236 - G) * m; B += (250 - B) * m; }
    D[i4] = R; D[i4 + 1] = G; D[i4 + 2] = B; D[i4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const cn = mk(S), gn = cn.getContext("2d")!, inn = gn.createImageData(S, S), N = inn.data, ff = (o.forca ?? 1) * (S / 1024) * 7;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = H[y * S + ((x + 1) % S)] - H[y * S + ((x + S - 1) % S)], b = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], vx = -a * ff, vy = b * ff, l = 1 / Math.sqrt(vx * vx + vy * vy + 1), i4 = (y * S + x) * 4; N[i4] = (vx * l * 0.5 + 0.5) * 255; N[i4 + 1] = (vy * l * 0.5 + 0.5) * 255; N[i4 + 2] = (l * 0.5 + 0.5) * 255; N[i4 + 3] = 255; }
  gn.putImageData(inn, 0, 0);
  const T = (v: HTMLCanvasElement, srgb: boolean) => { const t = new THREE.CanvasTexture(v); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const out = { map: T(cv, true), nor: T(cn, false) }; PC.set(key, out); return out;
};
/** receitas de pedra do vídeo */
export const PEDRA: Record<string, PedraO> = {
  muro: { n: [7, 11], cols: ["#c9ab7e", "#b8986c", "#d6bd94", "#a98a64", "#c4a988", "#9c8468"], junta: "#6e5a44", p: 3.4, fiada: true, jit: 0.62, folga: 0.1, tombo: 0.5, forca: 1.15 },
  muroVelho: { n: [6, 9], cols: ["#b49a78", "#a38a6c", "#c2ab88", "#8f7c66", "#ae9884"], junta: "#5a4c3e", p: 3, fiada: true, jit: 0.8, folga: 0.12, tombo: 0.6, musgo: 0.2, forca: 1.2 },
  longe: { n: [10, 16], cols: ["#d8c09c", "#c8ae88", "#e2cfae", "#b89c78", "#cdb79a"], junta: "#8a7458", p: 3.4, fiada: true, jit: 0.6, folga: 0.11, tombo: 0.3, forca: 0.9, S: 512 },
  calcada: { n: [9, 9], cols: ["#9d948c", "#8b837e", "#b0a698", "#7d7774", "#a59a8a", "#91887c"], junta: "#4a423c", p: 2.6, jit: 0.62, folga: 0.12, tombo: 0.35, musgo: 0.14, forca: 1.1 },
  rocha: { n: [4, 5], cols: ["#a8957e", "#97846e", "#b7a48c", "#887763", "#a08f80"], junta: "#6a5a4a", p: 2, jit: 1, folga: 0.05, tombo: 1.7, torce: 1.6, forca: 1.1 },
  gruta: { n: [4, 4], cols: ["#a28c74", "#917a64", "#b39c82", "#80705f", "#9a8878"], junta: "#574839", p: 2, jit: 1, folga: 0.05, tombo: 1.9, torce: 1.4, musgo: 0.2, forca: 1.25 },
  penhasco: { n: [5, 3], cols: ["#b3a088", "#a08c74", "#c4b299", "#8c7b68", "#ab9a88"], junta: "#6e5f50", p: 2, jit: 1, folga: 0.05, tombo: 1.5, torce: 1.8, musgo: 0.26, forca: 0.9 },
};
/** material de pedra; as malhas já trazem a UV em metros divididos pelo ladrilho */
export const pedraMat = (key: keyof typeof PEDRA | string, o: THREE.MeshLambertMaterialParameters & { rx?: number; ry?: number; relevo?: number } = {}) => {
  const { rx, ry, relevo, ...m } = o, t = pedraTex(key, PEDRA[key]); let map: THREE.Texture = t.map, nor: THREE.Texture = t.nor;
  if (rx || ry) { map = map.clone(); nor = nor.clone(); for (const q of [map, nor]) { q.repeat.set(rx ?? 1, ry ?? 1); q.needsUpdate = true; } }
  return new THREE.MeshLambertMaterial({ map, normalMap: nor, normalScale: new THREE.Vector2(relevo ?? 1, relevo ?? 1), ...m });
};

/** relevo em blocos (rocha rachada): cada célula é uma face inclinada, com degrau e fresta. Devolve [altura ~-0,7..0,7, fresta 0 (fundo)..1, tom 0..1] */
export const blocos = (x: number, y: number, sem: number): [number, number, number] => {
  const H = (a: number, b: number, s: number) => rnd(a * 12.9898 + b * 78.233 + (s + sem) * 37.719), bx = Math.floor(x), by = Math.floor(y); let d1 = 9, d2 = 9, h = 0, c = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = bx + i, b = by + j, dx = x - (a + 0.5 + (H(a, b, 0) - 0.5) * 0.92), dy = y - (b + 0.5 + (H(a, b, 1) - 0.5) * 0.92), d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; c = H(a, b, 3); h = c - 0.5 + dx * (H(a, b, 4) - 0.5) * 1.5 + dy * (H(a, b, 5) - 0.5) * 1.5; } else if (d < d2) d2 = d; }
  const e = Math.min(1, (d2 - d1) / 0.3); const k = e * e * (3 - 2 * e); return [h * k, Math.min(1, (d2 - d1) / 0.15), 0.5 + (c - 0.5) * k];
};
/** cor contínua numa escada de tons; c de 0 a 1 */
export const tomDe = (o: THREE.Color, T: THREE.Color[], c: number) => { const k = Math.min(T.length - 1.001, Math.max(0, c * (T.length - 1))), i = Math.floor(k); return o.copy(T[i]).lerp(T[i + 1], k - i); };
/** pele da rocha: tom liso com golpes de talhadeira, rachadura e pinta (o relevo vem da malha) */
export const rochaTex = () => ctex("boiRochaFina", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9beae"; g.fillRect(0, 0, 1024, 1024); const W = (x: number, y: number, R: number, f: (x: number, y: number) => void) => { for (const a of [0, 1024, -1024]) for (const b of [0, 1024, -1024]) if (x + a > -R && x + a < 1024 + R && y + b > -R && y + b < 1024 + R) f(x + a, y + b); };
  for (let i = 0; i < 300; i++) { const R = U(r, 30, 150), c = r() > 0.5 ? "250,240,222" : r() > 0.4 ? "112,100,96" : "150,130,104", a = U(r, 0.08, 0.2); W(r() * 1024, r() * 1024, R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  g.lineCap = "round"; for (let i = 0; i < 900; i++) { const L = U(r, 10, 60), a = -0.9 + U(r, -0.35, 0.35), l = r() > 0.5, w = U(r, 1.5, 5), al = U(r, 0.12, 0.34); W(r() * 1024, r() * 1024, 80, (x, y) => { g.strokeStyle = l ? `rgba(255,248,232,${al})` : `rgba(84,70,64,${al})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }); }
  for (let i = 0; i < 16; i++) { const pts: number[][] = [[0, 0]]; let a = r() * TAU; for (let k = 0; k < 9; k++) { a += U(r, -0.7, 0.7); const q = pts[pts.length - 1], L = U(r, 18, 46); pts.push([q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L]); } W(r() * 1024, r() * 1024, 420, (x, y) => { for (const [o, c, w] of [[2.5, "rgba(255,246,226,0.5)", 2.5], [0, "rgba(58,44,40,0.75)", 3.2]] as [number, string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(x + q[0] + o, y + q[1] + o) : g.moveTo(x + q[0] + o, y + q[1] + o))); g.stroke(); } }); }
  for (let i = 0; i < 700; i++) { const a = U(r, 0.8, 3); g.fillStyle = r() > 0.4 ? "rgba(80,66,60,0.45)" : "rgba(255,250,236,0.5)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, a, 0, TAU); g.fill(); }
});
export const rochaMat = (o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ map: rochaTex(), vertexColors: true, flatShading: true, side: THREE.DoubleSide, ...o });
/** malha de grade a partir de f(u, v) → ponto, uv e cor (u, v de 0 a 1) */
export const grade3 = (nu: number, nv: number, f: (u: number, v: number) => { p: V3; t: [number, number]; c: THREE.Color }) => {
  const P: number[] = [], T: number[] = [], C: number[] = [], I: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(...q.p); T.push(...q.t); C.push(q.c.r, q.c.g, q.c.b); if (i < nu && j < nv) { const b = j * (nu + 1) + i; I.push(b, b + 1, b + nu + 2, b, b + nu + 2, b + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};

/** telha capa-canal vista de cima: colunas roliças, cores de barro variadas, musgo */
export const telhaTex = () => ctex("boiTelha", 1024, 1024, (g, r) => {
  const nx = 12, ny = 8, W = 1024 / nx, H = 1024 / ny; g.fillStyle = "#5a2c20"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < nx; i++) for (let j = 0; j <= ny; j++) { const cor = jit(r, ["#c86a48", "#b65a3e", "#d68058", "#a84e38", "#c47a5c"][Math.floor(r() * 5)], 0.14, 6, 0.2), x = i * W + 5, y = j * H - H * 0.1 + U(r, -6, 6), w = W - 10;
    for (const dy of j === ny ? [0, -1024] : [0]) { g.save(); g.translate(x, y + dy); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, H * 0.98); g.quadraticCurveTo(w / 2, H * 1.18, 0, H * 0.98); g.closePath(); g.fillStyle = cor; g.fill(); g.clip(); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(50,16,12,0.55)"); gr.addColorStop(0.3, "rgba(255,214,176,0.34)"); gr.addColorStop(0.62, "rgba(120,40,24,0)"); gr.addColorStop(1, "rgba(50,16,12,0.6)"); g.fillStyle = gr; g.fillRect(0, 0, w, H * 1.2); const g2 = g.createLinearGradient(0, 0, 0, H * 0.35); g2.addColorStop(0, "rgba(40,14,14,0.6)"); g2.addColorStop(1, "rgba(40,14,14,0)"); g.fillStyle = g2; g.fillRect(0, 0, w, H * 0.35); g.restore(); } }
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, R = U(r, 12, 60), gr = g.createRadialGradient(x, y, 0, x, y, R), c = r() > 0.5 ? "96,110,48" : "60,40,36"; gr.addColorStop(0, `rgba(${c},0.4)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
});
/** tábua velha de carvalho: veios fundos, nós, frestas; as tábuas correm em pé (v) */
export const tabuaTex = () => ctex("boiTabua", 1024, 1024, (g, r) => {
  const n = 6, W = 1024 / n; for (let i = 0; i < n; i++) { const x = i * W; g.save(); g.beginPath(); g.rect(x, 0, W, 1024); g.clip(); g.fillStyle = jit(r, ["#8a5a36", "#7c4f30", "#96653e", "#6e472c"][Math.floor(r() * 4)], 0.1, 4, 0.12); g.fillRect(x, 0, W, 1024);
    for (let k = 0; k < 46; k++) { const X = x + r() * W, y = r() * 1024, L = U(r, 120, 620), l = r() > 0.42; g.strokeStyle = l ? "rgba(44,22,12,0.42)" : "rgba(226,170,112,0.28)"; g.lineWidth = U(r, 1.2, 4); g.beginPath(); g.moveTo(X, y); g.bezierCurveTo(X + U(r, -9, 9), y + L * 0.3, X + U(r, -9, 9), y + L * 0.7, X + U(r, -5, 5), y + L); g.stroke(); }
    for (let k = 0; k < 2; k++) { const X = x + U(r, 24, W - 24), y = r() * 1024; for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(40,20,10,${0.2 + 0.1 * (5 - q)})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, y, q * 3.4, q * 6.5, 0, 0, TAU); g.stroke(); } }
    g.fillStyle = "rgba(255,214,160,0.18)"; g.fillRect(x + 6, 0, 4, 1024); g.restore(); g.fillStyle = "#1c0e08"; g.fillRect(x - 4, 0, 8, 1024); } g.fillStyle = "#1c0e08"; g.fillRect(1020, 0, 4, 1024);
});
/** palha amontoada (chão da gruta, fardo, cocho) */
export const palhaTex = (cheia = true) => ctex("boiPalha" + (cheia ? 1 : 0), 1024, 1024, (g, r) => {
  if (cheia) { g.fillStyle = "#b98a3e"; g.fillRect(0, 0, 1024, 1024); } else g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < (cheia ? 5200 : 1500); i++) { const x = r() * 1024, y = r() * 1024, a = r() * TAU, L = U(r, 26, 90), b = U(r, -10, 10), c = ["#e8c46c", "#f4dc94", "#c89a48", "#a87c34", "#dcb458"][Math.floor(r() * 5)];
    for (const dx of [0, 1024, -1024]) for (const dy of [0, 1024, -1024]) { if (x + dx < -100 || x + dx > 1124 || y + dy < -100 || y + dy > 1124) continue; const X = x + dx, Y = y + dy, ex = X + Math.cos(a) * L, ey = Y + Math.sin(a) * L; g.lineCap = "round"; g.lineWidth = 6; g.strokeStyle = "rgba(74,46,18,0.5)"; g.beginPath(); g.moveTo(X + 2, Y + 3); g.quadraticCurveTo((X + ex) / 2 + b, (Y + ey) / 2 + b, ex + 2, ey + 3); g.stroke(); g.lineWidth = 3.6; g.strokeStyle = c; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo((X + ex) / 2 + b, (Y + ey) / 2 + b, ex, ey); g.stroke(); } }
});
/** terra batida com pedrinha, geada e fiapo */
export const chaoTex = (key: string, base: string, cl: string, es: string, geada = 0.25) => ctex("boiChao" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); const W = (x: number, y: number, R: number, f: (x: number, y: number) => void) => { for (const a of [0, 1024, -1024]) for (const b of [0, 1024, -1024]) if (x + a > -R && x + a < 1024 + R && y + b > -R && y + b < 1024 + R) f(x + a, y + b); };
  for (let i = 0; i < 380; i++) { const R = U(r, 18, 110), c = r() < geada ? "226,234,246" : r() > 0.5 ? cl : es, a = U(r, 0.1, 0.24); W(r() * 1024, r() * 1024, R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 900; i++) { const a = U(r, 2, 9), b = a * U(r, 0.6, 0.9), t = r() * TAU, d = r(); W(r() * 1024, r() * 1024, 14, (x, y) => { g.fillStyle = "rgba(50,34,24,0.45)"; g.beginPath(); g.ellipse(x + 1.5, y + 2.5, a, b, t, 0, TAU); g.fill(); g.fillStyle = d > 0.6 ? `rgba(${cl},0.95)` : d > 0.3 ? `rgba(${es},0.9)` : "rgba(196,188,178,0.9)"; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); g.fillStyle = "rgba(255,250,236,0.35)"; g.beginPath(); g.ellipse(x - a * 0.25, y - b * 0.3, a * 0.45, b * 0.35, t, 0, TAU); g.fill(); }); }
});

// ---------------- Malha: muitas peças num desenho só
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _a = new THREE.Vector3(), _c = new THREE.Color();
export type Cor = string | THREE.Color;
export class Malha {
  P: number[] = []; N: number[] = []; T: number[] = []; C: number[] = []; I: number[] = []; M = new THREE.Matrix4();
  em(x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) { this.M.compose(_v.set(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(1, 1, 1)); return this; }
  /** 4 cantos em sentido anti-horário; u0,v0 e largura/altura em ladrilhos; ca = cor de baixo (sombra de contato) */
  quad(p: V3[], cor: Cor, w = 1, h = 1, u0 = 0, v0 = 0, pe = 1) {
    const b = this.P.length / 3, q = p.map((x) => new THREE.Vector3(...x).applyMatrix4(this.M)); _n.crossVectors(_a.copy(q[1]).sub(q[0]), new THREE.Vector3().copy(q[q.length - 1]).sub(q[0])).normalize(); _c.set(cor);
    const uv = q.length === 4 ? [[0, 0], [w, 0], [w, h], [0, h]] : [[0, 0], [w, 0], [w / 2, h]];
    q.forEach((x, i) => { this.P.push(x.x, x.y, x.z); this.N.push(_n.x, _n.y, _n.z); this.T.push(u0 + uv[i][0], v0 + uv[i][1]); const k = i < 2 ? pe : 1; this.C.push(_c.r * k, _c.g * k, _c.b * k); });
    this.I.push(b, b + 1, b + 2); if (q.length === 4) this.I.push(b, b + 2, b + 3); return this;
  }
  /** caixa apoiada em y0 (x e z no centro). tile = metros por ladrilho */
  caixa(x: number, y0: number, z: number, w: number, h: number, d: number, cor: Cor, tile = 1, pe = 1, faces = "frtbld") {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y0 + h, z0 = z - d / 2, z1 = z + d / 2, W = w / tile, Hh = h / tile, D = d / tile, u = (x0 + z0 * 0.7) / tile, v = y0 / tile;
    if (faces.includes("f")) this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], cor, W, Hh, u, v, pe);
    if (faces.includes("b")) this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], cor, W, Hh, u, v, pe);
    if (faces.includes("r")) this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], cor, D, Hh, u + 0.37, v, pe);
    if (faces.includes("l")) this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], cor, D, Hh, u + 0.61, v, pe);
    if (faces.includes("t")) this.quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], cor, W, D, u, v);
    if (faces.includes("d")) this.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], cor, W, D, u, v);
    return this;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.T, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3)); g.setIndex(this.I); return g; }
  mesh(m: THREE.Material, sombra = true) { (m as THREE.MeshLambertMaterial).vertexColors = true; const o = new THREE.Mesh(this.geo(), m); o.castShadow = o.receiveShadow = sombra; return o; }
}

// ---------------- casinha medieval para a vila de longe
export type Kit = { par: Malha; tel: Malha; mad: Malha; acesa: Malha; escura: Malha; halos: number[]; /** boca de cada chaminé (x, y, z) */ cham: V3[] };
export const kit = (): Kit => ({ par: new Malha(), tel: new Malha(), mad: new Malha(), acesa: new Malha(), escura: new Malha(), halos: [], cham: [] });
export type CasaO = { /** quanto a parede desce para dentro do morro */ base?: number; telhado?: "duas" | "frente" | "torre"; luz?: number; arco?: boolean; cor?: string; ripas?: boolean; tile?: number; jan?: number; /** caimento do telhado de uma água */ inc?: number };
const PAR = ["#fff4e0", "#f6dfc0", "#ffe9cc", "#e9cfae", "#fbe6cf", "#efd6c0"], TEL = ["#ffffff", "#f0d8cc", "#ffe6d8", "#e6c8bc"];
export const casa = (K: Kit, x: number, y: number, z: number, w: number, h: number, d: number, ry: number, sem: number, o: CasaO = {}) => {
  for (const m of [K.par, K.tel, K.mad, K.acesa, K.escura]) m.em(x, y, z, ry);
  const r = (i: number) => rnd(sem * 7.13 + i * 1.7), cor = o.cor ?? PAR[Math.floor(r(1) * 6)], base = o.base ?? 3, tl = o.tile ?? 3, tc = TEL[Math.floor(r(2) * 4)], tp = o.telhado ?? (r(3) > 0.35 ? "duas" : "frente");
  K.par.caixa(0, -base, 0, w, h + base, d, cor, tl, 0.62, "frl");
  // telhado
  const be = 0.22, up = tp === "torre" ? w * 0.75 : tp === "duas" ? w * 0.34 : d * (o.inc ?? 0.4);
  if (tp === "torre") { const a = w / 2 + be, b = d / 2 + be, c: V3 = [0, h + up, 0]; for (const q of [[[-a, h, b], [a, h, b]], [[a, h, b], [a, h, -b]], [[a, h, -b], [-a, h, -b]], [[-a, h, -b], [-a, h, b]]] as V3[][]) K.tel.quad([q[0], q[1], c], tc, w / 2, up / 2); K.par.caixa(0, h - 0.18, 0, w + be, 0.18, d + be, "#fff2dc", tl); }
  else if (tp === "duas") { // cumeeira apontando para a frente
    const a = w / 2 + be, y0 = h - (be * up) / (w / 2), L = Math.hypot(a, h + up - y0); for (const s of [-1, 1]) { const q: V3[] = [[s * a, y0, d / 2 + be], [s * a, y0, -d / 2], [0, h + up, -d / 2], [0, h + up, d / 2 + be]]; K.tel.quad(s > 0 ? q : [q[1], q[0], q[3], q[2]], tc, (d + be) / 2.4, L / 2.4); K.mad.quad(s > 0 ? [[0, h + up - 0.02, d / 2 + be + 0.01], [0, h + up - 0.16, d / 2 + be + 0.01], [s * a, y0 - 0.14, d / 2 + be + 0.01], [s * a, y0, d / 2 + be + 0.01]] : [[s * a, y0, d / 2 + be + 0.01], [s * a, y0 - 0.14, d / 2 + be + 0.01], [0, h + up - 0.16, d / 2 + be + 0.01], [0, h + up - 0.02, d / 2 + be + 0.01]], "#8a5c3c"); }
    K.par.quad([[-w / 2, h, d / 2], [w / 2, h, d / 2], [0, h + up, d / 2]], cor, w / tl, up / tl); }
  else { // uma água, beiral para a frente
    const y1 = h + up, zf = d / 2 + be * 1.3, y0 = h - (be * 1.3 * up) / d; K.tel.quad([[-w / 2 - be, y0, zf], [w / 2 + be, y0, zf], [w / 2 + be, y1, -d / 2], [-w / 2 - be, y1, -d / 2]], tc, (w + 2 * be) / 2.4, Math.hypot(d, up) / 2.4); for (const s of [-1, 1]) K.par.quad(s > 0 ? [[(s * w) / 2, h, d / 2], [(s * w) / 2, h, -d / 2], [(s * w) / 2, y1, -d / 2]] : [[(s * w) / 2, h, -d / 2], [(s * w) / 2, h, d / 2], [(s * w) / 2, y1, -d / 2]], cor, d / tl, up / tl); K.mad.caixa(0, y0 - 0.13, zf - 0.05, w + 2 * be, 0.13, 0.1, "#8a5c3c"); }
  // chaminé
  if (tp !== "torre" && r(5) > 0.45) { const cx = (r(6) > 0.5 ? 1 : -1) * w * 0.28; K.par.caixa(cx, h, -d * 0.12, 0.34, up + 0.5, 0.34, "#f0dcc4", tl); K.tel.caixa(cx, h + up + 0.5, -d * 0.12, 0.46, 0.1, 0.46, tc, 2); _v.set(cx, h + up + 0.66, -d * 0.12).applyMatrix4(K.par.M); K.cham.push([_v.x, _v.y, _v.z]); }
  // janelas da frente e dos lados
  const jan = (jx: number, jy: number, face: 0 | 1 | -1, jw: number, jh: number, i: number) => {
    const ac = r(20 + i) < (o.luz ?? 0.55), M = ac ? K.acesa : K.escura, e = 0.02, p = (a: number, b: number, c: number): V3 => (face === 0 ? [a, b, d / 2 + c] : [face * (w / 2 + c), b, -face * a]);
    M.quad([p(jx - jw / 2, jy, e), p(jx + jw / 2, jy, e), p(jx + jw / 2, jy + jh, e), p(jx - jw / 2, jy + jh, e)], ac ? ["#ffffff", "#ffe2b0", "#ffd090"][i % 3] : "#ffffff");
    if (face === 0) { K.par.caixa(jx, jy - 0.09, d / 2 + 0.05, jw + 0.2, 0.09, 0.14, "#fff6e4", tl); if (o.ripas !== false && r(40 + i) > 0.45) for (const s of [-1, 1]) K.mad.caixa(jx + s * (jw * 0.75 + 0.03), jy, d / 2 + 0.03, jw * 0.46, jh, 0.05, ["#b07a4c", "#7a8a6a", "#a06a50"][Math.floor(r(60 + sem) * 3)]); else K.par.caixa(jx, jy + jh, d / 2 + 0.04, jw + 0.16, 0.12, 0.1, "#fff6e4", tl); }
    if (ac && !(tp === "torre" && face !== 0)) { /* a janela do lado da torre fica de perfil: o halo dela sobrava solto no céu */ _v.set(...p(jx, jy + jh / 2, 0.3)).applyMatrix4(K.par.M); K.halos.push(_v.x, _v.y, _v.z); }
  };
  const nC = Math.max(1, Math.round(w / 1.15)), nL = Math.max(1, Math.floor(h / 1.35)); let i = 0; const js = o.jan ?? 1;
  if (tp === "torre") { for (const f of [0, 1, -1] as const) for (const s of [-1, 1]) jan(s * w * 0.18, h - 1.25, f, w * 0.2, 0.78, i++); jan(0, h * 0.4, 0, 0.26, 0.5, i++); }
  else { for (let a = 0; a < nL; a++) for (let b = 0; b < nC; b++) { if (r(80 + i) < 0.18) { i++; continue; } jan(-w / 2 + ((b + 0.5) * w) / nC + (r(90 + i) - 0.5) * 0.16, 0.5 + a * 1.3 + (r(95 + i) - 0.5) * 0.14, 0, 0.42 * js, 0.62 * js, i); i++; } for (const f of [1, -1] as const) if (r(110 + f) > 0.4) jan(0, h * 0.5, f, 0.4 * js, 0.6 * js, i++); }
  if (o.arco) { // arco de apoio embaixo da casa (a parede "pendurada" na pedra)
    const n = 9, R = w * 0.3, yb = -base * 0.72; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI; K.escura.quad([[0, yb, d / 2 + 0.03], [Math.cos(a) * R, yb + Math.sin(a) * R * 1.3, d / 2 + 0.03], [Math.cos(b) * R, yb + Math.sin(b) * R * 1.3, d / 2 + 0.03]], "#ffffff"); const m = (a + b) / 2; K.par.em(0, 0, 0); K.par.M.copy(K.tel.M); const q = (A: number, k2: number): V3 => [Math.cos(A) * R * k2, yb + Math.sin(A) * R * 1.3 * k2, d / 2 + 0.07]; K.par.quad([q(a, 1), q(a, 1.22), q(b, 1.22), q(b, 1)], m % 0.5 > 0.25 ? "#fff4de" : "#ead2b2", 0.2, 0.2); }
    K.escura.quad([[-R, -base, d / 2 + 0.03], [R, -base, d / 2 + 0.03], [R, yb, d / 2 + 0.03], [-R, yb, d / 2 + 0.03]], "#ffffff");
  }
};
/** monta o kit na cena; `luz(k)` acende as janelas (0 = dia, 1 = noite) */
export const montaKit = (K: Kit, pedra = "longe", tamHalo = 2.2) => {
  const g = new THREE.Group(), jm = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), pm = pedraMat(pedra, { relevo: 0.8 }), tm = lamb({ map: telhaTex() });
  const ac = K.acesa.mesh(jm, false); g.add(K.par.mesh(pm), K.tel.mesh(tm), K.mad.mesh(lamb({ color: "#ffffff" })), ac, K.escura.mesh(lamb({ color: "#3a2a26" }), false));
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(K.halos, 3)); const hm = new THREE.PointsMaterial({ map: brilhoTex(), color: "#ff9a3c", size: tamHalo, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), hp = new THREE.Points(hg, hm); hp.layers.set(NOINK); hp.renderOrder = 1.5; hp.frustumCulled = false; g.add(hp);
  return { g, pm, tm, luz: (k: number) => { jm.color.setRGB(0.2 + 2.1 * k, 0.13 + 1.17 * k, 0.1 + 0.42 * k); hp.visible = k > 0.02; hm.opacity = 0.42 * k; } };
};

// ---------------- céu
export type CeuLook = { top: string; hor: string; low: string; sol?: V3; solCor?: string; solK?: number; estrelas?: number; nuvem?: number; nuvCor?: string; nuvSom?: string; /** cobertura extra de nuvem (0 a 0,15) */ cob?: number };
export class Ceu {
  m: THREE.Mesh; private u: Record<string, THREE.IUniform>;
  constructor(R = 480) {
    this.u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 0.2, -1) }, solCor: { value: new THREE.Color() }, solK: { value: 0 }, est: { value: 0 }, nuv: { value: 0 }, cob: { value: 0 }, nc: { value: new THREE.Color() }, ns: { value: new THREE.Color() }, uT: { value: 0 } };
    const mt = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false, uniforms: this.u,
      vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform vec3 top, hor, low, sol, solCor, nc, ns; uniform float solK, est, nuv, cob, uT; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y); }
      float vg(vec2 p){ return 0.5+0.70*(vn(p)+vn(mat2(0.73,0.68,-0.68,0.73)*p*1.07+17.3)-1.0); }
      float fb(vec2 p){ mat2 g=mat2(0.80,0.60,-0.60,0.80); vec2 a=g*p*2.1+3.7, b=g*a*2.05+8.1; return vg(p)*0.54+vg(a)*0.29+vg(b)*0.17; }
      void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y*1.55,0.0,1.0),0.7)) : mix(hor, low, clamp(-y*5.0,0.0,1.0));
        float s = max(dot(d, normalize(sol)),0.0); c += solCor*solK*(pow(s,6.0)*0.35+pow(s,40.0)*0.5+smoothstep(0.9988,0.9994,s)*1.4);
        if (est > 0.01 && y > 0.01) { for (int k=0;k<3;k++){ float q = k==0 ? 260.0 : k==1 ? 120.0 : 46.0; vec3 g3 = floor(d*q); float r = h(g3+float(k)*7.0); vec3 f = fract(d*q)-0.5; float l = length(f), w = smoothstep(k==2?0.20:0.42,0.03,l); c += vec3(1.0,0.96,0.86)*step(k==0?0.982:k==1?0.988:0.986, r)*w*(k==0?0.8:k==1?1.3:1.9)*(0.65+0.35*sin(uT*3.2+r*900.0))*smoothstep(0.02,0.16,y)*est; if (k==2) c += vec3(0.7,0.8,1.0)*step(0.986,r)*est*0.5*(smoothstep(0.03,0.0,abs(f.x)+abs(f.y)*0.25*0.3)*0.0+smoothstep(0.5,0.0,l)*0.25); }
          float vl = fb(vec2(d.x*3.0+d.y*2.0, d.y*5.0-d.x*2.4)*1.6); c += vec3(0.20,0.26,0.52)*smoothstep(0.42,0.75,vl)*est*0.55*smoothstep(0.05,0.3,y); }
        if (nuv > 0.01) { vec2 cu = vec2(atan(d.x,-d.z)*2.6+uT*0.012, y*7.5); float n = fb(cu*1.25), n2 = fb(cu*1.25+vec2(0.05,0.16)); float a = smoothstep(0.50-cob,0.66-cob,n)*nuv*smoothstep(0.0,0.09,y)*(1.0-smoothstep(0.55,0.95,y)); vec3 cc = mix(ns, nc, clamp(0.55+(n-n2)*5.0,0.0,1.0)); c = mix(c, cc, a*0.9); }
        gl_FragColor = vec4(c,1.0); }` });
    this.m = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24), mt); this.m.layers.set(NOINK); this.m.renderOrder = -10; this.m.frustumCulled = false;
  }
  look(o: CeuLook) { const u = this.u; for (const k of ["top", "hor", "low"] as const) (u[k].value as THREE.Color).set(o[k]); (u.sol.value as THREE.Vector3).set(...(o.sol ?? [0, 0.3, -1])); (u.solCor.value as THREE.Color).set(o.solCor ?? "#ffffff"); u.solK.value = o.solK ?? 0; u.est.value = o.estrelas ?? 0; u.nuv.value = o.nuvem ?? 0; u.cob.value = o.cob ?? 0; (u.nc.value as THREE.Color).set(o.nuvCor ?? "#ffffff"); (u.ns.value as THREE.Color).set(o.nuvSom ?? "#9aa8d0"); }
  t(t: number) { this.u.uT.value = t; }
}
/** serra recortada no horizonte: faixa com degradê (crista clara, pé na névoa); a cor muda por `cor()` */
export const serra = (z: number, x0: number, x1: number, y0: number, alt: (x: number) => number, sem: number) => {
  const N = 90, P: number[] = [], C: number[] = [], I: number[] = []; for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N, h = alt(x) + (fbm(x * 0.05 + sem, sem * 3.1, 5) - 0.5) * alt(x) * 0.7; P.push(x, y0, z, x, y0 + h * 0.55, z, x, y0 + h, z); C.push(1, 0, 0, 0.45, 0, 0, 0, 0, 0); if (i < N) { const b = i * 3; I.push(b, b + 3, b + 4, b, b + 4, b + 1, b + 1, b + 4, b + 5, b + 1, b + 5, b + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { a: { value: new THREE.Color("#7488c0") }, b: { value: new THREE.Color("#c0cce8") }, neve: { value: 0 } }, vertexShader: "attribute vec3 color; varying float k; varying vec3 p; void main(){ k = color.r; p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 a, b; uniform float neve; varying float k; varying vec3 p; float h(vec2 q){ return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float r = n(p.xy*0.22)*0.6+n(p.xy*0.7)*0.4; vec3 c = mix(a, b, clamp(k*1.1,0.0,1.0)); c *= 0.86+0.3*r; c = mix(c, vec3(0.94,0.96,1.0)*mix(vec3(1.0),b,0.35), neve*smoothstep(0.30,0.02,k+(r-0.5)*0.35)); gl_FragColor = vec4(c,1.0); }" });
  const o = new THREE.Mesh(g, m); o.layers.set(NOINK); o.renderOrder = -5; o.frustumCulled = false;
  return { o, cor: (a: string, b: string, neve = 0) => { (m.uniforms.a.value as THREE.Color).set(a); (m.uniforms.b.value as THREE.Color).set(b); m.uniforms.neve.value = neve; } };
};

// ---------------- fogo: línguas pintadas + halo; deita com o vento
export const fogoTex = (k: number) => ctex("boiFogo" + k, 256, 512, (g, r) => {
  g.clearRect(0, 0, 256, 512); g.lineJoin = "round";
  const lin = (esc: number, cor: string, bl: number) => { g.save(); g.filter = `blur(${bl}px)`; g.translate(128, 484); g.scale(esc, esc); g.fillStyle = cor; g.beginPath(); g.moveTo(0, 8); const n = 5, W = 92, pts: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = i / n, x = -W + 2 * W * a, t = 1 - Math.pow(Math.abs(a - 0.5) * 2, 1.4); pts.push([x * (1 - 0.55 * t), -(110 + 330 * t * (i === 2 || i === 3 ? 1 : 0.7) * (0.8 + 0.35 * rnd(k * 9 + i)))]); } g.bezierCurveTo(-60, 8, -112, -40, -W, -104); for (let i = 0; i <= n; i++) { const [x, y] = pts[i], v = i < n ? (pts[i][0] + pts[i + 1][0]) / 2 : W; g.quadraticCurveTo(x - 16, y * 0.62, x + (rnd(k + i * 3) - 0.5) * 26, y); if (i < n) g.quadraticCurveTo(x + 14, y * 0.6, v, -120 - 70 * rnd(k * 5 + i)); } g.quadraticCurveTo(W + 12, -120, W, -96); g.bezierCurveTo(104, -34, 56, 8, 0, 8); g.fill(); g.restore(); };
  lin(1, "rgba(255,84,10,0.72)", 9); lin(0.84, "rgba(255,132,22,0.92)", 5); lin(0.64, "rgba(255,196,60,1)", 5); lin(0.42, "rgba(255,244,190,1)", 6); for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(255,170,60,0.9)"; g.beginPath(); g.arc(128 + U(r, -40, 40), U(r, 10, 110), U(r, 2, 5), 0, TAU); g.fill(); }
});
const PF = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), PQ = new THREE.PlaneGeometry(1, 1);
export class Fogo {
  g = new THREE.Group(); private l: THREE.Mesh[] = []; private h: THREE.Mesh; private fg: THREE.Points; private fp: THREE.BufferAttribute;
  constructor(public alt = 0.42, private halo = 0.5, private haloT = 2.4) {
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(PF, new THREE.MeshBasicMaterial({ map: fogoTex(k), transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: k ? 0.8 : 1, blending: k ? THREE.AdditiveBlending : THREE.NormalBlending, color: new THREE.Color(k ? 0.9 : 1.7, k ? 0.62 : 1.35, k ? 0.34 : 0.95), side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 2.2 + k * 0.1; this.l.push(m); this.g.add(m); }
    this.h = new THREE.Mesh(PQ, new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ff8c30", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.h.layers.set(NOINK); this.h.renderOrder = 2; this.g.add(this.h);
    const bg = new THREE.BufferGeometry(); this.fp = new THREE.Float32BufferAttribute(new Float32Array(9 * 3), 3); bg.setAttribute("position", this.fp); this.fg = new THREE.Points(bg, new THREE.PointsMaterial({ map: brilhoTex(), color: new THREE.Color(2.4, 1.1, 0.35), size: 0.03, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.fg.layers.set(NOINK); this.fg.frustumCulled = false; this.fg.renderOrder = 2.6; this.g.add(this.fg);
  }
  /** vento: -1..1 (deita na horizontal da tela); devolve o fator de brilho */
  update(t: number, cam: THREE.Camera, s = 1, vento = 0, f = 1) {
    const A = this.alt * f, w = Math.abs(vento), k = (1 + 0.09 * Math.sin(t * 19 + s) + 0.06 * Math.sin(t * 31 + s * 2.3)) * f; this.l.forEach((m, i) => { const q = Math.floor(t * 12 + s * 3 + i * 0.7); encara(m, cam); m.rotateZ(-vento * (1.0 + 0.12 * Math.sin(t * 27 + i)) + 0.09 * Math.sin(t * 9 + s + i * 2)); const sx = (rnd(q + i * 7) > 0.5 ? 1 : -1) * A * (0.62 + 0.1 * rnd(q + i)) * (1 - 0.25 * w); m.scale.set(sx, A * (1.06 + 0.16 * Math.sin(t * 13 + s * 1.7 + i * 2.1) - i * 0.12) * (1 - 0.3 * w), 1); });
    encara(this.h, cam); this.h.position.y = A * 0.4; this.h.scale.setScalar(this.haloT * this.alt * 2.4); (this.h.material as THREE.MeshBasicMaterial).opacity = this.halo * k;
    for (let i = 0; i < 9; i++) { const u = (t * (0.7 + 0.4 * rnd(i + s)) + rnd(i * 3 + s)) % 1; this.fp.setXYZ(i, (rnd(i + s * 5) - 0.5) * A * 0.5 + 0.12 * A * Math.sin(u * 9 + i) + vento * u * A * 1.8, A * (0.5 + u * (1.7 - w)), (rnd(i + 8) - 0.5) * 0.1); } this.fp.needsUpdate = true; (this.fg.material as THREE.PointsMaterial).size = 0.1 * this.alt * (f > 0.05 ? 1 : 0.0001);
    this.g.visible = f > 0.02; return k;
  }
}
/** tocha de parede: cabo de madeira com cinta de ferro, saindo da parede; fogo na ponta. Origem no gancho */
export const tochaParede = (alt = 0.4, halo = 0.5, haloT = 2.4) => {
  const g = new THREE.Group(), pau = lamb({ map: tabuaTex(), color: "#b58a62" }), fe = lamb({ color: "#3c3a42" }), M = (ge: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const h = new THREE.Group(); h.rotation.x = 0.32; h.add(M(new THREE.CylinderGeometry(0.036, 0.022, 0.62, 9), pau, 0, 0.12, 0), M(new THREE.CylinderGeometry(0.066, 0.04, 0.15, 10), lamb({ color: "#5a3c2c" }), 0, 0.46, 0), M(new THREE.TorusGeometry(0.06, 0.01, 6, 16).rotateX(Math.PI / 2), fe, 0, 0.5, 0), M(new THREE.TorusGeometry(0.046, 0.01, 6, 16).rotateX(Math.PI / 2), fe, 0, 0.4, 0));
  g.add(h, M(new THREE.TorusGeometry(0.045, 0.012, 6, 14).rotateX(Math.PI / 2), fe, 0, 0.12, 0.05), M(new THREE.BoxGeometry(0.09, 0.2, 0.03), fe, 0, 0.1, -0.03)); const f = new Fogo(alt, halo, haloT); f.g.position.set(0, 0.5, 0.165); g.add(f.g); return { g, f };
};
/** velas: cera instanciada (com escorrido) + chamas que viram para a câmera e deitam no vento */
export class Velas {
  g = new THREE.Group(); private ch: THREE.InstancedMesh; private ha: THREE.InstancedMesh; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private z = new THREE.Vector3(0, 0, 1);
  /** v: [x, y do pé, z, altura, raio] */
  constructor(private v: number[][], halo = 0.34, private tam = 1) {
    const cg = latheG([[0, 0], [1.25, 0], [1.32, 0.02], [1.05, 0.07], [1, 0.1], [1.0, 0.86], [1.06, 0.9], [0.98, 0.97], [0.8, 1], [0.5, 0.965], [0, 0.95]], 12), im = new THREE.InstancedMesh(cg, lamb({ color: "#f6e9c8", emissive: "#ff9c40", emissiveIntensity: 0.42 }), v.length), pv = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 5), lamb({ color: "#2a1c18" }), v.length), c = new THREE.Color();
    const pi = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), im.material as THREE.Material, v.length * 3); v.forEach(([x, y, z, h, r], i) => { im.setMatrixAt(i, this.M.compose(new THREE.Vector3(x, y, z), this.q.identity(), new THREE.Vector3(r, h, r))); im.setColorAt(i, c.set(["#ffffff", "#fff0d8", "#ffe6c4"][i % 3])); pv.setMatrixAt(i, this.M.compose(new THREE.Vector3(x, y + h + 0.008, z), this.q, new THREE.Vector3(1, 1, 1))); for (let k = 0; k < 3; k++) { const a = rnd(i * 5 + k) * TAU, l = 0.14 + 0.3 * rnd(i + k * 7); pi.setMatrixAt(i * 3 + k, this.M.compose(new THREE.Vector3(x + Math.cos(a) * r * 0.98, y + h * (0.94 - l * 0.55), z + Math.sin(a) * r * 0.98), this.q, new THREE.Vector3(r * 0.2, h * l * 0.55, r * 0.2))); } });
    im.castShadow = im.receiveShadow = true; for (const o of [im, pv, pi]) { o.frustumCulled = false; this.g.add(o); } pi.layers.set(NOINK);
    const ad = (map: THREE.Texture, cor: THREE.Color | string, op: number, ord: number) => { const o = new THREE.InstancedMesh(ord > 2.3 ? PF : PQ, new THREE.MeshBasicMaterial({ map, color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide }), v.length); o.layers.set(NOINK); o.renderOrder = ord; o.frustumCulled = false; this.g.add(o); return o; };
    this.ha = ad(haloTex(), "#ff9a3c", halo, 2.3); this.ch = ad(gotaTex(), new THREE.Color(2.0, 1.6, 1.1), 1, 2.4);
  }
  update(t: number, cam: THREE.Camera, vento = 0, f = 1) {
    this.v.forEach(([x, y, z, h, r], i) => { const T = this.tam * (0.7 + r * 14), k = f * (1 + 0.1 * Math.sin(t * 21 + i * 1.7) + 0.07 * Math.sin(t * 33 + i * 2.9)), w = Math.abs(vento); this.q.setFromAxisAngle(this.z, -vento * (1.15 + 0.15 * Math.sin(t * 30 + i))).premultiply(cam.quaternion); this.ch.setMatrixAt(i, this.M.compose(_v.set(x, y + h + 0.004, z), this.q, _a.set(0.042 * T * k, 0.105 * T * k * (1 - 0.35 * w), 1))); this.ha.setMatrixAt(i, this.M.compose(_v.set(x, y + h + 0.05 * T, z), cam.quaternion, _a.setScalar(0.85 * T * k * (1 - 0.4 * w)))); });
    this.ch.instanceMatrix.needsUpdate = this.ha.instanceMatrix.needsUpdate = true;
  }
}
const gotaTex = () => ctex("boiGota", 128, 256, (g) => { g.clearRect(0, 0, 128, 256); for (const [k, cor, bl] of [[1, "rgba(255,110,24,0.85)", 6], [0.78, "rgba(255,186,64,0.95)", 5], [0.46, "rgba(255,250,220,1)", 4]] as [number, string, number][]) { g.save(); g.filter = `blur(${bl}px)`; g.translate(64, 244); g.scale(k, k); g.fillStyle = cor; g.beginPath(); g.moveTo(3, -226); g.bezierCurveTo(12, -160, 50, -112, 44, -50); g.bezierCurveTo(40, -12, 22, 0, 0, 0); g.bezierCurveTo(-24, 0, -44, -14, -44, -54); g.bezierCurveTo(-44, -104, -10, -150, 3, -226); g.fill(); g.restore(); } });

// ---------------- vento: folha e capim no desenho da placa, pano refeito a cada quadro
/** relógio do vento (s): cada cenário acerta no começo do update */
export const VENTO = { value: 0 };
/** malha instanciada que balança. capim: `amp` = quanto a ponta anda (fração da altura), base parada; folha: `amp` em metros, a folha inteira treme.
 *  Use só em coisa fora da camada da tinta (NOINK), senão o contorno fica para trás. */
export const balanca = <T extends THREE.Material>(m: T, amp: number, folha = false): T => {
  const a = { value: amp }; m.onBeforeCompile = (s) => { s.uniforms.uVento = VENTO; s.uniforms.uAmp = a; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uVento, uAmp;").replace("#include <begin_vertex>", `#include <begin_vertex>
    { vec3 o = instanceMatrix[3].xyz; mat3 im = mat3(instanceMatrix); float e = max(length(im[0]), 1e-5), f = uVento * 1.7 - o.x * 1.3 + o.z * 0.7, b = 0.62 * sin(f) + 0.26 * sin(f * 2.37 + o.x * 6.1 + o.y * 2.0) + 0.22;
      vec3 d = transpose(im) * vec3(1.0, 0.0, 0.35) / e; ${folha ? "float u = uAmp / e; transformed += d * u * b + vec3(0.0, 0.0, position.y * 0.34 * sin(uVento * 3.1 + o.x * 17.0 + o.y * 11.0));" : "transformed += d * uAmp * b * position.y * position.y;"} }`); };
  m.customProgramCacheKey = () => "boiVento" + (folha ? 1 : 0); return m;
};
/** pano pendurado pela borda de cima (roupa no varal, estandarte, cortina); a figura vem pintada, com contorno, num fundo transparente */
export class Pano {
  m: THREE.Mesh; private b: Float32Array;
  constructor(private w: number, private h: number, mat: THREE.Material, private sem = 0, nx = 7, ny = 8) { const g = new THREE.PlaneGeometry(w, h, nx, ny).translate(0, -h / 2, 0); this.b = Float32Array.from(g.attributes.position.array); this.m = new THREE.Mesh(g, mat); this.m.castShadow = this.m.receiveShadow = true; this.m.layers.set(NOINK); }
  update(t: number, f = 1) { const p = this.m.geometry.attributes.position as THREE.BufferAttribute, B = this.b, h = this.h, s = this.sem; for (let i = 0; i < p.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], k = Math.pow(Math.max(0, -y / h), 1.35); p.setXYZ(i, x + f * h * 0.05 * k * Math.sin(t * 1.5 + s) - Math.abs(f) * 0.05 * x * k, y + 0.03 * h * f * k * Math.abs(Math.sin(t * 1.5 + s)), f * h * k * (0.1 * Math.sin(t * 2.3 + s + (x / this.w) * 3.4) + 0.045 * Math.sin(t * 4.1 + s * 2 + (x / this.w) * 7 - (y / h) * 3) + 0.05) + 0.012 * Math.sin((x / this.w) * 19 + s)); } p.needsUpdate = true; this.m.geometry.computeVertexNormals(); }
}
/** poeira que flutua devagar e acende na luz: caixa (x0,y0,z0)-(x1,y1,z1) */
export class Poeira {
  p: THREE.Points; private a: THREE.BufferAttribute; private c: THREE.BufferAttribute; private k = new THREE.Color();
  constructor(private n: number, private b: number[], tam: number, cor: string) { this.k.set(cor); const g = new THREE.BufferGeometry(); this.a = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3); this.c = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute("position", this.a); g.setAttribute("color", this.c); this.p = new THREE.Points(g, new THREE.PointsMaterial({ map: brilhoTex(), size: tam, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.p.layers.set(NOINK); this.p.frustumCulled = false; this.p.renderOrder = 1.7; }
  update(t: number, op = 1, sobe = 0.035, cam?: THREE.Camera) { const c0 = cam?.position, [x0, y0, z0, x1, y1, z1] = this.b, H = y1 - y0; for (let i = 0; i < this.n; i++) { const u = rnd(i + 0.61), y = (((u * H + t * sobe * (0.4 + rnd(i + 0.2))) % H) + H) % H, q = op * (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + 1.3 * rnd(i + 0.44)) + i * 2.1), 2)) * Math.min(1, (y / H) * 6, (1 - y / H) * 6), X = x0 + (x1 - x0) * rnd(i + 0.13) + 0.13 * Math.sin(t * 0.55 + i * 1.7), Y = y0 + y + 0.05 * Math.sin(t * 0.8 + i), Z = z0 + (z1 - z0) * rnd(i + 0.87) + 0.1 * Math.cos(t * 0.47 + i * 2.3), p = c0 ? q * Math.min(1, Math.max(0, (Math.hypot(X - c0.x, Y - c0.y, Z - c0.z) - 0.9) / 0.7)) : q; /* some perto da lente */ this.a.setXYZ(i, X, Y, Z); this.c.setXYZ(i, this.k.r * p, this.k.g * p, this.k.b * p); } this.a.needsUpdate = this.c.needsUpdate = true; }
}

// ---------------- pedra solta, mato, neve
export type Pt = { p: V3; s: V3 | number; ry?: number; cor?: string; rx?: number; rz?: number };
export const instancia = (geo: THREE.BufferGeometry, mat: THREE.Material, l: Pt[], sombra = true) => {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, l.length)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); im.count = l.length;
  l.forEach((o, i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(...o.p), q.setFromEuler(e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, "YXZ")), typeof o.s === "number" ? new THREE.Vector3(o.s, o.s, o.s) : new THREE.Vector3(...o.s))); im.setColorAt(i, c.set(o.cor ?? "#ffffff")); });
  im.castShadow = im.receiveShadow = sombra; im.frustumCulled = false; return im;
};
/** bola deformada (raio ~1): pedra (nit = facetada) ou touceira */
export const bolota = (sem: number, amp: number, det = 2, esc: V3 = [1, 1, 1]) => {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); const k = 1 + (fbm(_v.x * 1.6 + sem + 9, _v.y * 1.6 + _v.z * 1.3 + sem * 2 + 9, 3) - 0.5) * 2 * amp; p.setXYZ(i, _v.x * k * esc[0], _v.y * k * esc[1], _v.z * k * esc[2]); }
  g.computeVertexNormals(); if (det > 1) { const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); _v.set(_v.x / esc[0], _v.y / esc[1], _v.z / esc[2]).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); } } const u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + p.getZ(i) * 0.6) * 0.5, p.getY(i) * 0.5 + p.getZ(i) * 0.25); return g;
};
export const PEDRAS = ["#ffffff", "#e8dccc", "#d8ccc0", "#f2e4d0"];
export const pedregulhos = (l: Pt[], mat: THREE.Material) => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) g.add(instancia(bolota(k * 3 + 1, 0.5, 1, [1, 0.72, 0.9]), mat, l.filter((_, i) => i % 3 === k))); return g; };
/** folhagem pintada em bolinhas */
export const matoTex = (key: string, cs: string[]) => ctex("boiMato" + key, 256, 256, (g, r) => { g.fillStyle = cs[0]; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { const x = r() * 256, y = r() * 256, s = U(r, 5, 13), a = r() * TAU, c = cs[1 + Math.floor(r() * (cs.length - 1))]; for (const dx of [0, 256, -256]) for (const dy of [0, 256, -256]) { if (x + dx < -14 || x + dx > 270 || y + dy < -14 || y + dy > 270) continue; g.fillStyle = "rgba(14,22,14,0.4)"; g.beginPath(); g.ellipse(x + dx + 1.5, y + dy + 2.5, s, s * 0.55, a, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.5, a, 0, TAU); g.fill(); } } });
export const VERDE = ["#2e4424", "#4c6c34", "#5e8040", "#3c5a2c", "#74924c", "#566e3a"], OLIVA = ["#46523a", "#6c7a50", "#8a9668", "#58684a", "#a0a878"], CIP = ["#1e3424", "#2c4c30", "#385c38", "#24402a", "#466a40"];
export const moitas = (l: Pt[], key = "v", cs = VERDE) => instancia(bolota(5, 0.4, 2, [1, 0.8, 1]), lamb({ map: matoTex(key, cs) }), l);
export const cipreste = (() => { let c: THREE.BufferGeometry | null = null; return () => { if (!c) { c = latheG([[0.001, 0], [0.16, 0.02], [0.3, 0.12], [0.36, 0.28], [0.33, 0.5], [0.23, 0.74], [0.1, 0.92], [0.001, 1]], 14); const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.22 * (rnd(i * 1.3) - 0.5) + 0.1 * Math.sin(p.getY(i) * 24); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.computeVertexNormals(); } return c; }; })();
export const ciprestes = (l: Pt[]) => instancia(cipreste(), lamb({ map: (() => { const t = matoTex("cip", CIP).clone(); t.repeat.set(2, 3); t.needsUpdate = true; return t; })() }), l);
/** touceira de capim: 7 lâminas dobradas (base na origem, altura ~1) */
export const capim = (l: Pt[], cor = "#ffffff") => {
  const P: number[] = [], C: number[] = [], N: number[] = []; for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + rnd(k) * 0.8, L = 0.6 + 0.5 * rnd(k + 3), w = 0.05, i = 0.18 + 0.5 * rnd(k + 7), dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w, m = [dx * i * 0.35 * L, 0.6 * L, dz * i * 0.35 * L], t = [dx * i * L, L * (1 - i * 0.2), dz * i * L], b = [dx * 0.05, 0, dz * 0.05]; const v = (q: number[], s: number, c: number) => { P.push(q[0] + px * s, q[1], q[2] + pz * s); C.push(c, c, c); N.push(0, 1, 0); }; v(b, -1, 0.45); v(b, 1, 0.45); v(m, 0.8, 0.85); v(b, -1, 0.45); v(m, 0.8, 0.85); v(m, -0.8, 0.85); v(m, -0.8, 0.85); v(m, 0.8, 0.85); v(t, 0, 1.15); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); const o = instancia(g, balanca(lamb({ color: cor, vertexColors: true, side: THREE.DoubleSide }), 0.16), l, false); o.receiveShadow = true; o.layers.set(NOINK); return o;
};
/** neve ou geada fininha caindo dentro de uma caixa (x0,y0,z0)-(x1,y1,z1) */
export class Neve {
  p: THREE.Points; private a: THREE.BufferAttribute;
  constructor(private n: number, private b: number[], tam = 0.03, op = 0.85) { const g = new THREE.BufferGeometry(); this.a = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute("position", this.a); this.p = new THREE.Points(g, new THREE.PointsMaterial({ map: brilhoTex(), color: "#eaf0ff", size: tam, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false })); this.p.layers.set(NOINK); this.p.frustumCulled = false; this.p.renderOrder = 1.6; }
  update(t: number, vento = 0.12) { const [x0, y0, z0, x1, y1, z1] = this.b, W = x1 - x0, H = y1 - y0, m = (a: number, b: number) => ((a % b) + b) % b; for (let i = 0; i < this.n; i++) { const v = 0.35 + 0.35 * rnd(i + 0.3), y = m(rnd(i + 0.7) * H - t * v, H); this.a.setXYZ(i, x0 + m(rnd(i) * W + t * vento * (0.6 + v) + 0.15 * Math.sin(t * 1.3 + i), W), y0 + y, z0 + rnd(i + 0.9) * (z1 - z0) + 0.1 * Math.sin(t + i * 2)); } this.a.needsUpdate = true; }
}
/** clarão somado, virado para a câmera por quem chama (encara) */
export const clarao = (cor: string, op: number, s: number, suave = true) => { const m = new THREE.Mesh(PQ, new THREE.MeshBasicMaterial({ map: suave ? haloTex() : brilhoTex(), color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); m.scale.set(s, s, 1); m.layers.set(NOINK); m.renderOrder = 2; return m; };
/** palhas soltas em 3D, instanciadas */
export const palhas = (l: Pt[], cor = "#ffffff") => { const g = new THREE.CylinderGeometry(0.0042, 0.0032, 1, 4, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.09 * (p.getY(i) * p.getY(i)) * 2); g.computeVertexNormals(); const o = instancia(g, lamb({ color: cor, emissive: "#6a4614", emissiveIntensity: 0.25 }), l); o.layers.set(NOINK); return o; };
export const PALHAS = ["#f4d888", "#e6c066", "#fbe8ac", "#cfa24c", "#dcb45c"];
