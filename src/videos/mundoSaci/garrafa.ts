// GARRAFA (noite, macro; 1 unidade ~ 20 cm). Câmera olha para -z (agente do cenário).
// PLANTA
//   mesa de tábua velha: tampo em y 0, x -4..4, z -1,0..1,8 (testeira grossa em z 1,8). Caneca de ágata em (1,42, 0,95), folha e palha soltas.
//   garrafa na origem: raio 0,42, corpo até 1,05, ombro até 1,3, gargalo raio 0,13 até 1,62; rolha 1,56–1,8.
//   menino (cartão do elenco) em (0, 0,05, 0), altura 0,9: o reflexo do vidro fica só nas beiradas (|x| > 0,3).
//   brasa: luz âmbar em (-0,12, 0,48, 0,16), nasce em 43,85 (no s39 tem um clarão próprio em cima dela, o ponto mais forte do quadro) e cresce no s40.
//   vidro: miolo quase invisível; ele se lê pelo contorno, pelo anel do fundo, pela boca e por dois reflexos finos.
//   s43: o sopro sai pela boca e sobe; some até 51,6 e no fim só caem folhas, sem nada na frente dos rostos.
//   atrás: rostos do Zé (-0,95) e do Tonho (1,0) em z -1,5 (elenco); parapeito da varanda em z -6, poste (-2,1), lampião fraco (1,9, 3,1, -5), noite pintada em z -16.
import * as THREE from "three";
import { ctex, jit } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { Luz, Mundo, cl, eo, mix, ramp } from "./contrato";
import { T } from "./trajetos";
import { Nuvem, PERFIL_GARRAFA, TAU, U, at, box, brilhoTex, cylG, folhaTex, haloTex, lamb, lampiao, latheG, madeira, mesh, nevoa, rnd, semTinta, vidroMat } from "./objetos";
import { Redemoinho } from "./vento";

