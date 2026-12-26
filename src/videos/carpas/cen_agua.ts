// ÁGUA do vídeo das carpas (agente do cenário): cor, neblina de dentro d'água, cáustica, superfície (de cima, de baixo e a
// linha na frente do corte), raios de sol, bolhas, poeirinha, bolinhas de alga, rolos de nuvem.
//   AG          uniformes comuns; `corAgua(t, plano)` acerta a cor do quadro
//   subagua(m)  remenda um MeshLambertMaterial: abaixo de y 0 ele ganha cáustica, tinta e neblina da cor da água
//   ondaY       altura da ondinha (a mesma conta na malha, na linha da frente e no véu)
// Tudo que é transparente fica na camada NOINK, com renderOrder fixo:
//   1,0 brilho do fundo · 1,2 raios de trás · 1,4 rolos atrás do peixe · 2,0 superfície · 2,4 bolhas · 3,4 rolos na frente · 3,6 véu · 3,8 linha d'água
// O tempo é `tl`: igual a t, e no s28 vale t - DUR, para o último quadro casar com o primeiro.
import * as THREE from "three";
import { NOINK, ctex, rng, TAU, U, rnd, brilhoTex, haloTex } from "../mundoBoi/pedra";
import { V3, cl, mix, ramp } from "./contrato";
import { COCO, DUR, boca, mancha, verde } from "./trajetos";

export const TL = (t: number) => (t >= 35.95 ? t - DUR : t);

// ---------------- paleta: superfície, meio e fundo; k = turvação por metro
type Pal = { v: number; c: [string, string, string]; k: number };
const PAL: Pal[] = [
  { v: 0, c: ["#86e6ee", "#2bbadb", "#0f7cb4"], k: 0.27 },
  { v: 0.35, c: ["#b4f2bc", "#48cf9c", "#17907c"], k: 0.32 },
  { v: 0.6, c: ["#d2f2a2", "#6cc664", "#238048"], k: 0.47 },
  { v: 1, c: ["#d2ec7c", "#78bf38", "#23742f"], k: 0.62 },
];
const PC = PAL.map((p) => p.c.map((c) => new THREE.Color(c)));
export const corDe = (v: number, o: THREE.Color[]) => { let i = 0; while (i < PAL.length - 2 && v > PAL[i + 1].v) i++; const q = cl((v - PAL[i].v) / (PAL[i + 1].v - PAL[i].v)); for (let j = 0; j < 3; j++) o[j].copy(PC[i][j]).lerp(PC[i + 1][j], q); return mix(PAL[i].k, PAL[i + 1].k, q); };
const C3 = () => [0, 1, 2].map(() => new THREE.Color());
export const CA = C3(), CB = C3();

