// Cenários: CAMPO (baixada, rio, curral, porteira, morro e varanda do Zé; céu preto, temporal e manhã de lago), HORTA, campo de FUTEBOL e FLÓRIDA.
import * as THREE from "three";
import { Ceu, NOINK, Paisagem, chaoG, chaoMat, gramaTex, sois, tabuaX, terraTex } from "../trinador/cen_base";
import { Pt, TAU, U, ao, bolota, box, capim, ctex, cylG, haloTex, lamb, mesh, moitas, rep, rnd, tabuaTex } from "../mundoBoi/pedra";
import { barrel, bucket, crate, hayBale, picketFence, telhaRoof } from "../formigas/props";
import { detailedTree, groundDetail, kale } from "../formigas/detail";
import { abreK, CASA, CD, CF, CH, CURRAL, CW, GL, GX, GZ, Mundo, PLANOS, V3, alto, cl, frenteZ, mix, nivel, planoIdx, raio, ss, tempo } from "./contrato";

const FT = "NunitoBlack, DejaVu Sans, sans-serif";
const letreiro = (key: string, w: number, h: number, fundo: string, cor: string, l: [string, number, number][]) => ctex(key, w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = cor; g.lineWidth = h * 0.035; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle"; for (const [s, px, y] of l) { g.font = `900 ${px}px ${FT}`; g.fillText(s, w / 2, y); } });
const sem = <T extends THREE.Object3D>(o: T, ordem?: number) => { o.traverse((c) => { c.layers.set(NOINK); if (ordem !== undefined) c.renderOrder = ordem; }); return o; };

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
    const pc = PLANOS[planoIdx(t)].cam[0], o = pc.pos, hh = Math.hypot(pc.look[0] - o[0], pc.look[2] - o[2]), ux = (pc.look[0] - o[0]) / hh, uz = (pc.look[2] - o[2]) / hh; // anéis presos no mundo, não na câmera
    this.p.instanceMatrix.needsUpdate = true; const I = new THREE.Quaternion();
    for (let i = 0; i < this.na; i++) { const q = t * 2.4 + rnd(i) * 7, n = Math.floor(q), k = q - n, r = 2 + 12 * rnd(i * 37.17 + n * 91.73 + 0.3), l = (rnd(i * 71.31 + n * 53.19 + 0.8) - 0.5) * r * 1.2, s = 0.03 + 0.13 * k; this.V.set(o[0] + ux * r - uz * l, y + 0.02, o[2] + uz * r + ux * l); this.S.set(s, 1, s * (1 - k > 0.05 ? 1 : 0)); this.M.compose(this.V, I, this.S); this.a.setMatrixAt(i, this.M); }
    this.a.instanceMatrix.needsUpdate = true;
  }
}
const aguaTex = (key: string, base: string, luz: string, esc: string) => ctex(key, 1024, 1024, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); g.lineCap = "round"; for (let i = 0; i < 620; i++) { const x = r() * 1024, y = r() * 1024, L = U(r, 26, 120), c = r() > 0.5 ? luz : esc; g.strokeStyle = c; g.globalAlpha = U(r, 0.25, 0.75); g.lineWidth = U(r, 3, 9); for (const dx of [0, -1024]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + L / 2, y - U(r, 4, 12), x + dx + L, y); g.stroke(); } } g.globalAlpha = 1; });
/** risco de raio, desenhado num cartão longe */
const raioTex = () => ctex("chuvaRaio", 512, 1024, (g, r) => { g.clearRect(0, 0, 512, 1024); const f = (x: number, y: number, w: number, a: number) => { while (y < 1000 && w > 1.4) { const nx = x + U(r, -46, 46) + a * 26, ny = y + U(r, 34, 78); for (const [k, c] of [[5, "rgba(150,170,255,0.18)"], [2.2, "rgba(190,205,255,0.5)"], [1, "#ffffff"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); } if (r() > 0.72) f(nx, ny, w * 0.5, r() > 0.5 ? 1 : -1); x = nx; y = ny; w *= 0.965; } }; f(256, 0, 9, 0); });


const VD = ["#9ada52", "#74bd40", "#b4e464", "#5fa83a"], MOITA = ["#4c8a34", "#66a844", "#7cbc4e", "#569638", "#8ccc58"];
/** quem está dentro d'água ganha um anel de espuma: [x, z, raio] */
const naAgua = (t: number, pl: string): V3[] => pl === "s20" ? [[2.35 + 0.55 * (t - 26.6), -2.2, 1.15]] : pl === "s22" ? [[-1.9 - 0.85 * (t - 29.85), -2.5, 0.5]] : [];

export class Campo implements Mundo {
  root = new THREE.Group(); private pais = new Paisagem(0.8, 0.5); private luz; private chuva = new Chuva(); private agua: THREE.Mesh; private dia; private noite; private barro; private folha = new THREE.Group(); private port: THREE.Group[] = []; private cad = new THREE.Group(); private nos = new THREE.Group(); private boia: THREE.Object3D[] = []; private raio: THREE.Mesh; private aneis: THREE.Mesh[] = []; private chao; private frente = new THREE.Group(); private mato: THREE.Object3D;
  constructor() {
    const R = this.root; R.add(this.pais.g); this.luz = sois(R, "#fff0cc", 3.0, "#dce8ff", "#8a9a58", 1.9); { const s = this.luz.sol.shadow.camera; s.left = s.bottom = -9; s.right = s.top = 9; s.far = 60; s.updateProjectionMatrix(); this.luz.sol.shadow.normalBias = 0.05; }
    const caminho = (x: number, z: number) => x > -0.6 && x < 9 && Math.abs(z + 2.6) < 0.85, casa = (x: number, z: number) => Math.abs(x - CASA[0]) < 3.1 && z > -7.6 && z < -0.9, cur = (x: number, z: number) => Math.abs(x - CURRAL[0]) < CW / 2 + 0.2 && z > CURRAL[2] - CD / 2 - 0.2 && z < CF + 0.5;
    this.chao = chaoMat(terraTex(), gramaTex()); const ch = mesh(chaoG(9, 150, 64, 240, alto, (x, z) => { const h = alto(x, z); return h < -0.12 ? 0.1 : caminho(x, z) ? 0.5 : cur(x, z) ? 0.25 : casa(x, z) ? 0.5 : 0.95; }, 250, 190), this.chao.m, 0, 0, 0, false); ch.receiveShadow = true; R.add(ch);
    const cp: Pt[] = []; for (let i = 0; i < 2500; i++) { const x = -11 + 33 * rnd(i + 0.2), z = 3.4 - 13.5 * Math.pow(rnd(i + 0.5), 0.9), h = alto(x, z); if (h < -0.1 || caminho(x, z) || cur(x, z) || casa(x, z)) continue; const s = 0.08 + 0.1 * rnd(i + 0.6); cp.push({ p: [x, h - 0.01, z], s: [s * 1.5, s, s * 1.5], ry: rnd(i) * 6, cor: VD[i % 4] }); } this.mato = capim(cp); R.add(this.mato);
    R.add(groundDetail(-9, 2.6, -8.5, -3.2, (x, z) => !caminho(x, z) && !cur(x, z) && Math.abs(x - GX) > 0.3, 4, 0.13));
    const mt: Pt[] = []; for (let i = 0; i < 90; i++) { const x = -34 + 74 * rnd(i + 0.31), z = -16 - 34 * rnd(i + 0.77), s = 0.7 + 1.5 * rnd(i + 0.13), h = alto(x, z); if (h > 0) mt.push({ p: [x, h + s * 0.25, z], s, ry: i }); } for (let i = 0; i < 40; i++) { const z = -26 + 30 * rnd(i + 0.4), x = 25 + 9 * rnd(i + 0.9), s = 1.3 + 1.7 * rnd(i + 0.2); mt.push({ p: [x, alto(x, z) + s * 0.3, z], s, ry: i }); } for (let i = 0; i < 24; i++) { const z = -24 + 22 * rnd(i + 0.4), x = -17 - 8 * rnd(i + 0.9), s = 1 + 1.4 * rnd(i + 0.2); mt.push({ p: [x, alto(x, z) + s * 0.3, z], s, ry: i }); } R.add(moitas(mt, "chuva", MOITA));
    for (const [x, z, s, c] of [[-10.5, -16, 1.4, "#4f9a3c"], [20.6, -6.4, 1.3, "#4f9a3c"], [11.6, -8.5, 1.2, "#5aa63e"], [-17, -15.5, 1.3, "#5aa63e"], [-6, -19, 1.7, "#4f9a3c"], [9.5, -25, 1.8, "#5aa63e"], [-15, -23, 1.9, "#4f9a3c"]] as [number, number, number, string][]) { const a = detailedTree(x, z, s, c, x * 3.1); a.position.y += alto(x, z) - 0.05; R.add(a); }
    const mou = lamb({ map: rep(tabuaX(), 0.4, 1.2), color: "#d8b48a" }), reg = lamb({ map: rep(tabuaX(), 1.6, 0.4), color: "#e6c496" }), corda = lamb({ color: "#f0d48a" });
    // cerca lateral (corre em z) e a porteira do pasto, com dobradiça no mourão de trás
    const cerca = (x: number, zs: number[]) => zs.forEach((z, i) => { R.add(mesh(cylG(0.08, 0.1, 1.55, 9), mou, x, 0.7, z)); const n = zs[i + 1]; if (n === undefined) return; for (const y of [0.4, 0.78, 1.14]) { const b = mesh(box(Math.abs(n - z) + 0.1, 0.13, 0.06), reg, x, y, (z + n) / 2); b.rotation.y = Math.PI / 2; R.add(b); } });
    cerca(GX, [-8.6, -7.35, -6.1, -4.85, GZ - 0.05]); cerca(GX, [GZ + GL + 0.12, -0.3]);
    { const F = this.folha, w = GL - 0.06; for (const y of [0.3, 0.62, 0.94, 1.26]) F.add(mesh(box(w, 0.11, 0.05), reg, w / 2, y, 0)); for (const x of [0.06, w - 0.05]) F.add(mesh(box(0.11, 1.2, 0.07), mou, x, 0.76, 0)); const d = mesh(box(Math.hypot(w, 0.9), 0.09, 0.04), reg, w / 2, 0.78, 0.04); d.rotation.z = Math.atan2(0.9, w); F.add(d); F.position.set(GX + 0.08, 0, GZ); R.add(F); }
    R.add(mesh(cylG(0.085, 0.1, 1.5, 9), mou, GX + GL + 0.2, 0.7, GZ)); // estaca onde a porteira aberta é amarrada
    for (const y of [0.9, 0.96, 1.02]) { const n = mesh(new THREE.TorusGeometry(0.155, 0.022, 8, 24).rotateX(Math.PI / 2), corda, GX + GL + 0.11, y, GZ); n.scale.set(1.25, 1, 0.8); this.nos.add(n); } this.nos.add(mesh(new THREE.SphereGeometry(0.05, 12, 10), corda, GX + GL + 0.11, 0.97, GZ + 0.14)); R.add(this.nos);
    // curral do Tonho: telha, parede de tábua e porteira de duas folhas
    { const H = new THREE.Group(), tb = lamb({ map: rep(tabuaTex(), 1.2, 1), color: "#e0a070" }), cla = lamb({ map: rep(tabuaTex(), 1, 1), color: "#c98a5c" }), br = lamb({ color: "#fff2dc" }), W = CW, D = CD, h = CH;
      H.add(mesh(box(W, h, 0.1), cla, 0, h / 2, -D / 2)); for (const s of [-1, 1]) { H.add(mesh(box(0.1, h, D), cla, s * W / 2, h / 2, 0), mesh(box(1.14, h - 0.35, 0.1), tb, s * (W / 2 - 0.57), (h - 0.35) / 2, D / 2)); for (const q of [1, -1]) H.add(mesh(box(0.17, h + 0.05, 0.34), br, s * W / 2, h / 2, q * D / 2)); H.add(mesh(box(0.15, h, 0.34), br, s * 1.23, h / 2, D / 2)); const x1 = mesh(box(1.5, 0.1, 0.06), br, s * (W / 2 - 0.57), 0.85, D / 2 + 0.08), x2 = x1.clone(); x1.rotation.z = 0.78; x2.rotation.z = -0.78; x1.scale.x = x2.scale.x = 0.95; H.add(x1, x2, mesh(box(1.14, 0.1, 0.06), br, s * (W / 2 - 0.57), 1.42, D / 2 + 0.085), mesh(box(1.14, 0.1, 0.06), br, s * (W / 2 - 0.57), 0.28, D / 2 + 0.085)); }
      H.add(mesh(box(W + 0.1, 0.16, 0.16), br, 0, h, D / 2 + 0.02), mesh(box(W, 0.14, 0.14), br, 0, h, -D / 2));
      const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, D / 2 * Math.tan(0.5)); for (const s of [-1, 1]) { const m = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), tb, s * (W / 2 - 0.05) - 0.05, h, 0); m.rotation.y = Math.PI / 2; H.add(m); }
      for (const s of [-1, 1]) { const L = 2.3, r = telhaRoof(W + 0.6, L, "#cf6242"); r.position.set(0, h + 0.98 - Math.sin(0.5) * L / 2, s * Math.cos(0.5) * L / 2); r.rotation.x = s * 0.5; H.add(r); } H.add(mesh(cylG(0.11, 0.11, W + 0.6, 10).rotateZ(Math.PI / 2), lamb({ color: "#b4502f" }), 0, h + 1.0, 0));
      for (const s of [-1, 1]) { const F = new THREE.Group(), w = 1.13, k = -s; for (const y of [0.22, 0.56, 0.9, 1.24]) F.add(mesh(box(w, 0.11, 0.05), reg, k * w / 2, y, 0)); for (const x of [0.06, w - 0.05]) F.add(mesh(box(0.11, 1.24, 0.07), mou, k * x, 0.73, 0)); F.position.set(s * 1.15, 0.03, D / 2 + 0.1); this.port.push(F); H.add(F); }
      const pa = lamb({ map: rep(terraTex(), 2, 1.4), color: "#e6c878" }), pi = mesh(box(W - 0.1, 0.03, D - 0.1), pa, 0, 0.012, 0, false); pi.receiveShadow = true; H.add(pi);
      const ou = lamb({ color: "#f0b428", emissive: "#6a4408", emissiveIntensity: 0.4 }), fe = lamb({ color: "#c8d0da" }); this.cad.add(mesh(box(0.15, 0.13, 0.06), ou, 0, -0.06, 0), mesh(new THREE.SphereGeometry(0.018, 12, 10).scale(1, 1, 0.3), lamb({ color: "#5a3a08" }), 0, -0.055, 0.032), mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 18, Math.PI), fe, 0, 0.0, 0)); for (let i = -3; i <= 3; i++) { const e = mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 12), fe, i * 0.045, 0.045 - 0.006 * i * i * 0.3, 0.0); e.rotation.y = i % 2 ? 1.2 : 0.2; this.cad.add(e); } this.cad.position.set(0, 1.03, D / 2 + 0.2); H.add(this.cad);
      H.position.set(...CURRAL); R.add(H); const A = ao(2.9, 2.2); A.position.x = CURRAL[0]; A.position.z = CURRAL[2]; R.add(A); }
    // varanda do Zé, no alto do morro
    { const H = new THREE.Group(), W = 5.2, par = lamb({ map: rep(ctex("foneParede", 256, 256, (g) => { g.fillStyle = "#fdf1d6"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#fff8e6" : "#f7e6c2"; g.fillRect(0, i * 64, 256, 64); g.fillStyle = "#d8bd8c"; g.fillRect(0, i * 64, 256, 5); } }), 2, 1.6) }), az = lamb({ color: "#2f7fb8" }), br = lamb({ color: "#ffffff" }), te = lamb({ map: rep(tabuaTex(), 1.6, 0.8), color: "#c98a58" }), de = lamb({ map: rep(tabuaX(), 2, 2), color: "#d8a46c" });
      H.add(mesh(box(W, 2.7, 2.6), par, 0, 1.35, -1.3)); const fl = mesh(box(W + 0.2, 0.34, 2.3), de, 0, 0.05, 1.1); fl.receiveShadow = true; H.add(fl); for (let i = 0; i < 2; i++) H.add(mesh(box(1.3, 0.15, 0.3), te, 1.5, 0.05 - i * 0.1, 2.35 + i * 0.28));
      H.add(mesh(box(1.06, 2.1, 0.08), br, -1.75, 1.25, 0.02), mesh(box(0.88, 2.0, 0.12), az, -1.75, 1.2, 0.03), mesh(new THREE.SphereGeometry(0.045, 12, 10), lamb({ color: "#f0c040" }), -1.42, 1.2, 0.12));
      for (const x of [1.72]) { const vi = lamb({ color: "#8fd0f0", emissive: "#4a90b8", emissiveIntensity: 0.25 }); H.add(mesh(box(1.1, 1.1, 0.08), br, x, 1.62, 0.02), mesh(box(0.94, 0.94, 0.1), vi, x, 1.62, 0.03), mesh(box(0.05, 0.94, 0.12), br, x, 1.62, 0.04), mesh(box(0.94, 0.05, 0.12), br, x, 1.62, 0.04)); for (const s of [-1, 1]) H.add(mesh(box(0.36, 1.1, 0.06), az, x + s * 0.76, 1.62, 0.05)); H.add(mesh(box(1.1, 0.18, 0.2), te, x, 1.0, 0.15)); for (let i = 0; i < 6; i++) H.add(mesh(new THREE.SphereGeometry(0.075, 10, 8), lamb({ color: ["#e2456a", "#ffd23f", "#ffffff", "#ff8a3d"][i % 4] }), x - 0.42 + i * 0.17, 1.14 + 0.03 * (i % 2), 0.18)); }
      for (const x of [-W / 2, W / 2]) H.add(mesh(box(0.15, 2.5, 0.15), az, x, 1.4, 2.1)); H.add(mesh(box(W + 0.3, 0.15, 0.15), az, 0, 2.62, 2.1));
      { const r = telhaRoof(W + 0.7, 2.75, "#cf6242"); r.position.set(0, 2.98, 1.12); r.rotation.x = 0.26; H.add(r); for (const s of [-1, 1]) { const q = telhaRoof(W + 0.7, 1.9, "#cf6242"); q.position.set(0, 3.7, -1.2 + s * 0.75); q.rotation.x = s * 0.5; H.add(q); } }
      // cadeira de balanço atrás de quem senta
      { const K = new THREE.Group(), m = lamb({ map: rep(tabuaX(), 0.5, 1), color: "#a8643a" }); for (const s of [-1, 1]) { K.add(mesh(box(0.06, 1.3, 0.06), m, s * 0.36, 0.86, -0.22), mesh(box(0.06, 0.5, 0.06), m, s * 0.36, 0.3, 0.26), mesh(box(0.07, 0.05, 0.6), m, s * 0.38, 0.74, 0.02)); K.add(mesh(box(0.07, 0.07, 1.0), m, s * 0.36, 0.03, 0)); } for (let i = 0; i < 4; i++) K.add(mesh(box(0.68, 0.11, 0.03), m, 0, 0.84 + i * 0.19, -0.22)); K.add(mesh(box(0.74, 0.06, 0.6), m, 0, 0.5, 0)); K.position.set(-0.05, 0.22, 0.72); H.add(K); }
      H.position.set(...CASA); R.add(H); }
    // água, espuma, coisas boiando, chuva e raio
    this.dia = rep(aguaTex("chuvaAguaD", "#5aa8d8", "#d8f2ff", "#3a80b8"), 40, 40); this.noite = rep(aguaTex("chuvaAguaN", "#7a6450", "#c8b294", "#554438"), 40, 40); this.barro = this.noite; for (const x of [this.dia, this.noite]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
    this.agua = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.dia })); this.agua.layers.set(NOINK); R.add(this.agua);
    { // língua d'água que corre no pasto, com beira de espuma recortada
      const a = new THREE.Mesh(new THREE.PlaneGeometry(60, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: (() => { const q = this.noite.clone(); q.repeat.set(12, 2.8); q.needsUpdate = true; return q; })() })); a.position.z = -7; const e = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: rep(ctex("foneBeira", 1024, 128, (g) => { g.clearRect(0, 0, 1024, 128); const y = (x: number, f: number) => 74 + 22 * Math.sin((x / 1024) * TAU * 3 + f) + 12 * Math.sin((x / 1024) * TAU * 7 + 2 * f); for (const [d, c] of [[18, "#8a7460"], [0, "#e9dcc4"], [-24, "#c0aa8c"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, y(x, 0) + d); g.lineTo(1024, 0); g.fill(); } g.fillStyle = "#7a6450"; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, y(x, 1) - 46); g.lineTo(1024, 0); g.fill(); }), 9, 1) })); e.position.set(0, 0.012, 0.3); sem(e, 2); this.frente.add(a, e); a.layers.set(NOINK); R.add(this.frente); }
    for (let i = 0; i < 2; i++) { const e = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#f4ecdc", transparent: true, opacity: 0.6, depthWrite: false })); sem(e, 2); this.aneis.push(e); R.add(e); }
    for (const [o, x, z] of [[barrel(), -7.4, -2.9], [crate(0.55), -8.6, -3.4], [bucket(), -6.95, -2.55], [hayBale(), -8.4, -5.4]] as [THREE.Object3D, number, number][]) { o.position.set(x, 0, z); o.userData.p = [x, z]; this.boia.push(o); R.add(o); }
    this.raio = new THREE.Mesh(new THREE.PlaneGeometry(26, 52), new THREE.MeshBasicMaterial({ map: raioTex(), transparent: true, opacity: 0, depthWrite: false, fog: false })); sem(this.raio, -4); R.add(this.raio, this.chuva.p, this.chuva.a);
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    const q = tempo(t, plano), f = raio(t), P = this.pais, L = this.luz, pl = PLANOS[planoIdx(t)], lk = pl.cam[0].look;
    if (q === 2) { P.ceu.look({ top: "#3a9cf0", hor: "#ffe9c4", low: "#d8e8b0", sol: [-0.5, 0.42, -0.6], solCor: "#ffd070", solK: 0.55 }); P.S[0].cor("#5a9c4c", "#b8d880"); P.S[1].cor("#5c9a8a", "#c8dcb0"); P.S[2].cor("#7ca0d4", "#dce8ec"); P.nuvem("#ffffff", 0.9); this.root.userData.fog = new THREE.FogExp2("#e4ecdc", 0.006); }
    else if (q === 0) { P.ceu.look({ top: "#10131f", hor: "#55607c", low: "#3c4a52", nuvem: 1, cob: 0.15, nuvCor: "#3c4560", nuvSom: "#141828" }); P.S[0].cor("#33523c", "#5c7a58"); P.S[1].cor("#31485a", "#54707e"); P.S[2].cor("#33405e", "#55648a"); P.nuvem("#2c3348", 0.95); this.root.userData.fog = new THREE.FogExp2("#566480", 0.011); }
    else { P.ceu.look({ top: "#141a30", hor: "#4a587c", low: "#35405c", nuvem: 1, cob: 0.14, nuvCor: "#5a668a", nuvSom: "#222a44" }); P.S[0].cor("#26384a", "#44566c"); P.S[1].cor("#2a3a58", "#465678"); P.S[2].cor("#2f3e62", "#4a5a82"); P.nuvem("#4a567a", 0.85); this.root.userData.fog = new THREE.FogExp2(new THREE.Color("#42507a").lerp(new THREE.Color("#a8b8ec"), 0.5 * f), 0.017); }
    P.update(t); P.ceu.t(t); L.sol.color.set(q === 2 ? "#ffe6b4" : q === 0 ? "#fff0d8" : "#c4d2ff"); L.sol.intensity = q === 2 ? 3.1 : q === 0 ? 2.1 : 1.7 + 2.6 * f; L.hemi.color.set(q === 2 ? "#dce8ff" : q === 0 ? "#b4c0dc" : "#8c9ed4"); L.hemi.groundColor.set(q === 2 ? "#8a9a58" : q === 0 ? "#66704e" : "#46466a"); L.hemi.intensity = q === 2 ? 1.95 : q === 0 ? 1.75 : 1.6 + 1.2 * f;
    L.sol.target.position.set(lk[0], alto(lk[0], lk[2]) * 0.8, lk[2]); L.sol.position.copy(L.sol.target.position).add(new THREE.Vector3(-7, 15, 13)); L.sol.target.updateMatrixWorld();
    const y = nivel(t, plano), m = this.agua.material as THREE.MeshBasicMaterial, tx = q === 2 ? this.dia : this.noite; if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } tx.offset.set(-t * (q === 2 ? 0.03 : 0.14), 0.02 * Math.sin(t)); m.color.set(q === 2 ? "#ffffff" : q === 0 ? "#c8c2c0" : "#cfc6cc").lerp(new THREE.Color("#ffffff"), 0.5 * f); this.agua.position.y = y;
    const fr = plano === "s15"; this.frente.visible = fr; if (fr) { this.frente.position.set(0.4 * Math.sin(t * 2), 0.045, frenteZ(t)); ((this.frente.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.copy(m.color); }
    const na = naAgua(t, plano); this.aneis.forEach((e, i) => { const a = na[i]; e.visible = !!a; if (a) { e.position.set(a[0], y + 0.02, a[1] + 0.06); const s = a[2] * (2.3 + 0.12 * Math.sin(t * 5 + i)); e.scale.set(s, 1, s * 0.45); } });
    this.mato.visible = true;
    this.boia.forEach((o, i) => { const [x, z] = o.userData.p as number[], b = y > 0.25; o.visible = plano !== "s22" || i !== 2; o.position.set(x + (b && t < 34.7 ? 0.1 * (t - 23) : 0), b ? y - 0.3 + 0.05 * Math.sin(t * 2 + i) : 0, z); if (plano === "s06" && i === 0) { o.position.set(-3.9 + 0.7 * (t - 7.3), y - 0.3 + 0.05 * Math.sin(t * 3), -10.9); o.rotation.set(0.2 * Math.sin(t * 2), 1, 0.9); return; } o.rotation.set(b ? 0.25 * Math.sin(t * 1.4 + i) : 0, i, b ? 0.35 + 0.15 * Math.sin(t * 1.7 + i * 2) : 0); });
    const ch = q === 1 && plano !== "s16"; this.chuva.p.visible = ch; this.chuva.a.visible = ch && y > 0.02; if (ch) this.chuva.update(t, cam, Math.max(y, 0.02));
    const d = new THREE.Vector3(); cam.getWorldDirection(d); const lado = ((Math.floor(t * 1.3) * 37) % 5 - 2) * 0.05, az = Math.atan2(d.x, -d.z) + lado; this.raio.position.set(cam.position.x + Math.sin(az) * 80, cam.position.y + 24, cam.position.z - Math.cos(az) * 80); this.raio.rotation.set(0, -az, 0); (this.raio.material as THREE.MeshBasicMaterial).opacity = q < 2 && f > 0.3 ? f : 0;
    this.folha.rotation.y = -Math.PI / 2 * (1 - abreK(t)); this.nos.visible = t > 15.9;
    const ce = t < 10.4 ? 1.9 : t < 12 ? 0.85 * (1 - ss(cl((t - 10.5) / 0.75))) : t < 32.4 ? 0 : t < 59 ? 1.75 * ss(cl((t - 33.0) / 0.6)) : 0; this.port.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * ce; });
    this.cad.visible = t > 11.5 && t < 32.9 && plano !== "s10" && plano !== "s21" && plano !== "s23";
  }
}



