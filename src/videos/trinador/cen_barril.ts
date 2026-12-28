// O BARRIL (ator principal, agente do cenário): 11 tábuas de carvalho com veio, dois arcos de ferro, uma tábua quebrada em ANG (à direita, para a frente).
// PLANTA (m): base em (0,0,0), boca em y 1,10 (raio 0,36), barriga 0,44 no meio; tábua curta com a ponta lascada em y ~0,48; arcos em y 0,20 e 0,90 (o de cima cruza o vão).
//   rola(t): vem deitado, boca virada para a câmera, e fica de pé entre 10,56 e 10,80 · tomba(t): cai para a direita e 30° para trás (assim o Tonho, em x 0,95 z -0,1, fica NA FRENTE dele)
//   s38: vai para LUGAR38, atrás das pessoas, cheio até a boca e transbordando.
import * as THREE from "three";
import { CARVALHO, N_RIPA, PINHO, TAU, ao, box, cylG, ferroTex, lamb, mergeGeometries, mesh, ripaTex, rnd } from "./cen_base";
import { Agua, Escorre, Espuma, Jorro, Pingos, Poca } from "./cen_jorro";
import { V3, cl, mix, ramp, ss } from "./contrato";
import { ALTO, ANG, CURTA, R_BARRIGA, R_BOCA, conserto, jato, nivel, poca, rola, temBarril, tomba, vaza } from "./trajetos";

export const LUGAR38: V3 = [0.5, 0, -2.35];
export const raio = (y: number) => R_BOCA + (R_BARRIGA - R_BOCA) * (1 - Math.pow((y / ALTO - 0.5) * 2, 2));
const N = 11, MEIA = Math.PI / N, ESP = 0.032;

