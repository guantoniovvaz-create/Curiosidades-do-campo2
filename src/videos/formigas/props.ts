// Kit de cenário detalhado (padrão das referências 2D/3D): texturas pintadas em canvas (tábuas, telhas, tijolo,
// treliça) e construções/objetos com muito acabamento — casa de tábuas com quinas brancas, janelas com moldura e
// vidraça, varanda com balaústres, degraus e treliça; celeiro de tábuas verticais; cerca de estacas; caixotes, barril,
// carrinho de mão, poço, varal de ferramentas. Tudo recebe o contorno preto do mundo (não fica na camada NOINK).
import * as THREE from "three";
import { toon, GRADMAP } from "./chars";
import { ao } from "./realism";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const shadeHex = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
/** material de desenho com textura (a cor vem da textura) */
// material novo a cada chamada (toon() guarda um material por cor: compartilhar faria todas as superfícies
// mostrarem a última textura atribuída)
const texMat = (t: THREE.Texture, rx = 1, ry = 1) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADMAP, map: c }); };

// ---------------- texturas
/** tábuas horizontais (casa): faixa clara em cima, sombra embaixo de cada tábua, veio leve */
export const clapTex = (base: string, n = 8) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const h = 256 / n;
  for (let i = 0; i < n; i++) {
    const y = i * h;
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(0, y, 256, h * 0.22);
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, y + h - 4, 256, 4);
    g.strokeStyle = "rgba(0,0,0,.06)"; g.lineWidth = 1;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, y + h * (0.35 + k * 0.18)); g.bezierCurveTo(80, y + h * (0.3 + k * 0.2), 170, y + h * (0.42 + k * 0.15), 256, y + h * (0.36 + k * 0.18)); g.stroke(); }
  }
});
/** tábuas verticais com mata-junta (celeiro) */
export const boardTex = (base: string, n = 8) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const w = 256 / n;
  for (let i = 0; i < n; i++) {
    const x = i * w;
    g.fillStyle = i % 2 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.05)"; g.fillRect(x, 0, w, 256);
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x + w - 3, 0, 3, 256);
    g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 2, 0, 3, 256);
    for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(30,15,10,.5)"; g.beginPath(); g.arc(x + w * 0.5, 30 + k * 98, 2.2, 0, 7); g.fill(); }
  }
});
/** telhas (escamas em fileiras desencontradas) */
export const shingleTex = (base: string) => ctex(256, 256, (g) => {
  g.fillStyle = shadeHex(base, 0.7); g.fillRect(0, 0, 256, 256);
  const rows = 8, h = 256 / rows, cols = 6, w = 256 / cols;
  for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
    const x = c * w + (r % 2 ? w / 2 : 0), y = r * h, k = 0.88 + rnd(r * 13 + c) * 0.24;
    g.fillStyle = shadeHex(base, k); g.strokeStyle = "rgba(20,10,10,.55)"; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + w - 2, y); g.lineTo(x + w - 2, y + h * 0.8); g.quadraticCurveTo(x + w / 2, y + h * 1.05, x + 2, y + h * 0.8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 4, y + 2, w - 8, 4);
  }
});
/** assoalho / caixote: tábuas com veios e pregos */
export const plankTex = (base: string, n = 6) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const h = 256 / n;
  for (let i = 0; i < n; i++) {
    const y = i * h, off = rnd(i) * 256;
    g.fillStyle = `rgba(${i % 2 ? "0,0,0,.07" : "255,255,255,.06"})`; g.fillRect(0, y, 256, h);
    g.strokeStyle = "rgba(40,20,10,.22)"; g.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, y + h * (0.2 + k * 0.2)); g.bezierCurveTo(90, y + h * (0.1 + k * 0.22), 160, y + h * (0.3 + k * 0.18), 256, y + h * (0.2 + k * 0.2)); g.stroke(); }
    g.fillStyle = "rgba(20,10,5,.55)"; g.fillRect(0, y + h - 3, 256, 3);
    g.fillRect((off + 128) % 256, y, 3, h);
    for (const nx of [(off + 10) % 256, (off + 118) % 256]) { g.beginPath(); g.arc(nx, y + h * 0.5, 2, 0, 7); g.fill(); }
  }
});
export const brickTex = (base: string) => ctex(256, 256, (g) => {
  g.fillStyle = "#d8cbb8"; g.fillRect(0, 0, 256, 256);
  const h = 256 / 10, w = 256 / 4;
  for (let r = 0; r < 10; r++) for (let c = -1; c <= 4; c++) { g.fillStyle = shadeHex(base, 0.85 + rnd(r * 7 + c) * 0.3); g.fillRect(c * w + (r % 2 ? w / 2 : 0) + 3, r * h + 3, w - 6, h - 6); }
});
export const stoneTex = () => ctex(256, 256, (g) => {
  g.fillStyle = "#6f675c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    const x = rnd(i) * 256, y = rnd(i + 50) * 256, rx = 14 + rnd(i + 9) * 16, ry = 10 + rnd(i + 19) * 10;
    g.fillStyle = shadeHex("#a49a8a", 0.8 + rnd(i + 3) * 0.35); g.strokeStyle = "#3a332b"; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, rx, ry, rnd(i + 7) * 3, 0, 7); g.fill(); g.stroke();
  }
});
export const latticeTex = (base = "#f3efe4") => ctex(128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = base; g.lineWidth = 9;
  for (let k = -128; k < 256; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k + 128, 0); g.lineTo(k, 128); g.stroke(); }
});

