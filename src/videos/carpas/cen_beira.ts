// BEIRA DO TANQUE E FAZENDA (agente do cenário): grama, cerca, trapiche, casa do Zé, celeiro, cata-vento, árvores, morros, serra, céu.
// PLANTA (m): grama em y 0,3 de z -2,2 para trás; a partir de z -4 o pasto sobe devagar (chaoAlto) para aparecer mesmo com a câmera baixa.
//   cerca z -2,75, x -7..1,35, réguas em y 0,8 e 1,2, mourões em MOUROES (fora dos lugares de gente) · trapiche x 1,5..3,1, z -2,4..-0,25, tábuas em y 0,32,
//   mourão alto atrás (x 1,56 e 3,04, z -2,32), corda e balde no canto de trás à direita; frente livre
//   casa do Zé (-5,6, z -17) · celeiro (8,4, z -21) · cata-vento (3,1, z -26) · árvores dos lados · morros z -45..-80 · serra z -110..-190
import { recuo } from "./cen_fundo";
import * as THREE from "three";
import { barn, cottage, bucket, hayBale } from "../formigas/props";
import { detailedTree } from "../formigas/detail";
import { cloudHD, grassHD } from "../bridge/paint";
import { Ceu, NOINK, Pt, TAU, ao, balanca, box, capim, ctex, cylG, instancia, lamb, matoTex, bolota, mesh, rep, rnd, serra, tabuaTex, U } from "../mundoBoi/pedra";
import { BEIRA, CERCA_Z, CHAO, DEQUE, REGUA } from "./trajetos";
import { subagua } from "./cen_agua";
import { cl } from "./contrato";
import { Vida, copa } from "./aca_beira";

export const chaoAlto = (x: number, z: number) => { const d = Math.max(0, -z - 4); return CHAO + 0.052 * d + 0.00035 * d * d + 0.25 * Math.sin(x * 0.17 + 1) * cl(d / 14) + 0.18 * Math.sin(z * 0.21 + x * 0.05) * cl(d / 14); };
export const MOUROES = [1.35, 0.03, -1.3, -2.62, -3.9, -5.2, -6.5];

/** tábua da cerca e do trapiche: veio comprido, rachadura, nó; corre em x */
const tabuaVelha = () => ctex("carpaTabua", 1024, 256, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 1024, 256); g.lineCap = "round";
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 256, L = U(r, 120, 520), l = r() > 0.5; for (const d of [0, 1024, -1024]) { g.strokeStyle = l ? "rgba(84,54,34,0.42)" : "rgba(238,206,160,0.42)"; g.lineWidth = U(r, 1.5, 5); g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + L * 0.3, y + U(r, -7, 7), x + d + L * 0.7, y + U(r, -7, 7), x + d + L, y); g.stroke(); } }
  for (let i = 0; i < 5; i++) { const x = r() * 1024, y = U(r, 40, 216); for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(74,44,26,${0.25 + 0.1 * (5 - q)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, q * 7, q * 4, 0, 0, TAU); g.stroke(); } }
  for (let i = 0; i < 6; i++) { let x = r() * 1024, y = r() * 256; g.strokeStyle = "rgba(48,28,18,0.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += U(r, 20, 50); y += U(r, -4, 4); g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 256, R = U(r, 14, 60), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() > 0.5 ? "rgba(120,140,70,0.3)" : "rgba(226,214,196,0.35)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
});
/** pasto pintado: capim curto, touceira clara, florzinha miúda */
export const pastoTex = () => ctex("carpaPasto", 1024, 1024, (g, r) => {
  const S = 1024, V = (R: number, f: (x: number, y: number) => void) => { const x = r() * S, y = r() * S; for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (x + a > -R && x + a < S + R && y + b > -R && y + b < S + R) f(x + a, y + b); };
  g.fillStyle = "#74b53c"; g.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) { const R = U(r, 40, 150), c = r() > 0.5 ? "154,208,74" : r() > 0.45 ? "70,142,48" : "196,214,96", a = U(r, 0.16, 0.36); V(R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  g.lineCap = "round"; for (let i = 0; i < 3400; i++) { const L = U(r, 9, 24), d = U(r, -8, 8), c = ["#4f9630", "#8fcb4a", "#66ab38", "#a9da5c", "#3f822c"][Math.floor(r() * 5)], w = U(r, 2, 4.4); V(26, (x, y) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 0.3, y - L * 0.6, x + d, y - L); g.stroke(); }); }
  for (let i = 0; i < 60; i++) { const c = ["#fff7d8", "#ffd94a", "#f4b6e0"][Math.floor(r() * 3)]; V(8, (x, y) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos((k / 5) * TAU) * 4, y + Math.sin((k / 5) * TAU) * 4, 3, 0, TAU); g.fill(); } g.fillStyle = "#e08a20"; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }); }
});
const copaG = (() => { let g: THREE.BufferGeometry | null = null; return () => g ?? (g = bolota(5, 0.36, 2, [1, 0.86, 1])); })();
/** matas e árvores ao longe: copas instanciadas */
const mata = (l: Pt[], cs = ["#2f6a34", "#4f9440", "#6cb04c", "#3f7f3a", "#8ac85c"]) => { const o = instancia(copaG(), lamb({ map: matoTex("carpaMata", cs) }), l, false); return o; };

