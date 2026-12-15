// Série "A Fazenda do Zé" — obra do EP01: o galinheiro (do jeito certo, com as medidas da Embrapa/Sebrae).
// Peças nascem escondidas e "brotam" com um pulinho conforme o progresso de cada etapa (0..1).
// Eixo x = leste (+x) → oeste (-x): o galinheiro é comprido em x. Também o galinheiro de tábua do Tonho e o gambá.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, rnd } from "../formigas/scene";
import { bucket, telhaRoof, brickTex } from "../formigas/props";
import { grainTex, mapMat } from "../formigas/detail";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

export const GW = 2.5, GD = 2.0, FRONT_H = 2.0, BACK_H = 1.65, MURETA = 0.3;   // 5 m², frente (+z) mais alta
export type CoopBuild = { stakes: number; posts: number; mureta: number; screen: number; roof: number; perch: number; nests: number; bed: number; door: number;
  doorOpen: number; lid: number; egg: number; arrow: number; sunK: number; tape: number };
export const COOP_DONE: CoopBuild = { stakes: 1, posts: 1, mureta: 1, screen: 1, roof: 1, perch: 1, nests: 1, bed: 1, door: 1, doorOpen: 0, lid: 0, egg: 0, arrow: 0, sunK: 0, tape: 0 };
export const COOP_NONE: CoopBuild = { stakes: 0, posts: 0, mureta: 0, screen: 0, roof: 0, perch: 0, nests: 0, bed: 0, door: 0, doorOpen: 0, lid: 0, egg: 0, arrow: 0, sunK: 0, tape: 0 };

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
  g.add(M(box(0.3, 0.3, 0.02), wood, 0, 0.15, -0.175));
  g.add(M(box(0.3, 0.12, 0.02), wood, 0, 0.06, 0.175));
  g.add(M(box(0.26, 0.05, 0.3), toon("#e8cf88"), 0, 0.035, 0, false));
  lid.add(M(box(0.32, 0.02, 0.37), mapMat(grainTex("#8a5a34"), 1, 1), 0, 0, -0.185)); lid.position.set(0, 0.31, 0.185); g.add(lid);
  g.userData.lid = lid; return g;
};

/** gambá (cartão, de lado, cabeça para +x): 0/1 andando, 2 boca aberta, 3 com ovo, 4 triste */
export const gambaTex = (f: number) => canvasTex(512, 256, (g) => {
  g.clearRect(0, 0, 512, 256); const INK = "#241726", C = "#b8b4ae", D = "#6a6660", W = "#f4f0ea";
  const ink = (w = 8) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
  const egg = (x: number, y: number, rx: number, ry: number, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); };
  const sad = f === 4, hy = sad ? 150 : 128;
  g.beginPath(); g.moveTo(150, 150); g.bezierCurveTo(90, 170, 60, 120, 30, sad ? 200 : 140); ink(16); g.strokeStyle = "#e9b4b4"; g.lineWidth = 9; g.stroke();
  for (const [x, d] of [[190, f === 1 ? 12 : -10], [300, f === 1 ? -12 : 10]]) { g.beginPath(); g.moveTo(x, 175); g.lineTo(x + d, 222); ink(18); g.strokeStyle = "#3a3634"; g.lineWidth = 9; g.stroke(); }
  egg(240, 150, 110, sad ? 52 : 62); g.fillStyle = C; g.fill(); ink(10);
  egg(225, 128, 80, 26); g.fillStyle = D; g.fill();
  g.beginPath(); g.moveTo(320, hy - 40); g.bezierCurveTo(370, hy - 50, 420, hy - 10, 470, hy + 8); g.bezierCurveTo(430, hy + 30, 360, hy + 40, 320, hy + 30); g.closePath(); g.fillStyle = W; g.fill(); ink(9);
  egg(340, hy - 42, 22, 26, -0.3); g.fillStyle = "#1e1a1a"; g.fill(); ink(7);
  egg(470, hy + 8, 13, 10); g.fillStyle = "#f08aa0"; g.fill(); ink(5);
  if (sad) { g.beginPath(); g.moveTo(385, hy - 14); g.quadraticCurveTo(398, hy - 22, 410, hy - 12); ink(6); egg(400, hy + 2, 5, 9); g.fillStyle = "#7fd0ff"; g.fill(); }
  else { egg(400, hy - 12, 9, 10); g.fillStyle = "#120c10"; g.fill(); g.beginPath(); g.arc(403, hy - 15, 3.5, 0, 7); g.fillStyle = "#fff"; g.fill(); }
  if (f === 2 || f === 3) { g.beginPath(); g.moveTo(420, hy + 20); g.lineTo(468, hy + 30); g.lineTo(424, hy + 44); g.closePath(); g.fillStyle = "#7a1e2a"; g.fill(); ink(5);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(428 + k * 10, hy + 22 + k * 2); g.lineTo(431 + k * 10, hy + 30 + k * 2); g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke(); } }
  if (f === 3) { egg(468, hy + 42, 18, 23, 0.3); g.fillStyle = "#f7efe0"; g.fill(); ink(5); }
});

