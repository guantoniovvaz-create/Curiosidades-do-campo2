// Mundo de fora do piloto 3 ("Manga com leite"): o quintal da casa do Zé com a mangueira carregada (e a placa pintada
// "MANGA COM LEITE MATA!" pregada no tronco), a casa caiada com varanda e janelas acesas, cerca de tronco com o galo,
// poço, varal, feno, latões, galinhas, a padaria da vila (balcão, vitrine de pão, liquidificador, lousa "VITAMINA DE
// MANGA", garrafa de leite com a etiqueta "LACTOSE"), casinhas coloridas da vila e o horizonte em camadas.
// A casa-grande do flashback fica num grupo à parte (`Fazenda`). Céu em shader com estrelas e lua (noite), aurora
// laranja (madrugada) ou azul com nuvens (manhã). Coordenadas locais; o grupo é colocado longe do cômodo.
import * as THREE from "three";
import { ctex, rep, grassHD, cloudHD, CLOUD_DAY, CLOUD_GOLD } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { cottage, picketFence, well, hayBale, milkCan, bucket, lantern, wheelbarrow, barrel, crate, sack, windowUnit, doorUnit } from "../formigas/props";
import { detailedTree, leafTex, groundDetail } from "../formigas/detail";
import { landscape } from "../formigas/landscape";
import { Zoo } from "../formigas/animals";

const TAU = Math.PI * 2;
type R = () => number;
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const lamb = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

export type YLook = "night" | "dawn" | "morning" | "noon";

// ---------------- texturas
const dirtTex = () => ctex("yardDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#b08a5e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 500; i++) {
    const x = r() * 1024, y = r() * 1024, rad = U(r, 10, 80), gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() > 0.5 ? "205,170,120" : "120,85,55"; gr.addColorStop(0, `rgba(${c},0.18)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(90,60,40,0.5)" : "rgba(235,215,180,0.5)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, U(r, 1, 4), U(r, 1, 3), r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { // pegadas de galinha
    const x = r() * 1024, y = r() * 1024, a = r() * TAU; g.strokeStyle = "rgba(80,55,35,0.45)"; g.lineWidth = 2;
    for (const d of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + d) * 12, y + Math.sin(a + d) * 12); g.stroke(); }
  }
});
/** placa de tábua pintada à mão; `lines` com tamanho relativo; `skull` desenha uma caveirinha */
export const signTex = (key: string, lines: [string, number, string][], o: { bg?: string; w?: number; h?: number; skull?: boolean; chalk?: boolean; mango?: boolean; couve?: boolean } = {}) =>
  ctex(key, o.w ?? 1024, o.h ?? 512, (g, r) => {
    const W = o.w ?? 1024, H = o.h ?? 512;
    if (o.chalk) { g.fillStyle = "#26302a"; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${U(r, 0.01, 0.05)})`; g.fillRect(r() * W, r() * H, U(r, 20, 120), U(r, 2, 8)); } }
    else {
      g.fillStyle = o.bg ?? "#c9a06a"; g.fillRect(0, 0, W, H);
      const n = 3; for (let k = 0; k < n; k++) { // tábuas
        g.fillStyle = k % 2 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)"; g.fillRect(0, (k * H) / n, W, H / n);
        g.fillStyle = "rgba(50,30,20,0.6)"; g.fillRect(0, (k * H) / n - 2, W, 4);
        for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(90,60,30,0.25)"; g.lineWidth = 2; g.beginPath(); const y = (k * H) / n + r() * (H / n); g.moveTo(r() * W, y); g.lineTo(r() * W, y + U(r, -4, 4)); g.stroke(); }
      }
      for (const [x, y] of [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]]) { g.fillStyle = "#3a3038"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
      g.strokeStyle = "#3a2418"; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
    }
    const tot = lines.reduce((s, l) => s + l[1], 0); let y = H * 0.1;
    for (const [txt, sz, col] of lines) {
      const fs = (H * 0.72 * sz) / tot; y += fs;
      g.font = `900 ${fs}px NunitoBlack, DejaVu Sans, sans-serif`; g.textAlign = "center";
      const maxW = W * (o.skull ? 0.7 : 0.88), tw = g.measureText(txt).width, sx = tw > maxW ? maxW / tw : 1;
      g.save(); g.translate(W / 2 + (o.skull ? W * 0.1 : 0), y); g.rotate(U(r, -0.025, 0.025)); g.scale(sx, 1);
      if (!o.chalk) { g.lineWidth = fs * 0.08; g.strokeStyle = "rgba(30,15,10,0.5)"; g.strokeText(txt, 3, 3); }
      g.fillStyle = col; g.fillText(txt, 0, 0);
      if (!o.chalk) for (let i = 0; i < 10; i++) { g.fillStyle = col; g.beginPath(); g.ellipse(U(r, -tw * 0.45, tw * 0.45), U(r, 4, fs * 0.4), 3, U(r, 5, 16), 0, 0, TAU); g.fill(); } // tinta escorrida
      g.restore(); y += fs * 0.14;
    }
    if (o.skull) { // caveirinha pintada à esquerda
      const cx = W * 0.13, cy = H * 0.48, s = H * 0.2; g.fillStyle = "#f4efe2"; g.strokeStyle = "#1e1418"; g.lineWidth = 8;
      g.beginPath(); g.arc(cx, cy - s * 0.2, s, 0, TAU); g.fill(); g.stroke(); g.fillRect(cx - s * 0.55, cy + s * 0.5, s * 1.1, s * 0.6); g.strokeRect(cx - s * 0.55, cy + s * 0.5, s * 1.1, s * 0.6);
      g.fillStyle = "#1e1418"; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(cx + d * s * 0.4, cy - s * 0.2, s * 0.26, s * 0.3, 0, 0, TAU); g.fill(); }
      g.beginPath(); g.moveTo(cx, cy + s * 0.05); g.lineTo(cx - s * 0.12, cy + s * 0.3); g.lineTo(cx + s * 0.12, cy + s * 0.3); g.fill();
    }
    if (o.couve) { // maço de couve a giz
      g.save(); g.translate(W * 0.5, H * 0.8); g.scale(0.72, 0.72); const cx = 0, cy = 20; g.strokeStyle = "#cfe8b0"; g.lineWidth = 6;
      for (let k = 0; k < 7; k++) { const a = -1.3 + k * 0.43; g.fillStyle = k % 2 ? "#5aa06a" : "#3f8a5a"; g.beginPath(); g.ellipse(cx + Math.sin(a) * 70, cy - 40 - Math.cos(a) * 60, 42, 78, a, 0, TAU); g.fill(); g.beginPath(); g.moveTo(cx, cy + 40); g.lineTo(cx + Math.sin(a) * 110, cy - 40 - Math.cos(a) * 110); g.stroke(); }
      g.fillStyle = "#e8d8a0"; g.fillRect(cx - 30, cy + 10, 60, 30); g.restore();
    }
    if (o.mango) { // manga e copo de vitamina desenhados a giz
      const cx = W * 0.5, cy = H * 0.76; g.fillStyle = "#f6a623"; g.beginPath(); g.ellipse(cx - 90, cy, 70, 52, -0.4, 0, TAU); g.fill();
      g.fillStyle = "#e2553a"; g.beginPath(); g.ellipse(cx - 110, cy - 14, 34, 26, -0.4, 0, TAU); g.fill(); g.fillStyle = "#4f9a3c"; g.beginPath(); g.ellipse(cx - 60, cy - 58, 30, 12, 0.5, 0, TAU); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + 40, cy - 70); g.lineTo(cx + 55, cy + 60); g.lineTo(cx + 125, cy + 60); g.lineTo(cx + 140, cy - 70); g.stroke();
      g.fillStyle = "#ffb43a"; g.beginPath(); g.moveTo(cx + 45, cy - 40); g.lineTo(cx + 55, cy + 55); g.lineTo(cx + 125, cy + 55); g.lineTo(cx + 135, cy - 40); g.fill();
    }
  });