// ---------------- peças
const M = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** janela com moldura branca, vidraça escura com reflexo, travessas em cruz, peitoril e venezianas */
export const windowUnit = (w = 0.8, h = 1.0, shutter = "#3f6f9a", trim = "#f7f4ec") => {
  const g = new THREE.Group(), tm = toon(trim);
  g.add(M(box(w + 0.16, h + 0.16, 0.05), tm, 0, 0, 0, false));
  const glass = new THREE.MeshToonMaterial({ color: "#2e4a6e", emissive: "#1d3354", emissiveIntensity: 0.25 });
  g.add(M(box(w, h, 0.06), glass, 0, 0, 0.01, false));
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.25, h * 0.9), new THREE.MeshBasicMaterial({ color: "#a9c8ea", transparent: true, opacity: 0.35 }));
  refl.position.set(-w * 0.22, 0, 0.046); refl.rotation.z = 0.35; g.add(refl);
  g.add(M(box(w, 0.05, 0.07), tm, 0, 0, 0.03, false), M(box(0.05, h, 0.07), tm, 0, 0, 0.03, false));
  g.add(M(box(w + 0.3, 0.07, 0.16), tm, 0, -h / 2 - 0.1, 0.06));
  const sm = texMat(boardTex(shutter, 4), 1, 1);
  for (const s of [-1, 1]) g.add(M(box(w * 0.45, h + 0.1, 0.04), sm, s * (w / 2 + 0.08 + w * 0.225), 0, 0.0));
  return g;
};
/** porta almofadada com moldura e maçaneta */
export const doorUnit = (col = "#7a3f2a", trim = "#f7f4ec") => {
  const g = new THREE.Group(), tm = toon(trim), dm = toon(col);
  g.add(M(box(1.05, 2.1, 0.05), tm, 0, 1.05, 0, false), M(box(0.86, 1.95, 0.07), dm, 0, 0.98, 0.01, false));
  for (const y of [0.55, 1.4]) for (const x of [-0.2, 0.2]) g.add(M(box(0.28, 0.55, 0.03), toon(shadeHex(col, 0.82)), x, y, 0.05, false));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), toon("#e2b84a"), 0.32, 1.0, 0.08, false));
  return g;
};