export class Beira {
  g = new THREE.Group(); private deque!: THREE.Group; ceu = new Ceu(420); sol = new THREE.DirectionalLight("#fff1d2", 3.0); hemi = new THREE.HemisphereLight("#d8ecff", "#a8b478", 1.75);
  private nuv: { m: THREE.Mesh; x: number; v: number }[] = []; private roda: THREE.Group; private pass: THREE.Mesh[] = []; private vida: Vida; private pe09 = new THREE.Group();
  constructor() {
    const G = this.g; G.add(this.ceu.m);
    this.ceu.look({ top: "#3f97ea", hor: "#d9f0fb", low: "#cfe8ee", sol: [-0.55, 0.42, -0.72], solCor: "#fff0c4", solK: 0.55 });
    this.sol.position.set(-6, 11.5, 7.5); this.sol.target.position.set(0.6, 0.2, -2.4); this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); { const c = this.sol.shadow.camera; c.left = -5.2; c.right = 5.2; c.top = 4.6; c.bottom = -4.6; c.near = 2; c.far = 26; } this.sol.shadow.bias = -0.0006; this.sol.shadow.normalBias = 0.025; G.add(this.sol, this.sol.target, this.hemi);
    // ---- chão de grama que sobe para o fundo
    const NX = 44, NZ = 34, P: number[] = [], T: number[] = [], I: number[] = []; for (let j = 0; j <= NZ; j++) { const v = Math.pow(j / NZ, 2.1), z = BEIRA + 0.03 - v * 74; for (let i = 0; i <= NX; i++) { const x = (i / NX - 0.5) * (15 + v * 95); P.push(x, chaoAlto(x, z) - (j === 0 ? 0.012 : 0), z - recuo(x) * cl(1 - (BEIRA - z) / 0.5)); T.push(x / 2.6, z / 2.6); if (i < NX && j < NZ) { const b = j * (NX + 1) + i; I.push(b, b + 1, b + NX + 2, b, b + NX + 2, b + NX + 1); } } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); cg.setIndex(I); cg.computeVertexNormals(); const chao = new THREE.Mesh(cg, lamb({ map: pastoTex() })); chao.receiveShadow = true; G.add(chao); void grassHD;
    // capim da beira (pende para a água) e tufos no pé da cerca e no pasto perto
    const cp: Pt[] = [], VD = ["#8fd04a", "#6cb63c", "#a8dc5a", "#57a034", "#c2e468"]; for (let i = 0; i < 150; i++) { const x = -6.8 + 13.6 * rnd(i + 0.2), s = 0.13 + 0.13 * rnd(i + 0.6); cp.push({ p: [x, CHAO - 0.02, BEIRA - 0.02 - 0.09 * rnd(i + 0.4) - recuo(x)], s: [s * 1.25, s, s * 1.25], ry: rnd(i) * 6, rx: 0.35 + 0.4 * rnd(i + 0.9), cor: VD[i % 5] }); }
    for (let i = 0; i < 130; i++) { const x = -6.8 + 8.3 * rnd(i + 3.2), z = BEIRA - 0.15 - 0.55 * rnd(i + 3.4), s = 0.08 + 0.1 * rnd(i + 3.6); cp.push({ p: [x, CHAO - 0.01, z], s: [s * 1.3, s, s * 1.3], ry: rnd(i) * 6, cor: VD[(i * 3) % 5] }); }
    for (const x of MOUROES) for (let k = 0; k < 6; k++) { const s = 0.15 + 0.12 * rnd(k + x); cp.push({ p: [x + (rnd(k + x * 3) - 0.5) * 0.34, CHAO - 0.01, CERCA_Z + 0.1 * (rnd(k + 9 + x) - 0.3)], s: [s, s * 1.2, s], ry: k, cor: VD[k % 5] }); }
    for (let i = 0; i < 210; i++) { const z = -3.6 - 15 * Math.pow(rnd(i + 5.4), 1.4), x = (rnd(i + 5.2) - 0.42) * (7 - z * 0.75), s = (0.13 + 0.16 * rnd(i + 5.6)) * (1 - z * 0.035); cp.push({ p: [x, chaoAlto(x, z) - 0.01, z], s: [s * 1.3, s, s * 1.3], ry: rnd(i) * 6, cor: VD[(i * 7) % 5] }); } G.add(capim(cp));
    // florzinhas da beira
    const fl: Pt[] = []; for (let i = 0; i < 46; i++) { const beira = i < 16, x = -4.6 + 6 * rnd(i + 8.2), z = beira ? BEIRA - 0.1 - 0.1 * rnd(i) - recuo(x) : -3.3 - 5 * rnd(i + 8.8), h = 0.13 + 0.1 * rnd(i + 8.4); fl.push({ p: [x, chaoAlto(x, z), z], s: [h, h, h], cor: ["#fffbe8", "#ffd23f", "#ff9ed0", "#fff3b0"][i % 4], ry: 0 }); }
    const ft = ctex("carpaFlor", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "#3f7a2a"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 128); g.quadraticCurveTo(58, 90, 64, 52); g.stroke(); for (const [w, c] of [[15, "#4a3428"], [11, "#ffffff"]] as [number, string][]) { g.fillStyle = c; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; g.beginPath(); g.ellipse(64 + Math.cos(a) * 19, 38 + Math.sin(a) * 19, w, w * 0.8, a, 0, TAU); g.fill(); } } g.fillStyle = "#f0a020"; g.beginPath(); g.arc(64, 38, 9, 0, TAU); g.fill(); });
    { const o = instancia(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), balanca(lamb({ map: ft, alphaTest: 0.4, side: THREE.DoubleSide }), 0.12), fl, false); o.layers.set(NOINK); G.add(o); }
    // ---- cerca
    const tv = tabuaVelha(), mM = lamb({ map: rep(tv, 0.4, 1.2), color: "#e8cfae" }), rM = lamb({ map: rep(tv, 1.6, 0.5), color: "#fff0d8" });
    for (const [i, x] of MOUROES.entries()) { const m = mesh(new THREE.CylinderGeometry(0.066, 0.08, 1.22, 9), mM, x, CHAO + 0.56, CERCA_Z - 0.02); m.rotation.z = (rnd(i + 2) - 0.5) * 0.05; m.rotation.y = i; G.add(m, mesh(new THREE.CylinderGeometry(0.05, 0.068, 0.03, 9), lamb({ color: "#e6c89c" }), x + m.rotation.z * -0.6, CHAO + 1.18, CERCA_Z - 0.02)); const a = ao(0.2, 0.16); a.position.set(x, CHAO + 0.012, CERCA_Z); G.add(a); }
    for (const y of [REGUA, 0.8]) for (let i = 0; i < MOUROES.length - 1; i++) { const x1 = MOUROES[i], x0 = MOUROES[i + 1], L = x1 - x0, b = new THREE.BoxGeometry(L + 0.1, 0.115, 0.035, 8, 1, 1), p = b.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / L; p.setY(k, p.getY(k) * (1 + 0.1 * Math.sin(u * 11 + i + y)) - 0.012 * (1 - 4 * u * u) + 0.006 * Math.sin(u * 7 + i * 2)); } b.computeVertexNormals(); const m = mesh(b, rM, (x0 + x1) / 2, y - 0.055, CERCA_Z + 0.066); m.rotation.z = (rnd(i + y * 7) - 0.5) * 0.016; G.add(m); for (const x of [x0 + 0.02, x1 - 0.02]) G.add(mesh(new THREE.SphereGeometry(0.011, 6, 5), lamb({ color: "#5a4a44" }), x, y - 0.055, CERCA_Z + 0.088, false)); }
    // ---- trapiche
    const D = new THREE.Group(); this.deque = D; const pM = lamb({ map: rep(tv, 0.7, 0.5), color: "#f4dcb8" }); for (let k = 0; k < 13; k++) { const z = -0.33 - k * 0.166, w = 1.62 + 0.07 * (rnd(k + 3) - 0.5), al = k ? 0.045 : 0.118, /* a da frente é uma peça só: a fresta com a testeira virava correntinha preta no contorno */ m = mesh(box(w, al, k ? 0.148 : 0.158), pM.clone(), 2.3 + 0.03 * (rnd(k) - 0.5), DEQUE - al / 2, k ? z : -0.327); (m.material as THREE.MeshLambertMaterial).color.set(["#f4dcb8", "#e6c9a0", "#fff0d2", "#dcc09a"][k % 4]); m.rotation.y = k ? (rnd(k + 7) - 0.5) * 0.018 : 0; D.add(m); for (const x of [1.62, 2.98]) D.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6), lamb({ color: "#5a4a44" }), x, DEQUE + 0.002, z, false)); }
    for (const x of [1.6, 3.0]) D.add(mesh(box(0.09, 0.1, 2.12), mM, x, DEQUE - 0.095, -1.32));
    const eM = subagua(lamb({ map: rep(tv, 0.4, 2.4), color: "#cbb48e" }), { caus: 0.8 }); for (const [x, z, alto] of [[1.57, -0.36, DEQUE - 0.05], [3.03, -0.36, 0.95], [1.57, -1.3, DEQUE - 0.05], [3.03, -1.3, DEQUE - 0.05], [1.57, -2.34, 1.0], [3.03, -2.34, 1.0]]) { const h = alto + 2.55, m = mesh(cylG(0.055, 0.065, h, 10), eM, x, alto - h / 2, z); m.layers.set(NOINK); D.add(m); if (alto > 0.5) D.add(mesh(cylG(0.064, 0.066, alto - DEQUE, 10), mM, x, (alto + DEQUE) / 2, z), mesh(cylG(0.05, 0.065, 0.03, 10), lamb({ color: "#e6c89c" }), x, alto + 0.012, z)); }
    { const lm = subagua(lamb({ color: "#5c9a3c" }), { caus: 0 }); for (const [x, z] of [[1.57, -0.36], [3.03, -0.36], [1.57, -1.3], [3.03, -1.3]]) { const m = mesh(cylG(0.069, 0.07, 0.1, 10), lm, x, -0.03, z, false); m.layers.set(NOINK); D.add(m); } }
    { const c = lamb({ color: "#d8b478" }), cv = new THREE.CatmullRomCurve3([new THREE.Vector3(1.57, 0.86, -2.34), new THREE.Vector3(1.95, 0.72, -2.36), new THREE.Vector3(2.3, 0.68, -2.36), new THREE.Vector3(2.68, 0.73, -2.36), new THREE.Vector3(3.03, 0.86, -2.34)]); D.add(mesh(new THREE.TubeGeometry(cv, 24, 0.014, 7), c)); for (const x of [1.57, 3.03]) for (const y of [0.84, 0.87]) { const t = mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 16).rotateX(Math.PI / 2), c, x, y, -2.34); D.add(t); } for (let k = 0; k < 4; k++) D.add(mesh(new THREE.TorusGeometry(0.13 - k * 0.012, 0.016, 6, 22).rotateX(Math.PI / 2), c, 2.86, DEQUE + 0.018 + k * 0.026, -0.62)); const b = bucket("#6fa8c8"); b.position.set(2.72, DEQUE, -2.0); D.add(b); } G.add(D);
    // ---- fazenda
    const poe = (o: THREE.Object3D, x: number, z: number, ry = 0, s = 1, dy = 0) => { o.position.set(x, chaoAlto(x, z) + dy, z); o.rotation.y = ry; o.scale.setScalar(s); G.add(o); return o; };
    const casa = poe(cottage({ w: 6, d: 4.4, h: 2.6, wall: "#fdf3dc", trim: "#ffffff", roof: "#c9543a", shutter: "#2f86c8", door: "#2f86c8", porch: true, chimney: true }), -5.5, -17.5, 0.34, 1, -0.1);
    const celeiro = poe(barn("#cf3f30"), 9.0, -22, 0.95, 1.06, -0.15);
    const fr: Pt[] = [], arv = (x: number, z: number, s: number, c: string, k: number, frutas = 0) => { const o = detailedTree(x, z, s, c, k); o.position.y = chaoAlto(x, z) - 0.05; G.add(o); fr.push(...(copa(o, c, frutas, k) ?? [])); };
    arv(-1.9, -20.5, 1.05, "#58ab3e", 3); arv(-10.4, -15, 1.25, "#4f9f3a", 5); arv(4.3, -17.5, 1.0, "#6cba44", 8, 26); arv(12.8, -17, 1.3, "#4f9f3a", 11); arv(1.4, -27, 1.2, "#4c9a3c", 14); arv(-7.6, -26, 1.5, "#ffa4d0", 17); /* paineira em flor */ arv(6.0, -29, 1.3, "#58ab3e", 21); { const o = instancia(new THREE.SphereGeometry(1, 9, 7), lamb({ emissive: "#c05000", emissiveIntensity: 0.25 }), fr, false); G.add(o); }
    for (const [x, z, r] of [[2.6, -13.4, 0.4], [3.3, -14.2, -0.3], [-3.0, -13.2, 0.9]]) poe(hayBale(), x, z, r, 1.0);
    // cerquinha branca lá no pasto
    { const l: Pt[] = [], q: Pt[] = []; for (let i = 0; i < 30; i++) { const x = -13 + i * 0.95, z = -12 - 0.05 * x; if (Math.abs(x + 0.2) < 0.6) continue; l.push({ p: [x, chaoAlto(x, z) + 0.36, z], s: [0.09, 0.9, 0.07] }); for (const h of [0.34, 0.62]) q.push({ p: [x + 0.47, chaoAlto(x + 0.47, z) + h, z - 0.02], s: [0.99, 0.075, 0.03], ry: 0.05 }); } G.add(instancia(box(1, 1, 1), lamb({ color: "#fffaf0" }), l), instancia(box(1, 1, 1), lamb({ color: "#fffaf0" }), q)); }
    // cata-vento
    { const c = new THREE.Group(), fe = lamb({ color: "#aeb8c0" }), H = 6.4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p0 = new THREE.Vector3(a * 0.62, 0, b * 0.62), p1 = new THREE.Vector3(a * 0.1, H, b * 0.1), d = p1.clone().sub(p0), m = mesh(cylG(0.035, 0.05, d.length(), 5), fe); m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.add(m); } for (let k = 1; k < 5; k++) { const w = 1.24 - k * 0.215; for (const s of [-1, 1]) c.add(mesh(box(w, 0.045, 0.045), fe, 0, k * 1.25, (s * w) / 2), mesh(box(0.045, 0.045, w), fe, (s * w) / 2, k * 1.25, 0)); }
      this.roda = new THREE.Group(); for (let k = 0; k < 12; k++) { const p = new THREE.Group(), m = mesh(box(0.3, 0.85, 0.03), lamb({ color: k % 3 ? "#f4f6f2" : "#e2594a" }), 0, 0.72, 0); m.rotation.y = 0.5; p.add(m); p.rotation.z = (k / 12) * TAU; this.roda.add(p); } this.roda.add(mesh(cylG(0.14, 0.14, 0.12, 12).rotateX(Math.PI / 2), fe)); this.roda.position.set(0, H + 0.1, 0.35); c.add(this.roda); const rabo = mesh(box(0.05, 0.62, 0.95), lamb({ color: "#e2594a" }), 0, H + 0.1, -0.85); c.add(rabo, mesh(box(0.05, 0.05, 1), fe, 0, H + 0.1, -0.2)); c.rotation.y = -0.25; poe(c, 2.9, -25, -0.25, 1.0); }
    // matas nas divisas e morros
    const ml: Pt[] = []; for (let i = 0; i < 90; i++) { const x = -40 + i * 0.9 + rnd(i) * 1.2, z = -36 - 5 * rnd(i + 0.4) - 0.004 * x * x, s = 1.5 + 1.5 * rnd(i + 0.7); ml.push({ p: [x, chaoAlto(x, z) + s * 0.55, z], s: [s, s * (0.9 + 0.35 * rnd(i + 0.1)), s], ry: rnd(i) * 6, cor: ["#ffffff", "#e6f6d8", "#d8eec8"][i % 3] }); } G.add(mata(ml));
    const S = [serra(-70, -90, 90, 1, (x) => 11 + 4.2 * Math.sin(x * 0.055 + 1.2) + 2 * Math.sin(x * 0.13), 1), serra(-105, -130, 130, 2, (x) => 19 + 7 * Math.sin(x * 0.034 + 2.6) + 3 * Math.sin(x * 0.09 + 1), 4), serra(-160, -190, 190, 4, (x) => 33 + 12 * Math.sin(x * 0.021 + 0.4) + 5 * Math.sin(x * 0.055), 7)]; S[0].cor("#6bb150", "#b4dc94"); S[1].cor("#5aa58c", "#b4dece"); S[2].cor("#6f9fd8", "#cfe6f6"); S.forEach((s, i) => { s.o.renderOrder = -5 - i; G.add(s.o); });
    // nuvens pintadas
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: cloudHD(k % 3), transparent: true, depthWrite: false, fog: false, toneMapped: false, color: "#ffffff" })), x = [-34, 30, -6, 62, -70, 14, -48][k], y = [74, 60, 104, 92, 58, 40, 118][k], s = [62, 54, 66, 70, 60, 34, 58][k]; m.scale.set(k % 2 ? -s : s, s * 0.92, 1); m.position.set(x, y, -215); m.layers.set(NOINK); m.renderOrder = -9; this.nuv.push({ m, x, v: 0.5 + 0.35 * rnd(k) }); G.add(m); }
    // passarinhos em V
    const bg = new THREE.PlaneGeometry(1, 1), bt = ctex("carpaPassaro", 128, 64, (g) => { g.clearRect(0, 0, 128, 64); g.strokeStyle = "#33425c"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(8, 18); g.quadraticCurveTo(40, 6, 64, 40); g.quadraticCurveTo(88, 6, 120, 18); g.stroke(); }); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, fog: false })); m.layers.set(NOINK); m.renderOrder = -4; this.pass.push(m); G.add(m); }
    // s09 (câmera de cima): a cerca de verdade fica acima do quadro; uma régua baixa e um mourão, só nesse plano, mostram que ela está ali
    { const g = this.pe09, b = new THREE.BoxGeometry(3.4, 0.115, 0.035, 22, 1, 1), p = b.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setY(k, p.getY(k) * (1 + 0.1 * Math.sin(x * 6)) + 0.007 * Math.sin(x * 4 + 1)); } b.computeVertexNormals(); g.add(mesh(b, rM, 0.4, 0.40, CERCA_Z + 0.066)); for (const x of [1.0, -0.42]) g.add(mesh(new THREE.CylinderGeometry(0.066, 0.08, 1.22, 9), mM, x, CHAO + 0.56, CERCA_Z - 0.02), mesh(new THREE.SphereGeometry(0.012, 6, 5), lamb({ color: "#5a4a44" }), x, 0.40, CERCA_Z + 0.09, false)); g.visible = false; G.add(g); }
    this.vida = new Vida(chaoAlto, recuo, casa, celeiro); G.add(this.vida.g); void tabuaTex;
  }
  /** liga/desliga o que fica fora d'água (nos planos todo submersos nada disso aparece e o quadro sai mais rápido) */
  fora(v: boolean) { for (const o of this.g.children) if (!(o as THREE.Light).isLight && o !== this.deque && o !== this.ceu.m) o.visible = v; }
  update(tl: number, cam: THREE.Camera, plano: string) {
    if (this.vida.g.visible) this.vida.update(tl, cam, plano);
    this.pe09.visible = plano === "s09";
    for (const n of this.nuv) n.m.position.x = n.x + tl * n.v; this.roda.rotation.z = -tl * 0.9;
    this.pass.forEach((m, k) => { const d = Math.abs(k - 2); m.position.set(9 + (k - 2) * 1.5 + tl * 0.35, 25 - d * 0.75 + 0.3 * Math.sin(tl * 0.9 + k), -60); m.scale.set(1.5, 0.75 * (0.75 + 0.35 * Math.sin(tl * 7 + k * 1.3)), 1); });
  }
}