const azulejoTex = () => ctex("azulejo", 512, 512, (g) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 64, y = j * 64; g.fillStyle = "#f4f1e6"; g.fillRect(x, y, 64, 64);
    g.strokeStyle = "#2f63a8"; g.lineWidth = 4; g.beginPath(); g.arc(x + 32, y + 32, 16, 0, TAU); g.stroke();
    g.fillStyle = "#2f63a8"; for (const [a, b] of [[0, 0], [64, 0], [0, 64], [64, 64]]) { g.beginPath(); g.arc(x + a, y + b, 12, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(x + 32, y + 32, 5, 0, TAU); g.fill(); g.strokeStyle = "#c9c4b4"; g.lineWidth = 2; g.strokeRect(x, y, 64, 64);
  }
});
const wallTex = (key: string, base: string, barra: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, rad = U(r, 20, 120), gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > 0.5 ? "255,250,235" : "150,120,80"; gr.addColorStop(0, `rgba(${c},0.09)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  const y0 = 1024 * 0.78; g.fillStyle = barra; g.fillRect(0, y0, 1024, 1024 - y0); g.fillStyle = "rgba(40,30,30,0.35)"; g.fillRect(0, y0 - 3, 1024, 6);
  for (let i = 0; i < 30; i++) { const x = r() * 1024, rad = U(r, 20, 60), gr = g.createRadialGradient(x, 1024, 0, x, 1024, rad); gr.addColorStop(0, "rgba(70,45,25,0.3)"); gr.addColorStop(1, "rgba(70,45,25,0)"); g.fillStyle = gr; g.fillRect(x - rad, 1024 - rad, rad * 2, rad); }
});
const awningTex = () => ctex("awning", 512, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4efe2" : "#c8342c"; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 200, 512, 56);
});
const roosterTex = (open: boolean) => ctex("rooster" + open, 512, 512, (g) => {
  const ink = (w: number) => { g.lineWidth = w; g.strokeStyle = "#241726"; g.lineJoin = "round"; g.stroke(); };
  g.clearRect(0, 0, 512, 512);
  for (const x of [235, 275]) { g.beginPath(); g.moveTo(x, 380); g.lineTo(x - 4, 492); ink(7); g.beginPath(); g.moveTo(x - 26, 496); g.lineTo(x + 22, 496); ink(8); }
  for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(170, 300); g.bezierCurveTo(90 - k * 6, 230 - k * 22, 60 - k * 8, 300 - k * 10, 95 + k * 6, 400 - k * 4); g.lineWidth = 26 - k * 3; g.strokeStyle = ["#1f4a3a", "#2c6a50", "#183428", "#3a7a5a", "#1f4a3a"][k]; g.stroke(); }
  g.beginPath(); g.ellipse(250, 330, 105, 72, -0.15, 0, TAU); g.fillStyle = "#b5452a"; g.fill(); ink(9);
  g.beginPath(); g.ellipse(240, 345, 62, 38, -0.2, 0, TAU); g.fillStyle = "#7a2f22"; g.fill();
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(205 + k * 18, 340); g.quadraticCurveTo(225 + k * 18, 372, 250 + k * 18, 366); g.lineWidth = 3; g.strokeStyle = "#4a1a12"; g.stroke(); }
  const hx = open ? 345 : 335, hy = open ? 165 : 190;
  g.beginPath(); g.moveTo(300, 300); g.quadraticCurveTo(hx - 30, 240, hx - 10, hy + 20); g.lineTo(hx + 25, hy + 30); g.quadraticCurveTo(330, 280, 330, 320); g.closePath(); g.fillStyle = "#e28a2a"; g.fill(); ink(8);
  g.beginPath(); g.arc(hx, hy, 34, 0, TAU); g.fillStyle = "#d9602a"; g.fill(); ink(8);
  g.beginPath(); for (let k = 0; k < 4; k++) g.arc(hx - 22 + k * 15, hy - 34 - (k % 2) * 6, 11, Math.PI, 0); g.fillStyle = "#e0262c"; g.fill(); ink(6);
  g.beginPath(); g.ellipse(hx + 22, hy + 38, 10, 16, 0, 0, TAU); g.fillStyle = "#e0262c"; g.fill(); ink(5);
  g.fillStyle = "#f2c230";
  if (open) { g.beginPath(); g.moveTo(hx + 28, hy - 8); g.lineTo(hx + 72, hy - 26); g.lineTo(hx + 34, hy + 2); g.closePath(); g.fill(); ink(5); g.beginPath(); g.moveTo(hx + 30, hy + 8); g.lineTo(hx + 66, hy + 22); g.lineTo(hx + 32, hy + 16); g.closePath(); g.fill(); ink(5); }
  else { g.beginPath(); g.moveTo(hx + 28, hy - 6); g.lineTo(hx + 58, hy + 4); g.lineTo(hx + 28, hy + 12); g.closePath(); g.fill(); ink(5); }
  g.beginPath(); g.arc(hx + 6, hy - 6, 6, 0, TAU); g.fillStyle = "#241726"; g.fill(); g.beginPath(); g.arc(hx + 8, hy - 8, 2, 0, TAU); g.fillStyle = "#fff"; g.fill();
  if (open) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(hx + 60, hy - 6, 40 + k * 26, -0.6, 0.6); g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,0.85)"; g.stroke(); }
});
const clothTex = (col: string, kind: number) => ctex("cloth" + col + kind, 128, 128, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,255,255,0.5)"; if (kind === 0) for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 6, 128); else for (let x = 8; x < 128; x += 20) for (let y = 8; y < 128; y += 20) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
});

// ---------------- céu
const skyMat = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, toneMapped: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 0.2, -1) }, sunCol: { value: new THREE.Color() }, stars: { value: 0 }, moon: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top, hor, low, sunCol, sunDir; uniform float stars, moon; varying vec3 vD;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
    void main(){ vec3 d = normalize(vD); float y = d.y;
      vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y*1.6,0.0,1.0), 0.6)) : mix(hor, low, clamp(-y*6.0,0.0,1.0));
      float s = max(dot(d, normalize(sunDir)), 0.0);
      c += sunCol * (pow(s, 8.0)*0.35 + pow(s, 64.0)*0.6);
      if (moon > 0.5) { c = mix(c, vec3(1.25,1.22,1.1), smoothstep(0.9993, 0.9996, s)); }
      else c += sunCol * smoothstep(0.9990, 0.9994, s) * 2.0;
      if (stars > 0.0 && y > 0.02) { vec3 q = floor(d*420.0); float r = h(q); c += vec3(1.0,0.97,0.9) * step(0.9975, r) * stars * (0.6 + 0.4*h(q+3.1)) * smoothstep(0.02, 0.25, y); }
      gl_FragColor = vec4(c, 1.0); }`,
});

