// Os dois lugares do vídeo do ímã: o PASTO (fazenda das carpas com grama até a câmera) e a BOLSA DO ESTÔMAGO por dentro (favo de mel em 3D).
import * as THREE from "three";
import { Poeira2, sois } from "../trinador/cen_base";
import { NOINK, Pt, TAU, VENTO, capim, ctex, instancia, lamb, mesh, rep, rnd, U } from "../mundoBoi/pedra";
import { hayBale, bucket } from "../formigas/props";
import { Beira, pastoTex } from "../carpas/cen_beira";
import { DUR, V3, cl } from "./contrato";

/** voltas inteiras no vídeo: o que se mexe no fundo repete a cada DUR segundos */
const ciclo = (t: number, n: number, f = 0) => Math.sin(((t / DUR) * n + f) * TAU);
type NuvM = { m: THREE.Mesh; x: number };
export class Pasto {
  root = new THREE.Group(); private beira = new Beira();
  constructor() {
    const R = this.root, B = this.beira; B.g.position.y = -0.3; R.add(B.g); (B as unknown as { deque: THREE.Group }).deque.visible = false;
    const tx = rep(pastoTex(), 11, 4.6), ch = mesh(new THREE.PlaneGeometry(30, 12.4).rotateX(-Math.PI / 2), lamb({ map: tx }), 0, 0.006, 3.55, false); ch.receiveShadow = true; R.add(ch);
    const VD = ["#8fd04a", "#6cb63c", "#a8dc5a", "#57a034", "#c2e468"], cp: Pt[] = [];
    for (let i = 0; i < 420; i++) { const x = -4.4 + 8.8 * rnd(i + 0.2), z = -2.3 + 3.2 * Math.pow(rnd(i + 0.5), 1.1), s = 0.05 + 0.09 * rnd(i + 0.6); if (z > -1.75 && z < -0.95 && x > -1.5 && x < 0.5) continue; cp.push({ p: [x, 0, z], s: [s * 1.5, s, s * 1.5], ry: rnd(i) * 6, cor: VD[i % 5] }); } R.add(capim(cp));
    for (const [x, z, r] of [[-2.9, -2.35, 0.2], [2.35, -2.2, -0.3]]) { const h = hayBale(); h.position.set(x, 0, z); h.rotation.y = r; R.add(h); } { const k = bucket(); k.position.set(1.75, 0, -1.9); R.add(k); }
  }
  /** `w` contínuo na emenda: t no vídeo, t - DUR no último plano */
  update(w: number, cam: THREE.Camera, plano: string) {
    const B = this.beira as unknown as { nuv: NuvM[]; roda: THREE.Group; pass: THREE.Mesh[]; vida: { nuv: NuvM[] } }, c = cam.clone(); c.position.y += 0.3; c.updateMatrixWorld();
    this.beira.update((w * 37.5) / DUR, c, "r" + plano); // 37,5 = 5 voltas da fumaça da chaminé
    [...B.nuv, ...B.vida.nuv].forEach((n, k) => { n.m.position.x = n.x + 3.2 * ciclo(w, 1, k * 0.21); });
    B.roda.rotation.z = (-w / DUR) * TAU * 5; B.pass.forEach((m, k) => { const d = Math.abs(k - 2); m.position.set(9 + (k - 2) * 1.5 + 4 * ciclo(w, 1), 25 - d * 0.75 + 0.3 * ciclo(w, 5, k * 0.16), -60); m.scale.set(1.5, 0.75 * (0.75 + 0.35 * ciclo(w, 40, k * 0.2)), 1); });
    VENTO.value = w;
  }
  amb() { return new THREE.Color(1.0, 0.985, 0.955); }
}

