// ROÇA: milharal alto até o horizonte, clareira de terra na frente (gente em z -0,7/-0,8) e a fileira de milho novo (z FZ) que o Zé arranca.
import * as THREE from "three";
import { NOINK, Paisagem, Pt, VENTO, bolota, capim, chaoG, chaoMat, ctex, folhaMat, gramaTex, haloTex, instancia, lamb, mergeGeometries, rep, rnd, sois, terraTex } from "../trinador/cen_base";
import { fundoLavoura, plantasLonge } from "../trinador/aca_soja";
import { sombras } from "../trinador/aca_vida";
import { FZ, Mundo, NPE, PE0, UN, cl, tem } from "./contrato";
import { milho, milhoAlto, fita } from "./plantas";
const altoTex = (k: number) => ctex(`azoAlto${k}`, 640, 1180, (g) => { g.clearRect(0, 0, 640, 1180); milhoAlto(g, k); });
const novoTex = (k: number) => ctex(`azoNovo${k}`, 640, 640, (g) => { g.clearRect(0, 0, 640, 640); g.save(); g.translate(320, 634); g.scale(k % 2 ? -1.15 : 1.15, 1.15); milho(g, 0, 0, 1, { bal: (k - 1) * 0.5 }); g.restore(); });
const leiraTex = () => ctex("azoLeira", 512, 512, (g, r) => { g.fillStyle = "#256a2c"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 560, L = 40 + 40 * r(), s = r() > 0.5 ? 1 : -1; for (const p of [0, 512, -512]) if (x + p > -90 && x + p < 600) fita(g, x + p, y, s, L, L * 0.8, 6, ["#3f9c3c", "#57b548", "#2f8636", "#6cc452"][i % 4], "#c8ee8c", 2); } });
export class Roca implements Mundo {
  root = new THREE.Group(); private pais = new Paisagem(0.9); private pes: THREE.Mesh[] = []; private covas: THREE.Group[] = [];
  constructor() {
    const R = this.root, P = this.pais; sois(R, "#ffdca4", 3.0, "#eaf0ff", "#8c8a50", 1.75, [-4.6, 7.0, 6.2], [0, 0.6, -1.0], 4.6); R.add(P.g);
    P.ceu.look({ top: "#2f86e0", hor: "#ffe0a0", low: "#f0c070", sol: [0.16, 0.14, -0.98], solCor: "#ffc868", solK: 0.3 }); P.S[0].cor("#5f9440", "#d8c860"); P.S[1].cor("#6c8c7c", "#e8d098"); P.S[2].cor("#7c88b8", "#f0cca8"); P.nuvem("#fff6e4"); R.userData.fog = new THREE.FogExp2("#ffdc98", 0.0068);
    const alt = (x: number, z: number) => { const d = Math.max(0, -z - 7); return 0.036 * d + 0.0007 * d * d + 0.35 * Math.sin(x * 0.11 + 0.6) * cl(d / 25); }, mk = (x: number, z: number) => (z < -4 ? cl((-z - 4) / 30) * 0.5 : 0) + 0.1 + 0.2 * (rnd(Math.floor(x * 3) + Math.floor(z * 2) * 7) - 0.4);
    { const ch = chaoMat(terraTex(), gramaTex()); ch.tom.set("#c8d868"); ch.terra.set("#f0c49a"); const m = new THREE.Mesh(chaoG(7, 92, 14, 130, alt, mk, 56, 66), ch.m); m.receiveShadow = true; R.add(m); }
    const pl = new THREE.PlaneGeometry(1, 1), C: Pt[][] = [[], [], []];
    for (let j = 0; j < 13; j++) for (let i = 0; i < 36; i++) { const z = -2.15 - j * 0.46 + 0.14 * (rnd(i * 3 + j * 17) - 0.5), x = (i - 17.5) * 0.36 + (j % 2) * 0.18 + 0.1 * (rnd(i + j * 31) - 0.5), n = i + j * 41; if (Math.abs(x) > 1.6 + (3.4 - z) * 0.42) continue; const h = 1.72 + 0.34 * rnd(n + 0.3), k = 0.74 + 0.3 * rnd(n + 0.6); C[n % 3].push({ p: [x, h / 2 - 0.015 + alt(x, z), z], s: [h * 0.56 * (rnd(n + 2) > 0.5 ? 1 : -1), h, 1], ry: (rnd(n + 1) - 0.5) * 0.9, cor: `rgb(${Math.round(255 * Math.min(1, k * 1.05))},${Math.round(255 * Math.min(1, k * 1.03))},${Math.round(220 * k)})` }); }
    C.forEach((l, k) => { const m = instancia(pl, folhaMat(altoTex(k), 0.03, 0.12), l, true); m.layers.set(NOINK); m.receiveShadow = true; R.add(m); });
    // leiras até o horizonte
    { const gs: THREE.BufferGeometry[] = [], S: [number, number][] = [[-0.24, 0], [-0.3, 0.7], [-0.13, 1.35], [0.13, 1.4], [0.3, 0.7], [0.24, 0]]; for (let i = 0; i < 40; i++) for (const s of [-1, 1]) { const x0 = s * (0.3 + i * 0.6), z0 = Math.min(-8.0, -(Math.abs(x0) - 3.0) / 0.32), n = Math.ceil((62 + z0) / 0.62); if (n < 3) continue; const V: number[] = [], U: number[] = [], I: number[] = []; for (let j = 0; j <= n; j++) { const z = z0 - j * 0.62, b = alt(x0, z); S.forEach(([x, y], k) => { const e = k && k < 5 ? 0.2 * (rnd(j * 6 + k + i * 97 + (s > 0 ? 50 : 0)) - 0.5) : 0; V.push(x0 + x + e * 0.7, b + y + (y ? e : -0.05), z + e); U.push(k * 0.34, z * 0.62); if (j < n && k < 5) { const q = j * 6 + k; I.push(q, q + 1, q + 7, q, q + 7, q + 6); } }); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); gs.push(g); } const g = mergeGeometries(gs)!; g.computeVertexNormals(); const m = new THREE.Mesh(g, lamb({ map: rep(leiraTex(), 1, 1), color: "#ffffd8", side: THREE.DoubleSide, emissive: "#5a8a1c", emissiveIntensity: 0.16 })); m.layers.set(NOINK); R.add(m); }
    R.add(fundoLavoura(alt), plantasLonge(altoTex, alt));
    // clareira: capim ralo nas beiras, pedrinha e torrão
    { const A: Pt[] = [], ps: Pt[] = []; for (let i = 0; i < 90; i++) { const s = 0.06 + 0.08 * rnd(i + 0.6), z = -1.95 + 0.25 * (rnd(i + 0.2) - 0.5), x = -4 + 8 * rnd(i + 0.5); A.push({ p: [x, -0.005, z], s: [s * 1.4, s, s * 1.4], ry: i, cor: ["#b4cc58", "#98b848"][i % 2] }); } for (let i = 0; i < 220; i++) { const s = 0.008 + 0.026 * Math.pow(rnd(i + 0.8), 3); ps.push({ p: [(rnd(i) - 0.5) * 5, s * 0.3, 2.6 - 4.6 * rnd(i + 0.4)], s: [s * 1.3, s * 0.8, s], ry: i, cor: ["#e8c8a0", "#a87850", "#d8b894"][i % 3] }); } R.add(capim(A), instancia(bolota(4, 0.4, 1), lamb({}), ps)); }
    R.add(sombras(Array.from({ length: 14 }, (_, i) => [-3.9 + i * 0.6, -2.05, 0.5, 0.3]), 0.010, 0.5));
    // a fileira nova e a cova que fica quando o pé sai
    const mats = [0, 1, 2].map((k) => folhaMat(novoTex(k), 0.02, 0.14)), terra = lamb({ color: "#7a4c2c" }), W = 640 / 1.15 * UN;
    for (let i = 0; i < NPE; i++) { const x = PE0 + 0.3 * i, m = new THREE.Mesh(pl, mats[i % 3]); m.scale.set(W, W, 1); m.position.set(x, W / 2 - 0.012, FZ); m.rotation.y = 0.3 * (rnd(i) - 0.5); m.castShadow = true; m.layers.set(NOINK); this.pes.push(m); R.add(m);
      const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#3a2014" })); b.scale.z = 0.6; b.position.y = 0.012; b.layers.set(NOINK); g.add(b); g.add(instancia(bolota(2, 0.35, 1), terra, Array.from({ length: 9 }, (_, j) => { const a = j * 0.7 + i, s = 0.022 + 0.018 * rnd(j + i * 9); return { p: [Math.cos(a) * 0.1, 0.008, Math.sin(a) * 0.065] as [number, number, number], s: [s * 1.3, s * 0.8, s] as [number, number, number], ry: a }; }))); g.position.set(x, 0, FZ); this.covas.push(g); R.add(g); }
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 34), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ffd890", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.set(12, 8, -84); m.layers.set(NOINK); m.renderOrder = -1; R.add(m); }
  }
  update(t: number, _c: THREE.Camera, plano: string) { VENTO.value = t; this.pais.update(t); for (let i = 0; i < NPE; i++) { const v = tem(i, t, plano); this.pes[i].visible = v; this.covas[i].visible = !v; } }
  amb(_p: THREE.Vector3) { return new THREE.Color(1.08, 1.02, 0.93); }
  grade(): "day" | "golden" { return "golden"; }
}
