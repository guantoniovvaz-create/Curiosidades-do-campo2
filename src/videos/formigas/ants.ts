// Saúva de desenho animado: cabeça, tórax, pecíolo e gáster em feijões lisos, seis pernas de dois pedaços que andam em
// tripé, antenas com cotovelo, mandíbulas que abrem e fecham, olhos pretos com brilho. Unidade local: corpo ~1 de
// comprimento, frente em +z, pés em y = 0. Use `scale` pra pôr no tamanho do mundo (0,13 = 12 cm, exagero de desenho).
import * as THREE from "three";
import { toon } from "./chars";
import { NOINK } from "../pisa/ink";

const cap = (r: number, len: number) => { const g = new THREE.CapsuleGeometry(r, len, 3, 8); g.translate(0, -len / 2, 0); return g; };
const GEO = {
  gaster: new THREE.SphereGeometry(0.2, 28, 18),
  pet: new THREE.SphereGeometry(0.06, 12, 8),
  thorax: new THREE.SphereGeometry(0.11, 20, 14),
  head: new THREE.SphereGeometry(0.17, 28, 18),
  femur: cap(0.022, 0.17), tibia: cap(0.017, 0.25),
  scape: cap(0.016, 0.17), funic: cap(0.014, 0.17),
  eye: new THREE.SphereGeometry(0.052, 14, 10), glint: new THREE.SphereGeometry(0.017, 8, 6),
  mand: new THREE.ConeGeometry(0.035, 0.13, 6),
  leaf: (() => { const g = new THREE.CircleGeometry(0.34, 24, 0, Math.PI); g.rotateY(Math.PI / 2); return g; })(),
  wing: (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.08, 0.1, 0.5, 0.16, 0.62, 0.06); s.bezierCurveTo(0.6, -0.04, 0.2, -0.06, 0, 0); return new THREE.ShapeGeometry(s, 16); })(),
};
export const ANT_RED = "#a8441f";
const leafMat = (c: string) => { const m = toon(c).clone(); m.side = THREE.DoubleSide; return m; };
export const LEAF = ["#6dbb42", "#5aa83a", "#86c84e", "#4f9a35"].map(leafMat);
const wingMat = new THREE.MeshBasicMaterial({ color: "#eaf4ff", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
const glintMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

class Leg {
  hip = new THREE.Group(); knee = new THREE.Group();
  constructor(parent: THREE.Object3D, mat: THREE.Material) {
    const f = new THREE.Mesh(GEO.femur, mat), tb = new THREE.Mesh(GEO.tibia, mat);
    this.hip.add(f); this.knee.position.y = -0.17; this.hip.add(this.knee); this.knee.add(tb);
    parent.add(this.hip);
  }
}

export type AntPose = { t: number; walk?: number; mand?: number; nod?: number; carry?: boolean; stand?: number; flap?: number; wave?: number; look?: number };

export class Ant {
  root = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group();
  legs: Leg[] = []; ants: { s: THREE.Group; f: THREE.Group }[] = []; mands: THREE.Mesh[] = [];
  carry = new THREE.Group(); wings = new THREE.Group(); hat = new THREE.Group(); tool = new THREE.Group();
  leafMesh: THREE.Mesh; seed: number; base: number;
  constructor(opts: { scale?: number; color?: string; big?: boolean; seed?: number; wings?: boolean; hat?: boolean; leaf?: number } = {}) {
    const col = opts.color ?? ANT_RED, m = toon(col), dark = toon("#5a2412");
    this.seed = opts.seed ?? 0;
    const add = (g: THREE.BufferGeometry, mat: THREE.Material, p: THREE.Object3D, cast = true) => { const x = new THREE.Mesh(g, mat); x.castShadow = cast; x.receiveShadow = true; p.add(x); return x; };
    const gs = add(GEO.gaster, m, this.body); gs.position.set(0, 0.27, -0.34); gs.scale.set(1, 0.86, 1.25);
    add(GEO.pet, m, this.body).position.set(0, 0.24, -0.14);
    const th = add(GEO.thorax, m, this.body); th.position.set(0, 0.24, 0.02); th.scale.set(0.9, 0.85, 1.5);
    // cabeça
    const hs = opts.big ? 1.45 : 1;
    this.head.position.set(0, 0.29, 0.25); this.head.scale.setScalar(hs);
    const hd = add(GEO.head, m, this.head); hd.scale.set(1.05, 0.92, 0.95); hd.position.z = 0.06;
    for (const s of [-1, 1]) {
      const e = add(GEO.eye, toon("#141014"), this.head, false); e.position.set(0.12 * s, 0.05, 0.14);
      const gl = new THREE.Mesh(GEO.glint, glintMat); gl.position.set(0.13 * s + 0.012, 0.075, 0.185); gl.layers.set(NOINK); this.head.add(gl);
      const md = add(GEO.mand, dark, this.head, false); md.position.set(0.055 * s, -0.07, 0.22); md.rotation.set(Math.PI / 2, 0, 0); this.mands.push(md);
      // antena: escapo sobe pra frente, flagelo dobra pra frente
      const sc = new THREE.Group(); sc.position.set(0.07 * s, 0.1, 0.17); this.head.add(sc);
      add(GEO.scape, dark, sc, false);
      const fu = new THREE.Group(); fu.position.y = -0.17; sc.add(fu); add(GEO.funic, dark, fu, false);
      this.ants.push({ s: sc, f: fu });
    }
    this.body.add(this.head);
    // pernas: 3 por lado, presas no tórax (0-2 lado +x, 3-5 lado -x; 0 e 3 são as da frente)
    for (const s of [1, -1]) for (const k of [0, 1, 2]) {
      const L = new Leg(this.body, dark);
      L.hip.position.set(0.06 * s, 0.22, 0.1 - k * 0.09);
      this.legs.push(L);
    }
    // folha carregada (vela verde presa na mandíbula)
    this.leafMesh = new THREE.Mesh(GEO.leaf, LEAF[(opts.leaf ?? this.seed) % LEAF.length]);
    this.leafMesh.castShadow = true; this.leafMesh.receiveShadow = true;
    this.carry.add(this.leafMesh); this.carry.position.set(0, -0.06, 0.3); this.carry.rotation.x = -0.35;
    this.head.add(this.carry);
    // asas (rainha / alados)
    if (opts.wings) {
      for (const s of [-1, 1]) for (const k of [0, 1]) {
        const w = new THREE.Mesh(GEO.wing, wingMat); w.layers.set(NOINK);
        const piv = new THREE.Group(); piv.position.set(0.04 * s, 0.33, 0.04 - k * 0.07); piv.userData = { s, k };
        w.scale.set(s * (k ? 0.75 : 1), 1, 1); w.rotation.x = -Math.PI / 2; piv.add(w);
        this.wings.add(piv);
      }
      this.body.add(this.wings);
    }
    if (opts.hat) {
      const straw = toon("#e8c870"), band = toon("#8a3a2a");
      const crown = add(new THREE.CylinderGeometry(0.11, 0.13, 0.11, 24), straw, this.hat); crown.position.y = 0.05;
      add(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 24), band, this.hat).position.y = 0.015;
      add(new THREE.CylinderGeometry(0.26, 0.27, 0.016, 32), straw, this.hat);
      this.hat.position.set(0, 0.15, 0.02); this.hat.rotation.x = -0.12; this.hat.scale.setScalar(1.45);
      this.head.add(this.hat);
      // enxadinha
      add(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8), toon("#8a5a33"), this.tool);
      const lam = add(new THREE.BoxGeometry(0.12, 0.08, 0.012), toon("#7a7f88"), this.tool); lam.position.set(0, 0.32, 0.04); lam.rotation.x = 0.4;
      this.tool.visible = false; this.body.add(this.tool);
    }
    this.root.add(this.body);
    this.base = opts.scale ?? 0.13;
    this.root.scale.setScalar(this.base);
  }

  pose(p: AntPose) {
    const t = p.t + this.seed * 0.37, w = p.walk;
    const st = p.stand ?? 0;
    // corpo de pé (a formiga fazendeira): gira em volta do gáster
    this.body.rotation.x = -st * 1.2;
    this.body.position.set(0, st * 0.12, -st * 0.22);
    this.body.position.y += w === undefined ? Math.sin(t * 3) * 0.004 : Math.abs(Math.sin(w * Math.PI * 2)) * 0.012;
    // pernas: tripé (L1,R2,L3 contra R1,L2,R3)
    this.legs.forEach((L, i) => {
      const s = i < 3 ? 1 : -1, k = i % 3;
      const grp = (k + (s > 0 ? 0 : 1)) % 2;
      const ph = w === undefined ? 0 : w * Math.PI * 2 + grp * Math.PI;
      const sw = w === undefined ? 0 : Math.sin(ph) * 0.38;
      const lift = w === undefined ? 0 : Math.max(0, Math.cos(ph)) * 0.35;
      const spread = [-0.65, 0, 0.6][k];
      let yaw = s * spread - s * sw;
      let up = 1.92 + lift * 0.4, knee = -1.77 + lift * 0.3;
      if (st > 0 && k === 0) { up = lerp(up, 0.6, st); knee = lerp(knee, -0.6, st); yaw = lerp(yaw, s * -0.9, st); }
      if (st > 0 && k > 0) { up = lerp(up, 2.4, st * 0.5); }
      L.hip.rotation.set(0, yaw, s * up);
      L.knee.rotation.set(0, 0, s * knee);
      if (p.wave && i === 0) { L.hip.rotation.set(-1.2, 0, 0.6 + Math.sin(t * 14) * 0.25 * p.wave); L.knee.rotation.z = 0.5; }
    });
    // antenas balançando
    this.ants.forEach((a, i) => {
      const s = i ? 1 : -1;
      a.s.rotation.set(-2.3 + Math.sin(t * 4.1 + i) * 0.12, 0, s * -0.45);
      a.f.rotation.set(1.5 + Math.sin(t * 5.3 + i * 2) * 0.2, 0, 0);
    });
    const md = p.mand ?? 0;
    this.mands.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * (0.15 + md * 0.55); });
    this.head.rotation.x = (p.nod ?? 0) + st * 0.9;
    this.head.rotation.y = p.look ?? 0;
    this.carry.visible = !!p.carry;
    if (this.wings.children.length) {
      const fl = p.flap ?? 0;
      this.wings.children.forEach((pv) => {
        const { s, k } = pv.userData as { s: number; k: number };
        // em voo batem rápido; em repouso ficam dobradas pra trás
        if (fl > 0) pv.rotation.set(0, s * 0.1 * k, s * (Math.sin(t * 55 + k) * 0.9 * fl + 0.2));
        else pv.rotation.set(0, -s * 2.7, s * 0.06);
      });
    }
    if (this.tool.children.length) {
      this.tool.visible = st > 0.5;
      this.tool.position.set(0.16, 0.34, 0.34); this.tool.rotation.set(0.2 + Math.sin(t * 2) * 0.04, 0, -0.25);
    }
  }
}

