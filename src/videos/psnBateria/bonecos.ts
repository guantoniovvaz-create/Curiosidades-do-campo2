// Bonecos 3D do PLANETA SEM NOÇÃO (desenho próprio, parente do mascote da logo): cabeça grande e arredondada, um olho maior que o outro,
// corpo de pera pequeno, mãos simples com polegar, braços e pernas com cotovelo e joelho resolvidos por ALVO (a mão vai exatamente aonde se pede;
// o pé fica parado no chão enquanto apoia). Bateria nas costas com visor de dois dígitos.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { NOINK } from "../pisa/ink";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const INK = "#17071f";
const mats = new Map<string, THREE.Material>();
/** plástico brilhante do mascote: volume liso, brilho pequeno e uma borda clara */
export const mat = (c: string, gloss = 0.35): THREE.MeshPhongMaterial => {
  const k = `${c}|${gloss}`; let m = mats.get(k) as THREE.MeshPhongMaterial | undefined;
  if (!m) {
    m = new THREE.MeshPhongMaterial({ color: c, specular: new THREE.Color(gloss, gloss, gloss), shininess: 42 });
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float bd = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0); outgoingLight += diffuseColor.rgb * bd * 0.35;\n#include <opaque_fragment>"); };
    mats.set(k, m);
  }
  return m;
};
/** cor que brilha sozinha; k > 1 estoura no bloom */
export const luz = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false });
export const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, o: { noink?: boolean; cast?: boolean; recv?: boolean } = {}) => {
  const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = o.cast ?? true; q.receiveShadow = o.recv ?? true; if (o.noink) { q.layers.set(NOINK); q.castShadow = false; } p.add(q); return q;
};
export const sph = (r: number, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);
export const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 4, r);
export const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (x: number) => { const u = c01(x); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------ visor
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", " ": "" };
export const digito = (g: CanvasRenderingContext2D, ch: string, x: number, y: number, w: number, h: number, e: number, on: string, off: string | null) => {
  const S = SEG[ch] ?? "", m = h / 2;
  const hz = (yy: number): [number, number][] => [[x + e * 0.6, yy], [x + e * 1.1, yy - e / 2], [x + w - e * 1.1, yy - e / 2], [x + w - e * 0.6, yy], [x + w - e * 1.1, yy + e / 2], [x + e * 1.1, yy + e / 2]];
  const vt = (xx: number, a: number, b: number): [number, number][] => [[xx, a + e * 0.1], [xx + e / 2, a + e * 0.6], [xx + e / 2, b - e * 0.6], [xx, b - e * 0.1], [xx - e / 2, b - e * 0.6], [xx - e / 2, a + e * 0.6]];
  const P: Record<string, [number, number][]> = { a: hz(y + e / 2), g: hz(y + m), d: hz(y + h - e / 2), f: vt(x + e / 2, y + e / 2, y + m), b: vt(x + w - e / 2, y + e / 2, y + m), e: vt(x + e / 2, y + m, y + h - e / 2), c: vt(x + w - e / 2, y + m, y + h - e / 2) };
  for (const k of "abcdefg") { const c = S.includes(k) ? on : off; if (!c) continue; g.fillStyle = c; g.beginPath(); P[k].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); }
};
export const corCarga = (n: number) => (n <= 15 ? "#ff3326" : n <= 50 ? "#ff9a1f" : "#8dff2e");
const vis = new Map<string, THREE.CanvasTexture>();
/** txt = dois dígitos; rola = posição (0..5) do letreiro 1000000 passando na janela; racha 0..3 */
export const visorTex = (txt: string, racha = 0, rola = -1, apagado = false) => {
  const k = `${txt}|${racha}|${rola}|${apagado}`; let t = vis.get(k); if (t) return t;
  t = canvas(448, 300, (g) => {
    const n = rola >= 0 ? 99 : Number(txt), c = corCarga(n);
    g.fillStyle = "#12091c"; g.fillRect(0, 0, 448, 300);
    g.shadowColor = c; g.shadowBlur = 20;
    const D = (ch: string, x: number) => digito(g, ch, ch === "1" ? x - 34 : x, 22, 150, 200, 44, c, apagado ? null : "rgba(255,255,255,0.05)");
    if (!apagado) { if (rola >= 0) [..."1000000"].forEach((ch, i) => D(ch, 52 + i * 192 - rola * 192)); else { D(txt[0], 56); D(txt[1], 240); } }
    g.shadowBlur = 0; const q = apagado ? 0 : Math.max(1, Math.round(n / 20));
    for (let i = 0; i < 5; i++) { g.fillStyle = i < q ? c : "#2c1c3c"; g.beginPath(); g.roundRect(40 + i * 75, 240, 66, 36, 9); g.fill(); }
    if (racha) { g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.lineJoin = "round"; const L: number[][] = [[230, 150, 180, 90, 205, 40, 150, 0], [230, 150, 300, 110, 330, 40, 380, 10], [230, 150, 300, 200, 290, 260, 340, 300], [230, 150, 140, 190, 90, 180, 0, 240], [230, 150, 350, 160, 448, 130], [230, 150, 190, 230, 200, 300]];
      L.slice(0, racha * 2).forEach((l) => { g.beginPath(); g.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); }); }
  });
  vis.set(k, t); return t;
};

