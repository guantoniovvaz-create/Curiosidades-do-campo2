// TERREIRO do sítio do Zé, noite de lua (agente do cenário). Metros, câmera olha para -z.
// PLANTA
//   chão de terra: mancha irregular com centro (-2,-2) e raio ~10,5 (vai até a porteira em z = 8); capim e lavoura em volta.
//   casa do Zé: centro (-2,4, -8,5), 6,5 x 5 m; frente em z -6, varanda até z -4,5, escada até z -3,6; porta em x -2,4,
//     janelas acesas em x -4,35 e -0,45; lampião da varanda em (-1,75, 2,2, -4,6).
//   mourão (-2,05, 0, 0,95), 1,7 m, braço para +x com o lampião em (-1,80, 1,62, 1,02); peneira no prego, y 1,2, do lado +z.
//   fundo à direita: bananeiras (1,9,-6,6), poço (4,7,-4,6), feno (2,4,-4,3), cerca em z -6,2, árvores; a lua fica atrás delas (azimute +9°).
//   livre: |x| <= 5,5 e -2,2 <= z <= 6,5 (fora o mourão).
//   porteira em z = 8, vão x -3,15..-0,85, arco a 2,75 m, tábua "FAZENDA DO ZÉ" em y 2,3; só aparece em s08 e s09.
//   estrada: tronco em x = -16 e ramal (-16,15) -> (-9,8,3) -> (-2,9,8) -> porteira; sítios vizinhos de janela acesa para o s08.
import * as THREE from "three";
import { ctex, rep, grassHD } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { cottage, well, hayBale, milkCan, wheelbarrow, barrel, crate, sack } from "../formigas/props";
import { detailedTree, groundDetail } from "../formigas/detail";
import { landscape } from "../formigas/landscape";
import { ao } from "../formigas/realism";
import { Luz, Mundo, V3, cl, eo, mix, ramp } from "./contrato";
import { MOURAO, PENEIRA_CHAO, T, garrafaChao, peneira as peneiraVoo, vento } from "./trajetos";
import { Corda, Nuvem, TAU, at, box, brilhoTex, haloTex, ceuNoite, cylG, garrafinha, lamb, lampiao, madeira, mesh, nevoa, peneira, placaTex, rnd, semTinta, terraTex, folhaTex } from "./objetos";
import { FolhasNoChao, Rajada, Redemoinho, Sopro, raioFunil } from "./vento";

const lavouraTex = (k: number) => ctex("saciLavoura" + k, 256, 256, (g) => {
  const [a, b, c] = [["#6a4a34", "#5f9a48", "#86bf5c"], ["#9a8446", "#c9ae5c", "#e6cf7c"], ["#5c4430", "#7a5a3e", "#94714e"]][k]; g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = b; g.fillRect(0, y + 5, 256, 18); g.fillStyle = c; for (let x = 0; x < 256; x += 16) { g.beginPath(); g.arc(x + ((y / 32) % 2) * 8, y + 11, 6, 0, TAU); g.fill(); } }
});
/** faixa de estrada acompanhando uma curva */
const estrada = (pts: number[][], w: number, y: number, m: THREE.Material) => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z))), N = 70, P: number[] = [], V: number[] = [], ix: number[] = [], L = c.getLength();
  for (let i = 0; i <= N; i++) { const p = c.getPoint(i / N), t = c.getTangent(i / N); for (const s of [-1, 1]) { const ww = w * (1 + 0.12 * Math.sin(i * 1.9 + s)); P.push(p.x - t.z * s * ww * 0.5, y, p.z + t.x * s * ww * 0.5); V.push((s + 1) * 0.5 * (w / 4), ((i / N) * L) / 4); } if (i < N) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(V, 2)); g.setIndex(ix); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.layers.set(NOINK); return o;
};
const cercaPau = (x0: number, z0: number, x1: number, z1: number) => {
  const g = new THREE.Group(), w = madeira("#94765a"), L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.7)), a = Math.atan2(z1 - z0, x1 - x0);
  for (let k = 0; k <= n; k++) { const p = mesh(cylG(0.065, 0.085, 1.2, 8), w, x0 + ((x1 - x0) * k) / n, 0.6, z0 + ((z1 - z0) * k) / n); p.rotation.z = (rnd(k + x0) - 0.5) * 0.09; g.add(p); }
  for (const y of [0.5, 0.92]) { const r = mesh(cylG(0.04, 0.046, L, 7), w, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.order = "YXZ"; r.rotation.y = -a; r.rotation.z = Math.PI / 2; g.add(r); }
  return g;
};
const folhaBanana = () => { const g = new THREE.PlaneGeometry(0.52, 2.1, 6, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.05) / 2.1, x = p.getX(i) * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.05)), 0.6); p.setXYZ(i, x, Math.sin(v * 1.9) * 1.25, (1 - Math.cos(v * 1.9)) * 1.15 - Math.abs(x) * 0.35 * v); } g.computeVertexNormals(); return g; };
const bananaTex = () => ctex("saciBanana", 256, 512, (g, r) => { g.fillStyle = "#5fa84a"; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 9) { g.strokeStyle = r() > 0.5 ? "rgba(40,90,40,0.45)" : "rgba(170,220,120,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, y); g.lineTo(0, y - 40); g.moveTo(128, y); g.lineTo(256, y - 40); g.stroke(); } g.fillStyle = "#cfe08a"; g.fillRect(120, 0, 16, 512); });
const bananeira = (s: number, sem: number) => {
  const g = new THREE.Group(), fg = folhaBanana(), m = lamb({ map: bananaTex(), side: THREE.DoubleSide });
  for (let q = 0; q < 3; q++) { const e = 1 - q * 0.22, x = Math.cos(q * 2.3 + sem) * 0.45 * (q ? 1 : 0), z = Math.sin(q * 2.3 + sem) * 0.4 * (q ? 1 : 0); g.add(mesh(cylG(0.1 * e, 0.15 * e, 1.7 * e, 10), lamb({ color: "#8a9a5c" }), x, 0.85 * e, z)); for (let k = 0; k < 7; k++) { const f = mesh(fg, m, x, 1.62 * e, z); f.scale.setScalar(e * (0.85 + rnd(k + sem) * 0.35)); f.rotation.order = "YXZ"; f.rotation.set(0.12 + rnd(k * 3 + sem) * 0.45, (k / 7) * TAU + sem + q, 0); g.add(f); } }
  g.scale.setScalar(s); return g;
};
const JANELA = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.15, 0.42), toneMapped: false, fog: false });
const luzJanela = (x: number, y: number, z: number, s: number, op = 0.5) => { const h = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: brilhoTex(), color: "#ffa850", transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); h.position.set(x, y, z); h.layers.set(NOINK); return h; };
/** sítio vizinho visto de longe: casa, paiol, árvore e janelas acesas */
const sitio = (parede: string, telha: string, sem: number) => {
  const g = new THREE.Group(), W = 4.6, D = 3.6, H = 2.5, wm = lamb({ color: parede }), tm = lamb({ color: telha }), jm = JANELA();
  const casa = (w: number, h: number, d: number, up: number, m: THREE.Material, x: number, z: number) => { g.add(mesh(box(w, h, d), m, x, h / 2, z)); const inc = Math.atan2(up, d / 2 + 0.3), L = Math.hypot(up, d / 2 + 0.3); for (const s of [-1, 1]) { const r = mesh(box(w + 0.5, 0.12, L), tm, x, h + up / 2, z + (s * (d / 2 + 0.3)) / 2); r.rotation.x = s * inc; g.add(r); } const tr = new THREE.Shape(); tr.moveTo(-d / 2, 0); tr.lineTo(d / 2, 0); tr.lineTo(0, up); tr.closePath(); for (const s of [-1, 1]) { const o = mesh(new THREE.ShapeGeometry(tr), m, x + s * (w / 2 + 0.004), h, z); o.rotation.y = (s * Math.PI) / 2; g.add(o); } };
  casa(W, H, D, 1.2, wm, 0, 0); casa(2.8, 2.1, 3, 1.1, lamb({ color: "#9a5a44" }), 4.6, -0.8);
  for (const x of [-1.4, 1.4]) { g.add(semTinta(mesh(new THREE.PlaneGeometry(0.85, 0.95), jm, x, 1.45, D / 2 + 0.03, false))); g.add(mesh(box(0.06, 0.95, 0.05), wm, x, 1.45, D / 2 + 0.05, false), mesh(box(0.85, 0.06, 0.05), wm, x, 1.45, D / 2 + 0.05, false)); g.add(luzJanela(x, 1.4, D / 2 + 0.35, 3.4, 0.55)); }
  g.add(mesh(box(0.8, 1.7, 0.06), lamb({ color: "#5a3a2a" }), 0, 0.85, D / 2 + 0.02)); const pl = luzJanela(0, 0.1, D / 2 + 1.4, 6, 0.28); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.05; g.add(pl);
  g.add(detailedTree(-4.2, -1.5, 1.05, "#4f9a3c", sem), detailedTree(7.6, -2.4, 0.9, "#3f8a34", sem + 3));
  return g;
};

