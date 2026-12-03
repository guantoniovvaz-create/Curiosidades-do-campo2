// Passada de realismo (sem sair do traço de desenho): sombras suaves, luz de preenchimento fria, sombra de contato
// (AO falso) no chão embaixo das coisas, musgo na base dos mourões, sujeira nas telhas, feixes de luz com poeira no
// barracão, bebedouro com água e poça de lama.
import * as THREE from "three";
import { NOINK } from "../pisa/ink";
import { toon, GRADMAP } from "./chars";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** sombras suaves (PCF soft) no renderizador */
export const softShadows = (gl: THREE.WebGLRenderer) => { if (gl.shadowMap.type !== THREE.PCFSoftShadowMap) { gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.needsUpdate = true; } };
/** luz de preenchimento fria, do lado oposto ao sol (dá volume ao lado na sombra) */
export const fillLight = () => { const l = new THREE.DirectionalLight("#9fb8ff", 0.45); l.castShadow = false; return l; };

// ---------------- sombra de contato (AO falso): mancha escura e macia no chão
const aoTex = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,30,0.55)"); gr.addColorStop(0.55, "rgba(20,14,30,0.28)"); gr.addColorStop(1, "rgba(20,14,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, toneMapped: false });
const aoGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
/** mancha de contato no chão (rx, rz em metros) */
export const ao = (rx: number, rz = rx) => { const m = new THREE.Mesh(aoGeo, aoMat); m.scale.set(rx * 2, 1, rz * 2); m.position.y = 0.016; m.layers.set(NOINK); m.renderOrder = 0.5; return m; };

// ---------------- desgaste
/** musgo/terra na base de um mourão (anel verde-escuro irregular) */
export const moss = (r: number) => {
  const g = new THREE.Group(), m = toon("#4d6b2e");
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.12, 0.14, 10), m); ring.position.y = 0.07; g.add(ring);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 8, 6), toon(k % 2 ? "#5d7d34" : "#3f5a26")); const a = k * 1.7; b.position.set(Math.cos(a) * r, 0.05 + rnd(k) * 0.12, Math.sin(a) * r); b.scale.set(1, 0.6, 1); g.add(b); }
  return g;
};
/** manchas de sujeira/limo por cima de um telhado (plano transparente que acompanha o telhado) */
export const roofGrime = (w: number, d: number, seed = 1) => {
  const t = ctex(256, 256, (g) => { for (let i = 0; i < 26; i++) { const x = rnd(seed + i) * 256, y = rnd(seed + i + 50) * 256, r = 12 + rnd(seed + i + 9) * 36; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? "rgba(40,30,20,.35)" : "rgba(70,90,40,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.layers.set(NOINK); m.position.y = 0.16; return m;
};

// ---------------- luz entrando no barracão: feixes e poeira
export const lightShafts = (n: number, w: number, h: number, seed = 3) => {
  const g = new THREE.Group();
  const t = ctex(64, 256, (gg) => { const gr = gg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,240,200,0.9)"); gr.addColorStop(1, "rgba(255,240,200,0)"); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 256); const gx = gg.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); gg.globalCompositeOperation = "destination-out"; gg.fillStyle = gx; gg.fillRect(0, 0, 64, 256); });
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < n; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.35 + rnd(seed + i) * 0.3, h), mat);
    beam.position.set(-w / 2 + (i + 0.5) * (w / n), h / 2, (rnd(seed + i + 5) - 0.5) * 1.5);
    beam.rotation.z = 0.35; beam.rotation.y = 0.5; beam.layers.set(NOINK); g.add(beam);
    const b2 = beam.clone(); b2.rotation.y = -1.07; g.add(b2);
  }
  const pts: number[] = []; for (let i = 0; i < 160; i++) pts.push((rnd(seed + i * 3) - 0.5) * w, rnd(seed + i * 3 + 1) * h, (rnd(seed + i * 3 + 2) - 0.5) * 2.4);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#fff3c8", size: 3, sizeAttenuation: false, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  dust.layers.set(NOINK); g.add(dust);
  return g;
};

// ---------------- água: bebedouro de cimento com água e poça de lama
const waterTex = ctex(256, 256, (g) => { g.fillStyle = "#3f8fc0"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.strokeStyle = i % 2 ? "rgba(255,255,255,.55)" : "rgba(160,220,255,.5)"; g.lineWidth = 2 + rnd(i) * 3; const x = rnd(i + 3) * 256, y = rnd(i + 7) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 15, y - 4, x + 30 + rnd(i) * 20, y); g.stroke(); } });
export const trough = () => {
  const g = new THREE.Group(), c = toon("#b9b4aa");
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.7), c); body.position.y = 0.25; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.55).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: waterTex, gradientMap: GRADMAP, emissive: "#1d4a6a", emissiveIntensity: 0.35 }));
  water.position.y = 0.505; water.layers.set(NOINK); g.add(water);
  g.add(ao(1.0, 0.55));
  return g;
};
export const puddle = (rx: number, rz: number, seed = 2) => {
  const t = ctex(256, 256, (g) => {
    g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 110 * (1 + 0.12 * Math.sin(a * 3 + seed) + 0.08 * Math.cos(a * 5 + seed)); const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
    g.fillStyle = "#5a3e26"; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(150,190,220,.55)"; g.beginPath(); g.ellipse(128, 120, 80, 60, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(70 + k * 20, 100 + k * 8); g.lineTo(110 + k * 22, 96 + k * 8); g.stroke(); } g.restore();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.y = 0.014; m.layers.set(NOINK); return m;
};
