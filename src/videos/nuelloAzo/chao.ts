// CHÃO POR DENTRO: corte da terra. Superfície em y 0; fundo pintado em z -0,7 (8 x 8 m), raiz e bactéria em z -0,2, pedra solta na frente. Bolsa de água em y -1,45.
import * as THREE from "three";
import { NOINK, Poeira2, Pt, bolota, capim, ctex, instancia, lamb, rnd, sois } from "../trinador/cen_base";
import { Mundo } from "./contrato";
import { milhoAlto } from "./plantas";
const S = 2048, M = S / 8;
const fundoTex = () => ctex("azoFundo", S, S, (g, r) => {
  const y0 = S / 2; let q = g.createLinearGradient(0, 0, 0, y0); q.addColorStop(0.3, "#4aa6ee"); q.addColorStop(0.95, "#e8f4dc"); g.fillStyle = q; g.fillRect(0, 0, S, y0);
  g.fillStyle = "#a9c6b4"; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= S; x += 20) g.lineTo(x, y0 - 190 - 50 * Math.sin(x * 0.004 + 1) - 22 * Math.sin(x * 0.011)); g.lineTo(S, y0); g.fill(); g.fillStyle = "#7fb35c"; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= S; x += 20) g.lineTo(x, y0 - 95 - 26 * Math.sin(x * 0.006 + 3)); g.lineTo(S, y0); g.fill();
  for (let i = 0; i < 64; i++) { g.save(); const s = 0.19 + 0.05 * r(); g.translate(i * 33 - 30, y0 + 6); g.scale(s * (i % 2 ? 1 : -1), s); g.translate(-320, -1176); milhoAlto(g, i % 3); g.restore(); }
  q = g.createLinearGradient(0, y0, 0, S); q.addColorStop(0, "#6a3f22"); q.addColorStop(0.12, "#7f4e2c"); q.addColorStop(0.34, "#8e5a34"); q.addColorStop(0.6, "#70442a"); q.addColorStop(1, "#4a2c20"); g.fillStyle = q; g.fillRect(0, y0, S, y0);
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = y0 + 16 + r() * (S - y0), a = 3 + 13 * r() * r(); g.fillStyle = r() > 0.5 ? "rgba(214,150,92,0.28)" : "rgba(40,20,14,0.28)"; g.beginPath(); g.ellipse(x, y, a * 1.5, a, r() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * S, y = y0 + 60 + r() * (S - y0 - 80), a = 14 + 26 * r(); g.fillStyle = ["#a88468", "#94725a", "#b89878"][i % 3]; g.strokeStyle = "rgba(48,26,24,0.8)"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, a * 1.35, a, r() * 3, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = "rgba(255,236,208,0.3)"; g.beginPath(); g.ellipse(x - a * 0.3, y - a * 0.35, a * 0.6, a * 0.28, 0, 0, 6.3); g.fill(); }
  // terra úmida lá embaixo
  q = g.createLinearGradient(0, y0 + 1.3 * M, 0, y0 + 1.75 * M); q.addColorStop(0, "rgba(46,110,170,0)"); q.addColorStop(1, "rgba(46,110,170,0.62)"); g.fillStyle = q; g.fillRect(0, y0 + 1.3 * M, S, S);
  g.fillStyle = "#4a2a18"; g.fillRect(0, y0 - 2, S, 16);
});
export class Chao implements Mundo {
  root = new THREE.Group(); private poe: Poeira2; private agua: THREE.InstancedMesh;
  constructor() {
    const R = this.root; sois(R, "#ffe2b8", 2.6, "#fff0dc", "#8a6a50", 2.0, [-3, 4, 6], [0, -0.6, 0], 3); R.userData.fog = null;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: fundoTex(), fog: false })); f.position.set(0, 0, -0.7); f.layers.set(NOINK); R.add(f);
    const A: Pt[] = []; for (let i = 0; i < 150; i++) { const x = -2.4 + 4.8 * rnd(i + 0.2), s = 0.05 + 0.07 * rnd(i + 0.6); A.push({ p: [x, -0.02, -0.52 + 0.14 * rnd(i + 0.4)], s: [s * 1.3, s, s], ry: i, cor: ["#8fd04a", "#6cb63c", "#a8dc5a"][i % 3] }); } R.add(capim(A));
    const P: Pt[] = []; for (let i = 0; i < 70; i++) { const s = 0.016 + 0.035 * Math.pow(rnd(i + 0.8), 2); P.push({ p: [(rnd(i) - 0.5) * 3.6, -0.12 - 1.9 * rnd(i + 0.4), -0.6], s: [s * 1.4, s, s * 0.7], rz: i, cor: ["#c8a080", "#a07a5c", "#e0c0a0"][i % 3] }); } R.add(instancia(bolota(4, 0.4, 1), lamb({}), P, false));
    const G: Pt[] = []; for (let i = 0; i < 90; i++) { const s = 0.012 + 0.017 * rnd(i + 0.3); G.push({ p: [(rnd(i) - 0.5) * 3.4, -1.42 - 0.42 * rnd(i + 0.7), -0.5 + 0.1 * rnd(i + 0.9)], s: [s, s * 1.15, s] }); } this.agua = instancia(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshPhongMaterial({ color: "#58bdf2", specular: "#ffffff", shininess: 90, emissive: "#1c6ca8", emissiveIntensity: 0.35 }), G, false); R.add(this.agua);
    this.poe = new Poeira2(50, [-1.4, -1.5, -0.3, 1.4, 0.3, 0.3], 0.016, "#ffdca0"); R.add(this.poe.p);
  }
  update(t: number, cam: THREE.Camera, plano: string) { this.poe.update(t, 1, 0.03, cam); this.agua.visible = plano === "s32" || plano === "s33"; }
  amb(_p: THREE.Vector3) { return new THREE.Color(1.06, 1.02, 0.96); }
  grade(): "day" | "golden" { return "day"; }
}
