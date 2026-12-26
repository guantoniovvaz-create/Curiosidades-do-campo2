// TANQUE das carpas (agente do cenário): junta água, fundo, beira e coisas. Metros, câmera olha para -z.
// PLANTA: ver ROTEIRO.md e o topo de cen_agua.ts (camadas de desenho), cen_fundo.ts (lama, barranco, plantas), cen_beira.ts (cerca, trapiche, fazenda), cen_feixe.ts (feixe e nuvens).
//   frente da água cortada em z 0 · superfície y 0, x -7..7, z 0..-2,2 · lama y -2,5 · grama y 0,3 · cerca z -2,75 · gente z -3,1 · trapiche x 1,5..3,1
//   só céu, morro, casa e celeiro levam neblina do ar (root.userData.fog); dentro d'água a neblina é a do material (`subagua`), por isso serve para câmera em qualquer lugar.
import * as THREE from "three";
import { VENTO, clarao, encara, nevoa } from "../mundoBoi/pedra";
import { Luz, Mundo, V3, cl, mix, ramp } from "./contrato";
import { BATE, BEIRA, BOIA, COCO, COPO, PUXOES, boca, cabecuda, mancha, prateada } from "./trajetos";
import { AG, Algas, Bolhas, CA, CB, Frente, Poeirinha, Sopro, Superficie, TL, SOL_X, anel, brilho, corAgua, leque, raios } from "./cen_agua";
import { Fundo } from "./cen_fundo";
import { SOLX, Verde } from "./aca_verde";
import { Sobras } from "./aca_sobras";
import { Beira } from "./cen_beira";
import { Coisas, Feixe, Respingo } from "./cen_feixe";

const B = BOIA;
/** [segundo, x, y, z, quantas, espalha, demora] */
const SOPROS: Sopro[] = [
  [0.36, 0.05, -0.3, -0.8, 7, 0.16, 0.2], [0.96, 0.05, -0.3, -0.8, 6, 0.16, 0.2], [1.6, 0.2, -0.42, -0.72, 7, 0.2, 0.25], [2.46, 0.3, -0.45, -0.7, 5, 0.12, 0.4],
  [BATE, B[0], -0.22, B[2], 46, 0.9, 0.12], [BATE + 0.1, B[0], -0.45, B[2], 26, 0.7, 0.2],
  [8.82, 0.24, -0.36, -0.8, 7, 0.14, 0.2], [9.62, 0.24, -0.36, -0.8, 8, 0.16, 0.18], [10.04, 0.24, -0.36, -0.8, 8, 0.16, 0.18], [10.33, 0.24, -0.36, -0.8, 7, 0.16, 0.15],
  [12.56, 0.6, -0.84, -0.78, 6, 0.07, 0.16], [13.62, -0.4, -1.0, -0.86, 6, 0.1, 0.5], [23.98, 0.1, -1.05, -0.66, 7, 0.24, 0.2], [25.62, 0.1, -1.0, -0.66, 9, 0.2, 0.2],
  [27.2, -0.2, -2.35, -0.8, 9, 0.2, 0.9], [33.7, 0.0, -0.8, -0.95, 7, 0.5, 0.15], [33.88, 0.0, -1.2, -0.95, 7, 0.5, 0.15], [34.05, 0.0, -2.2, -0.95, 7, 0.5, 0.15],
];
const SUB = new Set(["s01", "s02", "s04", "s07", "s08", "s10", "s11", "s12", "s17", "s18", "s19", "s20", "s21", "s22", "s23", "s26", "s28"]);

/** planos inteiros debaixo d'água */
const FUNDOS = new Set(["s02", "s10", "s11", "s17", "s18", "s19", "s20", "s21", "s22", "s23"]);