// ------------------------------------------------------------------ boca (pintada na curva da cabeça)
export type Boca = "sorriso" | "aberto" | "riso" | "reta" | "oh" | "segura" | "fala" | "sono" | "triste" | "lado";
const bocas = new Map<string, THREE.CanvasTexture>();
const bocaTex = (b: Boca, ab: number) => {
  const a = Math.round(c01(ab) * 4) / 4, k = `${b}|${a}`; let t = bocas.get(k); if (t) return t;
  t = canvas(512, 320, (g) => {
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 15; const X = 256, Y = 130;
    const linha = (f: () => void) => { g.beginPath(); f(); g.stroke(); };
    const aberta = (w: number, h: number, dente = true, lingua = true) => {
      const P = new Path2D(); P.moveTo(X - w, Y - 14); P.quadraticCurveTo(X, Y + 18, X + w, Y - 22); P.bezierCurveTo(X + w * 0.95, Y + h * 0.9, X + w * 0.4, Y + h, X, Y + h); P.bezierCurveTo(X - w * 0.5, Y + h, X - w * 0.95, Y + h * 0.7, X - w, Y - 14);
      g.fillStyle = "#4a0d1c"; g.fill(P); g.save(); g.clip(P);
      if (lingua) { g.fillStyle = "#f2647c"; g.beginPath(); g.ellipse(X + w * 0.12, Y + h * 1.02, w * 0.6, h * 0.48, 0, 0, 7); g.fill(); }
      if (dente) { g.fillStyle = "#fff6e6"; g.strokeStyle = INK; g.lineWidth = 6; for (const s of [-1, 0]) { g.beginPath(); g.roundRect(X + s * 42, Y - 20, 42, 26 + Math.min(34, h * 0.3), 8); g.fill(); g.stroke(); } }
      g.restore(); g.strokeStyle = INK; g.lineWidth = 13; g.stroke(P);
    };
    if (b === "sorriso") linha(() => { g.moveTo(X - 92, Y - 14); g.quadraticCurveTo(X - 6, Y + 70, X + 96, Y - 28); });
    else if (b === "lado") linha(() => { g.moveTo(X - 50, Y + 14); g.quadraticCurveTo(X + 30, Y + 34, X + 92, Y - 20); });
    else if (b === "aberto") aberta(104, 96); else if (b === "riso") aberta(138, 100 + 62 * a);
    else if (b === "fala") { if (a < 0.2) linha(() => { g.moveTo(X - 62, Y + 4); g.quadraticCurveTo(X, Y + 26, X + 62, Y); }); else aberta(66 + 14 * a, 28 + 62 * a, a > 0.4); }
    else if (b === "reta") linha(() => { g.moveTo(X - 62, Y + 8); g.quadraticCurveTo(X, Y + 2, X + 64, Y + 10); });
    else if (b === "triste") linha(() => { g.moveTo(X - 62, Y + 26); g.quadraticCurveTo(X, Y - 20, X + 64, Y + 22); });
    else if (b === "segura") linha(() => { g.moveTo(X - 96, Y); for (let i = 1; i <= 8; i++) g.quadraticCurveTo(X - 96 + 24 * i - 12, Y + (i % 2 ? 24 : -20), X - 96 + 24 * i, Y); });
    else if (b === "sono") { g.fillStyle = "#4a0d1c"; g.beginPath(); g.ellipse(X + 8, Y + 18, 24, 20, 0, 0, 7); g.fill(); g.lineWidth = 11; g.stroke(); }
    else { g.fillStyle = "#4a0d1c"; g.beginPath(); g.ellipse(X, Y + 42, 44, 62, 0, 0, 7); g.fill(); g.lineWidth = 13; g.stroke(); }
  });
  bocas.set(k, t); return t;
};

// ------------------------------------------------------------------ cabeça
const HR = 0.42;
const forma = (v: THREE.Vector3) => { const q = -v.y / HR; v.x *= 1.05 + 0.08 * q; v.z *= 0.96 + 0.05 * q; v.y *= 0.94; return v; };
const deforma = (g: THREE.BufferGeometry, k = 1) => { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); forma(v).multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
const naCara = (x: number, y: number) => { const v = V(x, y, 0); v.z = Math.sqrt(Math.max(0.01, HR * HR - x * x - y * y)); return forma(v); };
const GCAB = deforma(sph(HR, 48, 36)), GBOCA = deforma(new THREE.SphereGeometry(HR, 40, 20, Math.PI / 2 - 0.75, 1.5, Math.PI * 0.5, Math.PI * 0.3), 1.012);
const arco = (r: number, t: number, ang: number, ini: number) => { const g = new THREE.TorusGeometry(r, t, 8, 20, ang); g.rotateZ(ini); return g; };
const SONO = arco(0.8, 0.13, Math.PI * 0.8, Math.PI * 1.1), RISO = arco(0.8, 0.14, Math.PI * 0.84, Math.PI * 0.08);
const cone = (r: number, h: number) => new THREE.LatheGeometry([[0, -0.02], [r * 0.9, 0], [r, h * 0.12], [r * 0.72, h * 0.5], [r * 0.34, h * 0.85], [r * 0.14, h * 0.97], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), 14);