const SKY: Record<YLook, { top: string; hor: string; low: string; sun: string; dir: [number, number, number]; stars: number; moon: number }> = {
  night: { top: "#0b1236", hor: "#2e3a7a", low: "#141a3a", sun: "#9db4ff", dir: [-0.5, 0.55, -0.7], stars: 1, moon: 1 },
  dawn: { top: "#3a5aa8", hor: "#ffb070", low: "#6a4a6a", sun: "#ffb46a", dir: [0.85, 0.08, -0.5], stars: 0, moon: 0 },
  morning: { top: "#3e7fd2", hor: "#cfe2f4", low: "#9ab0c8", sun: "#fff2d0", dir: [0.6, 0.55, -0.6], stars: 0, moon: 0 },
  noon: { top: "#2a68cc", hor: "#e6eef0", low: "#a8b4bc", sun: "#fff6e0", dir: [0.45, 0.85, 0.35], stars: 0, moon: 0 },
};

/** mangueira grande: tronco com galhos, copa de cachos de folha e mangas penduradas pelo cabinho */
const mangoTree = (seed = 3) => {
  const g = new THREE.Group(), bark = lamb({ color: "#6a4a34" }), lt = leafTex("#2f6f2c");
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.4, 10), bark, 0, 1.2, 0));
  const tips: THREE.Vector3[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + rnd(seed + k) * 0.6;
    const tip = new THREE.Vector3(Math.cos(a) * (1.3 + rnd(seed + k * 3) * 0.8), 3.4 + rnd(seed + k * 5), Math.sin(a) * (1.3 + rnd(seed + k * 7) * 0.8));
    const from = new THREE.Vector3(0, 2.2, 0), dir = tip.clone().sub(from), L = dir.length();
    const b = mesh(new THREE.CylinderGeometry(0.06, 0.15, L, 8), bark); b.position.copy(from).addScaledVector(dir, 0.5); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); g.add(b); tips.push(tip);
  }
  const crowns: { p: THREE.Vector3; r: number }[] = [];
  for (let k = 0; k < 22; k++) {
    const t = tips[k % tips.length], p = t.clone().add(new THREE.Vector3((rnd(seed + k * 11) - 0.5) * 1.6, (rnd(seed + k * 13) - 0.3) * 1.3, (rnd(seed + k * 17) - 0.5) * 1.6));
    const r = 0.9 + rnd(seed + k * 19) * 0.6, sh = p.y > 4.6 ? 1.12 : p.y < 3.6 ? 0.78 : 0.95;
    const c = mesh(new THREE.IcosahedronGeometry(r, 2), lamb({ map: rep(lt, 2, 2), color: new THREE.Color(sh, sh, sh) })); c.position.copy(p); c.scale.set(1, 0.8, 1); c.rotation.set(rnd(k) * 3, rnd(k + 1) * 3, 0); g.add(c); crowns.push({ p, r });
  }
  const mangoGeo = new THREE.SphereGeometry(0.075, 12, 10); mangoGeo.scale(0.85, 1.25, 0.8);
  const cols = ["#f6a623", "#f28a2a", "#e85a3a", "#9bbf3a", "#f2c03a"];
  for (let k = 0; k < 80; k++) {
    const c = crowns[k % crowns.length], a = rnd(k * 7 + 1) * TAU, el = -0.25 - rnd(k * 3 + 2) * 0.9;
    const p = c.p.clone().add(new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el) * 0.8, Math.sin(a) * Math.cos(el)).multiplyScalar(c.r * 0.98));
    if (p.y < 2.5) continue;
    g.add(mesh(mangoGeo, lamb({ color: cols[k % cols.length] }), p.x, p.y - 0.1, p.z));
    g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 4), lamb({ color: "#4a5a2a" }), p.x, p.y - 0.01, p.z, false));
  }
  for (let k = 0; k < 9; k++) { const a = rnd(k + 50) * TAU, d = 0.8 + rnd(k + 60) * 2.2; const m = mesh(mangoGeo, lamb({ color: cols[k % 3] }), Math.cos(a) * d, 0.06, Math.sin(a) * d); m.rotation.z = 1.4; g.add(m); }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.8, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#10142a", transparent: true, opacity: 0.25, depthWrite: false }));
  shadow.position.y = 0.015; shadow.layers.set(NOINK); g.add(shadow);
  return g;
};
/** cerca de tronco (mourões e duas varas) */
const railFence = (x0: number, z0: number, x1: number, z1: number) => {
  const g = new THREE.Group(), wood = lamb({ color: "#8a6a4a" }), L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6)), a = Math.atan2(z1 - z0, x1 - x0);
  for (let k = 0; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n; const p = mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.25, 7), wood, x, 0.62, z); p.rotation.z = (rnd(k) - 0.5) * 0.06; g.add(p); }
  for (const y of [0.55, 1.0]) { const r = mesh(new THREE.CylinderGeometry(0.045, 0.045, L, 6), wood, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.order = "YXZ"; r.rotation.y = -a; r.rotation.z = Math.PI / 2; g.add(r); }
  return g;
};
const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; return o; };
const signMat = (t: THREE.Texture, glow = 0.25) => lamb({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: glow });

