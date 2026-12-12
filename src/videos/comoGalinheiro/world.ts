// "Como fazer um galinheiro" (teste do formato "como fazer", 12/12/2026) — mundo do episódio.
// Sítio com um morrinho de topo plano (o lugar certo) e um córrego na baixada à esquerda (o lugar errado).
// O galinheiro vai sendo montado em cima do morro conforme o narrador fala os passos: estacas e barbante,
// esteios, mureta, tela, telhado, porta, poleiros, ninhos com tampa para fora e a cama de maravalha.
// Eixo x = leste (+x) → oeste (-x): o galinheiro é comprido em x.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, picketFence, crate, bucket, hayBale, telhaRoof, brickTex } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat } from "../formigas/detail";
import { fillLight } from "../formigas/realism";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

// ---------------- terreno: morro de topo plano + córrego
export const HT = 0.9;                          // altura do topo do morro
export const CREEK_X = (z: number) => -9 + 0.5 * Math.sin(z * 0.28);
export const groundY = (x: number, z: number) => {
  const r = Math.hypot(x, z * 1.15), u = Math.max(0, r - 2.6) / 5.4;
  const hill = u >= 1 ? 0 : HT * (Math.cos(Math.PI * u) + 1) / 2;
  const dx = Math.abs(x - CREEK_X(z)), creek = dx > 2.4 ? 0 : -0.5 * (dx < 0.7 ? 1 : (Math.cos(Math.PI * (dx - 0.7) / 1.7) + 1) / 2);
  return hill + creek;
};
export const WATER_Y = -0.3;

/** marcas */
export const GH = V(0, HT, 0);                  // centro do galinheiro (no chão do morro)
export const GW = 2.5, GD = 2.0;                // comprido em x (leste-oeste), 5 m²
export const LOW = V(-6.9, 0, 1.8);             // onde o Zé queria fazer (beira do córrego)
LOW.y = groundY(LOW.x, LOW.z);
export const FRONT_H = 2.0, BACK_H = 1.65, MURETA = 0.3;

// ---------------- adereços
const wireTex = canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(200,205,212,0.95)"; g.lineWidth = 3;
  for (let i = -256; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 256); g.stroke(); g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 256); g.stroke(); }
}, [8, 6]);
const strawFloor = canvasTex(256, 256, (g) => {
  g.fillStyle = "#e6cf8e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { const x = rnd(i) * 256, y = rnd(i + 5) * 256, a = rnd(i + 9) * 6.28; g.strokeStyle = ["#d4b66a", "#f4e2a8", "#c8a75a", "#fff0c0"][i % 4]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 4); g.stroke(); }
}, [4, 3]);
const stringMat = new THREE.MeshBasicMaterial({ color: "#f4f0e0" });
const strip = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
  const d = b.clone().sub(a), L = d.length(), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), m);
  c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return c;
};
const nestBox = (wood: THREE.Material) => {
  const g = new THREE.Group(), lid = new THREE.Group();
  g.add(M(box(0.3, 0.02, 0.35), wood, 0, 0, 0));
  for (const s of [-1, 1]) g.add(M(box(0.02, 0.3, 0.35), wood, s * 0.15, 0.15, 0));
  g.add(M(box(0.3, 0.3, 0.02), wood, 0, 0.15, -0.175));        // fundo (lado de fora)
  g.add(M(box(0.3, 0.12, 0.02), wood, 0, 0.06, 0.175));        // beirada da frente (segura a palha)
  g.add(M(box(0.26, 0.05, 0.3), toon("#e8cf88"), 0, 0.035, 0, false)); // palha
  lid.add(M(box(0.32, 0.02, 0.37), mapMat(grainTex("#8a5a34"), 1, 1), 0, 0, -0.185)); lid.position.set(0, 0.31, 0.185); /* dobradiça do lado da parede; abre pelo lado de fora */ g.add(lid);
  g.userData.lid = lid; return g;
};

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number] };
export const DAY: LightState = { top: "#3f8ee0", hor: "#cfe6f6", fog: "#c4dcef", fogN: 60, fogF: 480, sun: "#fff2d8", sunI: 2.1, sunDir: [0.45, 0.85, 0.55], hemiS: "#d6e8ff", hemiG: "#a08a64", hemiI: 0.95, fillI: 0.4, cloud: "#ffffff", tint: [1, 1, 1] };

