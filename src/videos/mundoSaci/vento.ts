// O REDEMOINHO: funil de poeira em shader (3 cascas com riscos em espiral), fitas claras de vento subindo em hélice, folhas e palha
// girando, rolos de poeira na base e pó miúdo. Serve em qualquer tamanho (r = raio da base, alt = altura, f = força).
//   ordem de desenho: casca de trás 2 | miolo escuro 2,5 | (cartões acesos do elenco: 3) | casca da frente 4 | fitas 5 (as de trás ficam apagadas)
//   `cinto` aperta o funil na altura do laço (s01); `olhos` abre uma clareira escura no meio para os olhos acesos aparecerem (s27–s28).
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { NOINK } from "../pisa/ink";
import { Nuvem, TAU, brilhoTex, folhaTex, lamb, rnd } from "./objetos";

/** oco escuro no meio do vento: escuro cheio no centro, some na beirada em espiral */
const mioloTex = () => ctex("saciMiolo", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 126); gr.addColorStop(0, "rgba(12,9,30,0.97)"); gr.addColorStop(0.5, "rgba(16,12,38,0.93)"); gr.addColorStop(0.78, "rgba(34,24,52,0.5)"); gr.addColorStop(1, "rgba(50,36,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 5; k++) { g.strokeStyle = "rgba(150,120,130,0.16)"; g.lineWidth = 5; g.beginPath(); g.ellipse(128, 128, 62 + k * 13, 20 + k * 11, -0.12, 0.4 + k, 4.6 + k); g.stroke(); } });
export type Sopro = { x: number; y?: number; z: number; r: number; alt: number; f: number; cinto?: [number, number]; olhos?: number; giro?: number; /** poeira mais clara (visto de longe) */ claro?: number; /** 1 = fitas afinam nas beiradas do funil (visto de perto elas acabavam numa reta em pé) */ afina?: number };
/** `uOnda` amassa o cone (giro de 2 e 3 lobos): sem isto a beirada do funil era uma reta em pé */
const FUNIL = `uniform float uT, uR, uAlt, uW, uOnda; uniform vec2 uCinto;
  vec3 funil(float h, float a, float k){ float R = uR*(0.42+0.35*h+1.15*h*h)*k; float d = (h*uAlt-uCinto.x)/0.15; R *= 1.0-uCinto.y*exp(-d*d); R *= 1.0+uOnda*(0.095*sin(a*2.0-h*9.0+uT*6.5)+0.055*sin(a*3.0+h*17.0+uT*9.0));
    float s = uR*(0.22+0.6*h)*h; return vec3(s*sin(uT*3.1+h*4.2)+cos(a)*R, h*uAlt, 0.7*s*cos(uT*2.7+h*3.6)+sin(a)*R); }`;
/** o mesmo funil no JS (folhas, corda) */
export const raioFunil = (h: number, s: Sopro) => { let R = s.r * (0.42 + 0.35 * h + 1.15 * h * h); if (s.cinto) { const d = (h * s.alt - s.cinto[0]) / 0.15; R *= 1 - s.cinto[1] * Math.exp(-d * d); } return R; };
const centro = (h: number, s: Sopro, t: number): [number, number] => { const k = s.r * (0.22 + 0.6 * h) * h; return [k * Math.sin(t * 3.1 + h * 4.2), 0.7 * k * Math.cos(t * 2.7 + h * 3.6)]; };

export class Redemoinho {
  g = new THREE.Group();
  private u = { uT: { value: 0 }, uR: { value: 0.3 }, uAlt: { value: 1.5 }, uW: { value: 1.25 }, uF: { value: 1 }, uCinto: { value: new THREE.Vector2(0, 0) }, uOlhos: { value: 0 }, uOnda: { value: 1 }, uAfina: { value: 0 }, uCla: { value: new THREE.Color("#f6e2bd") }, uEsc: { value: new THREE.Color("#7d5f55") }, uQ: { value: new THREE.Color("#ffd6a4") }, uFrio: { value: new THREE.Color("#a9bcf2") } };
  private folhas: { im: THREE.InstancedMesh; d: { h: number; a: number; v: number; w: number; k: number; s: number; e: [number, number, number] }[] }[] = [];
  private base: Nuvem; private miolo: THREE.Mesh; private po: THREE.Points; private pd: number[][] = []; private n: number;
  constructor(o: { folhas?: number; semente?: number; tipos?: number[]; tamFolha?: number; poeira?: string; /** só fitas, folhas e pó (sem funil nem poeira na base) */ leve?: boolean } = {}) {
    const S = o.semente ?? 1, tipos = o.tipos ?? [0, 1, 4, 2, 4]; this.n = o.folhas ?? 120;
    const casca = (k: number, lado: THREE.Side, ordem: number, op: number) => {
      const g = new THREE.PlaneGeometry(1, 1, 56, 40), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: lado, uniforms: { ...this.u, uK: { value: k }, uOp: { value: op }, uFre: { value: lado === THREE.FrontSide ? 1 : 0 } },
        vertexShader: `${FUNIL} uniform float uK; varying float vA, vH; varying vec3 vP, vN, vV; void main(){ vH = uv.y; vA = uv.x; float a = -uv.x*${TAU.toFixed(6)}; vP = funil(vH, a, uK);
          vec3 p2 = funil(min(vH+0.02,1.02), a, uK), p3 = funil(vH, a-0.05, uK); vN = normalize(normalMatrix*cross(p3-vP, p2-vP)); vec4 mv = modelViewMatrix*vec4(vP,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform float uT, uW, uF, uK, uOp, uFre, uOlhos, uR; uniform vec3 uCla, uEsc, uQ, uFrio; varying float vA, vH; varying vec3 vP, vN, vV;
          float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
          float pn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); float x0 = mod(i.x,per), x1 = mod(i.x+1.0,per); return mix(mix(hs(vec2(x0,i.y)),hs(vec2(x1,i.y)),f.x), mix(hs(vec2(x0,i.y+1.0)),hs(vec2(x1,i.y+1.0)),f.x), f.y); }
          void main(){ float u = vA - uT*uW*(1.15-0.35*uK) + vH*2.6; float o = uK*31.0;
            float n1 = pn(vec2(u*3.0, vH*11.0-uT*2.4+o), 3.0), n2 = pn(vec2(u*7.0, vH*26.0-uT*4.0+o), 7.0), n = n1*0.62+n2*0.38;
            float a = 0.4 + 0.2*(1.0-vH) + 0.6*smoothstep(0.38, 0.66, n); a *= smoothstep(0.0, 0.05, vH)*(1.0-smoothstep(0.62+0.3*n1, 1.0, vH));
            float e = abs(dot(normalize(vN), normalize(vV))); a *= smoothstep(0.03, 0.62, e);
            float lz = 0.5+0.5*clamp((-vP.x*0.8+vP.z*0.5)/(uR*1.2),-1.0,1.0);
            vec3 c = mix(uEsc, uCla, smoothstep(0.34, 0.68, n)); c *= mix(uFrio*0.9, uQ*1.1, lz*0.8)*(0.8+0.3*vH); if (uFre < 0.5) c *= 0.72;
            vec2 q = (vP.xy-vec2(0.0,1.27))/vec2(0.47,0.54); float q2 = dot(q,q); a *= 1.0-uOlhos*uFre*0.97*exp(-q2*q2);
            gl_FragColor = vec4(c, clamp(a*uOp*uF, 0.0, 1.0));
            #include <colorspace_fragment>
          }` });
      const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.layers.set(NOINK); x.userData.veu = true; x.renderOrder = ordem; this.g.add(x);
    };
    this.leve = !!o.leve; if (!o.leve) { casca(1, THREE.BackSide, 2, 0.92); casca(0.7, THREE.BackSide, 2.1, 0.85); casca(0.42, THREE.FrontSide, 2.2, 0.95); casca(0.75, THREE.FrontSide, 4, 0.7); casca(1, THREE.FrontSide, 4.1, 0.86); }
    if (!o.leve) { // casca invisível que só escreve profundidade, por último: tira o traço preto do fundo de cima do vento e o mantém em foco
      const m = new THREE.ShaderMaterial({ transparent: true, colorWrite: false, depthWrite: true, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `${FUNIL} varying float vH; void main(){ vH = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(funil(vH, -uv.x*6.283185, 0.985),1.0); }`, fragmentShader: "uniform float uF; varying float vH; void main(){ if (vH > 0.86 || uF < 0.5) discard; gl_FragColor = vec4(0.0); }" });
      const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 40, 24), m); x.frustumCulled = false; x.layers.set(NOINK); x.renderOrder = 60; this.g.add(x);
    }
    { // fitas de vento em hélice
      const P: number[] = [], F: number[] = [], ix: number[] = [], NF = 11, NS = 34; let v = 0;
      for (let i = 0; i < NF; i++) { for (let j = 0; j <= NS; j++) for (const s of [-1, 1]) { P.push(j / NS, s, rnd(S + i * 3.7)); F.push(rnd(S + i * 5.1 + 2), 0.45 + rnd(S + i * 7.3) * 0.5, 0.8 + rnd(S + i * 2.9) * 0.7, 0.6 + rnd(S + i * 1.7) * 0.8); if (s > 0 && j < NS) { const b = v + j * 2; ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } v += (NS + 1) * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aF", new THREE.Float32BufferAttribute(F, 4)); g.setIndex(ix);
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: this.u,
        vertexShader: `${FUNIL} uniform float uAfina; attribute vec4 aF; varying float vS, vO; varying vec3 vP; void main(){ float u = position.x, h0 = fract(position.z+uT*0.55*aF.z); float h = h0*0.95+u*0.13; float a = aF.x*6.2832+u*6.2832*aF.y+uT*uW*6.2832*0.9*aF.z*-1.0;
          vP = funil(min(h,1.05), -a*-1.0, 1.05); vec3 tg = funil(min(h,1.05), a+0.05, 1.05)-funil(min(h,1.05), a-0.05, 1.05); float vira = smoothstep(0.02,0.7,abs(tg.x)/max(1e-5,length(tg.xz))); /* 0 onde a fita dobra para trás */ float w = uR*0.075*sin(3.1416*u)*(0.55+0.9*h)*aF.w*mix(1.0, vira, uAfina); vP.y += position.y*w; vS = position.y; float fr = smoothstep(-0.25,0.35,sin(a)); vO = sin(3.1416*clamp(h0,0.0,1.0))*(0.28+0.72*fr); gl_Position = projectionMatrix*modelViewMatrix*vec4(vP,1.0); }`,
        fragmentShader: `uniform float uF, uOlhos; uniform vec3 uCla; varying float vS, vO; varying vec3 vP; void main(){ vec3 c = vS > -0.25 ? vec3(1.0,0.93,0.78)*1.06 : vec3(0.70,0.62,0.66); vec2 q = (vP.xy-vec2(0.0,1.3))/vec2(0.6,0.52); float q2 = dot(q,q), a = vO*uF*0.92*(1.0-uOlhos*0.98*exp(-q2*q2)); gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }` });
      const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.layers.set(NOINK); x.userData.veu = true; x.renderOrder = 5; this.g.add(x);
    }
    this.miolo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mioloTex(), color: "#ffffff", transparent: true, depthWrite: false, fog: false })); this.miolo.layers.set(NOINK); this.miolo.renderOrder = 2.5; this.g.add(this.miolo);
    const geo = new THREE.PlaneGeometry(1, 1); tipos.forEach((k, q) => { const n = Math.ceil(this.n / tipos.length), tx = folhaTex(k), im = new THREE.InstancedMesh(geo, lamb({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.34 }), n);
      im.frustumCulled = false; im.layers.set(NOINK); im.renderOrder = 1; const d = []; for (let i = 0; i < n; i++) { const j = S * 100 + q * 57 + i; d.push({ h: rnd(j), a: rnd(j + 0.3) * TAU, v: 0.18 + rnd(j + 0.6) * 0.3, w: 0.75 + rnd(j + 1.1) * 0.6, k: 0.75 + Math.pow(rnd(j + 1.9), 2) * 1.0, s: (k === 4 ? 1.15 : 1) * (o.tamFolha ?? 1) * (0.65 + rnd(j + 2.3) * 0.7), e: [rnd(j + 3) * TAU, rnd(j + 4) * TAU, rnd(j + 5) * TAU] as [number, number, number] }); } this.folhas.push({ im, d }); this.g.add(im); });
    this.base = new Nuvem(this.g, 16, 3.5); this.corPo = new THREE.Color(o.poeira ?? "#c9b096");
    const pp = new THREE.BufferGeometry(); for (let i = 0; i < 170; i++) this.pd.push([rnd(S + i), rnd(S + i + 0.4) * TAU, 0.6 + rnd(S + i * 1.3) * 0.9, 0.2 + rnd(S + i * 2.1) * 0.5]); pp.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(170 * 3), 3));
    this.po = new THREE.Points(pp, new THREE.PointsMaterial({ map: brilhoTex(), color: "#ffe9c2", size: 0.018, transparent: true, opacity: 0.9, depthWrite: false, fog: false })); this.po.frustumCulled = false; this.po.layers.set(NOINK); this.po.renderOrder = 5; this.g.add(this.po);
  }
  private corPo: THREE.Color; private leve: boolean;
  /** null = some */
  update(t: number, cam: THREE.Camera, s: Sopro | null) {
    this.g.visible = !!s && s.f > 0.01; if (!s || !this.g.visible) return;
    const u = this.u, W = s.giro ?? 1.25; this.g.position.set(s.x, s.y ?? 0, s.z); u.uT.value = t; u.uR.value = s.r; u.uAlt.value = s.alt; u.uF.value = Math.min(1, s.f * 1.2); u.uW.value = W; u.uCinto.value.set(s.cinto?.[0] ?? 0, s.cinto?.[1] ?? 0); u.uOlhos.value = s.olhos ?? 0; u.uOnda.value = s.cinto ? 0.35 : 1; u.uAfina.value = s.afina ?? 0; u.uCla.value.set("#f6e2bd").multiplyScalar(s.claro ?? 1); u.uEsc.value.set("#7d5f55").multiplyScalar(s.claro ?? 1);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), tf = 0.05 + 0.085 * Math.min(1, s.r / 0.5);
    for (const { im, d } of this.folhas) { d.forEach((f, i) => { const h = (f.h + t * f.v) % 1, a = f.a - t * W * TAU * f.w * (1.05 - 0.3 * h), R = raioFunil(h, s) * f.k + s.r * 0.12, [cx, cz] = centro(h, s, t); p.set(cx + Math.cos(a) * R, h * s.alt * 1.04 + 0.03, cz + Math.sin(a) * R);
        let k = f.s * tf * Math.min(1, h * 9) * Math.min(1, (1 - h) * 6) * (i / d.length < s.f ? 1 : 0); if (s.olhos && p.z > 0 && Math.abs(p.x) < 0.5 && Math.abs(p.y - 1.22) < 0.45) k *= 1 - s.olhos;
        e.set(f.e[0] + t * 5 * f.w, f.e[1] + t * 4 * f.w, f.e[2] + t * 3); M.compose(p, q.setFromEuler(e), sc.set(k, k, k)); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; }
    const pp = this.po.geometry.attributes.position as THREE.BufferAttribute; this.pd.forEach(([h0, a0, k, v], i) => { const h = (h0 + t * v) % 1, a = a0 - t * W * TAU * 0.9, R = raioFunil(h, s) * k + s.r * 0.1; pp.setXYZ(i, Math.cos(a) * R, h * s.alt, Math.sin(a) * R); }); pp.needsUpdate = true; (this.po.material as THREE.PointsMaterial).size = 0.022 + 0.03 * Math.min(1, s.r / 0.5);
    this.base.inicio(); for (let i = 0; i < (this.leve ? 0 : 16); i++) { const v = (rnd(i + 3) + t * 0.9) % 1, a = rnd(i + 9) * TAU - t * 5.5 - v * 2, R = s.r * (0.35 + 1.25 * v); this.base.poe(Math.cos(a) * R, 0.41 * s.r * (0.75 + 1.15 * v), Math.sin(a) * R * 0.8, s.r * (0.75 + 1.15 * v), 0.62 * Math.sin(Math.PI * v) * s.f, a, this.corPo, cam); } this.base.fim();
    const ol = s.olhos ?? 0; this.miolo.visible = ol > 0.01; this.miolo.position.set(0, 1.2, 0.05); this.miolo.scale.set(1.22, 1.3, 1); this.miolo.quaternion.copy(cam.quaternion); (this.miolo.material as THREE.MeshBasicMaterial).opacity = Math.min(1, ol * 1.0);
  }
}

