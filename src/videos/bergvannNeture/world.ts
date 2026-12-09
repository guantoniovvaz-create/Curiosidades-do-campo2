// Reel do NETURE (P01, 09/12/2026), copiado do SIGNUM: a lavoura agora é de MILHO em três estados (enfezado: baixo e
// avermelhado; novinho: começo da safra; alto com espiga), tanque do pulverizador com barra de bicos sobre a 1ª fileira
// e a caixa 3D do NETURE (frente desenhada em pkg.ts a partir da foto do dono).
// Base: reel de teste da Bergvann (inoculação da soja), estilo 2D: bonecos em cartões num mundo 3D.
// Lavoura de soja em fileiras na terra com palhada, galpão de insumos com a lona e o saco de semente tratada no sol,
// cerca, árvores, serra e nuvens. Ao lado, o "corte do solo": uma caixa de terra com soja de verdade em cima e a face
// da frente desenhada em 2D (raio-X: raiz, nódulos, bactérias, semente) — a tela muda conforme a história (board.ts).
import * as THREE from "three";
import { toon, GRADMAP } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { barn, picketFence, bucket, crate, sack, hayBale, barrel } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail } from "../formigas/detail";

import { fillLight, ao } from "../formigas/realism";
import { BOARD_W, BOARD_H } from "./board";
import { drawNetureFront, drawNetureSide } from "./pkg";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const at = (o: THREE.Object3D, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };

// ---------------- marcas
export const ZE = [-0.6, 1.2], GUS = [0.7, 1.35];
export const SACK = V(-1.35, 0, 0.9);        // o tanque do pulverizador (mesmo lugar do saco no SIGNUM)
export const TANK = V(-1.55, 0, 0.55);
/** barra de bicos sobre a 1ª fileira de milho: x de BOOM0 a BOOM1, altura BOOMY, z BOOMZ */
export const BOOM0 = -3.0, BOOM1 = 1.9, BOOMY = 1.05, BOOMZ = -1.45;
export const NOZZLES = Array.from({ length: 8 }, (_, i) => V(BOOM0 + 0.25 + i * (BOOM1 - BOOM0 - 0.5) / 7, BOOMY - 0.05, BOOMZ));

// ---------------- pé de milho no traço do canal (colmo, folhas arqueadas, espiga, pendão)
const archBlade = (L: number, W: number, bend: number) => { const g = new THREE.PlaneGeometry(W, L, 1, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + L / 2, t = y / L; p.setXYZ(i, p.getX(i) * (1 - t * 0.85), y * (1 - t * bend * 0.4), t * t * bend * L * 0.6); } g.computeVertexNormals(); return g; };
const BLADES = [0, 1, 2, 3].map((i) => archBlade(0.7 + i * 0.12, 0.085, 0.9));
const HUSK = archBlade(0.24, 0.07, 0.3);
const leafM = new Map<string, THREE.Material>();
const leafSide = (c: string) => { let m = leafM.get(c); if (!m) { m = new THREE.MeshToonMaterial({ color: c, gradientMap: GRADMAP, side: THREE.DoubleSide }); leafM.set(c, m); } return m; };
const STALK = new THREE.CylinderGeometry(0.018, 0.028, 1, 6).translate(0, 0.5, 0);
/** sick = enfezamento: planta baixa, entrenós curtos, folhas avermelhadas, espiga pequena e falhada */
export const cornP = (seed: number, h: number, sick = false) => {
  const g = new THREE.Group(); const ears: THREE.Object3D[] = [];
  const st = new THREE.Mesh(STALK, toon(sick ? "#9a8a3e" : "#7fae3e")); st.scale.y = h; st.castShadow = true; g.add(st);
  const cols = sick ? ["#b9503c", "#c86a3c", "#8f9a3a", "#a8443a"] : ["#6aa63a", "#5a9a32", "#73b040", "#5f9e36"];
  const nl = sick ? 9 : 8;
  for (let k = 0; k < nl; k++) {
    const l = new THREE.Mesh(BLADES[(k + seed) % 4], leafSide(cols[(k + seed) % 4]));
    l.position.y = 0.2 + k * h * (sick ? 0.085 : 0.1); l.rotation.y = k * 2.4 + rnd(seed) * 3; l.rotation.x = sick ? -0.4 : -0.25; l.scale.setScalar(sick ? 0.75 : 1); l.castShadow = true; g.add(l);
  }
  const ne = sick ? 1 : 1 + Math.round(rnd(seed + 9));
  for (let k = 0; k < ne; k++) {
    const ear = new THREE.Group(); ear.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, sick ? 0.1 : 0.2, 8), toon(sick ? "#d8c27a" : "#f2cf4a")));
    for (let j = 0; j < 3; j++) { const hk = new THREE.Mesh(HUSK, leafSide(sick ? "#b7a35a" : "#9cc25a")); hk.position.y = -0.1; hk.rotation.y = j * 2.1; hk.scale.setScalar(sick ? 0.6 : 1); ear.add(hk); }
    ear.position.set(0.06, h * 0.55 + k * 0.18, 0); ear.rotation.z = -0.45; ear.rotation.y = k * 3; g.add(ear); ears.push(ear);
  }
  for (let j = 0; j < 6; j++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.22, 3), toon("#d9b65a")); t.position.y = h + 0.08; t.rotation.z = (j - 2.5) * 0.25; t.rotation.y = j; g.add(t); ears.push(t); }
  return { g, ears };
};
/** caixa do corte do solo: centro da face da frente (a tela do raio-X) */
export const BX = V(30, 0, 0), BOARD_C = V(BX.x, BOARD_H / 2 + 0.1, BX.z + 0.751);

