// Kit de horizonte (camadas de fundo no padrão das referências): plantações em retalhos com fileiras de árvores,
// morros ondulados com lavoura listrada e manchas de mata, fazendas vizinhas (silo, cata-vento, casinhas, celeiro),
// estrada de terra serpenteando até o horizonte, linha de postes com fios, duas serras e bandos de passarinhos.
// Tudo a partir de ~22 m do centro, para não invadir a área onde a ação acontece. A névoa dá a perspectiva aérea.
import * as THREE from "three";
import { toon, GRADMAP } from "./chars";
import { NOINK } from "../pisa/ink";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep = 1) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
};
const tmat = (t: THREE.Texture) => new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADMAP, map: t });
/** lavoura em fileiras: cor de fundo + fileiras (verde em terra, trigo, arado, pasto com touceiras) */
const FIELDS = [
  ctex(256, 256, (g) => { g.fillStyle = "#8a5f3a"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = "#5faa3e"; g.fillRect(0, y + 3, 256, 9); g.fillStyle = "#7cc24f"; g.fillRect(0, y + 4, 256, 3); } }),
  ctex(256, 256, (g) => { g.fillStyle = "#e3b94e"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 12) { g.fillStyle = "#c99a35"; g.fillRect(0, y, 256, 3); g.fillStyle = "#f2d474"; g.fillRect(0, y + 6, 256, 2); } }),
  ctex(256, 256, (g) => { g.fillStyle = "#9a6a42"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 14) { g.fillStyle = "#7a4f2e"; g.fillRect(0, y, 256, 6); g.fillStyle = "#b07e52"; g.fillRect(0, y + 8, 256, 2); } }),
  ctex(256, 256, (g) => { g.fillStyle = "#86c55a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? "#6aae45" : "#a3d673"; g.beginPath(); g.arc(rnd(i) * 256, rnd(i + 99) * 256, 3 + rnd(i + 7) * 5, 0, 7); g.fill(); } }),
  ctex(256, 256, (g) => { g.fillStyle = "#4f9a3c"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 20) { g.fillStyle = "#3d8530"; g.fillRect(0, y, 256, 8); for (let x = 0; x < 256; x += 14) { g.fillStyle = "#66b24a"; g.beginPath(); g.arc(x + (y % 40 ? 7 : 0), y + 4, 5, 0, 7); g.fill(); } } }),
];
const FMATS = FIELDS.map(tmat);
const HILLTEX = [0, 1, 3, 4].map((i) => { const t = FIELDS[i].clone(); t.needsUpdate = true; t.repeat.set(6, 3); return tmat(t); });