export type Cabelo = "espetado" | "topete" | "coque" | "careca" | "cachos" | "tigela" | "rabo" | "franja" | "antena" | "fio" | "bebe";
export type Look = { pele: string; roupa: string; calca?: string; tenis?: string; cabelo: Cabelo; cor: string; bat?: string; escala?: number; cab?: number; oculos?: boolean; bigode?: boolean; jaleco?: boolean; vestido?: boolean; estrela?: boolean; amassada?: boolean; ziper?: string; bebe?: boolean };
export type Pose = {
  m: THREE.Matrix4; yaw?: number; t: number; y?: number; tomba?: number; lado?: number; pulo?: number; amassa?: number; gira?: number;
  hy?: number; hp?: number; hr?: number; olha?: [number, number]; lid?: number; fecha?: "sono" | "riso" | ""; sobe?: number; bravo?: number; boca?: Boca; abre?: number;
  /** mãos: alvo no espaço do quadril (esq = +x do boneco), ou no mundo */
  me?: THREE.Vector3; md?: THREE.Vector3; meW?: THREE.Vector3; mdW?: THREE.Vector3;
  passo?: { d: number; corre?: boolean; rampa?: number }; senta?: boolean; bat?: string; racha?: number; rola?: number; semBat?: boolean; rolo?: boolean; abreCaixa?: number;
};
const HIP = 0.38, LA = 0.17, AA = 0.235;
const perna = new THREE.CapsuleGeometry(0.075, LA, 6, 14), braco = new THREE.CapsuleGeometry(0.066, AA, 6, 14); perna.translate(0, -LA / 2, 0); braco.translate(0, -AA / 2, 0);
const DOWN = V(0, -1, 0);
class Membro {
  a: THREE.Mesh; b: THREE.Mesh; fim = new THREE.Group();
  constructor(p: THREE.Object3D, g: THREE.BufferGeometry, ma: THREE.Material, mb: THREE.Material, public l: number) { this.a = add(p, g, ma); this.b = add(p, g, mb); p.add(this.fim); }
  vai(o: THREE.Vector3, alvo: THREE.Vector3, polo: THREE.Vector3) {
    const d = alvo.clone().sub(o); let L = d.length(); const mx = this.l * 2 * 0.995; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < 0.06) { d.set(0, -0.06, 0); L = 0.06; }
    const n = d.clone().normalize(), p = polo.clone().addScaledVector(n, -polo.dot(n)).normalize(), h = Math.sqrt(Math.max(0, this.l * this.l - (L / 2) ** 2));
    const e = o.clone().addScaledVector(n, L / 2).addScaledVector(p, h), f = o.clone().add(d);
    this.a.position.copy(o); this.a.quaternion.setFromUnitVectors(DOWN, e.clone().sub(o).normalize());
    this.b.position.copy(e); this.b.quaternion.setFromUnitVectors(DOWN, f.clone().sub(e).normalize());
    this.fim.position.copy(f); this.fim.quaternion.copy(this.b.quaternion);
  }
}
const estrela = (r: number, h: number) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * 0.46 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: r * 0.06, bevelThickness: r * 0.06, bevelSegments: 2 }); return g; };
export const formaEstrela = estrela;
/** ponta do cabo: a do Nico é uma ESTRELA dourada; a dos outros é tomada de dois pinos. O eixo da ponta é +z; o cabo sai em z = -0.1 */
export const plugue = (star: boolean) => {
  const g = new THREE.Group();
  const c = add(g, new THREE.CapsuleGeometry(0.052, 0.08, 6, 16).rotateX(Math.PI / 2), mat(star ? "#ff7a1a" : "#5b6b86"), 0, 0, -0.02); c.name = "cabo";
  if (star) { const e = add(g, estrela(0.085, 0.1), new THREE.MeshPhongMaterial({ color: "#ffd21f", emissive: "#a86a00", emissiveIntensity: 0.6, specular: "#5a4510", shininess: 60 }), 0, 0, 0.055); e.name = "ponta"; }
  else { add(g, new THREE.CylinderGeometry(0.075, 0.06, 0.045, 18).rotateX(Math.PI / 2), mat("#6f819f"), 0, 0, 0.05); for (const s of [-1, 1]) add(g, rbox(0.022, 0.05, 0.1, 0.008), mat("#e8edf5", 0.8), s * 0.035, 0, 0.11); }
  return g;
};