export type Build = { stakes: number; posts: number; mureta: number; roof: number; screen: number; door: number; perch: number; nests: number; lid: number; egg: number; bed: number; arrow: number; sunK: number; tape: number };

export class GalinheiroWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); cloudMat?: THREE.MeshToonMaterial;
  parts: Record<string, THREE.Object3D[]> = {};
  G = new THREE.Group(); nests: THREE.Group[] = []; egg: THREE.Mesh; bed: THREE.Mesh; arrow: THREE.Group; sunCard: THREE.Mesh; tape: THREE.Group;
  water: THREE.Mesh;
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- chão: miolo com relevo (morro + córrego) e um chão plano bem largo por baixo
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), grassM); far.position.y = -0.7; far.receiveShadow = true; R.add(far);
    { const gg = new THREE.PlaneGeometry(84, 84, 336, 336).rotateX(-Math.PI / 2), p = gg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = Math.max(Math.abs(x), Math.abs(z)) > 41.5; p.setY(i, edge ? -0.7 : groundY(x, z)); }
      gg.computeVertexNormals(); const gm = grassM.clone(); const tx = (grassM.map as THREE.Texture).clone(); tx.needsUpdate = true; tx.repeat.set(40 * 84 / 260, 40 * 84 / 260); gm.map = tx;
      const g = new THREE.Mesh(gg, gm); g.receiveShadow = true; R.add(g); }
    // terra batida em volta do galinheiro e lama na beira do córrego
    const dirtT = canvasTex(512, 512, (g) => { g.fillStyle = "#a8845a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { g.fillStyle = ["#94703e", "#bc9a6c", "#7c5e3a"][i % 3]; g.beginPath(); g.arc(rnd(i + 30) * 512, rnd(i + 31) * 512, 1 + rnd(i) * 3, 0, 7); g.fill(); } });
    { const y = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), texToon(dirtT)); y.scale.set(2.3, 1, 1.9); y.position.set(0, HT + 0.015, 0.1); y.receiveShadow = true;
      const ym = y.material as THREE.Material; ym.polygonOffset = true; ym.polygonOffsetFactor = -1; ym.polygonOffsetUnits = -2; R.add(y); }
    // córrego: fita de água seguindo o leito
    { const n = 60, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) { const z = -26 + (52 * i) / n, cx = CREEK_X(z); pos.push(cx - 0.75, WATER_Y, z, cx + 0.75, WATER_Y, z); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      this.water = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: "#5aa0c8", shininess: 80, specular: new THREE.Color("#ffffff"), transparent: true, opacity: 0.88, side: THREE.DoubleSide })); this.water.layers.set(NOINK); R.add(this.water);
      const st = toon("#9a948a"); for (let i = 0; i < 40; i++) { const z = -14 + rnd(i + 3) * 26, s = rnd(i + 8) > 0.5 ? 1 : -1, x = CREEK_X(z) + s * (0.8 + rnd(i) * 0.4);
        const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + rnd(i + 1) * 0.1, 0), st); r.position.set(x, groundY(x, z) + 0.03, z); r.scale.y = 0.6; r.castShadow = true; R.add(r); } }

    // ---- canteiro de obra na baixada (madeira do Zé) e no morro
    const wood = mapMat(grainTex("#b08050"), 1, 2), woodD = mapMat(grainTex("#8a6040"), 1, 2);
    for (let k = 0; k < 5; k++) { const b = M(box(2.2, 0.06, 0.14), wood, LOW.x + 0.9, LOW.y + 0.03 + k * 0.06, LOW.z - 0.7 + (k % 2) * 0.03); b.rotation.y = 0.15; R.add(b); }
    { const p = M(box(0.08, 0.9, 0.08), woodD, LOW.x + 0.5, LOW.y + 0.3, LOW.z + 0.15); p.rotation.z = 0.12; R.add(p); }   // esteio enfiado no barro (torto)
    R.add(bucket().translateX(LOW.x - 0.6).translateY(LOW.y).translateZ(LOW.z - 0.4));
    { const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: "#6a4a30", shininess: 40 })); mud.scale.set(1.2, 1, 0.7); mud.position.set(LOW.x + 0.3, LOW.y + 0.025, LOW.z + 0.3); mud.layers.set(NOINK); R.add(mud); }
    for (let k = 0; k < 4; k++) R.add(M(box(1.8, 0.06, 0.12), wood, GH.x + 2.2, HT + 0.03 + k * 0.06, GH.z + 1.9 + (k % 2) * 0.02));
    R.add(hayBale().translateX(GH.x + 2.9).translateY(HT).translateZ(GH.z + 0.6), crate(0.45).translateX(GH.x + 2.5).translateY(HT).translateZ(GH.z - 1.0));

    // ---- o galinheiro (todas as peças nascem escondidas; update() faz cada uma "brotar")
    const G = this.G; G.position.copy(GH); R.add(G);
    const add = (key: string, o: THREE.Object3D) => { (this.parts[key] ??= []).push(o); G.add(o); return o; };
    const hw = GW / 2, hd = GD / 2;
    for (const [x, z] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) add("stakes", M(new THREE.CylinderGeometry(0.02, 0.012, 0.35, 6), woodD, x, 0.17, z));
    for (const [a, b] of [[[-hw, hd], [hw, hd]], [[hw, hd], [hw, -hd]], [[hw, -hd], [-hw, -hd]], [[-hw, -hd], [-hw, hd]]]) add("stakes", strip(V(a[0], 0.28, a[1]), V(b[0], 0.28, b[1]), 0.005, stringMat));
    for (const x of [-hw, 0, hw]) { add("posts", M(box(0.1, FRONT_H, 0.1), woodD, x, FRONT_H / 2, hd)); add("posts", M(box(0.1, BACK_H, 0.1), woodD, x, BACK_H / 2, -hd)); }
    const bt = brickTex("#b8603e"), gm0 = (toon("#fff") as THREE.MeshToonMaterial).gradientMap, brick = (w: number) => { const t = bt.clone(); t.needsUpdate = true; t.repeat.set(w / 0.5, 1); return new THREE.MeshToonMaterial({ map: t, gradientMap: gm0 }); };
    add("mureta", M(box(GW, MURETA, 0.1), brick(GW), 0, MURETA / 2, hd)); add("mureta", M(box(GW, MURETA, 0.1), brick(GW), 0, MURETA / 2, -hd));
    for (const s of [-1, 1]) add("mureta", M(box(0.1, MURETA, GD), brick(GD), s * hw, MURETA / 2, 0));
    for (const [z, h] of [[hd, FRONT_H], [-hd, BACK_H]]) add("roof", M(box(GW + 0.1, 0.1, 0.1), woodD, 0, h - 0.05, z));
    { const slope = Math.atan2(FRONT_H - BACK_H, GD), len = Math.hypot(GD, FRONT_H - BACK_H) + 0.6;
      const roof = telhaRoof(GW + 0.6, len, "#c0573a"); roof.position.set(0, (FRONT_H + BACK_H) / 2 + 0.05, 0); roof.rotation.x = slope; add("roof", roof); }
    const wire = new THREE.MeshBasicMaterial({ map: wireTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const scr = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wire); m.position.set(x, y, z); m.rotation.y = ry; m.layers.set(NOINK); m.renderOrder = 2; return add("screen", m); };
    scr(GW, FRONT_H - MURETA - 0.1, 0, MURETA + (FRONT_H - MURETA - 0.1) / 2, hd + 0.01, 0);
    scr(GW, BACK_H - MURETA - 0.1, 0, MURETA + (BACK_H - MURETA - 0.1) / 2, -hd - 0.01, 0);
    for (const s of [-1, 1]) scr(GD, BACK_H - MURETA - 0.1, s * (hw + 0.01), MURETA + (BACK_H - MURETA - 0.1) / 2, 0, Math.PI / 2);
    { const d = new THREE.Group(); d.add(M(box(0.06, 1.55, 0.05), wood, -0.3, 0.78, 0), M(box(0.06, 1.55, 0.05), wood, 0.3, 0.78, 0), M(box(0.66, 0.06, 0.05), wood, 0, 1.53, 0), M(box(0.66, 0.06, 0.05), wood, 0, 0.03, 0), M(box(0.66, 0.05, 0.05), wood, 0, 0.78, 0));
      const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.5), wire); dm.position.set(0, 0.78, 0); dm.layers.set(NOINK); d.add(dm); d.position.set(hw - 0.55, 0, hd + 0.07); add("door", d); }
    // poleiros: dois paus em escada no fundo, 25 cm de um para o outro
    for (const [z, y] of [[-hd + 0.3, 0.5], [-hd + 0.55, 0.62]]) { add("perch", M(new THREE.CylinderGeometry(0.03, 0.03, GW - 0.5, 8).rotateZ(Math.PI / 2), wood, -0.05, y, z));
      for (const s of [-1, 1]) add("perch", M(box(0.05, y, 0.05), woodD, s * (hw - 0.35), y / 2, z)); }
    // ninhos: 8 caixas (2 x 4) na parede oeste, saindo para fora, tampa do lado de fora
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const n = nestBox(wood); n.position.set(-hw - 0.2, 0.35 + r * 0.36, -0.53 + c * 0.35 + 0.1); n.rotation.y = Math.PI / 2; add("nests", n); this.nests.push(n); }
    for (const zz of [-0.62, 0.92]) add("nests", M(box(0.06, 1.1, 0.06), woodD, -hw - 0.36, 0.55, zz));
    this.egg = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), toon("#f7efe0")); this.egg.scale.y = 1.3; G.add(this.egg);
    this.bed = new THREE.Mesh(box(GW - 0.12, 1, GD - 0.12), texToon(strawFloor)); this.bed.receiveShadow = true; G.add(this.bed);
    add("door", bucket("#c8d0d6").translateX(0.6).translateZ(0.3)); add("door", M(new THREE.CylinderGeometry(0.16, 0.2, 0.1, 14), toon("#d84a3a"), -0.3, 0.05, 0.35));
    // seta leste→oeste no chão e um sol de cartão que anda por cima dela
    this.arrow = new THREE.Group(); { const am = new THREE.MeshBasicMaterial({ color: "#ffd23a", toneMapped: false });
      this.arrow.add(M(box(4.4, 0.02, 0.16), am, 0, 0, 0, false));
      const hs = new THREE.Shape(); hs.moveTo(0, 0.3); hs.lineTo(0, -0.3); hs.lineTo(-0.5, 0); hs.closePath(); const head = new THREE.Mesh(new THREE.ShapeGeometry(hs).rotateX(-Math.PI / 2), am); head.position.set(-2.2, 0.011, 0); this.arrow.add(head);
      this.arrow.position.set(GH.x, HT + 0.035, GH.z + GD / 2 + 0.6); this.arrow.traverse((o) => o.layers.set(NOINK)); R.add(this.arrow); }
    this.sunCard = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256);
      g.strokeStyle = "#241726"; g.lineWidth = 10; g.fillStyle = "#ffd23a"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.stroke(); }
      g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); g.stroke(); }), transparent: true, alphaTest: 0.4, toneMapped: false, side: THREE.DoubleSide })); this.sunCard.layers.set(NOINK); this.sunCard.renderOrder = 3; R.add(this.sunCard);
    // trena amarela em cima do poleiro de cima (marca vermelha nos 25 cm)
    this.tape = new THREE.Group(); { const tm = new THREE.MeshBasicMaterial({ map: canvasTex(512, 32, (g) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, 512, 32); g.fillStyle = "#241726"; for (let i = 0; i <= 50; i++) g.fillRect(i * 10.2, 0, 2, i % 5 ? 10 : 20); g.fillStyle = "#e8333a"; g.fillRect(253, 0, 6, 32); }), toneMapped: false, side: THREE.DoubleSide });
      const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.035), tm); tp.position.set(0.25, 0, 0); this.tape.add(tp); this.tape.position.set(-0.6, 0.62 + 0.05, -GD / 2 + 0.55 + 0.035); this.tape.traverse((o) => o.layers.set(NOINK)); G.add(this.tape); }

    // ---- sítio em volta
    { const h = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); h.position.set(9.5, 0, -6.5); h.rotation.y = -0.5; R.add(h); }
    { const b = barn("#b8392e"); b.scale.setScalar(0.65); b.position.set(-4.5, 0, -11); R.add(b); }
    R.add(picketFence(3.5, 6.5, 14, 6.5, 0.85, "#efe8d6"));
    for (const [x, z, s, c] of [[-13, -6, 1.5, "#3f8a3c"], [-12.5, 7, 1.4, "#4a9a45"], [12, 3, 1.4, "#3f8a3c"], [6, -12, 1.5, "#4a9a45"], [-6, -18, 1.6, "#3f8a3c"], [15, -10, 1.5, "#4a9a45"]] as [number, number, number, string][]) { const t = tree(x, z, s, c); t.position.y += Math.max(0, groundY(x, z)); R.add(t); }
    for (const [x, z, s] of [[-11.5, 2.5, 1.0], [6.8, 3.6, 1.1], [-3.5, -7.6, 0.9], [8.6, -2, 0.9], [-11, -2.5, 1.0]] as number[][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => Math.hypot(x, z * 1.15) > 3.6 && Math.abs(x - CREEK_X(z)) > 1.2 && !(x > -8.6 && x < -5 && z > 0 && z < 3.6) && !(x > 6 && x < 13 && z > -9 && z < -4) && !(x > -7.5 && x < -1.5 && z > -14 && z < -8.5) && Math.hypot(x - 2.5, z - 6) > 3.2;
    const lift = (g: THREE.Object3D) => { const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      g.traverse((o) => { const im = o as THREE.InstancedMesh; if (!im.isInstancedMesh) { if ((o as THREE.Mesh).isMesh && o.parent === g) o.position.y += groundY(o.position.x, o.position.z); return; }
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(p, q, s); p.y += groundY(p.x, p.z); m4.compose(p, q, s); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; }); return g; };
    R.add(lift(meadow(1400, -24, 24, -22, 18, free, 41, ["#5aa042", "#6cb050", "#4e9238"])));
    R.add(lift(groundDetail(-14, 14, -10, 8, (x, z) => free(x, z) && Math.hypot(x, z * 1.15) > 3.8, 17, 0.6)));
    R.add(landscape({ inner: 40, seed: 13 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
  }
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, b: Build, t: number) {
    this.sky.position.copy(cam.position);
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top); (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor);
    this.fog.color.set(L.fog); this.fog.near = L.fogN; this.fog.far = L.fogF;
    const d = V(...L.sunDir).normalize();
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI; this.sun.position.copy(look).addScaledVector(d, 60); this.sun.target.position.copy(look);
    this.fill.intensity = L.fillI; this.fill.position.copy(look).addScaledVector(V(-d.x, 0.35, -d.z), 40); this.fill.target.position.copy(look);
    this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI;
    if (this.cloudMat) this.cloudMat.color.set(L.cloud);
    // peças brotando: cada peça cresce com um pulinho (1,15 no meio), uma depois da outra
    const pop = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : sm(k / 0.7) + 0.15 * Math.sin(Math.PI * Math.min(1, k / 0.7)) * (k < 0.7 ? 1 : 0) - 0.06 * Math.sin(Math.PI * Math.max(0, (k - 0.7) / 0.3)));
    for (const [key, list] of Object.entries(this.parts)) {
      const v = (b as unknown as Record<string, number>)[key] ?? 0, n = list.length;
      list.forEach((o, i) => { const k = Math.max(0, Math.min(1, v * (1 + (n - 1) * 0.12) - i * 0.12)), s = Math.max(0, pop(k));
        o.visible = s > 0.001; if (!o.userData.s0) o.userData.s0 = o.scale.clone(); const s0 = o.userData.s0 as THREE.Vector3;
        if (key === "screen") o.scale.set(s0.x, s0.y * Math.max(0.001, Math.min(1, s)), s0.z); else o.scale.set(s0.x * Math.max(0.001, s), s0.y * Math.max(0.001, s), s0.z * Math.max(0.001, s)); });
    }
    // tampa do ninho (fileira de baixo, 2º da frente) abre para fora; o ovo aparece lá dentro
    const n0 = this.nests[6]; (n0.userData.lid as THREE.Group).rotation.x = 1.9 * sm(b.lid);
    this.egg.visible = b.egg > 0.5; this.root.updateMatrixWorld(); this.egg.position.copy(this.G.worldToLocal(n0.localToWorld(V(0.03, 0.09, -0.04))));
    this.bed.visible = b.bed > 0.01; this.bed.scale.y = Math.max(0.001, 0.1 * sm(b.bed)); this.bed.position.y = 0.05 * sm(b.bed);
    this.arrow.visible = b.arrow > 0.01; this.arrow.scale.set(Math.max(0.01, sm(b.arrow)), 1, 1);
    this.sunCard.visible = b.arrow > 0.5; { const k = b.sunK, x = GH.x + 2.3 - 4.6 * k, z = GH.z + GD / 2 + 0.6; this.sunCard.position.set(x, HT + 2.7 + 0.8 * Math.sin(Math.PI * k), z);
      this.sunCard.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0); this.sunCard.rotateZ(t * 0.6); }
    this.tape.visible = b.tape > 0.01; this.tape.scale.set(Math.max(0.01, sm(b.tape)), 1, 1);
    const sc = this.sun.shadow.camera, Rr = 14; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 150; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
