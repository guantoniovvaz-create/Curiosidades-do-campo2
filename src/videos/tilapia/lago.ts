// O TANQUE DA TILÁPIA: água, fundo, beira e fazenda são os das carpas (src/videos/carpas); daqui são o ninho de barro do fundo, as bolhas e a luz.
import * as THREE from "three";
import { NOINK, VENTO, lamb } from "../mundoBoi/pedra";
import { AG, Bolhas, CA, CB, Frente, Poeirinha, Superficie, brilho, corDe, raios, subagua } from "../carpas/cen_agua";
import { Fundo, lamaTex } from "../carpas/cen_fundo";
import { Beira } from "../carpas/cen_beira";
import { CHAO, DUR, Luz, NINHO, Plano, V3, cl, mix } from "./contrato";

export class Lago {
  root = new THREE.Group(); private beira = new Beira(); private fundo = new Fundo(); private sup: Superficie; private frente = new Frente(-7, 7); private rT = raios(-1.72, 0.3, 1.2); private rF = raios(-0.16, 0.06, 3.5); private bolhas: Bolhas; private po = new Poeirinha(120); private luzF: THREE.Mesh;
  constructor() {
    const R = this.root; (this.beira as unknown as { deque: THREE.Group }).deque.visible = false;
    this.sup = new Superficie(-7, 7, -2.4, 0, { hor: "#e6f6fb", topo: "#6fbcec", margem: "#6c8a3c", sol: [-0.42, 0.5, -0.75], solCor: "#fff6d8" }, { margZ: -2.2 });
    this.bolhas = new Bolhas([[-1.28, -2.3, -1.62], [1.4, -2.3, -1.9], [0.72, -2.35, -2.1], [-0.3, -2.4, -1.7], [2.3, -2.3, -1.8], [-2.1, -2.3, -1.9]], 4, [
      [0.4, 0.1, -0.45, -0.75, 6, 0.16, 1.4], [3.0, 0.05, -0.5, -0.75, 7, 0.12, 0.3], [12.9, 0.05, -2.2, -0.8, 8, 0.14, 1.0], [17.9, 0.1, -0.5, -0.75, 10, 0.2, 0.8], [23.5, 0.1, -0.85, -0.8, 12, 0.4, 0.5], [25.2, 0.1, -0.5, -0.75, 8, 0.2, 0.3], [26.3, 0.3, -0.55, -0.8, 14, 0.5, 1.0], [31.0, 0.5, -0.5, -0.85, 14, 0.5, 0.4], [32.0, 0.1, -0.5, -0.75, 12, 0.24, 0.8]]);
    // ninho: bacia rasa com beirada de barro
    { const P = [[0, 0.02], [0.2, 0.022], [0.3, 0.035], [0.36, 0.085], [0.42, 0.1], [0.5, 0.06], [0.6, -0.02], [0.62, -0.12]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.LatheGeometry(P, 72), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), r = Math.hypot(q.getX(i), q.getZ(i)), k = cl((r - 0.28) / 0.1); q.setY(i, q.getY(i) * (1 + k * (0.16 * Math.sin(a * 5 + 1) + 0.12 * Math.sin(a * 11)))); } g.computeVertexNormals();
      const t = lamaTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 0.8); t.needsUpdate = true; const m = new THREE.Mesh(g, subagua(lamb({ map: t, color: "#ffe2b4", side: THREE.DoubleSide }), { caus: 0.8 })); m.position.set(...NINHO); m.scale.set(1, 1, 0.9); m.layers.set(NOINK); R.add(m); }
    this.luzF = brilho("#ffffff", 0.3, 5.2, 2.3, 1.0); this.luzF.position.set(-0.35, -0.15, -2.35);
    R.add(this.beira.g, this.fundo.g, this.sup.m, this.frente.g, this.rT.m, this.rF.m, this.bolhas.m, this.po.p, this.luzF);
  }
  update(t: number, cam: THREE.Camera, P: Plano) {
    const tl = P.id === "s22" ? t - DUR : t; AG.agT.value = tl; AG.agR.value = 99; AG.agKA.value = AG.agKB.value = corDe(0.06, CA) * 0.8; corDe(0.06, CB); VENTO.value = tl;
    const fundo = !P.seco && cam.position.y < -0.3; (this.sup.m.material as THREE.Material).depthWrite = cam.position.y < 0; this.beira.fora(!fundo); (this.beira as unknown as { deque: THREE.Group }).deque.visible = false; this.beira.update(tl, cam, `t${P.id}`);
    this.frente.update(cam, 0.05); this.frente.g.visible = this.rF.m.visible = cam.position.z > 0.03 && !P.seco; this.rT.m.visible = this.po.p.visible = !P.seco; this.bolhas.update(t); this.po.update(tl, 0.45); this.sup.aneis([]);
    (this.luzF.material as THREE.MeshBasicMaterial).color.copy(CB[0]).lerp(new THREE.Color("#ffffff"), 0.35); this.fundo.g.visible = !P.seco;
  }
  luzes(): Luz[] { return []; }
  /** cor da água no cartão que está em p: peixe quase na cor dele, gente da beira na luz do sol */
  amb(p: THREE.Vector3) { const o = new THREE.Color(1.0, 0.985, 0.955); if (p.y > -0.02 || p.z > 0.02 || p.z < -2.2) return o; const h = cl(-p.y / 2.6), z = cl((-p.z - 0.8) / 1.6); return o.setRGB(mix(1.0, 0.86, h) * mix(1, 0.5, z), mix(1.02, 0.95, h) * mix(1, 0.72, z), mix(1.0, 0.98, h) * mix(1, 0.84, z)); }
}
export type { V3 }; void CHAO;
