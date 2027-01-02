// O planetinha roxo: chão curvo de verdade (esfera de raio R), rua que dá a volta nele, casas e árvores tortas, a Grande Torre, o anel
// laranja no céu, o canto do hospital e o outro planeta. Tudo é posto com `lugar(s, z)`: s = metros pela rua, z = para o lado da câmera.
import * as THREE from "three";
import { NOINK } from "../pisa/ink";
import { Boneco, INK, V, add, canvas, digito, formaEstrela, luz, mat, rbox, sph, ss } from "./bonecos";

export const R = 24, VOLTA = Math.PI * 2 * R, CHAO = 0.03;
/** posição e "para cima" num ponto do planeta, com y = altura sobre o chão */
export const lugar = (s: number, z = 0, h = CHAO) => {
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -s / R).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), z / R));
  const p = V(0, R + h, 0).applyQuaternion(q); p.y -= R; return new THREE.Matrix4().compose(p, q, V(1, 1, 1));
};
const poe = (g: THREE.Object3D, s: number, z: number, yaw = 0, h = CHAO) => { lugar(s, z, h).decompose(g.position, g.quaternion, new THREE.Vector3()); g.rotateY(yaw); return g; };
export const rnd = (seed: number) => { let a = seed * 7919 + 13; return () => { a = (a * 16807 + 11) % 2147483647; return a / 2147483647; }; };
export const TORRE = { s: 5.5, z: -10.5, H: 9, RE: 2.15 };
export const mTorre = lugar(TORRE.s, TORRE.z);
/** ponto da escada em espiral: q = 0 (chão) a 1 (plataforma) */
export const VOLTAS = 1.9, escada = (q: number) => { const a = 2.2 + q * VOLTAS * Math.PI * 2; return { a, p: V(Math.sin(a) * TORRE.RE, q * TORRE.H + 0.12, Math.cos(a) * TORRE.RE), yaw: a + Math.PI / 2 }; };