const carneTex = () => ctex("imaCarne", 1024, 1024, (g, r) => { const q = g.createRadialGradient(512, 470, 60, 512, 512, 720); q.addColorStop(0, "#c64a62"); q.addColorStop(0.55, "#94284a"); q.addColorStop(1, "#4a1030"); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); g.lineCap = "round"; for (let i = 0; i < 46; i++) { let x = r() * 1024, y = r() * 1024, a = r() * TAU; g.strokeStyle = i % 3 ? "rgba(255,150,160,0.22)" : "rgba(70,30,110,0.3)"; g.lineWidth = U(r, 4, 13); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += U(r, -0.6, 0.6); x += Math.cos(a) * 42; y += Math.sin(a) * 42; g.lineTo(x, y); } g.stroke(); } });
const caldoTex = () => ctex("imaCaldo", 512, 512, (g, r) => { g.fillStyle = "#8fa63e"; g.fillRect(0, 0, 512, 512); g.lineCap = "round"; for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, a = r() * TAU, L = U(r, 14, 44); g.strokeStyle = ["#5f7f28", "#c3d468", "#a8c04c", "#4f6d24"][i % 4]; g.lineWidth = U(r, 4, 8); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 6, y + Math.sin(a) * L * 0.5 - 6, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } });
/** fundo da bolsa: raio 1, centro na origem, metade de trás; caldo de capim até y CALDO */
export const CALDO = -0.66;
export class Dentro {
  root = new THREE.Group(); private poe: Poeira2; private cal: THREE.Mesh; private bol: THREE.Mesh[] = [];
  constructor() {
    const R = this.root; sois(R, "#ffe6cc", 2.5, "#ffd8d0", "#8a3a50", 1.7, [-1.6, 2.2, 4.6], [0.2, -0.3, -0.3], 2.6);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: carneTex() })); m.position.z = -2.2; m.layers.set(NOINK); R.add(m); }
    // costelas atrás
    for (let i = 0; i < 6; i++) { const x = -2.4 + i * 0.92, c = new THREE.CatmullRomCurve3([new THREE.Vector3(x + 0.35, 2.6, -1.7), new THREE.Vector3(x - 0.1, 0.8, -1.45), new THREE.Vector3(x - 0.05, -0.8, -1.45), new THREE.Vector3(x + 0.4, -2.4, -1.7)]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.1, 10), new THREE.MeshBasicMaterial({ color: "#a84a62" })); m.layers.set(NOINK); R.add(m); }
    // casca da bolsa e favo de mel
    const par = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI), lamb({ color: "#d98a5e", side: THREE.DoubleSide })); par.receiveShadow = true; R.add(par);
    const L: { a: THREE.Vector3; b: THREE.Vector3 }[] = [], pj = (x: number, y: number) => { const r = Math.hypot(x, y), a = Math.min(r, 1.56), s = r < 1e-5 ? 0 : Math.sin(a) / r; return new THREE.Vector3(x * s, y * s, -Math.cos(a)).multiplyScalar(0.985); }, H = 0.125; // projeção igual-distância
    for (let j = -12; j <= 12; j++) for (let i = -8; i <= 8; i++) { const cx = i * H * Math.sqrt(3) + (j & 1 ? (H * Math.sqrt(3)) / 2 : 0), cy = j * H * 1.5; if (Math.hypot(cx, cy) > 1.5) continue; for (let k = 0; k < 3; k++) { const v = (q: number) => pj(cx + H * Math.cos(TAU * (q / 6 + 1 / 12)), cy + H * Math.sin(TAU * (q / 6 + 1 / 12))); L.push({ a: v(k), b: v(k + 1) }); } }
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.026, 1, 7), lamb({ color: "#ffc79a" }), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); L.forEach(({ a, b }, i) => { const d = b.clone().sub(a), n = d.length(); im.setMatrixAt(i, M.compose(a.clone().add(b).multiplyScalar(0.5), Q.setFromUnitVectors(Y, d.normalize()), new THREE.Vector3(1, n * 1.04, 1))); }); im.frustumCulled = false; im.layers.set(NOINK); R.add(im);
    // borda cortada: anel com a abertura do cano em cima
    { const P: THREE.Vector3[] = []; const a0 = 104; for (let i = 0; i <= 60; i++) { const a = ((a0 + (332 * i) / 60) * Math.PI) / 180; P.push(new THREE.Vector3(Math.cos(a) * 1.03, Math.sin(a) * 1.03, 0)); } P.unshift(new THREE.Vector3(-0.3, 2.6, 0), new THREE.Vector3(-0.27, 1.5, 0)); P.push(new THREE.Vector3(0.27, 1.5, 0), new THREE.Vector3(0.3, 2.6, 0)); R.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, 0.062, 12), lamb({ color: "#f6a0a6" }), 0, 0, 0)); }
    { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 1.75, 24, 1, true, Math.PI / 2, Math.PI), lamb({ color: "#c65a6c", side: THREE.DoubleSide })); m.position.y = 1.8; R.add(m); }
    // caldo verde no fundo: tampa e frente
    { const r = Math.sqrt(1 - CALDO * CALDO), ct = lamb({ map: rep(caldoTex(), 1, 1) }), tampa = new THREE.Mesh(new THREE.CircleGeometry(r * 0.985, 48, 0, Math.PI).rotateX(-Math.PI / 2), ct); tampa.position.y = CALDO; tampa.receiveShadow = true; R.add(tampa);
      const S = new THREE.Shape(), a = Math.asin(CALDO); S.moveTo(-r, CALDO); for (let i = 0; i <= 40; i++) { const q = Math.PI - a + ((Math.PI + 2 * a) * i) / 40; S.lineTo(Math.cos(q), Math.sin(q)); } const g = new THREE.ShapeGeometry(S, 1), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.6, p.getY(i) * 0.6); this.cal = new THREE.Mesh(g, lamb({ map: caldoTex(), color: "#c8d890" })); this.cal.position.z = -0.1; this.cal.receiveShadow = true; R.add(this.cal); }
    // o estômago grande, ao lado esquerdo
    { const m = mesh(new THREE.SphereGeometry(1.25, 40, 28), lamb({ map: rep(caldoTex(), 3, 2), color: "#c6cf94" }), -2.28, 0.25, -0.75); R.add(m); }
    // parede fina entre a bolsa e o coração
    { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(1.0, 2.4, -0.15), new THREE.Vector3(1.2, 1.0, -0.15), new THREE.Vector3(1.2, 0, -0.15), new THREE.Vector3(1.1, -0.9, -0.15), new THREE.Vector3(0.7, -2.0, -0.15)]); R.add(mesh(new THREE.TubeGeometry(c, 50, 0.045, 10), lamb({ color: "#b02c46" }), 0, 0, 0)); }
    { const bm = new THREE.MeshBasicMaterial({ color: "#eef6b8", transparent: true, opacity: 0.75, depthWrite: false }); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02 + 0.014 * rnd(i), 12, 9), bm); b.layers.set(NOINK); this.bol.push(b); R.add(b); } }
    this.poe = new Poeira2(60, [-1.1, -0.9, -0.5, 1.9, 1.3, 0.9], 0.02, "#ffd8b8"); R.add(this.poe.p);
    R.userData.fog = null; void instancia;
  }
  update(t: number, cam: THREE.Camera) { this.poe.update(t, 1, 0.05, cam); this.bol.forEach((b, i) => { const k = (t * (0.35 + 0.2 * rnd(i + 0.3)) + rnd(i)) % 1; b.position.set(-0.6 + 1.2 * rnd(i + 0.7), -0.92 + 0.28 * k, 0.0); b.scale.setScalar(cl(k * 5) * cl((1 - k) * 8)); }); }
  amb() { return new THREE.Color(1.0, 0.93, 0.9); }
}
export type { V3 };
