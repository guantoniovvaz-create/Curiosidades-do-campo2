// "O Zé enterrou 30 moringas" — as duas hortas no quintal (coordenadas locais do Yard), o leitão da aposta (cartão 2D)
// e o "corte" da terra (diorama do segundo "Veja bem": a moringa enterrada cortada ao meio, a água suando pelo barro
// até a raiz da couve). Tudo muda com o tempo da história: `Hortas.update(t)` faz a couve do Zé crescer, a terra do
// Tonho secar, rachar e a couve dele murchar, as poças sumirem e a placa "HORTA DO CEMITÉRIO" aparecer.
import * as THREE from "three";
import { ctex, rep } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { picketFence } from "../formigas/props";
import { clayTex, morR } from "./set";
import { signTex } from "./yard";

const TAU = Math.PI * 2;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lamb = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; return o; };
const ss = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

/** linha do tempo da história (s): quando a terra do Tonho seca, racha e a couve deita */
export const T_SET = 31.7, T_OUT = 34.6, T_NOV = 37.3, T_VILA = 25.55;

// ---------------- texturas de terra
const soilTex = (key: string, base: string, dots: string, cracks: boolean, wet: boolean) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 400; i++) { const x = r() * 1024, y = r() * 1024, rad = 10 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${r() > 0.5 ? "255,230,200" : "30,15,5"},0.12)`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() > 0.5 ? dots : "rgba(255,240,220,0.25)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, TAU); g.fill(); }
  if (wet) for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = "rgba(40,20,10,0.25)"; g.beginPath(); g.ellipse(x, y, 30 + r() * 60, 20 + r() * 40, r() * 3, 0, TAU); g.fill(); }
  if (cracks) { // terra rachada em quadradinhos: placas com borda clara levantada e fenda escura
    const n = 9, cell = 1024 / n, P: [number, number][][] = [];
    for (let j = 0; j <= n; j++) { P.push([]); for (let i = 0; i <= n; i++) P[j].push([i * cell + (i % n ? (r() - 0.5) * cell * 0.45 : 0), j * cell + (j % n ? (r() - 0.5) * cell * 0.45 : 0)]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
      g.strokeStyle = "#2a160c"; g.lineWidth = 9 + r() * 6; g.lineJoin = "round"; g.beginPath(); q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
      const cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4;
      g.strokeStyle = "rgba(255,235,200,0.35)"; g.lineWidth = 3; g.beginPath(); q.forEach(([x, y], k) => { const X = cx + (x - cx) * 0.86, Y = cy + (y - cy) * 0.86; return k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.stroke();
      g.strokeStyle = "#3a2012"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (r() - 0.5) * cell * 0.6, cy + (r() - 0.5) * cell * 0.6); g.stroke();
    }
  }
});
const SOIL_WET = () => soilTex("soilWet", "#5a3a26", "rgba(20,10,5,0.5)", false, true);
const SOIL_DRY = () => soilTex("soilDry", "#a07a52", "rgba(60,40,25,0.5)", false, false);
const SOIL_CRACK = () => soilTex("soilCrack", "#b08a60", "rgba(70,45,25,0.5)", true, false);
const SOIL_ZE = () => soilTex("soilZe", "#6a4630", "rgba(25,12,6,0.5)", false, false);
const clothTex = () => ctex("panoPrato", 256, 256, (g) => {
  g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(200,50,40,0.85)"; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 12, 256); g.fillRect(0, i, 256, 12); }
  g.fillStyle = "rgba(160,30,25,0.9)"; for (let i = 0; i < 256; i += 32) for (let j = 0; j < 256; j += 32) g.fillRect(i, j, 12, 12);
});

const waterTop = () => ctex("bocaAgua", 256, 256, (g) => { // água na boca da moringa: azul, com borda escura e brilho do céu
  const gr = g.createRadialGradient(128, 118, 20, 128, 128, 128); gr.addColorStop(0, "#8fd4f6"); gr.addColorStop(0.7, "#3f9ad8"); gr.addColorStop(1, "#1f5f94"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 82, 3.5, 4.7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 54, 0.4, 1.3); g.stroke();
});

// ---------------- couve que cresce e murcha
const leafGeo = (() => { const g = new THREE.SphereGeometry(0.13, 14, 8, 0, TAU, 0, Math.PI / 2); g.scale(0.62, 0.22, 1.15); g.translate(0, 0, 0.14); return g; })();
/** talo que acompanha a curva da folha e morre antes da ponta (reto, ele saía da folha como vareta) */
const ribGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, k) => { const z = 0.262 * (k / 12); return new THREE.Vector3(0, 0.0286 * Math.sqrt(Math.max(0, 1 - ((z - 0.14) / 0.1495) ** 2)) + 0.0008, z); })), 20, 0.0042, 6);
type Couve = { g: THREE.Group; hinges: { h: THREE.Group; up: number }[]; mats: THREE.MeshLambertMaterial[]; base: THREE.Color[] };
const couve = (seed: number): Couve => {
  const g = new THREE.Group(), hinges: Couve["hinges"] = [], mats: THREE.MeshLambertMaterial[] = [], base: THREE.Color[] = [];
  const cols = ["#3f7f5f", "#4e9070", "#5aa07a", "#46885f"];
  for (let k = 0; k < 11; k++) {
    const yaw = new THREE.Group(); yaw.rotation.y = k * 2.39996 + rnd(seed) * 3; yaw.position.y = 0.05 + (k > 6 ? 0.07 : 0) + k * 0.006; g.add(yaw);
    const h = new THREE.Group(); yaw.add(h); const up = 0.55 + (k > 6 ? 0.45 : 0) + rnd(seed + k) * 0.2; h.rotation.x = -up;
    const c = new THREE.Color(cols[k % 4]); const m = lamb({ color: c, side: THREE.DoubleSide }); mats.push(m); base.push(c.clone());
    const l = new THREE.Mesh(leafGeo, m); l.castShadow = true; l.receiveShadow = true; l.scale.setScalar(k > 6 ? 0.8 : 1); h.add(l);
    const rib = new THREE.Mesh(ribGeo, lamb({ color: "#cfe3b0" })); rib.scale.copy(l.scale); h.add(rib);
    hinges.push({ h, up });
  }
  g.add(mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.1, 6), lamb({ color: "#9ab86a" }), 0, 0.05, 0));
  return { g, hinges, mats, base };
};
const WILT = new THREE.Color("#a8a040"), DEAD = new THREE.Color("#8a7038");
/** w 0 = viçosa, 0.5 = caída e amarelando, 1 = deitada no chão, mole */
const wilt = (c: Couve, w: number) => {
  c.hinges.forEach(({ h }, k) => { h.parent!.position.y = 0.05 + (k > 6 ? 0.07 : 0) * (1 - 0.8 * ss(w * 1.5)) + k * 0.006; }); // murcha: a roda de cima desce e deita no talo, sem flutuar
  c.hinges.forEach(({ h, up }, k) => { h.rotation.x = -up * (1 - w) + w * (0.32 + 0.08 * Math.sin(k * 3.1)); });
  c.mats.forEach((m, k) => { m.color.copy(c.base[k]).lerp(WILT, ss(w * 1.6)).lerp(DEAD, ss((w - 0.55) * 2.2)); });
};

// ---------------- o leitão da aposta (cartão 2D, mesmo traço dos bonecos)
export const PIG_W = 0.8, PIG_H = 0.56;
const INK = "#1c1420";
export const drawPig = (g: CanvasRenderingContext2D, blink: boolean, tag: boolean, mirror: boolean) => {
  g.clearRect(0, 0, 600, 420); g.lineJoin = "round"; g.lineCap = "round";
  const ink = (w: number) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
  for (const [x, f] of [[180, 0], [235, 1], [370, 0], [420, 1]] as const) { g.beginPath(); g.roundRect(x - 18, 270, 36, 120, 14); g.fillStyle = f ? "#f2a7a0" : "#e8958e"; g.fill(); ink(7); g.beginPath(); g.roundRect(x - 20, 372, 40, 26, 8); g.fillStyle = "#6a3a3a"; g.fill(); ink(6); }
  g.beginPath(); g.moveTo(108, 210); g.bezierCurveTo(70, 190, 60, 150, 92, 150); g.bezierCurveTo(118, 150, 108, 186, 84, 176); ink(7); // rabinho enrolado
  g.beginPath(); g.ellipse(290, 230, 190, 112, 0, 0, TAU); const gr = g.createLinearGradient(0, 120, 0, 340); gr.addColorStop(0, "#ffc2ba"); gr.addColorStop(1, "#e88f88"); g.fillStyle = gr; g.fill(); ink(9);
  g.beginPath(); g.ellipse(250, 260, 70, 30, -0.1, 0, TAU); g.fillStyle = "rgba(200,110,100,0.35)"; g.fill(); // mancha
  // cabeça
  g.beginPath(); g.ellipse(470, 190, 92, 84, 0, 0, TAU); g.fillStyle = "#ffbdb4"; g.fill(); ink(9);
  for (const [x, a] of [[430, -0.5], [510, 0.4]] as const) { g.save(); g.translate(x, 118); g.rotate(a); g.beginPath(); g.moveTo(-30, 10); g.quadraticCurveTo(0, -70, 34, 10); g.closePath(); g.fillStyle = "#f29a92"; g.fill(); ink(7); g.restore(); }
  g.beginPath(); g.ellipse(520, 222, 46, 36, 0, 0, TAU); g.fillStyle = "#f5958c"; g.fill(); ink(8); // focinho
  for (const x of [506, 534]) { g.beginPath(); g.ellipse(x, 222, 7, 12, 0, 0, TAU); g.fillStyle = "#7a2a2a"; g.fill(); }
  for (const x of [440, 488]) { if (blink) { g.beginPath(); g.moveTo(x - 12, 172); g.quadraticCurveTo(x, 180, x + 12, 172); ink(6); } else { g.beginPath(); g.arc(x, 170, 12, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + 4, 166, 4, 0, TAU); g.fillStyle = "#fff"; g.fill(); } }
  g.beginPath(); g.ellipse(430, 206, 16, 9, 0, 0, TAU); g.fillStyle = "rgba(255,90,100,0.45)"; g.fill();
  g.beginPath(); g.moveTo(480, 262); g.quadraticCurveTo(500, 276, 522, 266); ink(5);
  // coleira de corda com a plaquinha APOSTA
  g.beginPath(); g.moveTo(392, 140); g.quadraticCurveTo(372, 230, 404, 286); g.lineWidth = 9; g.strokeStyle = "#b38e55"; g.stroke();
  if (tag) { g.save(); g.translate(352, 300); g.rotate(-0.08); if (mirror) g.scale(-1, 1);
    g.beginPath(); g.rect(-82, -36, 164, 72); g.fillStyle = "#f2e2b8"; g.fill(); ink(6);
    g.font = "900 48px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#c0302a"; g.fillText("APOSTA", 0, 3, 150); g.restore();
    g.beginPath(); g.moveTo(352, 264); g.lineTo(392, 250); g.lineWidth = 3; g.strokeStyle = "#6a4a2a"; g.stroke(); }
};
/** ponto da coleira no desenho (onde a corda prende), em px do canvas 600x420 */
export const PIG_COLLAR: [number, number] = [398, 200];

// ---------------- as hortas
export class Hortas {
  root = new THREE.Group();
  zeCouve: Couve[] = []; tonhoCouve: Couve[] = [];
  lids: THREE.Mesh[] = []; openNeck: { lid: THREE.Mesh; water: THREE.Mesh; x: number; z: number };
  tonhoSoil: THREE.MeshLambertMaterial; puddles: THREE.Mesh[] = []; vilaSign: THREE.Group; looseMoringa: THREE.Group; spareCan!: THREE.Group;
  static ZE = { x0: -6.4, x1: -0.8, z0: 1.7, z1: 7.2 };
  static TONHO = { x0: 1.2, x1: 6.8, z0: 1.7, z1: 7.2 };
  static FENCE_X = 0.2;
  /** onde fica a moringa que o Zé enterra no 1º plano (buraco aberto) */
  static HOLE = { x: -3.15, z: 6.6 };
  constructor() {
    const R = this.root, Z = Hortas.ZE, T = Hortas.TONHO;
    // canteiros do Zé (terra escura com palha) e moringas enterradas em grade 6 x 5
    R.add(mesh(new THREE.BoxGeometry(Z.x1 - Z.x0, 0.12, Z.z1 - Z.z0), lamb({ map: rep(SOIL_ZE(), 3, 3) }), (Z.x0 + Z.x1) / 2, 0.06, (Z.z0 + Z.z1) / 2));
    const straw = lamb({ color: "#d8b868" });
    for (let k = 0; k < 260; k++) { const s = mesh(new THREE.BoxGeometry(0.12, 0.006, 0.01), straw, Z.x0 + 0.1 + rnd(k) * (Z.x1 - Z.x0 - 0.2), 0.123, Z.z0 + 0.1 + rnd(k + 500) * (Z.z1 - Z.z0 - 0.2), false); s.rotation.y = rnd(k + 900) * 3; R.add(s); }
    const clay = lamb({ map: clayTex(), color: "#ffffff" }), stoneM = lamb({ color: "#8e8a84" }), stoneM2 = lamb({ color: "#a39d94" });
    const stoneGeo = new THREE.IcosahedronGeometry(0.085, 3); stoneGeo.scale(1, 0.38, 0.9);
    let first: Hortas["openNeck"] | undefined;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
      const x = -5.85 + i * 0.9 + (j % 2) * 0.12, z = 2.2 + j * 1.1, k = j * 6 + i;
      R.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 32), clay, x, 0.145, z)); // gargalo aparecendo
      R.add(mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 32).rotateX(Math.PI / 2), clay, x, 0.17, z));
      const lid = mesh(stoneGeo, k % 2 ? stoneM : stoneM2, x, 0.195, z); lid.rotation.y = rnd(k) * 3; R.add(lid); this.lids.push(lid);
      const c = couve(k + 3); c.g.position.set(x + 0.24, 0.12, z + 0.05); c.g.rotation.y = rnd(k + 40) * 6; R.add(c.g); this.zeCouve.push(c);
      if (Math.abs(x - Hortas.HOLE.x) < 0.2 && Math.abs(z - Hortas.HOLE.z) < 0.2 && !first) {
        const water = mesh(new THREE.CircleGeometry(0.047, 32).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ map: waterTop(), emissive: "#ffffff", emissiveMap: waterTop(), emissiveIntensity: 0.35, shininess: 140, specular: "#ffffff" }), x, 0.1725, z, false);
        R.add(water); first = { lid, water, x, z };
      }
    }
    this.openNeck = first!;
    // a moringa que o Zé ainda vai enterrar: deitada ao lado do buraco aberto, com a pá
    this.looseMoringa = new THREE.Group();
    { const mor = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.07, 0], [0.11, 0.04], [0.125, 0.11], [0.115, 0.18], [0.07, 0.24], [0.035, 0.28], [0.032, 0.33], [0.042, 0.345]].map(([a, b]) => new THREE.Vector2(a * 1.5, b * 1.5)), 22), clay); mor.castShadow = true;
      mor.rotation.z = Math.PI / 2 - 0.1; mor.position.set(0, 0.12 + 0.18, 0); this.looseMoringa.add(mor);
      const hole = mesh(new THREE.CircleGeometry(0.2, 20).rotateX(-Math.PI / 2), lamb({ color: "#2a160c" }), -0.55, 0.125, -0.15, false); this.looseMoringa.add(hole);
      const dirt = mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, TAU, 0, Math.PI / 2), lamb({ map: rep(SOIL_ZE(), 1, 1) }), -0.95, 0.1, -0.2); dirt.scale.set(1, 0.5, 0.8); this.looseMoringa.add(dirt);
      const shovel = new THREE.Group(); shovel.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), lamb({ color: "#9a6a3e" }), 0, 0.55, 0)); shovel.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.02), lamb({ color: "#7d848c" }), 0, -0.05, 0));
      shovel.position.set(-1.0, 0.25, -0.15); shovel.rotation.z = 0.45; this.looseMoringa.add(shovel);
      this.looseMoringa.position.set(Hortas.HOLE.x + 0.55, 0, Hortas.HOLE.z + 0.6); R.add(this.looseMoringa); }
    // canteiros do Tonho: terra que vai de molhada a rachada, 4 fileiras de couve, poças
    this.tonhoSoil = lamb({ map: rep(SOIL_WET(), 3, 3) });
    R.add(mesh(new THREE.BoxGeometry(T.x1 - T.x0, 0.12, T.z1 - T.z0), this.tonhoSoil, (T.x0 + T.x1) / 2, 0.06, (T.z0 + T.z1) / 2));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 1.75 + i * 0.9, z = 2.3 + j * 1.4, k = 100 + j * 6 + i;
      const c = couve(k); c.g.position.set(x, 0.12, z); c.g.rotation.y = rnd(k) * 6; R.add(c.g); this.tonhoCouve.push(c);
      if ((i + j) % 2 === 0) { const p = mesh(new THREE.CircleGeometry(0.28 + rnd(k) * 0.15, 24).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: "#7aa8c8", emissive: "#203848", shininess: 140, specular: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false }), x + 0.45, 0.123, z + 0.35, false); p.scale.set(1.3, 1, 0.8); R.add(p); this.puddles.push(p); }
    }
    // torneira, mangueira nova enrolada (verde brilhando) e regador de reserva
    const tap = new THREE.Group(); tap.add(mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), lamb({ color: "#9a9a92" }), 0, 0.4, 0)); tap.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8).rotateX(Math.PI / 2), lamb({ color: "#c9a24a" }), 0, 0.7, 0.08)); tap.add(mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), lamb({ color: "#c0392b" }), 0, 0.77, 0.06));
    tap.position.set(1.0, 0, 1.25); R.add(tap);
    const hoseM = new THREE.MeshPhongMaterial({ color: "#2fae4a", shininess: 70, specular: "#a0ffb0" });
    for (let k = 0; k < 6; k++) R.add(mesh(new THREE.TorusGeometry(0.28 - k * 0.012, 0.022, 8, 40).rotateX(Math.PI / 2), hoseM, 1.55, 0.03 + k * 0.042, 1.15));
    { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(1.0, 0.7, 1.33), new THREE.Vector3(1.05, 0.4, 1.3), new THREE.Vector3(1.2, 0.25, 1.2), new THREE.Vector3(1.45, 0.27, 1.12)]); R.add(mesh(new THREE.TubeGeometry(curve, 20, 0.022, 8), hoseM)); }
    const canM = lamb({ color: "#3a8a5a" }), can = new THREE.Group();
    can.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.28, 18), canM, 0, 0.14, 0)); can.add(mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.42, 8), canM, 0.22, 0.28, 0)).rotation.z = -0.9;
    can.add(mesh(new THREE.CylinderGeometry(0.045, 0.02, 0.05, 10), canM, 0.4, 0.42, 0)).rotation.z = -0.9; can.add(mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 16, Math.PI), canM, 0, 0.3, 0));
    can.position.set(2.0, 0, 1.3); can.rotation.y = 0.6; R.add(can); this.spareCan = can;
    // cercas: de estaca entre as duas hortas e na frente; o pano de prato pendurado na cerca do Tonho
    R.add(picketFence(Hortas.FENCE_X, 1.2, Hortas.FENCE_X, 7.7, 0.85, "#f4efe2"));
    R.add(picketFence(-6.7, 7.7, -0.6, 7.7, 0.85, "#f4efe2"), picketFence(1.0, 7.7, 7.1, 7.7, 0.85, "#e8dcc0"), picketFence(7.1, 1.2, 7.1, 7.7, 0.85, "#e8dcc0"), picketFence(-6.7, 1.2, -6.7, 7.7, 0.85, "#f4efe2"));
    { const pm = lamb({ map: clothTex(), side: THREE.DoubleSide }); // dobrado por cima da cerca, caindo mole dos dois lados
      for (const [side, len] of [[-1, 0.56], [1, 0.4]] as const) {
        const pg = new THREE.PlaneGeometry(0.5, len, 24, 20), pp = pg.attributes.position;
        for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), d = (len / 2 - pp.getY(i)) / len; // d 0 = na dobra, 1 = na barra
          pp.setX(i, x * (1 - 0.22 * d) + 0.02 * Math.sin(d * 5)); pp.setZ(i, side * (0.085 + 0.02 * d + Math.sin(x * 34 + side) * 0.022 * d)); pp.setY(i, pp.getY(i) - 0.05 * d * Math.cos(x * 13)); }
        pg.computeVertexNormals(); const pano = new THREE.Mesh(pg, pm); pano.position.set(3.45, 0.87 - len / 2, 7.7); pano.castShadow = true; R.add(pano); }
      const top = mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.5, 12, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), pm, 3.45, 0.87, 7.7); top.rotation.x = -Math.PI / 2; R.add(top); }
    // placa que a vila pendurou na cerca do Zé
    this.vilaSign = new THREE.Group();
    { const tex = signTex("hortaCemiterio", [["HORTA DO", 1, "#f4efe2"], ["CEMITÉRIO", 1.25, "#ff3a2a"]], { bg: "#5a4030", skull: true });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.58), lamb({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.2 })); p.position.z = 0.026; this.vilaSign.add(p);
      this.vilaSign.add(mesh(new THREE.BoxGeometry(1.26, 0.64, 0.04), lamb({ color: "#3a2418" })));
      this.vilaSign.position.set(-3.6, 0.72, 7.83); this.vilaSign.rotation.set(0, 0, -0.05); R.add(this.vilaSign); }
  }
  /** o estado das hortas no segundo t da história */
  update(t: number) {
    // couve do Zé: mudinha no começo, viçosa e enorme na revelação
    const g = 0.45 + 0.35 * ss((t - 8) / 30) + 0.55 * ss((t - 40.5) / 0.6);
    this.zeCouve.forEach((c, k) => c.g.scale.setScalar(g * (0.92 + 0.16 * rnd(k))));
    // o Zé tampa a moringa aberta no 1º plano (de 3,35 s a 3,7 s a pedra desce)
    const lidK = ss((t - 3.3) / 0.35); const o = this.openNeck;
    o.lid.position.set(o.x + 0.05 * (1 - lidK), 0.195 + 0.55 * (1 - lidK), o.z + 0.02 * (1 - lidK)); o.lid.visible = t > 2.9; o.water.visible = t < 3.7;
    this.looseMoringa.visible = t < 1.75;
    // couve do Tonho: viçosa → caída em outubro → deitada em novembro
    const w = 0.12 * ss((t - T_SET) / 2.5) + 0.35 * ss((t - T_OUT) / 2) + 0.53 * ss((t - T_NOV - 0.3) / 1.3);
    this.tonhoCouve.forEach((c, k) => wilt(c, Math.min(1, w * (0.9 + 0.2 * rnd(k + 7)))));
    const soil = t < T_SET ? SOIL_WET() : t < T_OUT ? SOIL_DRY() : SOIL_CRACK();
    if (this.tonhoSoil.map?.source !== soil.source) { this.tonhoSoil.map = rep(soil, 3, 3); this.tonhoSoil.needsUpdate = true; }
    // poças: cheias de manhã; em setembro somem durante o plano (antes do almoço)
    const pk = t < T_SET ? 1 : t < T_SET + 3 ? 1 - ss((t - T_SET - 0.6) / 2.2) : 0;
    this.puddles.forEach((p) => { p.visible = pk > 0.02; p.scale.set(1.3 * Math.max(0.02, pk), 1, 0.8 * Math.max(0.02, pk)); });
    this.vilaSign.visible = t >= T_VILA;
    // plano da vila: as quinas das estacas (de perfil para a lente) furavam a tábua em riscos claros de 1 px; a placa é pintada por cima da cerca
    { const on = t > 25.5 && t < 27.8; this.vilaSign.children.forEach((o, k) => { const m = o as THREE.Mesh; m.renderOrder = on ? (k ? 0.5 : 0.6) : 0; (m.material as THREE.Material).depthFunc = on ? THREE.AlwaysDepth : THREE.LessEqualDepth; }); } this.spareCan.visible = t < 15.2; // um regador só quando o Tonho está regando
  }
}

// ---------------- o corte da terra (segundo "Veja bem")
const cutFaceTex = () => ctex("cutFace", 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#4a2e1c"); gr.addColorStop(0.18, "#5e3a22"); gr.addColorStop(0.55, "#8a4e2c"); gr.addColorStop(1, "#9a5a34");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(30,15,5,0.35)" : "rgba(230,180,130,0.25)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = 300 + r() * 724, s = 8 + r() * 22; g.fillStyle = ["#b8a898", "#8a8078", "#c8b8a0"][i % 3]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); g.fill(); g.strokeStyle = "rgba(30,20,10,0.6)"; g.lineWidth = 2; g.stroke(); }
  g.strokeStyle = "rgba(240,210,170,0.12)"; g.lineWidth = 4; for (const y of [190, 560]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.02) * 10); g.stroke(); }
});
const wetTex = () => ctex("wetStain", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 60, 256, 256, 256); gr.addColorStop(0, "rgba(30,14,6,0.75)"); gr.addColorStop(0.6, "rgba(30,14,6,0.45)"); gr.addColorStop(1, "rgba(30,14,6,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
const skyBand = () => ctex("corteSky", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2f6fd0"); gr.addColorStop(0.7, "#9ccaf0"); gr.addColorStop(1, "#e8f2f6"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
export class Corte {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight("#fff2d8", 4.2); fill = new THREE.HemisphereLight("#b8d0f4", "#6a4a3a", 1.6); key = new THREE.PointLight("#ffd8b0", 6, 0, 2);
  seeps: { m: THREE.Mesh; y: number; side: number; ph: number; sp: number }[] = []; stain: THREE.Mesh; beads: THREE.Mesh[] = [];
  static S = 2.6; static TOP = 1.25; static X = 0; static COUVE = { x: 0.55 };
  constructor() {
    const R = this.root, S = Corte.S, TOP = Corte.TOP, W = 3.2, D = 1.2;
    const h0 = TOP - 0.36 * S; // fundo da moringa
    const outP = (h: number) => morR(h) * S;
    const prof: [number, number][] = []; for (let k = 0; k <= 36; k++) { const h = (k / 36) * 0.36; prof.push([h <= 0.28 ? morR(Math.max(h, 0.0005)) : 0.034, h]); } // morR(0) dava 0/0 e quebrava todos os recortes
    // a face cortada da terra, com o buraco no formato da moringa
    const face = new THREE.Shape(); face.moveTo(-W / 2, 0); face.lineTo(W / 2, 0); face.lineTo(W / 2, TOP); face.lineTo(-W / 2, TOP); face.closePath();
    const right = prof.filter(([r]) => r > 0.02), hole = new THREE.Path(); // sem os pontos do eixo: ponto repetido quebrava o recorte
    right.forEach(([r, h], k) => (k ? hole.lineTo(r * S, h0 + h * S) : hole.moveTo(r * S, h0 + h * S))); for (let k = right.length - 1; k >= 0; k--) hole.lineTo(-right[k][0] * S, h0 + right[k][1] * S); hole.closePath(); face.holes.push(hole);
    const fg = new THREE.ShapeGeometry(face, 24); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + W / 2) / W, uv.getY(i) / TOP);
    R.add(mesh(fg, lamb({ map: cutFaceTex() }), 0, 0, 0, false));
    { const H = 1.1, pg = new THREE.PlaneGeometry(W, H), u2 = pg.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setY(i, ((1 - u2.getY(i)) * H) / TOP); // terra continua para baixo, espelhada na emenda (sem faixa)
      R.add(mesh(pg, lamb({ map: cutFaceTex() }), 0, -H / 2, 0, false)); }
    // topo (terra com palha), laterais e o fundo da caixa de terra
    const topM = lamb({ map: rep(SOIL_ZE(), 2, 1) });
    R.add(mesh(new THREE.BoxGeometry(W, 0.06, D), topM, 0, TOP - 0.03, -D / 2));
    R.add(mesh(new THREE.BoxGeometry(0.04, TOP, D), lamb({ color: "#5a3420" }), -W / 2, TOP / 2, -D / 2), mesh(new THREE.BoxGeometry(0.04, TOP, D), lamb({ color: "#5a3420" }), W / 2, TOP / 2, -D / 2));
    R.add(mesh(new THREE.BoxGeometry(W, TOP, 0.04), lamb({ color: "#4a2a18" }), 0, TOP / 2, -D));
    // grama ao redor e céu no fundo
    R.add(mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), lamb({ color: "#6a9a48" }), 0, TOP - 0.06, -D - 20, false));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: skyBand(), toneMapped: false, fog: false })); sky.position.set(0, TOP + 13, -24); sky.layers.set(NOINK); R.add(sky);
    // a moringa cortada: o lado de dentro (meia moringa de trás), a parede de barro cortada e a água
    const clay = lamb({ map: clayTex(), color: "#ffffff", side: THREE.DoubleSide });
    const inner = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(Math.max(0.001, r * S - 0.032), h0 + h * S)), 48, Math.PI / 2, Math.PI);
    R.add(mesh(inner, new THREE.MeshBasicMaterial({ map: clayTex(), color: "#7a4a32", side: THREE.DoubleSide }), 0, 0, 0, false)).children[R.children.length - 1].layers.set(NOINK); // por dentro, debaixo da terra: sem sol (o sol fazia brilho falso no fundo)
    const wallS = new THREE.Shape(); wallS.moveTo(0, h0); prof.forEach(([r, h]) => wallS.lineTo(r * S, h0 + h * S)); // parede cortada: por fora subindo, por dentro descendo
    for (let k = prof.length - 1; k >= 0; k--) { const y = h0 + prof[k][1] * S; if (y > h0 + 0.032) wallS.lineTo(prof[k][0] * S - 0.03, y); }
    wallS.lineTo(outP(0.03 / S) - 0.03, h0 + 0.03); wallS.lineTo(0, h0 + 0.03); wallS.closePath();
    for (const sx of [1, -1]) { const m = mesh(new THREE.ShapeGeometry(wallS), clay, 0, 0, 0.004, false); m.scale.x = sx; R.add(m); }
    // os furinhos do barro: canaizinhos escuros atravessando a parede cortada
    for (let k = 0; k < 26; k++) for (const sx of [1, -1]) {
      const h = 0.02 + 0.0098 * k + 0.003 * rnd(k + 41), dr = (outP(h + 0.004) - outP(h - 0.004)) / (0.008 * S), a = Math.atan2(-dr, 1);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.025 + 0.003 * rnd(k), 0.0045 + 0.0035 * rnd(k + 9)), new THREE.MeshBasicMaterial({ color: "#5a2408" })); f.layers.set(NOINK);
      f.position.set(sx * (outP(h) - 0.0145), h0 + h * S, 0.0062); f.rotation.z = sx * a; R.add(f); }
    const lvl = h0 + 0.2 * S, waterS = new THREE.Shape(), TH = 0.03; // a água acompanha a parede de dentro, do fundo até o nível
    const inW = (y: number) => Math.max(0.02, outP(Math.max(0.0005, (y - h0) / S)) - TH), ys = Array.from({ length: 41 }, (_, k) => h0 + TH + ((lvl - h0 - TH) * k) / 40);
    ys.forEach((y, k) => (k ? waterS.lineTo(inW(y), y) : waterS.moveTo(inW(y), y))); [...ys].reverse().forEach((y) => waterS.lineTo(-inW(y), y)); waterS.closePath();
    const wm = new THREE.Mesh(new THREE.ShapeGeometry(waterS), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.65, 1.05), transparent: true, opacity: 0.93, toneMapped: false, depthWrite: false })); wm.position.z = 0.003; wm.layers.set(NOINK); R.add(wm);
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(2 * (outP(0.2) - 0.035), 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.9, 2.2), toneMapped: false })); wl.position.set(0, lvl, 0.005); wl.layers.set(NOINK); R.add(wl);
    // gargalo saindo da terra e a pedra tampando
    R.add(mesh(new THREE.CylinderGeometry(0.034 * S + 0.01, 0.034 * S + 0.01, 0.1, 20, 1, true, Math.PI / 2, Math.PI), clay, 0, TOP + 0.02, 0));
    const lid = mesh(new THREE.IcosahedronGeometry(0.2, 1), lamb({ color: "#9a948c" }), 0, TOP + 0.1, -0.02); lid.scale.set(1, 0.38, 0.9); R.add(lid);
    // mancha de terra molhada em volta da parede (cresce quando a água "sua")
    this.stain = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wetTex(), transparent: true, depthWrite: false })); this.stain.position.set(0, h0 + 0.17 * S, 0.002); this.stain.layers.set(NOINK); R.add(this.stain);
    // a couve em cima, com as raízes descendo pela face cortada e abraçando a moringa
    const c = couve(77); c.g.scale.setScalar(2.3); c.g.position.set(Corte.COUVE.x, TOP, 0.05); R.add(c.g);
    const rootM = lamb({ color: "#e8d8b0" });
    for (let k = 0; k < 9; k++) {
      const yEnd = h0 + (0.06 + 0.22 * rnd(k)) * S, xEnd = outP((yEnd - h0) / S) + 0.03 + 0.02 * rnd(k + 2), side = k % 4 === 3 ? -1 : 1;
      const p0 = new THREE.Vector3(Corte.COUVE.x, TOP - 0.02, 0.012), p1 = new THREE.Vector3(Corte.COUVE.x + (rnd(k + 5) - 0.3) * 0.4, TOP - 0.25 - 0.2 * rnd(k), 0.012), p2 = new THREE.Vector3(side * xEnd + 0.1 * side, (TOP + yEnd) / 2 - 0.1, 0.012), p3 = new THREE.Vector3(side * xEnd, yEnd, 0.012);
      R.add(mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(p0, p1, p2, p3), 30, 0.008 + 0.006 * rnd(k + 1), 6), rootM, 0, 0, 0, false));
      for (let j = 0; j < 4; j++) { const a = j * 1.4 + k, q = p3.clone().add(new THREE.Vector3(Math.cos(a) * 0.05 * side * -1, Math.sin(a) * 0.06, 0)); const tip = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p3, q), 2, 0.0035, 5), rootM, 0, 0, 0.002, false); tip.layers.set(NOINK); R.add(tip); }
    }
    // gotinhas d'água saindo pelos poros da parede e andando pela terra
    const sm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.68, 0.98), transparent: true, depthWrite: false });
    for (let k = 0; k < 70; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.012 + 0.008 * rnd(k), 10), sm.clone()); m.layers.set(NOINK); R.add(m); this.seeps.push({ m, y: 0.03 + 0.24 * rnd(k + 11), side: k % 2 ? 1 : -1, ph: rnd(k + 3), sp: 0.5 + rnd(k + 6) * 0.6 }); }
    // gotas na parede de fora do gargalo (o "suor")
    for (let k = 0; k < 24; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshPhongMaterial({ color: "#d8f0ff", shininess: 140, specular: "#ffffff", transparent: true, opacity: 0.85 })); b.scale.set(1, 1.3, 0.5); const h = 0.04 + 0.22 * rnd(k + 30), side = k % 2 ? 1 : -1; b.position.set(side * (outP(h) + 0.006), h0 + h * S, 0.012); R.add(b); this.beads.push(b); }
    this.sun.position.set(2, 8, 4); this.sun.target.position.set(0, TOP, 0); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = -3; sc.right = 3; sc.top = 3; sc.bottom = -3; sc.near = 1; sc.far = 20; this.sun.shadow.bias = -0.0005;
    this.key.position.set(0.3, 0.7, 2.2); R.add(this.sun, this.sun.target, this.fill, this.key);
  }
  /** k = quanto a água já suou (0..1) */
  update(t: number, k: number) {
    const S = Corte.S, h0 = Corte.TOP - 0.36 * S;
    for (const s of this.seeps) {
      const ph = (t * s.sp * 0.35 + s.ph) % 1, r0 = morR(s.y) * S + 0.01, d = ph * 0.55 * k;
      s.m.position.set(s.side * (r0 + d), h0 + s.y * S + Math.sin(ph * 6 + s.ph * 9) * 0.03 - ph * 0.04, 0.008);
      (s.m.material as THREE.MeshBasicMaterial).opacity = k * Math.min(1, ph * 6) * (1 - ph) * 1.2; s.m.visible = k > 0.01;
    }
    this.stain.scale.set(0.7 + 1.6 * k, 0.9 + 1.0 * k, 1); (this.stain.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 0.2 + k);
    this.beads.forEach((b, i) => { b.visible = k > 0.05 + (i % 5) * 0.12; });
  }
}
