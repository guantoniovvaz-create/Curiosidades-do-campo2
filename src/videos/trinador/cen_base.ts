// KIT DO LARANJAL (agente do cenário): o que pomar, barrilão, galpão e soja têm em comum.
//   pintaFolha / folhaTex2 / cachoTex   folha de laranjeira: verde cheia, ou AMARELA COM A NERVURA VERDE (falta de zinco e manganês), com o cabinho de asa do citros
//   folhaMat / folhas                   folha solta instanciada, com vento e luz de cima
//   ripaTex / madeira2                  tábua de barril (6 tábuas lado a lado no mesmo desenho) · chaoMat  terra + capim misturados por máscara, sem emenda
//   Paisagem                            céu, nuvem, serra, morro: horizonte sempre cheio · Pancada (nuvem de poeira curta)
// Tudo com semente fixa: cada quadro é desenhado sozinho, em navegadores diferentes, e sai igual.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cloudHD, jit } from "../bridge/paint";
import { Ceu, NOINK, Pt, TAU, U, VENTO, ao, balanca, bolota, box, brilhoTex, capim, chaoTex, ctex, cylG, encara, fbm, fumoTex, haloTex, instancia, lamb, latheG, matoTex, mesh, rep, rnd, serra } from "../mundoBoi/pedra";
import { V3, cl, mix, ss } from "./contrato";

export { Ceu, NOINK, TAU, U, VENTO, ao, balanca, bolota, box, brilhoTex, capim, chaoTex, ctex, cylG, encara, fbm, fumoTex, haloTex, instancia, jit, lamb, latheG, matoTex, mergeGeometries, mesh, rep, rnd, serra };
export type { Pt };
export type G2 = CanvasRenderingContext2D;
export const SEM = <T extends THREE.Object3D>(o: T, ordem?: number): T => { o.traverse((c) => { c.layers.set(NOINK); if (ordem !== undefined) c.renderOrder = ordem; }); return o; };

