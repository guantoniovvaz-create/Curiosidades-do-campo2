// Detalhe máximo do mundo: árvores com tronco/raízes/galhos e copa em cachos com folhas pintadas; texturas de casca,
// folhas, flores do ipê e madeira com veios e nós; plantinhas (flores de pétalas, mato, samambaia), restos no chão
// (folhas secas, gravetos, pedrinhas). Usado pela fazenda (scene.ts), pelo pasto (vaca2d) e por props.ts.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon, GRADMAP } from "./chars";
import { ao } from "./realism";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const tint = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const mixc = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const mapMat = (t: THREE.Texture, rx = 1, ry = 1) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADMAP, map: c }); };

// ---------------- texturas
/** folhagem: centenas de folhas pontudas com nervura, em 3 tons (ipê: flores amarelas por cima) */
const leafCache = new Map<string, THREE.Texture>();
export const leafTex = (col: string, flowers = false) => {
  const key = col + flowers; const hit = leafCache.get(key); if (hit) return hit;
  const t = ctex(512, 512, (g) => {
    g.fillStyle = tint(col, 0.8); g.fillRect(0, 0, 512, 512);
    const tones = [tint(col, 0.7), col, mixc(col, "#e8f59a", 0.25), tint(col, 0.88)];
    for (let i = 0; i < 900; i++) {
      const x = rnd(i) * 512, y = rnd(i + 999) * 512, a = rnd(i + 7) * Math.PI * 2, L = 14 + rnd(i + 3) * 16, W = L * 0.42;
      for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
        g.save(); g.translate(x + dx, y + dy); g.rotate(a);
        g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, -W, L / 2, 0); g.quadraticCurveTo(0, W, -L / 2, 0); g.closePath();
        g.fillStyle = tones[i % 4]; g.fill(); g.lineWidth = 1.2; g.strokeStyle = "rgba(20,40,15,.45)"; g.stroke();
        g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.strokeStyle = "rgba(255,255,220,.25)"; g.lineWidth = 1; g.stroke();
        g.restore();
      }
    }
    if (flowers) for (let i = 0; i < 420; i++) {
      const x = rnd(i + 5000) * 512, y = rnd(i + 6000) * 512;
      for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 3.5, a, 0, 7); g.fillStyle = p % 2 ? "#ffd23f" : "#f6c12c"; g.fill(); }
      g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fillStyle = "#d9821c"; g.fill();
    }
  });
  leafCache.set(key, t); return t;
};
/** casca: faixas verticais irregulares, fendas escuras e nós */
export const barkTex = ctex(128, 256, (g) => {
  g.fillStyle = "#6b4a32"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 26; i++) { const x = rnd(i) * 128; g.strokeStyle = i % 2 ? "rgba(40,24,14,.55)" : "rgba(150,110,80,.35)"; g.lineWidth = 2 + rnd(i + 3) * 3; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 32) g.lineTo(x + (rnd(i * 9 + y) - 0.5) * 10, y); g.stroke(); }
  for (let i = 0; i < 4; i++) { const x = rnd(i + 50) * 128, y = rnd(i + 60) * 256; g.beginPath(); g.ellipse(x, y, 7, 11, 0, 0, 7); g.fillStyle = "#3e2a1a"; g.fill(); g.beginPath(); g.ellipse(x, y, 3, 6, 0, 0, 7); g.fillStyle = "#8a6446"; g.fill(); }
});
/** madeira com veios curvos e nós (tábuas de cerca, caibros, cocho) */
export const grainTex = (base: string) => ctex(256, 128, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 14; k++) { g.strokeStyle = k % 3 ? "rgba(60,30,15,.22)" : "rgba(255,230,190,.18)"; g.lineWidth = 1.5; g.beginPath(); const y0 = k * 9 + 4; g.moveTo(0, y0); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.03 + k) * 3); g.stroke(); }
  for (let i = 0; i < 3; i++) { const x = 30 + rnd(i + 11) * 200, y = 20 + rnd(i + 12) * 90; for (let r = 3; r < 16; r += 3) { g.beginPath(); g.ellipse(x, y, r * 1.8, r * 0.7, 0, 0, 7); g.strokeStyle = "rgba(60,30,15,.3)"; g.lineWidth = 1.3; g.stroke(); } g.beginPath(); g.ellipse(x, y, 4, 2.5, 0, 0, 7); g.fillStyle = "#4a2c18"; g.fill(); }
  g.fillStyle = "rgba(20,10,5,.5)"; g.fillRect(0, 0, 256, 3); g.fillRect(0, 125, 256, 3);
});