const _M = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const QUENTE_ARO = new THREE.Color("#ffb478"), QUENTE_TRAMA = new THREE.Color("#ffd2ac");
export class Terreiro implements Mundo {
  root = new THREE.Group();
  private fog = new THREE.FogExp2("#33479c", 0.0125);
  private lua = new THREE.DirectionalLight("#a9bdff", 2.5); private hemi = new THREE.HemisphereLight("#7f97f2", "#4a4068", 1.75);
  private pLamp = new THREE.PointLight("#ff9a45", 7, 0, 2); private pCasa = new THREE.PointLight("#ffb060", 6, 0, 2);
  private ceu = ceuNoite({ lua: [0.165, 0.33, -1], tam: 0.056 }); private vv = new Redemoinho({ folhas: 150, semente: 3 }); private mini = new Redemoinho({ folhas: 10, semente: 8, tipos: [0, 4] });
  private corda = new Corda(620, 0.027, 8); private lp = lampiao(true); private lpCasa = lampiao(true); private prego = peneira(); private voo = new THREE.Group(); private vooIn = peneira();
  private gar = new THREE.Group(); private porteira = new THREE.Group(); private folhas: THREE.Group[] = []; private placa = new THREE.Group(); private janela = JANELA(); private halos: THREE.Mesh[] = [];
  private chao = new FolhasNoChao(54, -5.2, 5.6, -1.9, 3.4); private rajada = new Rajada(13, 3.6, 0.25, 2.7, -1.7, 0.1, { sem: 4, larg: 0.02 }); private puxa = new Rajada(9, 2.0, 0.35, 2.1, -0.4, 0.3, { sobe: true, sem: 9, larg: 0.02 });
  /** poeirão atrás do funil quando a câmera entra nele (s26–s28): tapa a quina da casa e o traço dela */ private poeirao!: Nuvem; private tapa!: THREE.Mesh; private brilhoV!: THREE.Mesh; private varal!: THREE.InstancedMesh; private bichos!: THREE.Points; private bp: number[] = [];
  private puxao = new Redemoinho({ folhas: 34, semente: 52, tipos: [0, 1, 4, 2], leve: true, tamFolha: 0.8 }); private po: Nuvem; private folha: THREE.Mesh; private I = { lamp: 1, casa: 1, mao: 0 };
  constructor() {
    const R = this.root, add = <O extends THREE.Object3D>(o: O, x: number, z: number, ry = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); R.add(o); return o; };
    R.add(this.ceu, this.lua, this.lua.target, this.hemi, this.pLamp, this.pCasa);
    this.lua.position.set(-9, 16, 11); this.lua.castShadow = true; this.lua.shadow.mapSize.set(2048, 2048); const sc = this.lua.shadow.camera; sc.left = -13; sc.right = 13; sc.top = 13; sc.bottom = -13; sc.near = 1; sc.far = 50; this.lua.shadow.bias = -0.0005; this.lua.shadow.normalBias = 0.03;
    // ---- chão: pasto, mancha de terra, estrada, lavouras
    R.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), this.pasto, 0, 0, 0, false));
    const cg = new THREE.CircleGeometry(10.6, 90).rotateX(-Math.PI / 2), cp = cg.attributes.position; for (let i = 1; i < cp.count; i++) { const a = Math.atan2(cp.getZ(i), cp.getX(i)), k = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11); cp.setX(i, cp.getX(i) * k); cp.setZ(i, cp.getZ(i) * k); }
    const terra = lamb({ map: rep(terraTex(), 5, 5), color: "#f0dcc4" }), ch = mesh(cg, terra, -2, 0.008, -2, false); ch.layers.set(NOINK); R.add(ch);
    const est = lamb({ map: rep(terraTex(), 1, 1), color: "#fff0da", emissive: "#c9b8ff", emissiveMap: terraTex(), emissiveIntensity: 0.22 });
    R.add(estrada([[-15, 60], [-16.4, 34], [-16, 15], [-16.6, 0], [-15, -20], [-17, -48], [-13, -90]], 3.8, 0.012, est), estrada([[-16.4, 15.6], [-12.6, 11.2], [-9, 8.2], [-5.6, 9.6], [-2.4, 9.9], [-1.9, 7.6], [-1.9, 4]], 2.7, 0.016, est));
    for (const [x, z, w, d, k, ry] of [[-26, 2, 16, 20, 0, 0.05], [-6.5, 17, 13, 9, 1, -0.2], [-27, -24, 16, 22, 1, 0.1], [-8.5, -13.5, 10, 9, 0, 0.08], [2, -31, 20, 12, 2, 0.12], [-7, -33, 11, 11, 0, -0.05], [16, -14, 13, 13, 1, -0.2], [-22, 21, 9, 11, 0, 0.1]]) { const m = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), lamb({ map: rep(lavouraTex(k), w / 4, d / 4) }), x, 0.01, z, false); m.rotation.y = ry; m.layers.set(NOINK); R.add(m); }
    R.add(groundDetail(-19, 16, -16, 17, (x, z) => Math.hypot(x + 2, z + 2) > 10.9 && Math.abs(x + 16) > 2.6 && !(x < 0 && x > -17 && z > 7 && z < 17), 7, 0.55), landscape({ cx: -2, cz: 0, inner: 36, seed: 5, road: false }));
    // ---- casa do Zé
    const casa = cottage({ w: 6.5, d: 5, h: 2.8, wall: "#f1e6d2", trim: "#f7f0e4", roof: "#b4553a", shutter: "#3d7fb8", door: "#3d7fb8", porch: true, chimney: true }); add(casa, -2.4, -8.5);
    for (const x of [-4.35, -0.45]) { const w = semTinta(mesh(new THREE.PlaneGeometry(0.78, 0.98), this.janela, x, 1.756, -5.915, false)); R.add(w); const h = luzJanela(x, 1.7, -5.6, 2.6, 0.5); this.halos.push(h); R.add(h); }
    this.lpCasa.g.position.set(-1.75, 2.28, -4.6); R.add(this.lpCasa.g); this.pCasa.position.set(-1.75, 1.85, -4.35);
    // ---- fundo do terreiro
    add(bananeira(1.15, 1), 1.9, -6.6); add(bananeira(0.95, 4), 3.0, -7.6); add(well(), 4.7, -4.6, 0.4); add(hayBale(), 2.4, -4.3, 0.25); add(hayBale(), 3.1, -4.75, -0.2); add(barrel(), -5.2, -3.9); add(crate(0.45), -5.8, -3.5, 0.3);
    for (const [x, z] of [[-1.0, -3.95], [-0.72, -3.75]]) add(milkCan(), x, z); add(sack(), -3.75, -3.75, 0.5); add(wheelbarrow(), 0.7, -4.4, -0.5);
    R.add(cercaPau(1.0, -6.3, 11, -6.3), cercaPau(11, -6.3, 11, 5), cercaPau(-5.8, -6.3, -11, -5.4), detailedTree(7.4, -7.6, 1.25, "#4f9a3c", 2), detailedTree(4.6, -11, 1.35, "#3f8a34", 5), detailedTree(-8.6, -8.4, 1.3, "#4f9a3c", 1), detailedTree(10.4, -3.2, 1.1, "#4f9a3c", 7), detailedTree(-9.6, -2.4, 1.1, "#3f8a34", 9), detailedTree(1.5, -13, 1.2, "#3f8a34", 11));
    // ---- mourão com lampião e a peneira no prego
    { const m = madeira("#a07c58", 1, 2), [x, , z] = MOURAO, p = mesh(cylG(0.075, 0.095, 1.7, 10), m, x, 0.85, z); p.rotation.z = 0.015; const b = mesh(cylG(0.03, 0.036, 0.42, 7), m, x + 0.15, 1.6, z + 0.03); b.rotation.z = Math.PI / 2 - 0.12; const es = mesh(cylG(0.018, 0.018, 0.3, 6), m, x + 0.13, 1.48, z + 0.02); es.rotation.z = -0.85; R.add(p, b, es, mesh(cylG(0.082, 0.077, 0.03, 10), m, x, 1.71, z)); const s = ao(0.32); s.position.set(x, 0.016, z); R.add(s);
      this.lp.g.position.set(x + 0.27, 1.62, z + 0.05); R.add(this.lp.g); this.pLamp.position.set(x + 0.36, 1.32, z + 0.34); this.pLamp.castShadow = false;
      this.prego.position.set(x + 0.01, 1.17, z + 0.135); this.prego.rotation.x = Math.PI / 2 - 0.05; R.add(this.prego); const pr = mesh(cylG(0.009, 0.009, 0.12, 6), lamb({ color: "#3a3a44" }), x, 1.49, z + 0.12); pr.rotation.x = Math.PI / 2; R.add(pr); }
    this.voo.add(this.vooIn); R.add(this.voo);
    { const b = garrafinha(); b.rotation.z = -Math.PI / 2; b.position.x = -0.15; this.gar.add(b); const s = ao(0.2, 0.08); s.position.y = -0.045; this.gar.add(s); R.add(this.gar); }
    // ---- porteira
    { const P = this.porteira, w = madeira("#a37b52", 1, 2), w2 = madeira("#c79a66", 1, 0.5), xs = [-3.15, -0.85];
      for (const x of xs) { P.add(mesh(cylG(0.1, 0.125, 2.85, 10), w, x, 1.42, 8), mesh(new THREE.SphereGeometry(0.12, 12, 8), w, x, 2.86, 8)); const s = ao(0.36); s.position.set(x, 0.016, 8); P.add(s); }
      const arco = new THREE.CatmullRomCurve3([[-3.5, 2.66], [-2.8, 2.82], [-2, 2.9], [-1.2, 2.82], [-0.5, 2.66]].map(([x, y]) => new THREE.Vector3(x, y, 8))); P.add(mesh(new THREE.TubeGeometry(arco, 30, 0.085, 10), w));
      const pt = placaTex("fazenda", "FAZENDA DO ZÉ", { w: 1140 }), pm = lamb({ map: pt, emissive: "#ffffff", emissiveMap: pt, emissiveIntensity: 0.42 }), tb = mesh(box(1.96, 0.44, 0.05), [w2, w2, w2, w2, pm, w2], 0, -0.52, 0); this.placa.add(tb);
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const e = mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 10), lamb({ color: "#4a4650" }), s * 0.78, -0.04 - k * 0.048, 0); e.rotation.y = k % 2 ? Math.PI / 2 : 0; this.placa.add(e); } this.placa.position.set(-2, 2.83, 8.02); P.add(this.placa);
      for (const s of [1, -1]) { const g = new THREE.Group(), L = 1.03; for (const y of [0.3, 0.55, 0.8, 1.05, 1.3]) g.add(mesh(box(L, 0.1, 0.035), w2, s * (L / 2 + 0.05), y, 0)); for (const x of [0.09, L]) g.add(mesh(box(0.09, 1.2, 0.05), w2, s * x, 0.8, 0.02)); const d = mesh(box(Math.hypot(L, 1.0), 0.09, 0.03), w2, s * (L / 2 + 0.05), 0.8, 0.045); d.rotation.z = s * Math.atan2(1.0, L); g.add(d); for (const y of [0.42, 1.18]) g.add(mesh(box(0.16, 0.05, 0.07), lamb({ color: "#4a4650" }), s * 0.03, y, 0)); g.position.set(s > 0 ? xs[0] + 0.08 : xs[1] - 0.08, 0, 8); this.folhas.push(g); P.add(g); }
      P.add(cercaPau(-3.35, 8, -7.4, 6.6), cercaPau(-7.4, 6.6, -10.6, 3.2), cercaPau(-0.65, 8, 4.6, 8), cercaPau(4.6, 8, 11, 5));
      const lz = lampiao(true); lz.g.position.set(-3.15, 2.45, 8.24); P.add(lz.g); this.lpP = lz; R.add(P); }
    // ---- vizinhos (s08)
    for (const [x, z, ry, a, b] of [[-11.2, -4.6, -0.35, "#f2d2b0", "#a8503a"], [-13.2, -21, 0.2, "#bcd6ea", "#9a4a38"], [-3.4, -23.5, -0.3, "#f4e8b4", "#a8503a"], [-7, -44, 0.1, "#f2c4b0", "#9a4a38"], [12, -42, -0.4, "#cfe2bc", "#a8503a"], [13.5, -25, -0.5, "#f1e6d2", "#9a4a38"], [-24, -40, 0.4, "#f4e8b4", "#a8503a"]] as [number, number, number, string, string][]) { const s = sitio(a, b, x + 40); s.position.set(x, 0, z); s.rotation.y = ry; this.vizinhos.add(s); } R.add(this.vizinhos); this.quintais();
    for (const [x, z] of [[-19.4, -7], [-18.8, -14], [-19.6, -30], [-20.4, 7], [-6, -17]]) this.vizinhos.add(detailedTree(x, z, 0.95, "#4f9a3c", x + 30));
    // ---- vaga-lumes no mato do fundo (longe dos rostos e da legenda) e bichinhos rodando o lampião do mourão: um desenho só
    { const n = 40, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); this.bichos = new THREE.Points(g, new THREE.PointsMaterial({ map: brilhoTex(), size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.bichos.frustumCulled = false; this.bichos.layers.set(NOINK); this.bichos.renderOrder = 1.2; R.add(this.bichos);
      for (let i = 0; i < n; i++) this.bp.push(i < 28 ? (rnd(i + 0.2) > 0.4 ? 1.6 + rnd(i) * 7 : -4.5 - rnd(i) * 5) : 0.07 + 0.2 * rnd(i), i < 28 ? 0.35 + 1.7 * rnd(i + 0.6) : 1.36 + 0.3 * (rnd(i + 0.6) - 0.5), i < 28 ? -2.9 - 3.0 * rnd(i + 0.9) : 0, rnd(i + 4) * TAU); }
    // ---- vento, corda, folhas, poeira
    R.add(this.vv.g, this.mini.g, this.corda.m, this.chao.g, this.rajada.g, this.puxa.g, this.puxao.g); this.po = new Nuvem(R, 36, 3.6); this.poeirao = new Nuvem(R, 9, 0.9);
    this.tapa = new THREE.Mesh(new THREE.CircleGeometry(1, 36), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true })); this.tapa.position.set(0, 1.45, -2.0); this.tapa.scale.set(1.15, 1.75, 1); this.tapa.layers.set(NOINK); this.tapa.renderOrder = 60; R.add(this.tapa);
    this.brilhoV = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ffe6c0", transparent: true, opacity: 0.42, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); this.brilhoV.layers.set(NOINK); this.brilhoV.renderOrder = 1.9; R.add(this.brilhoV); // clarão macio em volta do vento no s08
    this.folha = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), lamb({ map: folhaTex(0), alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: folhaTex(0), emissiveIntensity: 0.4 })); this.folha.layers.set(NOINK); R.add(this.folha);
  }
  /** s08: o sítio da beira da estrada ganha cerquinha caiada, varal, lenha, chaminé e quintal; os outros, cerca e janela. Tudo instanciado (3 desenhos). */
  private quintais() {
    const B: [number, number, number, number, number, number, number, string][] = [], c = (x: number, y: number, z: number, w: number, h: number, d: number, ry: number, cor: string) => B.push([x, y, z, w, h, d, ry, cor]);
    const cerca = (x0: number, z0: number, x1: number, z1: number, cor: string, alt = 0.8) => { const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), n = Math.round(L / 0.62); for (let k = 0; k <= n; k++) { const u = k / n; c(x0 + (x1 - x0) * u, alt / 2 + 0.03 * Math.sin(k * 2.3), z0 + (z1 - z0) * u, 0.26, alt * (k % 4 ? 1 : 1.2), 0.07, a, cor); } for (const y of [0.32, 0.72]) c((x0 + x1) / 2, alt * y, (z0 + z1) / 2, L, 0.09, 0.05, a, cor); };
    cerca(-14.0, 0.4, -12.1, -0.3, "#e9ecf6"); cerca(-11.0, -0.7, -7.9, -1.8, "#e9ecf6"); cerca(-14.0, 0.4, -14.3, -4.2, "#dfe4f2"); cerca(-15.9 + 2.3, -18, -10.2, -18.6, "#d8dcec"); cerca(-6.2, -20.4, -1.2, -20.9, "#d8dcec");
    // chaminé, lenha encostada, casinha do cachorro, mourões do varal
    c(-9.75, 3.55, -4.95, 0.5, 1.3, 0.5, -0.35, "#c98a68"); c(-9.75, 4.22, -4.95, 0.64, 0.14, 0.64, -0.35, "#8a5a48"); c(-12.4, 3.5, -21.8, 0.5, 1.3, 0.5, 0.2, "#c98a68");
    for (let k = 0; k < 9; k++) c(-8.35 + (k % 3) * 0.05, 0.14 + Math.floor(k / 3) * 0.24, -2.75 + (k % 3) * 0.25, 1.0, 0.21, 0.22, -0.35, ["#a8744a", "#c08a58", "#8c5e3c"][k % 3]);
    c(-13.3, 0.32, -1.6, 0.8, 0.62, 0.7, 0.5, "#c8553c"); c(-13.3, 0.72, -1.6, 0.95, 0.12, 0.85, 0.5, "#7a3428");
    const V0 = [-13.35, 3.0], V1 = [-10.3, 1.35], ry = -Math.atan2(V1[1] - V0[1], V1[0] - V0[0]); for (const [x, z] of [V0, V1]) c(x, 0.85, z, 0.11, 1.7, 0.11, ry, "#b08a62"); c((V0[0] + V1[0]) / 2, 1.6, (V0[1] + V1[1]) / 2, Math.hypot(V1[0] - V0[0], V1[1] - V0[1]), 0.025, 0.025, ry, "#d8d8e6");
    const im = new THREE.InstancedMesh(box(1, 1, 1), lamb({ color: "#ffffff", emissive: "#7486d8", emissiveIntensity: 0.2 }), B.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Color(); B.forEach(([x, y, z, w, h, d, a, cor], i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, a, 0)), new THREE.Vector3(w, h, d))); im.setColorAt(i, k.set(cor)); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.layers.set(NOINK); this.vizinhos.add(im); // sem tinta: de longe o traço preto engolia a cerquinha
    // roupa no varal (balança no update)
    const N = 6, rp = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); rp.layers.set(NOINK); for (let i = 0; i < N; i++) rp.setColorAt(i, k.set(["#c9d0f2", "#c24a44", "#d6a844", "#c9d0f2", "#3d68c4", "#c24a44"][i])); rp.frustumCulled = false; rp.castShadow = true; rp.userData.v = [V0, V1, ry]; this.varal = rp; this.vizinhos.add(rp);
    // janelas acesas do lado de cá e a poça de luz delas no quintal
    for (const [x, z, s] of [[-12.6, -1.1, 3.4], [-9.6, -2.1, 3.2]]) { const h = luzJanela(x, 0.06, z, s, 0.4); h.rotation.x = -Math.PI / 2; this.vizinhos.add(h); }
  }
  private lpP!: ReturnType<typeof lampiao>; private vizinhos = new THREE.Group();
  private anda = 0; private pasto = lamb({ map: rep(grassHD(), 120, 120), color: "#b8d0a8" });
  private forca(t: number) { return t < 3 ? 0.35 * (1 - ramp(t, 2.2, 2.7)) + 0.1 : t < 11 ? (t > 9 ? 0.5 : 0.3) : ramp(t, 27.3, 28.0) * (1 - ramp(t, 37.86, 38.35)); }
  /** laço: s = situação do redemoinho agora; os três nós se abrem um depois do outro a partir de T.corda e a corda cai até ~1,9 s */
  private laco(t: number, s: Sopro) {
    const V = new THREE.Vector3(), SAI = 0.8 * Math.PI, VOL = 2.6 * TAU, uC = 0.62, tr = 1 - ramp(t, T.corda, T.corda + 0.2), solta = eo((t - T.corda - 0.02) / 0.35), nos: [number, number, number][] = [[uC * (1 - (0.3 * Math.PI) / VOL), 0.05, T.corda - 0.06], [uC * (1 - (0.42 * Math.PI + TAU) / VOL), 0.045, T.corda + 0.03], [0.675, 0.045, T.corda + 0.1]];
    const cx = 0.05 * Math.sin(Math.min(t, 1.5) * 5), apert = 1 + 0.03 * Math.sin(t * 31) * tr, g = 9.8;
    this.corda.set((u, o) => {
      // apertada
      let x: number, y: number, z: number, nx = 0, nz = 1, tx = 1, tz = 0;
      if (u <= uC) { const k = u / uC, a = SAI - (1 - k) * VOL, h = mix(0.44, 0.7, k), R = (raioFunil(h / s.alt, s) + 0.035) * apert * (1 + 0.55 * solta) + 0.02 * k; x = cx + Math.cos(a) * R; y = h + 0.02 * Math.sin(a * 2 + t * 26) * tr; z = 2 + Math.sin(a) * R; nx = Math.cos(a); nz = Math.sin(a); tx = -Math.sin(a); tz = Math.cos(a); }
      else { const k = (u - uC) / (1 - uC), R = (raioFunil(0.7 / s.alt, s) + 0.035) * apert * (1 + 0.55 * solta) + 0.02, ax = cx + Math.cos(SAI) * R, az = 2 + Math.sin(SAI) * R; x = mix(ax, -2.7, k); y = mix(0.7, 1.12, k) - 0.5 * solta * Math.sin(Math.PI * k) + 0.022 * tr * Math.sin(k * 21 - t * 60) * Math.sin(Math.PI * k); z = mix(az, 3.5, k); nx = 0.4; nz = 0.9; tx = -0.95; tz = 0.4; }
      // nós: três voltinhas que crescem, desenrolam e somem
      for (const [c, tam, t0] of nos) { const v = (u - c) / 0.03 + 0.5; if (v <= 0 || v >= 1) continue; const p = cl((t - t0) / 0.3), q = p < 0.45 ? 1 + 1.7 * eo(p / 0.45) : 2.7 * (1 - eo((p - 0.45) / 0.55)), ang = TAU * 3 * (1 - 0.8 * p) * v, w = Math.pow(Math.sin(Math.PI * v), 0.5) * tam * q; const A = Math.sin(ang) * w, B = -Math.cos(ang) * w, C = (0.5 + 0.7 * Math.sin(ang * 0.67 + 1)) * w; x += tx * A + nx * C; z += tz * A + nz * C; y += B; }
      // no chão: roda frouxa de corda e a ponta largada em cobrinha
      let X: number, Z: number; const Y = 0.026 + 0.02 * Math.abs(Math.sin(u * 37));
      if (u <= uC) { const k = u / uC, a = SAI - (1 - k) * VOL, R = 0.34 + 0.15 * k + 0.05 * Math.sin(a * 1.7); X = 0.06 + Math.cos(a) * R * 1.12; Z = 2.02 + Math.sin(a) * R * 0.85; } else { const k = (u - uC) / (1 - uC); X = mix(0.06 + Math.cos(SAI) * 0.53, -2.7, k); Z = mix(2.02 + Math.sin(SAI) * 0.4, 3.3, k) + 0.13 * Math.sin(k * 15) * Math.min(1, k * 5); }
      const t0 = T.corda + 0.16 + 0.12 * (1 - Math.min(1, u / uC)) + (u > uC ? 0.05 * (u - uC) : 0), dt = Math.max(0, t - t0), yc = y - 0.5 * g * dt * dt * 1.15, k2 = eo(dt / 0.3), q = yc <= Y ? 0.02 * Math.exp(-(dt - 0.3) * 9) * Math.abs(Math.sin(dt * 22 + u * 9)) : 0;
      o.copy(V.set(mix(x, X, k2), Math.max(Y + q, yc), mix(z, Z, k2)));
    });
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    nevoa(this.root, this.fog); const alto = plano === "s08", port = alto || plano === "s09", f = this.forca(t); this.fog.density = alto ? 0.005 : 0.0125; this.porteira.visible = port; this.vizinhos.visible = port;
    const sc = this.lua.shadow.camera, big = alto ? 34 : 13; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.updateProjectionMatrix(); } this.lua.target.position.set(alto ? -10 : 0, 0, alto ? -2 : port ? 5 : 0); this.lua.position.copy(this.lua.target.position).add(new THREE.Vector3(-9, 16, 11));
    (this.ceu.material as THREE.ShaderMaterial).uniforms.uT.value = t; (this.ceu.material as THREE.ShaderMaterial).uniforms.uNu.value = plano === "s26" ? 0 : 1; /* nesse ângulo a nuvem terminava numa linha reta */ let a = 0; if (t > 27) for (let q = 27; q < t; q += 1 / 30) a += (this.forca(q) * 2.6) / 30; else a = t * 0.9; this.anda = a;
    const esc = 1 - 0.4 * ramp(t, 27.6, 28.4) * (1 - ramp(t, 38.1, 38.9)); this.lua.intensity = (alto ? 1.75 : 2.4) * esc; this.hemi.intensity = (alto ? 1.15 : 1.6) * esc; this.fog.color.set(alto ? "#2f4cb4" : "#33479c"); this.lua.color.set(alto ? "#8aa4ff" : "#a9bdff"); this.hemi.color.set(alto ? "#5c78f0" : "#7f97f2"); this.pasto.color.set(alto ? "#7f9fd0" : "#a8c4b0");
    // luzes: o lampião do mourão balança; as janelas da casa piscam e quase apagam enquanto o vento manda
    const pisca = t > 27 && t < 38.6 ? (t < 28.4 ? 0.15 + 0.85 * (rnd(Math.floor(t * 15)) > 0.45 ? 1 : 0.15) * (1 - ramp(t, 27.6, 28.4)) : 0.15 + 0.85 * ramp(t, 38.1, 38.6)) : 1; this.I.casa = pisca;
    const sw = plano === "s09" || plano === "s33" ? 0.1 : 0.05 + 0.42 * f; /* no s33 o lampião balançava na frente do rosto do Zé */ this.lp.g.rotation.set(0.25 * sw * Math.sin(t * 4.1 + 1), 0, sw * Math.sin(t * 5.6)); const kl = this.lp.ch!.update(t, cam, 1, 1 - 0.18 * f * Math.abs(Math.sin(t * 19))); this.I.lamp = kl; this.pLamp.intensity = (plano === "s33" ? 3.2 : 7.5) * kl; // no s33 a peneira fica a um palmo da chama e estourava
    this.lpCasa.g.rotation.z = 0.35 * f * Math.sin(t * 4.7); this.lpCasa.ch!.update(t, cam, 5, pisca); this.lpP.ch!.update(t, cam, 3); this.lpP.g.rotation.z = port ? 0.3 * Math.sin(t * 6) : 0; this.janela.color.setRGB(1.9 * pisca + 0.1, 1.15 * pisca + 0.1, 0.42 * pisca + 0.16); for (const h of this.halos) (h.material as THREE.MeshBasicMaterial).opacity = 0.5 * pisca;
    if (plano === "s10") { this.pCasa.position.set(-0.55, 1.35, -1.35); this.pCasa.intensity = 5; } else if (plano === "s09") { this.pCasa.position.set(-2.6, 2.2, 9.3); this.pCasa.intensity = 5.5; } else { this.pCasa.position.set(-1.75, 1.85, -4.35); this.pCasa.intensity = 6 * pisca; } this.I.mao = plano === "s10" ? 1 : 0;
    // ---- redemoinho
    const v = vento(t); let s: Sopro | null = null;
    if (v) { s = { ...v }; if (t < 2.72) { const ap = 0.42 + 0.05 * Math.sin(t * 21); s.cinto = [0.57, t < T.corda ? ap : ap * (1 - ramp(t, T.corda, T.corda + 0.22))]; if (t > T.corda) s.r *= 1 + 0.25 * Math.sin(Math.PI * cl((t - T.corda) / 0.5)); s.giro = 1.5; }
      if (plano === "s27" || plano === "s28") s.olhos = plano === "s28" ? 1 : ramp(t, 29.35, 29.75); if (plano === "s28") { s.r *= 1 + 0.03 * Math.sin(t * 42); } if (alto) { s.r *= 1.3; s.alt *= 1.35; s.claro = 1.45; } if (t > 37.66 && t < 37.9) { const k = ramp(t, 37.66, T.emcima); s.alt *= 1 - 0.86 * k; s.r *= 1 + 0.15 * k; } }
    this.brilhoV.visible = alto && !!s; if (s && alto) { this.brilhoV.position.set(s.x, 1.7, s.z); this.brilhoV.scale.set(9, 9, 1); this.brilhoV.quaternion.copy(cam.quaternion); }
    { const F = this.poeirao, k = plano === "s27" || plano === "s28" ? 1 : 0; F.inicio(); if (k) for (let i = 0; i < 9; i++) F.poe([-0.75, 0.75, 0, -0.95, 0.95, 0, -0.6, 0.65, 0][i] + 0.06 * Math.sin(t * 1.7 + i), [0.7, 0.75, 1.3, 1.6, 1.65, 2.2, 2.7, 2.75, 0.5][i], -1.9 - 0.01 * i, 2.5, 0.86, i * 2.1 - t * (0.5 + 0.1 * (i % 3)), i % 2 ? "#5c4664" : "#4c3c5e", cam); F.fim(); this.tapa.visible = !!k; }
    this.vv.update(t, cam, s); this.corda.m.visible = t < 2.75; if (this.corda.m.visible) this.laco(t, s ?? { x: 0, z: 2, r: 0.34, alt: 1.5, f: 1 });
    this.chao.g.visible = !alto && plano !== "s37"; /* no s37 a câmera rente ao chão fazia das palhinhas um risco enorme */ this.chao.update(t, this.anda, f); this.rajada.update(t, t > 27.1 && t < 38.3 ? f * (plano === "s27" || plano === "s28" ? 0.4 : 1) : plano === "s09" ? 0 : 0); this.puxa.update(t, plano === "s30" ? 1 : 0); this.puxao.update(t, cam, plano === "s30" ? { x: 1.15, y: 0.1, z: 0.1, r: 0.5, alt: 2.9, f: 1, giro: 1.2 } : null);
    { const g = this.bichos.geometry, p = g.attributes.position as THREE.BufferAttribute, c = g.attributes.color as THREE.BufferAttribute, B = this.bp; this.bichos.visible = !alto && plano !== "s27" && plano !== "s28"; if (this.bichos.visible) { for (let i = 0; i < 40; i++) { const x = B[i * 4], y = B[i * 4 + 1], z = B[i * 4 + 2], a = B[i * 4 + 3];
        if (i < 28) { const l = Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + a * 5), 3) * (1 - 0.8 * f); p.setXYZ(i, x + 0.35 * Math.sin(t * 0.7 + a), y + 0.2 * Math.sin(t * 1.1 + a * 2), z); c.setXYZ(i, 1.5 * l, 1.7 * l, 0.4 * l); }
        else { const w = t * (3.5 + 2 * rnd(i)) * (i % 2 ? 1 : -1) + a, l = 0.5 * (1 - f); p.setXYZ(i, MOURAO[0] + 0.27 + Math.cos(w) * x, y + 0.07 * Math.sin(t * 6 + a), MOURAO[2] + 0.05 + Math.sin(w) * x * 0.8); c.setXYZ(i, l, 0.85 * l, 0.6 * l); } } p.needsUpdate = c.needsUpdate = true; } }
    // ---- porteira: chacoalha, estoura para dentro e volta batendo
    if (port) { const chac = 0.05 * Math.sin(t * 55) * ramp(t, 9.0, 9.25) * (t < 9.3 ? 1 : 0), k = cl((t - 9.3) / 0.2), ab = t < 9.3 ? 0 : t < 9.5 ? 1.75 * k * k : 1.75 - 0.42 * Math.abs(Math.sin((t - 9.5) * 9)) * Math.exp(-(t - 9.5) * 4.2); this.folhas[0].rotation.y = chac + ab; this.folhas[1].rotation.y = -chac * 0.8 - ab * 0.96; const im = Math.exp(-Math.max(0, t - 9.3) * 1.5) * (t > 9.3 ? 1 : 0.15); this.placa.rotation.set(0.3 * im * Math.sin(t * 11), 0, 0.1 * im * Math.sin(t * 8)); }
    // ---- peneira
    this.prego.visible = t < T.peneira && plano !== "s33"; this.lp.g.position.z = MOURAO[2] + (plano === "s33" ? -0.13 : 0.05); /* no s33 o lampião atravessava a peneira */ this.prego.rotation.z = 0.05 * f * Math.sin(t * 9); const pv = peneiraVoo(t); this.voo.visible = !!pv;
    if (pv) { this.voo.position.set(...pv.pos); this.vooIn.rotation.set(...pv.rot); const e = ramp(t, 40.35, 41.0), s37 = plano === "s37"; this.voo.rotation.z = (s37 ? -0.26 : -0.2) * e; this.voo.position.y += (s37 ? 0.078 : 0.05) * e; // no s37 levanta o bastante para a garrafa passar por baixo sem encostar no aro
      const w = plano === "s35" ? 1 - ramp(t, 37.45, 37.8) : 0, aro = (this.vooIn.children[0] as THREE.Mesh).material as THREE.MeshLambertMaterial, tr = (this.vooIn.children[5] as THREE.Mesh).material as THREE.MeshLambertMaterial; // sai da mão com a cor do desenho que o Zé segurava
      aro.emissive.set("#f0cf96").lerp(QUENTE_ARO, w); aro.emissiveIntensity = 0.62 + 0.3 * w; tr.emissive.set("#ffffff").lerp(QUENTE_TRAMA, w); tr.emissiveIntensity = 0.5 + 0.16 * w; }
    // ---- garrafa deitada entrando; a poeirinha é sugada para dentro dela
    const gc = garrafaChao(t); this.gar.visible = !!gc; if (gc) { this.gar.position.set(gc[0], gc[1] + 0.01, gc[2]); } if (gc && t > 40.95) { const e = ramp(t, 40.95, 41.4); /* sai de baixo da peneira, passa fininho pelo gargalo e se abre no bojo */ this.mini.update(t, cam, { x: gc[0] + mix(0.2, -0.13, e), y: gc[1] + 0.01, z: gc[2], r: mix(0.004, 0.022, ramp(e, 0.45, 1)), alt: mix(0.11, 0.15, e), f: ramp(t, 40.95, 41.1), giro: 1.8 }); this.mini.g.rotation.z = -Math.PI / 2; } else this.mini.update(t, cam, null);
    // ---- poeira: queda da corda, porteira, trombada da peneira, soprinhos por baixo do aro
    const P = this.po; P.inicio(); const cor = "#c4ad9a", anel = (x: number, y: number, z: number, d: number, dur: number, n: number, r0: number, r1: number, tam: number, op: number, sobe = 0.1) => { if (d < 0 || d > dur) return; const k = d / dur, e = eo(k); for (let i = 0; i < n; i++) { const an = (i / n) * TAU + rnd(i) * 0.5, rr = mix(r0, r1, e) * (0.8 + 0.4 * rnd(i + 3)); P.poe(x + Math.cos(an) * rr, y + sobe * e * (0.5 + rnd(i + 5)), z + Math.sin(an) * rr * 0.7, tam * (0.5 + 1.1 * e) * (0.7 + 0.6 * rnd(i + 7)), op * (1 - k) * Math.min(1, k * 14), an + k, cor, cam); } };
    if (t < 2.72) { anel(0.05, 0.06, 2, t - 1.72, 0.7, 12, 0.3, 0.75, 0.24, 0.5, 0.08); if (t > 1.5) for (let i = 0; i < 9; i++) { const tt = 1.5 + i * 0.09, q = vento(tt)!; const k = (t - tt) / 0.6; if (k > 0 && k < 1) P.poe(q.x + (rnd(i) - 0.5) * 0.3, 0.1 + 0.15 * k, q.z, 0.3 + 0.5 * k, 0.4 * (1 - k), i, cor, cam); } }
    if (plano === "s09") anel(-2, 0.1, 7.4, t - 9.42, 0.8, 14, 0.5, 1.5, 0.5, 0.45, 0.3);
    if (alto) for (let i = 0; i < 12; i++) { const q = vento(Math.max(8.05, t - 0.05 - i * 0.05)); if (q) P.poe(q.x + (rnd(i) - 0.5), 0.3 + i * 0.05, q.z, 1.15 + i * 0.14, 0.5 * (1 - i / 12), i, "#e2cfb8", cam); }
    if (alto) { for (let i = 0; i < 12; i++) { const u = (t * 0.32 + i / 6 + (i > 5 ? 0.09 : 0)) % 1, p = i < 6 ? [-9.75, 4.3, -4.95] : [-12.4, 4.2, -21.8]; P.poe(p[0] + 1.5 * u * u + 0.15 * Math.sin(u * 7 + i), p[1] + 2.6 * u, p[2], 0.45 + 1.15 * u, 0.5 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), i + u * 1.5, "#aebbe6", cam); }
      const im = this.varal, [A, B, ry] = im.userData.v as [number[], number[], number]; for (let i = 0; i < 6; i++) { const u = (i + 0.7) / 6.4, l = [0.5, 0.36, 0.4, 0.55, 0.36, 0.4][i], h = [0.85, 0.7, 0.62, 0.9, 0.66, 0.74][i]; im.setMatrixAt(i, _M.compose(_v.set(mix(A[0], B[0], u), 1.6, mix(A[1], B[1], u)), _q.setFromEuler(_e.set(0.35 + 0.3 * Math.sin(t * 5 + i * 1.3), ry, 0, "YXZ")), _s.set(l, h, 1))); } im.instanceMatrix.needsUpdate = true; }
    if (t > 37 && t < 41.6) { const [x, , z] = PENEIRA_CHAO as V3; anel(x, 0.12, z, t - T.emcima, 1.25, 18, 0.32, 1.25, 0.5, 0.85, 0.35); anel(x, 0.08, z - 0.3, t - T.emcima, 1.15, 10, 0.08, 0.5, 0.42, 0.6, 0.35); /* o miolo: sem ele a poeira virava dois blocos com um vão no meio */ for (let i = 0; i < 6; i++) { const t0 = 37.98 + i * 0.11, k = (t - t0) / 0.4; if (k > 0 && k < 1) { const an = i * 2.4; P.poe(x + Math.cos(an) * (0.34 + 0.3 * k), 0.05 + 0.08 * k, z + Math.abs(Math.sin(an)) * (0.3 + 0.2 * k), 0.12 + 0.24 * k, 0.6 * (1 - k), an, cor, cam); } } }
    P.fim();
    // ---- a última folha cai devagar no silêncio, entre os dois, e pousa em cima da peneira
    this.folha.visible = t > 38.2 && t < 39.95; if (this.folha.visible) { const k = cl((t - 38.2) / 1.55), y = 0.12 + 1.5 * (1 - k); this.folha.position.set(0.36 + 0.2 * Math.sin(k * 11) * (1 - k * 0.8), y, 0.98); this.folha.rotation.set(-1.0 - 0.5 * k, 0.5 * Math.cos(k * 11) * (1 - k), 0.7 * Math.sin(k * 11 + 1.3) * (1 - k) + 0.4); }
  }
  luzes(): Luz[] { const q = new THREE.Color("#ffb36a"); return [{ p: this.pLamp.position.clone(), col: new THREE.Color("#ffa050"), I: 4.2 * this.I.lamp }, { p: new THREE.Vector3(0.7, 1.75, 3.2), col: q, I: 8 }, { p: new THREE.Vector3(-0.5, 1.35, -1.3), col: new THREE.Color("#ffb060"), I: 1.6 * this.I.mao }]; }
  amb() { return new THREE.Color(0.6, 0.62, 0.9); }
  grade(): "day" | "golden" { return "golden"; }
}