export type CottageOpts = { w: number; d: number; h: number; wall: string; trim?: string; roof?: string; shutter?: string; door?: string; porch?: boolean; chimney?: boolean };
/** casa de tábuas de desenho: quinas e beirais brancos, janelas, porta, varanda com balaústres, treliça e degraus */
export const cottage = (o: CottageOpts) => {
  const g = new THREE.Group(), trim = o.trim ?? "#f7f4ec", tm = toon(trim), { w, d, h } = o;
  const wallM = texMat(clapTex(o.wall, 8), 1, (h * 5) / 8);
  g.add(M(box(w, h, d), wallM, 0, h / 2 + 0.3, 0));
  g.add(M(box(w + 0.12, 0.34, d + 0.12), texMat(stoneTex(), w / 2, 0.5), 0, 0.17, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(box(0.16, h, 0.16), tm, sx * w / 2, h / 2 + 0.3, sz * d / 2));
  g.add(M(box(w + 0.18, 0.14, d + 0.18), tm, 0, h + 0.3, 0));
  // telhado de duas águas (cumeeira ao longo de x) com telhas e beirais
  const rise = d * 0.42, half = d / 2 + 0.35, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const roofM = texMat(shingleTex(o.roof ?? "#8a3b2e"), (w + 0.6) / 1.4, slope / 1.0);
  for (const s of [-1, 1]) {
    const r = M(box(w + 0.6, 0.1, slope), roofM, 0, h + 0.3 + rise / 2, s * half / 2);
    r.rotation.x = s * ang; g.add(r);
    g.add(M(box(w + 0.62, 0.12, 0.12), tm, 0, h + 0.3 - 0.02, s * (half - 0.02)));
  }
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise); tri.closePath();
  const gableG = new THREE.ShapeGeometry(tri);
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(gableG, wallM); gm.position.set(s * (w / 2 + 0.005), h + 0.3, 0); gm.rotation.y = s * Math.PI / 2; gm.castShadow = true; g.add(gm); }
  for (const s of [-1, 1]) { const ow = windowUnit(0.45, 0.45, o.shutter ?? "#3f6f9a", trim); ow.position.set(s * (w / 2 + 0.03), h + 0.3 + rise * 0.38, 0); ow.rotation.y = s * Math.PI / 2; g.add(ow); }
  if (o.chimney) g.add(M(box(0.5, 1.6, 0.5), texMat(brickTex("#9c4a36"), 1, 2), w * 0.28, h + 0.3 + rise * 0.6, -d * 0.18));
  // frente (+z): porta no meio, janelas dos lados; laterais com uma janela
  const door = doorUnit(o.door ?? "#7a3f2a", trim); door.position.set(0, 0.3, d / 2 + 0.03); g.add(door);
  for (const x of [-w * 0.3, w * 0.3]) { const wu = windowUnit(0.8, 1.0, o.shutter ?? "#3f6f9a", trim); wu.position.set(x, 0.3 + h * 0.52, d / 2 + 0.04); g.add(wu); }
  for (const s of [-1, 1]) { const wu = windowUnit(0.75, 0.95, o.shutter ?? "#3f6f9a", trim); wu.position.set(s * (w / 2 + 0.04), 0.3 + h * 0.52, 0); wu.rotation.y = s * Math.PI / 2; g.add(wu); }
  for (const x of [-w * 0.3, w * 0.3]) { // floreira embaixo das janelas
    g.add(M(box(0.9, 0.18, 0.2), texMat(plankTex("#8a5a34"), 1, 0.4), x, 0.3 + h * 0.52 - 0.72, d / 2 + 0.15));
    for (let k = 0; k < 5; k++) g.add(M(new THREE.SphereGeometry(0.07, 8, 6), toon(["#e2456a", "#ffd23f", "#ffffff", "#c55ad6", "#ff8a3d"][k]), x - 0.34 + k * 0.17, 0.3 + h * 0.52 - 0.58, d / 2 + 0.17));
  }
  if (o.porch) {
    const pd = 1.5, pz = d / 2 + pd / 2, py = 0.42;
    g.add(M(box(w * 0.75, 0.12, pd), texMat(plankTex("#b07a45"), (w * 0.75) / 1.2, pd / 1.2), 0, py, pz));
    const lat = texMat(latticeTex(), (w * 0.75) / 0.5, 1); lat.alphaTest = 0.5;
    const latM = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.75, py - 0.05), lat); latM.position.set(0, (py - 0.05) / 2, pz + pd / 2); g.add(latM);
    g.add(M(box(w * 0.75, py - 0.06, 0.02), toon("#2a1f1a"), 0, (py - 0.06) / 2, pz + pd / 2 - 0.03, false));
    for (let k = 0; k < 3; k++) g.add(M(box(1.0, 0.12, 0.3), texMat(plankTex("#b07a45"), 1, 0.3), 0, py - 0.12 - k * 0.12, pz + pd / 2 + 0.15 + k * 0.3));
    for (const x of [-w * 0.37, -0.55, 0.55, w * 0.37]) g.add(M(box(0.12, 1.9, 0.12), tm, x, py + 0.95, pz + pd / 2 - 0.06));
    const pr = M(box(w * 0.8, 0.08, pd + 0.3), texMat(shingleTex(o.roof ?? "#8a3b2e"), (w * 0.8) / 1.4, 1.2), 0, py + 1.95, pz + 0.1); pr.rotation.x = 0.18; g.add(pr);
    g.add(M(box(w * 0.8, 0.14, 0.1), tm, 0, py + 1.82, pz + pd / 2 + 0.12));
    // grade com balaústres dos dois lados da escada
    for (const s of [-1, 1]) {
      const x0 = s * 0.55, x1 = s * w * 0.37;
      g.add(M(box(Math.abs(x1 - x0), 0.07, 0.08), tm, (x0 + x1) / 2, py + 0.75, pz + pd / 2 - 0.06));
      g.add(M(box(Math.abs(x1 - x0), 0.05, 0.06), tm, (x0 + x1) / 2, py + 0.12, pz + pd / 2 - 0.06));
      const n = Math.floor(Math.abs(x1 - x0) / 0.13);
      for (let k = 1; k < n; k++) g.add(M(box(0.04, 0.62, 0.04), tm, x0 + (x1 - x0) * (k / n), py + 0.43, pz + pd / 2 - 0.06, false));
    }
  }
  g.add(ao(o.w * 0.75, o.d * 0.85));
  return g;
};