/** pé de soja: haste, ramos e trifólios (folhas ovais em trios) */
const LEAFG = (() => { const g = new THREE.SphereGeometry(0.06, 10, 6); g.scale(1, 0.18, 1.6); return g; })();
export const soyPlant = (seed = 0, s = 1) => {
  const g = new THREE.Group(); const stem = toon("#7c9a3c"), cols = ["#4f8f2e", "#5c9e35", "#477f28"];
  const h = (0.32 + rnd(seed) * 0.08) * s;
  g.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.008 * s, 0.012 * s, h, 5), stem), { castShadow: true }).translateY(h / 2));
  for (let k = 0; k < 5; k++) {
    const a = k * 2.4 + rnd(seed + k) * 0.8, y = h * (0.45 + k * 0.13), r = 0.07 * s;
    const tri = new THREE.Group(); tri.position.set(Math.cos(a) * r, y, Math.sin(a) * r); tri.rotation.y = -a;
    for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(LEAFG, toon(cols[(k + j + seed) % 3])); l.scale.setScalar(s); l.position.set(0.06 * s * (j === 1 ? 1.6 : 1), 0.01, (j - 1) * 0.06 * s); l.rotation.y = (j - 1) * 0.7; l.rotation.z = 0.25; l.castShadow = true; tri.add(l); }
    g.add(tri);
  }
  return g;
};

