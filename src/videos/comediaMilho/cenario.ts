// Cenários da comédia do milho: PAIOL por dentro e SÍTIO (o fundo da fazenda das carpas com chão de terra; terreiro à esquerda, curral à direita).
import * as THREE from "three";
import { Poeira2, sois, tabuaX, terraTex } from "../trinador/cen_base";
import { NOINK, Pt, TAU, U, ao, box, capim, ctex, cylG, haloTex, instancia, lamb, mesh, rep, rnd, tabuaTex } from "../mundoBoi/pedra";
import { crate, hayBale, lantern, bucket, barrel } from "../formigas/props";
import { Beira } from "../carpas/cen_beira";
import { GALINHA, Mundo, T, eo, cl } from "./contrato";

const GR = ["#ffd23a", "#f7b81f", "#ffe06a", "#eda212"];
/** grãos espalhados no chão: [x, z, raio, quantos] */
const graos = (l: [number, number, number, number][], y = 0.012) => {
  const P: Pt[] = []; l.forEach(([x, z, R, n], j) => { for (let i = 0; i < n; i++) { const a = rnd(i + j * 31 + 0.1) * TAU, r = R * Math.pow(rnd(i + j * 17 + 0.4), 0.75), s = 0.02 + 0.007 * rnd(i + 0.7), alto = Math.max(0, 0.13 * (1 - r / (R * 0.45))) * (n > 150 ? 1 : 0) * rnd(i + 0.33); P.push({ p: [x + Math.cos(a) * r, y + alto, z + Math.sin(a) * r * 0.8], s: [s, s * 0.7, s * 0.8], ry: a * 3, rz: rnd(i) - 0.5, cor: GR[i % 4] }); } });
  return instancia(new THREE.SphereGeometry(1, 8, 6), lamb({ color: "#ffffff", emissive: "#5a3a00", emissiveIntensity: 0.35 }), P);
};
/** saco inteiro de aniagem, com boca amarrada */
const sacoTex = () => ctex("milhoSaco", 256, 256, (g, r) => { g.fillStyle = "#d9b983"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "rgba(140,100,52,0.3)" : "rgba(255,240,200,0.2)"; g.fillRect(0, i * 4, 256, 2); g.fillRect(i * 4, 0, 2, 256); } for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(120,84,44,${U(r, 0.05, 0.16)})`; g.beginPath(); g.arc(r() * 256, r() * 256, U(r, 10, 34), 0, TAU); g.fill(); } });
const sacoCheio = (x: number, z: number, y = 0, ry = 0, deita = false) => { const g = new THREE.Group(), m = lamb({ map: rep(sacoTex(), 2, 2) }), s = mesh(new THREE.SphereGeometry(0.3, 22, 16), m, 0, 0.36, 0), p = s.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 1.25 * (p.getY(i) < -0.2 ? 0.92 : 1)); s.geometry.computeVertexNormals(); g.add(s, mesh(cylG(0.13, 0.07, 0.16, 12), m, 0, 0.76, 0), mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 16).rotateX(Math.PI / 2), lamb({ color: "#8a5a34" }), 0, 0.71, 0)); g.position.set(x, y, z); g.rotation.set(0, ry, 0); if (deita) { g.rotation.z = Math.PI / 2; g.position.y += 0.27; } return g; };
/** espigas penduradas em trança */
const tranca = (x: number, y: number, z: number, n = 6) => { const g = new THREE.Group(), e = lamb({ color: "#ffc62e" }), p = lamb({ color: "#c9b27a" }); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const m = mesh(new THREE.SphereGeometry(0.045, 10, 8), e, s * 0.05, -i * 0.12, 0.03); m.scale.set(1, 2.3, 1); m.rotation.z = s * 0.45; const h = mesh(new THREE.ConeGeometry(0.035, 0.12, 6), p, s * 0.015, -i * 0.12 + 0.09, 0.03); g.add(m, h); } g.add(mesh(cylG(0.012, 0.012, n * 0.12 + 0.2, 5), p, 0, -n * 0.06 + 0.08, 0)); g.position.set(x, y, z); return g; };
/** o terreiro visto pela porta */
const vista = () => ctex("milhoVista", 1024, 1024, (g, r) => { const q = g.createLinearGradient(0, 0, 0, 620); q.addColorStop(0, "#5fb4f2"); q.addColorStop(1, "#fff0c8"); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); for (const [y, c] of [[560, "#9dbfae"], [610, "#7fb35c"], [670, "#5f9f3e"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 28 * Math.sin(x * 0.009 + y) + 12 * Math.sin(x * 0.03)); g.lineTo(1024, 1024); g.fill(); } for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 640 + r() * 40, R = U(r, 22, 52); g.fillStyle = i % 2 ? "#3f8a34" : "#58a843"; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } g.fillStyle = "#d8a468"; g.beginPath(); g.moveTo(300, 1024); g.lineTo(470, 720); g.lineTo(560, 720); g.lineTo(760, 1024); g.fill(); });

export class Paiol implements Mundo {
  root = new THREE.Group(); private folhas: THREE.Group[] = []; private poe: Poeira2;
  constructor() {
    const R = this.root, tb = tabuaTex(), par = lamb({ map: rep(tb, 2.4, 1.9), color: "#c4a88c" }), lado = lamb({ map: rep(tb, 3.2, 1.9), color: "#a08a78" }), viga = lamb({ map: rep(tabuaX(), 1.6, 0.35), color: "#a06c40" });
    sois(R, "#ffdca8", 3.2, "#d0def4", "#8a7058", 2.0, [-3.2, 5.0, 4.8], [0.1, 0.6, -0.8], 3.4);
    // parede do fundo com o vão da porta (x -0,85..0,85, y 0..2,35)
    for (const s of [-1, 1]) { const m = mesh(box(1.9, 3.8, 0.1), par, s * 1.8, 1.9, -2.2, false); m.receiveShadow = true; R.add(m); const p = mesh(new THREE.PlaneGeometry(8, 3.8), lado, s * 2.5, 1.9, 1.6, false); p.rotation.y = -s * Math.PI / 2; R.add(p); R.add(mesh(box(0.14, 2.42, 0.2), viga, s * 0.92, 1.21, -2.15)); }
    R.add(mesh(box(1.7, 1.45, 0.1), par, 0, 3.08, -2.2, false), mesh(box(2.1, 0.16, 0.22), viga, 0, 2.43, -2.14));
    const ch = mesh(new THREE.PlaneGeometry(5.2, 9).rotateX(-Math.PI / 2), lamb({ map: rep(terraTex(), 1.6, 2.6), color: "#e8c8a4" }), 0, 0, 1.6, false); ch.receiveShadow = true; R.add(ch);
    for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(3.4, 8).rotateX(Math.PI / 2), lamb({ map: rep(tb, 3, 1.4), color: "#7a6656", side: THREE.DoubleSide }), s * 1.45, 3.4, 1.4, false); p.rotation.z = -s * 0.42; R.add(p); }
    for (const z of [-1.3, 0.6]) R.add(mesh(box(5, 0.17, 0.14), viga, 0, 2.85, z));
    // lá fora
    { const v = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: vista(), color: "#fff4e0", fog: false })); v.position.set(0, 1.0, -6); v.layers.set(NOINK); const f = mesh(new THREE.PlaneGeometry(6, 4).rotateX(-Math.PI / 2), lamb({ map: rep(terraTex(), 2, 2) }), 0, -0.01, -4.1, false); R.add(v, f); }
    // duas folhas de porta, dobradiça no batente, abrem para dentro
    for (const s of [-1, 1]) { const g = new THREE.Group(), m = lamb({ map: rep(tabuaTex(), 0.7, 1.2), color: "#d2694a" }), t = lamb({ color: "#f3e6cc" }); g.add(mesh(box(0.84, 2.3, 0.06), m, -s * 0.42, 1.17, 0)); for (const y of [0.25, 1.17, 2.1]) g.add(mesh(box(0.84, 0.11, 0.03), t, -s * 0.42, y, 0.045)); g.position.set(s * 0.85, 0, -2.06); this.folhas.push(g); R.add(g); }
    // sacos inteiros nas laterais, espigas, feno, lampião, forcado
    for (const [x, z, y, r] of [[-1.95, -1.55, 0, 0.3], [-2.05, -0.95, 0, 1.2], [-1.98, -1.25, 0.62, 0.7], [2.0, -1.6, 0, 2], [2.1, -1.0, 0, 0.5], [-2.1, 0.3, 0, 0.5]]) R.add(sacoCheio(x, z, y, r)); { const h = hayBale(); h.position.set(2.0, 0, -0.2); h.rotation.y = 1.5; R.add(h); const h2 = hayBale(); h2.position.set(2.05, 0.55, -0.3); h2.rotation.y = 1.7; h2.scale.setScalar(0.9); R.add(h2); }
    for (const [x, y] of [[-1.35, 2.35], [1.3, 2.4], [1.75, 2.2], [-1.85, 2.5]]) R.add(tranca(x, y, -2.1));
    { const l = lantern(); l.position.set(-0.6, 2.35, -1.3); l.scale.setScalar(1.1); R.add(l); const c = lamb({ color: "#c89a5c" }), f = lamb({ color: "#8c96a4" }), g = new THREE.Group(); g.add(mesh(cylG(0.018, 0.018, 1.5, 8), c, 0, 0.75, 0), mesh(box(0.26, 0.03, 0.03), f, 0, 1.5, 0)); for (const x of [-0.12, 0, 0.12]) g.add(mesh(cylG(0.008, 0.012, 0.3, 6), f, x, 1.65, 0)); g.position.set(1.5, 0, -2.02); g.rotation.z = -0.1; R.add(g); }
    R.add(graos([[-0.72, 0.02, 0.5, 260], [0.72, 0.12, 0.5, 260], [0.05, -0.45, 1.5, 420], [1.25, -0.9, 0.6, 120], [-1.35, -0.75, 0.5, 120], [0, 0.9, 1.4, 200]]));
    // claridade da porta no chão e no ar
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ffdf9a", transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(0, 0.03, -1.1); m.layers.set(NOINK); R.add(m); }
    this.poe = new Poeira2(110, [-1.8, 0.2, -1.8, 1.8, 2.5, 1.0], 0.03, "#ffe6a8"); R.add(this.poe.p);
  }
  update(t: number, cam: THREE.Camera) { const k = eo(cl((t + 0.06) / 0.3)), q = 1.72 * k + 0.09 * Math.exp(-Math.max(0, t - 0.2) * 5) * Math.sin(t * 26) * k; this.folhas.forEach((f, i) => { f.rotation.y = (i ? 1 : -1) * q; }); this.poe.update(t, 1, 0.05, cam); }
}

/** marca de casco: duas meias-luas fundas na terra */
const cascoTex = () => ctex("milhoCasco", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (const s of [-1, 1]) for (const [k, c] of [[1.16, "rgba(255,226,180,0.55)"], [1, "#54301a"], [0.66, "#3a1e10"]] as [number, string][]) { g.fillStyle = c; g.save(); g.translate(128 + s * 38, 130); g.scale(k, k); g.beginPath(); g.moveTo(-s * 26, 84); g.bezierCurveTo(s * 44, 92, s * 46, -40, -s * 14, -92); g.bezierCurveTo(-s * 30, -40, -s * 30, 40, -s * 26, 84); g.fill(); g.restore(); } });
export class Sitio implements Mundo {
  root = new THREE.Group(); private beira = new Beira(); private terreiro = new THREE.Group(); private curral = new THREE.Group();
  constructor() {
    const R = this.root, B = this.beira, F = B.fora; B.g.position.y = -0.3; R.add(B.g); (B as unknown as { deque: THREE.Group }).deque.visible = false; void F;
    const ch = mesh(new THREE.PlaneGeometry(40, 14).rotateX(-Math.PI / 2), lamb({ map: rep(terraTex(), 11, 4), color: "#f4d8b0" }), 0, 0.002, 4.75, false); ch.receiveShadow = true; R.add(ch);
    const VD = ["#8fd04a", "#6cb63c", "#a8dc5a", "#57a034"], cp: Pt[] = []; for (let i = 0; i < 260; i++) { const x = -7 + 15 * rnd(i + 0.2), z = -2.28 + 0.4 * rnd(i + 0.5) * rnd(i + 0.9), s = 0.12 + 0.14 * rnd(i + 0.6); cp.push({ p: [x, 0, z], s: [s * 1.3, s, s * 1.3], ry: rnd(i) * 6, cor: VD[i % 4] }); } R.add(capim(cp));
    // terreiro: caixote da galinha, barril, balde, poça do porco, feno
    { const G = this.terreiro, c = crate(0.6); c.position.set(GALINHA[0], 0, GALINHA[2] - 0.12); G.add(c); const A = ao(0.5); A.position.x = GALINHA[0]; A.position.z = GALINHA[2]; G.add(A); const b = barrel(); b.position.set(2.2, 0, -1.6); G.add(b); const k = bucket(); k.position.set(1.75, 0, -1.0); G.add(k); for (const [x, z, r] of [[-4.6, -1.7, 0.2], [-0.75, -1.75, 0.5]]) { const h = hayBale(); h.position.set(x, 0, z); h.rotation.y = r; G.add(h); } R.add(G); }
    // curral: cerca de troncos atrás e dos lados, cocho com feno, fardos
    { const G = this.curral, w = lamb({ map: rep(tabuaX(), 0.4, 1.2), color: "#d8b48a" }), r = lamb({ map: rep(tabuaX(), 1.6, 0.4), color: "#e6c496" }); const X = [1.9, 3.2, 4.5, 5.8, 7.1]; X.forEach((x, i) => { const m = mesh(cylG(0.075, 0.095, 1.4, 9), w, x, 0.68, -2.05); m.rotation.z = (rnd(i) - 0.5) * 0.06; G.add(m); }); for (const y of [0.42, 0.82, 1.2]) G.add(mesh(cylG(0.05, 0.05, 5.4, 8).rotateZ(Math.PI / 2), r, 4.5, y, -1.98)); for (const y of [0.42, 0.82, 1.2]) G.add(mesh(cylG(0.05, 0.05, 3.6, 8).rotateX(Math.PI / 2), r, 5.75, y, -0.2)); for (const z of [-0.8, 0.5, 1.6]) G.add(mesh(cylG(0.075, 0.095, 1.4, 9), w, 5.82, 0.68, z));
      for (const [x, z, q, y] of [[2.35, -1.55, 0.15, 0], [5.15, -1.5, -0.2, 0], [5.1, -1.5, 0.1, 0.55]]) { const h = hayBale(); h.position.set(x, y, z); h.rotation.y = q; G.add(h); }
      const pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm = new THREE.MeshBasicMaterial({ map: cascoTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), pt: Pt[] = []; for (let i = 0; i < 17; i++) { const k = i / 16, x = 0.1 + 3.75 * k, z = 0.75 - 1.5 * k * k + (i % 2 ? 0.15 : -0.15); pt.push({ p: [x, 0.012, z], s: [0.27, 1, 0.29], ry: -Math.PI / 2 + 0.75 * k }); } const pe = instancia(pg, pm, pt, false); pe.layers.set(NOINK); G.add(pe);
      G.add(graos([[1.0, 0.65, 0.35, 24], [2.2, 0.35, 0.4, 24], [3.2, -0.1, 0.4, 24], [3.9, -0.4, 0.6, 60]], 0.014)); R.add(G); }
  }
  update(t: number, cam: THREE.Camera, plano: string) { const c = +plano.slice(1) >= 10; this.curral.visible = c; this.terreiro.visible = !c; this.beira.update(t, cam, plano); void T; }
}
