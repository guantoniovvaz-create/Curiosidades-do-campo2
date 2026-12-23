// Kit de objetos do "NESSE MUNDO" (agente do cenário): ferramentas de malha, texturas pintadas, céu da noite, chama, lampião de
// querosene, corda de sisal (tubo refeito por quadro), peneira, garrafa de vidro com rolha, fumaça em cartões e placa de tábua.
// Tudo que é transparente, chama, céu ou fumaça vai na camada NOINK (sem contorno preto).
import * as THREE from "three";
import { ctex, rep, beamHD } from "../bridge/paint";
import { NOINK } from "../pisa/ink";

export const TAU = Math.PI * 2;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
export const lamb = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, sombra = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; return o;
};
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const cylG = (a: number, b: number, h: number, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
export const latheG = (p: number[][], s = 28) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(Math.max(a, 0.0005), b)), s);
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const semTinta = <T extends THREE.Object3D>(o: T, ordem?: number) => { o.traverse((c) => { c.layers.set(NOINK); if (ordem !== undefined) c.renderOrder = ordem; }); return o; };
export const madeira = (cor = "#a07848", rx = 1, ry = 1) => lamb({ map: rep(beamHD(), rx, ry), color: cor });
/** névoa da noite: cada cenário liga a sua a cada quadro (a cena é uma só) */
/** a névoa do lugar; fica anotada na raiz porque no 1º quadro o mundo ainda não está na cena (quem aplica sempre é o MundoSaci) */
export const nevoa = (root: THREE.Object3D, f: THREE.FogExp2 | null) => { root.userData.fog = f; let o: THREE.Object3D = root; while (o.parent) o = o.parent; if ((o as THREE.Scene).isScene) (o as THREE.Scene).fog = f; };