export class Tanque implements Mundo {
  root = new THREE.Group(); private beira = new Beira(); private fundo = new Fundo(); private verde = new Verde(); private sobras = new Sobras(); private sup: Superficie; private frente = new Frente(-7, 7); private rTras = raios(-1.72, 0.34, 1.2); private rFrente = raios(-0.16, 0.07, 3.5); private bolhas: Bolhas; private algas = new Algas(3000); private po = new Poeirinha(150);
  private feixe = new Feixe(); private resp = new Respingo(); private coisas = new Coisas(); private fogo = new THREE.FogExp2("#d6ecf6", 0.0075); private luzF: THREE.Mesh; private solS: THREE.Mesh; private solR: THREE.Mesh; private leq: ReturnType<typeof leque>; private pl = "s01"; private man = 99; private c = [0, 1, 2].map(() => new THREE.Color());
  constructor() {
    const R = this.root; this.sup = new Superficie(-7, 7, BEIRA - 0.2, 0, { hor: "#e6f6fb", topo: "#6fbcec", margem: "#6c8a3c", sol: [-0.42, 0.5, -0.75], solCor: "#fff6d8" }, { margZ: BEIRA });
    this.bolhas = new Bolhas([[-1.28, -2.3, -1.62], [1.4, -2.3, -1.9], [0.72, -2.35, -2.1], [-0.3, -2.4, -1.7], [2.3, -2.3, -1.8], [-2.1, -2.3, -1.9]], 4, SOPROS);
    this.luzF = brilho("#ffffff", 0.5, 5.2, 2.3, 1.0); this.luzF.position.set(-0.35, -0.15, -2.35);
    R.add(this.beira.g, this.fundo.g, this.verde.g, this.sobras.g, this.sup.m, this.frente.g, this.rTras.m, this.rFrente.m, this.bolhas.m, this.algas.m, this.po.p, this.feixe.g, this.resp.g, this.coisas.g, this.luzF);
    // sol do s15: disco e raios atrás do copo
    this.solS = clarao("#fff2c4", 1, 1); this.solS.renderOrder = -3; this.leq = leque("#ffedb2"); this.solR = this.leq.m; this.solR.renderOrder = -2.9; R.add(this.solS, this.solR); 
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    const tl = TL(t), v = corAgua(t, plano), sub = SUB.has(plano); this.pl = plano; this.man = mancha(t); VENTO.value = tl; nevoa(this.root, this.fogo); for (let i = 0; i < 3; i++) this.c[i].copy(CA[i]);
    (this.sup.m.material as THREE.Material).depthWrite = cam.position.y < 0; /* vista de baixo ela tampa o traço a tinta da cerca */ this.beira.fora(!FUNDOS.has(plano)); this.beira.update(tl, cam, plano); this.frente.update(cam, mix(0.055, 0.15, v)); this.rTras.f.value = mix(0.36, 0.30, v); this.rFrente.f.value = cam.position.y < 0.3 && cam.position.z > 0 ? 0.075 : 0; this.rTras.m.visible = sub || cam.position.y < 0.6;
    this.verde.update(plano); this.sobras.update(t, plano); SOL_X.value = SOLX[plano] ?? -1.7;
    this.bolhas.update(t); this.algas.update(t, v, plano); this.po.update(tl, mix(0.55, 0.25, v)); this.po.p.visible = sub; this.feixe.update(t, tl); this.resp.update(t, cam);
    const l = this.luzF.material as THREE.MeshBasicMaterial; l.color.copy(CB[0]).lerp(new THREE.Color("#ffffff"), 0.35); l.opacity = plano === "s12" ? 0.2 : mix(0.34, 0.3, v);
    // rastro limpo: s18 atrás da prateada; s20 em volta da boca da cabeçuda
    let li: [number, number, number, number, number, number] | null = null; if (plano === "s18") { const p = prateada(t); li = [p[0] - 0.65, p[1], -1.15, 2.4, 1.1, 0.34 * ramp(t, 22.65, 23.0)]; } else if (plano === "s17") { const p = prateada(t); li = [p[0], p[1], p[2] - 0.5, 1.5, 1.5, 0.3 * ramp(t, 21.5, 22.2)]; } else if (plano === "s20" && t > 25) { const p = cabecuda(t); li = [p[0] - 0.1, p[1], -1.05, 1.5, 1.0, 0.36 * ramp(t, 25.0, 25.5)]; }
    this.coisas.update(t, tl, cam, plano, li); void boca;
    // anéis na superfície: batida, puxões, copo do s14
    const an: number[][] = []; for (const k of [0, 0.12, 0.28]) { const a = anel(t, BATE + k, B[0], B[2], 1.0 - k, 1.7, 1.6); if (a) an.push(a); } for (const p of PUXOES) { const a = anel(t, p, B[0] - 0.12, B[2] + 0.05, 0.55, 0.8, 1.0); if (a) an.push(a); } if (plano === "s09") for (const k of [10.35, 10.85, 11.35]) { const a = anel(t, k, B[0], B[2], 0.4, 0.6, 1.3); if (a) an.push(a); } if (plano === "s14") for (const k of [16.9, 17.2, 17.5, 17.8]) { const a = anel(t, k, 1.62, -0.2, 0.5, 0.7, 1.0); if (a) an.push(a); } this.sup.aneis(an.slice(0, 6));
    // sol atrás do copo
    const s15 = plano === "s15"; this.solS.visible = this.solR.visible = s15; if (s15) { this.leq.t.value = tl; const o = cam.position, d = new THREE.Vector3(COPO[0] - 0.10, COPO[1] + 0.20, COPO[2]).sub(o).normalize(); for (const [m, s] of [[this.solS, 46], [this.solR, 130]] as [THREE.Mesh, number][]) { m.position.copy(o).addScaledVector(d, 100); encara(m, cam); m.scale.set(s, s, 1); } }
  }
  luzes(): Luz[] { return this.pl === "s15" ? [{ p: new THREE.Vector3(COPO[0] - 0.4, COPO[1] + 0.4, COPO[2] - 0.6), col: new THREE.Color("#ffdf9a"), I: 0.7 }] : []; }
  amb(p: THREE.Vector3) {
    const o = new THREE.Color(1.0, 0.985, 0.955); if (p.y > -0.02 || p.z > 0.02) return o;
    const h = cl(-p.y / 2.6), w = new THREE.Color().copy(h < 0.42 ? this.c[0] : this.c[1]).lerp(h < 0.42 ? this.c[1] : this.c[2], h < 0.42 ? h / 0.42 : (h - 0.42) / 0.58); if (this.man < 50) { const d = Math.hypot(p.x - COCO[0], p.y - COCO[1]), i = h < 0.42 ? 0 : 1; w.lerp(new THREE.Color().copy(CB[i]).lerp(CB[i + 1], i ? (h - 0.42) / 0.58 : h / 0.42), 1 - ramp(d, this.man * 0.6, this.man * 1.05)); } const m = Math.max(w.r, w.g, w.b, 1e-4); w.multiplyScalar(1 / m);
    // puxa a cor do peixe para a da água sem apagar: cada canal fica entre 0,72 e 1,05
    const f = 0.26 + 0.14 * h, e = mix(1.04, 0.86, h), ch = (a: number) => cl((1 - f + f * a) * e, 0.72, 1.06); return o.setRGB(ch(w.r), ch(w.g), ch(w.b));
  }
  grade(): "day" | "golden" { return "day"; }
}
export type { V3 };
