// LARANJEIRAS (agente do cenário).
//   Laranjeira  árvore inteira com galho, folha solta de verdade e fruta. doente: rala, folha amarela com a nervura verde, laranjinha miúda; sadia: fechada, verde-escura, carregada
//   Laranjal    as árvores de trás, em fileiras (copa instanciada + cachos de folha + fruta), nos dois estados
//   FolhaHeroi  a folha grande e amarela do s07 e do s21, presa num galhinho (some em 27,1, quando o doutor arranca, e o galho dá o tranco)
import * as THREE from "three";
import { Fo, NOINK, Pt, TAU, bolota, cachoTex, copaTex, cylG, espalha, fbm, folhaG, folhaMat, folhaTex2, folhas, instancia, lamb, laranjas, mergeGeometries, mesh, rep, rnd } from "./cen_base";
import { cascaTex } from "../mundoCurupira/cen_mata";
import { V3, cl, mix, ss } from "./contrato";
import { FOLHA } from "./trajetos";

const v3 = (a: V3) => new THREE.Vector3(...a);
const cascaMat = (() => { let m: THREE.MeshLambertMaterial | null = null; return () => { if (m) return m; const t = cascaTex().clone(); t.repeat.set(1, 1); t.needsUpdate = true; m = lamb({ map: t, color: "#d8c4a8" }); return m; }; })();
/** galho que afina: pontos e raios */
export const galhoG = (pts: V3[], r0: number, r1: number, n = 10, seg = 7) => { const c = new THREE.CatmullRomCurve3(pts.map(v3)), g = new THREE.TubeGeometry(c, n, 1, seg), p = g.attributes.position, u = g.attributes.uv, L = c.getLength(); for (let j = 0; j <= n; j++) { const o = c.getPointAt(j / n), r = mix(r0, r1, j / n); for (let i = 0; i <= seg; i++) { const k = j * (seg + 1) + i; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r); u.setXY(k, i / seg, (j / n) * L * 0.8); } } g.computeVertexNormals(); return g; };

