// COISAS PRÓPRIAS DE CADA PLANO DA ÁGUA VERDE (agente do acabamento). Só fundo: tudo atrás do peixe (z < -1,1) e fora do meio.
//   s17 galhada afundada à direita e raiz grossa caindo do barranco à esquerda; luz de frente, atrás da prateada
//   s18 folhas de nenúfar vistas de baixo, com os cabos descendo até a lama
//   s19 dois mourões velhos com barba de limo e arame; verde mais escuro à esquerda, de onde a cabeçuda sai; luz da direita
//   s20 raízes de aguapé penduradas da superfície e um novelo de alga em cima da pedra
//   s21/s22 terra cortada do pé do quadro: camadas, raiz, pedrinha, minhoca parada
// O tempo é `tl`. `SOLX` é de onde sai o leque de raios de cada plano (cen_agua.ts, `raios`).
import * as THREE from "three";
import { NOINK, Pt, TAU, U, ctex, haloTex, instancia, lamb, rep, rnd } from "../mundoBoi/pedra";
import { FUNDO } from "./trajetos";
import { V3, mix } from "./contrato";
import { casco, subagua } from "./cen_agua";
import { cascaTex } from "./cen_fundo";


const INK = "#16301f";
export const SOLX: Record<string, number> = { s17: 0.15, s19: 2.3, s20: -0.75 };

