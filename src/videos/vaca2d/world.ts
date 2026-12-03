// Pasto e curral da Mimosa (cenário do episódio "Por que a vaca rumina", estilo 2D: bonecos e vaca em cartões).
// Curral de tábuas com porteira, chão de terra batida, cocho, galpão aberto com feno, caixa-d'água na torre, ipês
// amarelos, campo com capim e flores, serra e nuvens. Casa lilás e celeiro ao longe (mesma fazenda).
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, plankTex, shingleTex, crate, barrel, sack, wheelbarrow, telhaRoof, hayBale, milkCan, bucket, lantern, ropeCoil, saddleOnRail } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat } from "../formigas/detail";
import { fillLight, ao, moss, roofGrime, lightShafts, trough, puddle } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const at = (o: THREE.Object3D, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
const tmat = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return texToon(c); };

/** chão de terra batida do curral com marcas de casco e capim pisado */
const dirtTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#b08455"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = rnd(i) * 512, y = rnd(i + 70) * 512, r = 30 + rnd(i + 9) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? "rgba(120,80,45,.35)" : "rgba(210,170,120,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 70; i++) { // pegadas de casco (dois gomos)
    const x = rnd(i + 300) * 512, y = rnd(i + 400) * 512, a = rnd(i + 500) * 6;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(80,50,25,.45)";
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 5, 0, 4, 8, 0, 0, 7); g.fill(); }
    g.restore();
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = ["#8e6a42", "#c9a274", "#7a5636"][i % 3]; g.beginPath(); g.arc(rnd(i + 900) * 512, rnd(i + 1300) * 512, 1.5 + rnd(i) * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,160,60,.7)"; g.lineWidth = 2;
  for (let i = 0; i < 120; i++) { const x = rnd(i + 2000) * 512, y = rnd(i + 2100) * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i) - 0.5) * 14, y - 6 - rnd(i + 1) * 8); g.stroke(); }
}, [3, 3]);

/** cerca de curral: mourões e 3 tábuas horizontais */
const corralFence = (x0: number, z0: number, x1: number, z1: number, gap?: [number, number]) => {
  const g = new THREE.Group(), L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 1.6));
  const post = mapMat(grainTex("#7a5232"), 1, 2), boardM = mapMat(grainTex("#a8743f"), 2, 1);
  for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; g.add(moss(0.1).translateX(x).translateZ(z)); const p = M(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 9), post, x, 0.67, z); p.rotation.y = -ang; g.add(p); g.add(M(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8), toon("#5e3c22"), x, 1.36, z, false)); }
  const seg = (a: number, b: number) => {
    const xa = x0 + (x1 - x0) * a, za = z0 + (z1 - z0) * a, xb = x0 + (x1 - x0) * b, zb = z0 + (z1 - z0) * b, l = L * (b - a);
    for (const y of [0.35, 0.72, 1.1]) { const r = M(box(l, 0.13, 0.05), boardM, (xa + xb) / 2, y, (za + zb) / 2); r.rotation.y = -ang; g.add(r); }
  };
  if (gap) { seg(0, gap[0]); seg(gap[1], 1); } else seg(0, 1);
  return g;
};