export type LandOpts = { cx?: number; cz?: number; inner?: number; seed?: number; road?: boolean };
export const landscape = (o: LandOpts = {}) => {
  const g = new THREE.Group(), cx = o.cx ?? 0, cz = o.cz ?? 0, R0 = o.inner ?? 22, S = o.seed ?? 1;
  const P = (a: number, r: number) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  // ---- retalhos de lavoura no chão (anel de 25 a 130 m), com fileiras de árvores nas divisas
  const crowns: [number, number, number, number][] = []; // x, y, z, raio
  for (let ring = 0; ring < 3; ring++) {
    const r0 = R0 + 6 + ring * 34, n = 9 + ring * 4;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd(S + ring * 31 + k) * 0.3, r = r0 + rnd(S + k * 7 + ring) * 10;
      const [x, z] = P(a, r + 14), w = 22 + rnd(S + k + ring * 5) * 18, d = 18 + rnd(S + k * 3 + ring) * 14;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), FMATS[(k + ring) % FMATS.length]);
      m.position.set(x, 0.03 + ring * 0.01, z); m.rotation.y = -a + rnd(S + k) * 0.6; m.receiveShadow = true; g.add(m);
      // fileira de árvores numa das divisas
      const ex = Math.cos(m.rotation.y), ez = -Math.sin(m.rotation.y);
      for (let j = 0; j < Math.floor(w / 2.2); j++) { const u = j / Math.floor(w / 2.2) - 0.5; const tx = x + ex * u * w - ez * d * 0.5, tz = z + ez * u * w + ex * d * 0.5; crowns.push([tx, 1.6 + rnd(j + k) * 0.6, tz, 1.0 + rnd(j * 3 + k) * 0.5]); }
    }
  }
  // ---- morros ondulados com lavoura listrada (anel 110-190 m) e manchas de mata em cima
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + rnd(S + 300 + k) * 0.25, r = 120 + rnd(S + 310 + k) * 60, [x, z] = P(a, r);
    const hr = 30 + rnd(S + 320 + k) * 28, hh = 7 + rnd(S + 330 + k) * 9;
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), HILLTEX[k % HILLTEX.length]);
    h.scale.set(hr, hh, hr * 0.8); h.position.set(x, -0.5, z); h.rotation.y = rnd(k) * 3; h.receiveShadow = true; g.add(h);
    for (let j = 0; j < 22; j++) { // mata no topo/encosta
      const aa = rnd(S + 400 + k * 30 + j) * Math.PI * 2, rr = Math.sqrt(rnd(S + 500 + k * 30 + j)) * 0.55, px = x + Math.cos(aa) * rr * hr, pz = z + Math.sin(aa) * rr * hr * 0.8;
      crowns.push([px, hh * Math.sqrt(Math.max(0, 1 - rr * rr)) + 1.2, pz, 2.0 + rnd(j + k) * 1.4]);
    }
  }
  // ---- capões de mata no chão entre os retalhos
  for (let k = 0; k < 14; k++) {
    const a = rnd(S + 600 + k) * Math.PI * 2, r = R0 + 12 + rnd(S + 610 + k) * 80, [x, z] = P(a, r);
    for (let j = 0; j < 14; j++) crowns.push([x + (rnd(j + k * 20) - 0.5) * 12, 2.2 + rnd(j * 5 + k) * 1.2, z + (rnd(j * 7 + k * 20) - 0.5) * 10, 1.6 + rnd(j + k * 3) * 1.0]);
  }
  // copas instanciadas (dois tons) + troncos
  const cg = new THREE.IcosahedronGeometry(1, 1), cols = ["#3f8a35", "#4f9a3c", "#5aa845", "#36782f"];
  cols.forEach((c, ci) => {
    const list = crowns.filter((_, i) => i % cols.length === ci);
    const im = new THREE.InstancedMesh(cg, toon(c), list.length), mt = new THREE.Matrix4();
    list.forEach(([x, y, z, s], i) => { mt.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.9, s)); im.setMatrixAt(i, mt); });
    im.castShadow = false; g.add(im);
  });
  // ---- fazendas vizinhas: silo, cata-vento, casinha, celeirinho
  const farmlet = (x: number, z: number, ry: number, k: number) => {
    const f = new THREE.Group();
    const house = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 4), toon(["#f3ead8", "#e9d36f", "#9fc3e0", "#f0b9a4"][k % 4])); house.position.y = 1.5; f.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.2, 4), toon("#b8453a")); roof.position.y = 4.1; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75); f.add(roof);
    const barn = new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 7), toon("#b8392e")); barn.position.set(8, 2.25, 1); f.add(barn);
    const br = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.6, 4), toon("#5a3a34")); br.position.set(8, 5.8, 1); br.rotation.y = Math.PI / 4; br.scale.set(1, 1, 1.2); f.add(br);
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 9, 16), toon("#c9ccd2")); silo.position.set(12.5, 4.5, -2); f.add(silo);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon("#9aa3ad")); dome.position.set(12.5, 9, -2); f.add(dome);
    if (k % 2 === 0) { // cata-vento
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.7, 10, 6), toon("#d8d4cc")); tw.position.set(-5, 5, -3); f.add(tw);
      for (let b = 0; b < 6; b++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.4, 0.08), toon("#f4f1ea")); bl.position.set(-5, 10 + Math.cos((b / 6) * Math.PI * 2) * 1.3, -2.6 + 0); bl.position.x += Math.sin((b / 6) * Math.PI * 2) * 1.3; bl.rotation.z = -(b / 6) * Math.PI * 2; f.add(bl); }
    }
    f.position.set(x, 0, z); f.rotation.y = ry; f.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = false; m.receiveShadow = true; } }); return f;
  };
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.5 + rnd(S + 700 + k) * 0.4, [x, z] = P(a, 70 + rnd(S + 710 + k) * 50); g.add(farmlet(x, z, rnd(k) * 6, k + S)); }
  // ---- estrada de terra serpenteando até o horizonte (sai pela frente-esquerda) e postes com fios ao lado
  if (o.road !== false) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, r = R0 + 4 + t * 170, a = -Math.PI / 2 - 0.5 + Math.sin(t * 7) * 0.12; const [x, z] = P(a, r); pts.push(new THREE.Vector3(x, 0.05, z)); }
    const road = new THREE.Group(), rm = tmat(ctex(64, 256, (gg) => { gg.fillStyle = "#c9a46a"; gg.fillRect(0, 0, 64, 256); gg.fillStyle = "#b08a52"; gg.fillRect(14, 0, 6, 256); gg.fillRect(44, 0, 6, 256); for (let i = 0; i < 60; i++) { gg.fillStyle = "#a8895c"; gg.beginPath(); gg.arc(rnd(i) * 64, rnd(i + 3) * 256, 1.5, 0, 7); gg.fill(); } }));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = a.distanceTo(b), m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, L + 0.4).rotateX(-Math.PI / 2), rm);
      m.position.copy(a).lerp(b, 0.5); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); m.receiveShadow = true; m.layers.set(NOINK); road.add(m);
      if (i % 3 === 0) { // poste de madeira com cruzeta
        const side = new THREE.Vector3(b.z - a.z, 0, -(b.x - a.x)).normalize().multiplyScalar(3);
        const pp = a.clone().add(side); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 6), toon("#6b4a32")); pole.position.set(pp.x, 3.5, pp.z); road.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), toon("#6b4a32")); arm.position.set(pp.x, 6.6, pp.z); arm.rotation.y = m.rotation.y + Math.PI / 2; road.add(arm);
      }
    }
    // fios: catenária entre postes
    const tops: THREE.Vector3[] = [];
    road.children.forEach((c) => { if ((c as THREE.Mesh).geometry instanceof THREE.CylinderGeometry) tops.push(c.position.clone().setY(6.65)); });
    const wire = new THREE.LineBasicMaterial({ color: "#2a2430" });
    for (let i = 0; i < tops.length - 1; i++) { const q: THREE.Vector3[] = []; for (let s = 0; s <= 10; s++) { const u = s / 10, v = tops[i].clone().lerp(tops[i + 1], u); v.y -= Math.sin(Math.PI * u) * 0.6; q.push(v); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(q), wire); l.layers.set(NOINK); road.add(l); }
    g.add(road);
  }
  // ---- passarinhos (bandos em V, sem contorno)
  const birdG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.6, 0.25, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.6, 0.25, 0)]);
  const bm = new THREE.LineBasicMaterial({ color: "#2b2838" });
  for (let f = 0; f < 4; f++) { const a = rnd(S + 800 + f) * Math.PI * 2, [x, z] = P(a, 60 + rnd(S + 810 + f) * 40); for (let j = 0; j < 5; j++) { const b = new THREE.Line(birdG, bm); b.position.set(x + j * 1.6, 22 + rnd(j + f) * 3 - Math.abs(j - 2) * 0.8, z + j * 0.4); b.scale.setScalar(0.9 + rnd(j) * 0.4); b.layers.set(NOINK); g.add(b); } }
  return g;
};