// ------------------------------------------------------------------ fungo, massa e cia
const BUB = new THREE.SphereGeometry(1, 18, 12);
const rr = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/** esponja de bolinhas (tipo couve-flor): o jardim de fungo (branco) ou a massa de folha (verde-oliva) */
export const sponge = (r: number, col: string, seed = 1, flat = 0.6, rough = 0.22) => {
  const g = new THREE.Group(), m = toon(col);
  const core = new THREE.Mesh(BUB, m); core.scale.set(r * 0.82, r * flat * 0.78, r * 0.82); core.castShadow = true; core.receiveShadow = true; g.add(core);
  const n = Math.max(12, Math.min(150, Math.round(10 + r * 260)));
  for (let i = 0; i < n; i++) {
    const k = seed * 1000 + i, th = rr(k) * Math.PI * 2, y = Math.pow(rr(k + 0.5), 0.7), rad = Math.sqrt(1 - y * y);
    const d = 0.72 + 0.28 * rr(k + 0.25);
    const b = new THREE.Mesh(BUB, m);
    b.position.set(Math.cos(th) * rad * r * d, y * r * flat * d, Math.sin(th) * rad * r * d);
    b.scale.setScalar(r * (0.17 + rough * 0.6 * rr(k + 0.75)));
    b.castShadow = true; b.receiveShadow = true; g.add(b);
  }
  return g;
};