// ---------------- lugares simples: chão, céu, serra de moitas
class Roca {
  root = new THREE.Group(); protected ceu = new Ceu(300);
  constructor(o: { top?: string; hor?: string; low?: string; chao: THREE.Material; sol?: string; moita?: string[]; nuvem?: number; nc?: string; ns?: string; fog?: string; I?: number }) {
    const R = this.root; R.add(this.ceu.m); this.ceu.look({ top: o.top ?? "#3a9cf0", hor: o.hor ?? "#ffe9c4", low: o.low ?? "#a8cc70", sol: [-0.5, 0.5, -0.6], solCor: "#ffd070", solK: o.nuvem ? 0 : 0.45, nuvem: o.nuvem ?? 0, cob: 0.12, nuvCor: o.nc, nuvSom: o.ns }); R.userData.fog = new THREE.FogExp2(o.fog ?? "#e4ecdc", 0.008);
    const L = sois(R, o.sol ?? "#ffe6b4", o.I ?? 3.0, "#dce8ff", "#8a9a58", 1.95, [-5.5, 9.6, 8.2], [0.1, 0.3, -1.2], 6.5); void L;
    const ch = mesh(new THREE.PlaneGeometry(160, 120).rotateX(-Math.PI / 2), o.chao, 0, 0, -50, false); ch.receiveShadow = true; R.add(ch);
    R.add(moitas(Array.from({ length: 46 }, (_, i) => ({ p: [-46 + 2.1 * i, 0.6, -19 - 9 * rnd(i)] as V3, s: 2 + 2.6 * rnd(i + 0.3), ry: i })), "chuva", o.moita ?? MOITA));
  }
  protected capins(n: number, z0: number, z1: number, livre: (x: number, z: number) => boolean) { const cp: Pt[] = []; for (let i = 0; i < n; i++) { const x = -9 + 20 * rnd(i + 0.2), z = z0 + (z1 - z0) * rnd(i + 0.5), s = 0.08 + 0.12 * rnd(i + 0.6); if (livre(x, z)) cp.push({ p: [x, 0, z], s: [s * 1.5, s, s * 1.5], ry: rnd(i) * 6, cor: VD[i % 4] }); } this.root.add(capim(cp)); }
}
const gramado = (n: number) => lamb({ map: rep(gramaTex(), n, n * 0.75), color: "#ffffff" });
export class Horta extends Roca implements Mundo {
  constructor() {
    super({ chao: gramado(26) }); const R = this.root, te = lamb({ map: rep(terraTex(), 2.4, 0.5), color: "#b07a50" });
    for (const [j, z] of [-0.35, -2.0, -3.3, -4.6].entries()) { R.add(mesh(new THREE.CapsuleGeometry(0.34, 7.4, 6, 18).rotateZ(Math.PI / 2).scale(1, 0.5, 1), te, 0.4, 0, z)); for (let i = 0; i < 15; i++) { const x = -3.1 + i * 0.5; if (j === 0 && (x > 0.35 && x < 1.5)) continue; const k = kale(i + j * 20); k.position.set(x, 0.14, z); k.scale.setScalar(1.35 + 0.3 * rnd(i + j)); R.add(k); } }
    R.add(picketFence(-7, -6.4, 8, -6.4, 0.95)); for (const [x, z, s] of [[-4.6, -9, 1.3], [5.2, -10, 1.5]] as V3[]) R.add(detailedTree(x, z, s, "#5aa63e", x));
    { const H = new THREE.Group(), p = lamb({ color: "#f6b0a0" }), b = lamb({ color: "#ffffff" }); H.add(mesh(box(4, 2.4, 2.4), p, 0, 1.2, 0), mesh(box(0.9, 1.9, 0.1), lamb({ color: "#3f8f6a" }), -0.9, 0.95, 1.22), mesh(box(1.1, 1.0, 0.08), b, 0.9, 1.4, 1.2), mesh(box(0.94, 0.84, 0.1), lamb({ color: "#8fd0f0" }), 0.9, 1.4, 1.22)); for (const s of [-1, 1]) { const r = telhaRoof(4.6, 1.75, "#cf6242"); r.position.set(0, 2.78, s * 0.74); r.rotation.x = s * 0.5; H.add(r); } H.position.set(3.4, 0, -9.6); R.add(H); }
    this.capins(700, 2.6, -7, (x, z) => Math.abs(z + 0.35) > 0.6 && Math.abs(z + 2) > 0.5 && Math.abs(z + 3.3) > 0.5 && Math.abs(z + 4.6) > 0.5 || x < -4);
  }
  update(t: number) { this.ceu.t(t); }
}
export class Bola extends Roca implements Mundo {
  constructor() {
    super({ chao: lamb({ map: rep(ctex("foneCampo", 512, 512, (g, r) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#6cbc44" : "#5cae3a"; g.fillRect(i * 128, 0, 128, 512); } for (let i = 0; i < 1400; i++) { g.strokeStyle = r() > 0.5 ? "rgba(160,224,96,0.5)" : "rgba(40,110,30,0.4)"; g.lineWidth = 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -3, 3), y - U(r, 5, 12)); g.stroke(); } }), 22, 18) }) });
    const R = this.root, br = lamb({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.12 }), lin = (x: number, z: number, w: number, d: number) => { const m = mesh(box(w, 0.012, d), br, x, 0.008, z, false); R.add(m); };
    lin(0, -3.6, 16, 0.1); lin(-3.1, -1.9, 0.1, 3.4); lin(3.1, -1.9, 0.1, 3.4); lin(0, -0.2, 6.3, 0.1);
    { const y = 2.25, w = 2.3, p = (a: V3, b: V3, rr = 0.06) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(cylG(rr, rr, A.distanceTo(B), 12), br, 0, 0, 0); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); R.add(m); }; p([-w, 0, -3.6], [-w, y, -3.6]); p([w, 0, -3.6], [w, y, -3.6]); p([-w - 0.06, y, -3.6], [w + 0.06, y, -3.6]); for (const s of [-1, 1]) p([s * w, y, -3.6], [s * w, 0, -5.1], 0.03); p([-w, 0.03, -5.1], [w, 0.03, -5.1], 0.03);
      const rede = (k: string, rx: number, ry: number) => new THREE.MeshBasicMaterial({ map: rep(ctex(k, 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.strokeRect(0, 0, 64, 64); }), rx, ry), transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }); const n = new THREE.Mesh(new THREE.PlaneGeometry(2 * w, Math.hypot(y, 1.5)), rede("foneRede", 26, 15)); n.position.set(0, y / 2, -4.35); n.rotation.x = Math.atan2(1.5, y); sem(n, 0.5); R.add(n); }
    { const b = new THREE.Group(); b.add(mesh(new THREE.SphereGeometry(0.17, 24, 18), lamb({ map: ctex("foneBola", 512, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#23202c"; for (let i = 0; i < 6; i++) for (const [x, y] of [[i * 85 + 20, 80], [i * 85 + 62, 176]]) { g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + 22 * Math.cos(k * 1.257), y + 22 * Math.sin(k * 1.257)); g.fill(); } }) }), 0, 0.17, 0)); b.position.set(0.15, 0, 0.35); R.add(b); }
    for (const [x, z, s] of [[-7, -11, 1.6], [6.5, -12, 1.7], [0, -14, 1.5]] as V3[]) R.add(detailedTree(x, z, s, "#4f9a3c", x)); // alambrado atrás do gol
    for (let i = 0; i < 9; i++) R.add(mesh(cylG(0.05, 0.05, 1.7, 8), lamb({ color: "#c8d2dc" }), -10 + i * 2.5, 0.85, -7.5)); for (const y of [0.5, 1.1, 1.65]) R.add(mesh(box(21, 0.05, 0.04), lamb({ color: "#c8d2dc" }), 0, y, -7.5));
  }
  update(t: number) { this.ceu.t(t); }
}
/** palmeira: tronco curvo e folhas compridas que o vento empurra */
class Palmeira {
  g = new THREE.Group(); private f: THREE.Group[] = []; private topo = new THREE.Group();
  constructor(h: number, k: number) {
    const tr = lamb({ map: rep(ctex("foneTronco", 64, 256, (c) => { c.fillStyle = "#b08a5c"; c.fillRect(0, 0, 64, 256); for (let i = 0; i < 8; i++) { c.fillStyle = "#86643e"; c.fillRect(0, i * 32, 64, 8); } }), 1, 3) }), pts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(0.9 * k * Math.pow(i / 8, 2), (h * i) / 8, 0)); this.g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.14, 10), tr, 0, 0, 0)); this.topo.position.copy(pts[8]); this.g.add(this.topo);
    const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 1; i <= 12; i++) { const x = (i / 12) * 1.9, w = 0.26 * Math.sin(Math.PI * Math.min(1, i / 12 * 0.94 + 0.05)); s.lineTo(x, w); s.lineTo(x - 0.05, w * 0.45); } for (let i = 12; i >= 1; i--) { const x = (i / 12) * 1.9, w = 0.26 * Math.sin(Math.PI * Math.min(1, i / 12 * 0.94 + 0.05)); s.lineTo(x - 0.05, -w * 0.45); s.lineTo(x, -w); } const geo = new THREE.ShapeGeometry(s, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, -0.28 * x * x + 0.12 * x); } geo.computeVertexNormals();
    for (let i = 0; i < 11; i++) { const q = new THREE.Group(), m = mesh(geo, lamb({ color: ["#4fa03c", "#6cbc44", "#3f8a34"][i % 3], side: THREE.DoubleSide }), 0, 0, 0); m.rotation.x = -Math.PI / 2; q.add(m); q.rotation.y = (i / 11) * TAU; q.rotation.z = 0.15 + 0.25 * rnd(i); this.f.push(q); this.topo.add(q); } for (let i = 0; i < 4; i++) this.topo.add(mesh(new THREE.SphereGeometry(0.12, 12, 10), lamb({ color: "#8a5a30" }), 0.15 * Math.cos(i * 1.6), -0.12, 0.15 * Math.sin(i * 1.6)));
  }
  update(t: number, s: number) { this.topo.rotation.z = -0.22 + 0.07 * Math.sin(t * 5 + s); this.g.rotation.z = -0.05 + 0.03 * Math.sin(t * 3.4 + s); this.f.forEach((q, i) => { q.rotation.x = 0.1 * Math.sin(t * 9 + i * 2 + s); }); }
}
export class Florida extends Roca implements Mundo {
  private pal: Palmeira[] = []; private furacao: THREE.Mesh;
  constructor() {
    super({ chao: gramado(26), top: "#243a5c", hor: "#9fb4c8", low: "#8aa070", nuvem: 1, nc: "#8a9cb8", ns: "#4a5c7c", fog: "#a4b6c4", sol: "#fff0d8", I: 2.7, moita: ["#3c7a44", "#4f9250", "#64a458", "#448448", "#78b460"] }); const R = this.root;
    for (const [x, z, h, k] of [[-2.9, -3.4, 4.1, 1], [-4.4, -6.2, 4.8, 1], [1.6, -6.4, 5.0, 1], [3.6, -9.5, 5.4, 1], [8.9, -5.2, 4.4, 1], [4.3, -6.0, 4.5, 1]]) { const p = new Palmeira(h, k); p.g.position.set(x, 0, z); this.pal.push(p); R.add(p.g); }
    this.furacao = new THREE.Mesh(new THREE.PlaneGeometry(62, 62), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, opacity: 0.95, map: ctex("foneFuracao", 1024, 1024, (g) => { g.clearRect(0, 0, 1024, 1024); g.translate(512, 512); g.lineCap = "round"; for (let b = 0; b < 5; b++) for (let pass = 0; pass < 2; pass++) { for (let i = 0; i < 90; i++) { const u = i / 90, r = 70 + 400 * u, a = (b / 5) * TAU + u * 4.4, w = (pass ? 52 : 78) * (1 - 0.72 * u) + 8; g.fillStyle = pass ? `rgba(236,242,250,${0.5 * (1 - u * 0.75)})` : `rgba(120,140,170,${0.34 * (1 - u * 0.8)})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r + (pass ? -8 : 10), w, 0, 7); g.fill(); } } g.fillStyle = "#3c527a"; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 10; g.stroke(); }) })); this.furacao.position.set(6, 41, -120); this.furacao.scale.y = 0.62; const fg = new THREE.Group(); void fg; sem(this.furacao, -6); R.add(this.furacao);
    const po = lamb({ map: rep(tabuaX(), 0.4, 1), color: "#c89868" }); { const S = new THREE.Group(); for (const s of [-1, 1]) S.add(mesh(box(0.13, 1.9, 0.13), po, s * 0.95, 0.95, 0)); S.add(mesh(box(2.3, 0.78, 0.1), lamb({ map: letreiro("foneFlorida", 1024, 348, "#1f8a9c", "#fff6dc", [["FLÓRIDA", 190, 182]]), emissive: "#0a3038", emissiveIntensity: 0.4 }), 0, 1.5, 0.08)); S.position.set(-0.55, 0, -1.3); R.add(S); }
    { const C = new THREE.Group(); for (const [x, r] of [[-0.95, 0.07], [0.95, -0.07]]) { const m = mesh(box(0.1, 2.3, 0.08), po, x, 1.1, -0.06); m.rotation.z = r; C.add(m); } C.add(mesh(box(2.0, 0.1, 0.16), po, 0, 0.72, 0.03)); C.position.set(6.6, 0, -1.28); R.add(C); } // cavalete do quadro
    for (let i = 0; i < 8; i++) R.add(mesh(cylG(0.07, 0.08, 1.3, 9), po, -7 + i * 2.6, 0.6, -4.6)); for (const y of [0.5, 1.0]) R.add(mesh(box(20, 0.11, 0.05), po, 2, y, -4.6)); R.add(hayBale().translateX(8.7).translateZ(-2.6));
    this.capins(900, 2.4, -7, () => true);
  }
  update(t: number) { this.ceu.t(t); this.pal.forEach((p, i) => p.update(t, i * 1.7)); this.furacao.rotation.z = 0.35 * (t - 48.7); }
}
void mix; void bolota;
