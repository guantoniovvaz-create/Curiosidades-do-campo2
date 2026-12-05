// Horta do Seu Zé (episódio "Não mate esse bicho": joaninha x pulgão x formiga), estilo 2D: bonecos em cartões.
// Canteiros de couve, cenoura e uma fileira de milho atrás, cerca de ripas, casa do Zé, regador e carrinho, campo,
// árvores, serra e nuvens. Longe dali, a "folha gigante": o palco macro, uma folha de couve enorme (com nervuras e
// a borda ondulada) cercada de couves gigantes, com um caule por onde sobem as formigas, e uma segunda folha virada
// (o "avesso" da folha) onde fica a colônia escondida.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, picketFence, wheelbarrow, bucket, crate, sack, hayBale } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, kale, carrot, cornPlant } from "../formigas/detail";
import { fillLight, ao } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const at = (o: THREE.Object3D, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };

// ---------------- marcas da horta
export const KALE = V(0.2, 0, -0.5);       // o pé de couve do episódio (na frente do canteiro)
export const ZE = [-0.9, 0.9], GUS = [1.0, 1.15];

// ---------------- palco macro (a folha gigante)
export const MAC = V(0, 30, 140);          // centro da folha principal
export const LEAF_W = 9, LEAF_D = 5.6;
export const LEAF2 = V(14, 30, 140);       // o avesso da folha (colônia escondida)
/** altura da superfície da folha (local) — a mesma usada na malha, para os bichos pisarem nela */
export const leafY = (x: number, z: number) => 0.022 * x * x + 0.05 * z * z + 0.05 * Math.sin(x * 2.3 + 1) * Math.sin(z * 2.9) - 0.03 * Math.abs(z) * 0;
/** ponto na folha principal (x ao longo, z de través) */
export const onLeaf = (x: number, z: number, base = MAC) => V(base.x + x, base.y + leafY(x, z), base.z + z);
/** caule das formigas: sobe de STEM0 até a borda da folha */
export const STEM0 = V(MAC.x - 3.2, MAC.y - 4.5, MAC.z + 0.9), STEM1 = V(MAC.x - 3.2, MAC.y + leafY(-3.2, 0.9), MAC.z + 0.9);

