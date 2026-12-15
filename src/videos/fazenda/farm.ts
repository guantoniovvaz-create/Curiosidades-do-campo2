// Série "A Fazenda do Zé" — a fazenda fixa, igual em todos os episódios (pedido do dono, 15/12/2026).
// Morrinho de topo plano no meio (lote do galinheiro), córrego na baixada a oeste (x ≈ -9), casa do Zé a nordeste,
// celeiro ao fundo. Do outro lado do córrego fica o sítio do Tonho (casa + o galinheiro de tábua dele).
// Lotes das próximas obras ficam com grama livre (sem capim alto nem moita): horta, tanque, pasto, curral, chiqueiro.
// Cada obra é uma peça com progresso por etapa; o que já está em BUILT (built.ts) aparece pronto.
import * as THREE from "three";
import { toon } from "../formigas/chars";
import { NOINK } from "../pisa/ink";
import { canvasTex, texToon, grassTex2, cloud, range, bush, meadow, tree, skyMat, rnd } from "../formigas/scene";
import { cottage, barn, picketFence, hayBale, crate, barrel } from "../formigas/props";
import { landscape } from "../formigas/landscape";
import { groundDetail, grainTex, mapMat } from "../formigas/detail";
import { fillLight } from "../formigas/realism";
import { BUILT } from "./built";
import { Coop, CoopBuild, COOP_DONE, COOP_NONE, tonhoCoop, gambaTex, GW, GD } from "./coop";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- terreno
export const HT = 0.9;
export const CREEK_X = (z: number) => -9 + 0.5 * Math.sin(z * 0.28);
export const groundY = (x: number, z: number) => {
  const r = Math.hypot(x, z * 1.15), u = Math.max(0, r - 2.6) / 5.4;
  const hill = u >= 1 ? 0 : HT * (Math.cos(Math.PI * u) + 1) / 2;
  const dx = Math.abs(x - CREEK_X(z)), creek = dx > 2.4 ? 0 : -0.5 * (dx < 0.7 ? 1 : (Math.cos(Math.PI * (dx - 0.7) / 1.7) + 1) / 2);
  return hill + creek;
};
export const WATER_Y = -0.3;
/** lotes */
export const LOT = {
  galinheiro: V(0, HT, 0),
  casa: V(9.5, 0, -6.5),
  tonhoCasa: V(-16.5, 0, -4.5),
  tonhoCoop: V(-11.8, 0, 1.2),
};

// ---------------- luz
export type LightState = { top: string; hor: string; fog: string; fogN: number; fogF: number; sun: string; sunI: number; sunDir: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; fillI: number; cloud: string; tint: [number, number, number] };
export type LightKey = "day" | "golden" | "dusk" | "night" | "morning";
export const LIGHTS: Record<LightKey, LightState> = {
  day: { top: "#3f8ee0", hor: "#cfe6f6", fog: "#c4dcef", fogN: 60, fogF: 480, sun: "#fff2d8", sunI: 2.1, sunDir: [0.45, 0.85, 0.55], hemiS: "#d6e8ff", hemiG: "#a08a64", hemiI: 0.95, fillI: 0.4, cloud: "#ffffff", tint: [1, 1, 1] },
  golden: { top: "#4a78c0", hor: "#ffd49a", fog: "#f0c898", fogN: 50, fogF: 420, sun: "#ffc070", sunI: 2.2, sunDir: [-0.85, 0.35, 0.55], hemiS: "#ffd9b0", hemiG: "#8a6a44", hemiI: 0.85, fillI: 0.3, cloud: "#ffe0c0", tint: [1, 0.93, 0.82] },
  dusk: { top: "#2a2a5a", hor: "#e0785a", fog: "#7a5a70", fogN: 25, fogF: 200, sun: "#ff9a6a", sunI: 1.3, sunDir: [-0.9, 0.25, 0.3], hemiS: "#9a88c0", hemiG: "#4a3830", hemiI: 0.8, fillI: 0.2, cloud: "#c0788a", tint: [0.85, 0.74, 0.8] },
  night: { top: "#03060f", hor: "#18264a", fog: "#101c30", fogN: 14, fogF: 110, sun: "#8aa4e0", sunI: 0.85, sunDir: [-0.4, 0.7, 0.6], hemiS: "#5a6a98", hemiG: "#1e1c1a", hemiI: 0.8, fillI: 0.08, cloud: "#1a2030", tint: [0.5, 0.56, 0.78] },
  morning: { top: "#5a9ae0", hor: "#ffe2b8", fog: "#e8dcc8", fogN: 40, fogF: 380, sun: "#ffe0b0", sunI: 1.9, sunDir: [0.85, 0.4, 0.4], hemiS: "#e0e8ff", hemiG: "#a08a64", hemiI: 0.9, fillI: 0.35, cloud: "#fff4e8", tint: [1, 0.97, 0.92] },
};