// ---------------- árvore detalhada
const trunkGeo = (() => {
  const p: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; p.push(new THREE.Vector2((0.16 + 0.12 * Math.pow(1 - t, 3) + 0.04 * (1 - t)) * (t < 0.06 ? 1.35 - t * 4 : 1), t * 2.2)); }
  return new THREE.LatheGeometry(p, 12);
})();
const branchGeo = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0.25, 0)), b);
  return new THREE.TubeGeometry(curve, 8, r, 6, false);
};
const leafMats = new Map<string, THREE.MeshToonMaterial>();
const leafMat = (col: string, flowers: boolean) => { const k = col + flowers; let m = leafMats.get(k); if (!m) { m = mapMat(leafTex(col, flowers), 2, 2); leafMats.set(k, m); } return m; };
const barkMat = mapMat(barkTex, 2, 1);
/** árvore de desenho com detalhe: raízes, tronco com casca, 4-5 galhos e copa de 9-12 cachos com folhas pintadas */
export const detailedTree = (x: number, z: number, s = 1, col = "#4f9a3c", seed = 0) => {
  const g = new THREE.Group(), c0 = col.toLowerCase(), ipe = c0 === "#f2c230" || c0 === "#f0b72a";
  const leafCol = ipe ? "#e9b524" : col;
  const tr = new THREE.Mesh(trunkGeo, barkMat); tr.scale.setScalar(s); tr.castShadow = true; tr.receiveShadow = true; g.add(tr);
  for (let k = 0; k < 4; k++) { // raízes aparentes
    const a = (k / 4) * Math.PI * 2 + rnd(seed + k) * 0.6, r = new THREE.Mesh(branchGeo(new THREE.Vector3(0, 0.25 * s, 0), new THREE.Vector3(Math.cos(a) * 0.55 * s, 0.02, Math.sin(a) * 0.55 * s), 0.07 * s), barkMat);
    r.castShadow = true; g.add(r);
  }
  const tips: THREE.Vector3[] = [];
  const nb = 4 + Math.floor(rnd(seed + 9) * 2);
  for (let k = 0; k < nb; k++) {
    const a = (k / nb) * Math.PI * 2 + rnd(seed + k + 20) * 0.8, h0 = (1.4 + rnd(seed + k + 30) * 0.7) * s;
    const tip = new THREE.Vector3(Math.cos(a) * (0.9 + rnd(seed + k) * 0.6) * s, h0 + (0.8 + rnd(seed + k + 40) * 0.6) * s, Math.sin(a) * (0.9 + rnd(seed + k + 50) * 0.6) * s);
    const b = new THREE.Mesh(branchGeo(new THREE.Vector3(0, h0, 0), tip, 0.075 * s), barkMat); b.castShadow = true; g.add(b); tips.push(tip);
  }
  tips.push(new THREE.Vector3(0, 3.3 * s, 0));
  // cachos da copa (escuros embaixo, claros em cima)
  const nC = 9 + Math.floor(rnd(seed + 60) * 4);
  for (let k = 0; k < nC; k++) {
    const t = tips[k % tips.length], up = k >= tips.length ? 0.5 + rnd(seed + k + 70) * 0.7 : 0;
    const r = (0.75 + rnd(seed + k + 80) * 0.55) * s * (k >= tips.length ? 0.85 : 1);
    const p = t.clone().add(new THREE.Vector3((rnd(seed + k + 90) - 0.5) * 0.9 * s, up * s, (rnd(seed + k + 100) - 0.5) * 0.9 * s));
    const sh = p.y > 3.0 * s ? 1.08 : p.y < 2.5 * s ? 0.82 : 1;
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leafMat(sh === 1 ? leafCol : tint(leafCol, sh), ipe));
    c.position.copy(p); c.scale.set(1, 0.85, 1); c.rotation.set(rnd(k) * 3, rnd(k + 1) * 3, 0); c.castShadow = true; c.receiveShadow = true; g.add(c);
  }
  g.add(ao(1.7 * s, 1.5 * s)); // sombra de contato embaixo da copa
  g.position.set(x, 0, z); g.rotation.y = rnd(seed + x + z) * 6;
  return g;
};