// ---------------- texturas
/** rede de luz com emenda perfeita (bordas de células) */
export const causticaTex = () => ctex("carpaCaustica", 256, 256, (g) => {
  const S = 256, n = 6, im = g.createImageData(S, S), X: number[] = [], Y: number[] = []; for (let i = 0; i < n * n; i++) { X.push(rnd(i + 0.3)); Y.push(rnd(i + 7.7)); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = 0.16 * Math.sin((y / S) * TAU * 2 + 1) + 0.09 * Math.sin((x / S) * TAU * 3), wy = 0.16 * Math.sin((x / S) * TAU * 2 + 2) + 0.09 * Math.sin((y / S) * TAU * 3 + 1), gx = (x / S) * n + wx, gy = (y / S) * n + wy, bx = Math.floor(gx), by = Math.floor(gy); let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (((by + j) % n) + n) % n * n + ((((bx + i) % n) + n) % n), d = Math.hypot(gx - bx - i - X[k], gy - by - j - Y[k]); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const e = b - a, v = Math.pow(Math.max(0, 1 - e / 0.34), 2.6) * 0.8 + Math.pow(Math.max(0, 1 - e / 0.1), 1.5) * 0.35, q = (y * S + x) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = Math.min(255, 255 * v); im.data[q + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
/** inclinação de ondinha (r = x, g = z), com emenda */
const rugaTex = () => ctex("carpaRuga", 256, 256, (g) => {
  const S = 256, r = rng(41), im = g.createImageData(S, S), W: number[][] = []; for (let i = 0; i < 16; i++) { const a = Math.round(U(r, -6, 6)), b = Math.round(U(r, -6, 6)) || 2; W.push([a, b, r() * TAU, 1 / Math.hypot(a, b)]); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let dx = 0, dy = 0; for (const [a, b, f, k] of W) { const c = Math.cos(((a * x + b * y) / S) * TAU + f) * k; dx += c * a; dy += c * b; } const q = (y * S + x) * 4; im.data[q] = 127.5 + dx * 24; im.data[q + 1] = 127.5 + dy * 24; im.data[q + 2] = 255; im.data[q + 3] = 255; }
  g.putImageData(im, 0, 0);
});
const linear = (t: THREE.Texture) => { const c = t.clone(); c.colorSpace = THREE.NoColorSpace; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
/** bolha: aro claro, brilho em cima, meia-lua embaixo */
const bolhaTex = () => ctex("carpaBolha", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128); const q = g.createRadialGradient(64, 64, 20, 64, 64, 58); q.addColorStop(0, "rgba(220,255,255,0.10)"); q.addColorStop(0.7, "rgba(220,255,255,0.22)"); q.addColorStop(0.9, "rgba(240,255,255,0.85)"); q.addColorStop(1, "rgba(240,255,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill();
  g.strokeStyle = "rgba(18,70,96,0.55)"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.arc(64, 64, 42, 0.5, 1.5); g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(44, 42, 13, 9, -0.7, 0, TAU); g.fill(); g.beginPath(); g.arc(64, 30, 4, 0, TAU); g.fill();
});
export const fitaTex = () => ctex("carpaLinha", 8, 64, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 8, 64); });

// ---------------- uniformes comuns
export const AG = {
  agT: { value: 0 }, agR: { value: 99 }, agKA: { value: 0.3 }, agKB: { value: 0.3 }, agCK: { value: 1 },
  agA0: { value: CA[0] }, agA1: { value: CA[1] }, agA2: { value: CA[2] }, agB0: { value: CB[0] }, agB1: { value: CB[1] }, agB2: { value: CB[2] },
  agCau: { value: null as THREE.Texture | null }, agOff: { value: new THREE.Vector3() },
};
const garanteTex = () => { if (!AG.agCau.value) AG.agCau.value = linear(causticaTex()); return AG.agCau.value; };
export const ONDA_GL = "float agOnda(vec2 p){ return 0.0060*sin(p.x*3.1+agT*2.8+p.y*1.3)+0.0042*sin(p.x*-5.7+agT*3.9+p.y*2.6)+0.0026*sin(p.x*11.0+agT*5.3); }";
export const ondaY = (x: number, z: number, t: number) => 0.006 * Math.sin(x * 3.1 + t * 2.8 + z * 1.3) + 0.0042 * Math.sin(-5.7 * x + t * 3.9 + z * 2.6) + 0.0026 * Math.sin(x * 11 + t * 5.3);
/** cor, mancha do s12, distância percorrida dentro d'água (corte em z = 0) */
export const AG_GL = `
uniform float agT, agR, agKA, agKB, agCK; uniform vec3 agA0, agA1, agA2, agB0, agB1, agB2; uniform sampler2D agCau;
float agMan(vec3 p){ if (agR > 50.0) return 1.0; vec3 d = (p - vec3(${COCO.map((v) => v.toFixed(3)).join(",")}))*vec3(1.0,1.05,0.5); float r = length(d), a = atan(d.y,d.x);
  float w = 1.0 + 0.11*sin(a*3.0+agT*0.9+r*2.0) + 0.08*sin(a*7.0-agT*1.3) + 0.05*sin(a*13.0+2.0+r*5.0); return 1.0 - smoothstep(agR*w*0.55, agR*w*1.08, r); }
vec3 agCorDe(float y, float m){ float h = clamp(-y/2.6,0.0,1.0); vec3 a = h < 0.42 ? mix(agA0,agA1,h/0.42) : mix(agA1,agA2,(h-0.42)/0.58), b = h < 0.42 ? mix(agB0,agB1,h/0.42) : mix(agB1,agB2,(h-0.42)/0.58); return mix(a,b,m); }
float agDist(vec3 p){ vec3 c = cameraPosition; float e = 0.0; if (c.z > 0.0) e = c.z/max(c.z-p.z,1e-4); if (c.y > 0.0) e = max(e, c.y/max(c.y-p.y,1e-4)); return (1.0-clamp(e,0.0,1.0))*distance(p,c); }
float agNeb(float d, float m){ return 1.0 - exp(-mix(agKA,agKB,m)*max(0.0, d - 0.85*smoothstep(0.0,2.0,d))); }
vec3 agPlano(vec3 p){ if (p.z > -0.9) return p; float s = (-0.9-cameraPosition.z)/(p.z-cameraPosition.z); return mix(cameraPosition,p,clamp(s,0.0,1.0)); }
float agRede(vec2 q){ return min(texture2D(agCau, q*0.55+vec2(agT*0.028,agT*0.019)).r, texture2D(agCau, q*0.71+vec2(-agT*0.024,agT*0.031)+0.37).r); }`;

/** material que vai para dentro d'água. `caus` = força da cáustica; `balanca` = quanto a ponta anda (cartão com base em y 0) */
export const subagua = <T extends THREE.Material>(m: T, o: { caus?: number; balanca?: number; pende?: boolean } = {}): T => {
  const ck = { value: o.caus ?? 1 }, bl = { value: o.balanca ?? 0 }; m.onBeforeCompile = (s) => {
    garanteTex(); Object.assign(s.uniforms, AG); s.uniforms.uCaus = ck; s.uniforms.uBal = bl;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAg; uniform float agT, uBal;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>${o.balanca ? `
      { vec3 o = vec3(0.0); 
        #ifdef USE_INSTANCING
          o = instanceMatrix[3].xyz;
        #endif
        float h = ${o.pende ? "-position.y" : "position.y"}, f = agT*1.05 - o.x*1.7 + o.z*2.3; transformed.x += uBal*h*h*(0.62*sin(f - h*1.9) + 0.3*sin(f*1.9 + o.x*5.0 - h*3.1) + 0.12); transformed.z += uBal*0.4*h*h*sin(f*0.8 + 1.0); }` : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>
      { vec4 w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w;
        #endif
        vAg = (modelMatrix * w).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAg; uniform float uCaus;${AG_GL}`)
      .replace("#include <fog_fragment>", `if (vAg.y < 0.01 && vAg.z < 0.012) {
        float m = agMan(agPlano(vAg)), d = agDist(vAg); vec3 w = agCorDe(vAg.y, m), nw = inverseTransformDirection(normal, viewMatrix);
        float up = smoothstep(-0.25, 0.75, nw.y), c = uCaus > 0.0 ? agRede(vAg.xz + vec2(vAg.y*0.35, vAg.y*0.8))*uCaus*up*exp(vAg.y*0.28)*mix(1.0,0.45,m*step(0.6,agKB)) : 0.0;
        gl_FragColor.rgb *= mix(vec3(1.42), w*1.9, 0.34); gl_FragColor.rgb *= 1.0 + c*3.4; gl_FragColor.rgb += w*c*0.16;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, w, agNeb(d,m));
      }
      else {
        #include <fog_fragment>
      }`);
  }; m.customProgramCacheKey = () => `carpaAgua${o.balanca ? (o.pende ? "p" : "b") : ""}`; return m;
};
/** casco escuro (contorno pintado) para coisa de dentro d'água: a linha some na neblina junto com o objeto */
export const casco = (g: THREE.BufferGeometry, e = 0.012, cor = "#12323a") => { const m = subagua(new THREE.MeshLambertMaterial({ color: cor, side: THREE.BackSide }), { caus: 0 }), b = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { b.call(m, s, r); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n transformed += normalize(normal)*${e.toFixed(4)};`); }; m.customProgramCacheKey = () => "carpaCasco" + e; const o = new THREE.Mesh(g, m); o.layers.set(NOINK); return o; };

// ---------------- superfície: de cima (reflexo do céu e do barranco, rede branca, faísca do sol) e de baixo (espelho claro)
export type CeuS = { hor: string; topo: string; margem: string; sol: V3; solCor: string };
export class Superficie {
  m: THREE.Mesh; u: Record<string, THREE.IUniform>;
  constructor(x0: number, x1: number, z0: number, z1: number, c: CeuS, o: { nx?: number; nz?: number; margZ?: number; off?: V3; corte?: boolean } = {}) {
    const col = (s: string) => ({ value: new THREE.Color(s) });
    this.u = { ...AG, uRug: { value: linear(rugaTex()) }, uHor: col(c.hor), uTopo: col(c.topo), uMarg: col(c.margem), uSol: { value: new THREE.Vector3(...c.sol).normalize() }, uSolC: col(c.solCor), uAnel: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uOff: { value: new THREE.Vector3(...(o.off ?? [0, 0, 0])) }, uMZ: { value: o.margZ ?? z0 }, uBrilho: { value: 1 } }; garanteTex(); this.u.agCau = AG.agCau;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, o.nx ?? 140, o.nz ?? 16).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `uniform float agT; varying vec3 vP; ${ONDA_GL} void main(){ vec3 q = position; q.y += agOnda(q.xz); vP = (modelMatrix*vec4(q,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.0); }`,
      fragmentShader: `varying vec3 vP; uniform sampler2D uRug; uniform vec3 uHor, uTopo, uMarg, uSol, uSolC, uOff; uniform vec4 uAnel[6]; uniform float uMZ, uBrilho; ${AG_GL}
      void main(){ vec3 p = vP - uOff, V = normalize(cameraPosition - vP); float D = distance(cameraPosition, vP), m = agMan(p);
        vec2 n = texture2D(uRug, p.xz*0.42+vec2(agT*0.021,agT*0.013)).xy + texture2D(uRug, p.xz*0.93+vec2(-agT*0.034,agT*0.027)).xy - 1.0; float an = 0.0;
        for (int i = 0; i < 6; i++) { vec4 a = uAnel[i]; if (a.w > 0.001) { float r = distance(p.xz, a.xy), e = (r - a.z)/(0.035+a.z*0.09), k = a.w*exp(-e*e); n += (p.xz-a.xy)/max(r,0.02)*k*1.6*sign(e+0.001); an += k; } }
        float rede = agRede(p.xz*1.05 + n*0.25);
        if (cameraPosition.y > vP.y) {
          float amp = mix(0.20, 0.07, smoothstep(1.5, 9.0, D)); vec3 N = normalize(vec3(n.x*amp, 1.0, n.y*amp)); float c = max(dot(N,V),0.0), fr = 0.03 + 0.97*pow(1.0-c, 3.6);
          vec3 R = reflect(-V, N); R.y = abs(R.y); float yb = R.z < -0.02 ? R.y/(-R.z)*(p.z-uMZ) : 9.0;
          vec3 env = mix(uHor, uTopo, smoothstep(0.03, 0.7, R.y)); env = mix(mix(uMarg*0.6, uMarg, smoothstep(0.0, 0.34, yb)), env, smoothstep(0.24, 0.52, yb + n.x*0.12));
          vec3 b = agCorDe(-0.42, m); b = mix(b, b*0.86, smoothstep(0.3,0.9,c)); vec3 col = mix(b, env, clamp(fr,0.0,0.9));
          float al = mix(mix(0.40, 0.72, clamp((mix(agKA,agKB,m)-0.3)*2.4,0.0,1.0)), 0.96, fr);
          float bri = rede*(0.55+0.45*n.y); col += vec3(1.0,1.0,0.96)*bri*0.55*uBrilho; al = clamp(al + bri*0.4, 0.0, 1.0);
          float s = pow(max(dot(R, uSol),0.0), 90.0); col += uSolC*s*1.6*uBrilho; float fa = smoothstep(0.82,0.91, texture2D(uRug, p.xz*vec2(0.62,2.6)+vec2(agT*0.05,-agT*0.04)).x*0.6 + texture2D(uRug, p.xz*vec2(0.9,3.7)-vec2(agT*0.06,agT*0.03)).y*0.6); col += uSolC*fa*0.9*uBrilho; al = clamp(al+fa, 0.0, 1.0);
          col += vec3(0.95,1.0,1.0)*an*0.55; al = clamp(al+an*0.6,0.0,1.0); gl_FragColor = vec4(col, al);
        } else {
          float k = mix(agKA,agKB,m), f = 1.0-exp(-k*agDist(p)*0.75); vec3 esp = mix(agCorDe(-0.10,m)*1.12, vec3(1.0), 0.22);
          float q = agRede(p.xz*vec2(0.9,0.55) + n*0.4 + 3.1), z = 0.5 + 0.5*sin(p.z*5.0 + n.x*2.2 + n.y*2.6 + p.x*1.1); vec3 col = esp*mix(0.66, 1.0, smoothstep(0.15,0.85,z)); col += vec3(1.0,1.0,0.95)*smoothstep(0.06,0.55,q)*0.75; col += an*0.7;
          col = mix(col, agCorDe(-0.2,m)*1.06, f*0.72); gl_FragColor = vec4(col, 0.97);
        } }` }));
    this.m.layers.set(NOINK); this.m.renderOrder = 2; this.m.frustumCulled = false;
  }
  /** anéis de onda: [x, z, raio, força] */
  aneis(l: number[][]) { const a = this.u.uAnel.value as THREE.Vector4[]; for (let i = 0; i < 6; i++) { const q = l[i]; if (q) a[i].set(q[0], q[1], q[2], Math.max(0, q[3])); else a[i].set(0, 0, 0, 0); } }
}
/** anel que nasce em t0 e abre: [x, z, raio, força] */
export const anel = (t: number, t0: number, x: number, z: number, f = 1, v = 1.1, dura = 1.4) => { const d = t - t0; return d < 0 || d > dura ? null : [x, z, 0.06 + v * Math.pow(d, 0.8), f * Math.pow(1 - d / dura, 1.6)]; };