export class Coop {
  G = new THREE.Group(); parts: Record<string, THREE.Object3D[]> = {};
  nests: THREE.Group[] = []; egg: THREE.Mesh; bed: THREE.Mesh; arrow: THREE.Group; sunCard: THREE.Mesh; tape: THREE.Group; doorG: THREE.Group;
  constructor(parent: THREE.Object3D, at: THREE.Vector3) {
    const G = this.G; G.position.copy(at); parent.add(G);
    const add = (key: string, o: THREE.Object3D) => { (this.parts[key] ??= []).push(o); G.add(o); return o; };
    const wood = mapMat(grainTex("#b08050"), 1, 2), woodD = mapMat(grainTex("#8a6040"), 1, 2);
    const hw = GW / 2, hd = GD / 2;
    for (const [x, z] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) add("stakes", M(new THREE.CylinderGeometry(0.02, 0.012, 0.35, 6), woodD, x, 0.17, z));
    for (const [a, b] of [[[-hw, hd], [hw, hd]], [[hw, hd], [hw, -hd]], [[hw, -hd], [-hw, -hd]], [[-hw, -hd], [-hw, hd]]]) add("stakes", strip(V(a[0], 0.28, a[1]), V(b[0], 0.28, b[1]), 0.005, stringMat));
    for (const x of [-hw, 0, hw]) { add("posts", M(box(0.1, FRONT_H, 0.1), woodD, x, FRONT_H / 2, hd)); add("posts", M(box(0.1, BACK_H, 0.1), woodD, x, BACK_H / 2, -hd)); }
    const bt = brickTex("#b8603e"), gm0 = (toon("#fff") as THREE.MeshToonMaterial).gradientMap, brick = (w: number) => { const t = bt.clone(); t.needsUpdate = true; t.repeat.set(w / 0.5, 1); return new THREE.MeshToonMaterial({ map: t, gradientMap: gm0 }); };
    add("mureta", M(box(GW, MURETA, 0.1), brick(GW), 0, MURETA / 2, hd)); add("mureta", M(box(GW, MURETA, 0.1), brick(GW), 0, MURETA / 2, -hd));
    for (const s of [-1, 1]) add("mureta", M(box(0.1, MURETA, GD), brick(GD), s * hw, MURETA / 2, 0));
    const wire = new THREE.MeshBasicMaterial({ map: wireTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const scr = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wire); m.position.set(x, y, z); m.rotation.y = ry; m.layers.set(NOINK); m.renderOrder = 2; return add("screen", m); };
    scr(GW, FRONT_H - MURETA - 0.1, 0, MURETA + (FRONT_H - MURETA - 0.1) / 2, hd + 0.01, 0);
    scr(GW, BACK_H - MURETA - 0.1, 0, MURETA + (BACK_H - MURETA - 0.1) / 2, -hd - 0.01, 0);
    for (const s of [-1, 1]) scr(GD, BACK_H - MURETA - 0.1, s * (hw + 0.01), MURETA + (BACK_H - MURETA - 0.1) / 2, 0, Math.PI / 2);
    for (const [z, h] of [[hd, FRONT_H], [-hd, BACK_H]]) add("roof", M(box(GW + 0.1, 0.1, 0.1), woodD, 0, h - 0.05, z));
    { const slope = Math.atan2(FRONT_H - BACK_H, GD), len = Math.hypot(GD, FRONT_H - BACK_H) + 0.6;
      const roof = telhaRoof(GW + 0.6, len, "#c0573a"); roof.position.set(0, (FRONT_H + BACK_H) / 2 + 0.05, 0); roof.rotation.x = slope; add("roof", roof); }
    // porta de tela (dobradiça no lado leste; abre para fora)
    this.doorG = new THREE.Group(); { const d = new THREE.Group(); d.add(M(box(0.06, 1.55, 0.05), wood, -0.3, 0.78, 0), M(box(0.06, 1.55, 0.05), wood, 0.3, 0.78, 0), M(box(0.66, 0.06, 0.05), wood, 0, 1.53, 0), M(box(0.66, 0.06, 0.05), wood, 0, 0.03, 0), M(box(0.66, 0.05, 0.05), wood, 0, 0.78, 0));
      const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.5), wire); dm.position.set(0, 0.78, 0); dm.layers.set(NOINK); d.add(dm); d.position.set(-0.33, 0, 0); this.doorG.add(d);
      const fr = M(box(0.1, 1.6, 0.06), woodD, -0.7, 0.8, 0); this.doorG.add(fr);
      this.doorG.position.set(hw - 0.2, 0, hd + 0.07); add("door", this.doorG); }
    // poleiros: dois paus de 2 m em escada no fundo, 25 cm de um para o outro
    for (const [z, y] of [[-hd + 0.3, 0.5], [-hd + 0.55, 0.62]]) { add("perch", M(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 8).rotateZ(Math.PI / 2), wood, -0.05, y, z));
      for (const s of [-1, 1]) add("perch", M(box(0.05, y, 0.05), woodD, -0.05 + s * 1.0, y / 2, z)); }
    // ninhos: 4 caixas (2 x 2) na parede oeste, saindo para fora, tampa do lado de fora
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const n = nestBox(wood); n.position.set(-hw - 0.2, 0.35 + r * 0.36, -0.2 + c * 0.36); n.rotation.y = Math.PI / 2; add("nests", n); this.nests.push(n); }
    for (const zz of [-0.42, 0.42]) add("nests", M(box(0.06, 1.1, 0.06), woodD, -hw - 0.36, 0.55, zz));
    this.egg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), toon("#f7efe0")); this.egg.scale.y = 1.3; G.add(this.egg);
    this.bed = new THREE.Mesh(box(GW - 0.12, 1, GD - 0.12), texToon(strawFloor)); this.bed.receiveShadow = true; G.add(this.bed);
    add("door", bucket("#c8d0d6").translateX(0.6).translateZ(0.3));
    // seta leste→oeste no chão e um sol de cartão que anda por cima dela
    this.arrow = new THREE.Group(); { const am = new THREE.MeshBasicMaterial({ color: "#ffd23a", toneMapped: false });
      this.arrow.add(M(box(4.4, 0.02, 0.16), am, 0, 0, 0, false));
      const hs = new THREE.Shape(); hs.moveTo(0, 0.3); hs.lineTo(0, -0.3); hs.lineTo(-0.5, 0); hs.closePath(); const head = new THREE.Mesh(new THREE.ShapeGeometry(hs).rotateX(-Math.PI / 2), am); head.position.set(-2.2, 0.011, 0); this.arrow.add(head);
      this.arrow.position.set(0, 0.035, GD / 2 + 0.6); this.arrow.traverse((o) => o.layers.set(NOINK)); G.add(this.arrow); }
    this.sunCard = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256);
      g.strokeStyle = "#241726"; g.lineWidth = 10; g.fillStyle = "#ffd23a"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.stroke(); }
      g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); g.stroke(); }), transparent: true, alphaTest: 0.4, toneMapped: false, side: THREE.DoubleSide })); this.sunCard.layers.set(NOINK); this.sunCard.renderOrder = 3; G.add(this.sunCard);
    this.tape = new THREE.Group(); { const tm = new THREE.MeshBasicMaterial({ map: canvasTex(512, 32, (g) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, 512, 32); g.fillStyle = "#241726"; for (let i = 0; i <= 50; i++) g.fillRect(i * 10.2, 0, 2, i % 5 ? 10 : 20); g.fillStyle = "#e8333a"; g.fillRect(253, 0, 6, 32); }), toneMapped: false, side: THREE.DoubleSide });
      const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.035), tm); tp.position.set(0.25, 0, 0); this.tape.add(tp); this.tape.position.set(-0.6, 0.62 + 0.05, -GD / 2 + 0.55 + 0.035); this.tape.traverse((o) => o.layers.set(NOINK)); G.add(this.tape); }
  }
  update(b: CoopBuild, cam: THREE.Camera, t: number) {
    const pop = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : sm(k / 0.7) + 0.15 * Math.sin(Math.PI * Math.min(1, k / 0.7)) * (k < 0.7 ? 1 : 0) - 0.06 * Math.sin(Math.PI * Math.max(0, (k - 0.7) / 0.3)));
    for (const [key, list] of Object.entries(this.parts)) {
      const v = (b as unknown as Record<string, number>)[key] ?? 0, n = list.length;
      list.forEach((o, i) => { const k = Math.max(0, Math.min(1, v * (1 + (n - 1) * 0.12) - i * 0.12)), s = Math.max(0, pop(k));
        o.visible = s > 0.001; if (!o.userData.s0) o.userData.s0 = o.scale.clone(); const s0 = o.userData.s0 as THREE.Vector3;
        if (key === "screen") o.scale.set(s0.x, s0.y * Math.max(0.001, Math.min(1, s)), s0.z); else o.scale.set(s0.x * Math.max(0.001, s), s0.y * Math.max(0.001, s), s0.z * Math.max(0.001, s)); });
    }
    this.doorG.rotation.y = -1.6 * sm(b.doorOpen);
    const n0 = this.nests[1]; (n0.userData.lid as THREE.Group).rotation.x = 1.9 * sm(b.lid);
    this.egg.visible = b.egg > 0.5; this.G.updateMatrixWorld(); this.egg.position.copy(this.G.worldToLocal(n0.localToWorld(V(0.03, 0.09, -0.04))));
    this.bed.visible = b.bed > 0.01; this.bed.scale.y = Math.max(0.001, 0.1 * sm(b.bed)); this.bed.position.y = 0.05 * sm(b.bed);
    this.arrow.visible = b.arrow > 0.01; this.arrow.scale.set(Math.max(0.01, sm(b.arrow)), 1, 1);
    this.sunCard.visible = b.arrow > 0.5; { const x = 2.3 - 4.6 * b.sunK, z = GD / 2 + 0.6, wp = this.G.localToWorld(V(x, 0, z)), cp = cam.position;
      this.sunCard.position.set(x, 2.7 + 0.8 * Math.sin(Math.PI * b.sunK), z); this.sunCard.rotation.set(0, Math.atan2(cp.x - wp.x, cp.z - wp.z), 0); this.sunCard.rotateZ(t * 0.6); }
    this.tape.visible = b.tape > 0.01; this.tape.scale.set(Math.max(0.01, sm(b.tape)), 1, 1);
  }
}

