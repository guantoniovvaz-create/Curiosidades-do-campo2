// POMAR (agente do cenário): laranjal ao sol da tarde. Contrato em ROTEIRO.md; medidas do barril e caminhos em trajetos.ts.
// PLANTA (m, câmera olha para -z):
//   clareira de terra batida: x -2,3..2,3, z -3..5 · BARRIL (0,0,0) · laranjeira herói PE (-1,15, -1,5), folha em FOLHA (-0,62, 1,42, -0,95)
//   livre para gente e câmera: x -1,9..1,9, z -1,1..4,5 (menos barril, carroças no s06 e baldes de 20,0 a 26,4)
//   carroças do s06 em (-1,1, 0,6), (0,2, -0,2), (1,4, -1,0); no s05 a terceira aparece cheia em (1,25, -1,9) · monte de adubo do s05 no pé da laranjeira (-0,72, -1,05)
//   baldes no chão, na frente do barril: x -0,9..0,7, z 0,2..1,4 · caminhão-pipa: faixa de terra em z -4,2 · árvores dos lados em x ±3,6
//   fileiras: x ±1,65, ±4,9, ±8,1…, de z -6,4 até o alto do morro (z -75) · casa (-6,5, -40) · celeiro (8, -46) · serra atrás
//   s38: o barril consertado vai para (0,5, 0, -2,35), atrás das pessoas, transbordando
// saude(t) troca tudo: folha, fruta, capim, luz (dourada no fim).
import * as THREE from "three";
import { barn, cottage } from "../formigas/props";
import { Fo, NOINK, Paisagem, Pancada, Pt, TAU, VENTO, ao, bolota, box, capim, chaoG, chaoMat, cylG, folhaG, folhaMat, folhaTex2, folhas, gramaTex, instancia, lamb, mesh, rnd, sois, terraTex } from "./cen_base";
import { Barril } from "./cen_barril";
import { Baldes, Carroca, JatoMang, Pipa, monte, pa } from "./cen_coisas";
import { Arv, FolhaHeroi, Laranjal, Laranjeira } from "./cen_laranjal";
import { Luz, Mundo, V3, cl, mix, ramp, ss } from "./contrato";
import { FOLHA, PE, T, saude } from "./trajetos";

const altura = (x: number, z: number) => { const d = Math.max(0, -z - 5.2); return 0.052 * d + 0.0013 * d * d + 0.22 * Math.sin(x * 0.17 + 1) * cl(d / 14) * (1 + d * 0.02); };
/** 0 = terra, 1 = capim */
const mascara = (x: number, z: number) => { const c = Math.hypot(x / 2.7, (z - 1.0) / 4.4), cla = ss(cl((c - 0.86) / 0.32)); const pipa = ss(cl((Math.abs(z + 4.2) - 0.75) / 0.6)); const col = Math.abs((((x - 1.65) % 3.25) + 3.25) % 3.25 - 1.625); const fila = z < -5 ? mix(1, ss(cl((1.45 - col) / 0.6)) * 0.95 + 0.05, cl((-z - 5) / 1.5)) : 1; return cla * mix(0.12, 1, pipa) * mix(0.25, 1, fila); };
const CARROS: [V3, number, string, number][] = [[[-1.1, 0, 0.6], T.tres, "#d8a468", 0.12], [[0.2, 0, -0.2], T.carrocas, "#c8925a", -0.10], [[1.4, 0, -1.0], T.adubo, "#e0b074", 0.16]];