// ---------------- frente do corte: véu leve e a linha d'água
export class Frente {
  g = new THREE.Group(); private esp = { value: 0.01 }; private op = { value: 0.1 };
  constructor(x0: number, x1: number) {
    const uni = { ...AG, uEsp: this.esp, uOp: this.op };
    const veu = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 2.5, 140, 1).translate((x0 + x1) / 2, -1.25, 0.002), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni,
      vertexShader: `uniform float agT; varying vec3 p; ${ONDA_GL} void main(){ p = position; if (p.y > -0.01) p.y = agOnda(p.xz); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader: `varying vec3 p; uniform float uOp; ${AG_GL} void main(){ float m = agMan(p + vec3(0.0,0.0,-0.9)); vec3 c = mix(agCorDe(p.y,m), vec3(1.0), 0.45*exp(p.y*5.0)); float a = mix(uOp*0.75, uOp*1.35, clamp(-p.y/2.4,0.0,1.0)) + 0.15*exp(p.y*9.0); gl_FragColor = vec4(c, a*mix(0.6,1.0,m)); }` }));
    veu.renderOrder = 3.6;
    const N = 260, P: number[] = [], S: number[] = [], I: number[] = []; for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; P.push(x, 0, 0.006, x, 0, 0.006); S.push(0, 1); if (i < N) { const b = i * 2; I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("s", new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I);
    const lin = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uni,
      vertexShader: `attribute float s; uniform float agT, uEsp; varying float v; varying float x; ${ONDA_GL} void main(){ vec3 p = position; float h = agOnda(p.xz), k = 1.0 + 0.35*sin(p.x*7.0+agT*1.7) + 0.25*sin(p.x*17.0-agT*2.3); p.y = s > 0.5 ? h + uEsp*0.55 : h - uEsp*5.0; v = s; x = p.x + k*0.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader: `varying float v, x; ${AG_GL} void main(){ float w = 0.5+0.5*sin(x*9.0+agT*2.1+2.0*sin(x*3.7-agT*1.1)); float cl = smoothstep(0.80,0.845,v)*(1.0-smoothstep(0.975,1.0,v)), e = smoothstep(0.62,0.78,v)*(1.0-smoothstep(0.79,0.84,v)), luz = smoothstep(0.0,0.75,v)*0.42;
        float m = agMan(vec3(x,0.0,-0.9)); vec3 a = agCorDe(-0.05,m); vec3 c = mix(a*1.05, agCorDe(-1.5,m)*0.75, e*0.8); c = mix(c, vec3(1.0,1.0,0.99), cl); float al = max(max(luz, e*0.55), cl*mix(0.8,1.0,w)); gl_FragColor = vec4(c, al*(1.0-smoothstep(0.985,1.0,v))); }` }));
    lin.renderOrder = 3.8; for (const o of [veu, lin]) { o.layers.set(NOINK); o.frustumCulled = false; this.g.add(o); }
  }
  update(cam: THREE.Camera, op: number) { this.esp.value = cl(0.0026 * cam.position.z, 0.0042, 0.0125); this.op.value = op; }
}