// ---------------- texturas
export const brilhoTex = () => ctex("saciBrilho", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.clearRect(0, 0, 128, 128); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** rolo de poeira/fumaça: cacho de bolas macias, claro em cima e escuro embaixo */
/** halo de beirada invisível (a queda é cúbica: somado em luz linear, o brilho comum deixava um disco marcado nas folhas) */
export const haloTex = () => ctex("saciHaloSuave", 256, 256, (g) => { const im = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r2 = ((x - 127.5) ** 2 + (y - 127.5) ** 2) / 127.5 ** 2, i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.pow(Math.max(0, 1 - r2), 5); } g.putImageData(im, 0, 0); });
export const fumoTex = (k: number) => ctex("saciFumo" + k, 256, 256, (g, r) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 15; i++) {
    const a = r() * TAU, d = U(r, 0, 58), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, R = U(r, 34, 62) * (1 - d / 170), v = Math.round(205 + 50 * (1 - y / 256) + U(r, -12, 12));
    const gr = g.createRadialGradient(x - R * 0.2, y - R * 0.25, 0, x, y, R); gr.addColorStop(0, `rgba(${v},${v},${v},0.8)`); gr.addColorStop(0.6, `rgba(${v - 22},${v - 22},${v - 22},0.5)`); gr.addColorStop(1, `rgba(${v - 40},${v - 40},${v - 40},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  }
});
/** folhas soltas: 0 seca ocre, 1 seca ferrugem, 2 verde, 3 folha de bambu, 4 palha */
export const folhaTex = (k: number) => ctex("saciFolha" + k, 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128); g.translate(64, 64); g.rotate(-0.5); g.lineJoin = g.lineCap = "round";
  const cor = ["#e0a63c", "#c8662c", "#6fae3e", "#b9c95a", "#f0d487"][k], esc = ["#a8701e", "#8a3c18", "#3f7a28", "#7c8c30", "#b48c3c"][k];
  if (k === 4) { g.lineWidth = 17; g.strokeStyle = "#4a3418"; g.beginPath(); g.moveTo(-52, 6); g.quadraticCurveTo(0, -10, 52, 4); g.stroke(); g.lineWidth = 9; g.strokeStyle = cor; g.stroke(); return; }
  const W = k === 3 ? 15 : 30;
  g.beginPath(); g.moveTo(-54, 0); g.quadraticCurveTo(-10, -W * 1.5, 54, 0); g.quadraticCurveTo(-10, W * 1.5, -54, 0); g.closePath();
  g.fillStyle = cor; g.fill(); g.lineWidth = 6; g.strokeStyle = "#3a2414"; g.stroke();
  g.lineWidth = 4; g.strokeStyle = esc; g.beginPath(); g.moveTo(-50, 0); g.lineTo(48, 0); g.stroke();
  if (k !== 3) for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 12, -14); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 12, 14); g.stroke(); }
});
const cordaTex = () => ctex("saciCorda", 128, 128, (g, r) => {
  g.fillStyle = "#d8b272"; g.fillRect(0, 0, 128, 128);
  for (let k = -1; k < 5; k++) { g.lineWidth = 9; g.strokeStyle = "#7a5626"; g.beginPath(); g.moveTo(-10, k * 42.67 + 60); g.lineTo(138, k * 42.67 - 25); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#f2d79c"; g.beginPath(); g.moveTo(-10, k * 42.67 + 42); g.lineTo(138, k * 42.67 - 43); g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = r() * 128, y = r() * 128; g.strokeStyle = r() > 0.5 ? "rgba(90,60,25,0.4)" : "rgba(255,240,200,0.45)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 5); g.stroke(); }
});
export const tramaTex = () => ctex("saciTrama", 512, 512, (g, r) => { // taquara clara trançada: uma por cima, outra por baixo, com sombra no encontro
  g.fillStyle = "#6e4f2c"; g.fillRect(0, 0, 512, 512); const n = 14, s = 512 / n, p = 4.5;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const h = (i + j) % 2 === 0, x = i * s, y = j * s, v = Math.floor(U(r, -9, 9)), W = s - 2 * p;
    g.save(); g.translate(x + s / 2, y + s / 2); if (!h) g.rotate(Math.PI / 2);
    g.fillStyle = h ? `rgb(${246 + v},${231 + v},${190 + v})` : `rgb(${228 + v},${206 + v},${156 + v})`; g.fillRect(-s / 2, -W / 2, s, W);
    g.fillStyle = "rgba(255,252,232,0.75)"; g.fillRect(-s / 2, -W / 2 + 3, s, 5); g.fillStyle = "rgba(150,112,58,0.35)"; g.fillRect(-s / 2, W / 2 - 7, s, 5);
    const gr = g.createLinearGradient(-s / 2, 0, s / 2, 0); gr.addColorStop(0, "rgba(96,64,28,0.6)"); gr.addColorStop(0.2, "rgba(96,64,28,0)"); gr.addColorStop(0.8, "rgba(96,64,28,0)"); gr.addColorStop(1, "rgba(96,64,28,0.6)"); g.fillStyle = gr; g.fillRect(-s / 2, -W / 2, s, W);
    g.strokeStyle = "rgba(74,48,22,0.95)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-s / 2, -W / 2); g.lineTo(s / 2, -W / 2); g.moveTo(-s / 2, W / 2); g.lineTo(s / 2, W / 2); g.stroke(); g.restore();
  }
});
/** placa de tábua: letra inteira, centrada, com folga dos lados */
export const placaTex = (key: string, txt: string, o: { w?: number; h?: number; bg?: string; cor?: string } = {}) => ctex("saciPlaca" + key, o.w ?? 1024, o.h ?? 256, (g, r) => {
  const W = o.w ?? 1024, H = o.h ?? 256; g.fillStyle = o.bg ?? "#c79a5e"; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 2; k++) { g.fillStyle = k ? "rgba(0,0,0,0.08)" : "rgba(255,240,210,0.10)"; g.fillRect(0, (k * H) / 2, W, H / 2); }
  for (let i = 0; i < 60; i++) { const y = r() * H, x = r() * W; g.strokeStyle = r() > 0.5 ? "rgba(90,55,25,0.3)" : "rgba(255,235,195,0.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + U(r, -5, 5), x + U(r, 90, 220), y); g.stroke(); }
  g.fillStyle = "rgba(50,28,14,0.7)"; g.fillRect(0, H / 2 - 2, W, 4); g.strokeStyle = "#3a2214"; g.lineWidth = H * 0.05; g.strokeRect(H * 0.025, H * 0.025, W - H * 0.05, H - H * 0.05);
  for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { g.fillStyle = "#2a2028"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
  const fs = H * 0.6; g.font = `900 ${fs}px NunitoBlack, DejaVu Sans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  const tw = g.measureText(txt).width, sx = Math.min(1, (W * 0.84) / tw); g.save(); g.translate(W / 2, H * 0.53); g.scale(sx, 1); g.lineJoin = "round";
  g.lineWidth = fs * 0.16; g.strokeStyle = "#3a1c10"; g.strokeText(txt, 0, 0); g.fillStyle = o.cor ?? "#fff3d2"; g.fillText(txt, 0, 0); g.restore();
});
export const terraTex = () => ctex("saciTerra", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8926a"; g.fillRect(0, 0, 1024, 1024);
  const wrap = (x: number, y: number, R: number, f: (x: number, y: number) => void) => { for (const dx of [0, 1024, -1024]) for (const dy of [0, 1024, -1024]) if (x + dx > -R && x + dx < 1024 + R && y + dy > -R && y + dy < 1024 + R) f(x + dx, y + dy); };
  for (let i = 0; i < 420; i++) { const R = U(r, 14, 90), c = r() > 0.5 ? "222,186,140" : "122,86,60"; wrap(r() * 1024, r() * 1024, R, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${c},0.17)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); }); }
  for (let i = 0; i < 1500; i++) { const a = U(r, 1, 4), b = U(r, 1, 3), f = r() > 0.5 ? "rgba(88,58,40,0.5)" : "rgba(240,218,186,0.5)"; wrap(r() * 1024, r() * 1024, 5, (x, y) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }); }
  for (let i = 0; i < 110; i++) { const a = r() * TAU, L = U(r, 6, 15); wrap(r() * 1024, r() * 1024, 44, (x, y) => { g.strokeStyle = "rgba(226,192,128,0.42)"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }); } // fiapos de palha
});