/** laranja madura: luz própria fraquinha e brilho mais forte (o primeiro filho de `laranjas` é a fruta) */
const acende = (g: THREE.Object3D) => { const m = (g.children[0] as THREE.Mesh).material as THREE.MeshPhongMaterial; m.emissive.set("#c04c00"); m.emissiveIntensity = 0.42; m.specular.set("#a08050"); m.shininess = 46; };
const SOL = new THREE.Vector3(-0.45, 0.72, 0.52).normalize();
export class Laranjeira {
  g = new THREE.Group();
  /** livre(p) = true: não pôr folha ali (deixa a folha herói sozinha) */
  constructor(doente: boolean, o: { sem?: number; livre?: (p: THREE.Vector3) => boolean; centro?: number; raio?: number; altura?: number; tronco?: number; folha?: number; dens?: number; frutas?: number } = {}) {
    const sem = o.sem ?? 1, cy = o.centro ?? 1.62, R = o.raio ?? 0.86, H = o.altura ?? 0.8, tr = o.tronco ?? 0.075, esc = R / 0.86, C = new THREE.Vector3(0, cy, 0), G = this.g, gs: THREE.BufferGeometry[] = [], y0 = cy - H * 0.86;
    // tronco e pernadas
    gs.push(galhoG([[0, -0.05, 0], [0.02 * esc, y0 * 0.4, 0.01], [-0.02 * esc, y0 * 0.8, 0], [0, y0 + 0.12, 0]], tr * 1.25, tr * 0.86, 10, 10)); { const pe = new THREE.ConeGeometry(tr * 2.3, tr * 3, 10, 1, true).translate(0, tr * 1.1, 0); gs.push(pe); }
    const NP = 7, pontas: THREE.Vector3[] = []; for (let i = 0; i < NP; i++) { const a = (i / NP) * TAU + rnd(i + sem) * 0.6, el = 0.35 + 0.55 * rnd(i + sem * 3), d = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), p: V3 = [d.x * R * 0.72, y0 + 0.1 + d.y * H * 1.45, d.z * R * 0.72], m: V3 = [p[0] * 0.42 + 0.05 * esc * (rnd(i + 5) - 0.5), y0 + 0.1 + (p[1] - y0) * 0.38, p[2] * 0.42]; gs.push(galhoG([[0, y0, 0], m, p], tr * 0.55, tr * 0.16, 9, 6)); pontas.push(v3(p)); for (let k = 0; k < 2; k++) { const s = v3(m).lerp(v3(p), 0.35 + 0.3 * k), e = s.clone().add(new THREE.Vector3((rnd(i * 3 + k) - 0.5) * 0.7, 0.18 + 0.2 * rnd(i + k * 5), (rnd(i * 7 + k) - 0.5) * 0.7).multiplyScalar(esc)); gs.push(galhoG([[s.x, s.y, s.z], [(s.x + e.x) / 2, (s.y + e.y) / 2 + 0.03, (s.z + e.z) / 2], [e.x, e.y, e.z]], tr * 0.24, tr * 0.08, 6, 5)); } }
    for (const g of gs) { if (!g.index) continue; for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); } G.add(mesh(mergeGeometries(gs)!, cascaMat()));
    // ramos finos com as folhas dos dois lados
    const nR = Math.round((doente ? 128 : 300) * (o.dens ?? 1)), nF = doente ? 5 : 7, F: Fo[][] = [[], []], ram: Pt[] = [], tam = (o.folha ?? 0.17), up = new THREE.Vector3(0, 1, 0), fr: Pt[] = [], qx = new THREE.Quaternion(), eu = new THREE.Euler();
    for (let i = 0; i < nR; i++) {
      const w = espalha(i, nR, sem), k0 = 1 + (fbm(w.x * 1.7 + sem + 5, w.z * 1.7 + w.y * 1.4 + 7, 3) - 0.5) * 0.5; if (w.y < -0.80) continue; const fundo = !doente && i % 3 === 0 ? 0.74 : 1, P = new THREE.Vector3(w.x * R, w.y * H, w.z * R).multiplyScalar(k0 * fundo).add(C), d = w.clone().multiplyScalar(0.8).add(new THREE.Vector3((rnd(i + 0.3) - 0.5) * 1.1, -0.15 + 0.5 * (rnd(i + 0.6) - 0.5), (rnd(i + 0.9) - 0.5) * 1.1)).normalize(), LR = (0.24 + 0.12 * rnd(i + 0.44)) * esc, ini = P.clone().addScaledVector(d, -LR);
      qx.setFromUnitVectors(up, d); eu.setFromQuaternion(qx, "YXZ"); if (o.livre?.(P)) continue; ram.push({ p: [ini.x, ini.y, ini.z], s: [1, LR, 1], rx: eu.x, ry: eu.y, rz: eu.z });
      const lado = new THREE.Vector3().crossVectors(d, up).normalize(); for (let j = 0; j < nF; j++) {
        if (doente && rnd(i * 5 + j) < 0.16) continue; const q = (j + 0.6) / nF, p = ini.clone().addScaledVector(d, LR * q), s = j % 2 ? 1 : -1, fd = d.clone().multiplyScalar(j === nF - 1 ? 1.2 : 0.55).addScaledVector(lado, s * (j === nF - 1 ? 0.1 : 0.9)).add(new THREE.Vector3((rnd(i * 3 + j) - 0.5) * 0.7, (doente ? -0.55 : -0.28) + 0.4 * (rnd(i * 7 + j) - 0.5), (rnd(i * 11 + j) - 0.5) * 0.7)).normalize(), n = w.clone().multiplyScalar(0.75).add(new THREE.Vector3((rnd(i + j * 2.2) - 0.5) * 0.7, 0.55, 0.32 + (rnd(i + j * 3.3) - 0.5) * 0.6)).normalize();
        if (o.livre?.(p)) { if (doente) continue; p.z -= 0.5; if (o.livre(p)) continue; } const luz = cl(0.5 + 0.5 * n.dot(SOL)), alto = cl((p.y - (cy - H)) / (2 * H)), k = (doente ? 0.80 : 0.58) + (doente ? 0.30 : 0.55) * luz * (0.45 + 0.55 * alto) * fundo, c = new THREE.Color(); if (doente) c.setRGB(k * 1.02, k * (0.97 + 0.05 * rnd(i + j)), k * 0.94); else c.setRGB(k * (0.98 + 0.3 * rnd(i * 2 + j) * alto), k * 1.04, k * (0.92 - 0.1 * rnd(i + j)));
        F[(i + j) % 2].push({ p: [p.x, p.y, p.z], d: fd, n, s: tam * (0.78 + 0.5 * rnd(i * 13 + j)) * (doente ? 0.92 : 1.08), cor: c }); } }
    const gF = folhaG(4); for (let k = 0; k < 2; k++) G.add(folhas(F[k], folhaMat(folhaTex2(doente, k), 0.013), gF)); { const im = instancia(new THREE.CylinderGeometry(0.0028 * esc, 0.0048 * esc, 1, 4).translate(0, 0.5, 0), lamb({ color: doente ? "#8a7a40" : "#5c6a34" }), ram, false); im.layers.set(NOINK); G.add(im); }
    // miolo escuro: a copa sadia não deixa ver o outro lado
    if (!doente) { const m = mesh(bolota(3, 0.3, 2), lamb({ map: copaTex(false), color: "#7c9c74" }), 0, cy, o.livre ? -0.2 : 0); m.scale.set(R * 0.66, H * 0.68, R * 0.6); m.layers.set(NOINK); G.add(m); }
    const nL = o.frutas ?? (doente ? 11 : 84); for (let i = 0; i < nL; i++) { const w = espalha(i, nL, sem * 2 + 1), k0 = doente ? 0.86 : 0.97; if (w.y > 0.82) continue; const P = new THREE.Vector3(w.x * R, w.y * H * 0.92 - 0.04, w.z * R).multiplyScalar(k0 * (0.94 + 0.12 * rnd(i + sem))).add(C); if (o.livre?.(P)) continue; fr.push({ p: [P.x, P.y, P.z], s: (doente ? 0.026 + 0.008 * rnd(i) : 0.054 + 0.012 * rnd(i)) * Math.max(1, esc * 0.8), ry: rnd(i) * 6, rx: (rnd(i + 3) - 0.5) * 0.7, cor: doente ? ["#c9c044", "#d8b43a", "#b4b840"][i % 3] : ["#ff8c1a", "#ff9a26", "#ff7d10", "#ffa534"][i % 4] }); }
    { const o = laranjas(fr); if (!doente) acende(o); G.add(o); }
  }
}

