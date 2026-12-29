// Cenários: CAMPO (baixada, rio, casa, cerca, porteira, morro; de dia e na enchente), CHÃO das formigas e LABORATÓRIO.
import * as THREE from "three";
import { Ceu, NOINK, Paisagem, chaoG, chaoMat, gramaTex, sois, tabuaX, terraTex } from "../trinador/cen_base";
import { Pt, TAU, U, ao, bolota, box, capim, ctex, cylG, haloTex, instancia, lamb, matoTex, mesh, moitas, rep, rnd, tabuaTex } from "../mundoBoi/pedra";
import { barrel, bucket, crate, hayBale, lantern, telhaRoof } from "../formigas/props";
import { detailedTree, groundDetail } from "../formigas/detail";
import { Ant, LEAF } from "../formigas/ants";
import { HOUSE, Mundo, NOITE, PLANOS, V3, alto, cl, eo, mix, nivel, planoIdx, raio, ss } from "./contrato";

const FT = "NunitoBlack, DejaVu Sans, sans-serif";
const letreiro = (key: string, w: number, h: number, fundo: string, cor: string, l: [string, number, number][]) => ctex(key, w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = cor; g.lineWidth = h * 0.035; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle"; for (const [s, px, y] of l) { g.font = `900 ${px}px ${FT}`; g.fillText(s, w / 2, y); } });
const sem = <T extends THREE.Object3D>(o: T, ordem?: number) => { o.traverse((c) => { c.layers.set(NOINK); if (ordem !== undefined) c.renderOrder = ordem; }); return o; };

/** mostrador redondo com ponteiro: k 1 = pressão alta, 0 = baixa */
class Relogio {
  g = new THREE.Group(); private p = new THREE.Group();
  constructor(R: number) {
    const f = ctex("chuvaRelogio", 512, 512, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 512, 512); for (const [a0, a1, c] of [[0.78, 1.32, "#5b8fd8"], [1.32, 1.68, "#f3d06a"], [1.68, 2.22, "#f08a3c"]] as [number, number, string][]) { g.strokeStyle = c; g.lineWidth = 46; g.beginPath(); g.arc(256, 256, 196, a0 * Math.PI, a1 * Math.PI); g.stroke(); } g.strokeStyle = "#2a1c2c"; g.lineWidth = 7; for (let i = 0; i <= 12; i++) { const a = (0.78 + (1.44 * i) / 12) * Math.PI; g.beginPath(); g.moveTo(256 + Math.cos(a) * 172, 256 + Math.sin(a) * 172); g.lineTo(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150); g.stroke(); } g.fillStyle = "#2a1c2c"; g.textAlign = "center"; g.font = `900 58px ${FT}`; g.fillText("PRESSÃO", 256, 376); g.font = `900 40px ${FT}`; g.fillText("BAIXA", 146, 440); g.fillText("ALTA", 372, 440); });
    const aro = mesh(cylG(R * 1.12, R * 1.12, R * 0.3, 40).rotateX(Math.PI / 2), lamb({ color: "#b8863a" }), 0, 0, 0), d = new THREE.Mesh(new THREE.CircleGeometry(R, 40), lamb({ map: f, emissive: "#ffffff", emissiveMap: f, emissiveIntensity: 0.25 })); d.position.z = R * 0.16;
    this.p.add(mesh(box(R * 0.07, R * 0.78, R * 0.04), lamb({ color: "#c8262c" }), 0, R * 0.3, 0)); this.p.position.z = R * 0.22; const e = mesh(cylG(R * 0.09, R * 0.09, R * 0.1, 16).rotateX(Math.PI / 2), lamb({ color: "#2a1c2c" }), 0, 0, R * 0.24); this.g.add(aro, d, this.p, e);
  }
  k(k: number, t: number) { this.p.rotation.z = mix(1.75, -1.75, k) + 0.03 * Math.sin(t * 23); }
}