// ---------------- céu da noite (domo em shader): degradê azul, estrelas em dois tamanhos, lua com halo, nuvens finas
export const ceuNoite = (o: { top?: string; hor?: string; low?: string; lua?: [number, number, number]; tam?: number; R?: number } = {}) => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
    uniforms: { top: { value: new THREE.Color(o.top ?? "#0c1a55") }, hor: { value: new THREE.Color(o.hor ?? "#4a66c4") }, low: { value: new THREE.Color(o.low ?? "#1c2658") }, lua: { value: new THREE.Vector3(...(o.lua ?? [0.16, 0.32, -1])).normalize() }, tam: { value: Math.cos(o.tam ?? 0.055) }, uT: { value: 0 }, uNu: { value: 1 } },
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `uniform vec3 top, hor, low, lua; uniform float tam, uT, uNu; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y); }
      void main(){ vec3 d = normalize(vD); float y = d.y;
        vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y*1.7,0.0,1.0), 0.65)) : mix(hor, low, clamp(-y*5.0,0.0,1.0));
        float s = max(dot(d, lua), 0.0);
        c += vec3(0.30,0.40,0.75)*(pow(s,10.0)*0.35 + pow(s,120.0)*0.8);
        if (y > 0.015) { for (int k=0;k<2;k++){ float q = k==0 ? 300.0 : 130.0; vec3 g3 = floor(d*q); float r = h(g3+float(k)*7.0); vec3 f = fract(d*q)-0.5; float w = smoothstep(0.42,0.05,length(f));
          c += vec3(1.0,0.97,0.88)*step(k==0?0.985:0.992, r)*w*(k==0?0.8:1.25)*(0.7+0.3*sin(uT*3.0+r*900.0))*smoothstep(0.02,0.22,y); } }
        vec2 cu = vec2(atan(d.x,-d.z)*3.0, y*13.0); float n = vn(cu+vec2(uT*0.02,0.))*0.6+vn(cu*2.3+4.0)*0.4; c = mix(c, vec3(0.36,0.45,0.80), smoothstep(0.58,0.82,n)*0.42*uNu*smoothstep(0.02,0.14,y)*(1.0-smoothstep(0.45,0.8,y)));
        float a = smoothstep(tam-0.00012, tam+0.00010, s); vec3 e = (d-lua)*40.0; float cr = vn(e.xy*1.4+3.0); c = mix(c, vec3(1.28,1.24,1.08)*(0.86+0.18*smoothstep(0.35,0.6,cr)), a);
        gl_FragColor = vec4(c,1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(o.R ?? 320, 48, 24), m); s.layers.set(NOINK); s.renderOrder = -10; s.frustumCulled = false; return s;
};

// ---------------- chama + halo e lampião de querosene
const chamaTex = () => ctex("saciChama", 128, 256, (g) => { // três gotas de ponta fina, uma dentro da outra
  g.clearRect(0, 0, 128, 256); g.globalCompositeOperation = "source-over";
  for (const [k, cor, bl] of [[1, "rgba(255,96,16,0.85)", 7], [0.7, "rgba(255,180,56,0.95)", 5], [0.4, "rgba(255,248,214,1)", 4]] as [number, string, number][]) { g.save(); g.filter = `blur(${bl}px)`; g.translate(64, 240); g.scale(k, k); g.fillStyle = cor; g.beginPath(); g.moveTo(6, -228); g.bezierCurveTo(10, -160, 52, -120, 46, -52); g.bezierCurveTo(42, -10, 22, 0, 0, 0); g.bezierCurveTo(-24, 0, -46, -14, -46, -56); g.bezierCurveTo(-46, -100, -6, -150, 6, -228); g.fill(); g.restore(); }
});
const _q = new THREE.Quaternion();
/** vira a malha para a câmera mesmo dentro de grupo girado */
export const encara = (m: THREE.Object3D, cam: THREE.Camera) => { if (m.parent) { m.parent.updateWorldMatrix(true, false); m.parent.getWorldQuaternion(_q); m.quaternion.copy(_q.invert()).multiply(cam.quaternion); } else m.quaternion.copy(cam.quaternion); };
export class Chama {
  g = new THREE.Group(); f: THREE.Mesh; halo: THREE.Mesh; base: number;
  constructor(tam = 1, cor = "#ffb050", halo = 0.45, haloTam = 0.42) {
    this.f = new THREE.Mesh(new THREE.PlaneGeometry(0.05 * tam, 0.1 * tam), new THREE.MeshBasicMaterial({ map: chamaTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, color: new THREE.Color(2.2, 1.9, 1.5) }));
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(haloTam * tam, haloTam * tam), new THREE.MeshBasicMaterial({ map: brilhoTex(), color: cor, transparent: true, opacity: halo, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
    this.base = halo; for (const m of [this.f, this.halo]) { m.position.y = 0.04 * tam; m.layers.set(NOINK); m.renderOrder = 2; this.g.add(m); }
  }
  update(t: number, cam: THREE.Camera, s = 1, forca = 1) {
    const k = (1 + 0.12 * Math.sin(t * 23 + s) + 0.08 * Math.sin(t * 37 + s * 2)) * forca; this.f.scale.set(Math.max(0.01, k), Math.max(0.01, k * (1 + 0.1 * Math.sin(t * 17 + s))), 1);
    (this.halo.material as THREE.MeshBasicMaterial).opacity = this.base * k; encara(this.f, cam); encara(this.halo, cam); return k;
  }
}
/** lampião de querosene: origem no gancho de cima (balança por ela); altura 0,36 m */
export const lampiao = (aceso = true) => {
  const g = new THREE.Group(), met = lamb({ color: "#c0492e" }), esc = lamb({ color: "#4a3a3a" }), vid = new THREE.MeshBasicMaterial({ color: aceso ? new THREE.Color(1.5, 0.95, 0.38) : new THREE.Color(0.55, 0.62, 0.66), transparent: true, opacity: aceso ? 0.5 : 0.3, depthWrite: false, toneMapped: false });
  g.add(mesh(latheG([[0, 0], [0.085, 0], [0.09, 0.02], [0.085, 0.055], [0.05, 0.07], [0.045, 0.085], [0, 0.085]], 18), met, 0, -0.36, 0), mesh(latheG([[0.05, 0], [0.055, 0.012], [0.028, 0.045], [0.03, 0.07], [0, 0.075]], 18), met, 0, -0.13, 0));
  g.add(semTinta(mesh(latheG([[0.04, 0], [0.062, 0.05], [0.058, 0.1], [0.04, 0.145]], 18), vid, 0, -0.275, 0, false), 2));
  for (const s of [-1, 1]) { g.add(mesh(cylG(0.006, 0.006, 0.2, 6), esc, s * 0.083, -0.23, 0)); }
  const alca = mesh(new THREE.TorusGeometry(0.083, 0.005, 6, 20, Math.PI), esc, 0, -0.135, 0); alca.scale.y = 1.6; g.add(alca);
  let ch: Chama | null = null; if (aceso) { ch = new Chama(1.0, "#ffa948", 0.55, 1.1); ch.g.position.y = -0.255; g.add(ch.g); }
  return { g, ch };
};

// ---------------- corda de sisal: tubo refeito a cada quadro a partir de uma curva u -> ponto
export class Corda {
  m: THREE.Mesh; private geo = new THREE.BufferGeometry(); private P: THREE.Vector3[] = [];
  constructor(private N = 500, public raio = 0.026, private K = 8) {
    const n = (N + 1) * (K + 1); for (const [k, s] of [["position", 3], ["normal", 3], ["uv", 2]] as const) this.geo.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(n * s), s));
    const ix: number[] = []; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } this.geo.setIndex(ix);
    for (let i = 0; i <= N; i++) this.P.push(new THREE.Vector3());
    this.m = new THREE.Mesh(this.geo, lamb({ map: cordaTex(), emissive: "#ffffff", emissiveMap: cordaTex(), emissiveIntensity: 0.1 })); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false;
  }
  set(f: (u: number, out: THREE.Vector3) => void) {
    const { N, K, P } = this, pos = this.geo.attributes.position as THREE.BufferAttribute, nor = this.geo.attributes.normal as THREE.BufferAttribute, uv = this.geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i <= N; i++) f(i / N, P[i]);
    const T = new THREE.Vector3(), n = new THREE.Vector3(0, 1, 0), b = new THREE.Vector3(), d = new THREE.Vector3(); let L = 0;
    for (let i = 0; i <= N; i++) {
      T.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-12) T.set(1, 0, 0); T.normalize();
      n.addScaledVector(T, -n.dot(T)); if (n.lengthSq() < 1e-6) n.set(T.y, -T.x, 0.01).addScaledVector(T, -(T.y * T.y - T.x * T.y)); n.normalize(); b.crossVectors(T, n);
      if (i) L += P[i].distanceTo(P[i - 1]);
      const fim = i < 2 || i > N - 2 ? (i === 0 || i === N ? 0.2 : 0.8) : 1;
      for (let j = 0; j <= K; j++) { const a = (j / K) * TAU, r = this.raio * fim * (1 + 0.1 * Math.cos(3 * a - L * 55)); d.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); const k = i * (K + 1) + j;
        nor.setXYZ(k, d.x, d.y, d.z); pos.setXYZ(k, P[i].x + d.x * r, P[i].y + d.y * r, P[i].z + d.z * r); uv.setXY(k, L / 0.11, j / K); }
    }
    pos.needsUpdate = nor.needsUpdate = uv.needsUpdate = true;
  }
}

// ---------------- peneira de taquara: boca para +y, aro de -0,05 a +0,05, fundo trançado em -0,04
export const peneira = (R = 0.34) => {
  const g = new THREE.Group(), bt = rep(beamHD(), 6, 0.4), aro = lamb({ map: bt, color: "#5c5a5c", side: THREE.DoubleSide, emissive: "#f0cf96", emissiveMap: bt, emissiveIntensity: 0.62 }), esc = lamb({ color: "#4a3c30", emissive: "#a8743c", emissiveIntensity: 0.42 }); // pouca tinta e luz própria: o lampião a um palmo pintava tudo de laranja
  g.add(mesh(new THREE.CylinderGeometry(R, R, 0.1, 44, 1, true), aro), mesh(new THREE.CylinderGeometry(R * 0.955, R * 0.955, 0.1, 44, 1, true), aro));
  for (const [y, r] of [[0.05, 0.014], [-0.046, 0.012], [0.0, 0.007]]) g.add(mesh(new THREE.TorusGeometry(R * 0.985, r, 8, 48).rotateX(Math.PI / 2), y === 0 ? esc : aro, 0, y, 0));
  const tr = tramaTex(), f = mesh(new THREE.CircleGeometry(R * 0.97, 44).rotateX(-Math.PI / 2), lamb({ map: tr, color: "#4e525c", side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tr, emissiveIntensity: 0.5 }), 0, -0.04, 0); f.layers.set(NOINK); g.add(f);
  for (let k = 0; k < 2; k++) { const c = mesh(cylG(0.0042, 0.0042, R * 1.9, 6), aro, 0, -0.05, 0); c.rotation.set(0, (k / 2 + 0.12) * Math.PI, 0); c.rotateZ(Math.PI / 2); g.add(c); }
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, c = mesh(box(0.02, 0.11, 0.012), esc, Math.cos(a) * R * 1.01, 0, Math.sin(a) * R * 1.01); c.rotation.y = -a + Math.PI / 2; g.add(c); } // amarrilhos
  return g;
};

// ---------------- vidro: contorno a tinta fino, borda clara (fresnel) e corpo quase invisível
export const vidroMat = (cor = "#bfe8d8", o: { base?: number; borda?: number; tinta?: number; /** quanto maior, mais o brilho se junta no contorno */ pot?: number; /** largura do traço escuro (1 = fio) */ fio?: number } = {}) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, side: THREE.FrontSide,
  uniforms: { uCor: { value: new THREE.Color(cor) }, uBase: { value: o.base ?? 0.05 }, uBorda: { value: o.borda ?? 0.6 }, uTinta: { value: o.tinta ?? 0.85 }, uPot: { value: o.pot ?? 2.2 }, uFio: { value: o.fio ?? 1 }, uQuente: { value: 0 }, uLuz: { value: new THREE.Vector3(0, 0.3, 0) } },
  vertexShader: "varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix*mv; }",
  fragmentShader: `uniform vec3 uCor, uLuz; uniform float uBase, uBorda, uTinta, uQuente, uPot, uFio; varying vec3 vN, vV, vP;
    void main(){ float nv = abs(dot(normalize(vN), normalize(vV))); float bor = pow(1.0-nv, uPot), tin = 1.0-smoothstep(0.10*uFio, 0.17*uFio, nv);
      float q = uQuente/(0.5+3.0*dot(vP-uLuz, vP-uLuz)); vec3 c = uCor + vec3(1.0,0.55,0.2)*q*(0.08+bor); float a = uBase + uBorda*bor*(1.0+q*0.6);
      c = mix(c, vec3(0.03,0.07,0.09), tin*uTinta); a = mix(min(a,0.75), 0.92, tin*uTinta); gl_FragColor = vec4(c, a); #include <colorspace_fragment> }`.replace(" #include", "\n#include").replace("> }", ">\n}"),
});
/** perfil da garrafa em unidades do cenário `garrafa` (raio 0,42; ombro 1,3; gargalo até 1,62) */
export const PERFIL_GARRAFA: number[][] = [[0, 0.02], [0.34, 0.0], [0.4, 0.03], [0.42, 0.09], [0.42, 0.5], [0.42, 1.0], [0.41, 1.06], [0.36, 1.16], [0.27, 1.24], [0.18, 1.3], [0.135, 1.36], [0.13, 1.44], [0.13, 1.54], [0.155, 1.55], [0.16, 1.59], [0.15, 1.62], [0.115, 1.62]];