/** padaria da vila: fachada amarela com toldo listrado, balcão aberto para a rua, vitrine de pão, liquidificador */
const padaria = () => {
  const g = new THREE.Group(), W = 6, H = 3.4, D = 3.2;
  const wall = lamb({ map: wallTex("padWall", "#f2d48a", "#3f8a5a") });
  const front = new THREE.Shape(); front.moveTo(-W / 2, 0); front.lineTo(W / 2, 0); front.lineTo(W / 2, H); front.lineTo(-W / 2, H); front.closePath();
  const hole = new THREE.Path(); hole.moveTo(-1.8, 1.0); hole.lineTo(1.0, 1.0); hole.lineTo(1.0, 2.35); hole.lineTo(-1.8, 2.35); hole.closePath(); front.holes.push(hole);
  const door = new THREE.Path(); door.moveTo(1.5, 0); door.lineTo(2.5, 0); door.lineTo(2.5, 2.2); door.lineTo(1.5, 2.2); door.closePath(); front.holes.push(door);
  const fg = new THREE.ShapeGeometry(front); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + W / 2) / W, uv.getY(i) / H);
  g.add(mesh(fg, wall, 0, 0, 0));
  g.add(mesh(box(W, 2.2, 0.1), lamb({ map: rep(azulejoTex(), W / 0.6, 2.2 / 0.6) }), 0, 1.1, -D), mesh(box(W, H - 2.2, 0.1), wall, 0, 2.2 + (H - 2.2) / 2, -D));
  for (const s of [-1, 1]) g.add(mesh(box(0.12, H, D), wall, (s * W) / 2, H / 2, -D / 2));
  g.add(mesh(box(W + 0.4, 0.14, D + 0.4), lamb({ color: "#e8dcc0" }), 0, H + 0.07, -D / 2));
  g.add(mesh(box(W, 0.05, D), lamb({ color: "#c9b48a" }), 0, 0.02, -D / 2));
  // moldura do vão e soleira
  const trim = lamb({ color: "#f7f4ec" });
  g.add(mesh(box(2.95, 0.1, 0.16), trim, -0.4, 2.4, 0.04), mesh(box(0.1, 1.45, 0.16), trim, -1.85, 1.68, 0.04), mesh(box(0.1, 1.45, 0.16), trim, 1.05, 1.68, 0.04));
  const dr = doorUnit("#3f8a5a"); dr.position.set(2.0, 0, -0.08); g.add(dr);
  // toldo listrado inclinado com franja
  const aw = mesh(box(3.6, 0.04, 1.2), lamb({ map: rep(awningTex(), 2, 1) }), -0.4, 2.7, 0.55); aw.rotation.x = 0.35; g.add(aw);
  for (let k = 0; k < 12; k++) g.add(mesh(new THREE.ConeGeometry(0.15, 0.18, 3), lamb({ color: k % 2 ? "#f4efe2" : "#c8342c" }), -2.05 + k * 0.3, 2.42, 1.12, false));
  g.add(plane(3.2, 0.62, signMat(signTex("padSign", [["PADARIA SÃO JOSÉ", 1, "#7a2a1a"]], { bg: "#f6ecd2", w: 1024, h: 200 })), -0.4, 3.05, 0.08));
  // balcão (madeira + tampo de mármore) logo atrás do vão
  const wood = lamb({ color: "#8a5a34" });
  g.add(mesh(box(2.9, 1.0, 0.55), wood, -0.4, 0.5, -0.35), mesh(box(3.0, 0.06, 0.65), lamb({ color: "#e4ded0" }), -0.4, 1.03, -0.33));
  // vitrine de vidro com pães
  g.add(mesh(box(1.1, 0.45, 0.45), new THREE.MeshLambertMaterial({ color: "#cfe8f0", transparent: true, opacity: 0.22, depthWrite: false }), -1.25, 1.29, -0.33, false));
  const bread = new THREE.SphereGeometry(0.06, 10, 8); bread.scale(1.4, 0.7, 0.9);
  for (let k = 0; k < 18; k++) g.add(mesh(bread, lamb({ color: k % 3 ? "#d99a4a" : "#c07a32" }), -1.7 + (k % 6) * 0.17, 1.1 + Math.floor(k / 6) * 0.12, -0.45 + (k % 2) * 0.12));
  // liquidificador com vitamina de manga
  const bl = new THREE.Group();
  bl.add(mesh(box(0.2, 0.14, 0.2), lamb({ color: "#e8e0d0" }), 0, 0.07, 0), mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), lamb({ color: "#2a2a2a" }), 0, 0.15, 0));
  bl.add(mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.3, 14), new THREE.MeshLambertMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.45 }), 0, 0.31, 0, false));
  bl.add(mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.22, 14), lamb({ color: "#ffae2a", emissive: "#ff8a10", emissiveIntensity: 0.12 }), 0, 0.27, 0, false));
  bl.add(mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 14), lamb({ color: "#2a2a2a" }), 0, 0.47, 0));
  bl.position.set(0.05, 1.06, -0.3); g.add(bl);
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.12, 12), lamb({ color: "#ffae2a" }), 0.32, 1.12, -0.2, false));
  const mango = new THREE.SphereGeometry(0.075, 12, 10); mango.scale(0.85, 1.2, 0.8);
  for (const [x, z, c] of [[0.55, -0.2, "#f6a623"], [0.68, -0.32, "#e85a3a"], [0.62, -0.08, "#f2c03a"]] as [number, number, string][]) { const m = mesh(mango, lamb({ color: c }), x, 1.12, z); m.rotation.z = 1.3; g.add(m); }
  // garrafa de leite com a etiqueta LACTOSE presa por um barbante
  const bt = new THREE.Group();
  bt.add(mesh(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.075, 0.02], [0.075, 0.2], [0.04, 0.27], [0.03, 0.31], [0, 0.31]].map(([x, y]) => new THREE.Vector2(x, y)), 18), lamb({ color: "#fbfaf6" }), 0, 0, 0));
  bt.add(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), lamb({ color: "#2f63a8" }), 0, 0.32, 0));
  bt.add(plane(0.2, 0.11, signMat(signTex("lactoseTag", [["LACTOSE", 1, "#c0302a"]], { bg: "#fbf3dc", w: 512, h: 280 }), 0.35), 0.02, 0.15, 0.09));
  bt.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 4), lamb({ color: "#8a7a5a" }), 0.0, 0.24, 0.075, false));
  bt.position.set(-0.25, 1.06, -0.18); g.add(bt);
  // prateleiras do fundo com cestos de pão, latas e garrafas
  for (const y of [1.35, 1.85]) {
    g.add(mesh(box(W - 0.6, 0.05, 0.35), wood, 0, y, -D + 0.25));
    for (let k = 0; k < 9; k++) { const x = -2.4 + k * 0.6; if (k % 3 === 0) { g.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 12), lamb({ color: "#b07a3a" }), x, y + 0.09, -D + 0.25)); for (let b = 0; b < 4; b++) g.add(mesh(bread, lamb({ color: "#d99a4a" }), x - 0.1 + b * 0.07, y + 0.17, -D + 0.25 + (b % 2) * 0.05)); }
      else g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), lamb({ color: ["#c0392b", "#2f63a8", "#f2c03a", "#3f8a5a"][k % 4] }), x, y + 0.12, -D + 0.25)); }
  }
  // lousa no cavalete do lado de fora
  const easel = new THREE.Group();
  for (const s of [-1, 1]) { const l = mesh(box(0.05, 1.5, 0.05), wood, s * 0.42, 0.72, 0); l.rotation.x = -0.12; easel.add(l); }
  easel.add(plane(0.9, 1.0, signMat(signTex("chalkCouve", [["COUVE", 1.2, "#ffffff"], ["TÁ EM FALTA", 0.8, "#ffd23f"], [" ", 1.1, "#fff"]], { chalk: true, w: 768, h: 860, couve: true }), 0.35), 0, 1.0, 0.05));
  easel.add(mesh(box(0.96, 0.05, 0.08), wood, 0, 0.48, 0.05));
  easel.position.set(2.0, 0, 1.3); easel.rotation.y = -0.3; g.add(easel);
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.5, 12), lamb({ color: "#7a5a3a" }), -2.6, 0.25, 0.6));
  const li = new THREE.PointLight("#ffd29a", 1.4, 0, 2); li.position.set(-0.4, 2.2, -1.4); g.add(li);
  return g;
};