export class Boneco {
  raiz = new THREE.Group(); quadril = new THREE.Group(); cab = new THREE.Group(); bat = new THREE.Group(); tronco: THREE.Mesh;
  be: Membro; bd: Membro; pe: Membro; pd: Membro; visor: THREE.MeshBasicMaterial; lados: THREE.MeshBasicMaterial; fenda: THREE.Mesh;
  private olhos: { g: THREE.Group; bola: THREE.Mesh; pup: THREE.Mesh; br: THREE.Mesh; lid: THREE.Mesh; so: THREE.Mesh; ri: THREE.Mesh; R: number }[] = []; private sob: THREE.Mesh[] = []; private bocaM: THREE.MeshBasicMaterial; rolo = new THREE.Group(); tampa!: THREE.Object3D;
  constructor(parent: THREE.Object3D, public l: Look) {
    const pele = mat(l.pele), roupa = mat(l.roupa, 0.15), calca = mat(l.calca ?? "#3b2a63", 0.15), q = this.quadril; parent.add(this.raiz); this.raiz.add(q);
    // tronco de pera (jaleco e vestido descem mais)
    const P = l.vestido || l.jaleco ? [[0, -0.15], [0.27, -0.14], [0.27, -0.1], [0.245, 0.05], [0.215, 0.22], [0.185, 0.38], [0.13, 0.49], [0, 0.53]] : [[0, -0.07], [0.13, -0.065], [0.215, -0.01], [0.235, 0.08], [0.22, 0.22], [0.185, 0.38], [0.13, 0.49], [0, 0.53]];
    const tg = new THREE.LatheGeometry(new THREE.SplineCurve(P.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(28).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 40); tg.scale(1, 1, 0.84);
    this.tronco = add(q, tg, roupa);
    if (l.jaleco) { add(q, new THREE.CapsuleGeometry(0.008, 0.48, 4, 8), mat("#9fb0c8"), 0, 0.14, 0.196).rotation.x = -0.12; for (const y of [0.05, 0.2]) add(q, sph(0.018), mat("#5b6b86"), 0.05, y, 0.2 - y * 0.08); add(q, rbox(0.1, 0.09, 0.02, 0.01), mat("#dfe8f4"), 0.11, 0.3, 0.145).rotation.set(-0.15, 0.45, 0); add(q, new THREE.CapsuleGeometry(0.01, 0.06, 4, 8), mat("#ff7a1a"), 0.1, 0.35, 0.155); }
    if (l.ziper) { add(q, new THREE.CapsuleGeometry(0.012, 0.36, 4, 8), mat(l.ziper), 0, 0.2, 0.185).rotation.x = -0.1; }
    if (!l.jaleco && !l.vestido) { const g = add(q, new THREE.TorusGeometry(0.15, 0.045, 10, 28).rotateX(Math.PI / 2), roupa, 0, 0.455, 0); g.scale.z = 0.9; } // gola fofa
    if (l.estrela && !l.bebe) { const b = add(q, rbox(0.24, 0.13, 0.05, 0.03), roupa, 0, 0.06, 0.18); b.rotation.x = 0.02; for (const s of [-1, 1]) add(q, new THREE.CapsuleGeometry(0.01, 0.12, 4, 8), mat("#fff6e6"), s * 0.055, 0.35, 0.175).rotation.x = -0.15; }
    // alças
    for (const s of [-1, 1]) { const a = add(q, new THREE.TorusGeometry(0.155, 0.022, 8, 24, Math.PI * 1.1).rotateY(Math.PI / 2), mat("#3a2352"), s * 0.13, 0.29, -0.03); a.rotation.x = 0.06; a.scale.set(1, 1.1, 1.08); a.rotation.z = 0; }
    // cabeça
    const cab = this.cab; cab.position.y = 0.47; const k = l.cab ?? 1; cab.scale.setScalar(k); q.add(cab); const C = new THREE.Group(); C.position.y = 0.37; cab.add(C);
    add(C, GCAB, pele); this.bocaM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: bocaTex("sorriso", 0) }); const bm = add(C, GBOCA, this.bocaM, 0, -0.02, 0, { noink: true, recv: false }); bm.renderOrder = 2;
    for (const s of [-1, 1]) { const o = add(C, sph(0.085, 18, 14), pele, s * 0.445, -0.03, -0.01); o.scale.set(0.6, 1, 0.8); }
    const nz = naCara(0.01, -0.07); add(C, sph(0.05, 18, 14), mat(new THREE.Color(l.pele).multiply(new THREE.Color("#ffc9bd")).getStyle()), nz.x, nz.y, nz.z + 0.018).scale.set(1.15, 0.9, 0.9);
    for (const [x, y, R] of [[-0.155, 0.075, 0.14], [0.15, 0.08, 0.108]]) {
      const p = naCara(x, y), g = new THREE.Group(); g.position.set(p.x, p.y, p.z - 0.045); g.rotation.y = Math.atan2(p.x, p.z) * 0.75; g.scale.set(R, R, R * 0.72); C.add(g);
      const bola = add(g, sph(1, 32, 22), mat("#fffaf0", 0.5)), pup = add(g, sph(0.46, 22, 16), mat("#150a1c", 0.9)), br = add(g, sph(0.15, 12, 10), luz("#ffffff", 1), 0, 0, 0, { noink: true });
      const lid = add(g, new THREE.SphereGeometry(1.09, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), pele);
      const so = add(g, SONO, luz(INK), 0, 0.25, 0.98, { noink: true }), ri = add(g, RISO, luz(INK), 0, -0.35, 0.98, { noink: true });
      this.olhos.push({ g, bola, pup, br, lid, so, ri, R });
      const sb = add(C, arco(R * 1.15, 0.021, 1.25, Math.PI / 2 - 0.62), mat(l.cabelo === "careca" ? "#6b5a74" : new THREE.Color(l.cor).multiplyScalar(0.55).getStyle()), p.x, p.y, naCara(x, y + R * 1.15).z + 0.018); sb.scale.z = 1.3; sb.rotation.y = g.rotation.y; this.sob.push(sb);
    }
    if (l.oculos) { const ar = mat("#23143a", 0.7), vara = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), m = add(C, new THREE.CapsuleGeometry(0.014, d.length(), 4, 8), ar); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      this.olhos.forEach((o, i) => { const q = o.g.position, r = add(C, new THREE.TorusGeometry(0.178 - i * 0.012, 0.021, 10, 40), ar, q.x * 1.08, q.y, q.z + 0.072); r.rotation.y = o.g.rotation.y * 0.9; }); vara(V(-0.012, 0.11, 0.455), V(0.022, 0.11, 0.455)); for (const s of [-1, 1]) vara(V(s * (s < 0 ? 0.338 : 0.318), 0.09, 0.345), V(s * 0.45, 0.06, -0.01)); }
    if (l.bigode) for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(s * 0.01, -0.13, 0.43), V(s * 0.09, -0.145, 0.435), V(s * 0.17, -0.12, 0.42), V(s * 0.215, -0.06, 0.4)]); add(C, new THREE.TubeGeometry(c, 16, 0.013, 8), mat(l.cor)); add(C, sph(0.014, 8, 8), mat(l.cor), s * 0.215, -0.06, 0.4); }
    this.faz_cabelo(C);
    // braços e pernas
    const pele2 = l.bebe ? roupa : pele;
    this.be = new Membro(q, braco, roupa, roupa, AA); this.bd = new Membro(q, braco, roupa, roupa, AA);
    for (const [m, s] of [[this.be, 1], [this.bd, -1]] as [Membro, number][]) { const h = add(m.fim, sph(0.083, 20, 16), pele, 0, -0.04, 0); h.scale.set(0.95, 1.05, 0.8); add(m.fim, sph(0.036, 12, 10), pele, -s * 0.055, -0.035, 0.045); add(m.fim, new THREE.TorusGeometry(0.062, 0.02, 8, 20).rotateX(Math.PI / 2), roupa, 0, 0.02, 0); }
    void pele2; this.pe = new Membro(this.raiz, perna, calca, calca, LA); this.pd = new Membro(this.raiz, perna, calca, calca, LA);
    for (const m of [this.pe, this.pd]) { const s = add(m.fim, sph(0.1, 20, 14), mat(l.tenis ?? "#ff7a1a"), 0, -0.012, 0.045); s.scale.set(0.9, 0.6, 1.45); const so = add(m.fim, sph(0.1, 20, 10), mat("#fff6e6"), 0, -0.042, 0.045); so.scale.set(0.95, 0.28, 1.5); }
    // bateria
    const b = this.bat; b.position.set(0, 0.245, -0.285); q.add(b); const casco = rbox(0.5, 0.43, 0.2, 0.085), cor = l.bat ?? "#6c35c9";
    if (l.amassada) { const p = casco.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [x, y, z, r, d] of [[0.25, -0.16, -0.1, 0.17, 0.07], [-0.25, 0.2, -0.05, 0.14, 0.05]]) { const e = Math.hypot(v.x - x, v.y - y, v.z - z); if (e < r) { const w = (1 - e / r) * d; v.x -= Math.sign(x) * w; v.y -= Math.sign(y) * w * 0.6; } } p.setXYZ(i, v.x, v.y, v.z); } casco.computeVertexNormals(); }
    add(b, casco, mat(cor)); for (const x of [-0.13, 0.13]) { add(b, new THREE.CylinderGeometry(0.042, 0.05, 0.05, 16), mat("#ffe715", 0.7), x, 0.228, 0.03); }
    const tp = new THREE.Group(); tp.position.set(0, 0.055, -0.1); tp.rotation.x = 0.2; b.add(tp); this.tampa = tp;
    add(tp, rbox(0.4, 0.28, 0.06, 0.028), mat("#2b1740"), 0, 0, -0.005); this.visor = new THREE.MeshBasicMaterial({ map: visorTex("99"), fog: false }); const pv = add(tp, new THREE.PlaneGeometry(0.345, 0.231).rotateY(Math.PI), this.visor, 0, 0, -0.0375, { noink: true, recv: false }); pv.renderOrder = 2;
    this.lados = luz("#8dff2e", 1.1); for (const s of [-1, 1]) add(b, rbox(0.03, 0.26, 0.08, 0.012), this.lados, s * 0.248, -0.01, 0.0, { recv: false });
    this.fenda = add(b, estrela(0.13, 0.02), luz("#eaff6a", 1.6), 0.0, 0.06, -0.15, { noink: true }); this.fenda.visible = false;
    if (l.amassada) { for (const r of [0.75, -0.75]) { const c = add(b, rbox(0.14, 0.042, 0.016, 0.007), mat("#ffd9b8"), -0.15, -0.135, -0.102); c.rotation.z = r; } const f = add(b, new THREE.CapsuleGeometry(0.006, 0.07, 4, 6), mat("#5a3a10"), 0.13, -0.15, -0.103); f.rotation.z = 0.9; }
    // cabo enrolado no lado da bateria, com a ponta pendurada
    const r = this.rolo; r.position.set(-0.3, -0.05, -0.02); b.add(r); for (let i = 0; i < 3; i++) add(r, new THREE.TorusGeometry(0.075 - i * 0.004, 0.017, 8, 24).rotateY(Math.PI / 2), mat(l.estrela ? "#ff7a1a" : "#5b6b86"), -i * 0.022, 0, 0);
    const pl = plugue(!!l.estrela); pl.rotation.x = Math.PI / 2; pl.position.set(-0.03, -0.17, 0); pl.scale.setScalar(l.bebe ? 0.8 : 1); r.add(pl); add(r, new THREE.CapsuleGeometry(0.017, 0.05, 4, 8), mat(l.estrela ? "#ff7a1a" : "#5b6b86"), -0.03, -0.09, 0);
    this.raiz.scale.setScalar(l.escala ?? 1);
  }
  private faz_cabelo(C: THREE.Group) {
    const l = this.l, m = mat(l.cor), touca = (th: number, rx: number, k = 1.075) => { const g = add(C, deforma(new THREE.SphereGeometry(HR, 40, 20, 0, Math.PI * 2, 0, Math.PI * th).rotateX(rx), k), m), P = g.geometry.attributes.position, U = g.geometry.attributes.uv; /* a borda encosta na cabeça, sem aro solto em volta do rosto */ for (let i = 0; i < P.count; i++) { const q = Math.min(1, Math.max(0, (1 - U.getY(i) - 0.7) / 0.3)), e = 1 + (1.014 / k - 1) * q * q * (3 - 2 * q); P.setXYZ(i, P.getX(i) * e, P.getY(i) * e, P.getZ(i) * e); } g.geometry.computeVertexNormals(); return g; };
    const esp = (x: number, y: number, z: number, r: number, h: number, dx: number, dy: number, dz: number) => { const c = add(C, cone(r, h), m, x, y, z); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx, dy, dz).normalize()); return c; };
    if (l.cabelo === "espetado") { touca(0.58, -1.0); for (const [x, y, z, r, h, dx, dy, dz] of [[0, 0.36, 0.1, 0.12, 0.3, 0.05, 1, 0.25], [-0.15, 0.33, 0.1, 0.115, 0.27, -0.55, 1, 0.3], [0.16, 0.33, 0.09, 0.115, 0.28, 0.6, 1, 0.2], [-0.29, 0.22, 0, 0.11, 0.24, -1, 0.75, 0], [0.3, 0.22, 0, 0.11, 0.24, 1, 0.7, 0], [0, 0.34, -0.12, 0.13, 0.3, 0, 1, -0.5], [-0.19, 0.27, -0.16, 0.12, 0.27, -0.7, 0.8, -0.6], [0.2, 0.27, -0.16, 0.12, 0.26, 0.7, 0.8, -0.6], [0, 0.2, -0.31, 0.12, 0.24, 0, 0.5, -1], [-0.06, 0.34, 0.2, 0.08, 0.17, -0.35, 0.55, 1]]) esp(x, y, z, r, h, dx, dy, dz); }
    else if (l.cabelo === "bebe") { for (const [x, dx] of [[-0.07, -0.6], [0, 0], [0.07, 0.6]]) esp(x, 0.36, 0.02, 0.06, 0.17, dx, 1, 0.1); }
    else if (l.cabelo === "fio") { const c = new THREE.CatmullRomCurve3([V(0, 0.37, 0), V(0.02, 0.47, 0), V(0.09, 0.5, 0.02), V(0.1, 0.43, 0.04)]); add(C, new THREE.TubeGeometry(c, 16, 0.016, 8), m); }
    else if (l.cabelo === "topete") { touca(0.59, -1.02); for (const [x, y, z, r] of [[-0.13, 0.36, 0.14, 0.14], [0.0, 0.43, 0.17, 0.17], [0.13, 0.49, 0.18, 0.15], [0.22, 0.55, 0.16, 0.1], [0.27, 0.6, 0.12, 0.06]]) add(C, sph(r, 22, 16), m, x, y, z); }
    else if (l.cabelo === "coque") { touca(0.6, -1.0); const c = add(C, sph(0.2, 26, 18), m, 0, 0.5, -0.1); c.scale.set(1.1, 0.95, 1.05); add(C, new THREE.TorusGeometry(0.13, 0.03, 8, 24).rotateX(Math.PI / 2 - 0.2), mat("#ffe715"), 0, 0.37, -0.07); for (const s of [-1, 1]) { const f = add(C, sph(0.11, 18, 12), m, s * 0.33, 0.19, 0.16); f.scale.set(0.8, 1.5, 0.8); f.rotation.z = s * 0.4; } }
    else if (l.cabelo === "careca") for (const s of [-1, 1]) for (const [y, z, r] of [[0.06, -0.12, 0.12], [-0.05, -0.2, 0.11], [0.13, -0.22, 0.1]]) add(C, sph(r, 18, 14), m, s * 0.4, y, z);
    else if (l.cabelo === "cachos") { touca(0.59, -1.02); for (let i = 0; i < 16; i++) { const a = (i / 8) * Math.PI * 2, e = i < 8; add(C, sph(e ? 0.125 : 0.13, 16, 12), m, Math.cos(a) * (e ? 0.33 : 0.18), e ? 0.24 + Math.sin(a) * -0.05 : 0.38, Math.sin(a) * (e ? 0.3 : 0.17) - 0.03); } }
    else if (l.cabelo === "tigela") { touca(0.62, -0.95, 1.09); }
    else if (l.cabelo === "rabo") { touca(0.6, -1.0); for (const s of [-1, 1]) { add(C, sph(0.05), mat("#ffe715"), s * 0.43, 0.2, -0.05); const c = add(C, sph(0.14, 20, 16), m, s * 0.54, 0.16, -0.06); c.scale.set(0.85, 1.35, 0.85); c.rotation.z = s * 0.5; } }
    else if (l.cabelo === "franja") { touca(0.6, -1.0); for (let i = -2; i <= 2; i++) { const c = add(C, sph(0.1, 16, 12), m, i * 0.11, 0.27 - Math.abs(i) * 0.02, 0.3 - Math.abs(i) * 0.035); c.scale.set(1, 1.25, 0.75); } const c = add(C, sph(0.2, 20, 14), m, 0, -0.05, -0.28); c.scale.set(1.7, 1.5, 0.8); }
    else if (l.cabelo === "antena") { touca(0.56, -1.0); for (const s of [-1, 1]) { add(C, new THREE.CapsuleGeometry(0.014, 0.16, 4, 8), m, s * 0.12, 0.47, 0).rotation.z = -s * 0.3; add(C, sph(0.055), mat("#ffe715", 0.7), s * 0.15, 0.58, 0); } }
  }
  esconde() { this.raiz.visible = false; }
  pose(p: Pose) {
    const t = p.t, R = this.raiz, Q = this.quadril, e = this.l.escala ?? 1, pz = p.passo; R.visible = true;
    p.m.decompose(R.position, R.quaternion, new THREE.Vector3()); const up = V(0, 1, 0).applyQuaternion(R.quaternion);
    if (p.y) R.position.addScaledVector(up, p.y); R.rotateY(p.yaw ?? 0); if (p.gira) R.rotateZ(p.gira);
    // passo: o pé apoiado fica parado no chão (anda para trás no boneco na mesma velocidade)
    const ap = pz?.corre ? 0.36 : 0.6, st = pz?.corre ? 0.5 : 0.36, ciclo = st / ap, f = pz ? ((pz.d / e / ciclo) % 1 + 1) % 1 : 0;
    const pes = [0, 0.5].map((o) => { if (!pz) return [0, 0, 0]; const u = (f + o) % 1; if (u < ap) return [st * (0.5 - u / ap), 0, 0]; const w = (u - ap) / (1 - ap); return [st * (-0.5 + ss(w)), Math.sin(Math.PI * w) * (pz.corre ? 0.2 : 0.09), Math.sin(Math.PI * w) * (pz.corre ? 0.9 : 0.35)]; });
    const bob = pz ? (pz.corre ? Math.abs(Math.sin(f * Math.PI * 2 + 0.6)) * 0.07 : Math.abs(Math.sin(f * Math.PI * 2)) * 0.022) : Math.sin(t * 2.3) * 0.005;
    const pulo = p.pulo ?? 0, hip = p.senta ? 0.11 : HIP - 0.035 * (pz?.corre ? 1 : 0) - Math.max(0, p.amassa ?? 0) * 0.35;
    Q.position.set(0, hip + bob + pulo, 0); Q.rotation.set((p.tomba ?? 0) + (pz?.corre ? 0.22 : 0), pz ? Math.sin(f * Math.PI * 2) * (pz.corre ? 0.16 : 0.07) : 0, (p.lado ?? 0) + (pz ? Math.cos(f * Math.PI * 2) * 0.03 : Math.sin(t * 1.25) * 0.01));
    const am = p.amassa ?? 0; this.tronco.scale.set(1 + am * 0.35, 1 - am * 0.5 + Math.sin(t * 2.3) * 0.008, 1 + am * 0.35);
    for (const [m, s, i] of [[this.pe, 1, 0], [this.pd, -1, 1]] as [Membro, number, number][]) {
      const o = V(s * 0.1, Q.position.y - 0.01, 0); let a: THREE.Vector3, rx = 0;
      if (p.senta) { a = V(s * 0.13, 0.085, 0.31); rx = -0.9; } else { const [z, y, r] = pes[i]; a = V(s * 0.105, 0.072 + y + pulo * 0.92 + (pz?.rampa ?? 0) * z, z); rx = r; }
      m.vai(o, a, V(s * 0.15, p.senta ? 0.8 : 0.1, 1)); m.fim.quaternion.setFromEuler(new THREE.Euler(rx, s * 0.12, 0));
    }
    // mãos
    const rest = (s: number, i: number) => { const z = pz ? -pes[i][0] * (pz.corre ? 0.75 : 0.55) : 0.04; return pz?.corre ? V(s * 0.3, 0.2 + Math.max(0, z) * 0.45, z + 0.1) : V(s * 0.31, 0.03 + Math.sin(t * 2.3 + s) * 0.004, z + 0.03); };
    R.updateWorldMatrix(true, true); const inv = Q.matrixWorld.clone().invert();
    const alvoE = p.meW ? p.meW.clone().applyMatrix4(inv) : p.me ?? rest(1, 1), alvoD = p.mdW ? p.mdW.clone().applyMatrix4(inv) : p.md ?? rest(-1, 0);
    // a mão (centro) fica 0,04 além do punho
    for (const [m, s, a] of [[this.be, 1, alvoE], [this.bd, -1, alvoD]] as [Membro, number, THREE.Vector3][]) { const o = V(s * 0.185, 0.4, 0), d = a.clone().sub(o).normalize(); m.vai(o, a.clone().addScaledVector(d, -0.04), V(s * 0.75, -0.55, -0.6)); }
    // cabeça
    this.cab.rotation.set((p.hp ?? 0) + (pz ? Math.sin(f * Math.PI * 4) * 0.02 : Math.sin(t * 1.6) * 0.012), p.hy ?? 0, (p.hr ?? 0) + Math.sin(t * 1.1 + 1) * 0.012, "YXZ");
    const pisca = (t * 0.37 + e * 3.1 + this.l.cor.charCodeAt(2) * 0.13) % 1 < 0.045 && !p.fecha, lid = pisca ? 1 : p.lid ?? 0.12, [gx, gy] = p.olha ?? [0, 0];
    this.olhos.forEach((o, i) => {
      const fe = p.fecha; o.so.visible = fe === "sono"; o.ri.visible = fe === "riso"; o.bola.visible = true; o.pup.visible = !fe && lid < 0.85; if (pisca) o.so.visible = true; o.br.visible = !fe && lid < 0.75;
      const px = gx * 0.55, py = gy * 0.5, pz2 = Math.sqrt(Math.max(0.1, 1 - px * px - py * py)); o.pup.position.set(px * 0.72, py * 0.72, pz2 * 0.66); o.br.position.set(px + 0.14, py + 0.17, pz2 * 1.0 + 0.0);
      o.lid.rotation.x = fe ? Math.PI / 2 : -0.95 + lid * 2.35; const s = this.sob[i]; s.position.y = o.g.position.y + (p.sobe ?? 0) * 0.055 - lid * 0.03 - 0.005 + (this.l.oculos ? 0.05 : 0); s.rotation.z = (i ? -1 : 1) * -(p.bravo ?? 0) * 0.4 + (i ? -0.12 : 0.05);
    });
    this.bocaM.map = bocaTex(p.boca ?? "sorriso", p.abre ?? 0);
    // bateria
    this.bat.visible = !p.semBat; this.rolo.visible = p.rolo ?? true; const tx = p.bat ?? "99"; this.visor.map = visorTex(tx, p.racha ?? 0, p.rola ?? -1); this.lados.color.set(p.rola !== undefined && p.rola >= 0 ? "#8dff2e" : corCarga(Number(tx))).multiplyScalar(Number(tx) === 0 ? 0.35 : 1.15);
    this.fenda.visible = false; this.tampa.scale.setScalar(1 + (p.abreCaixa ?? 0) * 0.12); this.tampa.position.z = -0.1 - (p.abreCaixa ?? 0) * 0.03;
    R.updateWorldMatrix(true, true);
  }
  perfil(cam: THREE.Vector3) { const q = this.cab.worldToLocal(cam.clone()), az = Math.atan2(q.x, q.z); this.sob.forEach((s, i) => { const l = i ? az : -az; s.visible = l > -0.85 && l < 1.75; }); }
  mundo(v: THREE.Vector3, o: "bat" | "cab" | "me" | "md" | "raiz" | "visor" = "bat") { const g = { bat: this.bat, cab: this.cab, me: this.be.fim, md: this.bd.fim, raiz: this.raiz, visor: this.tampa }[o]; return v.clone().applyMatrix4(g.matrixWorld); }
}
/** cabo mole entre pontos do mundo (refeito a cada quadro) */
export class Cabo {
  m: THREE.Mesh; constructor(p: THREE.Object3D, cor: string, private r = 0.018) { this.m = add(p, new THREE.BufferGeometry(), mat(cor)); this.m.frustumCulled = false; this.m.visible = false; }
  liga(pts: THREE.Vector3[]) { this.m.geometry.dispose(); this.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, this.r, 8); this.m.visible = true; }
  solta() { this.m.visible = false; }
}