// ---------------- rolos de fumaça/poeira em cartão
export class Nuvem {
  ms: THREE.Mesh[] = []; private n = 0;
  constructor(parent: THREE.Object3D, qtd: number, ordem = 3, soma = false) {
    const g = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < qtd; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: fumoTex(i % 3), transparent: true, depthWrite: false, fog: false, blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending })); m.layers.set(NOINK); m.userData.veu = !soma; m.renderOrder = ordem; m.visible = false; this.ms.push(m); parent.add(m); }
  }
  inicio() { this.n = 0; }
  poe(x: number, y: number, z: number, s: number, op: number, giro: number, cor: string | THREE.Color, cam: THREE.Camera) {
    const m = this.ms[this.n++]; if (!m) return; m.visible = op > 0.004 && s > 0; m.position.set(x, y, z); m.scale.set(s, s, 1); m.quaternion.copy(cam.quaternion); m.rotateZ(giro);
    const mt = m.material as THREE.MeshBasicMaterial; mt.opacity = Math.min(1, op); mt.color.set(cor);
  }
  fim() { for (let i = this.n; i < this.ms.length; i++) this.ms[i].visible = false; }
}
export const garrafinha = () => { // garrafa pequena de verdade (0,30 m), em pé, com o vidro do cenário `garrafa`
  const g = new THREE.Group(), corpo = new THREE.Mesh(latheG(PERFIL_GARRAFA, 28), vidroMat("#cdf4e6", { base: 0.16, borda: 0.8, tinta: 1, fio: 2.3 })); corpo.renderOrder = 4; corpo.layers.set(NOINK); g.add(corpo);
  const fundo = new THREE.Mesh(latheG(PERFIL_GARRAFA, 28), new THREE.MeshBasicMaterial({ color: "#5a9a8a", transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false })); fundo.layers.set(NOINK); fundo.renderOrder = 2; g.add(fundo);
  for (const [a, w] of [[1.0, 0.1], [1.35, 0.045]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.72, 6, 1, true, a, w * 2.4), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })); b.position.y = 0.55; b.layers.set(NOINK); b.renderOrder = 5; g.add(b); }
  const foco = new THREE.Mesh(latheG(PERFIL_GARRAFA, 28), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true })); foco.renderOrder = 60; g.add(foco); // só profundidade, NA camada da tinta: mantém o vidro em foco e dá a ele o contorno preto
  g.scale.set(0.165, 0.185, 0.165); return g;
};