export class LavouraWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; sun = new THREE.DirectionalLight("#fff0d4", 2.6); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.9); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); skyM = skyMat.clone();
  boardCv: HTMLCanvasElement; boardTex: THREE.CanvasTexture; board: THREE.Mesh;
  sick = new THREE.Group(); good = new THREE.Group(); ears: THREE.Object3D[] = []; pkg: THREE.Mesh; pkgFront!: THREE.Texture; pkgDrawn = 0;
  /** redesenha a frente da caixa nos primeiros quadros (a fonte Nunito pode chegar depois do construtor) */
  refreshPkg() { if (this.pkgDrawn++ > 6) return; const cv = this.pkgFront.image as HTMLCanvasElement; drawNetureFront(cv.getContext("2d")!, 0, 0, cv.width, cv.height, 12); this.pkgFront.needsUpdate = true; }
  /** estado da lavoura: enfezada, novinha (começo da safra) ou alta com espiga */
  setField(f: "sick" | "young" | "tall", grow = 1) {
    this.sick.visible = f === "sick"; this.good.visible = f !== "sick";
    const s = f === "young" ? 0.28 + 0.1 * grow : 1;
    for (const c of this.good.children) c.scale.setScalar(s);
    for (const e of this.ears) e.visible = f === "tall";
  }
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    (this.skyM.uniforms.top.value as THREE.Color).set("#2f73cf"); (this.skyM.uniforms.hor.value as THREE.Color).set("#c8def2");
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.01;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    R.add(M(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#79c24f", "rgba(50,130,45,.28)", "rgba(185,225,100,.32)", "rgba(45,115,40,.5)", "rgba(185,230,115,.55)", 3, 30)), 0, 0, -60, false));

    // ---- talhão: terra com palhada e fileiras de soja (atrás dos bonecos e dos dois lados)
    const soil = canvasTex(512, 512, (g) => {
      g.fillStyle = "#8a5a36"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { const x = rnd(i + 30) * 512, y = rnd(i + 900) * 512, r = 1.5 + rnd(i) * 5; g.fillStyle = ["#6a4428", "#9a6a42", "#5a3820", "#a8784c"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(i + 4) * 3, 0, 7); g.fill(); }
      g.lineCap = "round"; for (let i = 0; i < 420; i++) { const x = rnd(i + 70) * 512, y = rnd(i + 170) * 512, a = rnd(i + 270) * 6.28, l = 8 + rnd(i + 370) * 22; g.strokeStyle = ["#d8b878", "#c9a35f", "#e6cd96"][i % 3]; g.lineWidth = 2 + rnd(i) * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    }, [8, 8]);
    const sm = texToon(soil);
    const plot = M(new THREE.PlaneGeometry(26, 22).rotateX(-Math.PI / 2), sm, 0, 0.01, -9, false); plot.layers.set(NOINK); R.add(plot);
    // milho: grupo "enfezado" e grupo "sadio" (o sadio vira "novinho" encolhendo e escondendo espiga e pendão)
    R.add(this.sick, this.good);
    for (let k = 0; k < 6; k++) for (let x = -6.5, i = 0; x < 6.5; x += 0.34, i++) {
      const sd = k * 61 + i, px = x + (rnd(sd) - 0.5) * 0.08, pz = -1.45 - k * 0.72 + (rnd(sd + 5) - 0.5) * 0.06, ry = rnd(sd * 3) * 6;
      const a = cornP(sd, 0.75 + rnd(sd + 2) * 0.25, true); a.g.position.set(px, 0, pz); a.g.rotation.y = ry; this.sick.add(a.g);
      const b = cornP(sd, 1.75 + rnd(sd + 2) * 0.3); b.g.position.set(px, 0, pz); b.g.rotation.y = ry; this.good.add(b.g); this.ears.push(...b.ears);
    }
    for (let k = 0; k < 4; k++) for (let x = -11, i = 0; x < 11; x += 0.55, i++) { const sd = 900 + k * 70 + i, b = cornP(sd, 1.7 + rnd(sd) * 0.3); b.g.position.set(x + (rnd(sd) - 0.5) * 0.2, 0, -6.4 - k * 1.1); b.g.rotation.y = rnd(sd * 3) * 6; R.add(b.g); }
    // tanque do pulverizador + barra de bicos sobre a 1ª fileira
    const tank = new THREE.Group(); tank.position.copy(TANK);
    tank.add(M(new THREE.CylinderGeometry(0.34, 0.36, 0.78, 22), toon("#f2f2ec"), 0, 0.42, 0));
    tank.add(M(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16), toon("#2f6fc0"), 0, 0.85, 0));
    tank.add(M(new THREE.BoxGeometry(0.85, 0.05, 0.85), toon("#3a3f48"), 0, 0.025, 0));
    for (const y of [0.2, 0.62]) tank.add(M(new THREE.TorusGeometry(0.355, 0.012, 6, 28).rotateX(Math.PI / 2), toon("#2f6fc0"), 0, y, 0, false));
    R.add(tank, ao(0.5).translateX(TANK.x).translateZ(TANK.z));
    const pipe = toon("#4a4f58");
    R.add(M(new THREE.CylinderGeometry(0.022, 0.022, BOOM1 - BOOM0, 8).rotateZ(Math.PI / 2), pipe, (BOOM0 + BOOM1) / 2, BOOMY, BOOMZ));
    for (const x of [BOOM0, BOOM1]) R.add(M(new THREE.CylinderGeometry(0.025, 0.03, BOOMY, 8), pipe, x, BOOMY / 2, BOOMZ));
    for (const n of NOZZLES) R.add(M(new THREE.ConeGeometry(0.03, 0.07, 8).rotateX(Math.PI), toon("#e8a12a"), n.x, n.y, n.z, false));
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(TANK.x + 0.2, 0.5, TANK.z - 0.2), V(TANK.x + 0.1, 0.25, -0.6), V(BOOM0 + 0.6, 0.4, -1.1), V(BOOM0 + 0.8, BOOMY, BOOMZ)]), 30, 0.02, 6), toon("#2a2a2e"));
    hose.castShadow = true; R.add(hose);
    // caixa do NETURE (posição e giro controlados quadro a quadro pela história)
    const ft = canvasTex(512, 614, (g) => drawNetureFront(g, 0, 0, 512, 614, 12)), sdT = canvasTex(380, 614, (g) => drawNetureSide(g, 380, 614));
    const tp = canvasTex(64, 64, (g) => { g.fillStyle = "#f3f3ee"; g.fillRect(0, 0, 64, 64); g.lineWidth = 4; g.strokeStyle = "#15101c"; g.strokeRect(2, 2, 60, 60); });
    const fm = texToon(ft), sm2 = texToon(sdT), tm = texToon(tp);
    this.pkgFront = ft;
    this.pkg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.41, 0.25), [sm2, sm2, tm, tm, fm, sm2]); this.pkg.castShadow = true; this.pkg.visible = false; R.add(this.pkg);
    // ---- galpão de insumos (esquerda) com a lona e o saco de semente no sol
    const bn = barn("#3f6f8f"); bn.position.set(-6.5, 0, 1.0); bn.rotation.y = 0.9; R.add(bn);
    const tarp = M(new THREE.PlaneGeometry(1.4, 1.1).rotateX(-Math.PI / 2), toon("#2f7fb8"), SACK.x + 0.1, 0.015, SACK.z + 0.05, false); tarp.layers.set(NOINK); R.add(tarp);
    R.add(at(bucket("#4f8fc9"), TANK.x - 0.6, 0.02, TANK.z + 0.35), at(crate(0.4), TANK.x + 0.15, 0, TANK.z + 0.75));
    R.add(at(barrel(), -4.4, 0, 2.6), at(crate(0.45), -4.0, 0, 3.2), at(hayBale(), 4.6, 0, 2.6), at(hayBale(), 5.3, 0, 2.9));
    R.add(picketFence(-8, 4.5, 8, 4.5));
    for (const [x, z, s, c] of [[-9, -4, 1.4, "#4f9a3c"], [9, -3, 1.3, "#5aa845"], [-12, 6, 1.2, "#f2c230"], [12, 7, 1.4, "#4f9a3c"], [-6, -22, 1.5, "#4f9a3c"], [7, -23, 1.5, "#f0b72a"], [16, -8, 1.4, "#5aa845"], [-16, -9, 1.5, "#4f9a3c"]] as [number, number, number, string][]) R.add(tree(x, z, s, c));
    for (const [x, z, s] of [[-7.5, 5.5, 1.0], [7.2, 5.2, 1.1], [10.5, 1, 1.2]] as [number, number, number][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => !(Math.abs(x) < 13.5 && z > -20.5 && z < 5) && Math.hypot(x - BX.x, z - BX.z) > 6;
    R.add(meadow(900, -24, 24, -26, 14, free, 23, ["#62ac48", "#79bd55", "#559e40"]));
    R.add(groundDetail(-24, 24, -26, 14, free, 11, 1.0));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#6f9fb0", 700), range(0, -40, 330, -Math.PI * 1.2, Math.PI * 1.2, 22, "#8fb4c4", 900), landscape({ inner: 26, seed: 5 }));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; R.add(cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4)); }

    // ---- caixa do corte do solo (raio-X) com soja de verdade em cima e moldura de madeira
    const box = new THREE.Group(); box.position.copy(BX);
    const W = BOARD_W, H = BOARD_H;
    box.add(M(new THREE.BoxGeometry(W + 0.2, H, 1.5), sm, 0, H / 2 + 0.1, 0));
    const wood = toon("#6b4a2e");
    for (const [x, y, w, h] of [[0, 0.06, W + 0.5, 0.18], [0, H + 0.16, W + 0.5, 0.12], [-W / 2 - 0.15, H / 2 + 0.1, 0.18, H + 0.3], [W / 2 + 0.15, H / 2 + 0.1, 0.18, H + 0.3]] as number[][]) box.add(M(new THREE.BoxGeometry(w, h, 1.62), wood, x, y, 0));
    for (let i = 0; i < 6; i++) { const p = cornP(1500 + i, 1.5).g; p.position.set(-W / 2 + 0.35 + i * (W - 0.7) / 5, H + 0.1, -0.3 + (i % 2) * 0.3); box.add(p); }
    this.boardCv = document.createElement("canvas"); this.boardCv.width = 1024; this.boardCv.height = Math.round(1024 * H / W);
    this.boardTex = new THREE.CanvasTexture(this.boardCv); this.boardTex.colorSpace = THREE.SRGBColorSpace; this.boardTex.anisotropy = 8;
    this.board = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: this.boardTex, toneMapped: false }));
    this.board.position.set(0, H / 2 + 0.1, 0.751); this.board.layers.set(NOINK); box.add(this.board);
    const pad = M(new THREE.PlaneGeometry(10, 6).rotateX(-Math.PI / 2), sm, 0, 0.012, 1.0, false); pad.layers.set(NOINK); box.add(pad);
    R.add(box);
    R.add(at(sack("#e8dcc0"), BX.x - W / 2 - 0.8, 0, BX.z + 1.2), at(bucket("#4f8fc9"), BX.x + W / 2 + 0.7, 0, BX.z + 1.3));
  }
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, sunBoost = 0) {
    this.sky.position.copy(cam.position);
    const sunDir = V(0.45, 0.8, 0.55).normalize();
    this.sun.intensity = 2.6 + sunBoost * 1.4; this.sun.color.set(sunBoost > 0 ? "#fff0c0" : "#fff0d4");
    this.sun.position.copy(look).addScaledVector(sunDir, 60); this.sun.target.position.copy(look);
    this.fill.position.copy(look).addScaledVector(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z), 40); this.fill.target.position.copy(look);
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 140; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