/** galinheiro de tábua do Tonho, na beira do córrego: tábuas com frestas de um palmo e telhado de zinco torto */
export const tonhoCoop = () => {
  const g = new THREE.Group(), plank = mapMat(grainTex("#c09060"), 1, 1), W = 1.8, D = 1.4;
  const wallP = (len: number, x0: number, z0: number, dx: number, dz: number) => { for (let q = 0.08; q < len - 0.05; q += 0.2) {
    const p = M(box(dx ? 0.12 : 0.03, 0.95 + 0.1 * Math.sin(q * 9), dx ? 0.03 : 0.12), plank, x0 + dx * q, 0.48, z0 + dz * q); p.rotation.z = 0.04 * Math.sin(q * 13); g.add(p); } };
  wallP(W, -W / 2, D / 2, 1, 0); wallP(W, -W / 2, -D / 2, 1, 0); wallP(D, -W / 2, -D / 2, 0, 1); wallP(D, W / 2, -D / 2, 0, 1);
  const zinc = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.03, D + 0.4), new THREE.MeshPhongMaterial({ color: "#a8b0b8", shininess: 60 })); zinc.position.set(0.05, 1.05, 0); zinc.rotation.set(0.12, 0, -0.08); zinc.castShadow = true; g.add(zinc);
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]) g.add(M(box(0.07, 1.05, 0.07), mapMat(grainTex("#8a6040"), 1, 1), x, 0.52, z));
  return g;
};