/** galho seco debaixo d'água, com limo pendurado; nasce embaixo à direita */
const galhadaTex = () => ctex("acaGalhada", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024); g.lineCap = g.lineJoin = "round"; type Seg = { P: number[][]; w: number }; const L: Seg[] = [];
  const cresce = (x: number, y: number, a: number, c: number, w: number, n: number) => { const P: number[][] = [[x, y]]; let b = a; for (let i = 0; i < 6; i++) { b += U(r, -0.2, 0.2); x += Math.cos(b) * (c / 6); y -= Math.sin(b) * (c / 6); P.push([x, y]); if (n > 0 && (i === 2 || i === 4)) cresce(x, y, b + (i === 2 ? 1 : -1) * U(r, 0.5, 0.95), c * U(r, 0.5, 0.68), w * 0.56, n - 1); } L.push({ P, w }); };
  cresce(800, 1030, 1.95, 760, 62, 3); cresce(812, 760, 0.95, 380, 34, 2);
  const passa = (e: number, cor: (s: Seg, i: number) => string, dx = 0, k = 1) => { for (const s of L) for (let i = 1; i < s.P.length; i++) { g.strokeStyle = cor(s, i); g.lineWidth = Math.max(3, s.w * (1 - (0.62 * i) / s.P.length) * k) + e; g.beginPath(); g.moveTo(s.P[i - 1][0] + dx, s.P[i - 1][1]); g.lineTo(s.P[i][0] + dx, s.P[i][1]); g.stroke(); } };
  passa(15, () => INK); passa(0, () => "#6d5636"); passa(0, () => "rgba(196,164,108,0.75)", -5, 0.32);
  for (const s of L) for (let i = 1; i < s.P.length; i++) for (let k = 0; k < 3; k++) { const u = r(), x = mix(s.P[i - 1][0], s.P[i][0], u), y = mix(s.P[i - 1][1], s.P[i][1], u); if (r() > 0.45) { g.fillStyle = r() > 0.4 ? "#7fae3a" : "#a8cc54"; g.beginPath(); g.ellipse(x, y - s.w * 0.22, U(r, 8, 17), U(r, 5, 9), 0, 0, TAU); g.fill(); } if (r() > 0.5) { const h = U(r, 26, 100), d = U(r, -10, 10); for (const [w, c] of [[11, INK], [5, "#86b43e"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d, y + h * 0.6, x + d * 0.4, y + h); g.stroke(); } } }
});
/** folha de nenúfar vista de baixo: nervura em leque, luz passando na borda */
const nenufarTex = () => ctex("acaNenufar", 512, 512, (g, r) => {
  g.fillStyle = "#6f9a34"; g.fillRect(0, 0, 512, 512); const q = g.createRadialGradient(256, 256, 20, 256, 256, 250); q.addColorStop(0, "#5c7c34"); q.addColorStop(0.72, "#7ba63c"); q.addColorStop(0.9, "#cfe86a"); q.addColorStop(0.955, "#e6f58c"); q.addColorStop(0.965, INK); q.addColorStop(1, INK); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round"; for (let i = 0; i < 19; i++) { const a = (i / 19) * TAU + 0.1, x = Math.cos(a), y = Math.sin(a); g.strokeStyle = "rgba(44,66,26,0.8)"; g.lineWidth = 9; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + x * 160, 256 + y * 160); g.stroke(); g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + x * 160, 256 + y * 160); g.lineTo(256 + Math.cos(a + s * 0.12) * 232, 256 + Math.sin(a + s * 0.12) * 232); g.stroke(); } }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(210,236,120,0.3)"; g.beginPath(); g.arc(U(r, 60, 450), U(r, 60, 450), U(r, 4, 12), 0, TAU); g.fill(); }
});
/** raiz de aguapé: cabeleira escura pendurada (topo da imagem = superfície) */
const aguapeTex = () => ctex("acaAguape", 256, 1024, (g, r) => {
  g.clearRect(0, 0, 256, 1024); g.lineCap = "round"; const F: { x: number; L: number; d: number; c: string }[] = Array.from({ length: 7 }, (_, i) => ({ x: 60 + i * 23, L: [560, 800, 690, 980, 740, 860, 520][i], d: (i - 3) * 13, c: ["#6c7040", "#8c8a4c", "#5c6640"][i % 3] }));
  const X = (f: (typeof F)[0], u: number) => f.x + f.d * u + 9 * Math.sin(u * 7 + f.x);
  for (const f of F) { const n = Math.round(f.L / 22), H: number[][] = []; for (let i = 1; i < n; i++) { const u = i / n; for (const s of [-1, 1]) if (r() > 0.18) { const w = U(r, 15, 34) * (1 - 0.55 * u); H.push([X(f, u), u * f.L, X(f, u) + s * w, u * f.L + U(r, 16, 34)]); } }
    for (const [e, c] of [[6, INK], [0, f.c]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = 3.4 + e; for (const h of H) { g.beginPath(); g.moveTo(h[0], h[1]); g.quadraticCurveTo((h[0] + h[2]) / 2, h[1] + 4, h[2], h[3]); g.stroke(); } g.lineWidth = 9 + e; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(X(f, i / 24), -6 + (f.L * i) / 24); g.stroke(); } g.strokeStyle = "rgba(214,206,130,0.7)"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 22; i++) g.lineTo(X(f, i / 24) - 2, (f.L * i) / 24); g.stroke(); }
});
/** novelo de alga de fio */
const noveloTex = () => ctex("acaNovelo", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.lineCap = "round"; const F: { P: number[]; c: string }[] = []; for (let i = 0; i < 64; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 120, x = 256 + Math.cos(a) * d * 1.2, y = 292 + Math.sin(a) * d * 0.8, b = r() * TAU, L = U(r, 60, 140); F.push({ P: [x, y, x + Math.cos(b) * L, y + Math.sin(b) * L * 0.7 - 20, x + Math.cos(b + 1.6) * L, y + Math.sin(b + 1.6) * L * 0.7, x + Math.cos(b + 0.9) * L * 1.25, y + Math.sin(b + 0.9) * L * 0.8], c: ["#8fcb3c", "#b6e258", "#6aa42c", "#a2d648"][i % 4] }); }
  for (const f of F) for (const [w, c] of [[12, INK], [6, f.c]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(f.P[0], f.P[1]); g.bezierCurveTo(f.P[2], f.P[3], f.P[4], f.P[5], f.P[6], f.P[7]); g.stroke(); }
});
/** barba de limo pendurada: tufo redondo em cima, fios embaixo */
const limoTex = () => ctex("acaLimo", 256, 512, (g, r) => {
  g.clearRect(0, 0, 256, 512); g.lineCap = "round"; const topo = (x: number) => 24 + 46 * Math.pow(Math.abs(x - 128) / 110, 2), F = Array.from({ length: 28 }, () => { const x = U(r, 24, 232); return [x, topo(x) + (1 - 0.6 * Math.abs(x - 128) / 110) * U(r, 130, 430), U(r, -20, 20)]; }); F.sort((a, b) => b[1] - a[1]); const C = ["#7fb034", "#a4d04c", "#5f8e2c", "#c0e268"];
  F.forEach(([x, L, d], i) => { for (const [w, c] of [[16, INK], [8, C[i % 4]]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, topo(x)); g.bezierCurveTo(x + d, L * 0.45, x - d, L * 0.7, x + d * 0.5, L); g.stroke(); } });
  for (const [e, k] of [[8, 0], [0, 1]]) for (let i = 0; i < 15; i++) { const x = 26 + i * 14.5, R = 20 + 7 * rnd(i); g.fillStyle = k ? C[i % 4] : INK; g.beginPath(); g.arc(x, topo(x) + 6 + 8 * rnd(i + 3), R + e, 0, TAU); g.fill(); } for (let i = 0; i < 40; i++) { const x = U(r, 24, 232); g.fillStyle = r() > 0.5 ? "rgba(214,240,120,0.8)" : "rgba(60,96,26,0.5)"; g.beginPath(); g.arc(x, topo(x) + U(r, -8, 18), U(r, 3, 7), 0, TAU); g.fill(); }
});
/** terra cortada bem de perto (1,2 m x 0,3 m): lama úmida, barro, areia; raiz, pedra, caramujo, minhoca */
const corteFinoTex = () => ctex("acaCorte", 1024, 256, (g, r) => {
  const W = 1024, H = 256, on = (y: number, x: number, k: number) => y + 6 * Math.sin(x * 0.011 + k) + 3 * Math.sin(x * 0.034 + k * 2), faixa = (y0: number, cor: string, luz: string, k: number) => { const f = () => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, on(y0, x, k)); g.lineTo(W, H); }; f(); g.fillStyle = cor; g.fill(); for (const [d, c, w] of [[5, luz, 4], [0, "rgba(32,18,12,0.75)", 4]] as [number, string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, on(y0 + d, x, k)); g.stroke(); } };
  g.fillStyle = "#6e4c32"; g.fillRect(0, 0, W, H); { const q = g.createLinearGradient(0, 0, 0, 44); q.addColorStop(0, "rgba(40,24,16,0.75)"); q.addColorStop(1, "rgba(40,24,16,0)"); g.fillStyle = q; g.fillRect(0, 0, W, 44); }
  faixa(48, "#9a6a42", "rgba(226,178,120,0.6)", 1); faixa(104, "#7c5236", "rgba(200,150,100,0.5)", 3); faixa(150, "#c08a52", "rgba(248,212,150,0.6)", 5); faixa(208, "#a06c42", "rgba(232,184,124,0.5)", 7);
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, s = U(r, 1, 3.6); g.fillStyle = r() > 0.5 ? "rgba(240,206,150,0.5)" : "rgba(44,26,16,0.45)"; g.beginPath(); g.ellipse(x, y, s * 1.4, s, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 34; i++) { const x = (i + r()) * (W / 34), y = x > 470 && x < 620 ? U(r, 90, 240) : U(r, 16, 240), a = U(r, 6, 19), b = a * U(r, 0.62, 0.85), t = U(r, -0.4, 0.4); g.fillStyle = ["#c4b292", "#9a8c78", "#d6c29c", "#857a6c"][i % 4]; g.strokeStyle = "#2a1912"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); g.stroke(); g.fillStyle = "rgba(255,250,232,0.5)"; g.beginPath(); g.ellipse(x - a * 0.25, y - b * 0.35, a * 0.4, b * 0.25, t, 0, TAU); g.fill(); }
  g.lineCap = g.lineJoin = "round"; for (const [x0, d, n] of [[96, 1, 9], [352, -1, 8], [640, 1, 10], [905, -1, 9]]) { const P: number[][] = [[x0, -4]]; let x = x0, y = -4; for (let k = 0; k < n; k++) { x += d * U(r, 4, 20) * (k % 3 ? 1 : -0.6); y += U(r, 12, 24); P.push([x, y]); } for (const [e, c] of [[7, "#2a1912"], [0, "#c89a64"]] as [number, string][]) { P.forEach((p, k) => { if (!k) return; g.strokeStyle = c; g.lineWidth = Math.max(2, 10 * (1 - k / P.length)) + e; g.beginPath(); g.moveTo(P[k - 1][0], P[k - 1][1]); g.lineTo(p[0], p[1]); g.stroke(); if (k % 2) { g.lineWidth = 3 + e * 0.7; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + d * 20, p[1] + 4, p[0] + d * 34, p[1] + 20); g.stroke(); } }); } }
  // minhoca parada na sua toquinha
  { const x = 500, y = 34; g.fillStyle = "rgba(38,22,16,0.75)"; g.beginPath(); g.ellipse(x + 44, y + 3, 66, 19, 0.05, 0, TAU); g.fill(); const f = () => { g.beginPath(); g.moveTo(x, y + 4); g.bezierCurveTo(x + 22, y - 18, x + 40, y + 24, x + 62, y + 2); g.bezierCurveTo(x + 70, y - 8, x + 82, y - 6, x + 92, y + 2); }; for (const [w, c] of [[21, "#2a1912"], [13, "#f09a8c"], [4, "rgba(255,220,206,0.9)"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; f(); g.stroke(); } g.strokeStyle = "rgba(196,92,88,0.9)"; g.lineWidth = 13; g.beginPath(); g.moveTo(x + 58, y + 5); g.lineTo(x + 64, y - 1); g.stroke(); }
  // caramujo enterrado
  { const x = 792, y = 62; for (const [w, c] of [[24, "#2a1912"], [16, "#d49a58"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, w, 0, TAU); g.fill(); } g.strokeStyle = "#7a4a28"; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.42; g.lineTo(x + Math.cos(a) * (1 + i * 0.52), y + Math.sin(a) * (1 + i * 0.52)); } g.stroke(); }
});