/** miolo da copa de perto: bola amassada com a textura em volta (sem folha esticada) */
const mioloG = (k: number) => { const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.07 * Math.sin(x * 5 + k * 2) * Math.cos(z * 5 + y * 3); p.setXYZ(i, x * f, y * f, z * f); } g.computeVertexNormals(); return g; };
/** uma árvore do fundo: x, z, tamanho */
export type Arv = [number, number, number];
export class Laranjal {
  g = new THREE.Group(); private pares: { m: THREE.MeshLambertMaterial; d: THREE.Texture; v: THREE.Texture; e?: boolean }[] = []; private frD: THREE.Object3D; private frV: THREE.Object3D; private copaD: THREE.Object3D[] = []; private copaV: THREE.Object3D[] = []; private est = -1; private miolo!: THREE.MeshLambertMaterial;
  constructor(l: Arv[], h: (x: number, z: number) => number, perto = 21) {
    const tr: Pt[] = [], fa: Pt[] = [], A: Pt[][] = [[], []], cD: Pt[][] = [[], []], cV: Pt[][] = [[], []], fD: Pt[] = [], fV: Pt[] = [];
    l.forEach(([x, z, s], i) => {
      const y = h(x, z), al = 1.32 * s, r = 1.12 * s, c = 0.86 + 0.24 * rnd(i + 0.7), cor = `rgb(${Math.round(255 * Math.min(1, c * (0.94 + 0.1 * rnd(i)))) },${Math.round(255 * Math.min(1, c))},${Math.round(230 * Math.min(1, c))})`; tr.push({ p: [x, y - 0.05, z], s: [s, s, s], ry: i });
      (z < -40 ? fa : A[i % 2]).push({ p: [x, y + al, z], s: [r * (0.9 + 0.2 * rnd(i + 2)), r * (0.92 + 0.14 * rnd(i + 4)), r * (0.9 + 0.2 * rnd(i + 6))], ry: rnd(i + 8) * TAU, cor });
      if (z > -perto) { const n = z > -11 ? 58 : 44; for (let k = 0; k < n; k++) { const w = espalha(k, n, i * 1.7); if (w.y < -0.86 || (w.z < -0.5 && w.y < 0.35)) continue; const e = 0.98 + 0.16 * (rnd(i * 9 + k) - 0.5), kk = 0.62 + 0.42 * cl(0.5 + 0.5 * w.dot(SOL)) * (0.5 + 0.5 * cl(w.y + 0.7)), q: Pt = { p: [x + w.x * r * e, y + al + w.y * r * e, z + w.z * r * e], s: s * (0.82 + 0.3 * rnd(k + i)), ry: Math.atan2(w.x, Math.max(0.25, w.z)) * 0.7, rx: -w.y * 0.95, rz: rnd(k * 3 + i) * TAU, cor: `rgb(${Math.round(255 * kk)},${Math.round(255 * Math.min(1, kk * 1.03))},${Math.round(238 * kk)})` }; cV[k % 2].push(q); if (rnd(k * 7 + i) > 0.36) cD[k % 2].push({ ...q, s: (q.s as number) * 0.86, cor: `rgb(${Math.round(255 * Math.min(1, kk * 1.2))},${Math.round(255 * Math.min(1, kk * 1.16))},${Math.round(235 * kk)})` }); } }
      if (z > -26) { const nV = z > -perto ? 34 : 15; for (let k = 0; k < nV; k++) { const w = espalha(k, nV, i * 2.9); if (w.z < -0.2 || w.y > 0.85) continue; const f = 1.10; fV.push({ p: [x + w.x * r * f, y + al + w.y * r * f, z + w.z * r * f], s: (0.090 + 0.018 * rnd(k + i)) * s * (z > -perto ? 1 : 1.35), ry: k, cor: ["#ff9420", "#ffa630", "#ff8614"][k % 3] }); if (z > -perto && k % 6 === 0) fD.push({ p: [x + w.x * r, y + al + w.y * r, z + w.z * r], s: 0.036 * s, cor: ["#c9c044", "#d8b43a"][k % 2] }); } }
    });
    const g = this.g, copaM = (d: number) => { const m = lamb({ map: copaTex(true), emissive: "#ffffff", emissiveMap: copaTex(true), emissiveIntensity: d }); this.pares.push({ m, d: copaTex(true), v: copaTex(false), e: true }); return m; };
    const miolo = lamb({ map: rep(copaTex(true), 3, 1.6), emissive: "#ffffff", emissiveMap: rep(copaTex(true), 3, 1.6), emissiveIntensity: 0.05 }); this.pares.push({ m: miolo, d: rep(copaTex(true), 3, 1.6), v: rep(copaTex(false), 3, 1.6), e: true }); this.miolo = miolo; const tG = mergeGeometries([galhoG([[0, 0, 0], [0.03, 0.4, 0], [-0.02, 0.9, 0]], 0.10, 0.07, 5, 8), galhoG([[0, 0.35, 0], [0.2, 0.7, 0.05], [0.42, 1.05, 0.1]], 0.05, 0.03, 4, 5), galhoG([[0, 0.4, 0], [-0.18, 0.75, 0.08], [-0.36, 1.1, 0.1]], 0.05, 0.03, 4, 5)])!;
    g.add(instancia(tG, cascaMat(), tr, false)); for (let k = 0; k < 2; k++) for (const pt of [true, false]) { const m = instancia(pt ? mioloG(k) : bolota(4 + k * 5, 0.26, 3), pt ? miolo : copaM(0.05), A[k].filter((o) => (o.p[2] > -perto) === pt).map((o) => (pt ? { ...o, s: (o.s as V3).map((v) => v * 0.90) as V3 } : o)), false); if (pt) m.layers.set(NOINK); g.add(m); } g.add(instancia(bolota(8, 0.24, 2), copaM(0.1), fa, false));
    const pl = new THREE.PlaneGeometry(1, 1); for (let k = 0; k < 2; k++) { const a = instancia(pl, folhaMat(cachoTex(true, k), 0.03, 0.16), cD[k], false), b = instancia(pl, folhaMat(cachoTex(false, k), 0.03, 0.12), cV[k], false); for (const o of [a, b]) { o.layers.set(NOINK); o.receiveShadow = true; g.add(o); } this.copaD.push(a); this.copaV.push(b); }
    this.frD = laranjas(fD); this.frV = laranjas(fV); g.add(this.frD, this.frV); this.frD.traverse((o) => { o.castShadow = false; }); this.frV.traverse((o) => { o.castShadow = false; }); acende(this.frV);
  }
  saude(v: boolean) { const e = v ? 1 : 0; for (const o of this.copaD) o.visible = !v; for (const o of this.copaV) o.visible = v; this.frD.visible = !v; this.frV.visible = v; if (e === this.est) return; this.est = e; this.miolo.color.set(v ? "#a8b8a0" : "#d8d0a0"); for (const p of this.pares) { p.m.map = v ? p.v : p.d; if (p.e) p.m.emissiveMap = p.m.map; } }
}