/** mancha com borda redonda, colada na curva do chão */
const mancha = (pai: THREE.Object3D, cor: string, s: number, z: number, r: number, seed: number, h = 0.03, esf = R) => {
  const q = rnd(seed), F = [2, 3, 5].map((k) => [k, q() * 6.28, (0.22 / k) * (0.6 + q())]), N = 56, A = 7, pos: number[] = [], idx: number[] = [];
  const raio = (a: number) => r * (1 + F.reduce((n, [k, f, w]) => n + Math.sin(a * k + f) * w * 1.4, 0));
  for (let i = 0; i <= A; i++) for (let j = 0; j < N; j++) { const a = (j / N) * Math.PI * 2, u = i / A, rr = raio(a) * u, alt = i === A ? -0.05 : h * (1 - Math.max(0, u - 0.8) * 2); const p = V(rr * Math.cos(a), 0, rr * Math.sin(a)), d = V(p.x, esf, p.z).normalize().multiplyScalar(esf + alt); pos.push(d.x, d.y - esf, d.z); }
  for (let i = 0; i < A; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N), c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = add(pai, g, mat(cor, 0.2), 0, 0, 0, { cast: false }); if (esf === R) poe(m, s, z, 0, 0); return m;
};
/** faixa ao longo da rua (segue a volta inteira) */
const faixa = (pai: THREE.Object3D, cor: string, z0: number, z1: number, h: number) => {
  const N = 200, pos: number[] = [], idx: number[] = [], P = [[z0, -0.05], [z0 + 0.03, h], [(z0 + z1) / 2, h], [z1 - 0.03, h], [z1, -0.05]];
  for (let i = 0; i <= N; i++) for (const [z, y] of P) { const p = V().setFromMatrixPosition(lugar((i / N) * VOLTA, z, y)); pos.push(p.x, p.y, p.z); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, c = a + 5; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const mm = mat(cor, 0.15).clone(); mm.side = THREE.DoubleSide; return add(pai, g, mm, 0, 0, 0, { cast: false });
};
type Lampada = { m: THREE.MeshBasicMaterial; on: THREE.Color; off: THREE.Color; p: THREE.Vector3; f: number };

const casa = (k: number, L: (m: THREE.MeshBasicMaterial, on: string, kk?: number, off?: string) => void) => {
  const g = new THREE.Group(), q = rnd(k + 3), par = ["#ffe9c9", "#ffd0dc", "#bfeee6", "#ffe38a", "#d9c8ff"][k % 5], tel = ["#f0443a", "#ff8a1f", "#3f7be0", "#8a3fd6", "#18a98c"][(k * 3 + 1) % 5], w = 2.3 + q() * 0.7, h = 2.3 + q() * 1.1, d = 2.1, torto = (q() - 0.5) * 0.28;
  const janela = (x: number, y: number, z: number, ry = 0, r = 0.34) => { const j = new THREE.Group(); j.position.set(x, y, z); j.rotation.y = ry; add(j, rbox(r * 2 + 0.16, r * 2 + 0.16, 0.12, 0.05), mat("#7a4326")); const vm = luz("#ffd75a", 1); L(vm, "#ffce4a", 1.25, "#31528c"); add(j, new THREE.PlaneGeometry(r * 2, r * 2), vm, 0, 0, 0.065, { noink: true }); for (const a of [0, Math.PI / 2]) add(j, rbox(0.055, r * 2, 0.05, 0.02), mat("#7a4326"), 0, 0, 0.07).rotation.z = a; g.add(j); };
  if (k % 4 === 3) { // casa-cogumelo
    const c = add(g, new THREE.LatheGeometry([[1.05, -0.2], [1.12, 0.3], [1.0, 1.3], [0.9, 2.1], [0, 2.3]].map(([a, b]) => new THREE.Vector2(a, b)), 32), mat(par)); c.scale.z = 0.95;
    const t = add(g, new THREE.SphereGeometry(1.75, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(tel), 0, 1.9, 0); t.scale.y = 0.85; add(g, new THREE.CircleGeometry(1.75, 36).rotateX(Math.PI / 2), mat("#fff0d8"), 0, 1.9, 0);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.35, e = 0.55 + (i % 3) * 0.28, b = add(g, sph(0.26 - (i % 2) * 0.07, 16, 12), mat("#fff6e6"), Math.sin(a) * Math.cos(e) * 1.72, 1.9 + Math.sin(e) * 1.47, Math.cos(a) * Math.cos(e) * 1.72); b.scale.setScalar(0.9); }
    janela(0.48, 1.25, 0.9, 0.42, 0.27);
  } else {
    const b = add(g, rbox(w, h + 0.4, d, 0.12), mat(par), 0, h / 2 - 0.2, 0); b.geometry = b.geometry.clone(); const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + 0.5; p.setX(i, p.getX(i) * (0.9 + 0.16 * y)); } b.geometry.computeVertexNormals();
    const s = new THREE.Shape(); s.moveTo(-w * 0.66, 0); s.lineTo(w * 0.66, 0); s.lineTo(w * 0.1, h * 0.5); s.quadraticCurveTo(0, h * 0.56, -w * 0.1, h * 0.5); s.closePath(); const tg = new THREE.ExtrudeGeometry(s, { depth: d + 0.3, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }); add(g, tg, mat(tel), 0, h - 0.06, -(d + 0.3) / 2);
    add(g, rbox(0.36, 0.95, 0.36, 0.05), mat("#9b93ad"), w * 0.32, h + h * 0.36, -0.2); add(g, rbox(0.5, 0.18, 0.5, 0.05), mat("#7d7592"), w * 0.32, h + h * 0.36 + 0.5, -0.2);
    janela(w * 0.22, h * 0.56, d / 2 + 0.02); janela(0, h + h * 0.2, d / 2 + 0.24, 0, 0.19);
  }
  const px = k % 4 === 3 ? -0.3 : -w * 0.22, pz = k % 4 === 3 ? 0.99 : d / 2 + 0.03; add(g, new THREE.CapsuleGeometry(0.34, 0.66, 6, 20).scale(1, 1, 0.2), mat("#a3522a"), px, 0.52, pz); add(g, sph(0.045), mat("#ffe715", 0.7), px + 0.18, 0.55, pz + 0.09);
  g.rotation.z = torto; return g;
};
const arvore = (k: number) => {
  const g = new THREE.Group(), q = rnd(k + 91), h = 1.3 + q() * 0.9, v = ["#8fd414", "#6fc21e", "#a6e02a"][k % 3], c = new THREE.CatmullRomCurve3([V(0, -0.2, 0), V(0.12, h * 0.5, 0), V(-0.08, h, 0.03)]); add(g, new THREE.TubeGeometry(c, 14, 0.13, 10), mat("#a3522a"));
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.42 : 0, y = h + 0.5 + (i % 3) * 0.3 - 0.15; add(g, sph(0.46 - (i % 3) * 0.05, 18, 14), mat(v), Math.cos(a) * r - 0.05, y, Math.sin(a) * r); } return g;
};
const poste = (L: (m: THREE.MeshBasicMaterial, on: string, k?: number, off?: string) => void, cor = "#ffe96b") => {
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3([V(0, -0.2, 0), V(0.04, 1.3, 0), V(0.1, 2.3, 0), V(0.42, 2.65, 0), V(0.66, 2.42, 0)]); add(g, new THREE.TubeGeometry(c, 26, 0.055, 10), mat("#4b2a78")); add(g, new THREE.CylinderGeometry(0.16, 0.2, 0.2, 16), mat("#4b2a78"), 0, 0.06, 0); add(g, new THREE.ConeGeometry(0.24, 0.2, 20), mat("#ff8a1f"), 0.66, 2.42, 0); const m = luz(cor); L(m, cor, 1.7, "#5d5a86"); add(g, sph(0.155, 18, 14), m, 0.66, 2.28, 0, { recv: false }); return g;
};

// ------------------------------------------------------------------ números que brilham: o "zero" que cai do visor
export const GZERO = (() => { const g = new THREE.TorusGeometry(0.5, 0.2, 18, 40); g.scale(0.86, 1.2, 1); return g; })();
export const MZERO = (() => { const m = new THREE.MeshPhongMaterial({ color: "#8dff2e", emissive: "#4fae00", emissiveIntensity: 0.55, specular: "#ffffff", shininess: 50 }); return m; })();