/** casinha simples da vila (cor sortida) */
const villageHouse = (wall: string, barra: string, roofCol: string, seed: number) => {
  const g = new THREE.Group(), w = 4 + rnd(seed) * 1.5, h = 2.7, d = 3.2;
  g.add(mesh(box(w, h, d), lamb({ map: wallTex("vh" + seed, wall, barra) }), 0, h / 2, 0));
  const rise = 1.2, half = d / 2 + 0.3, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half), rm = lamb({ color: roofCol });
  for (const s of [-1, 1]) { const r = mesh(box(w + 0.5, 0.1, slope), rm, 0, h + rise / 2, (s * half) / 2); r.rotation.x = s * ang; g.add(r); }
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise); tri.closePath();
  for (const s of [-1, 1]) { const gm = mesh(new THREE.ShapeGeometry(tri), lamb({ color: wall }), s * (w / 2 + 0.005), h, 0); gm.rotation.y = (s * Math.PI) / 2; g.add(gm); }
  const dr = doorUnit(["#3d7fb8", "#7a3f2a", "#3f8a5a"][seed % 3]); dr.position.set(-w * 0.2, 0, d / 2 + 0.02); g.add(dr);
  const wn = windowUnit(0.7, 0.8, ["#3f8a5a", "#c0392b", "#3d7fb8"][seed % 3]); wn.position.set(w * 0.22, 1.5, d / 2 + 0.03); g.add(wn);
  return g;
};