// ---------------- raios de sol em leque (um cartão com listras calculadas)
/** de onde sai o leque de raios (x, 2,4 m acima da água); cada plano da água verde tem o seu */
export const SOL_X = { value: -1.7 };
export const raios = (z: number, k: number, ordem: number, x0 = -4, x1 = 4) => {
  const f = { value: k }, m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 2.5).translate((x0 + x1) / 2, -1.25, z), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...AG, uK: f, uSx: SOL_X },
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }",
    fragmentShader: `varying vec3 p; uniform float uK, uSx; ${AG_GL} void main(){ float a = (p.x-uSx)/(2.4-p.y); float r = 0.5+0.5*sin(a*19.0+agT*0.30+1.8*sin(a*8.0-agT*0.21)); r *= 0.55+0.45*sin(a*47.0-agT*0.55+1.3); r = smoothstep(0.18,0.95,r);
      float o = r*exp(p.y*0.62)*smoothstep(0.0,-0.05,p.y)*uK; gl_FragColor = vec4(mix(agCorDe(-0.05,agMan(vec3(p.xy,-0.9))),vec3(1.0,1.0,0.9),0.5)*o, 1.0); }` }));
  m.layers.set(NOINK); m.renderOrder = ordem; m.frustumCulled = false; return { m, f };
};