export type Bill = { x: number; y: number; z: number; f: number; s?: number; flip?: boolean };
export type FarmState = { t: number; night: number; coop?: CoopBuild; marker: number; gamba: Bill | null; feathers: { n: number; at: THREE.Vector3 } | null };

export class FarmWorld {
  root = new THREE.Group();
  sky: THREE.Mesh; skyM = skyMat.clone();
  sun = new THREE.DirectionalLight("#fff0d4", 2.0); hemi = new THREE.HemisphereLight("#d6e8ff", "#a08a64", 0.88); fill = fillLight();
  fog = new THREE.Fog("#bcd6f0", 70, 520); cloudMat?: THREE.MeshToonMaterial;
  moon: THREE.Mesh; stars: THREE.Points; water: THREE.Mesh;
  coop: Coop; marker: THREE.Mesh; gamba: THREE.Mesh; gambaTex: THREE.Texture[] = []; feathers: THREE.InstancedMesh;
  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), this.skyM); this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // chão com relevo + chão plano largo por baixo
    const grassM = texToon(grassTex2("#6aa84a", "rgba(50,120,45,.28)", "rgba(175,215,100,.3)", "rgba(45,105,40,.5)", "rgba(175,220,110,.5)", 7, 40));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), grassM); far.position.y = -0.7; far.receiveShadow = true; R.add(far);
    { const gg = new THREE.PlaneGeometry(84, 84, 336, 336).rotateX(-Math.PI / 2), p = gg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = Math.max(Math.abs(x), Math.abs(z)) > 41.5; p.setY(i, edge ? -0.7 : groundY(x, z)); }
      gg.computeVertexNormals(); const gm = grassM.clone(); const tx = (grassM.map as THREE.Texture).clone(); tx.needsUpdate = true; tx.repeat.set(40 * 84 / 260, 40 * 84 / 260); gm.map = tx;
      const g = new THREE.Mesh(gg, gm); g.receiveShadow = true; R.add(g); }
    const dirtT = canvasTex(512, 512, (g) => { g.fillStyle = "#a8845a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { g.fillStyle = ["#94703e", "#bc9a6c", "#7c5e3a"][i % 3]; g.beginPath(); g.arc(rnd(i + 30) * 512, rnd(i + 31) * 512, 1 + rnd(i) * 3, 0, 7); g.fill(); } });
    { const y = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), texToon(dirtT)); y.scale.set(2.3, 1, 1.9); y.position.set(0, HT + 0.015, 0.1); y.receiveShadow = true;
      const ym = y.material as THREE.Material; ym.polygonOffset = true; ym.polygonOffsetFactor = -1; ym.polygonOffsetUnits = -2; R.add(y); }
    // marca piscando no lote vazio (abertura do episódio)
    this.marker = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffd23a", transparent: true, toneMapped: false, depthWrite: false }));
    this.marker.scale.set(GW * 0.75, 1, GD * 0.75); this.marker.position.set(0, HT + 0.04, 0); this.marker.layers.set(NOINK); R.add(this.marker);
    // córrego
    { const n = 60, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) { const z = -26 + (52 * i) / n, cx = CREEK_X(z); pos.push(cx - 0.75, WATER_Y, z, cx + 0.75, WATER_Y, z); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      this.water = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: "#5aa0c8", shininess: 80, specular: new THREE.Color("#ffffff"), transparent: true, opacity: 0.88, side: THREE.DoubleSide })); this.water.layers.set(NOINK); R.add(this.water);
      const st = toon("#9a948a"); for (let i = 0; i < 40; i++) { const z = -14 + rnd(i + 3) * 26, s = rnd(i + 8) > 0.5 ? 1 : -1, x = CREEK_X(z) + s * (0.8 + rnd(i) * 0.4);
        const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + rnd(i + 1) * 0.1, 0), st); r.position.set(x, groundY(x, z) + 0.03, z); r.scale.y = 0.6; r.castShadow = true; R.add(r); } }
    // obra do galinheiro (pilha de madeira e material do lado leste)
    const wood = mapMat(grainTex("#b08050"), 1, 2);
    for (let k = 0; k < 4; k++) R.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.12), wood), { castShadow: true }).translateX(2.4).translateY(HT + 0.03 + k * 0.06).translateZ(1.9 + (k % 2) * 0.02));
    R.add(hayBale().translateX(3.0).translateY(HT).translateZ(0.5), crate(0.45).translateX(2.6).translateY(HT).translateZ(-1.0));
    this.coop = new Coop(R, LOT.galinheiro);
    // sítio do Zé
    { const h = cottage({ w: 4.6, d: 3.2, h: 2.5, wall: "#e8d9b8", roof: "#b8453a", shutter: "#2f6f8f", porch: true, chimney: true }); h.position.copy(LOT.casa); h.rotation.y = -0.5; R.add(h); }
    { const b = barn("#b8392e"); b.scale.setScalar(0.65); b.position.set(17.5, 0, -15.5); b.rotation.y = -0.6; R.add(b); }
    R.add(picketFence(3.5, 6.5, 14, 6.5, 0.85, "#efe8d6"), barrel().translateX(11.8).translateZ(-3.4));
    // sítio do Tonho, do outro lado do córrego
    { const h = cottage({ w: 4.2, d: 3.0, h: 2.4, wall: "#a8c8e0", roof: "#6a4a3a", shutter: "#f2f2f2", porch: true, chimney: false }); h.position.copy(LOT.tonhoCasa); h.rotation.y = 0.9; R.add(h);
      const tc = tonhoCoop(); tc.position.copy(LOT.tonhoCoop); tc.rotation.y = 0.3; R.add(tc);
      R.add(picketFence(-12.6, -9, -12.6, 6, 0.8, "#d8cfb8")); }
    for (const [x, z, s, c] of [[-13, -9, 1.5, "#3f8a3c"], [-14.5, 7, 1.4, "#4a9a45"], [12, 3, 1.4, "#3f8a3c"], [6, -12, 1.5, "#4a9a45"], [-6, -18, 1.6, "#3f8a3c"], [15, -10, 1.5, "#4a9a45"]] as [number, number, number, string][]) { const t = tree(x, z, s, c); t.position.y += Math.max(0, groundY(x, z)); R.add(t); }
    for (const [x, z, s] of [[6.8, 3.6, 1.1], [-3.5, -7.6, 0.9], [8.6, -2, 0.9]] as number[][]) R.add(bush(x, z, s, x * 3 + z));
    const free = (x: number, z: number) => Math.hypot(x, z * 1.15) > 3.6 && Math.abs(x - CREEK_X(z)) > 1.2 && !(x > 6 && x < 13 && z > -9 && z < -4) && !(x > 14 && x < 21 && z > -19 && z < -12)
      && Math.hypot(x - LOT.tonhoCoop.x, z - LOT.tonhoCoop.z) > 1.8 && !(x > -19 && x < -14 && z > -7 && z < -2) && !(x > 2 && x < 14 && z > -3 && z < 6.4) && Math.abs(x + 12.6) > 0.4;
    const lift = (g: THREE.Object3D) => { const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      g.traverse((o) => { const im = o as THREE.InstancedMesh; if (!im.isInstancedMesh) { if ((o as THREE.Mesh).isMesh && o.parent === g) o.position.y += groundY(o.position.x, o.position.z); return; }
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(p, q, s); p.y += groundY(p.x, p.z); m4.compose(p, q, s); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; }); return g; };
    R.add(lift(meadow(1400, -24, 24, -22, 18, free, 41, ["#5aa042", "#6cb050", "#4e9238"])));
    R.add(lift(groundDetail(-14, 14, -10, 8, (x, z) => free(x, z) && Math.hypot(x, z * 1.15) > 3.8, 17, 0.6)));
    R.add(landscape({ inner: 40, seed: 13 }));
    R.add(range(0, -40, 230, -Math.PI * 1.0, 0, 14, "#5f8aa0", 700), range(0, -40, 300, -Math.PI * 1.2, Math.PI * 0.2, 20, "#7fa0b4", 900));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd(i) * 0.3, r = 170 + rnd(i + 3) * 110; const c = cloud(Math.cos(a) * r, 55 + rnd(i + 7) * 50, Math.sin(a) * r, 9 + rnd(i + 11) * 8, i * 19 + 4); R.add(c); if (!this.cloudMat) this.cloudMat = (c.children[0] as THREE.Mesh).material as THREE.MeshToonMaterial; }
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false, toneMapped: false, transparent: true }));
    this.moon.position.set(-60, 120, -400); this.moon.lookAt(0, 0, 0); this.moon.layers.set(NOINK); R.add(this.moon);
    { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i + 1) * Math.PI * 2, e = 0.12 + rnd(i + 2) * 1.3; p[i * 3] = Math.cos(a) * Math.cos(e) * 600; p[i * 3 + 1] = Math.sin(e) * 600; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 600; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6e0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    // gambá e penas
    for (let f = 0; f < 5; f++) this.gambaTex.push(gambaTex(f));
    { const geo = new THREE.PlaneGeometry(0.62, 0.31); geo.translate(0, 0.155 - 0.01, 0); this.gamba = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.gambaTex[0], alphaTest: 0.5, side: THREE.DoubleSide }));
      this.gamba.layers.set(NOINK); this.gamba.renderOrder = 2; R.add(this.gamba); }
    this.feathers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.1), new THREE.MeshBasicMaterial({ color: "#fbf6ec", side: THREE.DoubleSide }), 80); this.feathers.layers.set(NOINK); this.feathers.frustumCulled = false; R.add(this.feathers);
  }
  update(cam: THREE.PerspectiveCamera, look: THREE.Vector3, scene: THREE.Scene, L: LightState, s: FarmState) {
    this.sky.position.copy(cam.position);
    (this.skyM.uniforms.top.value as THREE.Color).set(L.top); (this.skyM.uniforms.hor.value as THREE.Color).set(L.hor);
    this.fog.color.set(L.fog); this.fog.near = L.fogN; this.fog.far = L.fogF;
    const d = V(...L.sunDir).normalize();
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI; this.sun.position.copy(look).addScaledVector(d, 60); this.sun.target.position.copy(look);
    this.fill.intensity = L.fillI; this.fill.position.copy(look).addScaledVector(V(-d.x, 0.35, -d.z), 40); this.fill.target.position.copy(look);
    this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI;
    if (this.cloudMat) this.cloudMat.color.set(L.cloud);
    (this.moon.material as THREE.MeshBasicMaterial).opacity = s.night; this.moon.visible = s.night > 0.01;
    (this.stars.material as THREE.PointsMaterial).opacity = s.night; this.stars.visible = s.night > 0.01;
    // obras: o que já está em BUILT aparece pronto; a do episódio segue o estado da cena
    this.coop.update(s.coop ?? (BUILT.includes("galinheiro") ? COOP_DONE : COOP_NONE), cam, s.t);
    this.marker.visible = s.marker > 0.01; (this.marker.material as THREE.MeshBasicMaterial).opacity = s.marker * (0.55 + 0.45 * Math.sin(s.t * 9));
    if (s.gamba) { const g = s.gamba; this.gamba.visible = true; const mt = this.gamba.material as THREE.MeshBasicMaterial; if (mt.map !== this.gambaTex[g.f]) { mt.map = this.gambaTex[g.f]; mt.needsUpdate = true; }
      mt.color.setRGB(...(L.tint.map((v) => Math.min(1, v * 1.25)) as [number, number, number])); this.gamba.position.set(g.x, g.y, g.z); this.gamba.rotation.set(0, Math.atan2(cam.position.x - g.x, cam.position.z - g.z), 0);
      this.gamba.scale.set((g.flip ? -1 : 1) * (g.s ?? 1), g.s ?? 1, 1); } else this.gamba.visible = false;
    { const F = s.feathers, n = F ? Math.floor(80 * Math.min(1, F.n)) : 0, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < n; i++) { const ph = (s.t * 0.6 + rnd(i + 200)) % 1; e.set(s.t * 3 + i, s.t * 2 + i * 2, i); q.setFromEuler(e);
        m4.compose(V(F!.at.x + (rnd(i + 201) - 0.5) * 1.6 + 0.2 * Math.sin(s.t * 2 + i), F!.at.y + 0.15 + ph * 1.1, F!.at.z + (rnd(i + 202) - 0.5) * 1.3), q, V(1, 1, 1)); this.feathers.setMatrixAt(i, m4); }
      this.feathers.count = n; this.feathers.instanceMatrix.needsUpdate = true; this.feathers.visible = n > 0; }
    const sc = this.sun.shadow.camera, Rr = 16; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 150; sc.updateProjectionMatrix();
    scene.fog = this.fog; scene.background = null;
  }
}