export type Luz = { noite: number; /** energia da cidade num ponto a d metros da torre */ forca: (d: number) => number; visorTorre?: number; torre: number; sol?: number; topo?: boolean };
export class Mundo {
  raiz = new THREE.Group(); cidade = new THREE.Group(); torre = new THREE.Group(); hosp = new THREE.Group(); outro = new THREE.Group(); ceu: THREE.Mesh; estrelas: THREE.InstancedMesh; nuvens: THREE.Group[] = [];
  hemi = new THREE.HemisphereLight("#ffffff", "#8a5ad0", 1); sol = new THREE.DirectionalLight("#fff", 2); contra = new THREE.DirectionalLight("#9fb4ff", 0.5); brilho = new THREE.PointLight("#c8ff5a", 0, 26, 1.4); visorLuz = new THREE.PointLight("#ff4a30", 0, 3.2, 1.6);
  lamp: Lampada[] = []; orbe!: THREE.MeshBasicMaterial; halo!: THREE.Sprite; placar!: THREE.MeshBasicMaterial; placarT = new Map<string, THREE.Texture>(); feixes = new THREE.Group(); anel: THREE.Mesh; nicoE!: Boneco; berco4!: THREE.Group; outroLuz!: THREE.Sprite; janelaCeu!: THREE.Mesh;
  private ceuM: THREE.ShaderMaterial;
  constructor() {
    const C = this.cidade, rr = this.raiz; rr.add(C, this.torre, this.hosp, this.outro, this.hemi, this.sol, this.sol.target, this.contra, this.contra.target, this.brilho, this.visorLuz);
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); this.sol.shadow.bias = -0.0004; this.sol.shadow.normalBias = 0.03; const sc = this.sol.shadow.camera; sc.left = sc.bottom = -13; sc.right = sc.top = 13; sc.near = 1; sc.far = 70;
    this.ceuM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, up: { value: V(0, 1, 0) } }, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
      fragmentShader: "uniform vec3 a,b,c,up; varying vec3 p; void main(){ float h = dot(normalize(p), up); vec3 k = h < 0.12 ? mix(a,b,smoothstep(-0.5,0.12,h)) : mix(b,c,smoothstep(0.12,0.85,h)); gl_FragColor = vec4(k,1.0);} " });
    this.ceu = add(rr, new THREE.SphereGeometry(420, 32, 20), this.ceuM, 0, 0, 0, { noink: true, recv: false }); this.ceu.frustumCulled = false; this.ceu.renderOrder = -10;
    const q = rnd(5), NE = 420; this.estrelas = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: "#fff4cf", fog: false, transparent: true, depthWrite: false }), NE); const mm = new THREE.Matrix4();
    for (let i = 0; i < NE; i++) { const u = q() * 2 - 1, a = q() * 6.283, k = Math.sqrt(1 - u * u), e = 0.35 + q() * q() * 1.3; mm.makeScale(e, e, e).setPosition(k * Math.cos(a) * 330, u * 330, k * Math.sin(a) * 330); this.estrelas.setMatrixAt(i, mm); } this.estrelas.layers.set(NOINK); this.estrelas.frustumCulled = false; this.estrelas.renderOrder = -9; rr.add(this.estrelas);

    // ---- chão
    add(C, new THREE.SphereGeometry(R, 140, 100), mat("#8b35e6", 0.2), 0, -R, 0, { cast: false });
    for (let i = 0; i < 46; i++) { const s = (i * 61.8) % VOLTA, z = (i % 2 ? 1 : -1) * (4.2 + ((i * 37) % 100) / 100 * 13); if (Math.hypot(((s - TORRE.s + VOLTA / 2) % VOLTA) - VOLTA / 2, z - TORRE.z) < 4.5) continue; mancha(C, i % 4 === 1 ? "#a95cf5" : "#a3df18", s, z, 1.3 + ((i * 53) % 100) / 60, i + 1); }
    faixa(C, "#ffcf9a", -2.1, 2.1, CHAO); for (const z of [-2.2, 2.08]) faixa(C, "#ff8a1f", z, z + 0.16, 0.1);
    for (let i = 0; i < 96; i++) { const s = (i / 96) * VOLTA, z = ((i * 29) % 10) / 10 * 3 - 1.5, b = add(C, rbox(0.62 + (i % 3) * 0.14, 0.02, 0.4, 0.01), mat(i % 2 ? "#f7bb80" : "#ffdcb4"), 0, 0, 0, { cast: false }); poe(b, s, z, (i % 5) * 0.2 - 0.4, CHAO); }
    mancha(C, "#ffcf9a", TORRE.s - 0.3, TORRE.z + 2.6, 4.6, 77, 0.032);
    const L = (pai: () => THREE.Vector3) => (m: THREE.MeshBasicMaterial, on: string, k = 1.2, off = "#3d4a78") => { const p = pai(); this.lamp.push({ m, on: new THREE.Color(on).multiplyScalar(k), off: new THREE.Color(off), p, f: 0 }); };
    const pt = V().setFromMatrixPosition(mTorre);
    for (let i = 0; i < 24; i++) { const s = (i / 24) * VOLTA + 1.2, ds = ((s - TORRE.s + VOLTA / 2) % VOLTA) - VOLTA / 2, perto = Math.abs(ds) < 3.6; if (perto) continue; const p = V().setFromMatrixPosition(lugar(s, -6, 1.5)), g = new THREE.Group(); g.add(casa(i, L(() => p))); poe(g, s, -5.6 - (i % 3) * 0.7, (i % 5 - 2) * 0.09); C.add(g); }
    for (const [s, z, k, e] of [[-1.3, -5.6, 2, 0.92], [-4.4, -8.6, 5, 1], [0.6, -8.8, 7, 0.95], [11.6, -8.6, 9, 1], [-8.2, -9.2, 12, 1.05], [14.5, -9.8, 14, 1]] as number[][]) { const p = V().setFromMatrixPosition(lugar(s, z, 1.5)), g = new THREE.Group(); g.add(casa(k, L(() => p))); g.scale.setScalar(e); poe(g, s, z, 0.06); C.add(g); }
    // varal de luzinhas entre os postes da praça
    for (const [s0, s1, z, h] of [[-7.0, -2.6, -2.5, 2.75], [-2.6, 1.8, -2.5, 2.75], [1.8, 6.2, -2.5, 2.75], [6.2, 10.6, -2.5, 2.75]]) { const P: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const k = i / 12; P.push(V().setFromMatrixPosition(lugar(s0 + (s1 - s0) * k, z, h - Math.sin(k * Math.PI) * 0.6))); } add(C, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.014, 6), mat("#2b1740")); for (const s of [s0, s1]) { const g = new THREE.Group(); add(g, new THREE.CapsuleGeometry(0.05, 2.8, 4, 10), mat("#4b2a78"), 0, 1.35, 0); poe(g, s, z); C.add(g); } for (let i = 1; i < 12; i++) { const c = ["#ffe715", "#ff6fa8", "#6fe0ff", "#9dff3a", "#ff9a3c"][i % 5], m = luz(c), p = P[i]; L(() => p)(m, c, 1.5, "#6a6796"); const b = add(C, sph(0.085, 14, 10), m, p.x, p.y - 0.09, p.z, { recv: false }); b.scale.y = 1.2; } }
    for (let i = 0; i < 15; i++) { const s = (i / 15) * VOLTA + 3, z = -12 - (i % 2) * 2; if (Math.abs(((s - TORRE.s + VOLTA / 2) % VOLTA) - VOLTA / 2) < 7) continue; const p = V().setFromMatrixPosition(lugar(s, z, 1.5)), g = new THREE.Group(); g.add(casa(i + 31, L(() => p))); poe(g, s, z, 0.1); C.add(g); }
    for (let i = 0; i < 9; i++) { const s = 12 + i * 15.2, p = V().setFromMatrixPosition(lugar(s, 9, 1.5)), g = new THREE.Group(); g.add(casa(i + 60, L(() => p))); poe(g, s, 9.5, Math.PI); C.add(g); }
    for (let i = 0; i < 46; i++) { const s = i * 3.31 + 0.8, z = i % 3 === 0 ? 7.6 : i % 3 === 1 ? -3.5 - (i % 2) * 0.4 : -9.4; const ds = ((s - TORRE.s + VOLTA / 2) % VOLTA) - VOLTA / 2; if ((Math.abs(ds) < 8.5 && z > -4.5) || (Math.abs(ds) < 5.5 && z < -4) || (z > -4 && z < 0 && i % 2)) continue; const g = arvore(i); g.scale.setScalar(0.85 + (i % 4) * 0.12); poe(g, s, z, i); C.add(g); }
    for (let i = 0; i < 18; i++) { const s = i * (VOLTA / 18) + 1.5; if (s > VOLTA - 8 || s < 11.5) continue; const p = V().setFromMatrixPosition(lugar(s, -2.5, 2)), g = poste(L(() => p)); poe(g, s, -2.55, Math.PI / 2 * -1); C.add(g); }
    for (let i = 0; i < 60; i++) { const s = i * 2.51, z = (i % 2 ? 1 : -1) * (2.9 + (i % 5) * 0.35), g = new THREE.Group(); add(g, new THREE.CapsuleGeometry(0.02, 0.24, 4, 6), mat("#4f9a1c"), 0, 0.1, 0); add(g, sph(0.1, 14, 10), mat(["#ffe715", "#ff8a1f", "#ff6fa8", "#58d6ff"][i % 4]), 0, 0.3, 0); if (Math.abs(s - TORRE.s) < 5 && z < -2) continue; poe(g, s, z, 0); C.add(g); }
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); for (let j = 0; j < 5; j++) add(g, sph(0.9 - Math.abs(j - 2) * 0.17, 18, 12), mat("#fff3ff", 0.1), (j - 2) * 0.85, (j % 2) * 0.25, 0, { cast: false, recv: false }); poe(g, i * (VOLTA / 9) + 4, -11 + (i % 3) * 4 - 6, 0, 10 + (i % 3) * 2.2); this.nuvens.push(g); C.add(g); }
    const an = new THREE.TorusGeometry(92, 1.25, 16, 240); this.anel = add(C, an, luz("#ff9a3c", 1), 0, -R, 0, { noink: true, recv: false }); this.anel.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.2, 0.8, 0.6).normalize()); this.anel.scale.z = 1.5;

    // ---- Grande Torre
    const T = this.torre, H = TORRE.H; T.applyMatrix4(mTorre); const creme = mat("#fff0d2"), rx = mat("#6b2fc4"), lar = mat("#ff8420"), lp = L(() => pt);
    add(T, new THREE.CylinderGeometry(1.75, 2.0, 1.1, 48), rx, 0, 0.35, 0); add(T, new THREE.TorusGeometry(1.78, 0.1, 10, 48).rotateX(Math.PI / 2), lar, 0, 0.92, 0);
    add(T, new THREE.LatheGeometry([[1.5, 0.8], [1.36, 2], [1.28, 4.5], [1.3, 7], [1.42, H]].map(([a, b]) => new THREE.Vector2(a, b)), 48), creme);
    for (const y of [2.4, 4.6, 6.8]) { const m = luz("#9dff3a"); lp(m, "#9dff3a", 1.5, "#3f4a5e"); add(T, new THREE.TorusGeometry(1.34, 0.075, 10, 48).rotateX(Math.PI / 2), m, 0, y, 0, { recv: false }); }
    const ND = 46; for (let i = 0; i < ND; i++) { const e = escada((i + 0.5) / ND); const d = add(T, rbox(1.0, 0.2, 0.62, 0.05), i % 2 ? lar : mat("#ffb056")); d.position.copy(e.p).setY(e.p.y - 0.14); d.rotation.y = e.a; if (i % 3 === 0) { const a = e.a, pp = V(Math.sin(a) * 2.68, e.p.y, Math.cos(a) * 2.68); add(T, new THREE.CapsuleGeometry(0.03, 0.7, 4, 8), rx, pp.x, pp.y + 0.3, pp.z); const m = luz("#ffe96b"); lp(m, "#ffe96b", 1.5, "#5d5a86"); add(T, sph(0.085, 14, 10), m, pp.x, pp.y + 0.74, pp.z, { recv: false }); } }
    // tomadas da base: painel com dois furos (o cabo do Nico não entra)
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36, g = new THREE.Group(); g.position.set(Math.sin(a) * 1.9, 0.62, Math.cos(a) * 1.9); g.rotation.y = a; add(g, rbox(0.36, 0.36, 0.12, 0.05), mat("#dfe8f4")); add(g, new THREE.CylinderGeometry(0.11, 0.11, 0.05, 24).rotateX(Math.PI / 2), mat("#5b6b86"), 0, 0, 0.045); for (const s of [-1, 1]) add(g, rbox(0.026, 0.06, 0.02, 0.008), mat("#12091c"), s * 0.035, 0, 0.072); const m = luz("#9dff3a"); lp(m, "#9dff3a", 1.6, "#5a2030"); add(g, sph(0.022, 10, 8), m, 0.12, 0.13, 0.065, { recv: false }); T.add(g); }
    // plataforma
    add(T, new THREE.CylinderGeometry(3.7, 3.3, 0.35, 64), rx, 0, H - 0.17, 0); add(T, new THREE.CylinderGeometry(3.5, 3.5, 0.04, 64), mat("#ffcf9a"), 0, H, 0); add(T, new THREE.TorusGeometry(3.62, 0.055, 10, 72).rotateX(Math.PI / 2), lar, 0, H + 0.78, 0);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; add(T, new THREE.CapsuleGeometry(0.035, 0.7, 4, 8), lar, Math.sin(a) * 3.62, H + 0.38, Math.cos(a) * 3.62); }
    add(T, new THREE.CylinderGeometry(0.85, 1.0, 2.9, 40), creme, 0, H + 1.45, 0); add(T, new THREE.TorusGeometry(0.9, 0.09, 10, 40).rotateX(Math.PI / 2), lar, 0, H + 2.9, 0);
    // painel do buraco em forma de estrela, na altura do peito do Nico
    const pn = new THREE.Group(); pn.position.set(0, H + 0.82, 0.93); pn.rotation.x = -0.05; T.add(pn); add(pn, rbox(0.62, 0.62, 0.16, 0.07), rx); add(pn, new THREE.TorusGeometry(0.2, 0.03, 10, 32), mat("#ffe715", 0.7), 0, 0, 0.085); add(pn, formaEstrela(0.112, 0.004), luz("#08040c"), 0, 0, 0.083, { noink: true }); const br = formaEstrela(0.135, 0.004); const bm = luz("#ffb400", 0.9); add(pn, br, bm, 0, 0, 0.079, { noink: true }); for (const [x, y] of [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.24], [0.24, -0.24]]) add(pn, sph(0.03, 10, 8), mat("#c9b6ee", 0.7), x, y, 0.08);
    // placar da torre
    this.placar = new THREE.MeshBasicMaterial({ fog: false }); const pl = new THREE.Group(); pl.position.set(0, H + 2.22, 1.02); T.add(pl); add(pl, rbox(2.16, 0.58, 0.16, 0.07), mat("#2b1740")); add(pl, new THREE.PlaneGeometry(2.0, 0.43), this.placar, 0, 0, 0.085, { noink: true, recv: false }); 
    this.orbe = luz("#b8ff4a"); this.lamp.push({ m: this.orbe, on: new THREE.Color("#b8ff4a").multiplyScalar(1.7), off: new THREE.Color("#4a4470"), p: pt, f: 0 }); add(T, sph(0.95, 36, 26), this.orbe, 0, H + 4.0, 0, { recv: false, cast: false }); add(T, new THREE.TorusGeometry(1.25, 0.07, 10, 48).rotateX(1.2), lar, 0, H + 4.0, 0); add(T, new THREE.CapsuleGeometry(0.05, 0.7, 4, 8), rx, 0, H + 5.3, 0);
    const ht = canvas(256, 256, (g) => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, "rgba(255,255,255,.9)"); d.addColorStop(0.25, "rgba(255,255,255,.35)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
    const spr = (c: string) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.layers.set(NOINK); return s; };
    this.halo = spr("#b8ff4a"); this.halo.position.set(0, H + 4.0, 0); this.halo.scale.setScalar(9); T.add(this.halo);
    this.feixes.position.set(0, H + 4.0, 0); T.add(this.feixes); for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(1.5, 26, 20, 1, true); g.translate(0, -13, 0); g.rotateX(Math.PI); const ga = canvas(4, 128, (c) => { const d = c.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(1, "rgba(255,255,255,.5)"); c.fillStyle = d; c.fillRect(0, 0, 4, 128); }); void ga; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(["#b8ff4a", "#ffe715", "#ff8a1f", "#6fe0ff", "#ff7ad0", "#b8ff4a"][i]) }, k: { value: 0 } }, vertexShader: "varying float y; varying vec3 n,v; void main(){ y = position.y/26.0; n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }", fragmentShader: "uniform vec3 c; uniform float k; varying float y; varying vec3 n,v; void main(){ float e = pow(abs(dot(n,v)),1.5); gl_FragColor = vec4(c, k*e*(1.0-y)*0.42); }" }); const b = new THREE.Mesh(g, m); b.layers.set(NOINK); b.rotation.set(0.75, (i / 6) * Math.PI * 2, 0, "YXZ"); b.frustumCulled = false; this.feixes.add(b); }

    // ---- hospital (um canto)
    const B = this.hosp; B.position.set(600, 0, 0); add(B, new THREE.BoxGeometry(14, 0.2, 10), mat("#bfe9e4", 0.25), 0, -0.1, 0, { cast: false }); for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2) add(B, new THREE.BoxGeometry(0.98, 0.012, 0.98), mat("#d9f5f0", 0.25), i, 0.004, j, { cast: false });
    add(B, new THREE.BoxGeometry(14, 6, 0.2), mat("#ffd9a8", 0.1), 0, 3, -2.3, { cast: false }); add(B, rbox(14, 1.15, 0.12, 0.04), mat("#9b59e8", 0.2), 0, 0.55, -2.18, { cast: false }); add(B, rbox(14, 0.1, 0.2, 0.04), mat("#ff8a1f"), 0, 1.15, -2.14); add(B, new THREE.BoxGeometry(0.2, 6, 10), mat("#ffcf96", 0.1), 3.6, 3, 2, { cast: false });
    for (let i = 0; i < 16; i++) { const x = -4.6 + (i % 8) * 1.1, y = 1.75 + Math.floor(i / 8) * 1.75 + (i % 2) * 0.3; if (Math.abs(x + 0.9) < 0.95 && y < 3.4) continue; add(B, i % 3 ? sph(0.12, 14, 10) : formaEstrela(0.16, 0.02), mat(i % 2 ? "#ffb35c" : "#ffe38a"), x, y, -2.18, { cast: false }); }
    const jw = new THREE.Group(); jw.position.set(-0.9, 2.55, -2.16); B.add(jw); add(jw, new THREE.TorusGeometry(0.72, 0.09, 12, 48), mat("#6b2fc4")); this.janelaCeu = add(jw, new THREE.CircleGeometry(0.7, 40), luz("#7fe3ff", 0.95), 0, 0, 0.01, { noink: true }); add(jw, sph(0.26, 24, 18), mat("#8b35e6"), 0.16, -0.05, 0.05).scale.z = 0.2; const a2 = add(jw, new THREE.TorusGeometry(0.38, 0.045, 8, 36), mat("#ff8420"), 0.16, -0.05, 0.07); a2.rotation.set(1.25, 0.25, 0); a2.scale.z = 0.4;
    for (let i = 0; i < 4; i++) { const g = berco(i === 2); g.position.set([-1.76, -0.88, 0, 0.88][i], 0, 0); B.add(g); if (i === 3) this.berco4 = g; }
    const mo = new THREE.Group(); mo.position.set(0, 0, 0); B.add(mo); add(B, rbox(1.0, 1.5, 0.5, 0.08), mat("#ffffff"), 2.5, 0.75, -1.85); for (const y of [0.35, 0.8, 1.2]) { add(B, rbox(0.86, 0.34, 0.04, 0.03), mat("#8fdcd0"), 2.5, y, -1.59); add(B, sph(0.035), mat("#ff8a1f"), 2.5, y, -1.55); } for (let i = 0; i < 3; i++) add(B, new THREE.CylinderGeometry(0.1, 0.1, 0.3, 18), mat(["#ff6fa8", "#58d6ff", "#ffe715"][i]), 2.2 + i * 0.3, 1.66, -1.85);

    // ---- o outro planeta, apagado
    const O = this.outro; O.position.copy(V(-9, TORRE.H + 20, 52).applyMatrix4(mTorre)); const RO = 9; O.quaternion.copy(new THREE.Quaternion().setFromRotationMatrix(mTorre)); O.rotateX(0.35);
    add(O, new THREE.SphereGeometry(RO, 72, 50), mat("#3c4160", 0.12), 0, -RO, 0, { cast: false }); const qz = rnd(8);
    for (let i = 0; i < 26; i++) { const a = qz() * 6.28, e = Math.acos(1 - qz() * 1.35), m = mancha(O, i % 3 ? "#2b2f4a" : "#4d5278", 0, 0, 0.9 + qz() * 1.1, i + 200, 0.03, RO), qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(e, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a)); m.quaternion.copy(qq); m.position.copy(V(0, RO, 0).applyQuaternion(qq)).y -= RO; }
    for (let i = 0; i < 13; i++) { const e = 0.3 + (i % 4) * 0.27, a = i * 2.399 + 0.5, qq = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), e)), g = new THREE.Group(); g.quaternion.copy(qq); g.position.copy(V(0, RO, 0).applyQuaternion(qq)); if (g.position.angleTo(V(0, Math.cos(0.5), -Math.sin(0.5))) < 0.42 || (g.position.z < -5.2 && Math.abs(g.position.x) < 2.2)) continue; g.position.y -= RO; if (i % 2) { const c = casa(i, (m) => m.color.set("#171a2c")); c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.MeshPhongMaterial).isMeshPhongMaterial) m.material = mat(new THREE.Color((m.material as THREE.MeshPhongMaterial).color).lerp(new THREE.Color("#4a5078"), 0.82).getStyle(), 0.1); }); c.scale.setScalar(0.5); g.add(c); } else { const c = new THREE.CatmullRomCurve3([V(0, -0.1, 0), V(0.1, 0.6, 0), V(-0.05, 1.2, 0)]); add(g, new THREE.TubeGeometry(c, 10, 0.06, 8), mat("#3a3550")); for (const [x, y] of [[0.35, 1.35], [-0.4, 1.3], [0.05, 1.6]]) { const d = V(x, y - 0.8, 0), k = add(g, new THREE.CapsuleGeometry(0.03, d.length() * 0.8, 4, 6), mat("#3a3550"), x / 2, (y + 0.8) / 2, 0); k.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } } O.add(g); }
    this.outroLuz = spr("#ff3a26"); O.add(this.outroLuz);
  }
  placarTex(s: string) { let t = this.placarT.get(s); if (!t) { t = canvas(1400, 300, (g) => { g.fillStyle = "#12091c"; g.fillRect(0, 0, 1400, 300); const ch = [...s], n = ch.filter((c) => c !== ".").length, w = 124, gap = 34, pt = 30; let x = 700 - (n * (w + gap) + ch.filter((c) => c === ".").length * pt - gap + (s ? 170 : 0)) / 2; g.shadowColor = "#8dff2e"; g.shadowBlur = 22; for (const c of ch) { if (c === ".") { g.fillStyle = "#8dff2e"; g.beginPath(); g.arc(x - 2, 236, 15, 0, 7); g.fill(); x += pt; } else { digito(g, c, x, 50, w, 200, 30, "#8dff2e", "rgba(255,255,255,.05)"); x += w + gap; } } if (s) { g.fillStyle = "#ffe715"; g.shadowColor = "#ffe715"; g.font = '900 190px "NunitoBlack", sans-serif'; g.textAlign = "left"; g.fillText("%", x - 4, 218); } }); this.placarT.set(s, t); } return t; }
  /** luz, céu e energia do quadro; `anc` = lugar que a câmera olha */
  ambiente(t: number, L: Luz, anc: THREE.Matrix4, lugarId: "rua" | "hosp" | "outro", cam: THREE.PerspectiveCamera) {
    const n = L.noite, h = lugarId === "hosp", mix = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k); this.cidade.visible = this.torre.visible = !h; this.hosp.visible = h; this.outro.visible = lugarId === "outro"; this.ceu.visible = true; this.ceu.position.copy(cam.position); this.estrelas.position.copy(cam.position);
    const up = V(0, 1, 0).transformDirection(anc), u = this.ceuM.uniforms; u.up.value.copy(up); u.a.value.copy(mix("#ffe9a0", "#3a2a7c", n)); u.b.value.copy(mix("#a8f0e4", "#2a2168", n)); u.c.value.copy(mix("#2fb4e6", "#0d0a2e", n)); this.estrelas.visible = n > 0.3 && !h; (this.estrelas.material as THREE.MeshBasicMaterial).opacity = ss((n - 0.3) / 0.5); for (const c of this.nuvens) c.visible = n < 0.6;
    const festa = L.sol ?? 0, topo = L.topo ?? false; (this.anel.material as THREE.MeshBasicMaterial).color.copy(mix("#ffa64d", "#b05a3a", n)).lerp(new THREE.Color("#ffb04a"), festa * 0.7); u.a.value.lerp(new THREE.Color("#ff7ab8"), festa * 0.75); u.b.value.lerp(new THREE.Color("#8a4fe0"), festa * 0.85); u.c.value.lerp(new THREE.Color("#2b1c86"), festa);
    this.hemi.color.copy(mix("#ffffff", "#b9c0ff", n)).lerp(new THREE.Color("#fff0dc"), festa); this.hemi.groundColor.copy(mix("#b884ff", "#5a48b0", n)).lerp(new THREE.Color("#c98aff"), festa); this.hemi.position.copy(up); this.hemi.intensity = h ? 2.1 : 1.75 - 0.25 * n + festa * 0.55 + (lugarId === "outro" ? 0.9 : 0); this.sol.color.copy(mix("#fff0cf", "#c6d0ff", n)).lerp(new THREE.Color("#ffeeb0"), festa); this.sol.intensity = h ? 1.9 : 2.5 - 0.75 * n + festa * 1.0;
    const o = V().setFromMatrixPosition(anc), dir = (x: number, y: number, z: number) => V(x, y, z).transformDirection(anc); this.sol.target.position.copy(o); this.sol.position.copy(o).addScaledVector(dir(-0.45, 1, 0.62), 32); this.contra.target.position.copy(o); this.contra.position.copy(o).addScaledVector(dir(0.7, 0.45, -0.8), 20); this.contra.intensity = 0.55 + 0.5 * n; this.contra.color.set(n > 0.5 ? "#8f7dff" : "#ffd9a0");
    const pt = V().setFromMatrixPosition(mTorre); for (const l of this.lamp) { const d = l.p.distanceTo(pt), f = L.forca(d) * (0.35 + 0.65 * n); l.m.color.copy(l.off).multiplyScalar(0.55 + 0.6 * (1 - n)).lerp(l.on, l.m === this.orbe ? L.forca(d) : f); }
    const f0 = L.torre; (this.halo.material as THREE.SpriteMaterial).opacity = (topo ? 0.12 : 1) * f0 * (0.3 + 0.35 * n) * (1 + 0.06 * Math.sin(t * 5)); this.brilho.intensity = f0 * n * (topo ? 14 : 45); this.brilho.position.copy(V(0, TORRE.H + 4, 0).applyMatrix4(mTorre)); this.feixes.rotation.y = t * 0.5; for (const b of this.feixes.children) ((b as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.k.value = festa; this.feixes.visible = festa > 0.01;
  }
}
const berco = (nico: boolean) => { const g = new THREE.Group(), c = mat(nico ? "#ffe715" : "#ffffff"); add(g, rbox(0.82, 0.1, 0.72, 0.045), c, 0, 0.7, 0); add(g, rbox(0.72, 0.07, 0.62, 0.03), mat("#bfe3ff"), 0, 0.745, 0); for (const s of [-1, 1]) { add(g, rbox(0.06, 0.26, 0.7, 0.028), c, s * 0.385, 0.8, 0); add(g, new THREE.CapsuleGeometry(0.03, 0.6, 4, 8), mat("#9b59e8"), s * 0.34, 0.35, 0.28); add(g, new THREE.CapsuleGeometry(0.03, 0.6, 4, 8), mat("#9b59e8"), s * 0.34, 0.35, -0.28); } add(g, rbox(0.8, 0.34, 0.06, 0.028), c, 0, 0.85, -0.34); add(g, rbox(0.7, 0.05, 0.6, 0.02), mat("#ff8a1f"), 0, 0.28, 0); for (const x of [-0.34, 0.34]) for (const z of [-0.28, 0.28]) add(g, sph(0.055, 12, 10), mat("#3a2352"), x, 0.055, z); return g; };

