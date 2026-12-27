// PEGADAS AFUNDADAS (agente do cenário): cada pegada é um quadrado de chão com relevo de verdade (o raio de visão anda por dentro do buraco),
// parede do barro, beira levantada, água no fundo que reflete o céu e brilho do lampião e da lua. Multiplica o chão que está embaixo, então serve em qualquer chão.
//   PEZINHO: pé de criança descalço, 0,235 m, 5 dedos e calcanhar, dedos para +x (o desenho é de pé DIREITO; o esquerdo é o espelho)
//   BOTINA:  sola de botina, 0,33 m, salto e frisos, ponta para +x
import * as THREE from "three";
import { NOINK, TAU, rnd } from "./cen_mata";
import { V3 } from "./contrato";

type G2 = CanvasRenderingContext2D;
const S = 2048; // pontos por metro no desenho
const alto = (w: number, h: number, f: (g: G2) => void) => { const cv = document.createElement("canvas"); cv.width = Math.round(w * S); cv.height = Math.round(h * S); const g = cv.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height / 2); g.scale(S, S); g.globalCompositeOperation = "lighter"; f(g); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; };
const elip = (g: G2, x: number, y: number, a: number, b: number, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
/** sola do pé: calcanhar redondo, cintura do lado de dentro, bola do pé larga. dentro = -y (dedão) */
const sola = (g: G2, k = 0) => { g.beginPath(); g.moveTo(-0.112 - k, 0.002); g.bezierCurveTo(-0.112 - k, -0.036 - k, -0.066, -0.037 - k, -0.045, -0.026 - k); g.bezierCurveTo(-0.018, -0.012 - k, 0.0, -0.030 - k, 0.022, -0.046 - k); g.bezierCurveTo(0.050 + k, -0.058 - k, 0.070 + k, -0.034, 0.066 + k, -0.004); g.bezierCurveTo(0.064 + k, 0.026, 0.048, 0.052 + k, 0.018, 0.052 + k); g.bezierCurveTo(-0.016, 0.052 + k, -0.040, 0.044 + k, -0.066, 0.040 + k); g.bezierCurveTo(-0.098, 0.036 + k, -0.112 - k, 0.028, -0.112 - k, 0.002); g.closePath(); g.fill(); };
const DEDOS: [number, number, number, number][] = [[0.104, -0.0415, 0.0245, 0.0165], [0.1125, -0.0105, 0.0165, 0.0085], [0.1055, 0.0115, 0.0155, 0.0080], [0.0935, 0.0325, 0.0140, 0.0076], [0.0775, 0.0520, 0.0125, 0.0072]];
let _pe: THREE.Texture | null = null, _bo: THREE.Texture | null = null;
const BL = (px: number) => `blur(${px}px)`;
/** vermelho = fundura; verde = beira levantada */
const pezinho = () => _pe ??= alto(0.32, 0.2, (g) => {
  g.filter = BL(20); g.fillStyle = "rgb(0,255,0)"; sola(g, 0.012); for (const [x, y, a, b] of DEDOS) elip(g, x + 0.004, y, a + 0.011, b + 0.007);
  g.filter = BL(5); g.fillStyle = "rgb(190,0,0)"; sola(g); for (const [x, y, a, b] of DEDOS) elip(g, x, y, a, b);
  g.filter = BL(20); g.fillStyle = "rgb(60,0,0)"; elip(g, -0.075, 0.002, 0.026, 0.026); elip(g, 0.032, -0.004, 0.024, 0.036); g.fillStyle = "rgb(60,0,0)"; for (const [x, y, a, b] of DEDOS) elip(g, x + a * 0.2, y, a * 0.6, b * 0.6);
});
/** a pegada ESTRELA do s16: o mesmo pé, com os dedos abertos em leque para lerem de longe. azul = contorno de tinta */
const LEQUE: [number, number, number, number][] = [[0.106, -0.0500, 0.0215, 0.0185], [0.1205, -0.0120, 0.0155, 0.0112], [0.1125, 0.0185, 0.0145, 0.0105], [0.0965, 0.0460, 0.0135, 0.0100], [0.0740, 0.0700, 0.0125, 0.0095]];
let _es: THREE.Texture | null = null;
const estrela = () => _es ??= alto(0.36, 0.26, (g) => {
  g.filter = BL(16); g.fillStyle = "rgb(0,255,0)"; sola(g, 0.017); for (const [x, y, a, b] of LEQUE) elip(g, x + 0.003, y, a + 0.016, b + 0.014);
  g.filter = BL(2); g.fillStyle = "rgb(0,0,255)"; sola(g, 0.0075); for (const [x, y, a, b] of LEQUE) elip(g, x, y, a + 0.0066, b + 0.0066);
  g.filter = BL(4); g.fillStyle = "rgb(200,0,0)"; sola(g); for (const [x, y, a, b] of LEQUE) elip(g, x, y, a, b);
  g.filter = BL(18); g.fillStyle = "rgb(55,0,0)"; elip(g, -0.075, 0.002, 0.026, 0.026); elip(g, 0.032, -0.004, 0.024, 0.036);
});
const botina = () => _bo ??= alto(0.42, 0.2, (g) => { const forma = (k: number) => { g.beginPath(); g.moveTo(-0.035, -0.040 - k); g.bezierCurveTo(0.02, -0.066 - k, 0.09, -0.066 - k, 0.135, -0.045 - k); g.bezierCurveTo(0.178 + k, -0.022, 0.178 + k, 0.026, 0.135, 0.046 + k); g.bezierCurveTo(0.09, 0.062 + k, 0.02, 0.058 + k, -0.035, 0.038 + k); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-0.158 - k, -0.044 - k, 0.098 + 2 * k, 0.088 + 2 * k, 0.036); g.fill(); };
  g.filter = BL(20); g.fillStyle = "rgb(0,255,0)"; forma(0.012); g.filter = BL(6); g.fillStyle = "rgb(200,0,0)"; forma(0); g.filter = BL(4); g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgb(95,0,0)"; g.lineWidth = 0.007; for (let i = 0; i < 6; i++) { const x = -0.012 + i * 0.028; g.beginPath(); g.moveTo(x, -0.044); g.lineTo(x + 0.012, 0); g.lineTo(x, 0.044); g.stroke(); } for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-0.138 + i * 0.027, -0.030); g.lineTo(-0.138 + i * 0.027, 0.030); g.stroke(); } });

/** x, z, giro em y (0 = dedos/ponta para +x), espelho (pé esquerdo), tamanho */
export type Pegada = { x: number; z: number; ry?: number; esq?: boolean; s?: number; /** alarga na largura do pé (lê melhor na câmera baixa) */ l?: number };
export class Pegadas {
  m: THREE.InstancedMesh; u: Record<string, THREE.IUniform>; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private s = new THREE.Vector3();
  constructor(n: number, tipo: "pe" | "botina" | "estrela", fundo = 0.03) {
    const [w, h] = tipo === "pe" ? [0.32, 0.2] : tipo === "estrela" ? [0.36, 0.26] : [0.42, 0.2];
    this.u = { tH: { value: tipo === "pe" ? pezinho() : tipo === "estrela" ? estrela() : botina() }, uE: { value: tipo === "estrela" ? 1 : 0 }, uD: { value: new THREE.Vector2(w, h) }, uF: { value: fundo }, uCam: { value: new THREE.Vector3() }, lampP: { value: new THREE.Vector3() }, lampC: { value: new THREE.Color("#ff9c48") }, lampI: { value: 0 }, brP: { value: new THREE.Vector3() }, brC: { value: new THREE.Color("#ff7030") }, brI: { value: 0 }, solD: { value: new THREE.Vector3(0.3, 0.6, -0.7) }, solC: { value: new THREE.Color() }, solI: { value: 1 }, amb: { value: new THREE.Color() }, ceu: { value: new THREE.Color() }, cor: { value: new THREE.Color("#5a3c28") }, nev: { value: new THREE.Color() }, dens: { value: 0.03 }, op: { value: 1 }, agua: { value: 1 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: this.u, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
      vertexShader: "varying vec2 vP; varying vec3 vW; varying vec3 vX; varying vec3 vZ; varying float vN; varying vec2 vS; void main(){ vP = vec2(position.x, position.z); vS = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz)); vec4 w = instanceMatrix*vec4(position,1.0); vW = w.xyz; vX = normalize(instanceMatrix[0].xyz); vZ = normalize(instanceMatrix[2].xyz); vN = fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*9.1); gl_Position = projectionMatrix*modelViewMatrix*w; }",
      fragmentShader: `uniform sampler2D tH; uniform vec2 uD; uniform float uF, uE, lampI, brI, solI, dens, op, agua; uniform vec3 uCam, lampP, lampC, brP, brC, solD, solC, amb, ceu, cor, nev; varying vec2 vP, vS; varying vec3 vW, vX, vZ; varying float vN;
        float LOD = 0.0; vec2 am(vec2 p){ return textureLod(tH, vec2(p.x/uD.x + 0.5, 0.5 - p.y/uD.y), LOD).rg; }
        float alt(vec2 p){ vec2 h = am(p); return -uF*h.r + 0.010*h.g*(1.0-h.r); }
        void main(){ vec2 px = max(abs(dFdx(vP)), abs(dFdy(vP)))*2048.0; LOD = clamp(log2(max(min(px.x, px.y), max(px.x, px.y)*0.45)), 0.0, 6.0); vec3 V = normalize(vW - uCam); vec2 dir = vec2(dot(V, vX), dot(V, vZ))/vS/max(-V.y, 0.16); float y = 0.0, st = uF/22.0; vec2 p = vP; for (int i=0;i<22;i++){ if (am(p).r*uF <= y) break; y += st; p = vP + dir*y; }
          vec2 h0 = am(vP), h = am(p); float e = max(0.0016, exp2(LOD)/2048.0*1.2); vec3 nl = normalize(vec3(alt(p-vec2(e,0.0))-alt(p+vec2(e,0.0)), 2.0*e, alt(p-vec2(0.0,e))-alt(p+vec2(0.0,e)))); vec3 n = normalize(vX*nl.x + vec3(0.0,1.0,0.0)*nl.y + vZ*nl.z);
          vec3 w = vW + V*(y/max(-V.y,0.16)); float dentro = smoothstep(0.10, 0.34, h0.r), beira = h0.g*(1.0-dentro);
          vec3 L = lampP - w; float ld = length(L); L /= ld; float la = lampI/(0.35 + ld*ld); vec3 B = brP - w; float bd = length(B); B /= bd; float ba = brI/(0.35 + bd*bd);
          float som = 1.0 - 0.86*smoothstep(0.05, 0.9, h.r); // o fundo é escuro
          vec3 luz = amb + lampC*la*2.6*max(dot(n,L),0.0) + brC*ba*2.0*max(dot(n,B),0.0) + solC*solI*max(dot(n,solD),0.0);
          vec3 R = reflect(V, n); float fr = 0.25 + 0.75*pow(1.0 - max(dot(n,-V),0.0), 3.0); float mol = smoothstep(0.55, 0.95, h.r)*agua;
          vec3 bri = ceu*fr*(0.10 + 0.85*mol*smoothstep(-0.2, 0.9, R.y)) + lampC*la*(pow(max(dot(R,L),0.0), 34.0)*5.0 + pow(max(dot(R,L),0.0), 6.0)*0.5) + brC*ba*pow(max(dot(R,B),0.0), 12.0)*2.0 + solC*solI*pow(max(dot(R,solD),0.0), 26.0)*1.3;
          vec3 c = cor*luz*mix(1.0, som, 1.0) + bri*mix(0.55, 1.0, mol);
          float traco = smoothstep(0.05, 0.22, h0.r)*(1.0 - smoothstep(0.30, 0.62, h0.r)); c = mix(c, vec3(0.012,0.008,0.012), 0.86*traco*(1.0-smoothstep(0.02,0.4,y/uF)*0.4));
          // beira: barro empurrado para cima — clareia do lado da luz e escurece do outro
          float lam = dot(n, normalize(solD*solI*0.5 + L*la*2.0 + vec3(0.0,0.35,0.0))) - 0.86; vec3 add = cor*(luz*1.5)*max(lam, 0.0)*beira*3.0 + (ceu*0.22 + lampC*la*0.7 + brC*ba*0.6)*beira*pow(max(1.0-abs(n.y), 0.0)*1.6, 1.2);
          float esc = 1.0 - 0.62*beira*clamp(-lam*3.0 + 0.18, 0.0, 1.0);
          float f = 1.0 - exp(-pow(dens*length(vW-uCam), 2.0)); c = mix(c, nev, f*0.9);
          vec3 sai = mix(add*op, c, dentro*op); float aa = mix(mix(1.0, esc, op), 0.0, dentro*op);
          if (uE > 0.5) { // estrela: beira de barro pintada, contorno grosso e dois brilhos de água no fundo
            float tb = textureLod(tH, vec2(vP.x/uD.x + 0.5, 0.5 - vP.y/uD.y), LOD).b, tin = smoothstep(0.35, 0.65, tb)*(1.0 - smoothstep(0.34, 0.56, h0.r)), fora = 1.0 - smoothstep(0.35, 0.65, tb);
            float gm = am(vP + vec2(0.0, 0.008)).g, gn = am(vP - vec2(0.0, 0.008)).g, crista = smoothstep(0.30, 0.62, h0.g)*fora, lado = clamp((gn - gm)*2.2, -1.0, 1.0); // + = lado de baixo (perto da câmera)
            vec3 lama = cor*(solC*0.5 + 0.5)*3.0 + vec3(0.17, 0.095, 0.03); lama = mix(lama, vec3(dot(lama, vec3(0.45,0.45,0.1)))*vec3(0.80,0.84,1.55), clamp(uE - 1.0, 0.0, 1.0)); /* uE de 1 a 2 = barro ao luar */ sai = mix(sai*mix(1.0, 0.62, dentro*(1.0 - mol)), lama*(1.0 + 0.45*max(-lado, 0.0) - 0.42*max(lado, 0.0)), crista*0.92*op); aa = mix(aa, 0.0, crista*0.92*op);
            float bor = smoothstep(0.10, 0.22, h0.g)*(1.0 - smoothstep(0.24, 0.40, h0.g))*fora; bor *= 0.45 + 0.55*max(lado, 0.0); sai *= 1.0 - 0.95*bor*op; aa *= 1.0 - 0.95*bor*op;
            sai = mix(sai, vec3(0.020, 0.010, 0.008), tin*op); aa = mix(aa, 0.0, tin*op);
            vec2 q1 = (vP - vec2(-0.074, -0.0135))/vec2(0.018, 0.0050), q2 = (vP - vec2(0.030, -0.0250))/vec2(0.021, 0.0060), q3 = (vP - vec2(-0.044, -0.0100))/vec2(0.0050, 0.0040);
            float br = (1.0 - smoothstep(0.75, 1.05, length(q1))) + (1.0 - smoothstep(0.75, 1.05, length(q2))) + (1.0 - smoothstep(0.7, 1.05, length(q3))); sai += (ceu*0.75 + vec3(0.20))*clamp(br, 0.0, 1.0)*dentro*op; }
          gl_FragColor = vec4(sai, aa); }` });
    this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m, n); this.m.count = 0; this.m.layers.set(NOINK); this.m.renderOrder = 0.55; this.m.frustumCulled = false; this.m.position.y = 0.006;
  }
  poe(l: Pegada[]) { l.forEach((p, i) => { const s = p.s ?? 1; this.m.setMatrixAt(i, this.M.compose(this.v.set(p.x, 0, p.z), this.q.setFromEuler(this.e.set(0, (p.ry ?? 0) + (rnd(p.x * 3 + p.z) - 0.5) * 0.1, 0)), this.s.set(s, 1, (p.esq ? -s : s) * (p.l ?? 1)))); }); this.m.count = l.length; this.m.instanceMatrix.needsUpdate = true; }
  luz(cam: THREE.Camera, o: { lamp?: { p: V3; I: number } | null; brasa?: { p: V3; I: number } | null; sol: V3; solC: string; solI: number; amb: string; ambI: number; ceu: string; ceuI: number; cor: string; nev: string; dens: number }) { const u = this.u; u.uCam.value.copy(cam.position); u.lampI.value = o.lamp?.I ?? 0; if (o.lamp) u.lampP.value.set(...o.lamp.p); u.brI.value = o.brasa?.I ?? 0; if (o.brasa) u.brP.value.set(...o.brasa.p); u.solD.value.set(...o.sol).normalize(); u.solC.value.set(o.solC); u.solI.value = o.solI; u.amb.value.set(o.amb).multiplyScalar(o.ambI); u.ceu.value.set(o.ceu).multiplyScalar(o.ceuI); u.cor.value.set(o.cor); u.nev.value.set(o.nev); u.dens.value = o.dens; }
}