export class Pomar implements Mundo {
  root = new THREE.Group(); private pais = new Paisagem(); private luz; private barril = new Barril(); private heroi: [Laranjeira, Laranjeira]; private lar: Laranjal; private folha = new FolhaHeroi(true); private folhaV: THREE.Group; private carros: Carroca[] = []; private monte: THREE.Group; private monte0: THREE.Object3D; private baldes = new Baldes(); private pipa: Pipa; private jato = new JatoMang(); private po = new Pancada(8, "#e6bf90"); private po2 = new Pancada(7, "#f3dcd6"); private chao; private cap: THREE.Object3D[] = []; private caidas: THREE.InstancedMesh; private noChao: THREE.Object3D; private frente: { g: THREE.Group; s: string[] }[] = []; private est = -1; private hor: "day" | "golden" = "day";
  constructor() {
    const R = this.root; this.luz = sois(R, "#ffe6b8", 3.0, "#d6e6ff", "#b09058", 1.7); R.add(this.pais.g);
    // chão
    this.chao = chaoMat(terraTex(), gramaTex()); { const m = new THREE.Mesh(chaoG(9, 92, 15, 130, altura, mascara, 64, 84), this.chao.m); m.receiveShadow = true; R.add(m); }
    // laranjal
    const l: Arv[] = [[-3.6, -2.9, 1.06], [3.75, -2.6, 1.06], [-4.1, 0.4, 1.1], [4.2, 0.6, 1.1], [-2.6, -5.9, 0.98]]; for (let i = -9; i < 9; i++) for (let j = 0; j < 25; j++) { const x = 1.65 + i * 3.25 + 0.25 * (rnd(i * 7 + j) - 0.5), z = -6.5 - j * 2.75 - 0.3 * rnd(i + j * 3); if (Math.abs(x) > 4.5 - z * 0.36) continue; if (Math.hypot(x + 6.2, (z + 40) * 0.8) < 6 || Math.hypot(x - 8, (z + 46) * 0.8) < 6.6) continue; if (i === -1 && j === 0) continue; l.push([x, z, 0.92 + 0.22 * rnd(i * 3 + j * 5)]); } this.lar = new Laranjal(l, altura); R.add(this.lar.g);
    const livre = (p: THREE.Vector3) => { const x = p.x + PE[0] - FOLHA[0], y = p.y - FOLHA[1], z = p.z + PE[2] - FOLHA[2]; const wx = p.x + PE[0], wz = p.z + PE[2]; return (Math.abs(x) < 0.27 && Math.abs(y) < 0.23 && z > -0.16) || gente(wx, p.y, wz); }, gente = (x: number, y: number, z: number) => x > -0.70 + 0.35 * cl((-z - 1.0) / 0.6) && z > -1.45 && y > 0.9;
    this.heroi = [new Laranjeira(true, { sem: 2, livre }), new Laranjeira(false, { sem: 2, livre: (p) => gente(p.x + PE[0], p.y, p.z + PE[2]) })]; for (const h of this.heroi) { h.g.position.set(...PE); R.add(h.g); } R.add(this.folha.g); { const a = ao(0.75, 0.6); a.position.set(PE[0], 0.012, PE[2]); R.add(a); }
    this.folhaV = new THREE.Group(); R.add(this.folhaV);
    // casa e celeiro lá no alto
    const casa = cottage({ w: 6, d: 4.4, h: 2.6, wall: "#fdf0d4", trim: "#ffffff", roof: "#c9543a", shutter: "#2f86c8", door: "#2f86c8", porch: true, chimney: true }), cel = barn("#c8402f"); casa.position.set(-6.2, altura(-6.2, -40) - 0.1, -40); casa.rotation.y = 0.35; cel.position.set(8, altura(8, -46) - 0.15, -46); cel.rotation.y = 0.8 - Math.PI * 0.35; cel.scale.setScalar(1.15); R.add(casa, cel);
    // capim em volta da clareira e nos corredores, pedrinhas
    const cor = ["#c8c858", "#a8b848", "#dcd46c", "#94a83c", "#e8dc84"], corV = ["#8fd04a", "#6cb63c", "#a8dc5a", "#57a034", "#c2e468"], A: Pt[] = [], B: Pt[] = []; for (let i = 0; i < 620; i++) { const z = i < 330 ? 3.8 - 8.2 * rnd(i + 0.2) : -4.9 - 13 * Math.pow(rnd(i + 5.4), 1.4), x = i < 330 ? (rnd(i + 0.5) - 0.5) * 9.4 : (rnd(i + 5.2) - 0.5) * (7 - z * 0.7), k = mascara(x, z); if (k < 0.35 + 0.4 * rnd(i + 0.9)) continue; const s = (0.10 + 0.13 * rnd(i + 0.6)) * (1 - Math.min(0, z + 4) * 0.03), p: Pt = { p: [x, altura(x, z) - 0.01, z], s: [s * 1.3, s * (0.9 + 0.5 * rnd(i)), s * 1.3], ry: rnd(i) * 6 }; A.push({ ...p, cor: cor[i % 5] }); B.push({ ...p, cor: corV[i % 5] }); } this.cap = [capim(A), capim(B)]; R.add(...this.cap);
    { const ps: Pt[] = []; for (let i = 0; i < 90; i++) { const a = rnd(i + 0.3) * TAU, d = 0.75 + 2.4 * rnd(i + 0.7), x = Math.cos(a) * d, z = 0.8 + Math.sin(a) * d * 1.3, s = 0.012 + 0.03 * Math.pow(rnd(i + 0.1), 3); ps.push({ p: [x, s * 0.25, z], s: [s * 1.3, s * 0.8, s], ry: i, cor: ["#e8c8a0", "#c09068", "#d8b894", "#b88a6c"][i % 4] }); } R.add(instancia(bolota(4, 0.4, 1), lamb({}), ps)); }
    // folha amarela caída no chão (só enquanto o pomar passa fome)
    { const f: Fo[] = []; for (let i = 0; i < 74; i++) { const a = rnd(i + 0.31) * TAU, d = 1.7 * Math.pow(rnd(i + 0.77), 0.7), x = PE[0] + Math.cos(a) * d * 1.2, z = PE[2] + 0.35 + Math.sin(a) * d; if (Math.hypot(x, z) < 0.55) continue; f.push({ p: [x, 0.012 + 0.012 * rnd(i), z], d: new THREE.Vector3(Math.cos(i * 2.4), 0.05, Math.sin(i * 2.4)), n: new THREE.Vector3((rnd(i) - 0.5) * 0.5, 1, (rnd(i + 2) - 0.5) * 0.5), s: 0.12 + 0.05 * rnd(i + 5), cor: new THREE.Color(0.98 - 0.25 * rnd(i + 9), 0.86 - 0.22 * rnd(i + 9), 0.8 - 0.3 * rnd(i + 9)) }); } this.noChao = folhas(f, folhaMat(folhaTex2(true, 1), 0, 0.06), folhaG(4, 0.3, 0.1)); R.add(this.noChao); }
    { const f: Fo[] = Array.from({ length: 7 }, () => ({ p: [0, 0, 0] as V3, d: new THREE.Vector3(1, 0, 0), n: new THREE.Vector3(0, 0, 1), s: 0.001, cor: new THREE.Color(1, 1, 1) })); this.caidas = folhas(f, folhaMat(folhaTex2(true, 0), 0), folhaG(4, 0.3, 0.2)); R.add(this.caidas); }
    // adubo do s05 e carroças do s06
    this.monte = new THREE.Group(); { const m = monte(0.40, 0.30, 5); this.monte0 = m; this.monte.add(m); const p = pa(); void p; } this.monte.position.set(-0.72, 0, -1.05); R.add(this.monte);
    for (const [p, , c, ry] of CARROS) { const k = new Carroca(c, p[0] + 2); k.g.position.set(...p); k.g.rotation.y = ry; this.carros.push(k); R.add(k.g); }
    this.pipa = new Pipa(R); R.add(this.barril.corpo, this.barril.mundo, this.baldes.g, this.jato.g, this.po.g, this.po2.g);
    // ramo de laranjeira bem perto da câmera, no alto, fora de foco (três distâncias). Fica preso no mundo, no lugar calculado pela câmera do plano
    const ramo = (doente: boolean, sem: number) => { const g = new THREE.Group(), f: Fo[] = []; for (let i = 0; i < 26; i++) { const q = i / 26, x = 0.02 + 0.30 * q, y = -0.02 - 0.09 * q * q + 0.02 * (rnd(i + sem) - 0.5), a = (i % 2 ? 1 : -1) * (0.7 + 0.5 * rnd(i + sem * 2)) - 0.4; const k = 0.75 + 0.3 * rnd(i); f.push({ p: [x, y, 0.03 * (rnd(i + 3) - 0.5)], d: new THREE.Vector3(Math.cos(a), Math.sin(a), 0.4 * (rnd(i + 7) - 0.5)), n: new THREE.Vector3(0.2 * (rnd(i) - 0.5), 0.5, 1), s: 0.085 + 0.03 * rnd(i + 1), cor: new THREE.Color(k, k, k * 0.95) }); } const im = folhas(f, folhaMat(folhaTex2(doente, 0), 0.004), folhaG(4)); im.castShadow = false; g.add(im); const c = mesh(cylG(0.004, 0.008, 0.36, 6), lamb({ color: "#7a6a44" }), 0.16, -0.035, 0, false); c.rotation.z = Math.PI / 2 - 0.22; c.layers.set(NOINK); g.add(c); if (!doente) for (const [x, y] of [[0.12, -0.10], [0.20, -0.13]]) { const o = mesh(new THREE.SphereGeometry(0.036, 16, 12), new THREE.MeshPhongMaterial({ color: "#ff8c1a", specular: "#604820", shininess: 30 }), x, y, 0.02, false); o.layers.set(NOINK); g.add(o); } return g; };
    this.frente = [{ g: ramo(true, 1), s: ["s01", "s08", "s16", "s18", "s19"] }, { g: ramo(false, 2), s: ["s37", "s38"] }]; for (const f of this.frente) R.add(f.g);
    void box; void this.folhaV;
  }
  /** troca o pomar de doente para sadio */
  private look(v: boolean) {
    const e = v ? 1 : 0; if (e === this.est) return; this.est = e; const P = this.pais; this.heroi[0].g.visible = !v; this.heroi[1].g.visible = v; this.lar.saude(v); this.cap[0].visible = !v; this.cap[1].visible = v; this.noChao.visible = !v; this.chao.tom.set(v ? "#cdf08a" : "#f4e08a"); this.chao.terra.set(v ? "#f4dcc0" : "#fff0dc"); this.barril.mata(v ? "#2f7a34" : "#a8a63a");
    if (v) { P.ceu.look({ top: "#2f8ee8", hor: "#cdeafa", low: "#e8d49c", sol: [-0.42, 0.20, -0.86], solCor: "#ffc050", solK: 0.55 }); P.S[0].cor("#4f9a48", "#b8d47c"); P.S[1].cor("#5c9a86", "#d8dca8"); P.S[2].cor("#7c98cc", "#f4dcb4"); P.nuvem("#fff8ea"); this.luz.sol.color.set("#ffdc9c"); this.luz.sol.intensity = 3.1; this.luz.hemi.color.set("#e0e8ff"); this.luz.hemi.groundColor.set("#a89a58"); this.luz.hemi.intensity = 1.7; this.root.userData.fog = new THREE.FogExp2("#ffe6b0", 0.0052); this.hor = "day"; }
    else { P.ceu.look({ top: "#2f8ee8", hor: "#c4e8fb", low: "#e4dcc0", sol: [-0.42, 0.20, -0.86], solCor: "#ffc860", solK: 0.42 }); P.S[0].cor("#a8a850", "#e4d890"); P.S[1].cor("#8aa07c", "#e8dcb0"); P.S[2].cor("#8ea4cc", "#f8e4c4"); P.nuvem("#fffaf0"); this.luz.sol.color.set("#ffe4b4"); this.luz.sol.intensity = 3.0; this.luz.hemi.color.set("#dce8ff"); this.luz.hemi.groundColor.set("#b89458"); this.luz.hemi.intensity = 1.7; this.root.userData.fog = new THREE.FogExp2("#ffe9bc", 0.0058); this.hor = "day"; }
  }
  update(t: number, cam: THREE.Camera, plano: string): void {
    VENTO.value = t; this.look(saude(t) > 0.5); this.pais.update(t); this.barril.update(t, plano); this.baldes.update(t); this.pipa.update(t, cam); this.jato.update(t);
    // folha herói: grande no s07; some quando o doutor arranca (27,1)
    this.folha.g.visible = saude(t) < 0.5; this.folha.update(t, plano === "s07", t < 27.1, plano === "s21" ? ss(cl((t - 26.85) / 0.25)) : 0);
    // folhas caindo no s02 (e uma ou outra depois)
    { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), L: [number, number, number, number][] = [[1.55, -0.62, 1.52, -0.62], [1.75, -1.32, 1.62, -0.72], [1.2, -0.92, 1.9, -0.6], [2.0, -0.78, 1.3, -0.7], [4.9, -0.5, 1.7, -0.8], [26.95, -0.9, 1.5, -0.7], [27.15, -0.4, 1.25, -0.85]]; L.forEach(([t0, x, y, z], i) => { const d = t - t0, viva = d > 0 && d < 2.4 && plano !== "s01" && plano !== "s03", Y = y - 0.62 * d - 0.05 * Math.sin(d * 7); M.compose(new THREE.Vector3(x + 0.16 * Math.sin(d * 4.2 + i) + 0.06 * d, Math.max(0.02, Y), z + 0.08 * Math.cos(d * 3.4 + i)), q.setFromEuler(e.set(0.5 * Math.sin(d * 5 + i), 0.7 * Math.sin(d * 3 + i * 2), -0.6 + 1.1 * Math.sin(d * 4.2 + i + 0.8))), new THREE.Vector3().setScalar(viva ? 0.17 : 0.0001)); this.caidas.setMatrixAt(i, M); }); this.caidas.instanceMatrix.needsUpdate = true; }
    // s05: monte cresce a cada pá; s06: carroças viram
    const s5 = plano === "s05", s6 = plano === "s06"; this.monte.visible = s5 || s6; { const k = 0.72 + 0.14 * ramp(t, 4.85, 4.95) + 0.14 * ramp(t, 5.45, 5.55); this.monte0.scale.set(0.8 + 0.2 * k, k, 0.8 + 0.2 * k); } if (s5) { const d = t < 5.45 ? t - 4.88 : t - 5.48; this.po2.update(cam, [-0.72, 0.18, -1.0], d, 0.34, 0.6, 0.5); } else this.po2.g.visible = false;
    this.carros.forEach((c, i) => { const [p, t0] = CARROS[i]; c.g.visible = s6 || (s5 && i === 2); if (s5 && i === 2) c.g.position.set(1.15, 0, -2.0); else c.g.position.set(...p); if (c.g.visible) c.update(t, cam, t0); });
    this.po.update(cam, [0, 0.03, 0.2], plano === "s08" ? t - 10.78 : -1, 0.7, 0.8, 0.7);
    // ramo de perto
    for (const f of this.frente) { f.g.visible = f.s.includes(plano); if (!f.g.visible) continue; const pc = cam as THREE.PerspectiveCamera, h = Math.tan(THREE.MathUtils.degToRad(pc.fov / 2)) * 0.8, w = h * 0.5625, dir = plano === "s18" || plano === "s19" || plano === "s37" ? 1 : -1; f.g.position.set(dir * (w + 0.03), h * 1.0 + 0.006, -0.8).applyMatrix4(cam.matrixWorld); f.g.quaternion.copy(cam.quaternion); f.g.scale.set(-dir * 0.72, 0.72, 0.72); f.g.rotateZ(dir * 0.05 * Math.sin(t * 1.7)); }
    if (plano === "s38" && this.hor !== "golden") this.hor = "golden"; else if (plano !== "s38") this.hor = "day";
  }
  luzes(): Luz[] { return []; }
  amb(p: THREE.Vector3): THREE.Color { void p; return this.est === 1 ? new THREE.Color(1.05, 1.0, 0.92) : new THREE.Color(1.04, 1.0, 0.94); }
  grade(): "day" | "golden" { return this.hor; }
}