/** celeiro de tábuas verticais com X brancos, porta do palheiro, base de pedra e telhado de telhas */
export const barn = (col = "#b8392e") => {
  const g = new THREE.Group(), tm = toon("#f4efe6"), w = 5, d = 6, h = 3.4;
  g.add(M(box(w, h, d), texMat(boardTex(col, 8), w / 1.6, 1), 0, h / 2 + 0.3, 0));
  g.add(M(box(w + 0.12, 0.34, d + 0.12), texMat(stoneTex(), w / 2, 0.5), 0, 0.17, 0));
  // telhado de duas águas com a cumeeira ao longo de z (empena virada para -x, a fachada da porta)
  const rise = 2.0, half = w / 2 + 0.3, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const roofM = texMat(shingleTex("#5a3a34"), (d + 0.5) / 1.4, slope / 1.0);
  for (const s of [-1, 1]) { const r = M(box(slope, 0.12, d + 0.5), roofM, s * half / 2, h + 0.3 + rise / 2, 0); r.rotation.z = -s * ang; g.add(r); }
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.closePath();
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(tri), texMat(boardTex(col, 8), w / 1.6, 1)); gm.position.set(0, h + 0.3, s * (d / 2 + 0.005)); gm.rotation.y = s > 0 ? 0 : Math.PI; gm.castShadow = true; g.add(gm); }
  // fachada do lado -x (virada para a cerca do Gustavo): porta grande com X, palheiro, quinas brancas
  const fx = -w / 2 - 0.04;
  const door = new THREE.Group();
  door.add(M(box(0.06, 2.4, 2.4), texMat(boardTex(shadeHex(col, 0.85), 6), 1.5, 1), 0, 1.2, 0, false));
  for (const [y, hh] of [[2.4, 2.5], [0.02, 2.5]]) door.add(M(box(0.08, 0.1, hh), tm, -0.01, y, 0, false));
  for (const z of [-1.2, 1.2]) door.add(M(box(0.08, 2.4, 0.1), tm, -0.01, 1.2, z, false));
  for (const s of [-1, 1]) { const x = M(box(0.08, 3.3, 0.1), tm, -0.02, 1.2, 0, false); x.rotation.x = s * 0.79; door.add(x); }
  door.position.set(fx, 0.3, 0); g.add(door);
  g.add(M(box(0.06, 1.0, 1.0), toon("#3a1c16"), fx, h + 0.3 - 0.75, 0, false));
  g.add(M(box(0.08, 1.16, 0.1), tm, fx - 0.01, h - 0.45, 0.55, false), M(box(0.08, 1.16, 0.1), tm, fx - 0.01, h - 0.45, -0.55, false), M(box(0.08, 0.1, 1.2), tm, fx - 0.01, h + 0.1, 0, false));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(box(0.16, h, 0.16), tm, sx * w / 2, h / 2 + 0.3, sz * d / 2));
  g.add(ao(3.6, 4.2));
  return g;
};