/** folhas correndo no chão com a rajada: `anda` = metros já andados (integral do vento), `f` = força agora (pulo) */
export class FolhasNoChao {
  g = new THREE.Group(); private ims: { im: THREE.InstancedMesh; d: number[][] }[] = [];
  constructor(n: number, private x0: number, private x1: number, private z0: number, private z1: number, tipos = [0, 1, 4], sem = 5, private tam = 0.085) {
    const geo = new THREE.PlaneGeometry(1, 1); tipos.forEach((k, q) => { const c = Math.ceil(n / tipos.length), tx = folhaTex(k), im = new THREE.InstancedMesh(geo, lamb({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.22 }), c); im.frustumCulled = false; im.layers.set(NOINK);
      this.ims.push({ im, d: Array.from({ length: c }, (_, i) => { const j = sem * 31 + q * 101 + i; return [rnd(j), rnd(j + 0.5), 0.7 + rnd(j + 1) * 0.8, rnd(j + 2) * TAU, 0.6 + rnd(j + 3) * 0.8]; }) }); this.g.add(im); });
  }
  update(t: number, anda: number, f: number) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), L = this.x1 - this.x0;
    for (const { im, d } of this.ims) { d.forEach(([a, b, v, r, k], i) => { const x = this.x0 + ((a * L + anda * v) % L + L) % L, pul = f * Math.abs(Math.sin(t * 5 * v + r)) * 0.28 * k; const borda = Math.min(1, (x - this.x0) * 2, (this.x1 - x) * 2);
        p.set(x, 0.022 + pul, this.z0 + b * (this.z1 - this.z0) + 0.15 * f * Math.sin(t * 2 + r)); e.set(-Math.PI / 2 + pul * 5 * Math.sin(t * 7 + r), pul * 4, r + anda * 2.2 * v); M.compose(p, q.setFromEuler(e), s.setScalar(this.tam * k * Math.max(0.01, borda))); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; }
  }
}