export type RipaO = { /** ângulo do meio e meia abertura (rad) */ a: number; meia: number; y0: number; topo: (u: number) => number; r: (y: number) => number; esp: number; /** coluna da textura e quanto a tábua mede na textura */ col: number; vEsc: number; nu?: number; nv?: number; /** nada de quina arredondada */ reta?: boolean; sombra?: number; /** quina chanfrada (m) */ q?: number };
/** uma tábua: casca (fora, lados e dentro) e o corte de cima (madeira clara) */
export const ripa = (o: RipaO) => {
  const us = o.nu ? Array.from({ length: o.nu + 1 }, (_, i) => i / o.nu!) : [0, 0.03, 0.1, 0.3, 0.5, 0.7, 0.9, 0.97, 1], nv = o.nv ?? 14, q = o.q ?? 0.007, bev = (u: number) => { const e = Math.min(u, 1 - u); return e < 0.001 ? -q : e < 0.035 ? -q * 0.35 : q * 0.3 * Math.min(1, e * 4); };
  const monta = (f: (i: number, j: number) => { p: V3; t: [number, number]; c: number }, nx: number, ny: number) => { const P: number[] = [], T: number[] = [], C: number[] = [], I: number[] = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = f(i, j); P.push(...v.p); T.push(...v.t); C.push(v.c, v.c, v.c); if (i < nx && j < ny) { const b = j * (nx + 1) + i; I.push(b, b + 1, b + nx + 2, b, b + nx + 2, b + nx + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const pt = (u: number, y: number, dr: number): V3 => { const a = o.a + (u - 0.5) * 2 * o.meia, r = o.r(y) + dr; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, yy = (u: number, v: number) => o.y0 + (o.topo(u) - o.y0) * v, tx = (u: number, y: number): [number, number] => [(o.col + 0.004 + 0.992 * u) / N_RIPA, y / o.vEsc];
  const pe = (y: number) => 1 - (o.sombra ?? 0.38) * Math.exp(-Math.max(0, y) / 0.07);
  const fora = monta((i, j) => { const u = us[i], y = yy(u, j / nv); return { p: pt(u, y, bev(u)), t: tx(u, y), c: pe(y) }; }, us.length - 1, nv);
  const dentro = monta((i, j) => { const u = 1 - i / 4, y = yy(u, j / nv); return { p: pt(u, y, -o.esp), t: tx(u, y), c: 0.46 }; }, 4, nv);
  const lado = (u: number) => monta((i, j) => { const y = yy(u, j / nv); return { p: pt(u, y, (u ? 1 - i : i) ? bev(u) : -o.esp), t: tx(u ? 0.95 - 0.1 * i : 0.05 + 0.1 * i, y), c: 0.5 }; }, 1, nv);
  const corte = monta((i, j) => { const u = us[i], y = o.topo(u); return { p: pt(u, y, j ? -o.esp : bev(u)), t: [0.02 + 0.3 * u, 0.1 + 0.2 * j], c: j ? 0.8 : 1 }; }, us.length - 1, 1);
  return { casca: mergeGeometries([fora, dentro, lado(0), lado(1)])!, corte };
};
/** ponta lascada da tábua curta */
const LASCA = [[0, 0.05], [0.05, 0.075], [0.1, 0.012], [0.16, -0.012], [0.22, 0.045], [0.27, 0.085], [0.31, 0.02], [0.38, -0.022], [0.46, -0.008], [0.52, -0.034], [0.6, -0.02], [0.66, 0.03], [0.71, 0.062], [0.75, 0.004], [0.82, -0.014], [0.88, 0.036], [0.93, 0.095], [0.97, 0.05], [1, 0.07]];
const lasca = (u: number) => { for (let i = 0; i < LASCA.length - 1; i++) { const [a, b] = LASCA[i], [c, d] = LASCA[i + 1]; if (u <= c) return CURTA + mix(b, d, (u - a) / (c - a)); } return CURTA; };
/** arco de ferro: faixa que acompanha a barriga; `folga` = quanto fica por fora da madeira */
export const arcoG = (y: number, h: number, r: (y: number) => number, folga = 0.002, esp = 0.013, n = 72) => { const p = [[r(y - h / 2) - 0.004, y - h / 2], [r(y - h / 2) + folga + esp * 0.8, y - h / 2 + 0.0015], [r(y - h / 4) + folga + esp, y - h / 4], [r(y + h / 4) + folga + esp, y + h / 4], [r(y + h / 2) + folga + esp * 0.8, y + h / 2 - 0.0015], [r(y + h / 2) - 0.004, y + h / 2]]; const g = new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 4); return g; };
export const ferroMat = () => new THREE.MeshPhongMaterial({ map: ferroTex(), specular: "#8a94a8", shininess: 26, side: THREE.DoubleSide });

export class Barril {
  /** barril (gira, rola e tomba) e o que fica no mundo (jorro, gotas, poça) */
  corpo = new THREE.Group(); mundo = new THREE.Group();
  private curta = new THREE.Group(); private arcoC = new THREE.Group(); private nova = new THREE.Group(); private molhada: THREE.MeshLambertMaterial; private ag = new Agua(); private jorro = new Jorro(); private onda = new Jorro(); private pingos = new Pingos(230); private pingosB = new Pingos(190, 50); private esp = new Espuma(84); private espB = new Espuma(70, 40); private som = ao(0.60, 0.56); private poca = new Poca(); private poca2 = new Poca(3); private esc: Escorre; private lip = new THREE.Vector3(); private corda: THREE.Object3D;
  constructor() {
    const tM = ripaTex("carv", CARVALHO), mad = lamb({ map: tM, vertexColors: true }), clara = lamb({ map: tM, vertexColors: true, color: "#ffe9c4" }), G = this.corpo, cs: THREE.BufferGeometry[] = [], ct: THREE.BufferGeometry[] = [];
    for (let k = 1; k < N; k++) { const r = ripa({ a: ANG + k * 2 * MEIA, meia: MEIA * 0.985, y0: 0, topo: () => ALTO, r: raio, esp: ESP, col: (k * 5 + 1) % 6, vEsc: 1.12 }); cs.push(r.casca); ct.push(r.corte); }
    G.add(mesh(mergeGeometries(cs)!, mad), mesh(mergeGeometries(ct)!, clara));
    // a tábua quebrada: madeira escura de molhada embaixo, ponta clara e lascada
    this.molhada = lamb({ map: tM, vertexColors: true }); { const r = ripa({ a: ANG, meia: MEIA * 0.985, y0: 0, topo: lasca, r: raio, esp: ESP, col: 3, vEsc: 1.12, nu: 36, nv: 16 }), c = r.casca.attributes.color, p = r.casca.attributes.position; for (let i = 0; i < c.count; i++) { const k = ss(cl((p.getY(i) - CURTA + 0.075) / 0.05)) * (c.getX(i) > 0.55 ? 1 : 0.6); c.setXYZ(i, mix(c.getX(i), 1.75, k), mix(c.getY(i), 1.62, k), mix(c.getZ(i), 1.35, k)); }
      const fresca = lamb({ color: "#ffdf9e", emissive: "#a8742c", emissiveIntensity: 0.25 }); this.curta.add(mesh(r.casca, this.molhada), mesh(r.corte, fresca));
      for (const [u, h, w, inc] of [[0.03, 0.10, 0.012, -0.1], [0.27, 0.075, 0.012, 0.12], [0.7, 0.07, 0.011, -0.16], [0.93, 0.12, 0.014, 0.08], [0.5, 0.045, 0.009, 0.3], [0.14, 0.05, 0.008, -0.25]]) { const a = ANG + (u - 0.5) * 2 * MEIA * 0.97, y = lasca(u) - 0.012, R = raio(CURTA) - ESP * 0.45, m = mesh(new THREE.ConeGeometry(w, h, 4), fresca, Math.sin(a) * R, y + h / 2, Math.cos(a) * R); m.rotation.set(0, a, inc); m.scale.z = 0.55; this.curta.add(m); }
      // rachadura escura que desce da ponta
      const rac = new THREE.Shape(); rac.moveTo(-0.006, 0); rac.lineTo(0.007, 0); rac.lineTo(0.002, -0.09); rac.lineTo(0.006, -0.17); rac.lineTo(-0.002, -0.1); rac.closePath(); { const a = ANG + 0.03, m = new THREE.Mesh(new THREE.ShapeGeometry(rac), lamb({ color: "#3a1c0c" })); m.position.set(Math.sin(a) * (raio(0.44) + 0.004), CURTA - 0.022, Math.cos(a) * (raio(0.44) + 0.004)); m.rotation.y = a; m.layers.set(3); this.curta.add(m); } } G.add(this.curta);
    // tábua nova de pinho, por fora do toco, atrás dos arcos
    { const r = ripa({ a: ANG, meia: MEIA * 0.97, y0: 0, topo: () => ALTO, r: (y) => raio(y) + (y > 0.74 ? -0.003 : 0.004), esp: ESP * 0.6, col: 1, vEsc: 1.12 }), tP = ripaTex("pinho", PINHO, 0); this.nova.add(mesh(r.casca, lamb({ map: tP, vertexColors: true })), mesh(r.corte, lamb({ color: "#fff0c8" }))); for (const y of [0.31, 0.62]) for (const s of [-0.06, 0.06]) { const a = ANG + s * 1.4, m = mesh(new THREE.SphereGeometry(0.0085, 8, 6), ferroMat(), Math.sin(a) * (raio(y) + 0.008), y, Math.cos(a) * (raio(y) + 0.008), false); this.nova.add(m); } } G.add(this.nova);
    for (const y of [0.2, 0.9]) { const AR = new THREE.Group(); G.add(AR); if (y > 0.5) this.arcoC = AR; AR.add(mesh(arcoG(y, 0.062, raio, 0.004), ferroMat())); for (const a of [ANG - 1.05, ANG - 0.95, ANG + 2.4]) AR.add(mesh(new THREE.SphereGeometry(0.0125, 9, 7), ferroMat(), Math.sin(a) * (raio(y) + 0.017), y, Math.cos(a) * (raio(y) + 0.017), false)); }
    G.add(mesh(cylG(raio(0.05) - ESP, raio(0.05) - ESP, 0.03, 30), lamb({ color: "#5a3a22" }), 0, 0.045, 0)); void box; void rnd;
    this.esc = new Escorre((y) => raio(y) + 0.021, 0.015, ALTO + 0.004); G.add(this.ag.m, this.esc.m);
    this.mundo.add(this.poca.g, this.poca2.g, this.jorro.g, this.onda.g, this.pingos.im, this.pingosB.im, this.esp.g, this.espB.g, this.som); this.corda = this.mundo;
  }
  mata(cor: string) { this.poca.mata(cor); this.poca2.mata(cor); }
  update(t: number, plano: string) {
    const G = this.corpo, no38 = plano === "s38", V = temBarril(t); G.visible = V && !no38; /* no fim o barril já tombou: não volta a ficar em pé */ this.mundo.visible = V || t < 4.38; void this.corda;
    // ---- pose
    G.position.set(0, 0, 0); G.rotation.set(0, 0, 0); const K = vaza(t), J = jato(t), an = tomba(t);
    if (no38) G.position.set(...LUGAR38);
    else if (t >= 9.3 && t < 10.8) { const r = rola(t), fim = rola(10.8).giro, k = ss(cl((t - 10.56) / 0.24)), q = (Math.PI / 2) * (1 - k); G.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), fim - r.giro)); G.position.set(r.x, R_BARRIGA * Math.sin(q) * (1 + 0.12 * Math.sin(k * Math.PI)) + 0.012 * Math.abs(Math.sin(t * 17)) * (1 - k), -(ALTO / 2) * Math.sin(q)); }
    else if (t >= 10.8 && t < 11.5) { const d = t - 10.8; G.rotation.z = 0.05 * Math.exp(-d * 8) * Math.sin(d * 34); G.position.y = 0.02 * Math.exp(-d * 10) * Math.abs(Math.sin(d * 26)); }
    else if (an > 0) { const f = new THREE.Vector3(Math.cos(Math.PI / 6), 0, -Math.sin(Math.PI / 6)), p = f.clone().multiplyScalar(R_BOCA); G.quaternion.setFromAxisAngle(new THREE.Vector3(f.z, 0, -f.x), an); G.position.copy(p).sub(p.clone().applyQuaternion(G.quaternion)); let mn = 9; for (let y = 0; y <= ALTO; y += 0.05) mn = Math.min(mn, y * Math.cos(an) - raio(y) * Math.sin(an)); G.position.y = -mn; /* a barriga encosta no chão */ }
    else if (J > 0) { G.rotation.set(0.012 * J * Math.sin(t * 71), 0, 0.014 * J * Math.sin(t * 59 + 1)); G.position.set(0.006 * J * Math.sin(t * 83), 0.004 * J * Math.abs(Math.sin(t * 65)), 0); }
    else for (const a of [51.56, 51.97]) { const d = t - a; if (d > 0 && d < 0.4) { G.rotation.z = 0.022 * Math.exp(-d * 11) * Math.sin(d * 60); G.scale.y = 1; } }
    G.updateMatrixWorld(); this.som.visible = V && !no38 && (an < 0.05 || an > 1.0); this.som.scale.set(an > 1 ? 1.25 : 1, 1, 1); this.som.rotation.y = an > 1 ? Math.PI / 6 : 0; this.som.position.set(G.position.x, 0.013, G.position.z + (t >= 9.3 && t < 10.7 ? 0.45 : 0)); if (an > 1) this.som.position.set(G.position.x + 0.5 * Math.cos(Math.PI / 6), 0.03, G.position.z - 0.5 * Math.sin(Math.PI / 6)); // sombra de contato
    // ---- tábua nova
    const c = conserto(t); this.nova.visible = c > 0; if (c > 0) { let y = (1 - c) * 0.55; for (const [a, de] of [[51.56, 0.72], [51.97, 0.88]]) { const d = t - a; if (d >= 0 && d < 0.05) y = mix((1 - de) * 0.55, y, d / 0.05); } if (t < 51.45) y += 0.10 * (1 - ss(cl((t - 51.25) / 0.14))); this.nova.position.y = y; } { const f = c > 0 && c < 1 ? 1 + 0.11 * Math.min(0.62, this.nova.position.y * 5.2) : 1; this.arcoC.scale.set(f, 1, f); } // o arco afrouxa para a tábua nova entrar
    const mol = (t < 4.38 ? 1 : t < 18.45 ? 0 : t < 51 ? ramp(t, 18.5, 18.8) : 0.5); this.molhada.color.setRGB(mix(1, 0.62, mol), mix(1, 0.56, mol), mix(1, 0.55, mol));
    // ---- água de dentro
    const seco = t >= 4.38 && t < 17.3, y = an > 0 ? mix(nivel(t), 0.5, cl(an / 1.1)) : nivel(t), cheia = y > ALTO - 0.02; this.ag.m.visible = !seco && !(t >= 9.3 && t < 11); this.ag.m.position.y = Math.min(y, ALTO + 0.002);
    const cai: [number, number] = t < 4.4 ? [-0.1, 0.02] : t < 19 ? [0.12, -0.06] : t > 52 ? [-0.02, -0.02] : [0.05 + 0.1 * Math.sin(t * 6), -0.05], forca = t < 1.6 ? 0.9 : t < 3.1 ? 0.3 : t < 4.38 ? 1 : t < 17.4 ? 0 : t < 18.55 ? 1 : t < 19.95 ? 0.25 : t < 21 ? 1 : t < 22.4 ? 0.2 : J > 0 ? 1.5 * J : t > 52.1 && t < 53.4 ? 0.8 : 0, mexe = 0.12 + 0.8 * forca + (cheia ? 0.18 : 0);
    this.ag.set(t, raio(Math.min(y, ALTO)) - (cheia ? 0.012 : ESP + 0.002), mexe, cai, forca, cheia ? 0.02 + 0.006 * Math.sin(t * 7) : 0);
    // ---- transborda
    const tr = no38 ? 0 : t < 53.55 ? 0 : 0.9 * ramp(t, 53.55, 54.2) * (an > 0.5 ? 0 : 1); this.esc.update(t, tr, no38 ? 1.2 : (t - 53.5) / 0.55);
    // ---- jorro pela tábua curta
    const alaga = ss(cl((t - 24.2) / 1.6)) * (t < 27 ? 1 : 1 - ramp(t, 27, 29)), agY = 0.012 + 0.075 * alaga; this.esp.g.visible = this.espB.g.visible = false;
    const lev = []; const vivo = K > 0.015 && c === 0 && !no38; this.jorro.g.visible = vivo; let onde: V3 = [Math.sin(ANG) * 0.8, 0, Math.cos(ANG) * 0.8];
    if (vivo) {
      const fraco = cl(K / 0.2), w = fraco < 1 ? 0.35 + 0.65 * fraco : 1, ini = t < 18 ? 1 : cl((t - 18.42) / 0.3), pul = 1 + 0.05 * Math.sin(t * 27) + 0.04 * Math.sin(t * 43);
      const rs = raio(CURTA) + 0.012, lip: V3 = [Math.sin(ANG) * rs, CURTA + 0.012 + 0.03 * K, Math.cos(ANG) * rs];
      this.jorro.update(t, { o: lip, dir: ANG, v: (fraco < 1 ? 0.12 + 0.75 * fraco : mix(0.87, 2.15, (K - 0.2) / 0.8)) * pul, vy: 0.1 + 0.55 * K, w0: (0.165 + 0.055 * K) * w, w1: (0.27 + 0.42 * K) * w, e0: (0.045 + 0.055 * K) * w, e1: (0.05 + 0.13 * K) * w, dentro: 0.1, ate: ini, chao: t >= 25.03 && t < 26.45 ? agY - 0.08 : agY, rasga: mix(0.95, 0.60, K), fios: Math.round(6 + 5 * K), fio: 0.0075 + 0.007 * K }); onde = this.jorro.cai;
      this.esp.update(t, [onde[0], agY, onde[2]], 0.07 + 0.13 * K, ini > 0.85 || t < 18 ? cl(0.62 + 0.5 * K) * cl(K / 0.1) : 0, 0.027 + 0.026 * K, ANG, (0.12 + 0.20 * K) * w);
      if (ini >= 0.9 || t < 18) { const n = Math.round(16 + 78 * K); lev.push({ p: lip, r: 0.07, dir: ANG, abre: 0.9, v: [0.5, 1.2 + 1.7 * K] as [number, number], vy: [0.2, 0.7 + 1.5 * K] as [number, number], n: Math.round(n * 0.8), tam: 0.009 + 0.008 * K, dura: 0.55 }, { p: [onde[0], 0.03, onde[2]] as V3, r: 0.05 + 0.14 * K, dir: ANG, abre: 5.4, v: [0.2, 0.9 + 1.1 * K] as [number, number], vy: [0.7, 1.4 + 2.0 * K] as [number, number], n, tam: 0.009 + 0.009 * K, dura: 0.5 }); }
    }
    this.pingos.update(t, lev);
    // ---- poça
    const R = no38 ? 0.75 : poca(t); const ce: [number, number] = no38 ? [0.75, 0.05] : t < 4.38 || t > 51 ? [0.62, 0.42] : [mix(0.72, 0.42, ramp(t, 20, 25)), mix(0.52, 0.32, ramp(t, 20, 25))]; this.poca.update(t, ce, R * (no38 ? 1.05 : t > 18.4 && t < 19.4 ? ramp(t, 18.62, 19.05) : 1), 0.004 + 0.085 * alaga, onde, vivo ? Math.min(1.2, 0.35 + 1.1 * K) : 0);
    // ---- respingo na boca (balde, mangueira, transbordo) e a onda do banho
    const lb: Parameters<Pingos["update"]>[1] = []; if (J > 0.1) lb.push({ p: [0.02, ALTO + 0.01, 0], r: 0.16, dir: 0.4, abre: 6.28, v: [0.3, 1.5], vy: [0.9, 2.9], n: 80, tam: 0.015, dura: 0.7 }); else if (forca > 0.6) lb.push({ p: [cai[0], Math.max(y, 0.3) + 0.02, cai[1]], r: 0.08, dir: 0, abre: 6.28, v: [0.05, 0.35], vy: t > 52 ? [0.4, 1.3] : [0.8, y > 0.4 ? 3.4 : 3.9], n: 22, tam: 0.014, dura: 0.6 });
    if (tr > 0.1 && !no38) lb.push({ p: [0, ALTO, 0], r: 0.4, dir: 0.4, abre: 6.28, v: [0.1, 0.6], vy: [0.1, 0.9], n: 34, tam: 0.013, dura: 0.65 }); this.onda.g.visible = false; this.poca2.g.visible = false;
    if (an > 0.12) { this.lip.set(Math.cos(Math.PI / 6) * R_BOCA * 0.8, ALTO, -Math.sin(Math.PI / 6) * R_BOCA * 0.8).applyMatrix4(G.matrix); const d = t - 54.98, L = this.lip; this.onda.g.visible = true; this.onda.update(t, { o: [L.x, Math.max(0.2, L.y), L.z], dir: (82 * Math.PI) / 180, v: 1.5, vy: 0.55, w0: 0.5, w1: 1.25, e0: 0.26, e1: 0.4, dentro: 0.22, ate: cl(d / 0.2), rasga: 0.85, fios: 12, fio: 0.022, esc: 1.6 }); const c2 = this.onda.cai; if (d > 0.12) { this.espB.update(t, [c2[0], 0.03, c2[2]], 0.45, 1, 0.085, 1.43, 0.5); lb.push({ p: [c2[0], 0.05, c2[2]], r: 0.35, dir: 0.6, abre: 6.28, v: [0.6, 2.6], vy: [1.4, 4.6], n: 90, tam: 0.034, dura: 0.75 }, { p: [L.x, L.y, L.z], r: 0.22, dir: 1.4, abre: 1.8, v: [0.6, 2.2], vy: [0.6, 2.2], n: 40, tam: 0.026, dura: 0.6 }); this.poca2.update(t, [1.0, 0.15], 0.4 + 1.8 * ss(cl((d - 0.12) / 0.7)), 0.05, c2, 1.1); } }
    this.pingosB.update(t, lb);
  }
}