// ---------------- plantinhas e restos no chão (instanciados)
const flowerHead = (() => {
  const parts: THREE.BufferGeometry[] = [];
  for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; const e = new THREE.SphereGeometry(0.03, 8, 6).toNonIndexed(); e.scale(1, 0.25, 0.55); e.translate(0.03, 0, 0); e.rotateY(a); parts.push(e); }
  return mergeGeometries(parts)!;
})();
const flowerStem = (() => { const st = new THREE.CylinderGeometry(0.004, 0.006, 0.16, 4); st.translate(0, 0.08, 0); return st; })();
export type FreeFn = (x: number, z: number) => boolean;
/** flores de 5 pétalas (com miolo e cabinho), mato alto, samambaias, folhas secas, gravetos e pedrinhas espalhados */
export const groundDetail = (x0: number, x1: number, z0: number, z1: number, free: FreeFn, seed = 1, dens = 1) => {
  const g = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
  const pts = (n: number, sd: number) => { const out: [number, number, number][] = []; for (let i = 0; out.length < n && i < n * 8; i++) { const x = x0 + rnd(sd + i * 2) * (x1 - x0), z = z0 + rnd(sd + i * 2 + 1) * (z1 - z0); if (free(x, z)) out.push([x, z, rnd(sd + i + 7)]); } return out; };
  // flores
  const F = pts(Math.round(420 * dens), seed + 100), fc = ["#ffffff", "#ffd23f", "#f48fb1", "#c39bff", "#ff8a3d", "#ffffff"];
  const heads = new THREE.InstancedMesh(flowerHead, toon("#ffffff"), F.length), stems = new THREE.InstancedMesh(flowerStem, toon("#4f9a3c"), F.length);
  const cores = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 6, 5), toon("#e0a020"), F.length);
  F.forEach(([x, z, r], i) => {
    const h = 0.14 + r * 0.12; e.set((r - 0.5) * 0.5, r * 6, (rnd(i) - 0.5) * 0.5); q.setFromEuler(e);
    m4.compose(ps.set(x, h, z), q, sc.set(1, 1, 1)); heads.setMatrixAt(i, m4); heads.setColorAt(i, col.set(fc[i % fc.length]));
    m4.compose(ps.set(x, h + 0.008, z), q, sc.set(1, 1, 1)); cores.setMatrixAt(i, m4);
    m4.compose(ps.set(x, 0, z), q.identity(), sc.set(1, h / 0.16, 1)); stems.setMatrixAt(i, m4);
  });
  g.add(heads, stems, cores);
  // folhas largas de mato (lâminas curvas)
  const blade = new THREE.PlaneGeometry(0.05, 0.32, 1, 3); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.16; p.setXYZ(i, p.getX(i) * (1 - y / 0.32), y, Math.pow(y / 0.32, 2) * 0.12); } blade.computeVertexNormals(); }
  const W = pts(Math.round(700 * dens), seed + 200), wm = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADMAP, side: THREE.DoubleSide });
  const weeds = new THREE.InstancedMesh(blade, wm, W.length * 4); let k = 0;
  W.forEach(([x, z, r], i) => { for (let b = 0; b < 4; b++) { e.set(-0.15 - rnd(i + b) * 0.35, (b / 4) * Math.PI * 2 + r * 6, 0); q.setFromEuler(e); const s = 0.6 + r * 0.9; m4.compose(ps.set(x, 0, z), q, sc.set(s, s * (0.8 + rnd(i * 3 + b) * 0.6), s)); weeds.setMatrixAt(k, m4); weeds.setColorAt(k, col.set(["#4f9a3c", "#6cb24a", "#3f8a35", "#82c25a"][(i + b) % 4])); k++; } });
  g.add(weeds);
  // samambaias (leque de folhas compridas)
  const fern = new THREE.PlaneGeometry(0.09, 0.5, 1, 4); { const p = fern.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.25; p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, y / 0.5 + 0.1)), y * 0.7, Math.pow(y / 0.5, 2) * 0.28); } fern.computeVertexNormals(); }
  const FN = pts(Math.round(70 * dens), seed + 300), fm = new THREE.InstancedMesh(fern, new THREE.MeshToonMaterial({ color: "#3f8a35", gradientMap: GRADMAP, side: THREE.DoubleSide }), FN.length * 7); k = 0;
  FN.forEach(([x, z, r]) => { for (let b = 0; b < 7; b++) { e.set(-0.5, (b / 7) * Math.PI * 2 + r, 0); q.setFromEuler(e); m4.compose(ps.set(x, 0, z), q, sc.setScalar(0.8 + r * 0.7)); fm.setMatrixAt(k++, m4); } });
  g.add(fm);
  // folhas secas, gravetos e pedrinhas
  const leaf = new THREE.CircleGeometry(0.035, 6).rotateX(-Math.PI / 2); leaf.scale(1, 1, 0.5);
  const L = pts(Math.round(500 * dens), seed + 400), lm = new THREE.InstancedMesh(leaf, toon("#ffffff"), L.length);
  L.forEach(([x, z, r], i) => { m4.compose(ps.set(x, 0.012, z), q.setFromEuler(e.set(0, r * 6, 0)), sc.setScalar(0.7 + r)); lm.setMatrixAt(i, m4); lm.setColorAt(i, col.set(["#c98f3a", "#a86a2e", "#d9b04a", "#8a5a2e"][i % 4])); });
  const twig = new THREE.CylinderGeometry(0.006, 0.008, 0.22, 4).rotateZ(Math.PI / 2);
  const T = pts(Math.round(160 * dens), seed + 500), tm = new THREE.InstancedMesh(twig, toon("#6b4a32"), T.length);
  T.forEach(([x, z, r], i) => { m4.compose(ps.set(x, 0.01, z), q.setFromEuler(e.set(0, r * 6, 0)), sc.set(0.6 + r, 1, 1)); tm.setMatrixAt(i, m4); });
  const peb = new THREE.DodecahedronGeometry(1, 0), PB = pts(Math.round(260 * dens), seed + 600), pm = new THREE.InstancedMesh(peb, toon("#ffffff"), PB.length);
  PB.forEach(([x, z, r], i) => { const s = 0.018 + r * 0.035; m4.compose(ps.set(x, s * 0.4, z), q.setFromEuler(e.set(r * 3, r * 5, 0)), sc.set(s, s * 0.7, s)); pm.setMatrixAt(i, m4); pm.setColorAt(i, col.set(["#a49a8a", "#8a8174", "#b9ad98", "#7a7266"][i % 4])); });
  g.add(lm, tm, pm);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  return g;
};

