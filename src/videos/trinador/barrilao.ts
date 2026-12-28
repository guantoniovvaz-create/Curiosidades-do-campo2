// BARRILÃO (agente do cenário, fala 09): laranjeira nascendo de dentro de um barril gigante; as 7 tábuas da frente têm o símbolo do nutriente queimado a ferro.
// PLANTA (m, câmera olha para -z): barril em (0,0), raio 1,38 embaixo e 1,50 na barriga, em cima de um estrado redondo de madeira de DY = 0,25 m
//   (sem ele o nome "Zn" caía atrás da legenda no s25). Alturas de TABUAS contadas do estrado: a do Zn acaba em y 0,95 + 0,25 = 1,20; a água para ali.
//   tábuas da frente: ângulos -53°, -35°, -18°, 0 (Zn), 18°, 35°, 53° (0 = +z) · tábuas de trás: 2,3 m · copa da laranjeira em y 2,5..4,2
//   s23: barril inteiro, todas iguais, três arcos · s24: as da frente somem e sobem uma a uma (sobeTabua) · s25: água sobe (nivel9), para no Zn e escorre pelos dois lados do nome
//   laranjal longe (z -10 em diante), morro e serra dourados
import * as THREE from "three";
import { CARVALHO, G2, NOINK, Paisagem, Pancada, Pt, TAU, VENTO, ao, bolota, capim, chaoG, chaoMat, ctex, cylG, gramaTex, haloTex, instancia, lamb, laranjas, latheG, mergeGeometries, mesh, rep, ripaTex, rnd, sois, tabuaX, terraTex } from "./cen_base";
import { tabuaTex } from "../mundoBoi/pedra";
import { arcoG, ferroMat, ripa } from "./cen_barril";
import { Agua, Jorro, Pingos, Poca } from "./cen_jorro";
import { Arv, Laranjal, Laranjeira } from "./cen_laranjal";
import { Luz, Mundo, cl, ramp, ss } from "./contrato";
import { TABUAS, nivel9, sobeTabua } from "./trajetos";

const DY = 0.25, HT = 2.3, MF = (62 * Math.PI) / 180 / 7, raio = (y: number) => 1.38 + 0.12 * (1 - Math.pow((y / HT - 0.5) * 2, 2)), NB = 13, MB = (Math.PI - 7 * MF) / NB, ESP = 0.09;
const ang = (i: number) => (i - 3) * 2 * MF;
/** símbolo marcado a ferro: letra preta de queimado, beirada tostada e veio aparecendo por dentro. `brasa` = a mesma letra em brasa */
const marca = (s: string, brasa = false) => ctex(`triMarca${s}${brasa ? "B" : ""}`, 512, 384, (g: G2, r) => {
  g.clearRect(0, 0, 512, 384); g.textAlign = "center"; g.textBaseline = "alphabetic"; let F = 372; g.font = `900 ${F}px NunitoBlack, sans-serif`; const L = g.measureText(s).width; if (L > 440) { F *= 440 / L; g.font = `900 ${F}px NunitoBlack, sans-serif`; } const y = 192 + F * 0.355; g.lineJoin = "round";
  if (brasa) { g.shadowColor = "#ff4a08"; g.shadowBlur = 46; g.fillStyle = "#ff5a10"; g.fillText(s, 256, y); g.fillText(s, 256, y); g.shadowBlur = 0; g.strokeStyle = "#240a02"; g.lineWidth = 30; g.strokeText(s, 256, y); const q = g.createLinearGradient(0, y - F * 0.75, 0, y); q.addColorStop(0, "#fffbd0"); q.addColorStop(1, "#ffd23c"); g.fillStyle = q; g.fillText(s, 256, y); return; }
  g.shadowColor = "rgba(58,22,4,0.95)"; g.shadowBlur = 34; g.fillStyle = "rgba(70,28,8,0.9)"; g.fillText(s, 256, y); g.shadowBlur = 0; g.strokeStyle = "#5a2508"; g.lineWidth = 16; g.strokeText(s, 256, y); g.fillStyle = "#1c0b04"; g.fillText(s, 256, y);
  g.globalCompositeOperation = "source-atop"; for (let i = 0; i < 60; i++) { const x = r() * 512; g.strokeStyle = r() > 0.5 ? "rgba(120,60,24,0.35)" : "rgba(0,0,0,0.45)"; g.lineWidth = 1.5 + 3 * r(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8 * (r() - 0.5), 384); g.stroke(); } g.globalCompositeOperation = "source-over";
});
/** adesivo curvo que veste a tábua i, com o meio na altura y */
const placa = (i: number, y: number, h: number, dr: number) => { const w = 2 * MF * 0.90, g = new THREE.PlaneGeometry(1, 1, 8, 4), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = ang(i) + p.getX(k) * w, yy = y + p.getY(k) * h, r = raio(yy) + dr; p.setXYZ(k, Math.sin(a) * r, yy, Math.cos(a) * r); } g.computeVertexNormals(); return g; };