export class Yard {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight("#ffffff", 3);
  hemi = new THREE.HemisphereLight("#9fb8ff", "#5a4a3a", 1.2);
  porch = new THREE.PointLight("#ffb060", 5, 0, 2);
  skyM: THREE.ShaderMaterial; winGlow: THREE.MeshBasicMaterial; clouds: THREE.Mesh[] = [];
  rooster: THREE.Mesh; roosterMats: THREE.MeshLambertMaterial[]; zoo: Zoo;
  look: YLook = "night";
  /** lugares importantes (coordenadas locais) */
  static HOUSE = { x: 0, z: -7 };
  static TREE = { x: 6.5, z: -1.5 };
  static SIGN = { x: 6.5, y: 1.55, z: -1.12 };
  static POST = { x: 10.6, z: 1.6, top: 1.25 };
  static PAD = { x: -16, z: -2 };
  constructor() {
    const R = this.root;
    R.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), lamb({ map: rep(grassHD(), 120, 120), color: "#d8e8c0" }), 0, 0, 0, false));
    R.add(mesh(new THREE.CircleGeometry(15, 48).rotateX(-Math.PI / 2), lamb({ map: rep(dirtTex(), 6, 6) }), -2, 0.008, -2, false));
    R.add(mesh(new THREE.PlaneGeometry(5, 60).rotateX(-Math.PI / 2), lamb({ map: rep(dirtTex(), 2, 20), color: "#e6d2b0" }), -16, 0.006, 0, false));
    R.add(groundDetail(-30, 30, -30, 20, (x, z) => Math.hypot(x + 2, z + 2) > 14.5 && Math.abs(x + 16) > 3.4, 7, 0.7));
    R.add(landscape({ cx: 0, cz: 0, inner: 34, seed: 5, road: true }));
    this.skyM = skyMat(); const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 48, 24), this.skyM); sky.layers.set(NOINK); sky.renderOrder = -10; R.add(sky);
    for (let k = 0; k < 7; k++) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: cloudHD(k % 3, k % 2 ? CLOUD_DAY : CLOUD_GOLD), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      const a = -1.9 + k * 0.55; c.position.set(Math.sin(a) * 230, 50 + rnd(k) * 40, -Math.cos(a) * 230); c.lookAt(0, 30, 0); c.layers.set(NOINK); this.clouds.push(c); R.add(c);
    }
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 90;
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.03; R.add(this.sun, this.sun.target, this.hemi);
    // a casa do Zé (caiada, barra azul, varanda) com as janelas acesas à noite
    const H = Yard.HOUSE, house = cottage({ w: 8, d: 5, h: 2.8, wall: "#efe6d4", trim: "#f7f4ec", roof: "#b4553a", shutter: "#3d7fb8", door: "#3d7fb8", porch: true, chimney: true });
    house.position.set(H.x, 0, H.z); R.add(house);
    this.winGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.6), toneMapped: false });
    for (const x of [-2.4, 2.4]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.98), this.winGlow); w.position.set(H.x + x, 0.3 + 2.8 * 0.52, H.z + 2.5 + 0.075); w.layers.set(NOINK); R.add(w); }
    const lt = lantern(); lt.position.set(H.x + 1.1, 2.05, H.z + 3.3); R.add(lt); this.porch.position.set(H.x + 1.1, 2.2, H.z + 3.6); R.add(this.porch);
    // mangueira com a placa pregada no tronco
    const T = Yard.TREE, tree = mangoTree(); tree.position.set(T.x, 0, T.z); R.add(tree);
    // cerca de tronco do lado direito, o galo no mourão
    R.add(railFence(9.0, 1.6, 15.4, 1.6), railFence(15.4, 1.6, 15.4, -8), railFence(9.0, 1.6, 9.0, 4.5));
    this.roosterMats = [false, true].map((o) => lamb({ map: roosterTex(o), alphaTest: 0.5, side: THREE.DoubleSide }));
    this.rooster = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66).translate(0, 0.33 - 0.66 * (12 / 512), 0), this.roosterMats[0]);
    this.rooster.position.set(Yard.POST.x, Yard.POST.top, Yard.POST.z); this.rooster.layers.set(NOINK); R.add(this.rooster);
    // quintal: poço, feno, latões, baldes, carrinho, barril, caixotes, sacos, lenha, varal
    const add = (o: THREE.Object3D, x: number, z: number, ry = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); R.add(o); return o; };
    add(well(), -7.5, -1.5, 0.4); add(hayBale(), -6.2, -4.6, 0.2); add(hayBale(), -5.3, -5.1, -0.3);
    for (const [x, z] of [[2.9, -3.6], [3.3, -3.4], [3.1, -3.1]]) add(milkCan(), x, z);
    add(bucket(), -3.4, -3.3); add(bucket("#a8a090"), -6.9, -0.6); add(wheelbarrow(), 4.2, -4.2, -0.6); add(barrel(), -3.9, -3.8); add(crate(0.45), -4.4, -3.6, 0.3); add(sack(), 3.9, -3.3, 0.5);
    for (let k = 0; k < 7; k++) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), lamb({ color: "#7a5a3a" }), 4.6, 0.07 + (k % 3) * 0.12, -4.0 + Math.floor(k / 3) * 0.13 + (k % 3) * 0.02); l.rotation.z = Math.PI / 2; R.add(l); }
    for (const x of [-11, -7.5]) R.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), lamb({ color: "#8a6a4a" }), x, 1.0, -4.0));
    { const c = mesh(new THREE.CylinderGeometry(0.008, 0.008, 3.5, 4), lamb({ color: "#d8d0c0" }), -9.25, 1.9, -4.0, false); c.rotation.z = Math.PI / 2; R.add(c); }
    for (let k = 0; k < 5; k++) { const cl = plane(0.5, 0.65 + (k % 2) * 0.15, lamb({ map: clothTex(["#c0392b", "#3d7fb8", "#f2c03a", "#ffffff", "#3f8a5a"][k], k % 2), side: THREE.DoubleSide }), -10.6 + k * 0.68, 1.55 - (k % 2) * 0.07, -4.0); cl.rotation.y = 0.05 * k; R.add(cl); }
    // vila: padaria na beira da estrada e casinhas coloridas ao fundo
    const pad = padaria(); pad.position.set(Yard.PAD.x, 0, Yard.PAD.z); R.add(pad);
    const VH: [number, number, number, string, string, string][] = [[-24, -14, 0.3, "#f2c0a0", "#c0392b", "#9a4a32"], [-12, -18, -0.1, "#a8d0e8", "#2f63a8", "#a0503a"], [-30, -4, 1.2, "#f6e6a8", "#3f8a5a", "#b4553a"],
      [10, -16, 0.2, "#e8b0c8", "#8a3a6a", "#9a4a32"], [20, -12, -0.4, "#c8e0b0", "#3f8a5a", "#b4553a"], [-22, 10, 2.6, "#f0d8b0", "#7a3f2a", "#a0503a"], [24, -3, -1.3, "#f4efe2", "#2f63a8", "#b4553a"]];
    VH.forEach(([x, z, ry, w, b, r], i) => { const h = villageHouse(w, b, r, i + 1); h.position.set(x, 0, z); h.rotation.y = ry; R.add(h); });
    R.add(detailedTree(-9, -9, 1.2, "#4f9a3c", 1), detailedTree(12, -9, 1.3, "#3f8a34", 2), detailedTree(-13, 7, 1.1, "#4f9a3c", 3), detailedTree(17, 8, 1.4, "#3f8a34", 4), detailedTree(-28, -10, 1.3, "#4f9a3c", 5));
    R.add(picketFence(-12.6, 4, -12.6, -6, 0.9, "#f4efe2"));
    for (const z of [-8, 6]) { R.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), lamb({ color: "#3a3a40" }), -13.4, 1.6, z)); const l = lantern(); l.position.set(-13.4, 3.2, z); R.add(l); }
    this.zoo = new Zoo(R, [{ kind: "hen", x: -2.0, z: 0.4, seed: 1 }, { kind: "henB", x: 3.0, z: 0.95, seed: 2 }, { kind: "chick", x: 3.3, z: 0.7, seed: 3 }, { kind: "chick", x: 3.5, z: 1.0, seed: 4 },
      { kind: "hen", x: -7.6, z: 3.5, seed: 5 }, { kind: "dog", x: -2.6, z: -3.2, seed: 6 }, { kind: "cat", x: 1.6, z: -3.4, seed: 7 }]);
    this.setLook("night");
  }
  setLook(look: YLook) {
    this.look = look; const s = SKY[look], u = this.skyM.uniforms;
    u.top.value.set(s.top); u.hor.value.set(s.hor); u.low.value.set(s.low); u.sunCol.value.set(s.sun); u.sunDir.value.set(...s.dir).normalize(); u.stars.value = s.stars; u.moon.value = s.moon;
    this.sun.position.set(...s.dir).normalize().multiplyScalar(40); this.sun.target.position.set(0, 0, 0);
    this.sun.color.set(look === "night" ? "#8fa6ff" : look === "dawn" ? "#ffb070" : look === "noon" ? "#fff4e0" : "#fff0d8");
    this.sun.intensity = look === "night" ? 1.5 : look === "dawn" ? 2.6 : look === "noon" ? 4.6 : 3.4;
    this.hemi.color.set(look === "night" ? "#3a4a9a" : look === "dawn" ? "#c89ab0" : "#b8d0f4"); this.hemi.groundColor.set(look === "night" ? "#2a2040" : look === "dawn" ? "#6a4a5a" : "#8a7a5a");
    this.hemi.intensity = look === "night" ? 1.2 : look === "dawn" ? 1.6 : look === "noon" ? 1.5 : 2.0;
    this.porch.visible = look === "night"; this.winGlow.color.set(look === "night" ? new THREE.Color(2.2, 1.4, 0.6) : new THREE.Color(0.25, 0.3, 0.42));
    for (const c of this.clouds) { c.visible = look === "morning" || look === "dawn"; (c.material as THREE.MeshBasicMaterial).color.set(look === "dawn" ? "#ffc8a0" : "#ffffff"); }
  }
  /** galo: bico aberto quando `crow`; galinhas e bichos andando */
  update(t: number, cam: THREE.Camera, crow: boolean, tint: [number, number, number]) {
    const m = this.roosterMats[crow ? 1 : 0]; if (this.rooster.material !== m) this.rooster.material = m;
    for (const mm of this.roosterMats) mm.color.setRGB(...tint);
    const p = this.rooster.getWorldPosition(new THREE.Vector3());
    this.rooster.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
    this.zoo.update(t, cam, tint);
  }
}