const mancha = (g: CanvasRenderingContext2D, x: number, y: number, R: number, rgb: string, a: number) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); };
/** noite do sítio atrás da varanda */
const noiteTex = () => ctex("saciNoiteVaranda", 2048, 1536, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 1536); sk.addColorStop(0, "#101c56"); sk.addColorStop(0.5, "#33489e"); sk.addColorStop(0.72, "#6b7ccc"); sk.addColorStop(1, "#2a2f6c"); g.fillStyle = sk; g.fillRect(0, 0, 2048, 1536);
  for (let i = 0; i < 360; i++) { const s = U(r, 1.5, 4); g.fillStyle = `rgba(255,252,236,${U(r, 0.35, 1)})`; g.beginPath(); g.arc(r() * 2048, r() * 900, s, 0, TAU); g.fill(); }
  mancha(g, 830, 420, 420, "170,190,255", 0.4); mancha(g, 830, 420, 190, "225,235,255", 0.6); g.fillStyle = "#fbf6e0"; g.beginPath(); g.arc(830, 420, 92, 0, TAU); g.fill(); g.fillStyle = "rgba(190,184,170,0.4)"; for (const [x, y, s] of [[800, 395, 20], [856, 446, 15], [818, 458, 11]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  const serra = (y: number, amp: number, cor: string, f: number) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, 1536); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, y + Math.sin(x * 0.0031 + f) * amp + Math.sin(x * 0.012 + f * 2) * amp * 0.3); g.lineTo(2048, 1536); g.fill(); };
  serra(930, 60, "#4456ac", 1); serra(1010, 45, "#32428e", 3);
  for (let i = 0; i < 70; i++) { const x = r() * 2048, y = U(r, 1040, 1110), s = U(r, 34, 84); g.fillStyle = jit(r, "#223070", 0.14, 4, 0.1); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + U(r, -s, s) * 0.6, y - r() * s * 0.7, s * U(r, 0.5, 0.8), 0, TAU); g.fill(); } }
  g.fillStyle = "#1e2a66"; g.fillRect(0, 1090, 2048, 446);
});
const rolhaTex = () => ctex("saciRolha", 256, 256, (g, r) => { g.fillStyle = "#efc48a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.4 ? "rgba(150,96,52,0.5)" : "rgba(255,226,176,0.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, U(r, 2, 11), U(r, 1.5, 4), r() * 3, 0, TAU); g.fill(); } });
const reflexoTex = () => ctex("saciReflexo", 64, 256, (g) => { g.clearRect(0, 0, 64, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(0.12, "rgba(255,255,255,0.95)"); v.addColorStop(0.7, "rgba(255,255,255,0.6)"); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; g.beginPath(); g.roundRect(6, 4, 52, 248, 26); g.fill(); });
/** luz da brasa na mesa: poça âmbar com raios de vidro */
const caustTex = () => ctex("saciCaustica", 512, 512, (g, r) => { g.clearRect(0, 0, 512, 512); mancha(g, 256, 256, 250, "255,170,80", 0.75); mancha(g, 256, 256, 120, "255,214,140", 0.7); g.lineWidth = 16; for (const [R, o] of [[128, 0.35], [168, 0.18]]) { g.strokeStyle = `rgba(255,226,160,${o})`; g.beginPath(); g.ellipse(256, 256, R, R * 0.97, 0, 0, TAU); g.stroke(); } void r; });

export class Garrafa implements Mundo {
  root = new THREE.Group();
  private lua = new THREE.DirectionalLight("#9fb6ff", 1.9); private hemi = new THREE.HemisphereLight("#6f88ea", "#4a3a5c", 1.35);
  private pBrasa = new THREE.PointLight("#ff9a3c", 0, 0, 2); private pLamp = new THREE.PointLight("#ffa850", 10, 0, 2);
  private frente: THREE.ShaderMaterial; private halo: THREE.Mesh; private clarao: THREE.Mesh; private nucleo: THREE.Mesh; private caem: THREE.Mesh[] = []; private foco = new THREE.Group(); private ceu: THREE.MeshBasicMaterial; private caust: THREE.Mesh; private rolha = new THREE.Group(); private lp = lampiao(true); private vidros = new THREE.Group();
  private dentro = new Redemoinho({ folhas: 9, semente: 12, tipos: [0, 4], tamFolha: 0.8 }); private sopro = new Redemoinho({ folhas: 60, semente: 21, tipos: [0, 1, 4, 2] }); private po: Nuvem; private soltas: THREE.Mesh[] = [];
  private b = 0; private fr = 0;
  constructor() {
    const R = this.root; R.add(this.lua, this.lua.target, this.hemi, this.pBrasa, this.pLamp);
    this.lua.position.set(-5, 8, 6); this.lua.castShadow = true; this.lua.shadow.mapSize.set(1024, 1024); const sc = this.lua.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 1; sc.far = 24; this.lua.shadow.bias = -0.0006; this.lua.shadow.normalBias = 0.02;
    // ---- mesa: 5 tábuas compridas com frestas, testeira e pregos
    for (let k = 0; k < 5; k++) { const z = -0.72 + k * 0.56, t = mesh(box(8, 0.16, 0.545), madeira(["#a87a52", "#946844", "#b0845a", "#9c7048", "#a87a52"][k], 3, 0.32), 0.3 * Math.sin(k * 2.1), -0.08, z); R.add(t); for (const x of [-1.62, 1.72]) R.add(mesh(cylG(0.03, 0.03, 0.012, 10), lamb({ color: "#3c3440" }), x + 0.05 * Math.sin(k * 3), 0.004, z + 0.08 * Math.cos(k))); }
    R.add(mesh(box(8, 0.3, 0.09), madeira("#7c5638", 3, 0.4), 0, -0.25, 1.77), mesh(box(8, 3, 0.05), lamb({ color: "#231c34" }), 0, -1.9, 1.5, false));
    // ---- varanda: poste, parapeito de balaústre, viga e lampião fraco; noite pintada atrás
    { const m = madeira("#c9b8a4", 1, 2); for (const x of [-2.15, 3.4]) R.add(mesh(box(0.42, 11, 0.42), m, x, 1.4, -6)); R.add(mesh(box(6, 0.26, 0.34), m, -4.05, 0.86, -6), mesh(box(6, 0.26, 0.34), m, 4.15, 0.86, -6), mesh(box(14, 0.18, 0.26), m, 0, -2.6, -6), mesh(box(14, 0.6, 0.5), m, 0, 6.6, -6)); for (let k = 0; k < 22; k++) if (Math.abs(-5.2 + k * 0.5 - 0.05) > 0.8) /* vão livre atrás do menino: balaústre ali parecia uma segunda perna */ R.add(mesh(latheG([[0.05, -3.4], [0.07, -3.0], [0.13, -2.3], [0.06, -1.5], [0.09, -1.2], [0.06, 0]], 10), m, -5.2 + k * 0.5, 0.8, -6, false));
      R.add(mesh(new THREE.PlaneGeometry(40, 20).rotateX(-Math.PI / 2), lamb({ color: "#4a4a86" }), 0, -3.6, -14, false));
      this.ceu = new THREE.MeshBasicMaterial({ map: noiteTex(), toneMapped: false, fog: false }); const f = new THREE.Mesh(new THREE.PlaneGeometry(26, 19.5), this.ceu); f.position.set(1.0, 2.6, -16); f.layers.set(NOINK); R.add(f);
      this.lp.g.position.set(1.75, 4.2, -4.8); this.lp.g.scale.setScalar(4.2); R.add(this.lp.g); this.pLamp.position.set(1.75, 3.0, -4.0); }
    // ---- caneca de ágata, folhas e palha largadas na mesa
    { const c = new THREE.Group(), e = lamb({ color: "#eef0f4" }), a = lamb({ color: "#2f5fae" }); c.add(mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.36, 28, 1, true), lamb({ color: "#eef0f4", side: THREE.DoubleSide }), 0, 0.18, 0), mesh(cylG(0.19, 0.19, 0.02, 28), e, 0, 0.01, 0), mesh(new THREE.TorusGeometry(0.21, 0.014, 8, 30).rotateX(Math.PI / 2), a, 0, 0.36, 0)); const as = mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 18, Math.PI), e, 0.2, 0.18, 0); as.rotation.z = -Math.PI / 2; c.add(as); at(c, 1.22, 0, 1.0, -0.5); R.add(c); }
    for (let k = 0; k < 8; k++) { const tx = folhaTex([0, 3, 1, 1, 0, 3, 0, 1][k]), m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), lamb({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.12 })); m.position.set([-0.95, -0.66, 0.72, 0.9, -1.25, 0.6, -0.6, 1.1][k], 0.014 + k * 0.001, [0.62, 0.18, 0.55, 0.12, 0.1, -0.35, 0.45, -0.3][k]); m.scale.setScalar([1, 0.8, 0.85, 0.75, 1, 0.8, 0.7, 0.9][k]); m.rotation.set(-Math.PI / 2 + 0.1, 0, k * 1.9); m.layers.set(NOINK); this.soltas.push(m); R.add(m); }
    // ---- garrafa
    const V = this.vidros, geo = latheG(PERFIL_GARRAFA, 56); this.frente = vidroMat("#c8efe2", { base: 0.012, borda: 0.8, tinta: 0.9, pot: 4.2 }); this.frente.uniforms.uLuz.value.set(-0.12, 0.48, 0.16);
    const tras = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#4f8f8c", transparent: true, opacity: 0.03, side: THREE.BackSide, depthWrite: false, fog: false })); tras.renderOrder = 1.5; const fr = new THREE.Mesh(geo, this.frente); fr.renderOrder = 8; V.add(tras, fr);
    const ref = (rad: number, h: number, y: number, a: number, w: number, op: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 8, 1, true, a, w), new THREE.MeshBasicMaterial({ map: reflexoTex(), color: "#f2f8ff", transparent: true, opacity: op, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.position.y = y; m.renderOrder = 9; V.add(m); };
    ref(0.424, 0.8, 0.56, -1.2, 0.15, 0.8); ref(0.424, 0.5, 0.5, 1.12, 0.08, 0.5); ref(0.134, 0.17, 1.45, -0.95, 0.5, 0.8); // janela de luz nas beiradas
    const omb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 12, Math.PI * 1.12, 0.34, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: "#f2f8ff", transparent: true, opacity: 0.42, depthWrite: false, fog: false })); omb.position.y = 0.92; omb.renderOrder = 9; V.add(omb);
    for (const [y, rr, op] of [[0.035, 0.385, 0.55], [1.585, 0.158, 0.5]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.016, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#d8fff2", transparent: true, opacity: op, depthWrite: true, fog: false })); m.position.y = y; m.renderOrder = 7; V.add(m); }
    semTinta(V); R.add(V);
    this.rolha.add(mesh(cylG(0.135, 0.112, 0.24, 22), lamb({ map: rolhaTex(), emissive: "#ffffff", emissiveMap: rolhaTex(), emissiveIntensity: 0.22 }), 0, 0.12, 0)); R.add(this.rolha);
    const sm = new THREE.Mesh(new THREE.CircleGeometry(0.62, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: brilhoTex(), color: "#120c24", transparent: true, opacity: 0.6, depthWrite: false })); sm.position.y = 0.006; sm.layers.set(NOINK); R.add(sm);
    this.caust = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: caustTex(), color: "#ffb468", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); this.caust.position.y = 0.012; this.caust.layers.set(NOINK); R.add(this.caust);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex(), color: "#ff9a3c", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.halo.layers.set(NOINK); this.halo.renderOrder = 1.6; R.add(this.halo);
    this.clarao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex(), color: new THREE.Color(1.5, 0.5, 0.1), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.clarao.layers.set(NOINK); this.clarao.renderOrder = 6; R.add(this.clarao);
    this.nucleo = new THREE.Mesh(this.clarao.geometry, new THREE.MeshBasicMaterial({ map: haloTex(), color: new THREE.Color(5.2, 3.0, 1.15), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.nucleo.layers.set(NOINK); this.nucleo.renderOrder = 6.1; R.add(this.nucleo); // miolo da brasinha: pequeno e o ponto mais claro do quadro
    { // recorte invisível do vulto do s39 que só escreve profundidade, por último: mantém a silhueta e a brasa em foco (o cartão aceso não grava profundidade)
      const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }), cg = new THREE.CircleGeometry(1, 28); for (const [x, y, rx, ry] of [[0, 0.709, 0.128, 0.121], [0, 0.478, 0.135, 0.17], [-0.121, 0.478, 0.13, 0.13]]) { const m = new THREE.Mesh(cg, pm); m.position.set(x, y, 0.01); m.scale.set(rx, ry, 1); m.layers.set(NOINK); m.renderOrder = 60; this.foco.add(m); } R.add(this.foco); }
    { for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), lamb({ map: folhaTex([0, 1, 4][i % 3]), alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: folhaTex([0, 1, 4][i % 3]), emissiveIntensity: 0.3 })); m.layers.set(NOINK); this.caem.push(m); R.add(m); } }
    R.add(this.dentro.g, this.sopro.g); this.po = new Nuvem(R, 16, 6);
  }
  update(t: number, cam: THREE.Camera, plano: string) {
    nevoa(this.root, null); const escuro = plano === "s39"; this.ceu.color.setScalar(escuro ? 0.62 : 0.9); this.lp.ch!.update(t, cam, 2, escuro ? 0.45 : 0.75); this.pLamp.intensity = escuro ? 5 : 10; this.lp.g.rotation.z = 0.03 * Math.sin(t * 1.7);
    // brasa: nasce num sopro, respira, sobe no s40
    const nasce = ramp(t, T.acendeu, T.acendeu + 0.35), sobe = ramp(t, 45.5, 46.1), resp = 1 + 0.1 * Math.sin(t * 7) + 0.05 * Math.sin(t * 17), fim = 1 - 0.75 * ramp(t, T.poc, T.poc + 0.35); this.b = nasce * (0.72 + 0.28 * sobe) * resp * fim; const b = this.b;
    this.pBrasa.position.set(-0.12, 0.5, 0.2); this.pBrasa.intensity = 3.3 * b; (this.halo.material as THREE.MeshBasicMaterial).opacity = (escuro ? 0.36 : 0.1) * b; this.halo.position.set(-0.06, 0.52, -0.3); this.halo.scale.setScalar(escuro ? 1.35 : 1.9); this.halo.quaternion.copy(cam.quaternion); (this.caust.material as THREE.MeshBasicMaterial).opacity = 0.6 * b; this.caust.rotation.y = 0.03 * Math.sin(t * 1.3); this.frente.uniforms.uQuente.value = 0.9 * b;
    { const m = this.clarao.material as THREE.MeshBasicMaterial, pop = Math.exp(-Math.max(0, t - T.acendeu) * 5) * nasce, n = this.nucleo.material as THREE.MeshBasicMaterial; m.opacity = escuro ? (0.72 + 0.12 * Math.sin(t * 9)) * nasce : 0; n.opacity = escuro ? (0.88 + 0.12 * Math.sin(t * 13)) * nasce : 0; this.nucleo.visible = escuro && nasce > 0; this.nucleo.position.set(-0.121, 0.478, 0.045); this.nucleo.scale.setScalar(0.105 + 0.09 * pop); this.nucleo.quaternion.copy(cam.quaternion); this.clarao.visible = this.foco.visible = escuro && nasce > 0; this.clarao.position.set(-0.121, 0.478, 0.04); this.clarao.scale.setScalar(0.27 + 0.2 * pop); this.clarao.quaternion.copy(cam.quaternion); }
    // rolha e o sopro que escapa
    const d = t - T.poc; if (d < 0) { const tr = t > T.poc - 0.3 ? 0.03 * Math.sin(t * 90) * ((t - T.poc + 0.3) / 0.3) : 0; this.rolha.position.set(0, 1.56 + Math.max(0, tr) * 0.6, 0); this.rolha.rotation.z = tr; } else { this.rolha.position.set(0.55 * d, 1.56 + 4.6 * d - 3.2 * d * d, 0.35 * d); this.rolha.rotation.z = -d * 11; }
    { const some = ramp(t, 43.9, 44.6), volta = ramp(t, 50.6, 50.95), saia = plano === "s40" || plano === "s41"; /* s40–s41: o mesmo vento esconde as pernas até a fala */ this.dentro.update(t, cam, saia ? { x: 0, y: 0.05, z: 0.05, r: 0.1, alt: 0.36, f: 1 - ramp(t, 46.9, 47.15), giro: 1.3, afina: 1 } : t < T.poc ? { x: 0, y: 0.05, z: 0, r: plano === "s39" ? mix(0.13, 0.1, some) : 0.1, alt: plano === "s39" ? mix(0.95, 0.36, some) : 0.95, f: plano === "s39" ? mix(0.48, 0.8, some) : 0.28 * volta, giro: 1.1, afina: plano === "s39" ? 1 : 0 } : null); }
    // o sopro sai pela boca, sobe e some até 51,6: os rostos terminam limpos
    const kf = eo(d / 0.5), foge = ramp(d, 0.22, 0.66); this.sopro.update(t, cam, d > 0 && foge < 1 ? { x: 0.03 * Math.sin(t * 6), y: 1.62 + 1.1 * foge, z: 0, r: mix(0.09, 0.2, kf), alt: mix(0.25, 1.1, kf), f: Math.min(1, d / 0.06) * (1 - foge), giro: 1.8 } : null);
    this.po.inicio(); if (d > 0) for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, e = eo(d / 0.6); this.po.poe(Math.cos(a) * (0.1 + 0.26 * e), 1.68 + (0.2 + 0.7 * rnd(i)) * e, Math.sin(a) * (0.1 + 0.2 * e), 0.16 + 0.34 * e, 0.6 * (1 - cl(d / 0.42)), a, "#f6ead6", cam); } this.po.fim();
    // a mesa sente o sopro: folhas e palhas voam para fora
    this.soltas.forEach((m, i) => { m.userData.p ??= m.position.clone(); const p = m.userData.p as THREE.Vector3, q = d > 0.06 ? eo((d - 0.06) / 0.9) : 0; m.position.set(p.x * (1 + 0.9 * q), p.y + 0.16 * Math.sin(Math.PI * q) * rnd(i + 2), p.z + 0.25 * q); m.rotation.set(-Math.PI / 2 + 0.1 + 0.5 * Math.sin(Math.PI * q), 0, i * 1.9 + q * 4); });
    // folhas que o sopro levou caem devagar: nos vãos entre os rostos e o menino e nas beiradas
    this.caem.forEach((m, i) => { const q = d - 0.3 - 0.03 * i; m.visible = q > 0; if (q <= 0) return; const x = [-0.33, 0.3, -0.05, 0.42, -0.45, 0.12, -0.22, 0.24, 0.02][i]; m.position.set(x * (0.7 + 0.3 * cl(q * 2)) + 0.07 * Math.sin(t * 4 + i * 2), 2.35 - 0.15 * rnd(i) - (0.75 + 0.5 * rnd(i + 3)) * q, 0.35 - 0.3 * rnd(i + 1)); m.rotation.set(0.5 * Math.sin(t * 5 + i), 0.9 * Math.sin(t * 4 + i * 3), i + 1.2 * Math.sin(t * 3 + i)); });
    this.fr = (escuro ? 0.35 : 1) * ramp(t, 43.85, 44.3);
  }
  luzes(): Luz[] { return [{ p: new THREE.Vector3(0.1, 0.75, 0.5), col: new THREE.Color("#ffdcb0"), I: (this.fr < 0.5 ? 7 : 14) * this.b }, { p: new THREE.Vector3(0.9, 2.2, 1.6), col: new THREE.Color("#ffc890"), I: 4 }]; }
  amb() { const k = this.fr; return new THREE.Color(mix(0.36, 0.5, k), mix(0.41, 0.48, k), mix(0.72, 0.66, k)); }
  grade(): "day" | "golden" { return "golden"; }
}