export class Barrilao implements Mundo {
  root = new THREE.Group(); private pais = new Paisagem(1.15); private B = new THREE.Group(); private inteiro = new THREE.Group(); private partes: THREE.Group[] = []; private arcos: THREE.Object3D[] = []; private arcosT: THREE.Object3D[] = []; private ag = new Agua(); private jt = [new Jorro(), new Jorro()]; private pg = new Pingos(150, 9); private poca = new Poca(1); private po: Pancada[] = []; private arv: Laranjeira; private brasa: THREE.Mesh; private brilho: THREE.Mesh; private lar: Laranjal;
  constructor() {
    const R = this.root, B = this.B; sois(R, "#ffdca0", 3.0, "#eef0ff", "#c89c68", 2.2, [-5.5, 8.2, 8.4], [0, 1.2, 0], 5.2); R.add(this.pais.g); const P = this.pais;
    P.ceu.look({ top: "#3f9aec", hor: "#ffe6ae", low: "#ecd8a0", sol: [0.30, 0.17, -0.94], solCor: "#ffc860", solK: 0.75 }); P.S[0].cor("#8aa85a", "#f0dc94"); P.S[1].cor("#8a9c88", "#f8dfae"); P.S[2].cor("#9aa0c4", "#ffe2b4"); P.nuvem("#fff2d8"); R.userData.fog = new THREE.FogExp2("#ffe2a4", 0.0125);
    const alt = (x: number, z: number) => { const d = Math.max(0, -z - 5); return 0.05 * d + 0.0011 * d * d + 0.2 * Math.sin(x * 0.17 + 1) * cl(d / 14); }, mk = (x: number, z: number) => ss(cl((Math.hypot(x / 3.1, (z - 0.8) / 3.4) - 0.8) / 0.4)); const ch = chaoMat(terraTex(), gramaTex()); ch.tom.set("#dcec88"); ch.terra.set("#ffe8c8"); { const m = new THREE.Mesh(chaoG(12, 92, 20, 130, alt, mk, 54, 66), ch.m); m.receiveShadow = true; R.add(m); }
    const l: Arv[] = []; for (let i = -9; i < 9; i++) for (let j = 0; j < 17; j++) { const x = 1.9 + i * 3.6 + 0.3 * (rnd(i + j * 3) - 0.5), z = -10 - j * 3.1; if (Math.abs(x) > 6 - z * 0.36) continue; l.push([x, z, 1.0 + 0.2 * rnd(i * 3 + j)]); } this.lar = new Laranjal(l, alt, 14); this.lar.saude(true); R.add(this.lar.g);
    { const A: Pt[] = [], cor = ["#a8cc50", "#8fbc44", "#c8dc68", "#7aa83c"]; for (let i = 0; i < 330; i++) { const z = 7.4 - 15 * rnd(i + 0.2), x = (rnd(i + 0.5) - 0.5) * 11; if (mk(x, z) < 0.45) continue; const s = 0.13 + 0.16 * rnd(i + 0.6); A.push({ p: [x, alt(x, z) - 0.01, z], s: [s * 1.3, s, s * 1.3], ry: i, cor: cor[i % 4] }); } R.add(capim(A)); const ps: Pt[] = []; for (let i = 0; i < 60; i++) { const a = rnd(i) * TAU, d = 2.0 + 1.6 * rnd(i + 0.4), s = 0.02 + 0.05 * Math.pow(rnd(i + 0.8), 3); ps.push({ p: [Math.cos(a) * d, s * 0.3, Math.sin(a) * d + 0.6], s: [s * 1.3, s * 0.8, s], ry: i, cor: ["#e8c8a0", "#c09068", "#d8b894"][i % 3] }); } R.add(instancia(bolota(4, 0.4, 1), lamb({}), ps)); const fr: Pt[] = ([[-1.7, 1.45], [-1.52, 1.72], [1.75, 1.55], [1.98, 1.2], [-2.05, 1.1]] as [number, number][]).map(([x, z], i) => ({ p: [x, 0.075, z], s: 0.078, ry: i, rx: i * 1.3, cor: ["#ff8c1a", "#ff9a26"][i % 2] })); R.add(laranjas(fr)); }
    // estrado redondo de tábuas
    { const lado = lamb({ map: rep(tabuaTex(), 6, 0.12), color: "#c08a58" }), topo = lamb({ map: rep(tabuaTex(), 1.6, 1.6), color: "#e8b480" }), g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(1.84, 1.88, DY, 56), [lado, topo, topo]); c.position.y = DY / 2; c.castShadow = c.receiveShadow = true; g.add(c, mesh(arcoG(DY * 0.5, 0.075, () => 1.865, 0.004, 0.016, 80), ferroMat())); R.add(g); const a = ao(2.5, 2.4); a.position.y = 0.014; R.add(a); }
    B.position.y = DY; R.add(B); const tM = ripaTex("carv", CARVALHO), mad = lamb({ map: tM, vertexColors: true }), clara = lamb({ map: tM, vertexColors: true, color: "#ffe9c4" });
    // metade de trás (fica sempre)
    { const cs: THREE.BufferGeometry[] = [], ct: THREE.BufferGeometry[] = []; for (let k = 0; k < NB; k++) { const r = ripa({ a: 7 * MF + MB * (2 * k + 1), meia: MB * 0.985, y0: 0, topo: () => HT, r: raio, esp: ESP, col: (k * 5 + 2) % 6, vEsc: 2.35, q: 0.022 }); cs.push(r.casca); ct.push(r.corte); } B.add(mesh(mergeGeometries(cs)!, mad), mesh(mergeGeometries(ct)!, clara)); }
    // frente inteira do s23
    { const cs: THREE.BufferGeometry[] = [], ct: THREE.BufferGeometry[] = []; for (let i = 0; i < 7; i++) { const r = ripa({ a: ang(i), meia: MF * 0.985, y0: 0, topo: () => HT, r: raio, esp: ESP, col: (i * 5 + 1) % 6, vEsc: 2.35, q: 0.022 }); cs.push(r.casca); ct.push(r.corte); } this.inteiro.add(mesh(mergeGeometries(cs)!, mad), mesh(mergeGeometries(ct)!, clara)); B.add(this.inteiro); }
    // as sete tábuas com o símbolo
    TABUAS.forEach(([s, h], i) => { const g = new THREE.Group(), r = ripa({ a: ang(i), meia: MF * 0.975, y0: 0, topo: (u) => h + 0.012 * Math.sin(u * 9 + i * 2), r: (y) => raio(y) + 0.015, esp: ESP, col: (i * 5 + 1) % 6, vEsc: 2.35, q: 0.024 }), hl = s === "Zn" ? 0.29 : 0.34, yl = h - (s === "Zn" ? 0.215 : 0.27); g.add(mesh(r.casca, mad), mesh(r.corte, clara)); const m = new THREE.Mesh(placa(i, yl, hl, 0.030), lamb({ map: marca(s), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.layers.set(NOINK); m.receiveShadow = true; m.renderOrder = 0.8; g.add(m); B.add(g); this.partes.push(g); const p = new Pancada(7, "#f0cf9c"); this.po.push(p); R.add(p.g); });
    this.brasa = new THREE.Mesh(placa(3, TABUAS[3][1] - 0.215, 0.29, 0.034), new THREE.MeshBasicMaterial({ map: marca("Zn", true), transparent: true, depthWrite: false, opacity: 0, fog: false, toneMapped: false })); this.brasa.layers.set(NOINK); this.brasa.renderOrder = 0.9; this.partes[3].add(this.brasa);
    // arcos: inteiros no s23; no s24 e s25 os de cima viram só a metade de trás
    for (const [y, h] of [[0.33, 0.15], [1.25, 0.14], [2.05, 0.14]]) { const a = mesh(arcoG(y, h, raio, 0.022, 0.03, 90), ferroMat()); B.add(a); if (y > 0.5) { this.arcos.push(a); const p = [[raio(y - h / 2) + 0.004, y - h / 2], [raio(y) + 0.05, y - h / 3], [raio(y) + 0.05, y + h / 3], [raio(y + h / 2) + 0.004, y + h / 2]], g = new THREE.LatheGeometry(p.map(([q, w]) => new THREE.Vector2(q, w)), 60, 7 * MF + 0.03, TAU - 14 * MF - 0.06), t = mesh(g, ferroMat()); B.add(t); this.arcosT.push(t); } for (let k = 0; k < 14; k++) { const q = (k / 14) * TAU + 0.12; if (y > 0.5 && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 7 * MF) continue; B.add(mesh(new THREE.SphereGeometry(0.026, 9, 7), ferroMat(), Math.sin(q) * (raio(y) + 0.055), y, Math.cos(q) * (raio(y) + 0.055), false)); } }
    // fundo de terra e a laranjeira
    B.add(mesh(cylG(1.3, 1.3, 0.05, 40), lamb({ color: "#5a3a22" }), 0, 0.03, 0)); { const t = mesh(latheG([[1.28, 0.03], [0.9, 0.09], [0.4, 0.17], [0, 0.22]], 36), lamb({ map: rep(terraTex(), 2, 0.6), color: "#a8764c" })); B.add(t); } this.arv = new Laranjeira(false, { sem: 5, centro: 3.28, raio: 1.42, altura: 0.98, tronco: 0.125, folha: 0.27, dens: 0.95, frutas: 60 }); B.add(this.arv.g);
    B.add(this.ag.m, this.jt[0].g, this.jt[1].g, this.pg.im); this.poca.mata("#8aa83c"); R.add(this.poca.g);
    this.brilho = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#7fd8ff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.brilho.position.set(0, 1.0, 1.1); this.brilho.layers.set(NOINK); this.brilho.renderOrder = 1.4; B.add(this.brilho);
  }
  update(t: number, cam: THREE.Camera, plano: string): void {
    VENTO.value = t; this.pais.update(t); const s23 = plano === "s23"; this.inteiro.visible = s23; for (const a of this.arcos) a.visible = s23; for (const a of this.arcosT) a.visible = !s23;
    this.partes.forEach((g, i) => { const h = TABUAS[i][1], k = sobeTabua(i, t), d = t - (32.95 + i * 0.2); g.visible = !s23 && k > 0; g.position.y = -(h + 0.05) * (1 - k) + (d > 0.1 && d < 0.6 ? 0.13 * Math.sin(cl((d - 0.1) / 0.2) * Math.PI) * (d < 0.3 ? 1 : 0) : 0); const a = ang(i); if (!s23 && d > 0.02) this.po[i].update(cam, [Math.sin(a) * 1.62, DY + 0.05, Math.cos(a) * 1.62], d - 0.02, 0.42, 0.8, 0.55); else this.po[i].g.visible = false; });
    // água: sobe, chega no Zn e escorre
    const y = nivel9(t), ch = t - 35.5; this.ag.m.visible = plano === "s25"; this.ag.m.position.y = Math.min(y, 0.965); this.ag.set(t, raio(y) - ESP - 0.01, 0.25 + 0.5 * cl((t - 34.6) / 0.3) * (1 - ramp(t, 35.6, 36.2)), [0.35, 0.2], t > 34.6 && t < 35.7 ? 0.5 : 0, 0, 3.2);
    const cai = ch > 0; for (const [q, j] of this.jt.entries()) { j.g.visible = cai; if (!cai) continue; const s = q ? 1 : -1, x = s * (q ? 0.232 : 0.205), r = raio(0.95) + 0.02; j.update(t + q * 0.7, { o: [x, 0.985, Math.sqrt(r * r - x * x)], dir: s * 0.55, v: 0.34, vy: 0.06, w0: 0.085, w1: 0.15, e0: 0.045, e1: 0.08, dentro: 0.11, chao: -DY + 0.01, ate: cl(ch / 0.34), esc: 2.2 }); }
    { const c = this.jt[0].cai, e = this.jt[1].cai, n = ch > 0.25 ? 1 : 0; this.pg.update(t, n ? [{ p: [c[0], -DY + 0.04, c[2]], r: 0.09, dir: 0, abre: 5.5, v: [0.3, 1.2], vy: [0.9, 2.6], n: 34, tam: 0.024, dura: 0.6, chao: -DY }, { p: [e[0], -DY + 0.04, e[2]], r: 0.09, dir: 0, abre: 5.5, v: [0.3, 1.2], vy: [0.9, 2.6], n: 34, tam: 0.024, dura: 0.6, chao: -DY }] : []); this.poca.update(t, [0, 2.0], 0.5 + 0.6 * ss(cl((ch - 0.25) / 0.7)), 0.01, [(c[0] + e[0]) / 2, 0, (c[2] + e[2]) / 2], n * 0.7); this.poca.g.visible = n > 0; }
    // o Zn acende em brasa quando a voz diz "a mais baixa"
    (this.brasa.material as THREE.MeshBasicMaterial).opacity = plano === "s25" ? ramp(t, 35.62, 35.85) * (0.9 + 0.1 * Math.sin(t * 13)) : 0; (this.brilho.material as THREE.MeshBasicMaterial).opacity = plano === "s25" ? 0.22 * ramp(t, 35.0, 35.6) : 0; this.brilho.quaternion.copy(cam.quaternion);
  }
  luzes(): Luz[] { return []; }
  amb(_p: THREE.Vector3): THREE.Color { return new THREE.Color(1.04, 0.98, 0.9); }
  grade(): "day" | "golden" { return "golden"; }
}