// ---------------- folha de laranjeira
/** meia largura da folha (0..1) ao longo do comprimento */
const hw = (u: number) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.86))), 0.74);
/** folha com a ponta para +x; (x, y) = onde o cabinho encontra a lâmina. `doente` 0 = verde cheia, 1 = amarela com a nervura verde */
export const pintaFolha = (g: G2, x: number, y: number, a: number, L: number, W: number, doente: number, o: { tr?: number; nv?: number; tom?: number; cabo?: boolean; rede?: boolean } = {}) => {
  const tr = o.tr ?? 3, nv = o.nv ?? 6, tom = o.tom ?? 0, D = doente > 0.5;
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = g.lineCap = "round";
  const contorno = () => { g.beginPath(); g.moveTo(0, 0); for (let i = 1; i <= 44; i++) { const u = i / 44; g.lineTo(L * u, -W * hw(u) * (1 + 0.012 * Math.sin(u * 60))); } for (let i = 43; i >= 0; i--) { const u = i / 44; g.lineTo(L * u, W * hw(u) * (1 + 0.012 * Math.sin(u * 60 + 2))); } g.closePath(); };
  if (o.cabo !== false) { g.strokeStyle = "#1c2a14"; g.lineWidth = tr * 2.6; g.beginPath(); g.moveTo(-L * 0.14, 0); g.lineTo(0, 0); g.stroke(); g.fillStyle = "#1c2a14"; g.beginPath(); g.ellipse(-L * 0.055, 0, L * 0.055, W * 0.17 + tr * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = D ? "#a8b83c" : "#4c9a3c"; g.beginPath(); g.ellipse(-L * 0.055, 0, L * 0.045, W * 0.17, 0, 0, TAU); g.fill(); g.strokeStyle = D ? "#5f9a34" : "#7cbc50"; g.lineWidth = tr * 1.3; g.beginPath(); g.moveTo(-L * 0.14, 0); g.lineTo(0, 0); g.stroke(); }
  contorno(); const q = g.createLinearGradient(0, 0, L, 0);
  if (D) { const c = [["#f2d32c", "#ffe64e", "#fff07e"], ["#eccb26", "#fbdd40", "#ffea68"], ["#e6cf3a", "#f7e25a", "#fdee86"]][Math.floor(tom * 2.99)]; q.addColorStop(0, c[0]); q.addColorStop(0.45, c[1]); q.addColorStop(1, c[2]); }
  else { const c = [["#1f6a2c", "#2f8a36"], ["#286f2c", "#3c9a3a"], ["#1b5c2a", "#2a7c34"]][Math.floor(tom * 2.99)]; q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); }
  g.fillStyle = q; g.fill(); g.save(); contorno(); g.clip();
  g.fillStyle = D ? "rgba(214,150,16,0.20)" : "rgba(4,30,26,0.24)"; g.fillRect(0, 0, L, W * 1.1);
  // nervuras: do meio para a beira, curvadas para a ponta
  const veia = (w: number, cor: string) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(-2, 0); g.lineTo(L * 0.965, 0); g.stroke(); g.lineWidth = w * 0.62; for (let i = 0; i < nv; i++) { const u = 0.05 + (0.8 * i) / nv; for (const s of [-1, 1]) { const u2 = Math.min(0.97, u + 0.2 + 0.03 * Math.sin(i * 2.3 + s)), e = W * hw(u2) * 0.93; g.beginPath(); g.moveTo(L * u, 0); g.quadraticCurveTo(L * (u + 0.075), s * e * 0.62, L * u2, s * e); g.stroke(); } } };
  if (D) {
    if (o.rede) { g.strokeStyle = "rgba(150,170,40,0.30)"; g.lineWidth = tr * 0.36; for (let i = 0; i < nv * 5; i++) { const u = 0.08 + (0.84 * i) / (nv * 5); for (const s of [-1, 1]) { const e = W * hw(u) * 0.9; g.beginPath(); g.moveTo(L * u, s * e * 0.12); g.bezierCurveTo(L * (u + 0.03), s * e * 0.4, L * (u - 0.03), s * e * 0.6, L * (u + 0.02), s * e); g.stroke(); } } }
    const f = o.rede ? 0.62 : 0.9; veia(W * 0.30 * f, "rgba(126,178,46,0.28)"); veia(W * 0.19 * f, "rgba(86,152,40,0.50)"); veia(W * 0.10 * f, "#2f7f2c"); veia(W * 0.03, "rgba(150,206,96,0.75)");
  } else { veia(W * 0.085, "rgba(12,56,26,0.55)"); veia(W * 0.05, "rgba(166,218,104,0.85)"); g.fillStyle = "rgba(236,255,206,0.24)"; g.beginPath(); g.ellipse(L * 0.45, -W * 0.46, L * 0.25, W * 0.15, -0.06, 0, TAU); g.fill(); }
  g.restore(); contorno(); g.lineWidth = tr; g.strokeStyle = "#1c2a14"; g.stroke(); g.restore();
};
/** uma folha sozinha, deitada: cabinho na esquerda, ponta na direita (u 0..1), proporção 2:1 */
export const folhaTex2 = (doente: boolean, k = 0, S = 256) => ctex(`triFolha${doente ? "D" : "V"}${k}_${S}`, S, S / 2, (g) => { g.clearRect(0, 0, S, S / 2); pintaFolha(g, S * 0.135, S / 4, 0, S * 0.845, S * 0.205, doente ? 1 : 0, { tr: S > 600 ? S * 0.007 : S * 0.0135, nv: S > 600 ? 9 : 6, tom: k / 2.4, rede: S > 600 }); });
/** cacho de folhas para as laranjeiras de trás */
export const cachoTex = (doente: boolean, k: number) => ctex(`triCacho${doente ? "D" : "V"}${k}`, 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + U(r, -0.3, 0.3); g.strokeStyle = "#3a2c1c"; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 256); g.quadraticCurveTo(256 + Math.cos(a + 0.4) * 90, 256 + Math.sin(a + 0.4) * 90, 256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); g.stroke(); }
  const n = doente ? 74 : 118; for (let i = 0; i < n; i++) { const q = i / n, R = mix(196, 14, Math.pow(q, 0.8)) * U(r, 0.75, 1), a = r() * TAU, l = U(r, 66, 96), x = 256 + Math.cos(a) * R, y = 256 + Math.sin(a) * R, d = Math.max(0, R + l - 250); pintaFolha(g, x - Math.cos(a) * d, y - Math.sin(a) * d, a + U(r, -0.75, 0.75), l, l * 0.25, doente ? (r() > 0.14 ? 1 : 0) : 0, { tr: 3, nv: 4, tom: r(), cabo: false }); if (!doente && r() > 0.4) { g.fillStyle = `rgba(6,40,24,${0.28 * (1 - q)})`; g.fill(); } }
});
/** copa vista de longe: folhinhas miúdas (e laranja, quando está sadia) */
export const copaTex = (doente: boolean) => ctex(`triCopa${doente ? "D" : "V"}`, 512, 512, (g, r) => {
  const cs = doente ? ["#d8c238", "#e9d64e", "#c2b83a", "#a8b040", "#f4e468", "#8f9c38"] : ["#2c7c34", "#3a9440", "#226a2e", "#4aa848", "#5fbc50", "#1e5c2a"]; g.fillStyle = doente ? "#8c8a2c" : "#1d5428"; g.fillRect(0, 0, 512, 512);
  const T = (x: number, y: number, m: number, f: (x: number, y: number) => void) => { for (const a of [0, 512, -512]) for (const b of [0, 512, -512]) if (x + a > -m && x + a < 512 + m && y + b > -m && y + b < 512 + m) f(x + a, y + b); };
  for (let i = 0; i < 1250; i++) { const s = U(r, 8, 17), a = r() * TAU, c = cs[Math.floor(r() * cs.length)]; T(r() * 512, r() * 512, 20, (x, y) => { g.fillStyle = "rgba(20,34,12,0.42)"; g.beginPath(); g.ellipse(x + 2, y + 3, s, s * 0.45, a, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s, s * 0.42, a, 0, TAU); g.fill(); if (doente) { g.strokeStyle = "rgba(70,130,40,0.7)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - Math.cos(a) * s * 0.8, y - Math.sin(a) * s * 0.8); g.lineTo(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8); g.stroke(); } }); }
  for (let i = 0; i < (doente ? 9 : 34); i++) { const R = doente ? 7 : U(r, 13, 17); T(r() * 512, r() * 512, 22, (x, y) => { g.fillStyle = "rgba(20,30,10,0.6)"; g.beginPath(); g.arc(x + 1.5, y + 2, R + 2.5, 0, TAU); g.fill(); g.fillStyle = doente ? "#b9b23c" : "#ff8a14"; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = "rgba(255,236,170,0.75)"; g.beginPath(); g.arc(x - R * 0.35, y - R * 0.35, R * 0.3, 0, TAU); g.fill(); }); }
});
/** material de folha: luz de cima igual dos dois lados, vento na malha. Vai na camada sem tinta (o traço já está pintado) */
export const folhaMat = (map: THREE.Texture, amp = 0.012, brilho = 0.14) => {
  const m = lamb({ map, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: brilho }), a = { value: amp };
  m.onBeforeCompile = (s) => { s.uniforms.uVento = VENTO; s.uniforms.uAmp = a; s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uVento, uAmp;").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalize((viewMatrix*vec4(-0.30,0.70,0.62,0.0)).xyz);").replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { mat3 im = mat3(instanceMatrix); vec3 o = instanceMatrix[3].xyz; float e = max(length(im[0]), 1e-5), f = uVento*1.9 - o.x*1.4 + o.z*0.9, b = 0.60*sin(f) + 0.28*sin(f*2.4 + o.x*6.0) + 0.15; vec3 d = transpose(im)*vec3(1.0,0.1,0.3)/e;
        transformed += d*(uAmp/e)*b + vec3(0.0,0.0,position.x*0.12*sin(uVento*3.4 + o.x*23.0 + o.y*17.0)); }
      #endif`); };
  m.customProgramCacheKey = () => "triFolha"; return m;
};
/** folha dobrada na nervura e caída na ponta: cabinho na origem, ponta em x = 1, largura 0,5 */
export const folhaG = (nx = 4, dobra = 0.24, cai = 0.16) => { const g = new THREE.PlaneGeometry(1, 0.5, nx, 2).translate(0.5, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(y) * dobra - cai * x * x); } g.computeVertexNormals(); return g; };
/** folhas soltas: pé, direção, lado de cima, tamanho e cor */
export type Fo = { p: V3; d: THREE.Vector3; n: THREE.Vector3; s: number; cor: THREE.Color };
export const folhas = (l: Fo[], mat: THREE.Material, geo: THREE.BufferGeometry) => {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, l.length)), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); im.count = l.length;
  l.forEach((f, i) => { X.copy(f.d).normalize(); Z.copy(f.n).addScaledVector(X, -f.n.dot(X)).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z).scale(new THREE.Vector3(f.s, f.s, f.s)).setPosition(...f.p); im.setMatrixAt(i, M); im.setColorAt(i, f.cor); });
  im.frustumCulled = false; im.layers.set(NOINK); im.castShadow = im.receiveShadow = true; return im;
};
/** direção espalhada por igual na esfera (i de n) */
export const espalha = (i: number, n: number, giro = 0) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963 + giro; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };

