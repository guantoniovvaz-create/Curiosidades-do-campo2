// ÁGUA COM CARA DE ÁGUA (agente do acabamento). Entra no lugar do Jorro e do Escorre antigos (cen_jorro.ts repassa os nomes).
//   Jorro    língua principal com beirada torta que desce junto com a água, fendas que abrem para baixo, ar branco no pé e FIOS soltos dos lados, que viram gota
//   Espuma   bolhas brancas fervendo onde a água bate no chão, com contorno só por fora do monte
//   Escorre  madeira molhada escura, filetes finos que serpenteiam com brilho, e a beirada escorrendo
// Tudo é função de t. O desenho de cada pedaço de água fica preso no instante em que ele saiu da beirada (tau = t - tempo de queda):
// por isso ele desce e estica como água de verdade, sem piscar de um quadro para o outro.
import * as THREE from "three";
import { NOINK, TAU, cl, rnd } from "./cen_util";
import { V3 } from "./contrato";

export const RUIDO = `float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;
export const COR = { fundo: new THREE.Color("#1273b8"), meio: new THREE.Color("#2fa8e6"), claro: new THREE.Color("#a6e8ff"), ceu: new THREE.Color("#d8f2ff"), traco: new THREE.Color("#0c4a7c") };
/** ruído liso de uma e de duas dimensões, no processador */
const r1 = (x: number, s: number) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return rnd(i * 1.37 + s * 9.1) * (1 - k) + rnd((i + 1) * 1.37 + s * 9.1) * k; };
const r2 = (x: number, y: number, s: number) => { const j = Math.floor(y), f = y - j, k = f * f * (3 - 2 * f); return r1(x, s + j * 3.7) * (1 - k) + r1(x, s + (j + 1) * 3.7) * k; };

export type Jato = { /** beirada de onde sai */ o: V3; /** rumo: 0 = +z, 90° = +x */ dir: number; /** velocidade para fora e para cima (m/s) */ v: number; vy?: number; /** largura na beirada e no chão; grossura */ w0: number; w1: number; e0: number; e1: number; /** quanto entra para dentro do barril */ dentro?: number; chao?: number; /** 0..1: até onde a frente da água já chegou */ ate?: number; esc?: number; /** 0 = jato inteiro, 1 = cortina bem rasgada embaixo */ rasga?: number; /** quantos fios soltos (0..12) e a grossura deles (m) */ fios?: number; fio?: number };

// D = (lado -1..1, queda 0..1, semente do fio (0 = língua), grossura do fio 0..1)
const CORTE = `uniform float uT, uFim, uAte, uRasga, uN; varying vec4 vD; ${RUIDO}
  float corte(float folga){ float q = vD.y, tau = uT - q*uFim, m = 1.0;
    if (vD.z < 0.5) { float x = vD.x*uN; float f = vn(vec2(x+7.0, tau*4.6))*0.64 + vn(vec2(x*2.4+3.0, tau*9.0))*0.36; float lim = 1.25 - 0.70*uRasga*smoothstep(0.18,0.95,q); m = min(m, (lim - f + folga)*3.2);
      m = min(m, (uAte*1.36 - q - 0.34*vn(vec2(x*1.7, 9.0)) + folga)*5.0); }
    else m = min(m, vD.w*8.0 - 0.35 + folga*3.0);
    return m; }`;
const VERT = (casca: boolean) => `attribute vec4 dado; varying vec4 vD; varying vec3 vN, vV; void main(){ vD = dado; vec4 w = modelViewMatrix*vec4(position,1.0); vN = normalMatrix*normal; ${casca ? "w.xyz += normalize(vN+vec3(1e-5))*(-w.z)*0.0021;" : ""} vV = -w.xyz; gl_Position = projectionMatrix*w; }`;
const FRAG = `${CORTE} uniform vec3 cF, cM, cC; varying vec3 vN, vV;
  void main(){ float m = corte(0.0); if (m < 0.0) discard; float q = clamp(vD.y,0.0,1.0), tau = uT - vD.y*uFim, x = vD.x*uN; vec3 N = normalize(vN), V = normalize(vV); float c = abs(dot(N,V));
    vec3 H = normalize(vec3(-0.35,0.62,0.70)); float brilho = smoothstep(0.86,0.985,dot(N,H)); vec3 col; float a;
    if (vD.z < 0.5) {
      float s1 = vn(vec2(x*2.6+0.8*sin(tau*9.0), tau*5.6)), s2 = vn(vec2(x*6.2+4.0, tau*8.6)), k = s1*0.58+s2*0.42;
      col = mix(cF, cM, smoothstep(0.18,0.50,k)); float cla = smoothstep(0.52,0.70,k); col = mix(col, cC, cla*0.85); float br = smoothstep(0.68,0.77,k); col = mix(col, vec3(0.98,1.0,1.0), br);
      float ar = smoothstep(0.42,1.0,q)*smoothstep(0.30,0.72,vn(vec2(x*4.0+9.0, tau*10.0))+0.35*q*uRasga); col = mix(col, vec3(0.84,0.965,1.0), ar*0.52);
      float lus = smoothstep(0.80,0.90,vn(vec2(x*8.5, tau*10.5+20.0))); col += vec3(1.0,0.98,0.92)*lus*0.45*(1.0-0.5*q); col += vec3(1.0)*brilho*0.35;
      a = mix(0.74, 0.95, max(max(cla*0.9, ar), brilho)); a = mix(a, 0.95, 1.0-smoothstep(0.0,0.10,vD.y)); a = mix(0.95, a, smoothstep(0.10,0.55,c));
      col = mix(col, cC*1.05, (1.0-smoothstep(0.15,0.60,c))*0.55); // a beirada da água é clara, o traço vem por fora
    } else { float k = vn(vec2(vD.z*7.0, tau*16.0)); col = mix(cM, cC, 0.30+0.6*k); col = mix(col, vec3(1.0), brilho*0.95+smoothstep(0.62,0.8,k)*0.5); a = 0.92; }
    gl_FragColor = vec4(min(col, vec3(1.12)), a); }`;
const FRAGC = `${CORTE} uniform vec3 cT; varying vec3 vN, vV; void main(){ float c = abs(dot(normalize(vN+vec3(1e-5)), normalize(vV))); if (corte(0.03) < 0.0 || c > 0.62) discard; gl_FragColor = vec4(cT, 0.92*smoothstep(0.62,0.50,c)); }`; // só a beirada: o fundo da casca não aparece pelas fendas

const NS = 46, NC = 26, MF = 12, FS = 26, FC = 6;
export class Jorro {
  g = new THREE.Group(); /** onde ela bate no chão */ cai: V3 = [0, 0, 0]; private P: THREE.BufferAttribute; private D: THREE.BufferAttribute; private geo = new THREE.BufferGeometry(); private u: Record<string, THREE.IUniform>;
  constructor(fundo = COR.fundo, meio = COR.meio, private sem = 0) {
    const nv = (NS + 1) * NC + MF * (FS + 1) * FC, I: number[] = []; const tubo = (b0: number, n: number, c: number) => { for (let j = 0; j < n; j++) for (let i = 0; i < c; i++) { const a = b0 + j * c + i, b = b0 + j * c + ((i + 1) % c); I.push(a, b + c, a + c, a, b, b + c); } }; tubo(0, NS, NC); for (let k = 0; k < MF; k++) tubo((NS + 1) * NC + k * (FS + 1) * FC, FS, FC);
    this.P = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); this.D = new THREE.BufferAttribute(new Float32Array(nv * 4), 4); this.geo.setAttribute("position", this.P); this.geo.setAttribute("dado", this.D); this.geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); this.geo.setIndex(I);
    this.u = { uT: { value: 0 }, uFim: { value: 0.3 }, uAte: { value: 1 }, uRasga: { value: 0.6 }, uN: { value: 3 }, cF: { value: fundo }, cM: { value: meio }, cC: { value: COR.claro }, cT: { value: COR.traco } };
    const m = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ transparent: true, side: THREE.FrontSide, uniforms: this.u, vertexShader: VERT(false), fragmentShader: FRAG })), c = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, uniforms: this.u, vertexShader: VERT(true), fragmentShader: FRAGC }));
    m.renderOrder = 0.92; c.renderOrder = 0.94; for (const x of [m, c]) { x.frustumCulled = false; x.layers.set(NOINK); this.g.add(x); } // o traço vem DEPOIS da água: só aparece por fora dela e nas fendas
  }
  update(t: number, j: Jato) {
    const { P, D, sem } = this, E = j.esc ?? 1, G = 9.8, y0 = j.o[1], vy = j.vy ?? 0.25, chao = j.chao ?? 0.012, den = j.dentro ?? 0.08, fim = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * Math.max(0.001, y0 - chao)))) / G, sx = Math.sin(j.dir), sz = Math.cos(j.dir), ate = cl(j.ate ?? 1), rasga = j.rasga ?? 0.6, A = 0.12;
    const u = this.u; u.uT.value = t; u.uFim.value = fim; u.uAte.value = ate; u.uRasga.value = rasga; u.uN.value = 1.6 + 1.7 * Math.min(1.6, (j.w0 + j.w1) / (0.42 * E)); this.cai = [j.o[0] + sx * j.v * fim, chao, j.o[2] + sz * j.v * fim];
    for (let k = 0; k <= NS; k++) {
      const s = k / NS; let d: number, y: number, td: number, ty: number, q: number; if (s < A) { const f = s / A; q = (f - 1) * 0.12; d = -den * (1 - f); y = y0 - 0.02 * E * (1 - f) * (1 - f); td = 1; ty = 0.25 * (1 - f); } else { q = (s - A) / (1 - A); const T = q * fim; d = j.v * T; y = y0 + vy * T - 0.5 * G * T * T; td = j.v; ty = vy - G * T; }
      const L = Math.hypot(td, ty) || 1; td /= L; ty /= L; const qq = Math.max(0, q), tau = t - q * fim, bojo = Math.sin(Math.min(1, s / 0.06) * Math.PI / 2), am = 0.05 + 0.34 * qq * (0.45 + 0.55 * rasga), W = (j.w0 + (j.w1 - j.w0) * Math.pow(qq, 1.35)) * (0.8 + 0.2 * bojo) / 2, e = (j.e0 + (j.e1 - j.e0) * qq) * (0.35 + 0.65 * bojo) / 2;
      const eD = 1 + am * 2 * (0.66 * r1(tau * 8.5, 1 + sem) + 0.34 * r1(tau * 17, 2 + sem) - 0.5), eE = 1 + am * 2 * (0.66 * r1(tau * 8.5, 5 + sem) + 0.34 * r1(tau * 17, 6 + sem) - 0.5), lado = 0.05 * W * Math.sin(tau * 9) * qq;
      for (let i = 0; i < NC; i++) { const f = (i / NC) * TAU, cf = Math.cos(f), sf = Math.sin(f), a = W * (cf > 0 ? eD : eE) * Math.sign(cf) * Math.pow(Math.abs(cf), 0.85) + lado, b = e * Math.sign(sf) * Math.pow(Math.abs(sf), 0.8) * (0.72 + 0.62 * r2(cf * 3.2 + 5, tau * 9, sem + (sf > 0 ? 11 : 31))), dd = d - ty * b, yy = Math.max(chao * 0.4, y + td * b), n = k * NC + i; P.setXYZ(n, j.o[0] + sx * dd + sz * a, yy, j.o[2] + sz * dd - sx * a); D.setXYZW(n, cf, q, 0, 1); }
    }
    const nF = Math.min(MF, j.fios ?? 8), gr = j.fio ?? 0.0085 * E; for (let k = 0; k < MF; k++) {
      const b0 = (NS + 1) * NC + k * (FS + 1) * FC, side = k % 2 ? 1 : -1, z = k * 7.3 + sem, l0 = side * (0.20 + 0.26 * rnd(z)) * j.w0, l1 = side * (0.40 + 0.26 * rnd(z + 0.3)) * j.w1 * (1 + 0.10 * Math.sin(t * 2.3 + z)), v = j.v * (0.86 + 0.30 * rnd(z + 0.6)), vk = vy * (0.8 + 0.6 * rnd(z + 0.7)) + 0.05 * E * rnd(z + 0.2), fk = (vk + Math.sqrt(vk * vk + 2 * G * Math.max(0.001, y0 - chao))) / G, viva = k < nF ? 1 : 0;
      for (let m = 0; m <= FS; m++) { const q = m / FS, T = q * fk, tau = t - T, gota = Math.sqrt(cl((r1(tau * 17 + z, 3 + z) - 0.40 - 0.10 * q) / 0.34)), r = viva * gr * (0.55 + 0.9 * rnd(z + 0.9)) * gota * (1 - 0.25 * q) * cl(q / 0.08) * (q > ate * 1.12 ? 0 : 1), d = v * T, y = y0 + 0.006 * E + vk * T - 0.5 * G * T * T, la = l0 + (l1 - l0) * Math.pow(q, 1.1) + 0.012 * E * Math.sin(tau * 8 + z) * q; let td = v, ty = vk - G * T; const L = Math.hypot(td, ty) || 1; td /= L; ty /= L;
        for (let i = 0; i < FC; i++) { const f = (i / FC) * TAU, a = la + Math.cos(f) * r, b = Math.sin(f) * r, dd = d - ty * b, yy = Math.max(chao * 0.4, y + td * b), n = b0 + m * FC + i; P.setXYZ(n, j.o[0] + sx * dd + sz * a, yy, j.o[2] + sz * dd - sx * a); D.setXYZW(n, Math.cos(f), q, k + 1, r / gr); } }
    }
    P.needsUpdate = D.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.attributes.normal.needsUpdate = true;
  }
}

// ---------------- espuma: monte de bolha onde a água bate
const INST = "\n#ifdef USE_INSTANCING\n p = instanceMatrix*p; n = mat3(instanceMatrix)*(n/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));\n#endif\n";
export class Espuma {
  g = new THREE.Group(); private a: THREE.InstancedMesh; private b: THREE.InstancedMesh; private M = new THREE.Matrix4();
  constructor(private n = 60, private sem = 0) {
    const geo = new THREE.SphereGeometry(1, 10, 7); this.a = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ vertexShader: `varying vec3 vN; void main(){ vec4 p = vec4(position,1.0); vec3 n = normal;${INST} vN = normalize(n); gl_Position = projectionMatrix*modelViewMatrix*p; }`, fragmentShader: "varying vec3 vN; void main(){ float k = 0.5+0.5*dot(normalize(vN), normalize(vec3(-0.35,0.75,0.55))); vec3 c = mix(vec3(0.40,0.74,0.93), vec3(0.98,1.0,1.0), smoothstep(0.30,0.66,k)); gl_FragColor = vec4(c,1.0); }" }), n);
    this.b = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { cT: { value: COR.traco } }, vertexShader: `void main(){ vec4 p = vec4(position,1.0); vec3 n = normal;${INST} vec4 w = modelViewMatrix*p; w.xyz += normalize(normalMatrix*n)*(-w.z)*0.0019; gl_Position = projectionMatrix*w; }`, fragmentShader: "uniform vec3 cT; void main(){ gl_FragColor = vec4(cT*1.5,1.0); }" }), n); this.b.instanceMatrix = this.a.instanceMatrix;
    for (const m of [this.a, this.b]) { m.frustumCulled = false; m.layers.set(NOINK); this.g.add(m); }
  }
  /** centro, raio do monte (m), força 0..1; `tam` = bolha maior (m); `dir` = para onde a água corre; `meia` = meia largura da cortina que cai */
  update(t: number, p: V3, R: number, k: number, tam = 0.03, dir = 0, meia = 0) {
    this.g.visible = k > 0.02; if (!this.g.visible) return; const { n, sem, M } = this; for (let i = 0; i < n; i++) {
      const Dv = 0.30 + 0.34 * rnd(i * 2.7 + sem), f = t / Dv + rnd(i * 1.3 + sem), c = Math.floor(f), a = f - c, z = i * 13.1 + c * 7.7 + sem, an = rnd(z) * TAU, r = R * (0.10 + (0.25 + 0.75 * rnd(z + 0.3)) * Math.sqrt(a)), s = (i < n * k * 1.15 ? 1 : 0) * tam * (0.35 + 0.75 * Math.pow(rnd(z + 0.6), 1.5)) * Math.sin(Math.PI * Math.min(1, 0.16 + a * 0.84)) * (1 - 0.35 * a);
      const la = meia * (2 * rnd(z + 0.45) - 1); M.makeScale(s, s * 0.78, s).setPosition(p[0] + Math.cos(dir) * la + Math.cos(an) * r + Math.sin(dir) * R * 0.35 * a, p[1] + s * 0.32 + 0.5 * tam * Math.sin(Math.PI * a) * rnd(z + 0.8), p[2] - Math.sin(dir) * la + Math.sin(an) * r * 0.85 + Math.cos(dir) * R * 0.35 * a); this.a.setMatrixAt(i, M); }
    this.a.instanceMatrix.needsUpdate = true;
  }
}

// ---------------- madeira molhada e filetes que descem por fora do barril
export class Escorre {
  m: THREE.Mesh; private u = { uT: { value: 0 }, uK: { value: 0 }, uD: { value: 0 }, cM: { value: COR.meio }, cC: { value: COR.claro } };
  /** perfil(y) = raio de fora; y0..y1 */
  constructor(perfil: (y: number) => number, y0: number, y1: number, private esc = 1) { const NA = 88, NY = 18, P: number[] = [], T: number[] = [], I: number[] = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const y = y0 + ((y1 - y0) * j) / NY, a = (i / NA) * TAU, r = perfil(y); P.push(Math.sin(a) * r, y, Math.cos(a) * r); T.push(a / TAU, (y1 - y) / (y1 - y0)); if (i < NA && j < NY) { const b = j * (NA + 1) + i; I.push(b, b + 1, b + NA + 2, b, b + NA + 2, b + NA + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: "varying vec2 vU; varying vec3 vN; void main(){ vU = uv; vN = normalMatrix*normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }", fragmentShader: `uniform float uT, uK, uD; uniform vec3 cM, cC; varying vec2 vU; varying vec3 vN; ${RUIDO}
      vec4 O; void por(vec3 c, float a){ O = vec4(c*a + O.rgb*(1.0-a), a + O.a*(1.0-a)); }
      void fio(float N, float s, float larg, float pres){ float X = vU.x*N, id = floor(X), fx = fract(X), r = h2(vec2(id, s)), y = vU.y; if (r > pres) return; float r3 = h2(vec2(id, s+5.0)), chega = uD - 0.28*r3; if (y > chega + 0.02) return;
        float cx = 0.5 + 0.44*(vn(vec2(id*5.3+s, y*3.6+r*9.0))-0.5), gorda = vn(vec2(id*3.1+s, y*3.2 - uT*(1.5+r3))), w = larg*(0.55+0.8*r3)*(0.55+0.95*smoothstep(0.35,0.85,gorda)); w *= smoothstep(chega+0.02, chega-0.03, y)*0.45+0.55; float d = (fx-cx)/w, ad = abs(d); if (ad > 1.25) return;
        float br = vn(vec2(id*2.0+s, y*6.0 - uT*6.5)); vec3 c = mix(mix(cM*0.55, cM, 0.5-0.5*d), cC, 0.25+0.6*smoothstep(0.35,0.75,br)); float a = 0.60*smoothstep(1.0,0.72,ad); por(vec3(0.05,0.08,0.10), 0.34*smoothstep(1.25,0.9,ad)); por(c, a); por(vec3(1.0), smoothstep(0.26,0.08,abs(d+0.32))*(0.15+0.80*smoothstep(0.50,0.74,br))); }
      void main(){ O = vec4(0.0); float a = vU.x, y = vU.y, desce = smoothstep(uD+0.02, uD-0.10-0.16*vn(vec2(a*34.0,1.0)), y);
        float man = vn(vec2(a*15.0, y*0.9+2.0))*0.62+vn(vec2(a*46.0, y*1.7))*0.38, filme = smoothstep(0.62-0.42*uK, 0.74-0.42*uK, man+0.18*(1.0-y))*desce; por(vec3(0.075,0.030,0.016), 0.60*filme);
        vec3 N = normalize(vN); float lus = smoothstep(0.93,0.995,dot(N, normalize(vec3(-0.42,0.12,0.90)))); por(vec3(1.0,0.95,0.86), filme*lus*(0.14+0.34*smoothstep(0.45,0.8,vn(vec2(a*60.0, y*2.6-uT*1.2)))));
        float pr = clamp(0.12+0.30*uK,0.0,0.42); fio(31.0, 1.0, 0.13, pr); fio(23.0, 17.0, 0.085, pr); fio(67.0, 31.0, 0.12, pr*0.75);
        float lab = 0.020+0.055*uK*vn(vec2(a*30.0, 3.0+uT*0.9)); if (y < lab) { float b = smoothstep(lab, lab-0.012, y); por(mix(cC, vec3(1.0), 0.35+0.4*vn(vec2(a*70.0, uT*3.0))), 0.80*b); }
        if (O.a < 0.01) discard; gl_FragColor = vec4(O.rgb/max(O.a,0.001), O.a); }` })); this.m.layers.set(NOINK); this.m.renderOrder = 1.1; this.m.frustumCulled = false; }
  /** k = quanto cobre, desce = até onde chegou (0..1) */
  update(t: number, k: number, desce = 1) { this.m.visible = k > 0.01; this.u.uT.value = t; this.u.uK.value = k; this.u.uD.value = desce; void this.esc; }
}
