// "As formigas fazendeiras" — Seu Zé, Sr. Geraldo e as saúvas. Short vertical de ~63,6 s, bonecos em 3D.
// Três lugares num mundo só: a FAZENDA (origem), o FORMIGUEIRO em corte (x + 1000, tipo "fazenda de formigas"), e a
// FLORESTA ANTIGA de milhões de anos atrás (x + 2000). Tempos das palavras tirados de audio/words.json (voz final).
import * as THREE from "three";
import { Char, toon } from "./chars";
import { Ant, sponge, LEAF } from "./ants";
import { cottage, barn, picketFence, clods, well, toolRack, wheelbarrow, crate, barrel, sack } from "./props";
import { landscape } from "./landscape";
import { detailedTree, groundDetail, grainTex, mapMat, cornPlant, kale, carrot } from "./detail";
import { fillLight, ao, moss } from "./realism";
import { NOINK } from "../pisa/ink";

export const FPS = 30;
export const TOTAL = 1908; // linha do tempo original da animação (63,6 s)
// A voz nova do Geraldo é mais pausada: o vídeo final tem OUT_FRAMES quadros e cada trecho da animação estica junto
// com a fala correspondente. WARP = pares [tempo antigo, tempo novo] (s) no início/fim de cada fala (audio/warp.json).
export const OUT_FRAMES = 1969;
const WARP: [number, number][] = [[0, 0], [0.25, 0.25], [2.694, 2.694], [2.964, 2.964], [7.019, 7.019], [7.139, 7.139], [10.03, 10.03], [10.25, 10.25], [12.268, 12.268], [12.488, 12.488], [14.506, 14.506], [14.726, 14.726], [16.706, 16.706], [16.926, 16.926], [18.726, 19.134], [18.946, 19.354], [20.746, 21.154], [21.216, 21.624], [24.628, 25.287], [24.748, 25.407], [27.639, 28.24], [27.759, 28.36], [29.559, 30.36], [29.679, 30.48], [31.873, 32.689], [31.993, 32.809], [34.011, 34.948], [34.281, 35.218], [37.972, 39.436], [38.092, 39.556], [42.073, 43.635], [42.193, 43.755], [46.229, 48.11], [46.499, 48.38], [50.857, 52.944], [50.977, 53.064], [52.9, 54.926], [53.42, 55.446], [56.08, 58.107], [56.45, 58.477], [60.772, 62.799], [60.892, 62.919], [62.692, 64.719], [63.6, 65.633]];
const pw = (t: number, i: 0 | 1) => {
  const j = 1 - i;
  if (t <= WARP[0][i]) return t;
  for (let k = 1; k < WARP.length; k++) {
    const [p, q] = [WARP[k - 1], WARP[k]];
    if (t <= q[i]) return p[j] + ((t - p[i]) / Math.max(1e-6, q[i] - p[i])) * (q[j] - p[j]);
  }
  const L = WARP[WARP.length - 1]; return L[j] + (t - L[i]);
};
export const newToOld = (t: number) => pw(t, 1);
export const oldToNew = (t: number) => pw(t, 0);
// palavras-chave (s), da voz final (audio/words.json)
export const T = {
  horta: 1.04, caiu: 1.69, costas: 1.98,
  sumindo: 3.82, ped1: 4.62, ped2: 5.21, noite: 6.30,
  fila: 7.34, sauvas: 8.07, levava: 8.51, formigueiro: 9.31,
  correu: 10.60, geraldo: 11.40, bravo: 11.76,
  essas: 12.55, formigas: 12.84, comeram: 13.20, horta2: 13.93, fimZe: 14.5,
  respirou: 15.44, fundo: 15.80, sorriu: 16.17,
  elas: 16.99, nao: 17.20, ze: 18.37, fimG: 18.72,
  entao: 19.01, porque: 19.30, levam: 19.66, isso: 20.24, fimZ2: 20.74,
  dentro: 21.22, operarias: 22.52, picam: 22.96, pedacinhos: 23.83,
  misturam: 25.17, saliva: 25.75, massa: 27.06,
  nessa: 27.82, plantam: 28.62, fungo: 29.06, alimenta: 30.47, colonia: 30.90,
  ouSeja: 32.05, elas2: 32.71, fazendeiras: 33.07,
  cultivam: 34.63, milhoes: 35.50, antes: 36.81, gente: 37.47,
  grande: 38.81, milhoes2: 39.39, cada: 40.55, tarefa: 41.42,
  cuidam: 42.33, tirando: 43.56, contaminado: 44.29, adoecer: 45.60,
  rainha: 46.94, fundar: 47.52, leva: 49.04, pedacinho: 49.34, boca: 50.28,
  semente: 51.26, nova: 51.84, plantacao: 52.13,
  silencio: 54.13, olhando: 54.93, passar: 55.52,
  voce: 56.51, plantam2: 57.82, conta: 59.64, comentarios: 60.0, siga: 60.95, campo: 62.19,
};
export type Light = "day" | "golden" | "night" | "under";
export type Shot = { id: number; a: number; b: number; light: Light };
export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: 86, light: "day" },        // Zé vê a horta comida e quase cai de costas
  { id: 2, a: 86, b: 212, light: "night" },    // de noite, a alface some pedaço por pedaço
  { id: 3, a: 212, b: 305, light: "day" },     // a fila de saúvas até o formigueiro (macro)
  { id: 4, a: 305, b: 372, light: "day" },     // Zé corre até o Geraldo
  { id: 5, a: 372, b: 440, light: "day" },     // "Essas formigas comeram a minha horta!"
  { id: 6, a: 440, b: 566, light: "day" },     // Geraldo respira, sorri, "Elas não comem as folhas"
  { id: 7, a: 566, b: 632, light: "day" },     // "Então por que levam tudo isso?"
  { id: 8, a: 632, b: 830, light: "under" },   // dentro do formigueiro: picam, saliva, massa
  { id: 9, a: 830, b: 957, light: "under" },   // plantam o fungo; alimenta a colônia
  { id: 10, a: 957, b: 1025, light: "under" }, // "elas são fazendeiras!" (formiga de chapéu)
  { id: 11, a: 1025, b: 1139, light: "day" },  // milhões de anos atrás (floresta antiga, vulcão)
  { id: 12, a: 1139, b: 1263, light: "under" },// milhões de formigas, cada uma com sua tarefa
  { id: 13, a: 1263, b: 1392, light: "under" },// tiram o pedaço contaminado
  { id: 14, a: 1392, b: 1527, light: "golden" },// a rainha sai voando com o fungo na boca
  { id: 15, a: 1527, b: 1599, light: "under" },// a semente da nova plantação
  { id: 16, a: 1599, b: 1691, light: "golden" },// Zé em silêncio olhando a fila
  { id: 17, a: 1691, b: TOTAL + 999, light: "golden" }, // pergunta pros comentários + siga
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** flash branco nas trocas de lugar/tempo: [quadro, força] */
export const FLASHES: [number, number][] = [[86, 1], [212, 0.6], [632, 0.9], [1025, 0.8], [1139, 0.6], [1392, 0.7], [1599, 0.5]];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const eo = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const bump = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * Math.PI));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const PX = 1000; // formigueiro em corte
const P2 = 2000; // floresta antiga
const BED_Y = 0.22;
const MOUND = V(-4.5, 0, 3.5);
const GERALDO = V(7.3, 0, 3.5), ZE_STOP = V(6.1, 0, 3.5);
const ZE_END = V(-2.95, 0, 1.25), GER_END = V(-2.1, 0, 1.0);

// ------------------------------------------------------------------ texturas e peças
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
export const GRADM = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
export const texToon = (map: THREE.Texture, extra: Partial<THREE.MeshToonMaterialParameters> = {}) => new THREE.MeshToonMaterial({ map, gradientMap: GRADM, ...extra });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? false; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const grassTex = (base: string, a: string, b: string) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.strokeStyle = i % 3 ? a : b; g.lineWidth = 3; const x = (i * 97) % 512, y = (i * 211) % 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 14); g.stroke(); }
}, [60, 60]);
export const soilTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#6e4528"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? "rgba(40,22,10,.35)" : "rgba(160,110,70,.35)"; g.beginPath(); g.ellipse(rnd(i) * 256, rnd(i + 99) * 256, 3 + rnd(i + 7) * 5, 2 + rnd(i + 3) * 3, rnd(i + 5) * 3, 0, Math.PI * 2); g.fill(); }
}, [4, 1]);

/** prisma de telhado (cumeeira ao longo de z) */
const gable = (w: number, h: number, len: number) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2);
  return g;
};
export const tree = (x: number, z: number, s = 1, col = "#4f9a3c") => detailedTree(x, z, s, col, Math.round(x * 13 + z * 7));
/** grama com manchas de tons diferentes e folhinhas soltas em posições aleatórias (sem padrão repetido) */
export const grassTex2 = (base: string, patchD: string, patchL: string, bladeD: string, bladeL: string, seed = 0, rep = 30) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) {
    const x = rnd(i + seed) * 1024, y = rnd(i + 300 + seed) * 1024, r = 50 + rnd(i + 600 + seed) * 150;
    for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gr.addColorStop(0, i % 2 ? patchD : patchL); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  g.lineCap = "round";
  for (let i = 0; i < 3200; i++) {
    const x = rnd(i * 3 + 1 + seed) * 1024, y = rnd(i * 3 + 2 + seed) * 1024, l = 5 + rnd(i * 3 + 3 + seed) * 12, a = (rnd(i + 77 + seed) - 0.5) * 1.0;
    g.strokeStyle = i % 3 === 0 ? bladeD : bladeL; g.lineWidth = 1.4 + rnd(i + 5) * 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke();
  }
}, [rep, rep]);
/** nuvem fofa de desenho: bolas brancas com base achatada */
const cloudM = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: GRADM, fog: false });
export const cloud = (x: number, y: number, z: number, s: number, seed: number) => {
  const g = new THREE.Group(), n = 5 + Math.floor(rnd(seed) * 3);
  for (let k = 0; k < n; k++) {
    const r = (0.55 + rnd(seed + k) * 0.55) * s * (1 - Math.abs(k - (n - 1) / 2) / n);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), cloudM);
    m.position.set((k - (n - 1) / 2) * 0.62 * s, rnd(seed + k + 19) * 0.25 * s + r * 0.3, (rnd(seed + k + 29) - 0.5) * 0.5 * s); g.add(m);
  }
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), cloudM); base.scale.set(n * 0.36 * s, 0.3 * s, 0.6 * s); g.add(base);
  g.position.set(x, y, z); g.lookAt(0, y, 0); return g;
};
/** serra ao longe (a névoa deixa azulada) */
export const range = (cx: number, cz: number, R: number, a0: number, a1: number, n: number, col: string, seed: number) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + rnd(seed + i) * 0.6) / n, h = 22 + rnd(seed + i + 40) * 34, r = 26 + rnd(seed + i + 80) * 30;
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 1), toon(col)); m.rotation.y = rnd(seed + i + 9) * 3;
    m.position.set(cx + Math.cos(a) * R, h / 2 - 2, cz + Math.sin(a) * R); g.add(m);
  }
  return g;
};
/** moita: bolas verdes em dois tons */
export const bush = (x: number, z: number, s: number, seed: number) => {
  const g = new THREE.Group();
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry((0.32 + rnd(seed + k) * 0.18) * s, 14, 10), toon(k % 2 ? "#3f8a35" : "#56a344")); m.position.set((k - 1.5) * 0.3 * s, (0.22 + rnd(seed + k + 5) * 0.12) * s, (rnd(seed + k + 7) - 0.5) * 0.3 * s); m.castShadow = true; g.add(m); }
  g.position.set(x, 0, z); return g;
};
/** campo de tufos de capim e florzinhas (instanciado), fora das áreas onde a ação acontece */
export const meadow = (n: number, x0: number, x1: number, z0: number, z1: number, free: (x: number, z: number) => boolean, seed: number, cols: string[], flowers = true) => {
  const g = new THREE.Group(), blade = new THREE.ConeGeometry(0.022, 0.17, 4); blade.translate(0, 0.085, 0);
  const pts: [number, number, number][] = [];
  for (let i = 0; pts.length < n && i < n * 6; i++) { const x = x0 + rnd(seed + i * 2) * (x1 - x0), z = z0 + rnd(seed + i * 2 + 1) * (z1 - z0); if (free(x, z)) pts.push([x, z, 0.7 + rnd(seed + i + 9) * 0.8]); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  cols.forEach((col, ci) => {
    const im = new THREE.InstancedMesh(blade, toon(col), pts.length * 2); let k = 0;
    pts.forEach(([x, z, s], i) => { for (let b = 0; b < 2; b++) { const j = ci * 2 + b; e.set((rnd(i + j * 13) - 0.5) * 0.9, rnd(i + j * 7) * 6.28, (rnd(i + j * 5) - 0.5) * 0.9); q.setFromEuler(e); sc.set(s, s * (0.8 + rnd(i + j) * 0.6), s); ps.set(x + (rnd(i + j * 3) - 0.5) * 0.06, 0, z + (rnd(i + j * 11) - 0.5) * 0.06); m4.compose(ps, q, sc); im.setMatrixAt(k++, m4); } });
    im.receiveShadow = true; g.add(im);
  });
  if (flowers) {
    const petal = new THREE.SphereGeometry(0.03, 10, 8), fc = ["#ffffff", "#ffd23f", "#f48fb1", "#c39bff", "#ffffff"];
    const fl = pts.filter((_, i) => rnd(seed + i * 5 + 3) < 0.28);
    const im = new THREE.InstancedMesh(petal, toon("#ffffff"), fl.length); const c = new THREE.Color();
    fl.forEach(([x, z, s], i) => { m4.compose(ps.set(x, 0.14 * s, z), q.identity(), sc.set(1, 0.7, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(fc[i % fc.length])); });
    g.add(im);
  }
  return g;
};
export const hill = (x: number, z: number, r: number, h: number, col: string) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon(col)); m.scale.set(r, h, r); m.position.set(x, 0, z); m.receiveShadow = true; return m; };