// ---------------- laranja
export const laranjaG = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= (() => { const e = new THREE.SphereGeometry(1, 16, 12), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.93) p.setY(i, y - 0.09 * ((y - 0.93) / 0.07)); } e.computeVertexNormals(); return e; })(); })();
const cascaLaranja = () => ctex("triLaranja", 256, 128, (g, r) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(150,60,0,${U(r, 0.1, 0.24)})`; g.beginPath(); g.arc(r() * 256, r() * 128, U(r, 0.8, 1.7), 0, TAU); g.fill(); } const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(70,96,20,0.55)"); q.addColorStop(0.12, "rgba(120,110,20,0.0)"); q.addColorStop(0.72, "rgba(190,60,0,0)"); q.addColorStop(1, "rgba(170,50,0,0.5)"); g.fillStyle = q; g.fillRect(0, 0, 256, 128); });
export const laranjaMat = () => new THREE.MeshPhongMaterial({ map: cascaLaranja(), specular: "#6a5030", shininess: 34 });
export const laranjas = (l: Pt[]) => { const G = new THREE.Group(), im = instancia(laranjaG(), laranjaMat(), l); G.add(im); const c = instancia(cylG(0.16, 0.3, 0.14, 5), lamb({ color: "#4a7a2c" }), l.map((o) => { const s = o.s as number; return { p: [o.p[0], o.p[1] + s * 0.93, o.p[2]] as V3, s }; }), false); c.layers.set(NOINK); G.add(c); return G; };

// ---------------- madeira do barril: 6 tábuas lado a lado (cada uma ocupa 1/6 da largura), veio em pé
export const N_RIPA = 6;
export const ripaTex = (key: string, tons: string[], velha = 1) => ctex("triRipa" + key, 1536, 1024, (g, r) => {
  const W = 1536 / N_RIPA; for (let i = 0; i < N_RIPA; i++) { const x0 = i * W; g.save(); g.beginPath(); g.rect(x0, 0, W, 1024); g.clip(); g.fillStyle = jit(r, tons[i % tons.length], 0.05, 3, 0.08); g.fillRect(x0, 0, W, 1024);
    for (let k = 0; k < 9; k++) { const X = x0 + r() * W, w = U(r, 14, 46), q = g.createLinearGradient(X - w, 0, X + w, 0), c = r() > 0.5 ? "255,214,150" : "92,48,20"; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},${U(r, 0.12, 0.26)})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(X - w, 0, 2 * w, 1024); }
    const nx = x0 + U(r, W * 0.28, W * 0.72), ny = U(r, 180, 860); g.lineCap = "round"; // veio que desvia do nó
    for (let k = 0; k < 40; k++) { const X = x0 + 6 + ((W - 12) * (k + r() * 0.8)) / 40, l = r() > 0.4; g.strokeStyle = l ? `rgba(78,40,16,${U(r, 0.24, 0.55)})` : `rgba(255,222,168,${U(r, 0.16, 0.36)})`; g.lineWidth = U(r, 1.2, 3.6); g.beginPath(); const des = U(r, -5, 5); for (let y = -10; y <= 1040; y += 26) { const dy = (y - ny) / 74, e = Math.exp(-dy * dy) * 30, s = Math.sign(X - nx) || 1, q = Math.exp(-Math.abs(X - nx) / 40); const px = X + s * e * q + des * Math.sin(y * 0.006 + k); if (y < 0) g.moveTo(px, y); else g.lineTo(px, y); } g.stroke(); }
    for (let q = 6; q > 0; q--) { g.strokeStyle = `rgba(66,32,12,${0.24 + 0.08 * (6 - q)})`; g.lineWidth = 2.4; g.beginPath(); g.ellipse(nx, ny, q * 3.6, q * 6.4, 0, 0, TAU); g.stroke(); } g.fillStyle = "rgba(60,28,12,0.75)"; g.beginPath(); g.ellipse(nx, ny, 5, 9, 0, 0, TAU); g.fill();
    if (velha > 0) { for (let k = 0; k < 3; k++) { let X = x0 + U(r, 30, W - 30), Y = r() > 0.5 ? 0 : U(r, 600, 860); g.strokeStyle = "rgba(38,18,8,0.8)"; g.lineWidth = 3.2; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 7; j++) { X += U(r, -4, 4); Y += U(r, 14, 34); g.lineTo(X, Y); } g.stroke(); } for (let k = 0; k < 8; k++) { const X = x0 + r() * W, Y = r() * 1024, R = U(r, 24, 90), q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, r() > 0.5 ? "rgba(60,34,18,0.30)" : "rgba(240,214,170,0.22)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } }
    const e = g.createLinearGradient(x0, 0, x0 + W, 0); e.addColorStop(0, "rgba(34,14,6,0.95)"); e.addColorStop(0.022, "rgba(34,14,6,0.72)"); e.addColorStop(0.05, "rgba(255,226,176,0.34)"); e.addColorStop(0.1, "rgba(255,226,176,0)"); e.addColorStop(0.9, "rgba(60,26,10,0)"); e.addColorStop(0.972, "rgba(50,20,8,0.5)"); e.addColorStop(1, "rgba(34,14,6,0.95)"); g.fillStyle = e; g.fillRect(x0, 0, W, 1024); g.restore(); }
});
export const CARVALHO = ["#bd7f47", "#a96d3a", "#cb9056", "#9d6335", "#b87a44", "#c4864c"], PINHO = ["#f0c987", "#f6d598", "#e9bd78"];
export const ferroTex = () => ctex("triFerro", 512, 64, (g, r) => { g.fillStyle = "#666c76"; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 120; i++) { const x = r() * 512, y = r() * 64, R = U(r, 5, 26), c = r() > 0.55 ? "150,84,44" : r() > 0.5 ? "40,42,50" : "150,158,170"; for (const d of [0, 512, -512]) { const q = g.createRadialGradient(x + d, y, 0, x + d, y, R); q.addColorStop(0, `rgba(${c},0.38)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x + d - R, y - R, 2 * R, 2 * R); } } g.fillStyle = "rgba(230,238,250,0.4)"; g.fillRect(0, 5, 512, 5); g.fillStyle = "rgba(16,14,20,0.5)"; g.fillRect(0, 55, 512, 9); });
/** tábua de construção correndo em x (carroça, bancada, cerca) */
export const tabuaX = () => ctex("triTabuaX", 1024, 256, (g, r) => {
  g.fillStyle = "#b98a5a"; g.fillRect(0, 0, 1024, 256); g.lineCap = "round"; for (let i = 0; i < 130; i++) { const x = r() * 1024, y = r() * 256, L = U(r, 140, 620), l = r() > 0.5; for (const d of [0, 1024, -1024]) { g.strokeStyle = l ? "rgba(84,50,28,0.42)" : "rgba(246,214,164,0.42)"; g.lineWidth = U(r, 1.4, 4.4); g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + L * 0.3, y + U(r, -6, 6), x + d + L * 0.7, y + U(r, -6, 6), x + d + L, y); g.stroke(); } }
  for (let i = 0; i < 5; i++) { const x = r() * 1024, y = U(r, 40, 216); for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(74,42,24,${0.25 + 0.1 * (5 - q)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, q * 7, q * 4, 0, 0, TAU); g.stroke(); } }
});