/** folha grande de perto, com o galhinho. O meio da folha fica em FOLHA (coordenada do pomar) */
export class FolhaHeroi {
  g = new THREE.Group(); private fo = new THREE.Group(); private folha: THREE.Mesh; private base: Float32Array; private viz: THREE.InstancedMesh; private galho = new THREE.Group(); private escala = 0;
  constructor(doente = true) {
    const geo = new THREE.PlaneGeometry(1, 0.5, 26, 12).translate(0.5, 0, 0); this.base = Float32Array.from(geo.attributes.position.array); const t = folhaTex2(doente, 0, 1024);
    this.folha = new THREE.Mesh(geo, lamb({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.16 })); this.folha.castShadow = this.folha.receiveShadow = true; this.folha.layers.set(NOINK); this.fo.add(this.folha); this.g.position.set(...FOLHA); this.g.add(this.galho); this.galho.add(this.fo);
    const pe: V3 = [-0.118, 0.052, -0.004]; this.fo.position.set(...pe); // ramo que vem da copa, por cima e por trás da folha
    this.galho.add(mesh(galhoG([[-0.42, 0.02, -0.34], [-0.27, 0.10, -0.12], pe, [0.02, 0.115, -0.05], [0.14, 0.10, -0.09]], 0.0095, 0.004, 22, 7), lamb({ color: doente ? "#8f8a42" : "#5f7434" })));
    const l: Fo[] = []; for (const [x, y, z, a, s] of [[-0.24, 0.10, -0.10, 2.5, 0.12], [-0.20, 0.09, -0.08, -2.3, 0.13], [0.02, 0.115, -0.06, 0.9, 0.12], [0.13, 0.10, -0.09, 0.35, 0.13], [0.13, 0.10, -0.09, -0.5, 0.11], [-0.32, 0.07, -0.2, 1.9, 0.13]]) l.push({ p: [x, y, z], d: new THREE.Vector3(Math.cos(a), Math.sin(a), 0.15), n: new THREE.Vector3(0.1, 0.35, 1), s, cor: new THREE.Color(0.92, 0.92, 0.88) }); this.viz = folhas(l, folhaMat(folhaTex2(doente, 1), 0.006), folhaG(4)); this.galho.add(this.viz);
  }
  update(t: number, perto: boolean, tem: boolean, puxa: number, pende = false) {
    const s = perto ? 0.33 : pende ? 0.26 : 0.19; this.fo.visible = tem; if (this.escala !== s) { this.escala = s; this.fo.scale.setScalar(s); } const v = Math.sin(t * 2.6) * 0.6 + Math.sin(t * 6.3 + 1) * 0.3; this.fo.rotation.set(0.06 * v, -0.14 + 0.10 * v, (pende ? -1.62 : -0.36) + 0.055 * v);
    this.galho.rotation.set(0, 0, -0.02 * v); this.galho.position.set(0.03 * puxa, -0.05 * puxa, 0.05 * puxa); // tranco quando a folha solta
    const d = t - 27.1; if (d > 0 && d < 1.2) { this.galho.rotation.z += 0.16 * Math.exp(-d * 4) * Math.cos(d * 22); this.galho.position.set(0, 0.02 * Math.exp(-d * 4) * Math.sin(d * 22), 0); }
    const p = this.folha.geometry.attributes.position as THREE.BufferAttribute, B = this.base; for (let i = 0; i < p.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], b = Math.abs(y); p.setZ(i, b * 0.34 - 0.20 * x * x + 0.012 * Math.sin(x * 19 + y * 6 + t * 7) * (0.3 + b * 3) + 0.028 * x * Math.sin(t * 8.2 + x * 4)); } p.needsUpdate = true; this.folha.geometry.computeVertexNormals(); void ss;
  }
}