// ---------------- bolhas: umas sempre subindo das plantas, outras de momentos marcados
/** [segundo, x, y, z, quantas, espalha (m), demora (s)] */
export type Sopro = [number, number, number, number, number, number, number];
export class Bolhas {
  m: THREE.Mesh; private u = { ...AG, uMap: { value: bolhaTex() }, uTr: { value: 0 } };
  constructor(fontes: V3[], porFonte: number, sopros: Sopro[]) {
    const g = new THREE.InstancedBufferGeometry(); g.copy(new THREE.PlaneGeometry(1, 1) as unknown as THREE.InstancedBufferGeometry); const P: number[] = [], Q: number[] = [];
    fontes.forEach((f, i) => { for (let k = 0; k < porFonte; k++) { const s = i * 31 + k; P.push(f[0] + (rnd(s) - 0.5) * 0.12, f[1], f[2] + (rnd(s + 0.5) - 0.5) * 0.1); Q.push(-1000, 0.009 + 0.016 * Math.pow(rnd(s + 0.2), 2), 0.26 + 0.14 * rnd(s + 0.8), rnd(s + 0.4)); } });
    sopros.forEach(([t, x, y, z, n, e, dem], i) => { for (let k = 0; k < n; k++) { const s = i * 57 + k + 900; P.push(x + (rnd(s) - 0.5) * e, y + (rnd(s + 0.3) - 0.5) * e * 0.5, z + (rnd(s + 0.5) - 0.5) * e * 0.6); Q.push(t + rnd(s + 0.7) * dem, 0.010 + 0.030 * Math.pow(rnd(s + 0.2), 2.2), 0.42 + 0.35 * rnd(s + 0.8), rnd(s + 0.4)); } });
    g.setAttribute("aP", new THREE.InstancedBufferAttribute(new Float32Array(P), 3)); g.setAttribute("aQ", new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); g.instanceCount = P.length / 3;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec3 aP; attribute vec4 aQ; uniform float agT, uTr; varying vec2 vU; varying float vA; varying vec3 vP;
      void main(){ vec3 p = aP; float s = aQ.y, h = -aP.y - 0.02, y; vA = 1.0; if (aQ.x < -500.0) { y = fract(agT*aQ.z/max(h,0.1)*0.62 + aQ.w)*h; } else { float a = uTr - aQ.x; y = a*aQ.z + 0.5*a*a*0.25; if (a < 0.0 || y > h) vA = 0.0; s *= smoothstep(0.0,0.12,a); }
        p.y += y; p.x += 0.020*sin(y*9.0+aQ.w*40.0); p.z += 0.014*cos(y*8.0+aQ.w*30.0); s *= vA*(0.75+0.5*y/max(h,0.1)); vU = uv; vec4 w = modelMatrix*vec4(p,1.0); vP = w.xyz; vec4 v = viewMatrix*w; v.xy += position.xy*2.0*s*vec2(1.0+0.06*sin(agT*9.0+aQ.w*50.0),1.0-0.06*sin(agT*9.0+aQ.w*50.0)); gl_Position = projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vU; varying float vA; varying vec3 vP; uniform sampler2D uMap; ${AG_GL} void main(){ vec4 c = texture2D(uMap,vU); if (c.a*vA < 0.02) discard; float m = agMan(vP); c.rgb = mix(c.rgb, agCorDe(vP.y,m)*1.2, 0.25+0.5*(1.0-exp(-mix(agKA,agKB,m)*agDist(vP)))); gl_FragColor = c; }` }));
    this.m.layers.set(NOINK); this.m.renderOrder = 2.4; this.m.frustumCulled = false;
  }
  update(t: number) { this.u.uTr.value = t; }
}

// ---------------- bolinhas de alga: aparecem com o verde, balançam, correm para a boca que coa e somem
export class Algas {
  m: THREE.Mesh; private g: THREE.InstancedBufferGeometry; private u = { ...AG, uV: { value: 0 }, uB: { value: new THREE.Vector4(0, 0, 0, 0) }, uRas: { value: new THREE.Vector4(0, 0, 0, 0) }, uTR: { value: 0 } };
  constructor(private n: number) {
    const g = new THREE.InstancedBufferGeometry(); g.copy(new THREE.PlaneGeometry(1, 1) as unknown as THREE.InstancedBufferGeometry); this.g = g; const P: number[] = [], Q: number[] = [];
    for (let i = 0; i < n; i++) { const fr = rnd(i + 0.11), z = -0.06 - 2.7 * Math.pow(fr, 0.72), l = 1.5 + 0.55 * -z; P.push((rnd(i + 0.37) - 0.5) * 2 * l, -0.03 - 2.42 * rnd(i + 0.71), z); Q.push(rnd(i + 0.53), 0.0045 + 0.0105 * Math.pow(rnd(i + 0.19), 2.6) + (i % 41 === 0 ? 0.008 : 0), rnd(i + 0.83), rnd(i + 0.97)); }
    g.setAttribute("aP", new THREE.InstancedBufferAttribute(new Float32Array(P), 3)); g.setAttribute("aQ", new THREE.InstancedBufferAttribute(new Float32Array(Q), 4));
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: false, alphaToCoverage: true, uniforms: this.u,
      vertexShader: `attribute vec3 aP; attribute vec4 aQ; uniform float uV, uTR; uniform vec4 uB, uRas; varying vec2 vU; varying vec4 vQ; varying vec3 vP; varying float vM; ${AG_GL.replace("uniform sampler2D agCau;", "").replace(/float agRede[^\n]*/, "")}
      void main(){ vec3 p = aP; float s = aQ.y, f = agT*0.42 + aQ.x*40.0; p += vec3(0.055*sin(f), 0.045*sin(f*0.83+aQ.z*20.0), 0.04*cos(f*0.71));
        float dens = uV*1.05; if (agR < 50.0) dens = agMan(vec3(aP.xy, -0.9)); if (p.z > -0.62) dens *= 0.5; s *= smoothstep(aQ.w-0.12, aQ.w+0.02, dens);
        if (uRas.w > 0.0) { vec2 d = p.xy - uB.xyz.xy; float at = smoothstep(0.05,-0.25,d.x)*smoothstep(uRas.w,uRas.w*0.5,abs(d.y)); s *= 1.0 - 0.94*at; }
        if (uB.w > 0.0) { vec3 d = p - uB.xyz; float r = length(d*vec3(1.0,1.0,0.75)), w = smoothstep(uB.w, uB.w*0.72, r), u = fract(uTR*(1.15+0.8*aQ.z) + aQ.x), k = 1.0 - pow(u, 1.8); vec3 q = uB.xyz + d*k; q.xy += 0.05*vec2(sin(u*9.0+aQ.x*30.0),cos(u*8.0+aQ.z*30.0))*(1.0-u); p = mix(p, q, w); s = mix(s, max(s,0.0085)*smoothstep(0.0,0.12,u)*(1.0-smoothstep(0.86,1.0,u))*step(aQ.w,uV+0.05), w); }
        vU = uv*2.0-1.0; vQ = aQ; vec4 w4 = modelMatrix*vec4(p,1.0); vP = w4.xyz; vM = agMan(agPlano(vP)); vec4 v = viewMatrix*w4; if (s < 0.0006) { gl_Position = vec4(2.0,2.0,2.0,1.0); return; } v.xy += position.xy*2.0*s; gl_Position = projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vU; varying vec4 vQ; varying vec3 vP; varying float vM; ${AG_GL} void main(){ float r = length(vU); float a = 1.0-smoothstep(0.90,1.0,r); if (a < 0.06) discard;
        vec3 c = vQ.z < 0.34 ? vec3(0.36,0.72,0.06) : vQ.z < 0.62 ? vec3(0.62,0.88,0.10) : vQ.z < 0.86 ? vec3(0.16,0.52,0.07) : vec3(0.86,0.90,0.22);
        float l = dot(vec3(vU, sqrt(max(0.0,1.0-r*r))), normalize(vec3(-0.45,0.75,0.5))); c *= 0.62+0.62*l; c = mix(c, vec3(0.05,0.17,0.04), smoothstep(0.70,0.86,r)); c += vec3(1.0,1.0,0.8)*(1.0-smoothstep(0.10,0.22,length(vU-vec2(-0.34,0.40))))*0.9;
        float f = agNeb(agDist(vP),vM); c = mix(c, agCorDe(vP.y,vM), f); gl_FragColor = vec4(c, a); }` }));
    this.m.layers.set(NOINK); this.m.renderOrder = 0.8; this.m.frustumCulled = false;
  }
  update(t: number, v: number, plano: string) {
    this.m.visible = v > 0.2 || mancha(t) < 50; const b = boca(t); this.u.uV.value = v; this.u.uTR.value = t; this.g.instanceCount = this.n;
    if (b) { this.u.uB.value.set(...b.p, b.raio * (plano === "s17" ? ramp(t, 21.5, 21.8) : 1)); this.u.uRas.value.w = plano === "s18" ? 0.42 : 0; } else this.u.uB.value.w = this.u.uRas.value.w = 0;
  }
}

// ---------------- poeirinha
export class Poeirinha {
  p: THREE.Points; private a: THREE.BufferAttribute;
  constructor(private n: number) { const g = new THREE.BufferGeometry(); this.a = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute("position", this.a); this.p = new THREE.Points(g, new THREE.PointsMaterial({ map: brilhoTex(), color: "#f2fff6", size: 0.02, transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false })); this.p.layers.set(NOINK); this.p.renderOrder = 2.3; this.p.frustumCulled = false; }
  update(t: number, op: number) { for (let i = 0; i < this.n; i++) { const z = -0.12 - 2.2 * rnd(i + 0.2), l = 1.3 + 0.5 * -z; this.a.setXYZ(i, (rnd(i + 0.4) - 0.5) * 2 * l + 0.09 * Math.sin(t * 0.31 + i), -0.06 - 2.3 * rnd(i + 0.6) + 0.07 * Math.sin(t * 0.43 + i * 1.7), z + 0.06 * Math.cos(t * 0.37 + i * 2.3)); } this.a.needsUpdate = true; (this.p.material as THREE.PointsMaterial).opacity = op; }
}
/** brilho macio somado (sol atrás da superfície) */
export const brilho = (cor: string, op: number, w: number, h: number, ordem = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: haloTex(), color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); m.layers.set(NOINK); m.renderOrder = ordem; return m; };

const TOM: Record<string, V3[]> = { s18: [[0.86, 0.98, 1.25], [0.72, 0.98, 1.5], [0.7, 1.0, 1.5]], s19: [[0.80, 0.86, 0.72], [0.74, 0.82, 0.76], [0.6, 0.74, 0.7]], s20: [[1.06, 1.0, 0.9], [1.22, 1.03, 0.9], [1.3, 1.04, 0.9]] };
/** acerta cor, turvação e mancha do quadro; devolve o verde que vale */
export const corAgua = (t: number, plano: string) => {
  const v = verde(t), man = mancha(t); AG.agT.value = TL(t); AG.agR.value = man;
  if (man < 50) { AG.agKA.value = corDe(0, CA); AG.agKB.value = corDe(mix(0.72, 1, v), CB); } else { AG.agKA.value = AG.agKB.value = corDe(v, CA); corDe(v, CB); }
  // perto da lama (s21–s23) o assunto está no fundo: água um tico mais limpa
  const f = plano === "s21" || plano === "s22" || plano === "s23" ? 0.72 : plano === "s26" ? 0.9 : 1; AG.agKA.value *= f; AG.agKB.value *= f;
  // um tom para cada plano da água verde: s18 mais fria, s19 mais funda, s20 mais dourada
  const tom = TOM[plano]; if (tom) for (const c of [CA, CB]) for (let i = 0; i < 3; i++) { c[i].r *= tom[i][0]; c[i].g *= tom[i][1]; c[i].b *= tom[i][2]; } return v;
};

/** leque de raios do sol (ar): plano para virar para a câmera; `t` anda, `k` = força */
export const leque = (cor: string) => { const u = { t: { value: 0 }, k: { value: 1 }, c: { value: new THREE.Color(cor) } }; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: "varying vec2 v; void main(){ v = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }", fragmentShader: "varying vec2 v; uniform float t, k; uniform vec3 c; void main(){ float r = length(v), a = atan(v.y,v.x); float s = 0.5+0.5*sin(a*14.0+t*0.5+1.2*sin(a*5.0)); s = smoothstep(0.35,0.95,s)*(0.6+0.4*sin(a*31.0-t*0.7)); float o = s*smoothstep(1.0,0.12,r)*smoothstep(0.02,0.22,r)*k; gl_FragColor = vec4(c*o,1.0); }" })); m.layers.set(NOINK); m.frustumCulled = false; return { m, t: u.t, k: u.k }; };