/** chuva: riscos numa caixa em volta da câmera, e anéis na água */
class Chuva {
  p: THREE.InstancedMesh; a: THREE.InstancedMesh; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private S = new THREE.Vector3(); private V = new THREE.Vector3();
  constructor(private n = 900, private na = 130) {
    this.p = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#d4e2ff", transparent: true, opacity: 0.42, depthWrite: false, fog: false, side: THREE.DoubleSide }), n);
    this.a = new THREE.InstancedMesh(new THREE.RingGeometry(0.72, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e8f0ff", transparent: true, opacity: 0.4, depthWrite: false }), na);
    for (const m of [this.p, this.a]) { m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = 4; }
  }
  update(t: number, cam: THREE.Camera, y: number) {
    const f = (v: number) => v - Math.floor(v), c = cam.position, d = new THREE.Vector3(); cam.getWorldDirection(d); this.Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-d.x, -d.z)); this.Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.1));
    for (let i = 0; i < this.n; i++) { const r = 1.3 + 9 * Math.pow(rnd(i + 0.1), 0.8), lat = (rnd(i + 0.4) - 0.5) * r * 1.25, u = f(rnd(i + 0.7) - t * (13 / 9) * (0.85 + 0.3 * rnd(i + 0.2))), yy = (u - 0.5) * 9; this.V.set(c.x + d.x * r - d.z * lat - yy * 0.1 * -d.z, c.y + yy, c.z + d.z * r + d.x * lat - yy * 0.1 * d.x); this.S.set(0.006 + 0.0012 * r, 0.5 + 0.35 * rnd(i + 0.9), 1); this.M.compose(this.V, this.Q, this.S); this.p.setMatrixAt(i, this.M); }
    this.p.instanceMatrix.needsUpdate = true; const I = new THREE.Quaternion();
    for (let i = 0; i < this.na; i++) { const q = t * 2.4 + rnd(i) * 7, n = Math.floor(q), k = q - n, r = 2 + 12 * rnd(i * 3.1 + n * 0.37), l = (rnd(i * 1.7 + n * 0.71) - 0.5) * r * 1.2, s = 0.04 + 0.22 * k; this.V.set(c.x + d.x * r - d.z * l, y + 0.02, c.z + d.z * r + d.x * l); this.S.set(s, 1, s * (1 - k > 0.05 ? 1 : 0)); this.M.compose(this.V, I, this.S); this.a.setMatrixAt(i, this.M); }
    this.a.instanceMatrix.needsUpdate = true;
  }
}
const aguaTex = (key: string, base: string, luz: string, esc: string) => ctex(key, 1024, 1024, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); g.lineCap = "round"; for (let i = 0; i < 620; i++) { const x = r() * 1024, y = r() * 1024, L = U(r, 26, 120), c = r() > 0.5 ? luz : esc; g.strokeStyle = c; g.globalAlpha = U(r, 0.25, 0.75); g.lineWidth = U(r, 3, 9); for (const dx of [0, -1024]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + L / 2, y - U(r, 4, 12), x + dx + L, y); g.stroke(); } } g.globalAlpha = 1; });
/** risco de raio, desenhado num cartão longe */
const raioTex = () => ctex("chuvaRaio", 512, 1024, (g, r) => { g.clearRect(0, 0, 512, 1024); const f = (x: number, y: number, w: number, a: number) => { while (y < 1000 && w > 1.4) { const nx = x + U(r, -46, 46) + a * 26, ny = y + U(r, 34, 78); for (const [k, c] of [[5, "rgba(150,170,255,0.18)"], [2.2, "rgba(190,205,255,0.5)"], [1, "#ffffff"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); } if (r() > 0.72) f(nx, ny, w * 0.5, r() > 0.5 ? 1 : -1); x = nx; y = ny; w *= 0.965; } }; f(256, 0, 9, 0); });

export class Campo implements Mundo {
  root = new THREE.Group(); private pais = new Paisagem(0.8, 0.5); private luz; private chuva = new Chuva(); private agua: THREE.Mesh; private dia; private noite; private folha = new THREE.Group(); private bal = new THREE.Group(); private braco = new THREE.Group(); private pratos: THREE.Group[] = []; private bar = new Relogio(0.24); private poste = new THREE.Group(); private jan: THREE.MeshLambertMaterial[] = []; private boia: THREE.Object3D[] = []; private luzJ: THREE.Mesh[] = []; private raio: THREE.Mesh; private lamp: THREE.Group; private halo: THREE.Mesh; private espuma: THREE.Mesh; private chao;
  constructor() {
    const R = this.root; R.add(this.pais.g); this.luz = sois(R, "#fff0cc", 3.0, "#dce8ff", "#8a9a58", 1.9); { const s = this.luz.sol.shadow.camera; s.left = s.bottom = -9; s.right = s.top = 9; s.far = 60; s.updateProjectionMatrix(); this.luz.sol.shadow.normalBias = 0.05; }
    const caminho = (x: number, z: number) => Math.abs(z + 2.5) < 1.1 && x > 0.6 || (x > 1.1 && x < 3.2 && z > -3 && z < 1.5);
    this.chao = chaoMat(terraTex(), gramaTex()); const ch = mesh(chaoG(9, 150, 64, 240, alto, (x, z) => { const h = alto(x, z); return h < -0.12 ? 0.1 : caminho(x, z) ? 0.36 : Math.abs(x - HOUSE[0]) < 3 && z > -4 && z < -1.8 ? 0.42 : 0.95; }, 250, 190), this.chao.m, 0, 0, 0, false); ch.receiveShadow = true; R.add(ch);
    // capim, flores, moitas, árvores
    const VD = ["#9ada52", "#74bd40", "#b4e464", "#5fa83a"], cp: Pt[] = []; for (let i = 0; i < 2100; i++) { const x = -11 + 28 * rnd(i + 0.2), z = 3.4 - 13.5 * Math.pow(rnd(i + 0.5), 0.9), h = alto(x, z); if (h < -0.1 || caminho(x, z) || (Math.abs(x - HOUSE[0]) < 2.7 && z < -2 && z > -7.2)) continue; const s = 0.09 + 0.12 * rnd(i + 0.6); cp.push({ p: [x, h - 0.01, z], s: [s * 1.5, s, s * 1.5], ry: rnd(i) * 6, cor: VD[i % 4] }); } R.add(capim(cp));
    R.add(groundDetail(-9, 2.6, -8.5, 2.2, (x, z) => !caminho(x, z) && z !== 0 && Math.abs(z + 1) > 0.35 && !(Math.abs(x - HOUSE[0]) < 3 && z < -1.8), 4, 0.55));
    const mt: Pt[] = []; for (let i = 0; i < 90; i++) { const x = -34 + 74 * rnd(i + 0.31), z = -16 - 34 * rnd(i + 0.77), s = 0.7 + 1.5 * rnd(i + 0.13), h = alto(x, z); if (h > 0) mt.push({ p: [x, h + s * 0.25, z], s, ry: i }); } for (let i = 0; i < 40; i++) { const z = -26 + 30 * rnd(i + 0.4), x = 22 + 9 * rnd(i + 0.9), s = 1.3 + 1.7 * rnd(i + 0.2); mt.push({ p: [x, alto(x, z) + s * 0.3, z], s, ry: i }); } for (let i = 0; i < 24; i++) { const z = -24 + 22 * rnd(i + 0.4), x = -17 - 8 * rnd(i + 0.9), s = 1 + 1.4 * rnd(i + 0.2); mt.push({ p: [x, alto(x, z) + s * 0.3, z], s, ry: i }); } R.add(moitas(mt, "chuva", ["#4c8a34", "#66a844", "#7cbc4e", "#569638", "#8ccc58"]));
    for (const [x, z, s, c] of [[-9.5, -16, 1.4, "#4f9a3c"], [-1.2, -8.2, 1.0, "#5aa63e"], [15.2, -5.4, 1.5, "#4f9a3c"], [18.0, -3.2, 1.3, "#5aa63e"], [12.6, -8.5, 1.2, "#f2c230"], [-17, -15.5, 1.3, "#5aa63e"], [-6, -19, 1.7, "#4f9a3c"], [3.5, -24, 1.8, "#5aa63e"], [-15, -23, 1.9, "#4f9a3c"]] as [number, number, number, string][]) { const a = detailedTree(x, z, s, c, x * 3.1); a.position.y += alto(x, z) - 0.05; R.add(a); }
    // cerca: segue o relevo; a porteira fica entre 1,2 e 3,0
    const mou = lamb({ map: rep(tabuaX(), 0.4, 1.2), color: "#d8b48a" }), reg = lamb({ map: rep(tabuaX(), 1.6, 0.4), color: "#e6c496" }), Z = -0.9;
    const cerca = (xs: number[]) => xs.forEach((x, i) => { const h = alto(x, Z), m = mesh(cylG(0.075, 0.095, 1.5, 9), mou, x, h + 0.68, Z); m.rotation.z = (rnd(i) - 0.5) * 0.05; R.add(m); const n = xs[i + 1]; if (n === undefined) return; const hn = alto(n, Z), L = Math.hypot(n - x, hn - h), q = Math.atan2(hn - h, n - x); for (const y of [0.4, 0.78, 1.14]) { const b = mesh(box(L + 0.1, 0.13, 0.06), reg, (x + n) / 2, (h + hn) / 2 + y, Z + 0.09); b.rotation.z = q; R.add(b); } });
    cerca([-9.6, -8.1, -6.6, -5.1, -3.6, -2.1, -0.45, 1.15]); cerca([3.1, 4.4]);
    { const F = this.folha, w = 1.82; for (const y of [0.3, 0.62, 0.94, 1.26]) F.add(mesh(box(w, 0.11, 0.05), reg, w / 2, y, 0)); for (const x of [0.06, w - 0.05]) F.add(mesh(box(0.11, 1.2, 0.07), mou, x, 0.76, 0)); const d = mesh(box(Math.hypot(w, 0.9), 0.09, 0.04), reg, w / 2, 0.78, 0.04); d.rotation.z = Math.atan2(0.9, w); F.add(d); F.position.set(1.22, 0, Z + 0.1); R.add(F); }
    // casa do Tonho
    { const H = new THREE.Group(), W = 4.4, D = 3.2, h = 2.3, par = lamb({ map: rep(ctex("chuvaParede", 256, 256, (g) => { g.fillStyle = "#8ecbe8"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#9ad4ee" : "#84c2e0"; g.fillRect(i * 64, 0, 64, 256); g.fillStyle = "#4a88a8"; g.fillRect(i * 64, 0, 4, 256); g.fillStyle = "#b8e4f6"; g.fillRect(i * 64 + 5, 0, 4, 256); } }), 1.6, 1) }), br = lamb({ color: "#fff6e4" }); H.add(mesh(box(W, h, D), par, 0, h / 2, 0));
      const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, D / 2 * Math.tan(0.5)); for (const s of [-1, 1]) { const m = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), par, s * (W / 2 - 0.05) - 0.05, h, 0); m.rotation.y = Math.PI / 2; H.add(m); }
      for (const s of [-1, 1]) { const L = 2.2, r = telhaRoof(W + 0.6, L, "#cf6242"); r.position.set(0, h + 0.88 - Math.sin(0.5) * L / 2 + 0.03, s * Math.cos(0.5) * L / 2); r.rotation.x = s * 0.5; H.add(r); } H.add(mesh(cylG(0.11, 0.11, W + 0.6, 10).rotateZ(Math.PI / 2), lamb({ color: "#b4502f" }), 0, h + 0.95, 0));
      const porta = lamb({ map: rep(tabuaTex(), 0.6, 1), color: "#c2402f" }); H.add(mesh(box(0.98, 2.0, 0.1), br, 0.1, 1.0, D / 2), mesh(box(0.82, 1.9, 0.12), porta, 0.1, 0.95, D / 2 + 0.02));
      for (const x of [-1.35, 1.45]) { const v = lamb({ color: "#6fa8c8", emissive: "#ffb840", emissiveIntensity: 0 }); this.jan.push(v); H.add(mesh(box(0.96, 0.96, 0.08), br, x, 1.35, D / 2), mesh(box(0.8, 0.8, 0.1), v, x, 1.35, D / 2 + 0.01), mesh(box(0.05, 0.8, 0.12), br, x, 1.35, D / 2 + 0.02), mesh(box(0.8, 0.05, 0.12), br, x, 1.35, D / 2 + 0.02)); const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ffb84a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); l.position.set(x, 1.35, D / 2 + 0.3); sem(l, 3); this.luzJ.push(l); H.add(l); }
      for (const s of [-1, 1]) for (const f of [-1, 1]) H.add(mesh(box(0.13, h, 0.13), br, s * W / 2, h / 2, f * D / 2)); H.add(mesh(box(1.5, 0.1, 0.7), mou, 0.1, 0.05, D / 2 + 0.4)); H.position.set(...HOUSE); R.add(H); const A = ao(2.7, 2.1); A.position.x = HOUSE[0]; A.position.z = HOUSE[2]; R.add(A); }
    // balança do ar e barômetro
    { const B = this.bal, fe = lamb({ color: "#8a5a34" }), la = lamb({ color: "#d8a440" }); B.add(mesh(cylG(0.34, 0.4, 0.62, 20), lamb({ map: rep(tabuaX(), 1, 1), color: "#c89868" }), 0, 0.31, 0), mesh(cylG(0.17, 0.2, 0.07, 20), la, 0, 0.66, 0), mesh(cylG(0.03, 0.035, 0.95, 12), la, 0, 1.1, 0), mesh(new THREE.SphereGeometry(0.055, 16, 12), la, 0, 1.6, 0)); void fe; this.braco.position.set(0, 1.52, 0); this.braco.add(mesh(box(0.92, 0.05, 0.05), la, 0, 0, 0.02)); B.add(this.braco);
      for (const s of [-1, 1]) { const q = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5, m = mesh(cylG(0.006, 0.006, 0.44, 5), la, Math.cos(a) * 0.095, -0.2, Math.sin(a) * 0.095); m.rotation.set(-Math.sin(a) * 0.44, 0, Math.cos(a) * 0.44); q.add(m); } q.add(mesh(cylG(0.23, 0.17, 0.05, 24), la, 0, -0.42, 0)); this.pratos.push(q); B.add(q); }
      const v = mesh(cylG(0.15, 0.15, 0.27, 24), new THREE.MeshLambertMaterial({ color: "#bfeaff", transparent: true, opacity: 0.5, emissive: "#8fd8ff", emissiveIntensity: 0.35 }), 0, -0.26, 0), rt = mesh(cylG(0.153, 0.153, 0.15, 24), lamb({ color: "#ffffff" }), 0, -0.27, 0); rt.visible = false; const et = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), lamb({ map: letreiro("chuvaAr", 256, 166, "#ffffff", "#2a5a9c", [["AR", 128, 88]]), emissive: "#ffffff", emissiveIntensity: 0.1 })); et.position.set(0, -0.26, 0.156); this.pratos[0].add(v, et, mesh(cylG(0.16, 0.16, 0.05, 24), lamb({ color: "#c2402f" }), 0, -0.1, 0));
      const ps = mesh(cylG(0.1, 0.13, 0.2, 20), lamb({ color: "#59606e" }), 0, -0.3, 0), e2 = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.1), lamb({ map: letreiro("chuvaPeso", 256, 150, "#59606e", "#fff2c8", [["PESO", 74, 80]]) })); e2.position.set(0, -0.29, 0.128); this.pratos[1].add(ps, e2, mesh(cylG(0.04, 0.04, 0.07, 12), lamb({ color: "#59606e" }), 0, -0.17, 0)); B.position.set(0.25, 0, 0.2); R.add(B); }
    this.poste.add(this.bar.g); this.bar.g.position.set(-0.45, 1.33, -0.72); R.add(this.poste);
    // água, espuma, coisas boiando, chuva e raio
    this.dia = rep(aguaTex("chuvaAguaD", "#5aa8d8", "#d8f2ff", "#3a80b8"), 40, 40); this.noite = rep(aguaTex("chuvaAguaN", "#7a6450", "#c8b294", "#554438"), 40, 40); for (const x of [this.dia, this.noite]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
    this.agua = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.dia })); this.agua.layers.set(NOINK); R.add(this.agua);
    this.espuma = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#f4ecdc", transparent: true, opacity: 0.6, depthWrite: false })); this.espuma.scale.set(7, 1, 5.6); this.espuma.position.set(HOUSE[0], 0, HOUSE[2]); sem(this.espuma, 2); R.add(this.espuma);
    for (const [o, x, z] of [[barrel(), -1.7, -3.0], [crate(0.55), -7.6, -2.6], [bucket(), -3.1, -1.9], [hayBale(), 0.9, -6.4], [barrel(), -8.8, -7.6]] as [THREE.Object3D, number, number][]) { o.position.set(x, 0, z); o.userData.p = [x, z]; this.boia.push(o); R.add(o); }
    this.raio = new THREE.Mesh(new THREE.PlaneGeometry(26, 52), new THREE.MeshBasicMaterial({ map: raioTex(), transparent: true, opacity: 0, depthWrite: false, fog: false })); sem(this.raio, -4); R.add(this.raio, this.chuva.p, this.chuva.a);
    this.lamp = lantern(); this.lamp.scale.setScalar(1.2); this.lamp.position.set(10.1, alto(10.1, -2.5), -2.5); { const g = new THREE.PlaneGeometry(5.4, 5.4, 48, 48).rotateX(-Math.PI / 2), q = g.attributes.position, cor: number[] = []; for (let i = 0; i < q.count; i++) { q.setY(i, alto(10.1 + q.getX(i), -2.5 + q.getZ(i)) - alto(10.1, -2.5) + 0.05); const f = 1 - ss(cl(Math.hypot(q.getX(i), q.getZ(i)) / 2.5)); cor.push(f, f, f); } g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); // poça de luz deitada no chão: nunca passa na frente de ninguém
      this.halo = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffb040", transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.halo.position.copy(this.lamp.position); sem(this.halo, 3); } R.add(this.lamp, this.halo);
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    const n = t >= NOITE, f = n ? raio(t) : 0, P = this.pais, L = this.luz, pl = PLANOS[planoIdx(t)], lk = pl.cam[0].look;
    if (n) { P.ceu.look({ top: "#141a3a", hor: "#3a4672", low: "#2c3658", nuvem: 1, cob: 0.14, nuvCor: "#5a668e", nuvSom: "#222a4c" }); P.S[0].cor("#20304a", "#3a4a6c"); P.S[1].cor("#26345a", "#3f4e78"); P.S[2].cor("#2c3a64", "#455482"); P.nuvem("#4a567e", 0.85); this.root.userData.fog = new THREE.FogExp2(new THREE.Color("#33406a").lerp(new THREE.Color("#a8b8ec"), 0.6 * f), 0.017); }
    else { P.ceu.look({ top: "#2f8ee8", hor: "#cdeafa", low: "#d8e8b0", sol: [-0.5, 0.62, -0.6], solCor: "#ffd070", solK: 0.5 }); P.S[0].cor("#5a9c4c", "#b8d880"); P.S[1].cor("#5c9a8a", "#c8dcb0"); P.S[2].cor("#7ca0d4", "#dce8ec"); P.nuvem("#ffffff", 0); this.root.userData.fog = new THREE.FogExp2("#cfe8f0", 0.006); }
    P.update(t); P.ceu.t(t); L.sol.color.set(n ? "#a8bcff" : "#fff0cc"); L.sol.intensity = n ? 1.25 + 3.2 * f : 3.0; L.hemi.color.set(n ? "#7488c8" : "#dce8ff"); L.hemi.groundColor.set(n ? "#3a3a58" : "#8a9a58"); L.hemi.intensity = n ? 1.35 + 1.6 * f : 1.9;
    L.sol.target.position.set(lk[0], alto(lk[0], lk[2]) * 0.8, lk[2]); L.sol.position.copy(L.sol.target.position).add(new THREE.Vector3(-9, 15, 11)); L.sol.target.updateMatrixWorld();
    const y = nivel(t), m = this.agua.material as THREE.MeshBasicMaterial, tx = n ? this.noite : this.dia; if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } tx.offset.set(-t * (n ? 0.16 : 0.05), 0.02 * Math.sin(t)); m.color.set(n ? "#d2c6d4" : "#ffffff").lerp(new THREE.Color("#ffffff"), 0.6 * f); this.agua.position.y = y;
    const ch = n && y > 0.05; this.espuma.visible = ch; this.espuma.position.y = y + 0.02; (this.espuma.material as THREE.MeshBasicMaterial).opacity = 0.42 + 0.1 * Math.sin(t * 3);
    this.boia.forEach((o, i) => { const [x, z] = o.userData.p as number[], b = ch && y > 0.25; o.position.set(x + (b ? 0.35 * (t - 53) : 0), b ? y - 0.3 + 0.05 * Math.sin(t * 2 + i) : 0, z); o.rotation.set(b ? 0.25 * Math.sin(t * 1.4 + i) : 0, i, b ? 0.35 + 0.15 * Math.sin(t * 1.7 + i * 2) : 0); });
    this.chuva.p.visible = this.chuva.a.visible = t >= 50.9; if (t >= 50.9) { this.chuva.update(t, cam, Math.max(y, 0.02)); this.chuva.a.visible = y > 0.02 && pl.id !== "s35" && pl.id !== "s41"; }
    const d = new THREE.Vector3(); cam.getWorldDirection(d); const lado = ((Math.floor(t * 1.3) * 37) % 5 - 2) * 0.05, az = Math.atan2(d.x, -d.z) + lado; this.raio.position.set(cam.position.x + Math.sin(az) * 80, cam.position.y + 24, cam.position.z - Math.cos(az) * 80); this.raio.rotation.set(0, -az, 0); (this.raio.material as THREE.MeshBasicMaterial).opacity = f > 0.3 ? f : 0;
    const ac = n && y < 0.7; for (const j of this.jan) { j.emissiveIntensity = ac ? 0.75 : 0; j.color.set(ac ? "#8a6a30" : n ? "#2c4468" : "#6fa8c8"); } for (const l of this.luzJ) (l.material as THREE.MeshBasicMaterial).opacity = ac ? 0.32 : 0;
    this.lamp.visible = this.halo.visible = n; (this.halo.material as THREE.MeshBasicMaterial).opacity = 0.42 + 0.05 * Math.sin(t * 9);
    this.folha.rotation.y = pl.id === "s17" ? -1.5 * ss(cl((t - 27.25) / 0.75)) : (t < 26 && t > 4.9) || (t > 33.6 && t < 42) ? 0 : -1.5;
    this.bal.visible = pl.id === "s22" || pl.id === "s23"; const q = 0.3 * ss(cl((t - 36.9) / 1.3)) + 0.015 * Math.sin(t * 5); this.braco.rotation.z = -q; this.pratos.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.44 * Math.cos(q), 1.52 - s * 0.44 * Math.sin(q), 0.02); });
    this.poste.visible = pl.id === "s24"; this.bar.k(1 - 0.92 * ss(cl((t - 38.85) / 0.75)), t);
  }
}

