// ÁGUA DO REEL (agente do cenário): superfície dentro do barril, jorro que sai pela tábua curta, gotas, poça e escorrido.
//   Agua    disco com onda, brilho e anel de espuma na beirada (raio e altura mudam por quadro; `bojo` = estufa na borda)
//   Jorro   língua de água em 3D: sai de um ponto, cai em parábola e abre no chão; contorno azul-escuro por casca virada
//   Pingos  gotas em volta do jorro e coroa onde ele bate · Poca  lama + espelho d'água, com ondas do ponto onde a água cai · Escorre  filetes descendo por fora do barril
// Tudo é função de t: nenhuma gota guarda posição.
import * as THREE from "three";
import { NOINK, TAU, cl, ctex, rnd, rng } from "./cen_util";
import { V3 } from "./contrato";
import { COR, RUIDO } from "./aca_agua";
export { Escorre, Espuma, Jorro } from "./aca_agua";
export type { Jato } from "./aca_agua";

/** rede de luz na água (células com beirada clara), emenda dos quatro lados */
const redeTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const S = 256, r = rng(9), n = 26, P = Array.from({ length: n }, () => [r() * S, r() * S]);
  const c = ctex("triRede", S, S, (g) => { const im = g.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9; for (const [px, py] of P) { let dx = Math.abs(x - px), dy = Math.abs(y - py); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const v = Math.pow(Math.max(0, 1 - (b - a) / 13), 2.2) * 255, i = (y * S + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  t = c.clone(); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }; })();
// ---------------- superfície dentro do barril
const discoG = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const NR = 10, NA = 56, P: number[] = [0, 0, 0], I: number[] = []; for (let j = 1; j <= NR; j++) for (let i = 0; i < NA; i++) { const a = (i / NA) * TAU, r = Math.pow(j / NR, 0.8); P.push(Math.sin(a) * r, 0, Math.cos(a) * r); } for (let i = 0; i < NA; i++) { const n = (i + 1) % NA; I.push(0, 1 + i, 1 + n); for (let j = 1; j < NR; j++) { const a = 1 + (j - 1) * NA, b = 1 + j * NA; I.push(a + i, b + i, b + n, a + i, b + n, a + n); } } g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; }; })();
export class Agua {
  m: THREE.Mesh; private u: Record<string, THREE.IUniform>;
  constructor(fundo = COR.fundo, meio = COR.meio) {
    this.u = { uT: { value: 0 }, uR: { value: 0.4 }, uMexe: { value: 0 }, uCai: { value: new THREE.Vector2(0, 0) }, uBojo: { value: 0 }, uForca: { value: 0 }, tR: { value: redeTex() }, cF: { value: fundo }, cM: { value: meio }, cC: { value: COR.claro }, cS: { value: COR.ceu }, uEsc: { value: 1 } };
    const alt = `uniform float uT, uR, uMexe, uBojo, uForca, uEsc; uniform vec2 uCai; float alt(vec2 p){ vec2 q = p/uEsc; float d = length(p-uCai)/uEsc, r = length(p)/uR; return uEsc*((0.0035+0.011*uMexe)*(sin(q.x*17.0+uT*5.0+q.y*6.0)+0.7*sin(q.y*21.0-uT*6.1+q.x*9.0)) + uForca*0.020*sin(d*42.0-uT*19.0)*exp(-d*4.2)*smoothstep(0.0,0.05,d)) + uBojo*(1.0-r*r); }`;
    const mt = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `${alt} varying vec2 vP; varying vec3 vW; void main(){ vP = position.xz*uR; vec3 p = vec3(vP.x, alt(vP), vP.y); vec4 w = modelMatrix*vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `${alt} uniform sampler2D tR; uniform vec3 cF, cM, cC, cS; varying vec2 vP; varying vec3 vW; ${RUIDO}
      void main(){ float e = 0.006*uEsc; float a0 = alt(vP); vec3 N = normalize(vec3(-(alt(vP+vec2(e,0.0))-a0)/e, 1.0, -(alt(vP+vec2(0.0,e))-a0)/e)); vec3 V = normalize(cameraPosition-vW); float c = max(dot(N,V),0.0), fr = pow(1.0-c,2.2); vec2 q = vP/uEsc; float r = length(vP)/uR;
        float w1 = texture2D(tR, q*0.85+vec2(uT*0.045,uT*0.03)+N.xz*0.10).r, w2 = texture2D(tR, q*1.05+vec2(-uT*0.04,uT*0.05)+0.37+N.xz*0.10).r;
        vec3 col = mix(cF, cM, smoothstep(0.1,0.95,r)*0.55+0.35+0.4*(N.x+N.z)); col = mix(col, cS, clamp(fr*0.85+0.08,0.0,0.8));
        float g = smoothstep(0.10,0.42,w1*w2)+0.55*smoothstep(0.55,0.95,w1); col += cC*g*0.55; vec3 H = normalize(vec3(-0.45,0.72,0.55)); vec3 R = reflect(-V,N); col += vec3(1.0,0.97,0.86)*(smoothstep(0.90,0.985,dot(R,H))*0.9);
        float d = length(vP-uCai)/uEsc; float esp = smoothstep(0.13,0.02,d)*uForca + smoothstep(0.945,0.985,r)*0.75; esp *= 0.55+0.75*vn(q*38.0+vec2(uT*3.0,-uT*2.0)); col = mix(col, vec3(0.97,1.0,1.0), clamp(esp,0.0,0.95)); gl_FragColor = vec4(col,1.0); }` });
    this.m = new THREE.Mesh(discoG(), mt); this.m.layers.set(NOINK); this.m.frustumCulled = false;
  }
  /** raio, agitação 0..1, ponto onde cai água (local), força da queda, estufa na borda (m) */
  set(t: number, R: number, mexe = 0, cai: [number, number] = [0, 0], forca = 0, bojo = 0, esc = 1) { const u = this.u; u.uT.value = t; u.uR.value = R; u.uMexe.value = mexe; (u.uCai.value as THREE.Vector2).set(...cai); u.uForca.value = forca; u.uBojo.value = bojo; u.uEsc.value = esc; }
}

// ---------------- gotas
export const gotaMat = () => new THREE.ShaderMaterial({ uniforms: { cF: { value: COR.meio }, cC: { value: COR.claro }, cT: { value: COR.traco } }, vertexShader: "varying vec3 vN, vV; void main(){ vec4 p = vec4(position,1.0); vec3 n = normal;\n#ifdef USE_INSTANCING\n p = instanceMatrix*p; n = mat3(instanceMatrix)*(n/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));\n#endif\n vec4 w = modelViewMatrix*p; vN = normalMatrix*n; vV = -w.xyz; gl_Position = projectionMatrix*w; }",
  fragmentShader: "uniform vec3 cF, cC, cT; varying vec3 vN, vV; void main(){ vec3 N = normalize(vN), V = normalize(vV); float c = dot(N,V); vec3 col = mix(cF, cC, 0.35+0.55*N.y); col = mix(col, vec3(1.0), smoothstep(0.80,0.90,dot(N,normalize(vec3(-0.4,0.62,0.66))))); col = mix(cT, col, smoothstep(0.30,0.42,c)); gl_FragColor = vec4(col,1.0); }" });
export type Leva = { /** ponto de saída */ p: V3; /** abertura do ponto (m) */ r: number; /** rumo e velocidade para fora */ dir: number; abre: number; v: [number, number]; vy: [number, number]; n: number; tam: number; chao?: number; dura?: number };
export class Pingos {
  im: THREE.InstancedMesh; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private a = new THREE.Vector3(); private b = new THREE.Vector3(); private s = new THREE.Vector3(); private Y = new THREE.Vector3(0, 1, 0);
  constructor(private max = 150, private sem = 0) { this.im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), gotaMat(), max); this.im.layers.set(NOINK); this.im.frustumCulled = false; }
  /** cada leva: `n` gotas em voo, trocando de semente a cada volta */
  update(t: number, L: Leva[]) {
    let i = 0; const { sem } = this; for (const [li, l] of L.entries()) for (let k = 0; k < l.n && i < this.max; k++) {
      const D = (l.dura ?? 0.55) * (0.75 + 0.5 * rnd(k * 3.7 + li + sem)), f = t / D + rnd(k * 1.9 + li * 7 + sem), c = Math.floor(f), a = (f - c) * D, z = k * 13.1 + c * 7.7 + li * 31 + sem, an = l.dir + (rnd(z) - 0.5) * l.abre, v = l.v[0] + (l.v[1] - l.v[0]) * rnd(z + 0.3), vy = l.vy[0] + (l.vy[1] - l.vy[0]) * rnd(z + 0.6), ap = rnd(z + 0.8) * TAU, rp = l.r * Math.sqrt(rnd(z + 0.9));
      const y = l.p[1] + vy * a - 4.9 * a * a, x = l.p[0] + Math.cos(ap) * rp + Math.sin(an) * v * a, zz = l.p[2] + Math.sin(ap) * rp + Math.cos(an) * v * a, viva = y > (l.chao ?? 0.01), g = viva ? l.tam * (0.45 + 0.9 * Math.pow(rnd(z + 0.15), 2)) * Math.min(1, a / 0.05) : 0; const vv = vy - 9.8 * a, vel = Math.hypot(v, vv);
      this.b.set(Math.sin(an) * v, vv, Math.cos(an) * v).normalize(); this.q.setFromUnitVectors(this.Y, this.b); const e = 1 + Math.min(0.9, vel * 0.22); this.im.setMatrixAt(i++, this.M.compose(this.a.set(x, y, zz), this.q, this.s.set(g / Math.sqrt(e), g * e, g / Math.sqrt(e)))); }
    this.im.count = i; this.im.instanceMatrix.needsUpdate = true;
  }
}

// ---------------- poça: barro molhado em volta e espelho d'água no meio
export class Poca {
  g = new THREE.Group(); private u: Record<string, THREE.IUniform>; private lama: THREE.Mesh; private ag: THREE.Mesh;
  constructor(sem = 0) {
    const NR = 14, NA = 90, P: number[] = [0, 0, 0], K: number[] = [0], I: number[] = []; for (let j = 1; j <= NR; j++) for (let i = 0; i < NA; i++) { const a = (i / NA) * TAU, b = 0.86 + 0.10 * Math.sin(3 * a + 1 + sem) + 0.07 * Math.sin(5 * a + 2.4 + sem) + 0.045 * Math.sin(9 * a + sem * 2) + 0.02 * Math.sin(17 * a), r = Math.pow(j / NR, 0.7); P.push(Math.sin(a) * r * b, 0, Math.cos(a) * r * b); K.push(r); } for (let i = 0; i < NA; i++) { const n = (i + 1) % NA; I.push(0, 1 + i, 1 + n); for (let j = 1; j < NR; j++) { const a = 1 + (j - 1) * NA, b = 1 + j * NA; I.push(a + i, b + i, b + n, a + i, b + n, a + n); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("rho", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
    this.u = { uT: { value: 0 }, uR: { value: 1 }, uH: { value: 0.01 }, uF: { value: 0 }, uCai: { value: new THREE.Vector2() }, tR: { value: redeTex() }, cMata: { value: new THREE.Color("#a8a63a") }, cCeu: { value: new THREE.Color("#8fcdf2") }, cHor: { value: new THREE.Color("#ffeec4") }, cLama: { value: new THREE.Color("#8a5c38") } };
    this.ag = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: this.u, vertexShader: "attribute float rho; uniform float uR, uH; varying float vR; varying vec3 vW; varying vec2 vP; void main(){ vR = rho; vec4 w = modelMatrix*vec4(position.x*uR, 0.0, position.z*uR, 1.0); w.y += uH*(1.0-pow(rho,5.0)); vW = w.xyz; vP = position.xz*uR; gl_Position = projectionMatrix*viewMatrix*w; }",
      fragmentShader: `uniform float uT, uR, uF; uniform vec2 uCai; uniform sampler2D tR; uniform vec3 cMata, cCeu, cHor, cLama; varying float vR; varying vec3 vW; varying vec2 vP; ${RUIDO}
      float al(vec2 p){ float d = length(p-uCai); return 0.004*(vn(p*7.0+uT*0.9)+vn(p*15.0-uT*1.3)) + uF*0.016*sin(d*26.0-uT*17.0)*exp(-d*2.1); }
      void main(){ float e = 0.012, a0 = al(vP); vec3 N = normalize(vec3(-(al(vP+vec2(e,0.0))-a0)/e*0.9, 1.0, -(al(vP+vec2(0.0,e))-a0)/e*0.9)); vec3 V = normalize(cameraPosition-vW), R = reflect(-V,N); float fr = 0.30+0.70*pow(1.0-max(dot(N,V),0.0),2.0);
        float rug = vn(vP*2.6+vec2(uT*0.35,-uT*0.25))*0.6+vn(vP*7.0-vec2(uT*0.5,uT*0.3))*0.4; vec3 col = mix(vec3(0.045,0.255,0.46), vec3(0.16,0.55,0.80), smoothstep(0.25,0.75,rug)); col = mix(col, cCeu, clamp(0.10+0.55*fr*smoothstep(0.35,0.8,rug+N.x*2.0),0.0,0.75)); float copa = 0.24+0.14*vn(vec2(atan(R.x,-R.z)*9.0,1.0)); col = mix(col, cMata*0.55, 0.30*smoothstep(copa+0.04,copa-0.08,R.y)*smoothstep(0.02,0.10,R.y));
        col = mix(cLama, col, 0.35+0.65*smoothstep(1.0,0.80,vR)); float w = texture2D(tR, vP*0.9+vec2(uT*0.03,-uT*0.02)+N.xz*0.12).r*texture2D(tR, vP*1.1+0.4-vec2(uT*0.03,uT*0.02)).r; col += vec3(1.0,0.98,0.9)*smoothstep(0.14,0.45,w)*0.42;
        float d = length(vP-uCai), esp = uF*(smoothstep(0.30,0.05,d*(0.75+0.7*vn(vP*16.0+uT*2.5)))); esp = max(esp, uF*0.7*smoothstep(0.60,0.74,vn(vP*13.0+vec2(uT*1.5,-uT)))*smoothstep(0.60,0.15,d)); col = mix(col, vec3(0.95,0.99,1.0), clamp(esp,0.0,0.92));
        float b = smoothstep(1.0,0.965,vR); col = mix(col, vec3(1.0,0.97,0.88), smoothstep(0.93,0.965,vR)*(1.0-smoothstep(0.975,0.995,vR))*0.55); if (b < 0.35) discard; gl_FragColor = vec4(col, b*0.93); }` }));
    this.lama = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uR: this.u.uR }, vertexShader: "attribute float rho; uniform float uR; varying float vR; varying vec2 vP; void main(){ vR = rho; vP = position.xz*uR; float k = uR*1.0+0.24; gl_Position = projectionMatrix*modelViewMatrix*vec4(position.x*k, 0.006, position.z*k, 1.0); }", fragmentShader: `varying float vR; varying vec2 vP; ${RUIDO} void main(){ float a = smoothstep(1.0,0.72,vR+0.22*(vn(vP*8.0)-0.5)); gl_FragColor = vec4(vec3(0.115,0.052,0.024)*(0.8+0.5*vn(vP*20.0)), a*0.72); }` }));
    this.lama.renderOrder = 0.3; this.ag.renderOrder = 0.5; for (const m of [this.lama, this.ag]) { m.layers.set(NOINK); m.frustumCulled = false; } this.ag.position.y = 0.012; this.g.add(this.lama, this.ag);
  }
  mata(cor: string) { (this.u.cMata.value as THREE.Color).set(cor); }
  /** centro, raio, altura d'água no meio, onde cai (mundo) e força */
  update(t: number, c: [number, number], R: number, h: number, cai: V3, f: number) { this.g.visible = R > 0.02; if (R <= 0.02) return; this.g.position.set(c[0], 0, c[1]); const u = this.u; u.uT.value = t; u.uR.value = R; u.uH.value = h; u.uF.value = f; (u.uCai.value as THREE.Vector2).set(cai[0] - c[0], cai[2] - c[1]); }
}
