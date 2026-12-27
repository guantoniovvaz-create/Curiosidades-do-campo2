// VIDA DE DIA (agente do acabamento): borboleta azul (a morpho da mata brasileira) cruzando no sol, poeira dourada no ar e o pé da árvore velha com samambaia e cogumelo.
import * as THREE from "three";
import { V3, mix } from "./contrato";
import { ARVORE } from "./trajetos";
import { NOINK, TAU, Vagas, cogumelos, ctex, rnd, samambaias } from "./cen_mata";
import { A_M } from "./aca_corte";

/** uma asa (as duas partes), com a raiz na borda esquerda da folha */
const asaTex = () => ctex("curuMorpho", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineJoin = "round"; const f = (p: () => void, c0: string, c1: string) => { g.beginPath(); p(); g.closePath(); g.lineWidth = 20; g.strokeStyle = "#0a1026"; g.stroke(); const q = g.createRadialGradient(10, 128, 10, 10, 128, 230); q.addColorStop(0, c1); q.addColorStop(0.62, c0); q.addColorStop(0.9, "#0c1c50"); g.fillStyle = q; g.fill(); };
  f(() => { g.moveTo(12, 140); g.quadraticCurveTo(60, 120, 150, 140); g.quadraticCurveTo(206, 176, 170, 224); g.quadraticCurveTo(110, 250, 60, 210); g.quadraticCurveTo(24, 180, 12, 140); }, "#1f7cf0", "#8fe0ff"); f(() => { g.moveTo(12, 132); g.quadraticCurveTo(70, 30, 196, 20); g.quadraticCurveTo(246, 26, 236, 74); g.quadraticCurveTo(212, 132, 130, 144); g.quadraticCurveTo(60, 148, 12, 132); }, "#2a90ff", "#a8ecff");
  g.fillStyle = "#ffffff"; for (const [x, y, r] of [[214, 52, 7], [206, 78, 5], [186, 34, 5], [158, 206, 6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
/** voo: [plano, instante de entrada, ponto A, ponto B, duração, tamanho] */
export type Voo = [string, number, V3, V3, number, number];
export class Borboletas { private l: { g: THREE.Group; a: THREE.Object3D; b: THREE.Object3D }[] = [];
  constructor(R: THREE.Object3D, private v: Voo[]) { const m = new THREE.MeshBasicMaterial({ map: asaTex(), alphaTest: 0.5, side: THREE.DoubleSide, fog: false }), q = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2); v.forEach(() => { const g = new THREE.Group(), a = new THREE.Mesh(q, m), b = new THREE.Mesh(q, m); b.scale.x = -1; for (const o of [a, b]) { o.layers.set(NOINK); o.renderOrder = 1.1; g.add(o); } R.add(g); this.l.push({ g, a, b }); }); }
  update(t: number, plano: string) { this.v.forEach(([p, t0, A, B, d, s], i) => { const { g, a, b } = this.l[i], u = (t - t0) / d; g.visible = p === plano && u > 0 && u < 1; if (!g.visible) return; const w = t * 9 + i * 2, z = 0.12 * Math.sin(w * 0.42) + 0.05 * Math.sin(w); g.position.set(mix(A[0], B[0], u) + 0.1 * Math.sin(w * 0.3), mix(A[1], B[1], u) + z, mix(A[2], B[2], u)); g.scale.setScalar(s); g.rotation.set(0.75, Math.atan2(B[0] - A[0], B[2] - A[2]) + Math.PI + 0.3 * Math.sin(w * 0.35), 0.15 * Math.sin(w * 0.5), "YXZ"); const k = 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(t * 34 + i * 1.7)); a.rotation.z = k; b.rotation.z = -k; }); } }
/** poeira de sol; `op` 0 apaga */
export const poeira = (R: THREE.Object3D, n: number, a: V3, b: V3, s = 0) => new Vagas(R, Array.from({ length: n }, (_, i) => [mix(a[0], b[0], rnd(i + 0.13 + s)), mix(a[1], b[1], rnd(i + 0.37 + s)), mix(a[2], b[2], rnd(i + 0.71 + s))] as V3), 0.04, "#ffdf90");
/** samambaia e cogumelo no pé da árvore velha, longe da marca do corte e de onde o Tonho pisa */
export const peDaVelha = (raio: (a: number, y: number) => number) => { const G = new THREE.Group(), P = (dg: number, f: number): [number, number] => { const a = A_M + (dg * Math.PI) / 180, r = raio(a, 0.05) + f; return [ARVORE[0] + Math.sin(a) * r, ARVORE[2] + Math.cos(a) * r]; };
  G.add(samambaias(([[-46, 0.02, 0.34], [-34, 0.05, 0.24], [-60, 0.0, 0.42], [22, 0.04, 0.24], [31, 0.03, 0.32], [40, 0.05, 0.2], [-74, 0.05, 0.4]] as V3[]).map(([d, f, s]) => { const [x, z] = P(d, f); return [x, z, s, -0.02] as [number, number, number, number]; }))); G.add(cogumelos(([[-40, 0.03, 0.045], [-38, 0.07, 0.03], [18, 0.04, 0.035], [15, 0.06, 0.024], [27, 0.05, 0.04]] as V3[]).map(([d, f, s]) => { const [x, z] = P(d, f); return [x, z, s] as [number, number, number]; }))); return G; };