/** a casa-grande do flashback (grupo próprio): sobrado caiado com alpendre de colunas, janelas azuis, palmeiras,
 *  mangueira e os latões de leite acorrentados com cadeado no terreiro */
export class Fazenda {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight("#fff0d8", 3.2);
  hemi = new THREE.HemisphereLight("#b8d0f4", "#8a7a5a", 2.0);
  static CANS = { x: 1.2, z: 3.2 };
  constructor() {
    const R = this.root;
    R.add(mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), lamb({ map: rep(grassHD(), 100, 100), color: "#d8e0b8" }), 0, 0, 0, false));
    R.add(mesh(new THREE.CircleGeometry(16, 48).rotateX(-Math.PI / 2), lamb({ map: rep(dirtTex(), 6, 6) }), 0, 0.008, 2, false));
    R.add(landscape({ cx: 0, cz: 0, inner: 30, seed: 9 }));
    const sm = skyMat(), s = SKY.morning, u = sm.uniforms; u.top.value.set(s.top); u.hor.value.set(s.hor); u.low.value.set(s.low); u.sunCol.value.set(s.sun); u.sunDir.value.set(...s.dir).normalize();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), sm); sky.layers.set(NOINK); R.add(sky);
    this.sun.position.set(18, 22, 14); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.far = 80; this.sun.shadow.normalBias = 0.03;
    R.add(this.sun, this.sun.target, this.hemi);
    // sobrado: 16 x 7 m, dois andares, telhado de quatro águas, alpendre de colunas embaixo
    const W = 16, D = 7, H = 6.2, z0 = -6, wall = lamb({ map: rep(wallTex("cgWall", "#f4efe2", "#c9b48a"), 2, 1) });
    R.add(mesh(box(W, H, D), wall, 0, H / 2, z0));
    const roofM = lamb({ color: "#a8553a" });
    const rg = new THREE.ConeGeometry(1, 1, 4, 1); rg.rotateY(Math.PI / 4); const roof = mesh(rg, roofM, 0, H + 1.4, z0); roof.scale.set(W * 0.75, 2.8, D * 0.8); R.add(roof);
    R.add(mesh(box(W + 0.5, 0.2, D + 0.5), lamb({ color: "#f7f4ec" }), 0, H, z0));
    for (let k = 0; k < 7; k++) { const x = -W / 2 + 1.4 + k * ((W - 2.8) / 6); const w2 = windowUnit(0.9, 1.4, "#2f63a8"); w2.position.set(x, 4.4, z0 + D / 2 + 0.03); R.add(w2); if (k !== 3) { const w1 = windowUnit(0.9, 1.4, "#2f63a8"); w1.position.set(x, 1.6, z0 + D / 2 + 0.03); R.add(w1); } }
    const dr = doorUnit("#2f63a8"); dr.position.set(0, 0, z0 + D / 2 + 0.03); dr.scale.set(1.5, 1.3, 1); R.add(dr);
    R.add(mesh(box(W, 0.3, 2.4), lamb({ color: "#c9b48a" }), 0, 0.15, z0 + D / 2 + 1.2));
    for (let k = 0; k < 9; k++) R.add(mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.9, 12), lamb({ color: "#f7f4ec" }), -W / 2 + 0.4 + k * ((W - 0.8) / 8), 1.75, z0 + D / 2 + 2.2));
    const pr = mesh(box(W + 0.3, 0.12, 2.8), roofM, 0, 3.3, z0 + D / 2 + 1.3); pr.rotation.x = 0.16; R.add(pr);
    for (let k = 0; k < 3; k++) R.add(mesh(box(3, 0.1, 0.35), lamb({ color: "#c9b48a" }), 0, 0.25 - k * 0.1, z0 + D / 2 + 2.55 + k * 0.32));
    const palm = (x: number, z: number) => {
      const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 11, 10), lamb({ color: "#bdb4a4" }), 0, 5.5, 0));
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, f = mesh(new THREE.PlaneGeometry(0.7, 3.6), lamb({ map: leafTex("#3f7f34"), side: THREE.DoubleSide }), Math.cos(a) * 1.4, 10.8, Math.sin(a) * 1.4); f.rotation.set(0, -a + Math.PI / 2, 0); f.rotateX(1.1); g.add(f); }
      g.position.set(x, 0, z); return g;
    };
    for (const x of [-11, -7, 7, 11]) R.add(palm(x, 0.5));
    const mt = mangoTree(7); mt.position.set(-5, 0, 6); mt.scale.setScalar(0.9); R.add(mt);
    const C = Fazenda.CANS, cans = new THREE.Group();
    for (let k = 0; k < 5; k++) { const c = milkCan(); c.position.set((k - 2) * 0.42, 0.07, (k % 2) * 0.12); c.scale.setScalar(1.3); cans.add(c); }
    const linkG = new THREE.TorusGeometry(0.04, 0.012, 6, 10), steel = lamb({ color: "#4a4a50" });
    for (let k = 0; k < 28; k++) { const l = mesh(linkG, steel, -1.0 + k * 0.074, 0.55 + 0.03 * Math.sin(k * 0.7), 0.27); l.rotation.y = k % 2 ? Math.PI / 2 : 0; cans.add(l); }
    const lock = new THREE.Group(); lock.add(mesh(box(0.16, 0.14, 0.06), lamb({ color: "#d4a63a" }), 0, 0, 0), mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI), steel, 0, 0.07, 0));
    lock.position.set(0.05, 0.47, 0.31); cans.add(lock);
    cans.add(mesh(box(2.4, 0.1, 0.9), lamb({ color: "#8a5a34" }), 0, 0.05, 0.05));
    cans.position.set(C.x, 0, C.z); R.add(cans);
    for (const [x, z] of [[-3.5, 3.5], [4.5, 2.5]]) { const b = barrel(); b.position.set(x, 0, z); R.add(b); }
    R.add(railFence(-14, 9, 14, 9));
  }
}
