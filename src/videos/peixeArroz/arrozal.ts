// O ARROZAL cortado feito aquário. Água e fazenda são as das carpas (cen_agua, cen_beira); lama com valeta, pés de arroz e barranco são daqui.
// Fileiras de arroz em ROWS; a RUA de água (z -0,6) fica sem planta nenhuma: é o caminho dos peixes.
import * as THREE from "three";
import { NOINK, Pt, TAU, U, ctex, instancia, lamb, mesh, rep, rnd, encara } from "../mundoBoi/pedra";
import { AG, Bolhas, CA, CB, Frente, Poeirinha, Superficie, anel, corDe, raios, subagua } from "../carpas/cen_agua";
import { barroTex, corteTex, lamaTex, plantas } from "../carpas/cen_fundo";
import { Beira } from "../carpas/cen_beira";
import { China } from "../carpas/china";
import { BZ, CHAO, FUN, Luz, Plano, T, V3, VALA, VX0, VX1, cl, mix, ss } from "./contrato";

const INK = "#241526";
/** lâmina com contorno: linha que afina, de (x,y) por um meio até a ponta */
const lamina = (g: CanvasRenderingContext2D, a: number[], b: number[], c: number[], w: number, cor: string, luz: string) => {
  const N = 16, L: number[][] = [], R: number[][] = [], M: number[][] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], y = v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], dx = 2 * v * (b[0] - a[0]) + 2 * u * (c[0] - b[0]), dy = 2 * v * (b[1] - a[1]) + 2 * u * (c[1] - b[1]), m = Math.hypot(dx, dy) || 1, k = w * Math.pow(1 - u, 0.6) * (0.6 + 0.4 * Math.min(1, u * 4)); L.push([x - (dy / m) * k, y + (dx / m) * k]); R.push([x + (dy / m) * k, y - (dx / m) * k]); M.push([x, y]); }
  g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = cor; g.fill();
  g.beginPath(); M.slice(1, -3).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = 3; g.strokeStyle = luz; g.stroke();
};
/** pé de arroz inteiro: colmos retos até 68% da altura (linha d'água), folhas em arco e cachos dourados. k = variação; ouro = maduro */
const arrozTex = (k: number, ouro: boolean) => ctex(`arrozPe${k}${ouro ? "o" : ""}`, 768, 1536, (g, r) => {
  g.clearRect(0, 0, 768, 1536); g.lineJoin = g.lineCap = "round"; const Y = 1532, X = 384, W = 480; // W = altura da linha d'água
  const V = ouro ? ["#c9b23c", "#dcc652", "#b89a30", "#e6d46a"] : ["#4f9f32", "#6cb93e", "#3f8a2e", "#8ccc4c"], CO = ouro ? ["#d8c46a", "#c4ac4c", "#e6d688"] : ["#9ccc5c", "#7fb848", "#b8dc74"];
  // folhas de trás
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, q = U(r, 0.35, 1), x0 = X + s * U(r, 4, 34); lamina(g, [x0, W + U(r, 20, 120)], [x0 + s * 60 * q, U(r, 120, 200)], [X + s * (120 + 200 * q), U(r, 190, 400)], U(r, 11, 15), V[(i + k) % 4], "rgba(245,255,190,0.55)"); }
  // colmos
  const n = 8; for (let i = 0; i < n; i++) { const o = [0, 7, 1, 6, 2, 5, 3, 4][i], d = (o - 3.5) / 3.5, x0 = X + d * 26, x1 = X + d * 52 + U(r, -5, 5), y1 = U(r, 250, 420); for (const [w, c] of [[21, INK], [12, CO[(o + k) % 3]]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, Y); g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, 900, x1, y1); g.stroke(); } g.strokeStyle = "rgba(255,255,220,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - 3, Y); g.quadraticCurveTo(x0 - 3 + (x1 - x0) * 0.2, 900, x1 - 3, y1); g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; for (const y of [1290, 1020, 760]) { const yy = y + o * 13, u = (Y - yy) / (Y - y1), xx = x0 + (x1 - x0) * u * u; g.beginPath(); g.moveTo(xx - 7, yy); g.lineTo(xx + 7, yy); g.stroke(); } }
  // folhas da frente, para cima
  for (let i = 0; i < 9; i++) { const s = i % 2 ? -1 : 1, q = U(r, 0.1, 0.9), x0 = X + s * U(r, 2, 44); lamina(g, [x0, W + U(r, -20, 90)], [x0 + s * 30 * q, U(r, 90, 170)], [X + s * (30 + 210 * q), U(r, 30, 230)], U(r, 10, 14), V[(i * 3 + k) % 4], "rgba(245,255,190,0.6)"); }
  // cachos
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, q = 0.3 + 0.7 * r(), A = [X + s * 12 * i * 0.5, 330], B = [X + s * 40 * q, 20], C = [X + s * (90 + 120 * q), U(r, 150, 260)], P: number[][] = []; for (let j = 0; j <= 26; j++) { const u = j / 26, v = 1 - u; P.push([v * v * A[0] + 2 * v * u * B[0] + u * u * C[0], v * v * A[1] + 2 * v * u * B[1] + u * u * C[1]]); } g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); P.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.strokeStyle = "#b8a040"; g.lineWidth = 4; g.stroke();
    for (const [e, c] of [[4, INK], [0, ""]] as [number, string][]) P.slice(11).forEach((p, j) => { for (const l of [-1, 1]) { g.fillStyle = c || ["#ffd75a", "#f2b93a", "#ffe58a"][(j + i) % 3]; g.beginPath(); g.ellipse(p[0] + l * 9, p[1] + 7, 7 + e, 12 + e, -l * 0.35, 0, TAU); g.fill(); } }); }
});
/** cartão em pé, base em y 0, 1,56 m de altura */
const AH = 1.56, PE = new THREE.PlaneGeometry(0.78, AH, 1, 10).translate(0, AH / 2, 0);
const arroz = (l: Pt[], k: number, ouro: boolean, agua = true) => { const m = new THREE.MeshLambertMaterial({ map: arrozTex(k, ouro), alphaTest: 0.4, side: THREE.DoubleSide, emissive: ouro ? "#5a4408" : "#1c3408", emissiveIntensity: 0.5 }), o = instancia(PE, agua ? subagua(m, { caus: 0.35, balanca: 0.012 }) : m, l, false); o.layers.set(NOINK); return o; };