// ---------------- horta: milho, couve, cenoura
const archBlade = (L: number, W: number, bend: number) => { const g = new THREE.PlaneGeometry(W, L, 1, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + L / 2, t = y / L; p.setXYZ(i, p.getX(i) * (1 - t * 0.85), y * (1 - t * bend * 0.4), t * t * bend * L * 0.6); } g.computeVertexNormals(); return g; };
const leafSide = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRADMAP, side: THREE.DoubleSide });
/** pé de milho: colmo com nós, 8 folhas arqueadas, 1-2 espigas com palha e pendão */
export const cornPlant = (seed = 0, h = 1.7) => {
  const g = new THREE.Group(), stalk = toon("#7fae3e");
  g.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, h, 6), stalk), { castShadow: true }).translateY(h / 2));
  for (let k = 0; k < 5; k++) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 6), toon("#5f8f2e")).translateY(0.25 + k * h * 0.17));
  for (let k = 0; k < 8; k++) {
    const l = new THREE.Mesh(archBlade(0.75 + rnd(seed + k) * 0.3, 0.08, 0.9), leafSide(k % 2 ? "#6aa63a" : "#5a9a32"));
    l.position.y = 0.3 + k * h * 0.1; l.rotation.y = k * 2.4 + rnd(seed) * 3; l.rotation.x = -0.25; l.castShadow = true; g.add(l);
  }
  for (let k = 0; k < 1 + Math.round(rnd(seed + 9)); k++) {
    const ear = new THREE.Group(); ear.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 8), toon("#f2cf4a")));
    for (let j = 0; j < 3; j++) { const hk = new THREE.Mesh(archBlade(0.24, 0.07, 0.3), leafSide("#9cc25a")); hk.position.y = -0.1; hk.rotation.y = j * 2.1; ear.add(hk); }
    ear.add(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 5), toon("#b8763a")).translateY(0.13));
    ear.position.set(0.06, h * 0.55 + k * 0.18, 0); ear.rotation.z = -0.45; ear.rotation.y = k * 3; g.add(ear);
  }
  for (let j = 0; j < 6; j++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.22, 3), toon("#d9b65a")); t.position.y = h + 0.08; t.rotation.z = (j - 2.5) * 0.25; t.rotation.y = j; g.add(t); }
  return g;
};
/** couve: roseta de folhas grandes verde-azuladas com nervura */
export const kale = (seed = 0) => {
  const g = new THREE.Group();
  for (let k = 0; k < 9; k++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), leafSide(k % 3 === 0 ? "#3f7f5f" : k % 3 === 1 ? "#4e9070" : "#5aa07a"));
    l.scale.set(0.6, 0.25, 1.1); l.position.set(0, 0.06 + (k > 5 ? 0.08 : 0), 0); l.rotation.set(-0.5 - (k > 5 ? 0.6 : 0), k * 1.3 + rnd(seed) * 3, 0); l.translateZ(0.1); l.castShadow = true; g.add(l);
  }
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 6), toon("#9ab86a")).translateY(0.06));
  return g;
};
/** cenoura: topo laranja aparecendo na terra e rama fininha */
export const carrot = (seed = 0) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 8).rotateX(Math.PI), toon("#f07a24")).translateY(0.02));
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(archBlade(0.28 + rnd(seed + k) * 0.08, 0.025, 0.4), leafSide(k % 2 ? "#5faa3e" : "#7cc24f")); f.position.y = 0.04; f.rotation.y = k * 0.9; f.rotation.x = -0.2; g.add(f); }
  return g;
};