// ---------------- chão: terra batida e capim misturados por máscara (atributo `mk`: 0 = terra, 1 = capim)
export const gramaTex = () => ctex("triGrama", 1024, 1024, (g, r) => {
  const S = 1024, V = (R: number, f: (x: number, y: number) => void) => { const x = r() * S, y = r() * S; for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (x + a > -R && x + a < S + R && y + b > -R && y + b < S + R) f(x + a, y + b); };
  g.fillStyle = "#7fae3e"; g.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) { const R = U(r, 40, 150), c = r() > 0.5 ? "176,206,84" : r() > 0.45 ? "84,142,50" : "222,206,104", a = U(r, 0.16, 0.36); V(R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  g.lineCap = "round"; for (let i = 0; i < 3300; i++) { const L = U(r, 9, 24), d = U(r, -8, 8), c = ["#5f9a34", "#a4cc50", "#76ac3c", "#c8d868", "#4f8a30"][Math.floor(r() * 5)], w = U(r, 2, 4.4); V(26, (x, y) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 0.3, y - L * 0.6, x + d, y - L); g.stroke(); }); }
  for (let i = 0; i < 34; i++) { const c = ["#fff7d8", "#ffd94a"][Math.floor(r() * 2)]; V(8, (x, y) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos((k / 5) * TAU) * 3.6, y + Math.sin((k / 5) * TAU) * 3.6, 2.6, 0, TAU); g.fill(); } }); }
});
/** terra vermelha batida: mancha, rachadura, pedrinha, palha e marca de bota */
export const terraTex = () => ctex("triTerra", 1024, 1024, (g, r) => {
  const S = 1024, V = (R: number, f: (x: number, y: number) => void) => { const x = r() * S, y = r() * S; for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (x + a > -R && x + a < S + R && y + b > -R && y + b < S + R) f(x + a, y + b); };
  g.fillStyle = "#c98a55"; g.fillRect(0, 0, S, S); for (let i = 0; i < 300; i++) { const R = U(r, 26, 130), c = r() > 0.55 ? "236,184,124" : r() > 0.4 ? "152,88,50" : "206,120,70", a = U(r, 0.1, 0.26); V(R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 46; i++) { const p: number[][] = [[0, 0]]; let a = r() * TAU; for (let k = 0; k < 7; k++) { a += U(r, -0.7, 0.7); const q = p[p.length - 1]; p.push([q[0] + Math.cos(a) * U(r, 8, 22), q[1] + Math.sin(a) * U(r, 8, 22)]); } V(150, (x, y) => { for (const [dy, c, w] of [[2, "rgba(255,216,160,0.45)", 2.4], [0, "rgba(104,56,30,0.6)", 2.6]] as [number, string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + dy); for (const q of p) g.lineTo(x + q[0], y + q[1] + dy); g.stroke(); } }); }
  for (let i = 0; i < 1000; i++) { const a = U(r, 1.6, 7.5), b = a * U(r, 0.6, 0.9), t = r() * TAU, c = ["#e8bd88", "#a86a40", "#d8c0a4", "#b88058", "#8c5a3c"][Math.floor(r() * 5)]; V(12, (x, y) => { g.fillStyle = "rgba(74,38,20,0.5)"; g.beginPath(); g.ellipse(x + 1.4, y + 2.3, a, b, t, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); g.fillStyle = "rgba(255,246,226,0.4)"; g.beginPath(); g.ellipse(x - a * 0.25, y - b * 0.3, a * 0.45, b * 0.35, t, 0, TAU); g.fill(); }); }
  for (let i = 0; i < 130; i++) { const L = U(r, 12, 34), a = r() * TAU, c = r() > 0.5 ? "#ecc874" : "#9a6a3c"; V(36, (x, y) => { g.strokeStyle = "rgba(80,44,22,0.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 1, y + 2); g.lineTo(x + Math.cos(a) * L + 1, y + Math.sin(a) * L + 2); g.stroke(); g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }); }
});
export const chaoMat = (terra: THREE.Texture, grama: THREE.Texture) => {
  const m = lamb({ map: terra }), u = { uG: { value: grama }, uTom: { value: new THREE.Color("#ffffff") }, uTerra: { value: new THREE.Color("#ffffff") } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float mk; varying float vMk;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMk = mk;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uG; uniform vec3 uTom, uTerra; varying float vMk;").replace("#include <map_fragment>", `
      vec3 cA = texture2D(map, vMapUv).rgb, cB = texture2D(uG, vMapUv*1.07 + 0.31).rgb; float n1 = texture2D(uG, vMapUv*0.31 + 0.7).g, n2 = texture2D(map, vMapUv*0.17 + 0.2).r, n3 = texture2D(uG, vMapUv*0.043).g, d = texture2D(uG, vMapUv*2.3).g;
      float kk = smoothstep(0.40, 0.60, vMk + (n1 - 0.42)*1.1 + (d - 0.42)*0.7);
      vec3 cc = mix(cA*uTerra*(0.80 + 0.36*n2), cB*uTom, kk); cc *= 1.0 - 0.28*smoothstep(0.30,0.5,kk)*(1.0 - smoothstep(0.5,0.75,kk)); cc *= 0.82 + 0.42*n3; diffuseColor.rgb *= cc;`); };
  m.customProgramCacheKey = () => "triChao"; return { m, tom: u.uTom.value, terra: u.uTerra.value };
};
/** malha de chão: fina perto, larga longe. h = altura, mk = quanto de capim */
export const chaoG = (z0: number, comp: number, w0: number, w1: number, h: (x: number, z: number) => number, mk: (x: number, z: number) => number, nx = 60, nz = 74, lad = 2.4) => {
  const P: number[] = [], T: number[] = [], K: number[] = [], I: number[] = []; for (let j = 0; j <= nz; j++) { const v = Math.pow(j / nz, 1.9), z = z0 - v * comp; for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * (w0 + v * w1); P.push(x, h(x, z), z); T.push(x / lad, z / lad); K.push(mk(x, z)); if (i < nx && j < nz) { const b = j * (nx + 1) + i; I.push(b, b + 1, b + nx + 2, b, b + nx + 2, b + nx + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setAttribute("mk", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
};

// ---------------- céu, nuvem e serra: o fundo nunca acaba
export class Paisagem {
  g = new THREE.Group(); ceu = new Ceu(420); private nuv: { m: THREE.Mesh; x: number; v: number }[] = []; S: ReturnType<typeof serra>[];
  constructor(alt = 1, y0 = 1) {
    this.g.add(this.ceu.m);
    this.S = [serra(-88, -120, 120, y0, (x) => alt * (13 + 4.6 * Math.sin(x * 0.05 + 0.6) + 2 * Math.sin(x * 0.13)), 1), serra(-125, -160, 160, y0, (x) => alt * (22 + 8 * Math.sin(x * 0.031 + 2.2) + 3 * Math.sin(x * 0.085 + 1)), 4), serra(-180, -230, 230, y0, (x) => alt * (38 + 13 * Math.sin(x * 0.02 + 0.2) + 5 * Math.sin(x * 0.05)), 7)];
    this.S.forEach((s, i) => { s.o.renderOrder = -5 - i; this.g.add(s.o); });
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: cloudHD(k % 3), transparent: true, depthWrite: false, fog: false, toneMapped: false })), x = [-30, 34, -4, 66, -74, 16, -50][k], y = [84, 68, 118, 100, 64, 50, 132][k], s = [66, 58, 74, 76, 64, 38, 64][k]; m.scale.set(k % 2 ? -s : s, s * 0.92, 1); m.position.set(x, y, -215); m.layers.set(NOINK); m.renderOrder = -9; this.nuv.push({ m, x, v: 0.6 + 0.4 * rnd(k) }); this.g.add(m); }
  }
  nuvem(cor: string, op = 1) { for (const n of this.nuv) { const m = n.m.material as THREE.MeshBasicMaterial; m.color.set(cor); m.opacity = op; } }
  update(t: number) { for (const n of this.nuv) n.m.position.x = n.x + t * n.v; }
}
/** nuvem curta de poeira ou borrifo num ponto, a partir de t0 */
export class Pancada {
  g = new THREE.Group(); private l: THREE.Mesh[] = [];
  constructor(private n = 7, cor = "#e8c79a") { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fumoTex(i % 3), color: cor, transparent: true, depthWrite: false, opacity: 0 })); m.layers.set(NOINK); m.renderOrder = 2; this.l.push(m); this.g.add(m); } }
  update(cam: THREE.Camera, p: V3, d: number, tam = 0.5, op = 0.7, dura = 0.7) { const v = d >= 0 && d < dura; this.g.visible = v; if (!v) return; const k = d / dura; this.l.forEach((m, i) => { const a = (i / this.n) * TAU + i, r = tam * (0.25 + 0.9 * ss(k)) * (0.6 + 0.5 * rnd(i + 0.3)); m.position.set(p[0] + Math.cos(a) * r, p[1] + tam * 0.25 + 0.35 * tam * k * (0.6 + rnd(i)), p[2] + Math.sin(a) * r * 0.5); m.scale.setScalar(tam * (0.55 + 0.8 * k) * (0.8 + 0.4 * rnd(i + 0.7))); (m.material as THREE.MeshBasicMaterial).opacity = op * (1 - k) * cl(d / 0.05); encara(m, cam); m.rotateZ(i * 1.7 + d); }); }
}
/** luz do sol com sombra + luz do céu. Iguais em todos os lugares: a troca de lugar não recompila nada */
export const sois = (R: THREE.Object3D, cor: string, I: number, ceu: string, chao: string, H: number, p: V3 = [-5.5, 8.6, 7.2], alvo: V3 = [0.1, 0.3, -0.8], larg = 4.4) => {
  const sol = new THREE.DirectionalLight(cor, I), hemi = new THREE.HemisphereLight(ceu, chao, H); sol.position.set(...p); sol.target.position.set(...alvo); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = -larg; c.right = larg; c.top = larg; c.bottom = -larg; c.near = 1; c.far = 28; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.022; R.add(sol, sol.target, hemi); return { sol, hemi };
};
/** poeira miúda boiando na luz, dentro da caixa [x0,y0,z0,x1,y1,z1] */
export class Poeira2 {
  p: THREE.InstancedMesh; private M = new THREE.Matrix4(); private S = new THREE.Vector3(); private P = new THREE.Vector3();
  constructor(private n: number, private c: number[], private tam: number, cor: string) { this.p = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex(), color: cor, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), n); this.p.layers.set(NOINK); this.p.frustumCulled = false; this.p.renderOrder = 1.6; }
  update(t: number, k: number, vel: number, cam: THREE.Camera) { const [x0, y0, z0, x1, y1, z1] = this.c, f = (v: number) => v - Math.floor(v); for (let i = 0; i < this.n; i++) { const a = rnd(i + 0.1), b = rnd(i + 0.2), c = rnd(i + 0.3), s = this.tam * (0.4 + 1.1 * rnd(i + 0.4)) * k * (0.6 + 0.4 * Math.sin(t * (1 + a) + i)); this.P.set(mix(x0, x1, f(a + t * vel * (0.4 + b) + 0.02 * Math.sin(t * 0.8 + i))), mix(y0, y1, f(b - t * vel * 0.4 + 0.02 * Math.sin(t + i * 2))), mix(z0, z1, c)); this.S.setScalar(s); this.M.compose(this.P, cam.quaternion, this.S); this.p.setMatrixAt(i, this.M); } this.p.instanceMatrix.needsUpdate = true; }
}