/** cartão em pé, base (ou topo, se `pende`) em y 0 */
const carta = (pende: boolean) => { const g = new THREE.PlaneGeometry(1, 1, 1, 9).translate(0, pende ? -0.5 : 0.5, 0), n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.8, 0.6); return g; };

export class Verde {
  g = new THREE.Group(); private p: Record<string, THREE.Group> = {};
  constructor() {
    const G = (id: string) => { const g = new THREE.Group(); g.visible = false; this.p[id] = g; this.g.add(g); return g; }, no = <T extends THREE.Object3D>(o: T) => { o.traverse((q) => q.layers.set(NOINK)); return o; };
    const mc = (t: THREE.Texture, bal: number, pende = false, cor = "#ffffff") => subagua(new THREE.MeshLambertMaterial({ map: t, color: cor, alphaTest: 0.35, side: THREE.DoubleSide }), { caus: 0.4, balanca: bal, pende });
    // ---- s17
    { const s = G("s17"), m = mc(galhadaTex(), 0.006); s.add(no(instancia(carta(false), m, [{ p: [0.62, -2.5, -1.62], s: [1.3, 1.95, 1] }, { p: [-1.32, -2.55, -2.35], s: [-1.35, 1.6, 1], cor: "#d8e8c0" }], false)));
      s.add(no(instancia(carta(true), mc(galhadaTex(), 0.01, true, "#e0c89a"), [{ p: [-0.86, 0.02, -1.95], s: [1.0, 1.15, 1] }], false))); }
    // ---- s18
    { const s = G("s18"), F: [number, number, number, number, number][] = [[0.62, -1.35, 0.23, 0.4, 0.05], [0.98, -1.72, 0.28, 2.1, 0.1], [0.70, -2.05, 0.21, 4.0, 0.05], [-0.02, -1.95, 0.18, 5.1, -0.1], [-0.34, -1.7, 0.22, 1.2, 0.12], [-0.78, -2.0, 0.27, 3.3, -0.08], [1.3, -1.3, 0.24, 0.0, 0.1]];
      const cg = new THREE.CircleGeometry(1, 30, 0.16, TAU - 0.32).rotateX(Math.PI / 2), fm = subagua(new THREE.MeshLambertMaterial({ map: nenufarTex(), side: THREE.DoubleSide, emissive: "#7fa83a", emissiveIntensity: 0.4 }), { caus: 0 }); s.add(no(instancia(cg, fm, F.map(([x, z, r, a]) => ({ p: [x, -0.022, z] as V3, s: [r, 1, r] as V3, ry: a })), false)));
      const N = 14, P: number[] = [], Nn: number[] = [], I: number[] = [], UVs: number[] = []; for (const [x, z, , a, d] of F) { const b = P.length / 3; for (let i = 0; i <= N; i++) { const u = i / N, y = -0.02 - 2.45 * u, X = x + d * Math.sin(u * 2.6 + a) * 1.2 + 0.05 * Math.sin(u * 7 + a), w = 0.0115; P.push(X - w, y, z, X + w, y, z); UVs.push(0, u * 6, 1, u * 6); Nn.push(0, 0.7, 0.7, 0, 0.7, 0.7); if (i < N) { const q = b + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UVs, 2)); g.setIndex(I); const ct = ctex("acaCabo", 32, 32, (c) => { c.fillStyle = INK; c.fillRect(0, 0, 32, 32); c.fillStyle = "#93b04c"; c.fillRect(7, 0, 18, 32); c.fillStyle = "#cfe47e"; c.fillRect(10, 0, 5, 32); }); const m = new THREE.Mesh(g, subagua(new THREE.MeshLambertMaterial({ map: ct, side: THREE.DoubleSide }), { caus: 0.3, balanca: 0.008, pende: true })); m.frustumCulled = false; s.add(no(m)); }
    // ---- s19
    { const s = G("s19"), cas = subagua(lamb({ map: rep(cascaTex(), 2, 3), color: "#c8b48c" }), { caus: 0.8 }), pau = (a: V3, b: V3, r0: number, r1: number) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r1, r0, d.length(), 11, 5); g.translate(0, d.length() / 2, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + 0.16 * (rnd(i * 0.37 + r0) - 0.5))); } g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); s.add(no(new THREE.Mesh(g, cas)), casco(g, 0.011)); };
      pau([0.46, -2.55, -1.62], [0.33, -0.42, -1.78], 0.088, 0.072); pau([-0.62, -2.55, -2.0], [-0.70, -0.62, -2.1], 0.085, 0.07);
      const ar = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.68, -0.80, -2.02), new THREE.Vector3(-0.2, -1.04, -1.9), new THREE.Vector3(0.35, -0.72, -1.70), new THREE.Vector3(0.7, -0.95, -1.55), new THREE.Vector3(1.2, -1.02, -1.4)]); s.add(no(new THREE.Mesh(new THREE.TubeGeometry(ar, 40, 0.0075, 5), subagua(lamb({ color: "#5a4a34" }), { caus: 0 }))));
      const l: Pt[] = [{ p: [0.335, -0.36, -1.69], s: [0.24, 0.40, 1] }, { p: [0.36, -0.98, -1.63], s: [0.23, 0.5, 1], cor: "#d8f0b0" }, { p: [-0.70, -0.56, -2.02], s: [0.23, 0.5, 1] }]; for (let i = 0; i < 7; i++) { const q = ar.getPointAt(0.10 + 0.125 * i); l.push({ p: [q.x, q.y + 0.01, q.z + 0.01], s: [0.1 + 0.07 * rnd(i), 0.12 + 0.16 * rnd(i + 4), 1], cor: i % 2 ? "#ffffff" : "#d0e8a0" }); } s.add(no(instancia(carta(true), mc(limoTex(), 0.05, true), l, false)));
      const es = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.0), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#1c4a14", transparent: true, opacity: 0.62, depthWrite: false, fog: false })); es.position.set(-1.05, -1.25, -1.35); no(es).renderOrder = 1.35; s.add(es); }
    // ---- s20
    { const s = G("s20"), l: Pt[] = []; for (let i = 0; i < 11; i++) { const u = i / 10, x = -0.12 + 1.35 * u + 0.05 * (rnd(i) - 0.5), L = (0.30 + 0.34 * rnd(i + 0.4)) * (0.72 + 0.5 * u); l.push({ p: [x, 0.0, -1.3 - 0.75 * rnd(i + 0.7)], s: [0.20 + 0.07 * rnd(i + 0.2), L, 1], cor: ["#ffffff", "#dce6b4", "#eef4cc"][i % 3] }); } s.add(no(instancia(carta(true), mc(aguapeTex(), 0.07, true), l, false)));
      const cg = new THREE.CircleGeometry(1, 16).rotateX(Math.PI / 2); s.add(no(instancia(cg, subagua(new THREE.MeshLambertMaterial({ map: nenufarTex(), color: "#b8d080", side: THREE.DoubleSide, emissive: "#5c7c2a", emissiveIntensity: 0.3 }), { caus: 0 }), l.map((q, i) => ({ p: [q.p[0], -0.02 - 0.0015 * i, q.p[2]] as V3, s: [0.12 + 0.04 * rnd(i), 1, 0.10] as V3, ry: i })), false)));
      s.add(no(instancia(carta(false), mc(noveloTex(), 0.05), [{ p: [1.02, -2.2, -1.72], s: [0.72, 0.62, 1] }, { p: [0.16, -2.46, -1.5], s: [0.5, 0.36, 1], cor: "#e0f0b0" }], false))); }
    // ---- s21 / s22: corte da terra
    { const s = G("corte"), m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.3).translate(0.02, FUNDO - 0.146, 0.006), new THREE.MeshLambertMaterial({ map: (() => { const t = corteFinoTex().clone(); t.repeat.set(1.5, 1); t.offset.set(-0.25, 0); t.wrapS = THREE.MirroredRepeatWrapping; t.needsUpdate = true; return t; })(), emissive: "#ffffff", emissiveIntensity: 0.12, fog: false })); (m.material as THREE.MeshLambertMaterial).emissiveMap = (m.material as THREE.MeshLambertMaterial).map; s.add(no(m)); }
  }
  update(plano: string) { for (const k in this.p) this.p[k].visible = k === plano || (k === "corte" && (plano === "s21" || plano === "s22")); }
}