/** linha poligonal com posição e direção por distância percorrida */
class Path {
  pts: THREE.Vector3[]; cum: number[] = [0]; L: number;
  constructor(pts: THREE.Vector3[]) {
    this.pts = pts;
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    this.L = this.cum[this.cum.length - 1];
  }
  at(s: number) {
    s = Math.max(0, Math.min(this.L - 1e-4, s));
    let i = 0; while (i < this.pts.length - 2 && s > this.cum[i + 1]) i++;
    const a = this.pts[i], b = this.pts[i + 1], u = (s - this.cum[i]) / (this.cum[i + 1] - this.cum[i]);
    return { p: a.clone().lerp(b, u), tan: b.clone().sub(a).normalize() };
  }
}

// ------------------------------------------------------------------ céu, lua, brilhos
const SKY: Record<Light, [string, string]> = { day: ["#2f73cf", "#bcd6f0"], golden: ["#6a4f8c", "#ffcf8a"], night: ["#061433", "#24467a"], under: ["#2f73cf", "#bcd6f0"] };
export const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.6,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.7)),1.0);} ",
});
const starTex = canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,250,220,.9)"); gr.addColorStop(1, "rgba(255,250,220,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(32, 0); g.lineTo(36, 28); g.lineTo(64, 32); g.lineTo(36, 36); g.lineTo(32, 64); g.lineTo(28, 36); g.lineTo(0, 32); g.lineTo(28, 28); g.closePath(); g.fill();
});

// ------------------------------------------------------------------ o mundo
type Lettuce = { g: THREE.Group; leaves: THREE.Group[]; heart: THREE.Mesh; order: number };
type Walker = { ant: Ant; path: Path; s0: number; v: number; side: number; carry: boolean; fade?: boolean };