/** riscos de rajada (vento de desenho): traços compridos que correm e se enrolam na ponta; `dir` 1 = para a direita, `sobe` = para cima */
export class Rajada {
  g = new THREE.Group(); private m: THREE.ShaderMaterial;
  constructor(n: number, X: number, y0: number, y1: number, z0: number, z1: number, o: { sobe?: boolean; sem?: number; larg?: number } = {}) {
    const P: number[] = [], F: number[] = [], B: number[] = [], ix: number[] = [], NS = 40, S = o.sem ?? 2; let v = 0;
    for (let i = 0; i < n; i++) { for (let j = 0; j <= NS; j++) for (const s of [-1, 1]) { P.push(j / NS, s, i); F.push(rnd(S + i * 1.3), y0 + (y1 - y0) * ((i + rnd(S + i)) / n), z0 + (z1 - z0) * rnd(S + i * 2.7), 0.7 + rnd(S + i * 3.1) * 0.6); B.push(1.0 + rnd(S + i * 4.1) * 1.2, rnd(S + i * 5.7) * TAU); if (s > 0 && j < NS) { const b = v + j * 2; ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } v += (NS + 1) * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aF", new THREE.Float32BufferAttribute(F, 4)); g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 2)); g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uF: { value: 0 }, uX: { value: X }, uL: { value: o.larg ?? 0.016 }, uS: { value: o.sobe ? 1 : 0 } },
      vertexShader: `uniform float uT, uX, uL, uS; attribute vec4 aF; attribute vec2 aB; varying float vO; void main(){ float u = position.x, c = fract(aF.x+uT*0.55*aF.w), x = mix(-uX-aB.x, uX, c)+u*aB.x; vec3 p = vec3(x, aF.y+0.09*sin(x*2.2+aB.y), aF.z);
        float cu = smoothstep(0.78,1.0,u); float an = cu*5.0; p.x += cu*(-0.10)*(1.0-cos(an)); p.y += cu*0.11*sin(an); p.y += position.y*uL*sin(3.1416*min(u*1.05,1.0))*aF.w; if (uS > 0.5) p = vec3(p.y, p.x, p.z);
        vO = sin(3.1416*c)*(0.35+0.65*u); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader: "uniform float uF; varying float vO; void main(){ gl_FragColor = vec4(0.93,0.93,1.0, vO*uF*0.6); }" });
    const x = new THREE.Mesh(g, this.m); x.frustumCulled = false; x.layers.set(NOINK); x.renderOrder = 0.8; this.g.add(x);
  }
  update(t: number, f: number) { this.g.visible = f > 0.01; this.m.uniforms.uT.value = t; this.m.uniforms.uF.value = f; }
}
