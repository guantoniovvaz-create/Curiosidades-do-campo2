// SOBRAS QUE AFUNDAM no s21 (agente do acabamento): a resposta de "E o que afunda?". Pedaço de folha mordido, tirinha e farelo descendo
// devagar, de cara para a câmera, até deitar na lama; no s22 as que restam ficam atrás da carpa ou já deitadas no chão.
import * as THREE from "three";
import { NOINK, TAU, U, bolota, ctex, lamb, rnd } from "../mundoBoi/pedra";
import { cl } from "./contrato";
import { subagua } from "./cen_agua";
import { chaoY } from "./cen_fundo";

const INK = "#1c2c12";
/** 0: meia folha, ponta de um lado e mordida do outro · 1: pedaço do meio, mordido dos dois lados · 2: tirinha torcida */
const sobraTex = (k: number) => ctex("acaSobra" + k, 256, 128, (g, r) => {
  g.clearRect(0, 0, 256, 128); g.lineJoin = g.lineCap = "round"; const t = k === 2, P: number[][] = [], n = 16, x0 = 20, x1 = k === 0 ? 242 : 232, X = (u: number) => x0 + (x1 - x0) * u, meio = (u: number) => 64 + (t ? 15 * Math.sin(u * 5.2) : (k ? 7 : -12) * Math.sin(u * 3.1)), h = (u: number) => (t ? 15 * (0.55 + 0.45 * Math.sin(Math.PI * u)) : k === 0 ? 37 * Math.pow(1 - Math.pow(u, 2.2), 0.75) : 34 * (0.72 + 0.28 * Math.sin(Math.PI * u)));
  const mordida = (u: number, s: number) => { for (let i = 0; i <= 8; i++) { const v = 1 - i / 4, a = Math.abs(Math.sin(v * 3.3 + 0.4)); P.push([X(u) + s * (13 * a - 4) + U(r, -2, 2), meio(u) + s * v * h(u) * 0.98]); } };
  for (let i = 0; i <= n; i++) P.push([X(i / n), meio(i / n) - h(i / n)]); if (k === 1) for (let i = 8; i >= 0; i--) { const v = 1 - i / 4; P.push([X(1) - 12 * Math.abs(Math.sin(v * 3.3 + 0.4)) + 5, meio(1) + v * h(1) * 0.98]); } for (let i = n; i >= 0; i--) P.push([X(i / n), meio(i / n) + h(i / n)]); if (!t) mordida(0, 1);
  const f = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }; f(); g.strokeStyle = INK; g.lineWidth = 16; g.stroke(); g.fillStyle = "#ffffff"; g.fill(); g.save(); f(); g.clip();
  g.fillStyle = "rgba(120,140,50,0.35)"; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(X(i / n), meio(i / n)); g.lineTo(X(1), 128); g.lineTo(X(0), 128); g.fill();
  g.strokeStyle = "rgba(76,88,32,0.75)"; g.lineWidth = t ? 4 : 7; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(X(i / n), meio(i / n)); g.stroke(); if (!t) { g.lineWidth = 3.5; for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { const u = i / 8.5; g.beginPath(); g.moveTo(X(u), meio(u)); g.lineTo(X(u + 0.09), meio(u) + s * h(u) * 0.9); g.stroke(); } for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(140,92,34,0.55)"; g.beginPath(); g.ellipse(U(r, 20, 220), U(r, 34, 94), U(r, 6, 17), U(r, 4, 9), 0, 0, TAU); g.fill(); } } g.restore();
});
const N = [40, 26, 26], NF = 110; // pedaço, pedaço, tirinha; farelo
export class Sobras {
  g = new THREE.Group(); private m: THREE.InstancedMesh[]; private f: THREE.InstancedMesh; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private P = new THREE.Vector3(); private S = new THREE.Vector3();
  constructor() {
    const c = new THREE.Color(), geo = new THREE.PlaneGeometry(1, 0.5, 6, 1); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.42 * p.getX(i) * p.getX(i)); geo.computeVertexNormals(); }
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, n: number, cs: string[]) => { const o = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) o.setColorAt(i, c.set(cs[i % cs.length])); o.frustumCulled = false; o.layers.set(NOINK); this.g.add(o); return o; };
    this.m = [0, 1, 2].map((k) => mk(geo, subagua(lamb({ map: sobraTex(k), alphaTest: 0.45, side: THREE.DoubleSide, emissive: "#8a8a30", emissiveIntensity: 0.5 }), { caus: 0.35 }), N[k], [["#d4e858", "#a8d040", "#d8b454", "#e6f07c"], ["#c8e050", "#e0c468", "#9cc83c", "#c09448"], ["#e4f088", "#b8dc4c", "#dcb860"]][k]));
    this.f = mk(bolota(4, 0.4, 1), subagua(lamb({ emissive: "#5a5420", emissiveIntensity: 0.4 }), { caus: 0.3 }), NF, ["#a8a044", "#8a7434", "#c0b858", "#7c8c34"]);
  }
  update(t: number, plano: string) {
    const v = plano === "s21" || plano === "s22"; this.g.visible = v; if (!v) return; const { M, q, e, P, S } = this, s22 = plano === "s22", a0 = t - 26.05;
    // vão descendo; param em cima da lama. No s22 as do meio-perto ficam no fundo (a carpa é o assunto)
    const poe = (o: THREE.InstancedMesh, i: number, s: number, tam: number, farelo: boolean) => { const fundo = rnd(s + 0.31), lado = rnd(s + 0.17) - 0.5, z = s22 || lado < 0.06 ? -1.12 - 0.85 * fundo : -0.42 - 1.35 * Math.pow(fundo, 0.8), larg = 0.62 + 0.42 * -z, x = lado * 2 * larg, y0 = 0.05 - 2.35 * Math.pow(rnd(s + 0.53), 0.72), vel = (farelo ? 0.30 : 0.36) + 0.30 * rnd(s + 0.71), yc = chaoY(x, z) + 0.012, y = Math.max(yc, y0 - vel * a0), no = y <= yc + 1e-4, f = t * (1.1 + 1.0 * rnd(s + 0.9)) + s * 2.1, vai = Math.min(1, (y - yc) / 0.25);
      if (farelo) e.set(f, f * 0.7, s); else if (no) e.set(-Math.PI / 2 + 0.38, s, 0, "YXZ"); else e.set(-0.25 + 0.5 * Math.sin(f * 0.9) - (1 - vai) * 0.7, 0.55 * Math.sin(f * 0.7 + 1), s * 1.3 + 0.55 * Math.sin(f), "XYZ");
      M.compose(P.set(x + 0.05 * Math.sin(f) * vai, y, z), q.setFromEuler(e), S.setScalar(tam)); o.setMatrixAt(i, M); };
    this.m.forEach((o, k) => { for (let i = 0; i < N[k]; i++) poe(o, i, k * 200 + i * 1.37, (k === 2 ? 0.12 : 0.13) + 0.085 * Math.pow(rnd(k * 9 + i + 0.4), 1.5), false); o.instanceMatrix.needsUpdate = true; });
    for (let i = 0; i < NF; i++) poe(this.f, i, 900 + i * 1.13, 0.007 + 0.011 * Math.pow(rnd(i + 0.8), 1.8), true); this.f.instanceMatrix.needsUpdate = true; void cl;
  }
}