export class FarmWorld {
  root = new THREE.Group();
  farm = new THREE.Group(); antfarm = new THREE.Group(); ancient = new THREE.Group();
  sky: THREE.Mesh; moon: THREE.Mesh; stars: THREE.Points;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  ze: Char; ger: Char; can = new THREE.Group();
  lettuces: Lettuce[] = [];
  trail!: Path; walkers: Walker[] = []; // fazenda
  underWalkers: Walker[] = []; ancientWalkers: Walker[] = [];
  cutters: Ant[] = []; bigLeaf!: THREE.Mesh; bits: THREE.Mesh[] = []; drops: THREE.Mesh[] = []; paste!: THREE.Object3D;
  paste2!: THREE.Object3D; tuft!: THREE.Object3D; planter!: Ant; gardeners: { ant: Ant; x: number; ph: number }[] = []; larvae: THREE.Mesh[] = [];
  farmer!: Ant; cleaner!: Ant; dirty!: THREE.Group; soldier!: Ant; others: Ant[] = [];
  queen!: Ant; alates: Ant[] = []; pellet!: THREE.Mesh; queen2!: Ant; pellet2!: THREE.Mesh; sprout!: THREE.Object3D;
  sparks: THREE.Sprite[] = []; farmerSurface!: Ant;
  smoke: THREE.Mesh[] = []; clouds!: THREE.Group; fill = fillLight();
  B = { cx: 0.9, cy: -1.75, rx: 1.2, ry: 0.62 }; // câmara do jardim de fungo

  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.farm, this.antfarm, this.ancient);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.01;
    // lua e estrelas (noite)
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.1), toneMapped: false, fog: false }));
    this.moon.layers.set(NOINK); R.add(this.moon);
    const sp: number[] = [];
    for (let i = 0; i < 420; i++) { const a = rnd(i) * Math.PI * 2, e = 0.12 + rnd(i + 500) * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#fffbe8", size: 2.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    // brilhinhos (fungo nascendo, rainha)
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: new THREE.Color(2.2, 2.1, 1.7), transparent: true, depthWrite: false, toneMapped: false, fog: false }));
      s.layers.set(NOINK); s.visible = false; this.sparks.push(s); R.add(s);
    }
    this.ze = new Char({ shirt: "#d0553c", skin: "#e2a877", hat: "panama", hatCol: "#ecd08a", hair: "#3a2a20", mustache: true, collar: true });
    // Doutor Gustavo: engenheiro agrônomo (30–45 anos), boné, polo cáqui e jeans
    this.ger = new Char({ shirt: "#dcc088", skin: "#c58a5c", hat: "cap", hatCol: "#2f6b45", hair: "#2b1d14", collar: true, pants: "#3b4f73", scale: 1.04 });
    this.buildFarm(); this.buildAntFarm(); this.buildAncient();
  }

  // ================================================================= FAZENDA
  buildFarm() {
    const R = this.farm;
    R.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#74b44d", "rgba(50,120,45,.28)", "rgba(170,215,95,.30)", "rgba(45,110,40,.5)", "rgba(175,220,110,.55)", 0, 30)), V(0, 0, -60)));
    // céu com nuvens, serra ao longe, moitas e o campo de capim e flores
    this.clouds = new THREE.Group();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 120; this.clouds.add(cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 55, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 17)); }
    R.add(this.clouds);
    R.add(range(0, 0, 230, -Math.PI * 1.05, Math.PI * 0.05, 14, "#6f9fb0", 400), range(0, 0, 260, Math.PI * 0.1, Math.PI * 0.9, 9, "#7aa8b4", 500));
    R.add(range(0, 0, 330, -Math.PI * 1.2, Math.PI * 1.2, 22, "#8fb4c4", 450)); // segunda serra, mais alta e mais clara
    R.add(landscape({ inner: 22, seed: 1 }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, r = 260 + rnd(i + 40) * 60; this.clouds.add(cloud(Math.cos(a) * r, 18 + rnd(i + 41) * 14, Math.sin(a) * r, 16 + rnd(i + 42) * 10, i * 37 + 11)); }
    for (const [x, z, s] of [[7.7, -1.5, 1], [11.8, 8.8, 1.1], [-5.6, -3.2, 1.2], [-9.6, -2.8, 1], [10.2, -3.5, 1.3], [-6.5, 6.5, 1.1], [3.2, -5.5, 1], [-12, 4, 1.2], [15.5, 6.0, 1.1]] as [number, number, number][]) R.add(bush(x, z, s, x * 7 + z));
    const segD = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => { const vx = bx - ax, vz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - ax - u * vx, z - az - u * vz); };
    const free = (x: number, z: number) => !(
      (Math.abs(x) < 2.0 && Math.abs(z) < 1.75) || (x > -1.5 && x < 8.4 && z > 2.55 && z < 4.25) || segD(x, z, -1.6, 1.2, -4.6, 3.6) < 0.95 ||
      Math.hypot(x + 4.5, z - 3.5) < 0.9 || Math.hypot(x + 2.95, z - 1.25) < 0.7 || Math.hypot(x + 2.1, z - 1.0) < 0.7 || Math.hypot(x - 0.25, z - 2.9) < 0.9 || Math.hypot(x + 2.5, z - 3.0) < 1.3 ||
      Math.hypot(x + 7.5, z + 5) < 3.6 || Math.hypot(x - 13, z - 1.5) < 4.8 || Math.hypot(x - 11, z - 6.6) < 1.6 || Math.abs(x - 8) < 0.3);
    R.add(meadow(750, -14, 17, -10, 10, free, 11, ["#62ac48", "#79bd55", "#559e40"]));
    R.add(groundDetail(-14, 17, -10, 10, free, 5, 1));
    // caminho de terra da horta até a cerca do Geraldo
    R.add(mesh(new THREE.PlaneGeometry(9.5, 1.3).rotateX(-Math.PI / 2), toon("#c9a46a"), V(3.4, 0.004, 3.4), { noink: true }));
    for (let i = 0; i < 46; i++) { const x = -1.2 + rnd(i + 900) * 9.4, side = i % 2 ? 1 : -1; R.add(mesh(new THREE.SphereGeometry(0.035 + rnd(i + 950) * 0.04, 8, 6), toon(i % 3 ? "#b9a58a" : "#9c8a72"), V(x, 0.012, 3.4 + side * (0.62 + rnd(i + 990) * 0.12)))); }
    // canteiros
    const wood = toon("#a8743f");
    for (const z of [-1.1, 0, 1.1]) {
      R.add(mesh(box(3.2, BED_Y, 0.8), texToon(soilTex), V(0, BED_Y / 2, z), { cast: true }));
      for (const s of [-1, 1]) {
        R.add(mesh(box(3.32, 0.26, 0.06), wood, V(0, 0.13, z + s * 0.43), { cast: true }));
        R.add(mesh(box(0.06, 0.26, 0.92), wood, V(s * 1.63, 0.13, z), { cast: true }));
      }
    }
    // alfaces (canteiros da frente e do meio)
    const leafG = new THREE.SphereGeometry(0.11, 16, 10);
    let n = 0;
    for (const z of [1.1, 0]) for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) {
      const g = new THREE.Group(); g.position.set(x + (rnd(n) - 0.5) * 0.08, BED_Y, z + (rnd(n + 3) - 0.5) * 0.08);
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), toon("#b5dc6a")); heart.position.y = 0.06; heart.scale.set(1, 0.9, 1); heart.castShadow = true; g.add(heart);
      const leaves: THREE.Group[] = [];
      for (let k = 0; k < 9; k++) {
        const piv = new THREE.Group(); piv.rotation.y = k * 2.4 + n;
        const lf = new THREE.Mesh(leafG, toon(k % 2 ? "#6fbe45" : "#4fa23a")); lf.position.set(0, 0.05, 0.085); lf.scale.set(0.75, 0.28, 1); lf.rotation.x = -0.55 - (k % 3) * 0.12; lf.castShadow = true;
        piv.add(lf); g.add(piv); leaves.push(piv);
      }
      R.add(g); this.lettuces.push({ g, leaves, heart, order: n }); n++;
    }
    // tomateiros (canteiro de trás)
    for (const x of [-1.2, -0.4, 0.4, 1.2]) {
      R.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), wood, V(x, BED_Y + 0.45, -1.1), { cast: true }));
      for (let k = 0; k < 4; k++) R.add(mesh(new THREE.SphereGeometry(0.13 - k * 0.015, 12, 8), toon("#3f8a3a"), V(x + (rnd(k + x * 9) - 0.5) * 0.12, BED_Y + 0.2 + k * 0.17, -1.1 + (rnd(k + x * 5) - 0.5) * 0.1), { cast: true }));
      for (let k = 0; k < 3; k++) R.add(mesh(new THREE.SphereGeometry(0.045, 12, 8), toon("#e2412f"), V(x + (k - 1) * 0.08, BED_Y + 0.25 + k * 0.16, -1.0), { cast: true }));
    }
    // casa do Zé (tábuas lilás, quinas brancas, varanda com balaústres) e o paiol amarelo
    const house = cottage({ w: 4.4, d: 3.2, h: 2.5, wall: "#8e6cc0", roof: "#b8453a", shutter: "#2f6f8f", door: "#7a3f2a", porch: true, chimney: true });
    house.position.set(-7.5, 0, -5); house.rotation.y = 0.35; R.add(house);
    const shed = cottage({ w: 2.8, d: 2.4, h: 2.1, wall: "#d9a441", roof: "#6b4a3a", shutter: "#3d7a4a", door: "#5a3a2a" });
    shed.position.set(3.9, 0, -6.4); shed.rotation.y = -0.3; R.add(shed);
    // celeiro vermelho do Gustavo (tábuas verticais, X brancos, palheiro)
    const barnG = barn("#b8392e"); barnG.position.set(13, 0, 1.5); R.add(barnG);
    // cerca de estacas atrás da horta, objetos da roça
    R.add(picketFence(-2.6, -2.0, 2.6, -2.0));
    // milharal atrás da cerca de estacas e canteiro de couve e cenoura à esquerda da horta
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { const c = cornPlant(i * 7 + j, 1.55 + rnd(i * 3 + j) * 0.35); c.position.set(-2.4 + i * 0.19 + (j ? 0.09 : 0), 0, -2.55 - j * 0.45); R.add(c); }
    R.add(mesh(box(1.4, 0.12, 2.0), texToon(soilTex), V(-3.2, 0.06, -0.5), { cast: true }));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const k = kale(i * 4 + j); k.position.set(-3.65 + i * 0.3, 0.12, -1.3 + j * 0.5); R.add(k); }
    for (let j = 0; j < 9; j++) { const ca = carrot(j); ca.position.set(-2.7, 0.12, -1.35 + j * 0.2); R.add(ca); }
    for (const z of [-1.1, 0, 1.1]) R.add(clods(-1.55, 1.55, z - 0.36, z + 0.36, BED_Y, 70, z * 50 + 9));
    const put = (o: THREE.Object3D, x: number, z: number, ry = 0, sc = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(sc); R.add(o); return o; };
    put(well(), -6.4, -0.6, 0.4);
    put(toolRack(), -3.0, -2.2, 0.2);
    put(wheelbarrow(), 2.9, 0.4, -0.6);
    put(crate(), 9.4, 0.4, 0.3); put(crate(0.42, "#a8743f"), 9.5, 0.4, 0.1).position.y = 0.5; put(crate(), 9.9, -0.2, -0.2);
    put(barrel(), 9.0, 1.3); put(sack(), 9.1, -0.4, 0.5); put(sack("#cbb589"), 8.7, -0.1, 1.2);
    put(barrel("#6e4a2e"), -5.2, -3.6); put(crate(0.45), -4.6, -3.9, 0.4);
    // fardos de feno
    for (const [x, z] of [[10.6, 6.2], [11.6, 7.0], [10.9, 6.9]]) { const h = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 20), toon("#e0bc5a"), V(x, 0.55, z), { cast: true }); h.rotation.z = Math.PI / 2; h.rotation.y = x; R.add(h); }
    // cerca do Geraldo
    const fenceW = mapMat(grainTex("#a8743f"), 1, 1), railW = mapMat(grainTex("#9a6a3c"), 8, 1);
    for (let z = -5; z <= 10; z += 1.0) { R.add(moss(0.07).translateX(8).translateZ(z)); R.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 8), fenceW, V(8, 0.52, z), { cast: true })); R.add(mesh(new THREE.ConeGeometry(0.065, 0.06, 8), fenceW, V(8, 1.07, z))); }
    for (const y of [0.45, 0.8]) { const r = mesh(box(15, 0.1, 0.05), railW, V(8, y, 2.5), { cast: true }); r.rotation.y = Math.PI / 2; R.add(r); }
    // árvores, morros
    for (const [x, z, s] of [[-11, -12, 1.4], [-15, 2, 1.2], [4, -15, 1.5], [9, -12, 1.3], [19, 10, 1.4], [-7, 12, 1.1], [-17, -7, 1.3], [21, -6, 1.5], [-3, -18, 1.2], [15, -16, 1.3]] as [number, number, number][]) R.add(tree(x, z, s, rnd(x) > 0.5 ? "#4f9a3c" : "#5aa845"));
    for (const [x, z, r, h, c] of [[-60, -110, 60, 18, "#69a947"], [40, -130, 70, 22, "#5f9e40"], [-10, -160, 80, 26, "#78b552"], [90, -60, 50, 14, "#6aa848"], [-90, -30, 50, 12, "#5f9e40"], [-40, 90, 60, 14, "#69a947"], [60, 90, 60, 14, "#5f9e40"]] as [number, number, number, number, string][]) R.add(hill(x, z, r, h, c));
    // formigueiro (monte de terra solta com o buraco)
    const mound = mesh(new THREE.CylinderGeometry(0.06, 0.55, 0.2, 28), toon("#a06c42"), V(MOUND.x, 0.1, MOUND.z), { cast: true }); R.add(mound);
    for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, r = 0.2 + rnd(i + 40) * 0.5; R.add(mesh(new THREE.SphereGeometry(0.02 + rnd(i + 80) * 0.02, 8, 6), toon(i % 2 ? "#a87448" : "#8a5a36"), V(MOUND.x + Math.cos(a) * r, 0.2 * Math.max(0, 1 - r / 0.55) + 0.01, MOUND.z + Math.sin(a) * r))); }
    const hole = mesh(new THREE.CircleGeometry(0.06, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1e120a" }), V(MOUND.x, 0.202, MOUND.z), { noink: true }); R.add(hole);
    // trilha das saúvas: da alface da frente, desce o canteiro e vai até o formigueiro
    this.trail = new Path([V(-1.15, BED_Y, 1.12), V(-1.62, BED_Y + 0.02, 1.18), V(-1.78, 0.0, 1.32), V(-2.25, 0, 1.62), V(-2.95, 0, 2.1), V(-3.6, 0, 2.68), V(-4.12, 0, 3.15), V(-4.42, 0.17, 3.45), V(-4.5, 0.12, 3.5)]);
    for (let i = 0; i < 30; i++) this.walkers.push({ ant: new Ant({ seed: i }), path: this.trail, s0: (i / 30) * this.trail.L, v: 0.21, side: (rnd(i) - 0.5) * 0.05, carry: true, fade: true });
    for (let i = 0; i < 8; i++) this.walkers.push({ ant: new Ant({ seed: 40 + i }), path: this.trail, s0: (i / 8) * this.trail.L, v: -0.25, side: 0.07, carry: false, fade: true });
    for (const w of this.walkers) R.add(w.ant.root);
    // rainha e alados (fim de tarde)
    this.queen = new Ant({ scale: 0.2, wings: true, color: "#8f3a1c", seed: 3 });
    this.pellet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.4), toneMapped: false }));
    this.pellet.position.set(0, -0.08, 0.34); this.queen.head.add(this.pellet);
    R.add(this.queen.root);
    for (let i = 0; i < 4; i++) { const a = new Ant({ scale: 0.17, wings: true, seed: 60 + i, color: i % 2 ? "#8f3a1c" : "#6a2a16" }); this.alates.push(a); R.add(a.root); }
    // formiga de chapéu que acena no final
    this.farmerSurface = new Ant({ hat: true, scale: 0.16, seed: 9 }); R.add(this.farmerSurface.root);
    // Zé com o regador, Geraldo
    const canB = mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 18), toon("#3f8f5a"), V(0, -0.16, 0.04), { cast: true });
    const spout = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.26, 8), toon("#3f8f5a"), V(0, -0.1, 0.2)); spout.rotation.x = 0.9;
    const rose = mesh(new THREE.CylinderGeometry(0.03, 0.015, 0.04, 10), toon("#2f6f45"), V(0, -0.01, 0.3)); rose.rotation.x = 0.9;
    this.can.add(canB, spout, rose); this.ze.hold.add(this.can);
    R.add(this.ze.root, this.ger.root);
  }

  // ================================================================= FORMIGUEIRO EM CORTE (fazenda de formigas)
  buildAntFarm() {
    const R = this.antfarm, PPM = 160, W = 10, H = 5;
    const ch = { A: { cx: -1.7, cy: -1.0, rx: 0.75, ry: 0.42 }, B: this.B, C: { cx: -2.6, cy: -2.6, rx: 0.6, ry: 0.34 }, D: { cx: 3.3, cy: -0.85, rx: 0.45, ry: 0.28 }, E: { cx: -0.2, cy: -3.35, rx: 0.8, ry: 0.4 }, F: { cx: 2.7, cy: -3.0, rx: 0.7, ry: 0.38 } };
    const tunnels: [number, number][][] = [
      [[-0.7, 0.05], [-0.85, -0.35], [-1.25, -0.66]],
      [[-1.05, -1.08], [-0.55, -1.38], [-0.25, -1.62]],
      [[-2.15, -1.22], [-2.4, -1.8], [-2.55, -2.35]],
      [[0.35, -2.28], [0.1, -2.8], [-0.05, -3.05]],
      [[1.95, -2.1], [2.35, -2.5], [2.55, -2.72]],
      [[3.3, 0.05], [3.32, -0.62]],
    ];
    const wallT = canvasTex(W * PPM, H * PPM, (g) => {
      const X = (x: number) => (x + W / 2) * PPM, Y = (y: number) => -y * PPM;
      g.fillStyle = "#8b5a35"; g.fillRect(0, 0, W * PPM, H * PPM);
      // camadas
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? "rgba(70,40,20,.18)" : "rgba(190,140,90,.16)"; g.beginPath(); g.moveTo(0, k * 90 + 30); for (let x = 0; x <= W * PPM; x += 40) g.lineTo(x, k * 90 + 30 + Math.sin(x * 0.01 + k) * 14); g.lineTo(W * PPM, k * 90 + 80); g.lineTo(0, k * 90 + 80); g.fill(); }
      g.fillStyle = "#5e3a20"; g.fillRect(0, 0, W * PPM, 26);
      for (let i = 0; i < 700; i++) { g.fillStyle = ["#a57a55", "#6e4a2e", "#b8926a", "#5a3a22"][i % 4]; g.beginPath(); g.ellipse(rnd(i) * W * PPM, rnd(i + 999) * H * PPM, 3 + rnd(i + 5) * 9, 2 + rnd(i + 6) * 6, rnd(i + 7) * 3, 0, Math.PI * 2); g.fill(); }
      // pedras incrustadas (com contorno e brilho)
      for (let i = 0; i < 46; i++) {
        const x = rnd(i + 1300) * W * PPM, y = 60 + rnd(i + 1400) * (H * PPM - 80), rx = 10 + rnd(i + 1500) * 20, ry = 7 + rnd(i + 1600) * 12, a = rnd(i + 1700) * 3;
        g.fillStyle = ["#9b8a74", "#7f6f5c", "#b1a089"][i % 3]; g.strokeStyle = "#3e2a1a"; g.lineWidth = 3;
        g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "rgba(255,245,225,.35)"; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.35, ry * 0.25, a, 0, Math.PI * 2); g.fill();
      }
      // raízes descendo da superfície (claras, afinando e ramificando)
      const root = (x: number, y: number, w: number, ang: number, depth: number, sd: number) => {
        let cx = x, cy = y, a = ang;
        for (let k = 0; k < 7 && w > 0.6; k++) {
          const nx = cx + Math.sin(a) * 18, ny = cy + Math.cos(a) * 18;
          g.strokeStyle = "#3e2a1a"; g.lineWidth = w + 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.stroke();
          g.strokeStyle = "#d8b58a"; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.stroke();
          if (depth < 1 && rnd(sd + k) < 0.25) root(nx, ny, w * 0.6, a + (rnd(sd + k + 1) < 0.5 ? -0.7 : 0.7), depth + 1, sd * 3 + k);
          cx = nx; cy = ny; a += (rnd(sd + k + 2) - 0.5) * 0.6; w *= 0.86;
        }
      };
      g.lineCap = "round";
      for (let i = 0; i < 7; i++) root(rnd(i + 1800) * W * PPM, 20, 4 + rnd(i + 1850) * 3, (rnd(i + 1900) - 0.5) * 0.6, 0, i * 31 + 7);
      // escurece com a profundidade
      const dg = g.createLinearGradient(0, 0, 0, H * PPM); dg.addColorStop(0, "rgba(30,15,5,0)"); dg.addColorStop(1, "rgba(30,15,5,.28)"); g.fillStyle = dg; g.fillRect(0, 0, W * PPM, H * PPM);
      g.strokeStyle = "rgba(60,36,18,.7)"; g.lineWidth = 4;
      for (let i = 0; i < 24; i++) { let x = rnd(i + 3) * W * PPM, y = 0; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd(i * 9 + k) - 0.5) * 40; y += 14 + rnd(i + k) * 14; g.lineTo(x, y); } g.stroke(); }
      // recorta câmaras (fundo reto no chão) e túneis
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.strokeStyle = "#000";
      for (const c of Object.values(ch)) {
        const yF = c.cy - 0.75 * c.ry;
        g.save(); g.beginPath(); g.rect(0, 0, W * PPM, Y(yF)); g.clip();
        g.beginPath(); g.ellipse(X(c.cx), Y(c.cy), c.rx * PPM, c.ry * PPM, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      g.lineWidth = 0.16 * PPM; g.lineCap = "round"; g.lineJoin = "round";
      for (const tn of tunnels) { g.beginPath(); tn.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
    });
    const wall = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshToonMaterial({ map: wallT, gradientMap: GRADM, alphaTest: 0.5 }), V(PX, -H / 2, 0), { cast: true });
    R.add(wall);
    R.add(mesh(new THREE.PlaneGeometry(30, 20), toon("#6e4528"), V(PX, -H - 10 + 0.01, 0.0)));
    R.add(mesh(new THREE.PlaneGeometry(W + 4, H + 1), toon("#3a2416"), V(PX, -(H + 1) / 2 - 0.03, -0.62), { noink: true }));
    for (const s of [-1, 1]) R.add(mesh(new THREE.PlaneGeometry(10, H), toon("#7a4e2e"), V(PX + s * (W / 2 + 5), -H / 2, 0)));
    R.add(mesh(box(W + 0.2, 0.1, 0.14), toon("#5aa83a"), V(PX, -0.03, 0.0), { cast: true }));
    // câmaras: meia-casca atrás do corte + chão reto
    const insideT = canvasTex(256, 256, (g) => {
      g.fillStyle = "#c39465"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { g.fillStyle = ["rgba(120,80,45,.25)", "rgba(230,190,140,.3)", "rgba(90,60,35,.2)"][i % 3]; g.beginPath(); g.arc(rnd(i + 2100) * 256, rnd(i + 2200) * 256, 0.8 + rnd(i + 2300) * 1.6, 0, Math.PI * 2); g.fill(); }
    }, [6, 3]);
    const inside = new THREE.MeshToonMaterial({ map: insideT, gradientMap: GRADM, side: THREE.DoubleSide });
    const floorM = texToon(soilTex.clone());
    for (const c of Object.values(ch)) {
      const back = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, Math.PI, Math.PI), inside); back.scale.set(c.rx, c.ry, 0.5); back.position.set(PX + c.cx, c.cy, 0); back.receiveShadow = true; R.add(back);
      const yF = c.cy - 0.75 * c.ry;
      const fl = new THREE.Mesh(new THREE.CircleGeometry(1, 40, 0, Math.PI).rotateX(-Math.PI / 2), floorM); fl.scale.set(c.rx * 0.67, 1, 0.34); fl.position.set(PX + c.cx, yF, 0.001); fl.receiveShadow = true; R.add(fl);
    }
    // superfície atrás do corte
    R.add(mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), texToon(grassTex2("#74b44d", "rgba(50,120,45,.28)", "rgba(170,215,95,.30)", "rgba(45,110,40,.5)", "rgba(175,220,110,.55)", 0, 6)), V(PX, 0, -40)));
    for (let i = 0; i < 6; i++) R.add(cloud(PX - 120 + i * 50, 45 + rnd(i + 70) * 25, -160 - rnd(i + 71) * 60, 10 + rnd(i + 72) * 6, i * 23 + 5));
    const mound = mesh(new THREE.CylinderGeometry(0.06, 0.55, 0.2, 28), toon("#a06c42"), V(PX - 0.7, 0.1, -0.5), { cast: true }); R.add(mound);
    for (const [x, z, s] of [[-6, -9, 1.3], [5, -12, 1.5], [-2, -20, 1.4], [9, -6, 1.2]] as [number, number, number][]) R.add(tree(PX + x, z, s));
    for (const [x, z, r, h] of [[-40, -90, 50, 14], [30, -100, 60, 18]] as [number, number, number, number][]) R.add(hill(PX + x, z, r, h, "#69a947"));
    // A: folha grande sendo picada, pedacinhos, saliva, massa
    const A = ch.A, yA = A.cy - 0.75 * A.ry;
    this.bigLeaf = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28).rotateX(-Math.PI / 2), LEAF[0]); this.bigLeaf.position.set(PX + A.cx, yA + 0.006, -0.16); this.bigLeaf.scale.set(1, 1, 0.85); this.bigLeaf.receiveShadow = true; R.add(this.bigLeaf);
    const bitG = new THREE.CircleGeometry(0.03, 10).rotateX(-Math.PI / 2);
    for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(bitG, LEAF[i % 4]); b.rotation.set((rnd(i) - 0.5) * 0.5, rnd(i + 1) * 6, 0); b.castShadow = true; R.add(b); this.bits.push(b); }
    const dropM = new THREE.MeshBasicMaterial({ color: "#cfeeff", transparent: true, opacity: 0.9 });
    for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), dropM); d.layers.set(NOINK); R.add(d); this.drops.push(d); }
    this.paste = sponge(0.09, "#7d8a3c", 4, 0.7, 0.2); this.paste.position.set(PX + A.cx, yA, -0.16); R.add(this.paste);
    const cutPos: [number, number, number][] = [[-0.21, 0.02, 0], [0.21, 0.0, 0], [0.02, -0.12, 0]];
    cutPos.forEach(([dx, dz], i) => { const a = new Ant({ seed: 100 + i }); a.root.position.set(PX + A.cx + dx, yA, -0.16 + dz); a.root.lookAt(PX + A.cx, yA, -0.16); this.cutters.push(a); R.add(a.root); });
    this.soldier = new Ant({ big: true, scale: 0.17, seed: 120, color: "#93391b" }); this.soldier.root.position.set(PX + A.cx + 0.42, yA, -0.12); this.soldier.root.rotation.y = -Math.PI / 2 - 0.4; R.add(this.soldier.root);
    // B: jardim de fungo
    const B = this.B, yB = B.cy - 0.75 * B.ry;
    const garden = sponge(0.5, "#efe6cf", 2, 0.58, 0.2); garden.scale.set(1.25, 1, 0.45); garden.position.set(PX + B.cx + 0.15, yB, -0.24); R.add(garden);
    const g2 = sponge(0.22, "#f3ecd8", 6, 0.7, 0.24); g2.scale.set(1, 1, 0.6); g2.position.set(PX + B.cx + 0.72, yB, -0.18); R.add(g2);
    this.paste2 = sponge(0.1, "#7d8a3c", 9, 0.7, 0.2); this.paste2.position.set(PX + B.cx - 0.55, yB, -0.12); R.add(this.paste2);
    this.tuft = sponge(0.085, "#fbf6ea", 11, 0.9, 0.28); this.tuft.position.set(PX + B.cx - 0.55, yB + 0.035, -0.12); R.add(this.tuft);
    this.planter = new Ant({ seed: 130 }); this.planter.root.position.set(PX + B.cx - 0.77, yB, -0.1); this.planter.root.rotation.y = Math.PI / 2; R.add(this.planter.root);
    for (let i = 0; i < 7; i++) { const a = new Ant({ seed: 140 + i, scale: 0.1 }); const x = -0.35 + i * 0.12; this.gardeners.push({ ant: a, x, ph: rnd(i) * 6 }); R.add(a.root); }
    const larvaM = toon("#fbf6ea");
    for (const [x, z] of [[0.05, -0.12], [0.5, -0.1], [-0.2, -0.14]]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.04, 4, 10), larvaM); l.rotation.z = Math.PI / 2; l.position.set(PX + B.cx + x, this.fungusTop(x) - 0.01, z); l.castShadow = true; R.add(l); this.larvae.push(l); }
    this.farmer = new Ant({ hat: true, scale: 0.15, seed: 150 }); R.add(this.farmer.root);
    // pedaço contaminado (cinza esverdeado com pintas) e a formiga faxineira
    this.dirty = new THREE.Group();
    const dp = sponge(0.045, "#7b8064", 13, 0.8, 0.3); this.dirty.add(dp);
    for (let i = 0; i < 6; i++) this.dirty.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), toon("#2c3328"), V((rnd(i) - 0.5) * 0.06, 0.02 + rnd(i + 3) * 0.015, (rnd(i + 9) - 0.5) * 0.04)));
    R.add(this.dirty);
    this.cleaner = new Ant({ seed: 160 }); R.add(this.cleaner.root);
    // C: lixeira; E, F: mais jardins
    const C = ch.C, yC = C.cy - 0.75 * C.ry;
    for (let i = 0; i < 5; i++) { const t = sponge(0.07 + rnd(i) * 0.04, i % 2 ? "#6b6a54" : "#7a6248", 20 + i, 0.6, 0.3); t.position.set(PX + C.cx - 0.2 + i * 0.1, yC, -0.15 - rnd(i + 2) * 0.1); R.add(t); }
    for (const c of [ch.E, ch.F]) {
      const y = c.cy - 0.75 * c.ry;
      const fg = sponge(0.36, "#efe6cf", c.cx, 0.6, 0.22); fg.scale.set(1.2, 1, 0.5); fg.position.set(PX + c.cx, y, -0.22); R.add(fg);
      for (let i = 0; i < 4; i++) { const a = new Ant({ seed: 170 + i + c.cx * 10, scale: 0.11 }); a.root.position.set(PX + c.cx - 0.3 + i * 0.2, y + 0.03 + 0.24 * Math.sqrt(Math.max(0, 1 - ((-0.3 + i * 0.2) / 0.46) ** 2)), -0.2); a.root.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; R.add(a.root); this.others.push(a); }
    }
    for (let i = 0; i < 2; i++) { const a = new Ant({ seed: 190 + i }); a.root.position.set(PX + C.cx + 0.3 - i * 0.6, yC, -0.1); a.root.rotation.y = i ? Math.PI / 2 : -Math.PI / 2; R.add(a.root); this.others.push(a); }
    // formigas nos túneis (z dentro do túnel)
    const tz = -0.2;
    const tp = (tn: [number, number][], rev = false) => new Path((rev ? [...tn].reverse() : tn).map(([x, y]) => V(PX + x, y - 0.06, tz)));
    const T1 = tp(tunnels[0]), T2 = tp(tunnels[1]), T3 = tp(tunnels[2], true), T4 = tp(tunnels[3]), T5 = tp(tunnels[4]);
    const addU = (p: Path, n: number, carry: boolean, v: number, seed: number) => { for (let i = 0; i < n; i++) { const a = new Ant({ seed: seed + i, scale: 0.12 }); this.underWalkers.push({ ant: a, path: p, s0: (i / n) * p.L, v, side: 0, carry, fade: false }); R.add(a.root); } };
    addU(T1, 6, true, 0.2, 200); addU(T2, 4, true, 0.18, 210); addU(T3, 3, false, 0.2, 220); addU(T4, 3, false, 0.16, 230); addU(T5, 3, false, -0.17, 240);
    // D: câmara nova da rainha
    const D = ch.D, yD = D.cy - 0.75 * D.ry;
    this.queen2 = new Ant({ scale: 0.19, color: "#8f3a1c", seed: 3 }); this.queen2.root.position.set(PX + D.cx + 0.12, yD, -0.15); this.queen2.root.rotation.y = -Math.PI / 2; R.add(this.queen2.root);
    this.pellet2 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.4), toneMapped: false })); R.add(this.pellet2);
    this.sprout = sponge(0.06, "#f6efdc", 17, 0.9, 0.3); this.sprout.position.set(PX + D.cx - 0.1, yD, -0.15); R.add(this.sprout);
  }
  /** altura do topo do jardim de fungo da câmara B (x relativo ao centro da câmara) */
  fungusTop(x: number) { const B = this.B, yB = B.cy - 0.75 * B.ry; return yB + 0.5 * 0.58 * 1.05 * Math.sqrt(Math.max(0, 1 - ((x - 0.15) / 0.62) ** 2)); }

  // ================================================================= FLORESTA ANTIGA
  buildAncient() {
    const R = this.ancient;
    R.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), texToon(grassTex2("#4f8f3a", "rgba(30,80,30,.32)", "rgba(120,90,50,.22)", "rgba(25,75,25,.55)", "rgba(140,195,90,.45)", 5, 30)), V(P2, 0, -100)));
    // cavalinhas gigantes (caules em gomos com anéis escuros)
    for (let i = 0; i < 26; i++) {
      const g = new THREE.Group(), hgt = 1.2 + rnd(i + 3000) * 2.2, seg = 6;
      for (let k = 0; k < seg; k++) { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, hgt / seg * 0.92, 10), toon(k % 2 ? "#5fa043" : "#6cad4c"), V(0, (k + 0.5) * hgt / seg, 0), { cast: true })); g.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10), toon("#2f5a28"), V(0, (k + 1) * hgt / seg, 0))); }
      g.position.set(P2 - 9 + rnd(i + 3100) * 20, 0, -2.5 - rnd(i + 3200) * 14); g.rotation.z = (rnd(i + 3300) - 0.5) * 0.15; R.add(g);
    }
    R.add(meadow(500, P2 - 8, P2 + 10, -8, 5, (x, z) => Math.hypot(x - P2 - 1.2, z - 0.8) > 1.6, 33, ["#3f8a3a", "#5a9e3f"], false));
    R.add(range(P2, -60, 220, -Math.PI * 0.95, -Math.PI * 0.05, 12, "#6a8f8a", 600));
    for (let i = 0; i < 5; i++) R.add(cloud(P2 - 140 + i * 70, 70 + rnd(i + 80) * 30, -230 - rnd(i + 81) * 40, 12 + rnd(i + 82) * 6, i * 29 + 3));
    const frondG = new THREE.SphereGeometry(0.5, 14, 8);
    const fern = (x: number, z: number, s: number, col: string) => {
      const g = new THREE.Group();
      for (let k = 0; k < 9; k++) { const p = new THREE.Group(); p.rotation.y = (k / 9) * Math.PI * 2 + s; const f = new THREE.Mesh(frondG, toon(col)); f.scale.set(0.16, 0.03, 1); f.position.set(0, 0.25, 0.45); f.rotation.x = -0.55 + (k % 2) * 0.15; f.castShadow = true; p.add(f); g.add(p); }
      g.scale.setScalar(s); g.position.set(x, 0, z); return g;
    };
    const palm = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      for (let k = 0; k < 7; k++) { const c = mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 10), toon(k % 2 ? "#7a5a3a" : "#6b4a30"), V(Math.sin(k * 0.3) * 0.15 * k * 0.3, 0.35 + k * 0.68, 0), { cast: true }); g.add(c); }
      for (let k = 0; k < 8; k++) { const p = new THREE.Group(); p.position.y = 4.8; p.rotation.y = (k / 8) * Math.PI * 2; const f = new THREE.Mesh(frondG, toon("#3f8a3a")); f.scale.set(0.35, 0.05, 2.6); f.position.set(0, -0.3, 1.1); f.rotation.x = 0.35; f.castShadow = true; p.add(f); g.add(p); }
      g.scale.setScalar(s); g.position.set(x, 0, z); return g;
    };
    for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, r = 1.4 + rnd(i + 50) * 22; R.add(fern(P2 + Math.cos(a) * r, Math.sin(a) * r - 4, 0.6 + rnd(i + 9) * 1.4, i % 3 ? "#3f8a3a" : "#5a9e3f")); }
    for (let i = 0; i < 16; i++) R.add(palm(P2 - 20 + rnd(i + 3) * 46, -8 - rnd(i + 7) * 40, 0.9 + rnd(i) * 0.8));
    for (let i = 0; i < 10; i++) R.add(mesh(new THREE.DodecahedronGeometry(0.3 + rnd(i) * 0.6, 0), toon("#8a8478"), V(P2 - 6 + rnd(i + 30) * 14, 0.15, -2 - rnd(i + 40) * 10), { cast: true }));
    // vulcão com fumaça
    R.add(mesh(new THREE.CylinderGeometry(7, 48, 46, 28), toon("#7a5a48"), V(P2 + 34, 23, -150)));
    R.add(mesh(new THREE.CylinderGeometry(6, 7, 1, 20), toon("#3a2a22"), V(P2 + 34, 46.4, -150)));
    R.add(mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.4, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.25), toneMapped: false }), V(P2 + 34, 46.95, -150), { noink: true }));
    const smokeM = toon("#a8a098");
    for (let i = 0; i < 7; i++) { const s = mesh(new THREE.SphereGeometry(3.2 + i * 0.5, 14, 10), smokeM, V(P2 + 34 + i * 1.5, 50 + i * 5, -150)); this.smoke.push(s); R.add(s); }
    for (const [x, z, r, h] of [[-80, -160, 70, 30], [130, -180, 80, 34]] as [number, number, number, number][]) R.add(hill(P2 + x, z, r, h, "#4f8a3c"));
    // formigueiro antigo + fila
    R.add(mesh(new THREE.CylinderGeometry(0.06, 0.55, 0.2, 28), toon("#a06c42"), V(P2, 0.1, 0), { cast: true }));
    R.add(mesh(new THREE.CircleGeometry(0.06, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1e120a" }), V(P2, 0.202, 0), { noink: true }));
    const p = new Path([V(P2 + 2.4, 0, 1.6), V(P2 + 1.6, 0, 1.2), V(P2 + 0.8, 0, 0.6), V(P2 + 0.35, 0.12, 0.2), V(P2, 0.14, 0)]);
    for (let i = 0; i < 14; i++) { const a = new Ant({ seed: 300 + i }); this.ancientWalkers.push({ ant: a, path: p, s0: (i / 14) * p.L, v: 0.2, side: (rnd(i) - 0.5) * 0.05, carry: true, fade: true }); R.add(a.root); }
  }

  // ================================================================= quadro a quadro
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = shotAt(f);
    const c = camAt(f, this);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    const macro = [2, 3, 8, 9, 10, 13, 14, 15, 16].includes(s.id);
    cam.fov = c.fov; cam.near = macro ? 0.02 : 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // onde estamos
    const inFarm = [1, 2, 3, 4, 5, 6, 7, 14, 16, 17].includes(s.id), inAnt = [8, 9, 10, 12, 13, 15].includes(s.id), inOld = s.id === 11;
    this.farm.visible = inFarm; this.antfarm.visible = inAnt; this.ancient.visible = inOld;
    // luz
    const L = s.light, [top, hor] = SKY[L];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    const night = L === "night", golden = L === "golden", under = L === "under";
    this.hemi.color.set(golden ? "#ffd9b0" : night ? "#6a80c8" : under ? "#ffe8cc" : "#dcecff");
    this.hemi.groundColor.set(golden ? "#7a5a7a" : night ? "#1a1a30" : under ? "#7a5030" : "#b49a78");
    this.hemi.intensity = golden ? 0.75 : night ? 0.42 : under ? 1.05 : 0.88;
    this.sun.color.set(golden ? "#ffad60" : night ? "#8fa8ff" : "#fff0d4"); this.sun.intensity = golden ? 3.1 : night ? 1.0 : under ? 2.2 : 2.6;
    const focus = c.look.clone();
    const DAYSUN: Record<number, THREE.Vector3> = { 1: V(0.35, 0.8, -0.5), 3: V(0.5, 0.75, 0.45), 4: V(0.45, 0.8, 0.4), 5: V(0.75, 0.65, 0.25), 6: V(-0.65, 0.7, 0.35), 7: V(0.3, 0.8, 0.55), 11: V(0.4, 0.7, 0.6) };
    let sunDir = (DAYSUN[s.id] ?? V(0.45, 0.8, 0.4)).clone();
    if (night) sunDir = V(-0.5, 0.65, 0.45);
    if (under) sunDir = V(0.3, 0.6, 0.75);
    if (golden) sunDir = s.id === 14 ? V(-0.35, 0.3, -0.88) : V(0.55, 0.33, 0.78);
    sunDir.normalize();
    this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    this.fill.position.copy(focus).addScaledVector(new THREE.Vector3(-sunDir.x, 0.35, -sunDir.z), 40); this.fill.target.position.copy(focus); this.fill.intensity = night ? 0.15 : golden ? 0.55 : 0.42; this.fill.color.set(golden ? "#8f86d8" : "#9fb8ff");
    const sc = this.sun.shadow.camera; const Rr = macro ? 2.5 : inAnt ? 6 : 16;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 140; sc.updateProjectionMatrix();
    this.fog.color.set(hor); this.fog.near = night ? 18 : inOld ? 30 : golden ? 70 : 70; this.fog.far = night ? 140 : inOld ? 340 : golden ? 560 : 520;
    scene.fog = this.fog; scene.background = null;
    this.moon.visible = night; this.stars.visible = night; this.clouds.visible = !night;
    if (night) { this.moon.position.copy(cam.position).add(V(-0.55, 0.2, -1).normalize().multiplyScalar(420)); this.stars.position.copy(cam.position); }
    for (const sp of this.sparks) sp.visible = false;

    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 71; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
    const gest = (t0: number, d = 0.32) => (t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d));
    const flap = (a: number, b: number) => (t >= a && t < b ? Math.abs(Math.sin(t * 17)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5.3))) : 0);
    const sparkle = (c0: THREE.Vector3, t0: number, rad: number, size: number, from = 0, n = 8) => {
      const u = t - t0; if (u < 0 || u > 1.4) return;
      for (let i = 0; i < n; i++) {
        const sp = this.sparks[from + i]; const k = clamp01((u - i * 0.05) / 0.9); if (k <= 0 || k >= 1) continue;
        const a = i * 2.39 + t0, r = rad * (0.3 + 0.9 * eo(k));
        sp.visible = true; sp.position.set(c0.x + Math.cos(a) * r, c0.y + rad * 0.3 + Math.sin(a * 1.7) * r * 0.6 + k * rad * 0.4, c0.z + Math.sin(a) * r * 0.3 + 0.02);
        sp.scale.setScalar(size * 0.6 * Math.sin(k * Math.PI)); (sp.material as THREE.SpriteMaterial).rotation = t * 3 + i;
      }
    };

    // ---------------- alfaces: inteiras -> somem folha por folha na noite -> tocos
    for (const lt of this.lettuces) {
      const ts = 3.3 + lt.order * 0.13;
      lt.leaves.forEach((lv, k) => {
        let sc = 1;
        if (k > 0) { if (night) sc = 1 - clamp01((t - (ts + (8 - k) * 0.33)) / 0.12); else sc = 0; }
        lv.scale.setScalar(Math.max(0.0001, sc)); lv.visible = sc > 0.001;
      });
      const hs = night ? lerp(1, 0.55, clamp01((t - (ts + 2.7)) / 0.2)) : 0.55;
      lt.heart.scale.set(hs, hs * 0.9, hs);
    }
    // ---------------- formigas andando (fazenda / túneis / floresta)
    const walk = (list: Walker[], speed = 1) => list.forEach((w, i) => {
      let sv = w.s0 + w.v * t * speed; sv = ((sv % w.path.L) + w.path.L) % w.path.L;
      const { p, tan } = w.path.at(sv);
      const side = V(tan.z, 0, -tan.x).normalize().multiplyScalar(w.side);
      w.ant.root.position.copy(p).add(side);
      const dir = w.v >= 0 ? tan : tan.clone().negate();
      w.ant.root.lookAt(w.ant.root.position.clone().add(dir));
      let k = 1;
      if (w.fade) k = Math.min(clamp01(sv / 0.12), clamp01((w.path.L - sv) / 0.12));
      w.ant.root.scale.setScalar(w.ant.base * Math.max(0.0001, k));
      w.ant.pose({ t, walk: sv / 0.05 * Math.sign(w.v) + i * 0.3, carry: w.carry, mand: 0.1 });
    });
    if (inFarm) walk(this.walkers);
    for (const w of this.walkers) w.ant.root.visible = inFarm && s.id !== 4 && s.id !== 5 && s.id !== 6 && s.id !== 7;
    if (inAnt) this.underWalkers.forEach((w, i) => {
      let sv = w.s0 + w.v * t; sv = ((sv % w.path.L) + w.path.L) % w.path.L;
      const { p, tan } = w.path.at(sv), dir = w.v >= 0 ? tan : tan.clone().negate();
      w.ant.root.position.copy(p); w.ant.root.lookAt(p.clone().add(dir)); w.ant.root.up.set(0, 1, 0);
      w.ant.pose({ t, walk: (sv / 0.05) * Math.sign(w.v) + i, carry: w.carry });
    });
    if (inOld) walk(this.ancientWalkers);

    // ---------------- Zé e Geraldo
    const Z = this.ze, G = this.ger;
    const people = inFarm && s.id !== 2 && s.id !== 3 && s.id !== 14;
    Z.root.visible = G.root.visible = people;
    this.can.visible = s.id === 1;
    this.farmerSurface.root.visible = s.id === 17;
    this.queen.root.visible = s.id === 14; for (const a of this.alates) a.root.visible = s.id === 14;
    if (s.id === 1) {
      // entra feliz com o regador, vê a horta, choque, quase cai de costas
      const u = clamp01(t / 1.0);
      const fall = eo((t - (T.caiu - 0.08)) / 0.3), shocked = t >= T.horta + 0.04;
      Z.root.position.set(0.25, 0, lerp(4.1, 2.75, eo(u)) + fall * 0.22); Z.root.rotation.y = Math.PI;
      Z.pose({ t, walk: u < 1 ? t * 1.7 : undefined, stride: 1.0, face: shocked ? "shock" : "smile", blink: blink(1), lean: fall * 0.42 - (shocked && !fall ? gest(T.horta + 0.04, 0.25) * 0.08 : 0),
        hop: bump(t, T.caiu - 0.05, 0.3) * 0.08, squash: shocked ? -0.1 * bump(t, T.horta, 0.3) : 0, armL: 0.18 + fall * 2.0, armR: 0.25 + fall * 1.2, elbowL: 0.25 + fall * 0.3, fwdR: 0.2, nod: shocked ? -0.1 : 0.05 });
      G.root.visible = false;
    } else if (s.id === 4) {
      // Zé corre bravo até o Geraldo
      const u = eo((t - 10.2) / 1.45);
      Z.root.position.set(lerp(0.6, ZE_STOP.x, u), 0, lerp(3.25, ZE_STOP.z, u)); Z.root.rotation.y = Math.PI / 2 - 0.45 * sm((t - 11.55) / 0.3);
      const running = u < 0.98;
      Z.pose({ t, walk: running ? t * 3.1 : undefined, stride: running ? 1.35 : 0, face: "angry", blink: blink(1), lean: running ? -0.16 : gest(T.bravo, 0.25) * 0.08, hop: bump(t, T.bravo - 0.04, 0.26) * 0.09,
        squash: bump(t, T.bravo + 0.2, 0.2) * 0.12, armL: 0.3, armR: 0.3, elbowL: running ? 1.3 : 1.5, elbowR: running ? 1.3 : 1.5, fwdL: running ? 0 : 0.5, fwdR: running ? 0 : 0.5 });
      // Geraldo consertando a cerca, vira no "Geraldo"
      const turn = sm((t - (T.geraldo - 0.25)) / 0.5);
      G.root.position.copy(GERALDO); G.root.rotation.y = lerp(Math.PI / 2, -Math.PI / 2 + 0.4, turn);
      G.pose({ t, face: turn > 0.4 ? "shock" : "neutral", blink: blink(2), fwdR: (1 - turn) * 0.9, fwdL: (1 - turn) * 0.8, elbowR: 0.6, elbowL: 0.6, hop: bump(t, T.geraldo, 0.25) * 0.04 });
    } else if (s.id === 5 || s.id === 6 || s.id === 7) {
      Z.root.position.copy(ZE_STOP); Z.root.rotation.y = Math.PI / 2 - (s.id === 7 ? 0.62 : 0);
      G.root.position.copy(GERALDO); G.root.rotation.y = -Math.PI / 2 + (s.id === 7 ? 0.55 : 0);
      if (s.id === 5) {
        const k = Math.abs(Math.sin(t * 9));
        Z.pose({ t, face: "angry", mouth: flap(T.essas - 0.05, T.fimZe), blink: blink(1), fwdL: 0.9 + k * 0.25, fwdR: 0.9 + (1 - k) * 0.25, elbowL: 1.7, elbowR: 1.7, armL: 0.35, armR: 0.35,
          hop: bump(t, T.horta2 - 0.05, 0.26) * 0.08, squash: bump(t, T.horta2 + 0.2, 0.2) * 0.1, lean: -0.08, nod: Math.sin(t * 8) * 0.05 });
        G.pose({ t, face: "neutral", blink: blink(2), lean: 0.04 + bump(t, T.formigas, 0.3) * 0.05, nod: 0.03 });
      } else if (s.id === 6) {
        Z.pose({ t, face: "angry", blink: blink(1), fwdL: 0.5, fwdR: 0.5, elbowL: 1.7, elbowR: 1.7 });
        const inhale = sm((t - T.respirou) / 0.4) * (1 - sm((t - (T.fundo + 0.1)) / 0.35));
        const talking = t >= T.elas - 0.05 && t < T.fimG;
        const wag = t >= T.nao - 0.1 && t < T.nao + 0.75;
        G.pose({ t, face: talking ? "talk" : t >= T.sorriu - 0.06 ? (t < T.sorriu + 0.7 ? "calm" : "smile") : "neutral", mouth: flap(T.elas - 0.05, T.fimG), blink: blink(2),
          squash: -inhale * 0.12, lean: inhale * 0.1, armL: 0.18 + inhale * 0.35, armR: wag ? 0.3 + Math.sin(t * 13) * 0.28 : 0.18 + inhale * 0.35,
          fwdR: wag ? 1.35 * eo((t - (T.nao - 0.1)) / 0.15) : 0, elbowR: wag ? 1.4 : 0.25, nod: inhale * -0.12 + (talking ? Math.sin(t * 6) * 0.04 : 0), tilt: t > T.sorriu ? 0.08 : 0 });
      } else {
        const shrug = gest(T.porque - 0.06, 0.3);
        Z.pose({ t, face: t < T.fimZ2 ? "talk" : "neutral", mouth: flap(T.entao - 0.05, T.fimZ2), blink: blink(1), armL: 0.2 + shrug * 0.75, armR: 0.2 + shrug * 0.75, elbowL: 0.3 + shrug * 0.9, elbowR: 0.3 + shrug * 0.9,
          fwdL: shrug * 0.5, fwdR: shrug * 0.5 + gest(T.isso - 0.05, 0.25) * 0.4, tilt: shrug * 0.12, hop: bump(t, T.isso - 0.04, 0.22) * 0.04 });
        G.pose({ t, face: "smile", blink: blink(2), nod: bump(t, T.isso + 0.2, 0.4) * 0.12, tilt: -0.06 });
      }
    } else if (s.id === 16 || s.id === 17) {
      Z.root.position.copy(ZE_END); G.root.position.copy(GER_END);
      if (s.id === 16) {
        Z.root.rotation.y = 0.35; G.root.rotation.y = -0.15;
        const warm = t >= T.passar - 0.1;
        Z.pose({ t, face: warm ? "calm" : "neutral", blink: blink(1), nod: 0.32, lean: -0.06, tilt: warm ? 0.1 : 0, fwdL: 0.3, fwdR: 0.3, elbowL: 1.4, elbowR: 1.4, armL: 0.05, armR: 0.05 });
        G.pose({ t, face: "smile", blink: blink(2), nod: 0.2, armL: 0.1, armR: 0.1, fwdL: -0.3, fwdR: -0.3 });
      } else {
        Z.root.rotation.y = 0.12; G.root.rotation.y = -0.18;
        const point = gest(T.voce - 0.08, 0.3) * (t < T.conta - 0.2 ? 1 : 0);
        const down = t >= T.conta - 0.08 && t < T.siga - 0.2 ? gest(T.conta - 0.08, 0.3) : 0;
        const wave = t >= T.siga - 0.12 ? eo((t - (T.siga - 0.12)) / 0.25) : 0;
        Z.pose({ t, face: point > 0.2 ? "grin" : wave > 0 ? "laugh" : "smile", blink: blink(1), fwdR: point * 1.45 + down * 0.7 + wave * 0.3, elbowR: 0.1 + down * 0.9, armR: 0.2 + wave * (2.5 + Math.sin(t * 12) * 0.3),
          elbowL: 0.25, lean: point * 0.04, hop: bump(t, T.voce, 0.25) * 0.04 + wave * Math.abs(Math.sin(t * 6)) * 0.03 });
        G.pose({ t, face: wave > 0 ? "laugh" : "smile", blink: blink(2), nod: bump(t, T.conta, 0.35) * 0.15 + bump(t, T.comentarios + 0.3, 0.35) * 0.1, armL: 0.18 + wave * (2.4 + Math.cos(t * 11) * 0.3), elbowL: 0.3 });
        // formiguinha de chapéu acenando na frente
        const fa = this.farmerSurface; this.ze.head.updateMatrixWorld(true); fa.root.position.copy(this.ze.head.localToWorld(V(0.24, 0.27, 0.18))); fa.root.rotation.y = 0.5;
        fa.pose({ t, stand: eo((t - (T.siga - 0.4)) / 0.35), wave: wave, mand: 0.2 });
      }
    }

    // ---------------- formigueiro por dentro
    if (inAnt) {
      const A = { cx: -1.7, cy: -1.0, ry: 0.42 }, yA = A.cy - 0.75 * A.ry, cA = V(PX + A.cx, yA, -0.16);
      // corte da folha: encolhe em degraus a cada mordida; pedacinhos pulam pra fora
      const nb = Math.floor(clamp01((t - (T.picam - 0.1)) / (T.pedacinhos + 0.4 - T.picam)) * 12);
      const leafK = s.id === 8 ? Math.max(0.12, 1 - nb * 0.075) : 0.12;
      this.bigLeaf.scale.set(leafK, 1, leafK * 0.85); this.bigLeaf.visible = s.id === 8 && t < T.massa + 0.2;
      const gather = sm((t - T.misturam) / 1.4), merge = sm((t - (T.massa - 0.35)) / 0.5);
      this.bits.forEach((b, i) => {
        const tb = T.picam - 0.05 + (i % 12) * ((T.pedacinhos + 0.4 - T.picam) / 12);
        const on = s.id === 8 && t >= tb;
        const a = i * 2.39, r0 = 0.08 + rnd(i) * 0.1, pop = eo((t - tb) / 0.25);
        const r = lerp(r0 * pop, 0.05 + rnd(i + 3) * 0.03, gather);
        b.position.set(cA.x + Math.cos(a) * r, cA.y + 0.008 + bump(t, tb, 0.25) * 0.05 + (i % 3) * 0.004, cA.z + Math.sin(a) * r * 0.55);
        b.scale.setScalar(Math.max(0.0001, (1 - merge) * pop)); b.visible = on && merge < 1;
      });
      this.drops.forEach((d, i) => {
        const t0 = T.saliva - 0.1 + i * 0.12, u = t - t0, on = s.id === 8 && u > 0 && u < 0.9;
        d.visible = on; if (!on) return;
        const ct = this.cutters[i % 3].root.position;
        d.position.set(lerp(ct.x + (cA.x - ct.x) * 0.45, cA.x + (rnd(i) - 0.5) * 0.08, eo(u / 0.6)), cA.y + 0.05 - u * u * 0.12 + 0.02, lerp(ct.z + (cA.z - ct.z) * 0.45, cA.z, eo(u / 0.6)));
      });
      this.paste.visible = s.id === 8 && t > T.massa - 0.4; this.paste.scale.setScalar(Math.max(0.0001, eo((t - (T.massa - 0.4)) / 0.45)));
      this.cutters.forEach((a, i) => { const chew = s.id === 8 && t > T.operarias - 0.3; a.pose({ t, mand: chew ? Math.abs(Math.sin(t * 14 + i)) : 0.1, nod: chew ? 0.25 + Math.sin(t * 7 + i) * 0.12 : 0 }); });
      this.soldier.pose({ t, mand: 0.3 + Math.sin(t * 2) * 0.1, look: Math.sin(t * 1.3) * 0.3 });
      // B: fungo nasce na massa; jardineiras; larvas; formiga de chapéu; faxina
      const B = this.B, yB = B.cy - 0.75 * B.ry;
      const grow = s.id === 9 ? eo((t - (T.fungo - 0.06)) / 0.45) : 1;
      this.tuft.scale.setScalar(Math.max(0.0001, grow)); this.tuft.visible = grow > 0.001;
      if (s.id === 9) sparkle(V(PX + B.cx - 0.55, yB + 0.05, -0.05), T.fungo - 0.05, 0.12, 0.05);
      const place = gest(T.plantam, 0.3);
      this.planter.pose({ t, nod: s.id === 9 ? place * 0.45 : 0.1, mand: s.id === 9 && t < T.plantam + 0.2 ? 0.2 : 0.6 });
      this.planter.carry.visible = false;
      this.gardeners.forEach((g, i) => {
        const x = g.x + Math.sin(t * 0.6 + g.ph) * 0.03 * (i % 2 ? 1 : -1);
        g.ant.root.position.set(PX + B.cx + x, this.fungusTop(x) + 0.035, -0.17 - (i % 2) * 0.05);
        g.ant.root.rotation.y = (i % 2 ? 1 : -1) * Math.PI / 2 + Math.sin(t + i) * 0.4;
        const eat = s.id === 9 && t > T.alimenta - 0.1;
        g.ant.pose({ t, walk: Math.sin(t * 0.6 + g.ph) * 0.4, mand: eat ? Math.abs(Math.sin(t * 12 + i)) : 0.2, nod: eat ? 0.35 : 0.1 });
        g.ant.root.visible = !(s.id === 10 && Math.abs(g.x - 0.2) < 0.12) && !(s.id === 13 && Math.abs(g.x - 0.62) < 0.15);
      });
      this.larvae.forEach((l, i) => { l.rotation.y = Math.sin(t * 2 + i) * 0.3; l.scale.set(1, 1 + Math.sin(t * 3 + i) * 0.06, 1); });
      // fazendeira: fica de pé e acena no "fazendeiras"
      const fx = 0.2, FX = 2.7, fTop = -3.285 + 0.27;
      this.farmer.root.position.set(PX + FX, fTop, -0.17); this.farmer.root.rotation.y = 0.9;
      const stand = s.id === 10 ? eo((t - (T.elas2 - 0.2)) / 0.35) : 0;
      this.farmer.pose({ t, stand, wave: s.id === 10 && t > T.fazendeiras - 0.1 ? 1 : 0, mand: 0.3 });
      this.farmer.root.visible = s.id === 10 || s.id === 12;
      if (s.id === 10) sparkle(V(PX + FX, fTop + 0.16, -0.05), T.fazendeiras - 0.05, 0.1, 0.035, 0, 6);
      this.others.forEach((a, i) => { a.root.visible = !(s.id === 10 && (i === 5 || i === 6)); a.pose({ t, mand: Math.abs(Math.sin(t * 9 + i)) * 0.6, nod: 0.25 }); });
      void fx;
      // faxina: o pedaço contaminado sai na boca da faxineira
      const dx0 = 0.62, dTop = this.fungusTop(dx0);
      const up = 0.035, cp = new Path([V(PX + B.cx + 0.82, this.fungusTop(0.82) + up, -0.12), V(PX + B.cx + dx0 + 0.07, dTop + up, -0.12), V(PX + B.cx + 0.2, this.fungusTop(0.2) + up, -0.1), V(PX + B.cx - 0.3, this.fungusTop(-0.3) + up, -0.08), V(PX + B.cx - 0.7, yB + 0.01, -0.06), V(PX + B.cx - 1.1, yB + 0.3, -0.06)]);
      const s1 = cp.cum[1];
      const sv = s.id === 13 ? (t < T.tirando - 0.6 ? s1 * clamp01((t - 42.1) / (T.tirando - 0.6 - 42.1)) : t < T.tirando + 0.25 ? s1 : s1 + (t - (T.tirando + 0.25)) * 0.42) : 0;
      const q = cp.at(sv);
      this.cleaner.root.position.copy(q.p); this.cleaner.root.lookAt(q.p.clone().add(q.tan));
      const bite = gest(T.tirando - 0.05, 0.25);
      this.cleaner.pose({ t, walk: sv / 0.05, mand: t > T.tirando - 0.3 && t < T.tirando ? 0.9 : 0.15, nod: bite * 0.4 });
      this.cleaner.root.visible = s.id === 13;
      const held = s.id === 13 && t >= T.tirando;
      if (held) { this.cleaner.head.updateMatrixWorld(true); this.dirty.position.copy(this.cleaner.head.localToWorld(V(0, -0.02, 0.38))); }
      else this.dirty.position.set(PX + B.cx + dx0, dTop + 0.02, -0.12);
      this.dirty.visible = s.id === 13;
      if (s.id === 13) sparkle(V(PX + B.cx + 0.45, this.fungusTop(0.45), -0.05), T.adoecer - 0.1, 0.2, 0.06);
      // D: a rainha deixa a bolinha de fungo e ela brota
      const D = { cx: 3.3, cy: -0.85, ry: 0.28 }, yD = D.cy - 0.75 * D.ry;
      const put = s.id === 15 ? gest(T.semente - 0.12, 0.3) : 0, placed = t >= T.semente;
      this.queen2.pose({ t, nod: s.id === 15 ? put * 0.55 + (placed ? 0.1 : 0) : 0, mand: placed ? 0.6 : 0.15, look: placed ? Math.sin(t * 2) * 0.15 : 0 });
      this.queen2.root.visible = s.id === 15;
      this.queen2.head.updateMatrixWorld(true);
      if (!placed) this.pellet2.position.copy(this.queen2.head.localToWorld(V(0, -0.08, 0.33)));
      else this.pellet2.position.set(PX + D.cx - 0.1, yD + 0.016, -0.15);
      this.pellet2.visible = s.id === 15;
      const sp = s.id === 15 ? eo((t - (T.plantacao - 0.2)) / 0.5) : 0;
      this.sprout.scale.setScalar(Math.max(0.0001, sp)); this.sprout.visible = sp > 0.001;
      if (s.id === 15) { sparkle(V(PX + D.cx - 0.1, yD + 0.02, -0.08), T.semente - 0.05, 0.05, 0.03, 0, 6); sparkle(V(PX + D.cx - 0.1, yD + 0.04, -0.08), T.plantacao - 0.15, 0.1, 0.05, 6, 8); }
    }
    // ---------------- a rainha sai voando com o fungo na boca
    if (s.id === 14) {
      const qp = queenAt(t);
      this.queen.root.position.copy(qp.p); this.queen.root.lookAt(qp.p.clone().add(qp.v));
      this.queen.pose({ t, walk: qp.walk, flap: qp.fly, mand: 0.1, nod: qp.fly > 0 ? -0.1 : 0 });
      if (t > T.pedacinho - 0.1) sparkle(this.queen.head.localToWorld(V(0, -0.08, 0.34)), T.pedacinho - 0.05, 0.06, 0.025, 0, 5);
      this.alates.forEach((a, i) => {
        const ap = queenAt(t - 0.35 - i * 0.28, i + 1);
        a.root.position.copy(ap.p); a.root.lookAt(ap.p.clone().add(ap.v));
        a.pose({ t, walk: ap.walk, flap: ap.fly });
        a.root.visible = t - 0.35 - i * 0.28 > 46.3;
      });
    }
    // fumaça do vulcão
    if (inOld) this.smoke.forEach((m, i) => { const k = (i * 6 + t * 2.0) % 40; m.position.set(P2 + 34 + k * 0.35, 49 + k, -150); m.scale.setScalar(1 + k / 30); });
    return focus;
  }
}