const leafTex = (base: string, vein: string, light: string, under = false) => canvasTex(1024, 640, (g) => {
  g.clearRect(0, 0, 1024, 640);
  // contorno ondulado da folha
  g.save(); g.beginPath();
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2, wav = 1 + 0.045 * Math.sin(a * 22) + 0.03 * Math.sin(a * 9 + 1); const x = 512 + Math.cos(a) * 500 * wav, y = 320 + Math.sin(a) * 300 * wav * (Math.cos(a) > 0.7 ? 0.9 : 1); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fillStyle = base; g.fill(); g.clip();
  // manchas de luz e sombra (folha crespa)
  for (let i = 0; i < 260; i++) { const x = rnd(i + 3) * 1024, y = rnd(i + 5) * 640, r = 20 + rnd(i + 7) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? light : "rgba(20,60,40,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // nervura central e nervuras laterais
  g.lineCap = "round";
  for (const [w, c] of [[22, "rgba(20,50,35,.35)"], [14, vein]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(10, 324); g.quadraticCurveTo(512, 300, 1010, 318); g.stroke(); }
  for (let k = 0; k < 11; k++) for (const s of [-1, 1]) {
    const x0 = 80 + k * 84, y0 = 318 - (x0 - 512) * 0.01;
    for (const [w, c] of [[9, "rgba(20,50,35,.3)"], [5, vein]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 60, y0 + s * 120, x0 + 150, y0 + s * 290); g.stroke(); }
  }
  if (under) for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.arc(rnd(i + 900) * 1024, rnd(i + 950) * 640, 1.5 + rnd(i) * 2.5, 0, 7); g.fill(); }
  g.restore();
  // contorno grosso
  g.beginPath();
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2, wav = 1 + 0.045 * Math.sin(a * 22) + 0.03 * Math.sin(a * 9 + 1); const x = 512 + Math.cos(a) * 500 * wav, y = 320 + Math.sin(a) * 300 * wav * (Math.cos(a) > 0.7 ? 0.9 : 1); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.lineWidth = 10; g.strokeStyle = "#1c3326"; g.stroke();
});
const leafMesh = (tex: THREE.Texture) => {
  const g = new THREE.PlaneGeometry(LEAF_W * 1.08, LEAF_D * 1.12, 64, 40).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, leafY(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, texToon(tex, { alphaTest: 0.5, side: THREE.DoubleSide }));
  m.receiveShadow = true; m.castShadow = true; return m;
};

export class HortaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; sun = new THREE.DirectionalLight("#fff0d4", 2.6); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.9); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); skyM = skyMat.clone();
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    (this.skyM.uniforms.top.value as THREE.Color).set("#2f73cf"); (this.skyM.uniforms.hor.value as THREE.Color).set("#c8def2");
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.01;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    R.add(M(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#79c24f", "rgba(50,130,45,.28)", "rgba(185,225,100,.32)", "rgba(45,115,40,.5)", "rgba(185,230,115,.55)", 3, 30)), 0, 0, -60, false));

    // ---- horta: terra afofada, canteiros com couve, cenoura, milho atrás, cerca de ripas
    const soil = canvasTex(512, 512, (g) => {
      g.fillStyle = "#7a5233"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 1.5 + rnd(i) * 5; g.fillStyle = ["#6a4428", "#946540", "#5a3820", "#a8784c"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
    }, [4, 3]);
    const sm = texToon(soil);
    const plot = M(new THREE.PlaneGeometry(7.5, 6).rotateX(-Math.PI / 2), sm, 0, 0.008, -1.8, false); plot.layers.set(NOINK); R.add(plot);
    for (const z of [-0.5, -1.6, -2.7]) { const bed = M(new THREE.BoxGeometry(6.4, 0.16, 0.75), sm, 0, 0.08, z); R.add(bed); }
    for (let i = 0; i < 9; i++) { if (i === 4) continue; const k = kale(i * 3 + 1); k.scale.setScalar(2.1); k.position.set(-3 + i * 0.75 + 0.2, 0.15, -0.5 + (rnd(i) - 0.5) * 0.1); k.rotation.y = rnd(i + 5) * 6; R.add(k); }
    { const k = kale(7); k.scale.setScalar(2.4); k.position.set(KALE.x, 0.15, KALE.z); R.add(k); R.add(ao(0.5).translateX(KALE.x).translateZ(KALE.z)); }
    for (let i = 0; i < 9; i++) { const k = kale(i * 5 + 40); k.scale.setScalar(2.0); k.position.set(-3 + i * 0.75, 0.15, -1.6); k.rotation.y = rnd(i + 9) * 6; R.add(k); }
    for (let i = 0; i < 18; i++) { const c = carrot(i); c.scale.setScalar(1.6); c.position.set(-3 + i * 0.36, 0.15, -2.7 + (i % 2) * 0.18); R.add(c); }
    for (let i = 0; i < 12; i++) { const c = cornPlant(i * 7, 1.8 + rnd(i) * 0.3); c.position.set(-3.4 + i * 0.6, 0, -3.9 + (rnd(i + 2) - 0.5) * 0.2); R.add(c); }
    R.add(picketFence(-3.8, -4.6, 3.8, -4.6), picketFence(-3.8, -4.6, -3.8, 1.4), picketFence(3.8, -4.6, 3.8, 1.4));
    R.add(at(wheelbarrow(), 3.0, 0, 0.6), at(bucket("#4f8fc9"), -3.1, 0, 0.9), at(bucket(), -3.4, 0, 0.6), at(crate(0.45), 3.3, 0, -0.9), at(sack(), 3.2, 0, -1.6));
    // casa do Zé, celeiro, árvores, moitas, campo
    const house = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); house.position.set(-7.5, 0, -10); house.rotation.y = 0.35; R.add(house);
    const bn = barn(); bn.position.set(10, 0, -13); bn.rotation.y = -0.5; R.add(bn);
    R.add(at(hayBale(), 7.5, 0, -9.5), at(hayBale(), 8.3, 0, -9.2));
    for (const [x, z, s, c] of [[-6, -4, 1.3, "#f2c230"], [6.5, -5, 1.2, "#4f9a3c"], [-9, 3, 1.2, "#4f9a3c"], [9, 4, 1.4, "#5aa845"], [-4, -16, 1.4, "#4f9a3c"], [3, -17, 1.5, "#f0b72a"], [15, -6, 1.4, "#5aa845"], [-15, -6, 1.5, "#4f9a3c"], [-11, 10, 1.3, "#5aa845"], [12, 11, 1.2, "#4f9a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-5, 2.5, 1.0], [5.2, 2.4, 1.1], [-5.4, -6.5, 1.2], [5.8, -7.5, 1.1]] as [number, number, number][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => !(Math.abs(x) < 4.4 && z > -5.2 && z < 2.6) && Math.hypot(x + 7.5, z + 10) > 3.6 && Math.hypot(x - 10, z + 13) > 4;
    R.add(meadow(900, -18, 18, -16, 14, free, 23, ["#62ac48", "#79bd55", "#559e40"]));
    R.add(groundDetail(-18, 18, -16, 14, free, 11, 1.1));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#6f9fb0", 700), range(0, -40, 330, -Math.PI * 1.2, Math.PI * 1.2, 22, "#8fb4c4", 900), landscape({ inner: 24, seed: 5 }));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; R.add(cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4)); }

    // ---- palco macro: folha gigante, couves gigantes em volta, chão de terra lá embaixo, caule das formigas
    const mac = new THREE.Group();
    const l1 = leafMesh(leafTex("#4e9a72", "#cfe8c4", "rgba(190,240,190,.25)")); l1.position.copy(MAC); mac.add(l1);
    const l2 = leafMesh(leafTex("#8cc4a0", "#e6f4dc", "rgba(230,255,230,.3)", true)); l2.position.copy(LEAF2); mac.add(l2);
    const ground = M(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), sm, MAC.x + 6, MAC.y - 4.6, MAC.z, false); mac.add(ground);
    for (const [dx, dz, s, r] of [[-8, -7, 15, 0.3], [6, -9, 17, 1.2], [20, -8, 15, 2.2], [-12, 3, 13, 2.6], [26, 2, 14, 0.8], [8, 9, 12, 4.0], [-3, -15, 18, 5.0], [16, -16, 16, 1.7]] as number[][]) {
      const k = kale(Math.round(dx * 3 + dz)); k.scale.setScalar(s); k.position.set(MAC.x + dx, MAC.y - 4.6, MAC.z + dz); k.rotation.y = r; mac.add(k);
    }
    const stem = M(new THREE.CylinderGeometry(0.32, 0.42, STEM1.y - STEM0.y + 0.3, 16), toon("#a9cf8a"), STEM0.x, (STEM0.y + STEM1.y) / 2, STEM0.z); mac.add(stem);
    const stem2 = M(new THREE.CylinderGeometry(0.3, 0.4, 5, 16), toon("#a9cf8a"), LEAF2.x - 3.6, LEAF2.y - 2.4, LEAF2.z - 0.6); mac.add(stem2);
    R.add(mac);
  }
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene) {
    this.sky.position.copy(cam.position);
    const sunDir = V(0.45, 0.8, 0.55).normalize();
    this.sun.position.copy(look).addScaledVector(sunDir, 60); this.sun.target.position.copy(look);
    this.fill.position.copy(look).addScaledVector(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z), 40); this.fill.target.position.copy(look);
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 140; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