export class PastoWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; sun = new THREE.DirectionalLight("#fff0d4", 2.6); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); skyM = skyMat.clone();
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    (this.skyM.uniforms.top.value as THREE.Color).set("#2f73cf"); (this.skyM.uniforms.hor.value as THREE.Color).set("#bcd6f0");
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.01;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // chão: campo de grama + terra batida dentro do curral
    R.add(M(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#79c24f", "rgba(50,130,45,.28)", "rgba(185,225,100,.32)", "rgba(45,115,40,.5)", "rgba(185,230,115,.55)", 3, 30)), 0, 0, -60, false));
    const dirt = M(new THREE.PlaneGeometry(9, 16).rotateX(-Math.PI / 2), texToon(dirtTex), 0, 0.006, 4, false); dirt.layers.set(NOINK); R.add(dirt);
    // curral 9 x 7 m com porteira na frente (lado +z, à direita)
    R.add(corralFence(-4.5, -4, 4.5, -4), corralFence(-4.5, -4, -4.5, 12), corralFence(4.5, -4, 4.5, 12), corralFence(-4.5, 12, 4.5, 12, [0.62, 0.8]));
    // cocho de madeira com capim picado (vazio na ponta onde a Mimosa estava)
    const cocho = new THREE.Group();
    cocho.add(M(box(2.4, 0.38, 0.55), mapMat(grainTex("#9a6a3c"), 3, 1), 0, 0.42, 0));
    cocho.add(M(box(2.3, 0.05, 0.45), toon("#5e3c22"), 0, 0.6, 0, false));
    for (let i = 0; i < 40; i++) { const m = M(box(0.12, 0.02, 0.03), toon(i % 2 ? "#7cb342" : "#9ccc65"), -1.1 + rnd(i + 70) * 1.3, 0.63, -0.18 + rnd(i + 80) * 0.36, false); m.rotation.y = rnd(i) * 3; cocho.add(m); }
    for (const x of [-1.0, 1.0]) for (const z of [-0.2, 0.2]) cocho.add(M(box(0.08, 0.25, 0.08), toon("#6b4a32"), x, 0.12, z));
    cocho.position.set(-1.2, 0, -3.3); R.add(cocho);
    // galpão (barracão) aberto atrás do curral: esteios roliços, tesouras e caibros aparentes, telha colonial,
    // fardos de feno, latões de leite, baldes, sela no cavalete, rolo de corda, lampião pendurado, sacos e carrinho
    const gal = new THREE.Group(), est = mapMat(grainTex("#7a5232"), 1, 3), viga = mapMat(grainTex("#8a5a34"), 4, 1);
    for (const x of [-3, -1, 1, 3]) for (const z of [-1.6, 1.6]) gal.add(M(new THREE.CylinderGeometry(0.11, 0.13, 2.8, 9), est, x, 1.4, z));
    for (const z of [-1.6, 1.6]) gal.add(M(box(6.6, 0.18, 0.16), viga, 0, 2.8, z));
    for (const x of [-3, -1, 1, 3]) { // tesoura: linha, pernas e pendural
      gal.add(M(box(0.12, 0.14, 3.5), viga, x, 2.85, 0));
      for (const s of [-1, 1]) { const pe = M(box(0.1, 0.12, 2.0), viga, x, 3.18, s * 0.86); pe.rotation.x = s * 0.4; gal.add(pe); }
      gal.add(M(box(0.08, 0.7, 0.08), viga, x, 3.2, 0));
    }
    for (let k = 0; k < 9; k++) gal.add(M(box(6.8, 0.06, 0.08), viga, 0, 2.95 + (k % 5) * 0.12, -1.7 + k * 0.42, false));
    for (const s of [-1, 1]) { const rf = telhaRoof(7.2, 2.2, "#c0573a"); rf.position.set(0, 3.25, s * 0.95); rf.rotation.x = s * 0.4; gal.add(rf); }
    gal.add(M(box(7.2, 0.12, 0.2), toon("#9a4a32"), 0, 3.63, 0));
    for (const [x, y, z, r] of [[-2.2, 0, -0.6, 0], [-1.1, 0, -0.6, 0.05], [-1.65, 0.56, -0.6, 0.1], [-2.2, 0, 0.5, -0.1], [-2.6, 0.56, -0.6, 0]] as number[][]) { const h = hayBale(); h.position.set(x, y, z); h.rotation.y = r; gal.add(h); }
    for (const [x, z] of [[0.3, -1.1], [0.62, -1.15], [0.45, -0.8]]) { const c = milkCan(); c.position.set(x, 0, z); gal.add(c); }
    gal.add(at(bucket(), 0.9, 0, -0.4), at(bucket("#c9cfd4"), 1.05, 0, -0.1), at(ropeCoil(), -0.4, 0, 1.0), at(saddleOnRail(), 0.2, 0, 0.9));
    { const l = lantern(); l.position.set(1.0, 2.25, 1.6); gal.add(l); gal.add(M(new THREE.CylinderGeometry(0.005, 0.005, 0.45, 4), toon("#3a3a40"), 1.0, 2.6, 1.6, false)); }
    gal.add(at(sack(), 1.2, 0, -0.8), at(sack("#cbb589"), 1.7, 0, -0.5), at(wheelbarrow(), 2.3, 0, 0.6));
    gal.add(lightShafts(4, 5.5, 3.0, 5)); gal.add(ao(3.8, 2.2));
    for (const s of [-1, 1]) { const gr = roofGrime(7.0, 2.1, s > 0 ? 3 : 8); gr.position.set(0, 3.25, s * 0.95); gr.rotation.x = s * 0.4; gr.translateY(0.17); gal.add(gr); }
    gal.position.set(-1, 0, -8.2); R.add(gal);
    { const tr = trough(); tr.position.set(3.3, 0, -3.1); R.add(tr); R.add(puddle(0.9, 0.6, 4).translateX(2.6).translateZ(-2.3)); R.add(puddle(0.6, 0.4, 9).translateX(-1.6).translateZ(-2.6)); }
    cocho.add(ao(1.4, 0.45));
    // caixa-d'água azul na torre de madeira
    const tw = new THREE.Group();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = M(box(0.14, 4.0, 0.14), est, sx * 0.7, 2.0, sz * 0.7); p.rotation.z = -sx * 0.04; p.rotation.x = sz * 0.04; tw.add(p); }
    for (const y of [1.3, 2.6]) for (const r of [0, Math.PI / 2]) { const b = M(box(1.5, 0.1, 0.1), est, 0, y, 0); b.rotation.y = r; tw.add(b); }
    tw.add(M(box(1.7, 0.12, 1.7), tmat(plankTex("#a8743f"), 1, 1), 0, 4.05, 0));
    tw.add(M(new THREE.CylinderGeometry(0.85, 0.85, 1.3, 24), toon("#3f8fc9"), 0, 4.75, 0), M(new THREE.ConeGeometry(0.92, 0.4, 24), toon("#2e6f9e"), 0, 5.6, 0));
    tw.position.set(6.8, 0, -6.5); R.add(tw);
    // objetos perto da cerca
    R.add(at(barrel(), 5.3, 0, 1.6), at(crate(), 5.4, 0, 0.5));
    // fundo: casa lilás e celeiro ao longe, ipês amarelos, árvores, moitas, serra, nuvens
    const house = cottage({ w: 4.4, d: 3.2, h: 2.5, wall: "#8e6cc0", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); house.position.set(-13, 0, -16); house.rotation.y = 0.25; R.add(house);
    const bn = barn(); bn.position.set(14, 0, -15); bn.rotation.y = -0.6; R.add(bn);
    for (const [x, z, s, c] of [[-8, -6, 1.3, "#f2c230"], [9.5, -3, 1.2, "#f2c230"], [-10, 4, 1.1, "#4f9a3c"], [12, 6, 1.4, "#5aa845"], [-9, 13, 1.3, "#f2c230"], [3, -14, 1.5, "#4f9a3c"], [-4, -18, 1.3, "#f0b72a"], [18, -8, 1.4, "#5aa845"], [-18, -4, 1.5, "#4f9a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-6, 4.5, 1.1], [6.5, 4.2, 1.0], [-6.2, 9, 1.2], [6.4, 10, 1.1], [-5.8, -5, 1.2], [7, -2.5, 1.1], [-7.5, 1, 1.0]] as [number, number, number][]) R.add(bush(x, z, s, x * 3 + z));
    R.add(meadow(900, -16, 18, -14, 12, (x, z) => !(x > -5 && x < 5 && z > -4.5 && z < 12.5) && Math.hypot(x + 1, z + 8.2) > 4.5 && Math.hypot(x - 6.8, z + 6.5) > 1.5 && !(z > 3 && z < 9 && Math.abs(x) < 4), 21, ["#62ac48", "#79bd55", "#559e40"]));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#6f9fb0", 700), range(0, -40, 260, 0.1, Math.PI * 0.9, 8, "#7aa8b4", 800));
    R.add(groundDetail(-16, 18, -14, 14, (x, z) => !(x > -5 && x < 5 && z > -4.5 && z < 12.5) && Math.hypot(x + 1, z + 8.2) > 4.5, 9, 1.2));
    R.add(range(0, -40, 330, -Math.PI * 1.2, Math.PI * 1.2, 22, "#8fb4c4", 900), landscape({ inner: 24, seed: 7 }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, r = 260 + rnd(i + 40) * 60; R.add(cloud(Math.cos(a) * r, 18 + rnd(i + 41) * 14, Math.sin(a) * r, 16 + rnd(i + 42) * 10, i * 37 + 11)); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; R.add(cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4)); }
  }
  /** fundo azul-escuro que entra atrás da vaca durante o raio-X (a vaca destaca, o curral some) */
  xrayBack = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: "#0b2350", transparent: true, opacity: 0, depthWrite: false, fog: false })); m.position.set(0, 10, -0.95); m.layers.set(NOINK); m.renderOrder = 1; this.root.add(m); return m; })();
  /** luz do dia com o sol vindo de trás/lado da câmera, sombra centrada no que a câmera olha */
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene) {
    this.sky.position.copy(cam.position);
    const sunDir = V(0.45, 0.75, 0.5).normalize();
    this.sun.position.copy(look).addScaledVector(sunDir, 60); this.sun.target.position.copy(look);
    this.fill.position.copy(look).addScaledVector(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z), 40); this.fill.target.position.copy(look);
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 140; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