// ---------------- CHÃO: a formiga do tamanho de um cachorro
export class Chao implements Mundo {
  root = new THREE.Group(); private fila: Ant[] = []; private merc = new THREE.Group(); private porta: THREE.Mesh; private carro = new THREE.Group(); private ceu = new Ceu(300); private so = new Ant({ scale: 1.15, seed: 3 });
  constructor() {
    const R = this.root; R.add(this.ceu.m); this.ceu.look({ top: "#2f8ee8", hor: "#cdeafa", low: "#a8cc70", sol: [-0.5, 0.6, -0.6], solCor: "#ffd070", solK: 0.4 }); R.userData.fog = new THREE.FogExp2("#d8ecc8", 0.022);
    const L = sois(R, "#fff0cc", 3.0, "#dce8ff", "#a88a58", 1.9, [-5, 8.6, 6], [0.8, 0, -0.5], 5.5); void L;
    const ch = mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), lamb({ map: rep(terraTex(), 9, 9), color: "#f0d0a4" }), 0, 0, -10, false); ch.receiveShadow = true; R.add(ch);
    const VD = ["#8fd04a", "#6cb63c", "#a8dc5a", "#57a034"], cp: Pt[] = []; for (let i = 0; i < 230; i++) { const x = -12 + 26 * rnd(i + 0.2), z = -3.4 - 9 * rnd(i + 0.5), s = 1.3 + 2.2 * rnd(i + 0.6); cp.push({ p: [x, 0, z], s: [s, s * 1.25, s], ry: rnd(i) * 6, cor: VD[i % 4] }); } for (let i = 0; i < 26; i++) { const s = 0.35 + 0.4 * rnd(i + 0.6); cp.push({ p: [-5 + 11 * rnd(i + 0.7), 0, 0.95 + 0.5 * rnd(i + 0.1)], s: [s * 0.8, s * 0.6, s * 0.8], ry: i, cor: VD[i % 4] }); } R.add(capim(cp));
    const pd: Pt[] = []; for (let i = 0; i < 120; i++) { const z = -4 + 5.5 * rnd(i + 0.4); if (z > -1.75 && z < 0.6) continue; const s = 0.06 + 0.2 * rnd(i + 0.8); pd.push({ p: [-7 + 15 * rnd(i + 0.1), s * 0.3, z], s: [s, s * 0.7, s], ry: i, cor: ["#d8c0a0", "#b89470", "#e8d8bc"][i % 3] }); } R.add(instancia(bolota(3, 0.35, 2), lamb({ color: "#ffffff" }), pd));
    R.add(moitas(Array.from({ length: 26 }, (_, i) => ({ p: [-26 + 2.1 * i, 1.5, -16 - 5 * rnd(i)] as V3, s: 3 + 2 * rnd(i + 0.3), ry: i })), "chuva", ["#4c8a34", "#66a844", "#7cbc4e", "#569638", "#8ccc58"]));
    for (let i = 0; i < 18; i++) { const a = new Ant({ scale: 0.92, seed: i, leaf: i }); if (i % 3) a.carry.scale.setScalar(1.15 + 0.35 * rnd(i)); this.fila.push(a); R.add(a.root); } R.add(this.so.root); this.so.carry.scale.setScalar(1.3);
    // formigueiro-mercado: monte de terra, porta de enrolar quase fechada, letreiro
    { const M = this.merc, terra = lamb({ map: rep(terraTex(), 3, 2), color: "#d8a070" }), mo = mesh(bolota(4, 0.12, 4, [1.9, 1.35, 1.3]), terra, 0, 0.1, -1.0); M.add(mo); M.add(mesh(box(1.7, 1.2, 0.5), lamb({ color: "#f4e6c8" }), 0, 0.6, 0.05), mesh(box(1.2, 0.92, 0.04), lamb({ color: "#2a1a14", emissive: "#ff9a30", emissiveIntensity: 0.25 }), 0, 0.46, 0.31));
      this.porta = mesh(box(1.2, 0.92, 0.05), lamb({ map: ctex("chuvaPorta", 128, 256, (g) => { g.fillStyle = "#9aa6b4"; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 256; y += 22) { g.fillStyle = "#6c7888"; g.fillRect(0, y, 128, 6); g.fillStyle = "#c8d2dc"; g.fillRect(0, y + 8, 128, 4); } }) }), 0, 1.0, 0.33); M.add(this.porta);
      const pl = mesh(box(1.8, 0.5, 0.08), lamb({ map: letreiro("chuvaMercado", 1024, 284, "#c2302a", "#fff2c8", [["MERCADO", 150, 112], ["FECHA JÁ JÁ", 74, 218]]), emissive: "#401008", emissiveIntensity: 0.4 }), 0, 1.36, 0.4); M.add(pl);
      for (let i = 0; i < 8; i++) { const a = mesh(box(0.225, 0.03, 0.42), lamb({ color: i % 2 ? "#ffffff" : "#e8b030" }), -0.79 + i * 0.225, 1.03, 0.5); a.rotation.x = 0.45; M.add(a); } M.position.set(2.75, 0, -1.75); R.add(M);
      const C = this.carro, f = lamb({ color: "#c8d0da" }), bar = (a: V3, b: V3) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(cylG(0.011, 0.011, A.distanceTo(B), 6), f, 0, 0, 0); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); C.add(m); };
      for (const y of [0.24, 0.36, 0.48]) for (const s of [-1, 1]) { bar([-0.3, y, s * 0.17], [0.3, y, s * 0.17]); bar([s * 0.3, y, -0.17], [s * 0.3, y, 0.17]); } for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) bar([-0.3 + i * 0.12, 0.24, s * 0.17], [-0.3 + i * 0.12, 0.48, s * 0.17]); bar([-0.3, 0.48, -0.17], [-0.42, 0.56, -0.17]); bar([-0.3, 0.48, 0.17], [-0.42, 0.56, 0.17]); bar([-0.42, 0.56, -0.17], [-0.42, 0.56, 0.17]); for (const x of [-0.24, 0.24]) for (const s of [-1, 1]) { bar([x, 0.24, s * 0.15], [x, 0.09, s * 0.15]); C.add(mesh(cylG(0.055, 0.055, 0.035, 14).rotateX(Math.PI / 2), lamb({ color: "#2a2430" }), x, 0.055, s * 0.15)); }
      for (let i = 0; i < 11; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18, 0, Math.PI), LEAF[i % 4]); l.position.set(-0.2 + 0.4 * rnd(i), 0.36 + 0.13 * rnd(i + 0.4), -0.1 + 0.2 * rnd(i + 0.8)); l.rotation.set(rnd(i) - 0.5, rnd(i + 0.2) * 3, rnd(i + 0.6) - 0.5); l.castShadow = true; C.add(l); } R.add(C); }
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    void cam; const mk = plano === "s16", cz = (x: number) => -0.75 + 0.5 * Math.sin(x * 0.55 + 0.4), uma = plano === "s10", sente = plano === "s26"; this.ceu.t(t);
    this.merc.visible = this.carro.visible = mk; if (mk) this.porta.position.y = 1.3 - 0.52 * ss(cl((t - 23.8) / 1.9));
    this.so.root.visible = sente; if (sente) { const k = ss(cl((t - 41.25) / 0.35)); this.so.root.position.set(0, 0, 0); this.so.root.rotation.y = 0.75; this.so.pose({ t: t * (1 + 1.6 * k), carry: false, nod: -0.45 * k, look: 0.15 * Math.sin(t * 6) * k, mand: 0.5 * k }); if (k > 0) this.so.ants.forEach((a, i) => { a.s.rotation.x = -2.3 + 1.15 * k + 0.16 * Math.sin(t * 22 + i); a.f.rotation.x = 1.5 - 1.0 * k; }); }
    this.fila.forEach((a, i) => {
      a.root.visible = !sente || i > 11; let x: number, v = 1.35, z: number, carga = true;
      if (uma) { x = i < 2 ? -1.1 - 1.5 * i + 1.25 * (t - 13.3) : -99; z = 0; carga = false; if (i > 1) a.root.visible = false; }
      else if (plano === "s11") { x = -12 + i * 1.32 + v * (t - 15.35); z = cz(x); carga = false; }
      else if (mk) { const dt = t - 23.65; if (i > 8) a.root.visible = false; x = i < 9 ? 1.55 - 1.36 * (8 - i) + 0.42 * dt : -99; z = 0.05; }
      else if (sente) { x = -7 + i * 0.8 + 0.2 * Math.sin(i); z = -2.2; }
      else { v = 1.75; x = -16 + i * 1.36 + v * (t - 20.45); z = plano === "s14" ? 0.05 + 0.06 * Math.sin(x * 2) : cz(x); }
      const dz = plano === "s11" || plano === "s15" ? 0.275 * Math.cos(x * 0.55 + 0.4) : 0; a.root.position.set(x, 0, z); a.root.rotation.y = Math.atan2(1, dz); a.pose({ t, walk: sente ? undefined : x / 0.34, carry: carga && !(mk && i === 8), nod: 0.05 * Math.sin(t * 9 + i) });
      if (mk && i === 8) { this.carro.position.set(x + 0.86, 0, z); }
    });
  }
}