/** carrinho de mão: origem na roda; os cabos ficam em CABOS (espaço do carrinho, que anda para +x) */
export const CABOS = [V(-1.5, 0.72, 0.3), V(-1.5, 0.72, -0.3)];
export const carrinho = () => {
  const g = new THREE.Group(), roda = new THREE.Group(); roda.position.set(0.12, 0.24, 0); g.add(roda); add(roda, new THREE.TorusGeometry(0.185, 0.055, 12, 32), mat("#3a2352")); add(roda, new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16).rotateX(Math.PI / 2), mat("#ffe715")); for (let i = 0; i < 3; i++) add(roda, rbox(0.035, 0.34, 0.03, 0.01), mat("#ffe715")).rotation.z = (i * Math.PI) / 3; roda.name = "roda";
  const s = new THREE.Shape(); s.moveTo(-0.88, 0.02); s.lineTo(-0.06, 0.02); s.lineTo(0.16, 0.34); s.lineTo(0.09, 0.34); s.lineTo(-0.1, 0.08); s.lineTo(-0.84, 0.08); s.lineTo(-0.94, 0.34); s.lineTo(-1.0, 0.34); s.closePath(); const tg = new THREE.ExtrudeGeometry(s, { depth: 0.66, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); add(g, tg, mat("#ff8420"), 0, 0.42, -0.33);
  for (const z of [-0.345, 0.345]) { const l = new THREE.Shape(); l.moveTo(-0.88, 0.02); l.lineTo(-0.06, 0.02); l.lineTo(0.14, 0.32); l.lineTo(-0.98, 0.32); l.closePath(); add(g, new THREE.ExtrudeGeometry(l, { depth: 0.03, bevelEnabled: false }), mat("#ff8420"), 0, 0.42, z - 0.015); }
  for (const k of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(0.12, 0.24, k * 0.13), V(-0.25, 0.36, k * 0.2), V(-0.9, 0.5, k * 0.28), V(-1.3, 0.68, k * 0.3), V(-1.62, 0.72, k * 0.3)]); add(g, new THREE.TubeGeometry(c, 24, 0.032, 10), mat("#a3522a")); add(g, new THREE.CapsuleGeometry(0.045, 0.16, 4, 10).rotateZ(Math.PI / 2), mat("#3a2352"), -1.53, 0.72, k * 0.3); add(g, new THREE.CapsuleGeometry(0.028, 0.32, 4, 8), mat("#a3522a"), -0.86, 0.24, k * 0.27).rotation.z = 0.12; }
  return g;
};
export { INK };