/** cerca de estacas pontudas brancas entre dois pontos */
export const picketFence = (x0: number, z0: number, x1: number, z1: number, h = 0.85, col = "#f7f4ec") => {
  const g = new THREE.Group(), L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.17), m = toon(col);
  const ang = Math.atan2(z1 - z0, x1 - x0);
  const pg = box(0.09, h, 0.03), tip = new THREE.ConeGeometry(0.064, 0.12, 4); tip.rotateY(Math.PI / 4);
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
    const p = M(pg, m, x, h / 2, z); p.rotation.y = -ang; g.add(p);
    const tp = M(tip, m, x, h + 0.06, z, false); tp.rotation.y = -ang; tp.scale.set(1, 1, 0.35); g.add(tp);
  }
  for (const y of [h * 0.3, h * 0.75]) { const r = M(box(L, 0.06, 0.03), m, (x0 + x1) / 2, y, (z0 + z1) / 2 - 0.025); r.rotation.y = -ang; g.add(r); }
  return g;
};
export const crate = (s = 0.5, col = "#b8834a") => {
  const g = new THREE.Group(), m = texMat(plankTex(col, 4), 1, 1);
  g.add(M(box(s, s, s), m, 0, s / 2, 0));
  const dk = toon(shadeHex(col, 0.7));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(box(0.05, s + 0.01, 0.05), dk, (sx * s) / 2, s / 2, (sz * s) / 2, false));
  g.add(ao(s * 0.8));
  return g;
};
export const barrel = (col = "#8a5a34") => {
  const g = new THREE.Group();
  const prof = [[0.0, 0.0], [0.25, 0.0], [0.3, 0.2], [0.32, 0.45], [0.3, 0.7], [0.25, 0.9]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(M(new THREE.LatheGeometry(prof, 20), texMat(boardTex(col, 10), 2, 1), 0, 0, 0));
  g.add(M(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 20), toon(shadeHex(col, 0.75)), 0, 0.9, 0, false));
  for (const y of [0.15, 0.75]) g.add(M(new THREE.TorusGeometry(0.31, 0.018, 6, 24).rotateX(Math.PI / 2), toon("#3d3a3a"), 0, y, 0, false));
  g.add(ao(0.45));
  return g;
};
export const wheelbarrow = () => {
  const g = new THREE.Group(), m = toon("#3f7fb0"), w = toon("#6b4a32");
  const tray = M(box(0.7, 0.3, 0.5), m, 0, 0.45, 0); tray.rotation.z = 0.08; g.add(tray);
  g.add(M(new THREE.TorusGeometry(0.18, 0.05, 8, 20), toon("#2a2a2e"), 0.45, 0.2, 0));
  for (const s of [-1, 1]) { const h = M(box(0.9, 0.05, 0.05), w, -0.35, 0.45, s * 0.22); h.rotation.z = 0.25; g.add(h); g.add(M(box(0.05, 0.35, 0.05), w, -0.2, 0.17, s * 0.2)); }
  g.add(M(box(0.6, 0.1, 0.4), toon("#6e4528"), 0, 0.6, 0));
  g.add(ao(0.55, 0.4));
  return g;
};
export const well = () => {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.6, 0.65, 0.75, 20, 1, true), texMat(stoneTex(), 3, 1), 0, 0.37, 0));
  g.add(M(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 20), toon("#1e2a3a"), 0, 0.6, 0, false));
  g.add(M(new THREE.TorusGeometry(0.62, 0.07, 8, 24).rotateX(Math.PI / 2), toon("#8a8174"), 0, 0.75, 0, false));
  const w = toon("#6b4a32");
  for (const s of [-1, 1]) g.add(M(box(0.1, 1.5, 0.1), w, s * 0.6, 1.1, 0));
  g.add(M(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 10).rotateZ(Math.PI / 2), w, 0, 1.45, 0));
  const rf = texMat(shingleTex("#7a3a2a"), 1, 1);
  for (const s of [-1, 1]) { const r = M(box(1.5, 0.06, 0.75), rf, 0, 2.0, s * 0.3); r.rotation.x = s * 0.6; g.add(r); }
  g.add(M(new THREE.CylinderGeometry(0.15, 0.13, 0.25, 12), toon("#8a5a34"), 0.1, 1.0, 0));
  g.add(ao(1.0));
  return g;
};
export const toolRack = () => {
  const g = new THREE.Group(), w = toon("#6b4a32");
  for (const x of [-0.6, 0.6]) g.add(M(box(0.08, 1.4, 0.08), w, x, 0.7, 0));
  g.add(M(box(1.4, 0.08, 0.08), w, 0, 1.3, 0));
  const tools: [number, string][] = [[-0.35, "#9aa3ad"], [0, "#c9a35a"], [0.35, "#9aa3ad"]];
  for (const [x, c] of tools) { g.add(M(box(0.04, 1.2, 0.04), toon("#a57a4a"), x, 0.7, 0.06)); g.add(M(box(0.22, 0.28, 0.03), toon(c), x, 0.15, 0.06)); }
  return g;
};
export const sack = (col = "#d8c39a") => {
  const g = new THREE.Group();
  const s = M(new THREE.SphereGeometry(0.28, 14, 10), toon(col), 0, 0.25, 0); s.scale.set(1, 1.25, 0.85); g.add(s);
  g.add(M(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 10), toon(shadeHex(col, 0.85)), 0, 0.6, 0));
  return g;
};
/** torrões de terra e sementes por cima de um canteiro (x0..x1, z0..z1 na altura y) */
export const clods = (x0: number, x1: number, z0: number, z1: number, y: number, n: number, seed = 0) => {
  const g = new THREE.Group(), geo = new THREE.DodecahedronGeometry(1, 0);
  const cols = ["#7a4a2a", "#8f5a33", "#6a3f24", "#a06c42"];
  for (let i = 0; i < n; i++) {
    const r = 0.025 + rnd(seed + i) * 0.04, m = M(geo, toon(cols[i % 4]), x0 + rnd(seed + i + 100) * (x1 - x0), y + r * 0.5, z0 + rnd(seed + i + 200) * (z1 - z0), false);
    m.scale.set(r, r * 0.8, r); m.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); g.add(m);
  }
  const seedG = new THREE.SphereGeometry(0.012, 6, 4);
  for (let i = 0; i < n / 2; i++) { const m = M(seedG, toon("#efe6cf"), x0 + rnd(seed + i + 300) * (x1 - x0), y + 0.005, z0 + rnd(seed + i + 400) * (z1 - z0), false); m.scale.set(1, 0.5, 2); m.rotation.y = rnd(i) * 3; g.add(m); }
  return g;
};