// ---------------- LABORATÓRIO: duas câmaras iguais, uma com a pressão baixa
export class Lab implements Mundo {
  root = new THREE.Group(); private rel = [new Relogio(0.16), new Relogio(0.16)]; private f: Ant[][] = [[], []]; private pilha: THREE.InstancedMesh[] = []; private pl: Pt[][] = [[], []];
  constructor() {
    const R = this.root; sois(R, "#fff2dc", 2.4, "#e4f0ff", "#b8a890", 2.0, [-3.5, 5, 4.6], [0, 1, -0.3], 3.2);
    const az = lamb({ color: "#a9d6d4" }), br = lamb({ color: "#f6f4ee" }), pw = mesh(box(8, 4, 0.1), az, 0, 2, -1.9, false); pw.receiveShadow = true; R.add(pw, mesh(box(8, 1.1, 0.04), lamb({ map: ctex("chuvaAzul", 512, 128, (g) => { g.fillStyle = "#f4f8f6"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#c4d8d4"; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.strokeRect(i * 64, 0, 64, 64); g.strokeRect(i * 64, 64, 64, 64); } }) }), 0, 0.55, -1.83, false)); const ch = mesh(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2), lamb({ color: "#d8cdb8" }), 0, 0, 1, false); ch.receiveShadow = true; R.add(ch);
    // janela com sol lá fora
    { const v = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.25), new THREE.MeshBasicMaterial({ map: ctex("chuvaJanela", 512, 560, (g) => { const q = g.createLinearGradient(0, 0, 0, 560); q.addColorStop(0, "#4fb0f4"); q.addColorStop(1, "#d8f2ff"); g.fillStyle = q; g.fillRect(0, 0, 512, 560); g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(350, 150, 70, 0, 7); g.fill(); g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(350, 150, 54, 0, 7); g.fill(); g.fillStyle = "#6cb54a"; g.beginPath(); g.moveTo(0, 560); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 440 + 24 * Math.sin(x * 0.014)); g.lineTo(512, 560); g.fill(); }) })); v.position.set(-1.05, 2.25, -1.82); R.add(v); for (const [x, y, w, h] of [[-1.05, 2.9, 1.35, 0.09], [-1.05, 1.6, 1.35, 0.09], [-1.68, 2.25, 0.09, 1.38], [-0.42, 2.25, 0.09, 1.38], [-1.05, 2.25, 0.05, 1.3]]) R.add(mesh(box(w, h, 0.08), br, x, y, -1.79)); }
    // prateleira com vidros
    for (const y of [1.75, 2.35]) { R.add(mesh(box(1.5, 0.06, 0.3), lamb({ map: rep(tabuaX(), 1, 0.3), color: "#d8a870" }), 1.25, y, -1.65)); for (let i = 0; i < 5; i++) { const c = ["#8fd04a", "#ffb040", "#5aa8d8", "#e87a6a", "#c89ae0"][(i + (y > 2 ? 2 : 0)) % 5], h = 0.2 + 0.14 * rnd(i + y), r = 0.07 + 0.02 * rnd(i); R.add(mesh(cylG(r, r, h, 16), lamb({ color: c }), 0.68 + i * 0.28, y + 0.03 + h / 2, -1.65), mesh(cylG(r * 0.7, r * 0.7, 0.05, 12), br, 0.68 + i * 0.28, y + 0.05 + h, -1.65)); } }
    R.add(mesh(box(2.6, 0.08, 0.9), lamb({ color: "#f2ece0" }), 0, 0.86, 0), mesh(box(2.5, 0.82, 0.8), lamb({ map: rep(tabuaTex(), 1.6, 0.6), color: "#7fb0b8" }), 0, 0.41, 0));
    const verde = lamb({ color: "#6dbb42" }), metal = lamb({ color: "#7c8894" }), leafG = new THREE.CircleGeometry(1, 12, 0, Math.PI * 1.2).rotateX(-Math.PI / 2);
    for (const [i, x] of [[0, -0.5], [1, 0.5]] as [number, number][]) {
      const g = new THREE.Group(), W = 0.88, H = 0.5, D = 0.6; g.position.set(x, 0.9, 0); g.add(mesh(box(W, 0.05, D), lamb({ map: rep(terraTex(), 0.5, 0.4), color: "#e8c8a0" }), 0, 0.025, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(box(0.03, H, 0.03), metal, sx * W / 2, H / 2, sz * D / 2)); for (const y of [0.01, H]) { for (const sz of [-1, 1]) g.add(mesh(box(W + 0.03, 0.03, 0.03), metal, 0, y, sz * D / 2)); for (const sx of [-1, 1]) g.add(mesh(box(0.03, 0.03, D), metal, sx * W / 2, y, 0)); }
      const vd = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), new THREE.MeshBasicMaterial({ color: "#d8f6ff", transparent: true, opacity: 0.13, depthWrite: false })); vd.position.y = H / 2; sem(vd, 3); g.add(vd); for (const [dx, w] of [[-0.24, 0.05], [-0.15, 0.02]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, H * 1.0), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false })); s.position.set(dx, H / 2, D / 2 + 0.004); s.rotation.z = -0.35; sem(s, 4); g.add(s); }
      this.rel[i].g.position.set(0, H + 0.24, 0.1); g.add(this.rel[i].g, mesh(cylG(0.03, 0.04, 0.12, 10), metal, 0, H + 0.05, 0.08));
      const pq = mesh(box(0.76, 0.16, 0.03), lamb({ map: letreiro("chuvaTag" + i, 768, 163, i ? "#2f62b8" : "#e8902c", "#ffffff", [[i ? "PRESSÃO BAIXA" : "PRESSÃO NORMAL", i ? 74 : 66, 84]]) }), 0, -0.13, 0.47); g.add(pq);
      // galho com folhas para cortar, no fundo da câmara
      for (let k = 0; k < 5; k++) { const h = mesh(cylG(0.008, 0.01, 0.3, 6), lamb({ color: "#7a5a34" }), -0.32 + k * 0.16, 0.19, -0.18); g.add(h); for (let j = 0; j < 4; j++) { const l = new THREE.Mesh(leafG, verde); l.scale.set(0.075, 1, 0.045); l.position.set(-0.32 + k * 0.16 + (j % 2 ? 0.055 : -0.055), 0.16 + j * 0.055, -0.17); l.rotation.set(0.7, 0, j % 2 ? -0.4 : 0.4); l.castShadow = true; g.add(l); } }
      const N = i ? 150 : 75; for (let k = 0; k < N; k++) { const a = rnd(k + 0.1) * TAU, q = Math.sqrt(rnd(k + 0.5)), rr = (i ? 0.17 : 0.13) * q, y = 0.055 + (i ? 0.2 : 0.11) * (1 - q) * (k / N); this.pl[i].push({ p: [0.12 + Math.cos(a) * rr, y, 0.12 + Math.sin(a) * rr * 0.8], s: 0.034, ry: a * 3, rx: rnd(k + 0.7) - 0.5, rz: rnd(k + 0.3) - 0.5 }); }
      const im = instancia(leafG, new THREE.MeshLambertMaterial({ color: "#7ccc48", side: THREE.DoubleSide }), this.pl[i]) as THREE.InstancedMesh; this.pilha.push(im); g.add(im);
      for (let k = 0; k < (i ? 7 : 5); k++) { const a = new Ant({ scale: 0.17, seed: k + i * 9, leaf: k }); this.f[i].push(a); g.add(a.root); } R.add(g);
    }
  }
  update(t: number) {
    this.rel[0].k(0.86, t); this.rel[1].k(0.86 - 0.74 * ss(cl((t - 44.35) / 1.5)), t + 3);
    const k = eo(cl((t - 46.4) / 2.3)); this.pilha.forEach((m, i) => { m.count = Math.max(6, Math.round(this.pl[i].length * (0.1 + 0.9 * k))); });
    this.f.forEach((l, i) => l.forEach((a, j) => { const v = i ? 0.17 : 0.07, q = (t * v / 0.5 + j / l.length * 2) % 2, vai = q < 1, u = vai ? q : 2 - q, x = mix(-0.34 + 0.07 * (j % 3), 0.0, u), z = mix(-0.1, 0.12, u) + 0.05 * (j % 3) + (vai ? 0.02 : -0.02); a.root.position.set(x, 0.05, z); a.root.rotation.y = vai ? 1.05 : -2.1; a.pose({ t, walk: x / 0.06, carry: vai }); }));
  }
}
void mix; void matoTex; void Math.max;