/** fileiras: z, passo em x, deslocamento, altura (as da frente mais baixas, para não tampar a gente da beira) */
const FILA: [number, number, number, number][] = [[-1.12, 0.6, 0.3, 0.93], [-1.72, 0.55, 0.05, 0.97], [-2.3, 0.6, 0.3, 1.0], [-2.85, 0.55, 0.1, 1.0]];
export const FRENTE_X = [-1.42, -0.62, 0.62, 1.28];
const forma = (x: number) => { const a = ss((x - VX0 + 0.12) / 0.24), b = ss((x - VX1 + 0.12) / 0.24); return a * (1 - b); };
export const chaoY = (x: number, z: number) => mix(FUN, VALA, forma(x)) + 0.018 * Math.sin(x * 7 + z * 3) * (1 - forma(x)) + 0.03 * Math.sin(x * 2.3 + z * 5) * cl(-z);
/** fora da valeta, com folga para as folhas */
const seco = (x: number) => x < VX0 - 0.22 || x > VX1 + 0.22;

export class Arrozal {
  root = new THREE.Group(); private beira = new Beira(); private terra = new THREE.Group(); private frenteA = new THREE.Group(); private verde = new THREE.Group(); private ouro = new THREE.Group();
  private sup: Superficie; private frente = new Frente(-7, 7); private rT = raios(-1.0, 0.3, 1.2); private rF = raios(-0.1, 0.07, 3.5); private bolhas: Bolhas; private po = new Poeirinha(90); private monte: THREE.Mesh;
  constructor() {
    const R = this.root, G = this.terra; this.beira.g.position.z = -1.0; (this.beira as unknown as { deque: THREE.Group }).deque.visible = false; G.add(this.beira.g);
    // lama, corte da frente e barranco de trás
    { const NX = 220, NZ = 14, P: number[] = [], Q: number[] = [], I: number[] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = -7 + (14 * i) / NX, z = (BZ - 0.1) * (j / NZ); P.push(x, chaoY(x, z), z); Q.push(x / 2.2, z / 2.2); if (i < NX && j < NZ) { const b = j * (NX + 1) + i; I.push(b, b + 1, b + NX + 2, b, b + NX + 2, b + NX + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, subagua(lamb({ map: lamaTex(), color: "#ffe9c8" }))); m.receiveShadow = true; m.layers.set(NOINK); G.add(m);
      const C: number[] = [], UV: number[] = [], J: number[] = [], E: number[] = [], K: number[] = []; for (let i = 0; i <= NX; i++) { const x = -7 + (14 * i) / NX, y = chaoY(x, 0); C.push(x, y, 0.02, x, y - 1.7, 0.02); UV.push(x / 7, 1, x / 7, 0); E.push(x, y + 0.02, 0.026, x, y - 0.014, 0.026); if (i < NX) { const b = i * 2; J.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); K.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
      const ct = rep(corteTex(), 1, 1); ct.wrapS = THREE.MirroredRepeatWrapping; const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(C, 3)); cg.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); cg.setIndex(J); cg.computeVertexNormals(); const cm = new THREE.Mesh(cg, lamb({ map: ct, side: THREE.DoubleSide })); cm.layers.set(NOINK); G.add(cm);
      const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(E, 3)); eg.setIndex(K); const em = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: "#3a2116", side: THREE.DoubleSide })); em.layers.set(NOINK); G.add(em); }
    { const b = mesh(new THREE.PlaneGeometry(14, 2.4), subagua(lamb({ map: rep(barroTex(), 5, 0.9) }), { caus: 0.4 }), 0, CHAO - 1.215, BZ + 0.04, false); b.rotation.x = -0.05; b.layers.set(NOINK); G.add(b); const t = mesh(new THREE.PlaneGeometry(14, 0.5).rotateX(-Math.PI / 2), lamb({ color: "#7fb53e" }), 0, CHAO - 0.022, BZ - 0.16, false); t.layers.set(NOINK); G.add(t); }
    // arroz
    const L: Pt[][] = [[], [], []]; let n = 0; for (const [z, p, d, h] of FILA) for (let x = -5.6 + d; x < 5.6; x += p) { n++; const X = x + 0.1 * (rnd(n) - 0.5); if (!seco(X)) continue; const y = chaoY(X, z) - 0.02; for (const [q, e] of [[0.25, 1], [-0.95, 0.94]]) L[n % 3].push({ p: [X, y, z + 0.03 * (q < 0 ? 1 : -1)], s: [h * e, h * e, h * e], ry: q + 0.3 * (rnd(n + 0.4) - 0.5) }); }
    const F: Pt[][] = [[], []]; FRENTE_X.concat([-2.2, -3, 3.9, 4.6]).forEach((x, i) => F[i % 2].push({ p: [x, FUN - 0.02, -0.2], s: [0.8, 0.86, 0.8], ry: 0.12 * (rnd(i) - 0.5) }));
    for (let k = 0; k < 3; k++) { this.verde.add(arroz(L[k], k, false)); this.ouro.add(arroz(L[k], k, true)); } for (let k = 0; k < 2; k++) this.frenteA.add(arroz(F[k], k, false)); G.add(this.verde, this.ouro, this.frenteA);
    // arrozal seguindo atrás da cerca, até longe
    { const D: Pt[] = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) { const z = -5.6 - j * 0.95, x = (i - 12.5) * (0.62 + 0.04 * j) + 0.2 * (rnd(i + j * 7) - 0.5); D.push({ p: [x, CHAO - 0.72 + 0.05 * (-z - 4), z], s: [1.05, 0.95, 1.05], ry: 0.5 * (rnd(i * 3 + j) - 0.5) }); } const a = arroz(D, 1, false, false), b = arroz(D, 1, true, false); this.verde.add(a); this.ouro.add(b); }
    // matinho d'água entre as fileiras (nunca na rua dos peixes) e o monte de terra da valeta
    { const m: Pt[] = []; for (let i = 0; i < 26; i++) { const x = -3.4 + 4.7 * rnd(i + 0.3), z = [-2.0, -2.58][i % 2], s = 0.16 + 0.14 * rnd(i + 0.8); if (seco(x)) m.push({ p: [x, FUN - 0.01, z], s: [s * 1.5, s, s], ry: rnd(i) - 0.5 }); } G.add(plantas(2, m, 0.05)); }
    { const g = new THREE.SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7) * Math.cos(p.getY(i) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); this.monte = mesh(g, lamb({ map: rep(barroTex(), 1.2, 0.7), color: "#ffdcb0" }), 3.95, FUN - 0.02, -0.72); this.monte.scale.set(0.5, 0.42, 0.34); G.add(this.monte); }
    this.sup = new Superficie(-7, 7, BZ, 0, { hor: "#e6f6fb", topo: "#6fbcec", margem: "#7aa040", sol: [-0.42, 0.5, -0.75], solCor: "#fff6d8" }, { margZ: BZ });
    this.bolhas = new Bolhas([[-1.0, -1, -1.4], [0.45, -1, -1.45], [1.2, -1, -2.0], [-0.2, -1, -2.0]], 3, [
      [2.6, 0.2, -0.5, -0.85, 6, 0.14, 0.6], [5.12, 0.6, -0.25, -0.85, 24, 0.35, 0.2], [7.1, 0.1, -0.5, -0.85, 7, 0.14, 0.4], ...T.morde.map((t) => [t, 0.22, -0.62, -0.85, 8, 0.14, 0.15] as [number, number, number, number, number, number, number]), [13.95, 0.0, -0.2, -0.85, 26, 0.4, 0.3], [14.3, 0.05, -0.42, -0.85, 6, 0.08, 0.4], [23.7, 2.55, -1.4, -0.85, 12, 0.25, 0.4], [T.fuca, 0.2, -0.9, -0.85, 12, 0.3, 1.0], [27.0, -0.35, -0.7, -0.85, 5, 0.1, 0.5]]);
    R.add(G, this.sup.m, this.frente.g, this.rT.m, this.rF.m, this.bolhas.m, this.po.p); void encara;
  }
  update(t: number, cam: THREE.Camera, P: Plano, y: number) {
    AG.agT.value = t; AG.agR.value = 99; AG.agKA.value = AG.agKB.value = corDe(0, CA) * 0.85; corDe(0, CB);
    this.terra.position.y = y; this.frenteA.visible = !!P.perto; { const e = P.id === "s18" ? 1.32 : 1; this.frenteA.scale.set(1, e, 1); this.frenteA.position.y = FUN * (1 - e); } const o = P.id === "s21" || P.id === "s22"; this.verde.visible = !o; this.ouro.visible = o;
    const sub = cam.position.y < 0 || P.perto, sol = y === 0 && P.id !== "s11" && P.id !== "s14"; // água descendo: sem raios nem no 1º quadro
    (this.sup.m.material as THREE.Material).depthWrite = cam.position.y < 0;
    this.beira.fora(true); (this.beira as unknown as { deque: THREE.Group }).deque.visible = false; this.beira.update(t, cam, P.id === "s09" ? "x" : `r${P.id}`);
    this.frente.update(cam, 0.05); this.frente.g.visible = cam.position.z > 0.03; this.rF.m.visible = this.frente.g.visible && sol; this.rT.m.visible = !!sub && sol; this.bolhas.update(t); this.po.update(t, 0.4); this.po.p.visible = !!sub && sol;
    const a: number[][] = []; for (const [q, x, z] of [[13.6, 0.0, -0.55], [13.98, 0.0, -0.55], [14.08, 0.0, -0.55], [13.72, 0.0, -0.55], [4.5, -0.1, -0.6], [5.1, 0.62, -0.6]]) { const e = anel(t, q, x, z, 1, 0.9, 1.1); if (e) a.push(e); } if (P.id === "s11") for (let k = 0; k < 4; k++) { const e = anel(t, 17.1 + k * 0.33, -0.2 + 0.2 * k, -0.6, 0.5, 0.7, 1.0); if (e) a.push(e); } this.sup.aneis(a);
  }
  luzes(): Luz[] { return []; }
  /** cor da água no cartão que está em p (altura já com a subida do cenário) */
  amb(p: THREE.Vector3) { const o = new THREE.Color(1.0, 0.985, 0.955); if (p.y > -0.02 || p.z > 0.02) return o; const h = cl(-p.y / 2.6); return o.setRGB(mix(0.97, 0.8, h), mix(1.02, 0.95, h), mix(1.02, 1.0, h)); }
}
/** a China das carpas com pés de arroz nos tanques */
export class ArrozalChina {
  c = new China(); root = this.c.root;
  constructor() { const D: Pt[] = []; let n = 0; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { n++; const z = 6.2 - j * 0.72, x = 0.75 + i * 0.62 + 0.1 * (rnd(n) - 0.5); if (z > -5.2 && !(j % 4 === 3)) D.push({ p: [x, -1.0, z], s: [0.95, 0.98, 0.95], ry: 0.5 * (rnd(n + 0.2) - 0.5) }); if (z > -5.2) D.push({ p: [-3.7 - i * 0.62, -1.0, z], s: [0.95, 0.98, 0.95], ry: 0.5 * (rnd(n + 0.6) - 0.5) }); }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 40; i++) { n++; const z = -7.6 - j * 0.8, x = -12 + i * 0.62; if (z > -13.8 && Math.abs(x + 1.5) > 1.1) D.push({ p: [x, -1.0, z], s: [0.95, 0.98, 0.95], ry: 0.5 * (rnd(n) - 0.5) }); } this.root.add(arroz(D, 1, false, false)); }
}
export type { V3 };