/** a rainha (e os alados) saindo do buraco e voando; k varia a direção */
export const queenAt = (t: number, k = 0) => {
  const hole = V(MOUND.x, 0.2, MOUND.z);
  const t0 = 46.4, tWalk = 46.95, tFly = 47.75;
  const edge = V(MOUND.x + 0.16 + k * 0.05, 0.13, MOUND.z + 0.12 - k * 0.07);
  if (t < tWalk) { const u = eo((t - t0) / (tWalk - t0)); return { p: V(hole.x, lerp(0.05, 0.2, u), hole.z), v: V(0.4, 0.8, 0.3), walk: u * 4, fly: 0 }; }
  if (t < tFly) { const u = sm((t - tWalk) / (tFly - tWalk)); return { p: hole.clone().lerp(edge, u).setY(lerp(0.2, 0.13, u)), v: edge.clone().sub(hole), walk: 4 + u * 10, fly: t > T.fundar - 0.05 ? 1 : 0 }; }
  const u = t - tFly, dx = -0.9 + k * 0.5, dz = -0.3 + k * 0.4;
  const p = V(edge.x + dx * u, edge.y + 1.1 * (1 - Math.exp(-1.6 * u)) + 0.22 * u + Math.sin(u * 5) * 0.02, edge.z + dz * u);
  const v = V(dx, 1.1 * 1.6 * Math.exp(-1.6 * u) + 0.22, dz);
  return { p, v, walk: 14, fly: 1 };
};

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number };
type Key = { t: number; p: [number, number, number]; l: [number, number, number]; fov: number; roll?: number; cut?: boolean };
const keys = (t: number, ks: Key[]): Cam => {
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  if (b.cut) u = 0;
  const w = sm(u);
  const L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  return { pos: L(a.p, b.p), look: L(a.l, b.l), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w) };
};
const KICKS = [T.caiu, T.bravo, T.horta2, T.fungo, T.fazendeiras, T.boca];
export const camAt = (f: number, world?: FarmWorld): Cam => {
  const t = f / FPS, s = shotAt(f);
  let c: Cam;
  const B = { cx: 0.9 };
  void world;
  switch (s.id) {
    case 1: c = keys(t, [
      { t: 0, p: [0.1, 0.95, -0.3], l: [0.25, 0.72, 3.0], fov: 50 },
      { t: 1.55, p: [0.18, 0.85, 0.5], l: [0.25, 1.15, 2.9], fov: 38 },
      { t: 2.9, p: [0.2, 0.82, 0.85], l: [0.25, 1.3, 2.95], fov: 33, roll: 0.05 }]); break;
    case 2: c = keys(t, [
      { t: 2.87, p: [-0.3, 0.85, 2.85], l: [-1.4, 0.75, 0.6], fov: 46 },
      { t: 4.4, p: [-0.62, 0.6, 2.05], l: [-1.2, 0.36, 1.1], fov: 40 },
      { t: 7.05, p: [-0.72, 0.52, 1.82], l: [-1.2, 0.31, 1.1], fov: 36 }]); break;
    case 3: c = keys(t, [
      { t: 7.05, p: [-2.55, 0.09, 2.5], l: [-3.05, 0.05, 2.0], fov: 42 },
      { t: 8.6, p: [-3.0, 0.1, 2.95], l: [-3.6, 0.06, 2.55], fov: 40 },
      { t: 10.15, p: [-3.65, 0.16, 3.75], l: [-4.45, 0.12, 3.45], fov: 44 }]); break;
    case 4: {
      const u = eo((t - 10.2) / 1.45), x = lerp(0.6, ZE_STOP.x, u);
      const cx = lerp(x + 0.6, 6.7, sm((t - 10.6) / 1.2));
      c = { pos: V(cx - 0.2, 1.35, 8.9 - sm((t - 10.2) / 2.2) * 0.7), look: V(cx + 0.1, 1.05, 3.4), fov: 40, roll: 0 }; break;
    }
    case 5: c = keys(t, [
      { t: 12.4, p: [7.95, 1.62, 4.3], l: [6.1, 1.42, 3.5], fov: 36 },
      { t: 14.65, p: [7.9, 1.6, 4.22], l: [6.1, 1.42, 3.5], fov: 30 }]); break;
    case 6: c = keys(t, [
      { t: 14.65, p: [5.25, 1.58, 4.85], l: [7.3, 1.4, 3.5], fov: 33 },
      { t: 18.85, p: [5.35, 1.56, 4.75], l: [7.3, 1.43, 3.5], fov: 28 }]); break;
    case 7: c = keys(t, [
      { t: 18.85, p: [6.7, 1.5, 9.0], l: [6.7, 1.05, 3.5], fov: 38 },
      { t: 21.05, p: [6.65, 1.5, 8.4], l: [6.65, 1.1, 3.5], fov: 36, roll: -0.03 }]); break;
    case 8: c = keys(t, [
      { t: 21.05, p: [PX - 0.7, 0.25, 3.3], l: [PX - 1.0, -0.6, 0], fov: 46 },
      { t: 22.75, p: [PX - 1.64, -1.06, 0.78], l: [PX - 1.7, -1.25, -0.14], fov: 34 },
      { t: 24.7, p: [PX - 1.62, -1.1, 0.64], l: [PX - 1.7, -1.27, -0.15], fov: 32 },
      { t: 27.65, p: [PX - 1.68, -1.12, 0.56], l: [PX - 1.7, -1.28, -0.15], fov: 30 }]); break;
    case 9: c = keys(t, [
      { t: 27.65, p: [PX + B.cx - 0.5, -1.98, 0.72], l: [PX + B.cx - 0.55, -2.13, -0.12], fov: 34 },
      { t: 29.9, p: [PX + B.cx - 0.45, -1.97, 0.66], l: [PX + B.cx - 0.52, -2.12, -0.12], fov: 30 },
      { t: 31.9, p: [PX + B.cx + 0.1, -1.72, 2.5], l: [PX + B.cx + 0.1, -1.9, -0.2], fov: 42 }]); break;
    case 10: c = keys(t, [
      { t: 31.9, p: [PX + 2.66, -2.84, 0.62], l: [PX + 2.7, -2.96, -0.17], fov: 32 },
      { t: 34.15, p: [PX + 2.67, -2.86, 0.52], l: [PX + 2.7, -2.95, -0.17], fov: 27 }]); break;
    case 11: c = keys(t, [
      { t: 34.15, p: [P2 + 0.75, 0.13, 1.05], l: [P2, 0.1, 0], fov: 40 },
      { t: 35.6, p: [P2 + 1.6, 0.75, 3.2], l: [P2, 0.4, -1.5], fov: 44 },
      { t: 37.95, p: [P2 + 3.5, 4.2, 12], l: [P2 + 12, 4, -60], fov: 50 }]); break;
    case 12: c = keys(t, [
      { t: 37.95, p: [PX + 0.9, -1.75, 1.5], l: [PX + 0.9, -1.92, -0.2], fov: 40 },
      { t: 39.6, p: [PX + 0.3, -1.65, 4.4], l: [PX + 0.2, -1.8, 0], fov: 44 },
      { t: 42.1, p: [PX + 0.1, -1.55, 6.3], l: [PX + 0.05, -1.75, 0], fov: 46 }]); break;
    case 13: c = keys(t, [
      { t: 42.1, p: [PX + B.cx + 0.62, -1.6, 1.08], l: [PX + B.cx + 0.6, -1.86, -0.12], fov: 30 },
      { t: 43.7, p: [PX + B.cx + 0.6, -1.61, 1.0], l: [PX + B.cx + 0.58, -1.86, -0.12], fov: 27 },
      { t: 45.4, p: [PX + B.cx + 0.0, -1.64, 1.12], l: [PX + B.cx - 0.12, -1.94, -0.1], fov: 32 },
      { t: 45.45, p: [PX + B.cx + 0.2, -1.6, 1.6], l: [PX + B.cx + 0.25, -1.9, -0.2], fov: 38, cut: true },
      { t: 46.4, p: [PX + B.cx + 0.2, -1.61, 1.45], l: [PX + B.cx + 0.25, -1.9, -0.2], fov: 35 }]); break;
    case 14: {
      if (t < 48.9) c = keys(t, [
        { t: 46.4, p: [MOUND.x + 0.62, 0.13, MOUND.z + 0.72], l: [MOUND.x, 0.19, MOUND.z], fov: 38 },
        { t: 47.7, p: [MOUND.x + 0.66, 0.15, MOUND.z + 0.78], l: [MOUND.x + 0.1, 0.24, MOUND.z + 0.08], fov: 36 },
        { t: 48.9, p: [MOUND.x + 0.75, 0.2, MOUND.z + 0.95], l: [MOUND.x - 0.6, 1.2, MOUND.z - 0.5], fov: 48 }]);
      else {
        const q = queenAt(t), u = sm((t - 48.9) / 2.0);
        c = { pos: q.p.clone().add(V(0.2, 0.06, 0.78 - u * 0.2)), look: q.p.clone().add(V(-0.03, 0.01, 0)), fov: lerp(34, 26, sm((t - T.pedacinho) / 1.0)), roll: 0.04 };
      }
      break;
    }
    case 15: c = keys(t, [
      { t: 50.9, p: [PX + 3.28, -0.97, 0.78], l: [PX + 3.27, -1.02, -0.15], fov: 34 },
      { t: 53.3, p: [PX + 3.26, -0.98, 0.68], l: [PX + 3.25, -1.03, -0.15], fov: 30 }]); break;
    case 16: c = keys(t, [
      { t: 53.3, p: [-2.45, 0.32, 3.75], l: [-2.55, 0.78, 1.4], fov: 46 },
      { t: 56.35, p: [-2.45, 0.36, 3.55], l: [-2.55, 0.82, 1.4], fov: 42 }]); break;
    default: c = keys(t, [
      { t: 56.35, p: [-2.5, 1.2, 4.7], l: [-2.5, 1.05, 1.2], fov: 40 },
      { t: 63.6, p: [-2.5, 1.25, 4.1], l: [-2.5, 1.1, 1.2], fov: 36 }]);
  }
  const kick = KICKS.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.035 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const scale = [2, 3, 8, 9, 10, 13, 14, 15].includes(s.id) ? 0.12 : 1;
  c.pos.x += kick * scale;
  return c;
};
/** foco da lente: distância até o assunto do plano */
const _a = new THREE.Vector3(), _d = new THREE.Vector3(), _ax = new THREE.Vector3();
/** a formiga que é o assunto do plano: a mais perto do centro do quadro (até ~10°), desempate pela mais próxima */
const antSubject = (world: FarmWorld, cam: THREE.Vector3, look: THREE.Vector3): THREE.Vector3 | null => {
  const ants: Ant[] = [...world.walkers.map((w) => w.ant), ...world.underWalkers.map((w) => w.ant), ...world.cutters, ...world.others, ...world.alates,
    world.farmer, world.cleaner, world.queen, world.queen2, world.soldier, world.farmerSurface].filter(Boolean);
  _ax.copy(look).sub(cam).normalize();
  let best: THREE.Vector3 | null = null, bs = Infinity;
  for (const a of ants) {
    let o: THREE.Object3D | null = a.root, vis = true;
    while (o) { if (!o.visible) { vis = false; break; } o = o.parent; }
    if (!vis) continue;
    a.root.updateWorldMatrix(true, false);
    a.root.getWorldPosition(_a); _a.y += 0.025;
    _d.copy(_a).sub(cam); const dist = _d.dot(_ax); if (dist < 0.05) continue;
    const ang = Math.acos(Math.min(1, dist / _d.length()));
    if (ang > 0.18) continue;
    const score = ang * 4 + dist * 0.15;
    if (score < bs) { bs = score; best = _a.clone(); }
  }
  return best;
};
export const focusAt = (f: number, world: FarmWorld, cam: THREE.Vector3): THREE.Vector3 => {
  const s = shotAt(f), c = camAt(f, world);
  const head = (ch: Char) => ch.root.position.clone().add(V(0, 1.45, 0));
  if (s.id === 1 || s.id === 4 || s.id === 5) return head(world.ze);
  if (s.id === 6) return head(world.ger);
  if (s.id === 7 || s.id === 17) return head(world.ze).lerp(head(world.ger), 0.5);
  if (s.id === 16) return head(world.ze);
  if (s.id === 14 && f / FPS >= 48.9) return world.queen.root.position.clone();
  // cenas das formigas: foco cravado na formiga que está no centro da cena
  if ([3, 8, 9, 10, 13, 14, 15].includes(s.id)) return antSubject(world, cam, c.look) ?? c.look;
  return c.look;
};
/** força do desfoque por plano (cInf em px a 1080) */
export const blurAt = (f: number) => ({ 1: 10, 2: 9, 3: 6, 4: 6, 5: 12, 6: 12, 7: 8, 8: 4.5, 9: 4.5, 10: 4.5, 11: 5, 12: 2, 13: 4.5, 14: 6, 15: 4.5, 16: 13, 17: 7 } as Record<number, number>)[shotAt(f).id] ?? 8;