// ---------------- barracão e objetos de roça (passada de detalhe máximo)
import { grainTex as _grain, mapMat as _mapMat, ctex as _ctex } from "./detail";
/** telhado de telha colonial: fileiras de capa e canal (meias-canas) sobre ripado, w ao longo de x, d na queda */
export const telhaRoof = (w: number, d: number, col = "#c0573a") => {
  const g = new THREE.Group();
  const half = new THREE.CylinderGeometry(0.11, 0.1, 0.46, 10, 1, true, 0, Math.PI); half.rotateX(Math.PI / 2);
  const nx = Math.floor(w / 0.19), nz = Math.floor(d / 0.4), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
  const im = new THREE.InstancedMesh(half, new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADMAP, side: THREE.DoubleSide }), nx * nz); let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const up = i % 2 === 0; e.set(0.04, 0, up ? 0 : Math.PI); q.setFromEuler(e);
    p.set(-w / 2 + (i + 0.5) * (w / nx), up ? 0.06 : 0.1, -d / 2 + (j + 0.5) * (d / nz)); m4.compose(p, q, s); im.setMatrixAt(k, m4);
    im.setColorAt(k, c.set(col).multiplyScalar(0.85 + rnd(i * 31 + j) * 0.3)); k++;
  }
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  g.add(M(box(w, 0.04, d), toon(shadeHex(col, 0.55)), 0, 0.0, 0, false));
  return g;
};
/** fardo de feno com palha desenhada e dois barbantes */
const strawTex = _ctex(256, 128, (g) => {
  g.fillStyle = "#e2bf5e"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 500; i++) { const x = rnd(i) * 256, y = rnd(i + 9) * 128, a = (rnd(i + 3) - 0.5) * 0.8; g.strokeStyle = ["#c99f3e", "#f2d67a", "#b8902e", "#ead07a"][i % 4]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 4); g.stroke(); }
});
export const hayBale = () => {
  const g = new THREE.Group();
  g.add(M(box(1.0, 0.55, 0.62), _mapMat(strawTex, 1, 1), 0, 0.28, 0));
  for (const x of [-0.25, 0.25]) g.add(M(box(0.03, 0.57, 0.64), toon("#7a4a2a"), x, 0.28, 0, false));
  for (let i = 0; i < 10; i++) { const st = M(box(0.18, 0.01, 0.01), toon("#f2d67a"), (rnd(i) - 0.5) * 1.0, 0.56, (rnd(i + 4) - 0.5) * 0.6, false); st.rotation.y = rnd(i + 8) * 3; st.rotation.z = (rnd(i + 2) - 0.5) * 0.5; g.add(st); }
  g.add(ao(0.75, 0.5));
  return g;
};
export const milkCan = () => {
  const g = new THREE.Group(), prof = [[0, 0], [0.17, 0], [0.18, 0.05], [0.18, 0.4], [0.12, 0.52], [0.09, 0.56], [0.09, 0.62], [0, 0.62]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(M(new THREE.LatheGeometry(prof, 18), toon("#b8c0c8"), 0, 0, 0));
  g.add(M(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), toon("#8a939c"), 0, 0.64, 0, false));
  for (const s of [-1, 1]) { const h = M(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), toon("#8a939c"), s * 0.15, 0.46, 0, false); h.rotation.y = Math.PI / 2; g.add(h); }
  g.add(M(new THREE.TorusGeometry(0.182, 0.012, 6, 24).rotateX(Math.PI / 2), toon("#8a939c"), 0, 0.2, 0, false));
  g.add(ao(0.28));
  return g;
};
export const bucket = (col = "#7f9aa8") => {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 16, 1, true), new THREE.MeshToonMaterial({ color: col, gradientMap: GRADMAP, side: THREE.DoubleSide }), 0, 0.14, 0));
  g.add(M(new THREE.CylinderGeometry(0.12, 0.12, 0.01, 16), toon(shadeHex(col, 0.7)), 0, 0.005, 0, false));
  const h = M(new THREE.TorusGeometry(0.16, 0.008, 6, 16, Math.PI), toon("#555"), 0, 0.28, 0, false); g.add(h);
  return g;
};
export const lantern = () => {
  const g = new THREE.Group(), met = toon("#3a3a40");
  g.add(M(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 10), met, 0, 0, 0, false), M(new THREE.ConeGeometry(0.09, 0.08, 10), met, 0, 0.26, 0, false));
  g.add(M(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.5), toneMapped: false }), 0, 0.12, 0, false));
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; g.add(M(box(0.012, 0.22, 0.012), met, Math.cos(a) * 0.085, 0.12, Math.sin(a) * 0.085, false)); }
  g.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 12), met, 0, 0.34, 0, false));
  return g;
};
export const ropeCoil = () => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) g.add(M(new THREE.TorusGeometry(0.2 - k * 0.01, 0.025, 6, 22).rotateX(Math.PI / 2), toon(k % 2 ? "#c9a46a" : "#b38e55"), 0, 0.03 + k * 0.045, 0, false)); return g; };
export const saddleOnRail = () => {
  const g = new THREE.Group(), w = _mapMat(_grain("#8a5a34"), 1, 1);
  for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) { const l = M(box(0.07, 0.8, 0.07), w, x, 0.4, z * (x > 0 ? 1 : 1)); l.rotation.x = z * 1.2; g.add(l); }
  g.add(M(box(1.2, 0.1, 0.1), w, 0, 0.8, 0));
  const seat = M(new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon("#7a3f22"), 0, 0.82, 0); seat.scale.set(1.2, 0.5, 0.85); g.add(seat);
  g.add(M(new THREE.SphereGeometry(0.06, 10, 8), toon("#5a2e18"), 0.3, 0.95, 0), M(box(0.5, 0.45, 0.02), toon("#c9a46a"), 0, 0.58, 0.29, false), M(box(0.5, 0.45, 0.02), toon("#c9a46a"), 0, 0.58, -0.29, false));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.05, 0.01, 6, 12), toon("#9aa3ad"), 0, 0.3, s * 0.3, false));
  return g;
};
