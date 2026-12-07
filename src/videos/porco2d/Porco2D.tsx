// "Não tire a lama" (V08, porco) — TESTE do GUIA DE ESTILO (07/12/2026) sobre o molde curto com loop.
// O que muda em relação ao episódio-modelo (joaninha2d), seguindo o guia:
//  - bonecos e bicho RECEBEM a luz da cena (tinta quente/fria por plano), ganham LUZ DE RECORTE na borda e
//    PROJETAM SOMBRA DE VERDADE no chão (a silhueta do cartão), além da sombra de contato;
//  - PARTÍCULAS o tempo todo (poeira no ar, moscas no porco, jato da mangueira, terra, respingos de lama, vapor);
//  - CROSSFADE de 8 quadros nas trocas de lugar (um segundo canvas desenha o plano anterior por cima, sumindo),
//    travelling contínuo onde dá, só 2 cortes secos e flash branco só antes do plano final;
//  - texto DENTRO da cena (placa do chiqueiro, termômetro, relógio e etiquetas do corte em seção);
//  - legenda palavra a palavra (1–2 palavras) a ~70% da altura.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pen, INK, Outfit, Expr } from "../pisa/toon";
import { bodyFront2 as bodyFront } from "../pisa/toon2";
import { Pool } from "../pisa/cast";
import { Zoo } from "../formigas/animals";
import { softShadows } from "../formigas/realism";
import { ChiqueiroWorld, ZE, MUD, LightState, SLAB_W, SLAB_M } from "./world";
import { Pig, drawXray } from "./pig";
import {
  FPS, TOTAL, CAPTIONS, KEYWORDS, SEGS, segIdx, mouthOpen, FLASH_T, ActorPose, Who, tagAt, sm, xfadeAt, coverAt, carAt, thermoAt, heatAt, zeHand, sprayOn,
  xrayMud, xrayHeat, waterFilm, mudFilm, clockAt, slabTemp, steamAt, gusRun, PIG_WASH, Seg,
} from "./story";

export const PORCO2D_FRAMES = TOTAL;
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
};
const WHO: Who[] = ["ze", "gus"];
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

/** boneco em cartão: corpo, recorte de luz atrás, sombra projetada (silhueta) + sombra de contato, emotes */
class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; rim: THREE.Mesh; rimMat: THREE.MeshBasicMaterial; depth: THREE.MeshDepthMaterial; shadow: THREE.Mesh;
  req?: { tex?: THREE.Texture }; emote: THREE.Mesh; emote2: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    this.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh.castShadow = true; this.mesh.customDepthMaterial = this.depth;
    this.rimMat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    this.rim = new THREE.Mesh(BODY, this.rimMat); this.rim.layers.set(NOINK); this.rim.renderOrder = 0.9; this.rim.visible = false;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2040", transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    const em = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 3; m.visible = false; return m; };
    this.emote = em(); this.emote2 = em();
    parent.add(this.rim, this.mesh, this.shadow, this.emote, this.emote2);
  }
  setTex(t: THREE.Texture) { if (this.mat.map !== t) for (const m of [this.mat, this.rimMat, this.depth]) { m.map = t; m.needsUpdate = true; } }
}
const etex = (draw: (g: CanvasRenderingContext2D) => void, n = 256) => { const cv = document.createElement("canvas"); cv.width = cv.height = n; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const outl = (g: CanvasRenderingContext2D) => { g.lineWidth = 12; g.strokeStyle = "#15101c"; g.lineJoin = "round"; g.stroke(); };
const EMO: Record<string, THREE.Texture> = {
  sweat: etex((g) => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 90, 200, 140, 200, 175); g.arc(128, 175, 72, 0, Math.PI); g.bezierCurveTo(56, 140, 106, 90, 128, 30); g.closePath(); g.fillStyle = "#7fd0ff"; g.fill(); outl(g); g.fillStyle = "#e8f8ff"; g.beginPath(); g.ellipse(100, 170, 14, 26, 0.3, 0, 7); g.fill(); }),
  anger: etex((g) => { g.strokeStyle = "#15101c"; g.lineWidth = 34; g.lineCap = "round"; const v = () => { for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { g.save(); g.translate(128, 128); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(22, -40); g.quadraticCurveTo(30, -10, 60, -18); g.stroke(); g.restore(); } }; v(); g.strokeStyle = "#e8333a"; g.lineWidth = 20; v(); }),
  sparkle: etex((g) => { const star = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr2 = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fillStyle = "#fff2a0"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#15101c"; g.stroke(); }; star(90, 110, 70); star(185, 70, 40); star(180, 190, 32); }),
  shock: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[30, "#15101c"], [16, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 200 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 160, 200 + Math.sin(a) * 160); g.stroke(); } } }),
};
/** pano molhado dobrado (testa do Zé) */
const CLOTH = etex((g) => { g.beginPath(); g.moveTo(20, 80); g.quadraticCurveTo(128, 40, 236, 80); g.lineTo(230, 170); g.quadraticCurveTo(128, 140, 26, 170); g.closePath(); g.fillStyle = "#cfe9ff"; g.fill(); outl(g); g.strokeStyle = "#7fb6e0"; g.lineWidth = 8; for (const y of [100, 130]) { g.beginPath(); g.moveTo(40, y); g.quadraticCurveTo(128, y - 25, 216, y); g.stroke(); } for (const x of [70, 150, 200]) { g.beginPath(); g.moveTo(x, 175); g.quadraticCurveTo(x + 8, 205, x, 215); g.quadraticCurveTo(x - 8, 205, x, 175); g.fillStyle = "#8fd0ff"; g.fill(); } });
const DOT = etex((g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, 64);
const SOFT = etex((g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,.75)"); gr.addColorStop(0.5, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, 128);

/** grupo de partículas: posições e cores calculadas a cada quadro (sem estado: o render pode pular quadros) */
class Particles {
  pts: THREE.Points; pos: Float32Array; col: Float32Array; n = 0;
  constructor(parent: THREE.Object3D, public max: number, size: number, map: THREE.Texture, additive = false) {
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size, map, vertexColors: true, transparent: true, depthWrite: false, alphaTest: additive ? 0 : 0.05, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true }));
    this.pts.layers.set(NOINK); this.pts.frustumCulled = false; this.pts.renderOrder = 2; parent.add(this.pts);
  }
  begin() { this.n = 0; }
  add(x: number, y: number, z: number, c: THREE.Color) { if (this.n >= this.max) return; const i = this.n++ * 3; this.pos[i] = x; this.pos[i + 1] = y; this.pos[i + 2] = z; this.col[i] = c.r; this.col[i + 1] = c.g; this.col[i + 2] = c.b; }
  end() { const g = this.pts.geometry; g.setDrawRange(0, this.n); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; }
}

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 0.95, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), v3 = new THREE.Vector3(), cA = new THREE.Color(), cB = new THREE.Color();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };

/** desenha o plano `segOverride` (crossfade) ou o plano do tempo atual */
const Inner: React.FC<{ layer: "main" | "prev" }> = ({ layer }) => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const xf = xfadeAt(t);
  const active = layer === "main" || !!xf;
  const si = layer === "prev" && xf ? xf.prev : segIdx(t);
  const seg: Seg = SEGS[si];
  const { camera, scene } = useThree();
  const world = useMemo(() => new ChiqueiroWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "hen", x: -4.4, z: 3.4, seed: 1 }, { kind: "chick", x: -4.0, z: 3.8, seed: 3 }, { kind: "henB", x: 4.4, z: -3.4, seed: 2 }, { kind: "dog", x: 4.6, z: 3.6, seed: 5 }, { kind: "bird", x: 1.2, y: 2.25, z: -1.6, seed: 7 }, { kind: "fly", x: -0.2, y: 0.8, z: 0.2, seed: 9 }]), [world]);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(world.root)])) as Record<Who, Card>, [world]);
  const pig = useMemo(() => new Pig(world.root), [world]);
  const pigEmote = useMemo(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 3; world.root.add(m); return m; }, [world]);
  const cloth = useMemo(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.1), new THREE.MeshBasicMaterial({ map: CLOTH, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 2; world.root.add(m); return m; }, [world]);
  const parts = useMemo(() => ({ fine: new Particles(world.root, 900, 0.035, DOT), drops: new Particles(world.root, 700, 0.06, DOT), soft: new Particles(world.root, 300, 0.32, SOFT) }), [world]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl), size = useThree((st) => st.size);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.pre)); c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { if (active) composer.render(dt); }, 1);
  softShadows(gl);
  if (!active) return <primitive object={world.root} dispose={null} />;

  const cam = camera as THREE.PerspectiveCamera;
  const u = (t - seg.a) / (seg.b - seg.a), c = seg.cam(u, t);
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov; cam.near = c.macro ? 0.02 : 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const L: LightState = seg.light(t);
  const poses: ActorPose[] = seg.actors(t);
  const hoseOn = poses.some((p) => p.hose);
  world.update(cam, c.look, scene, L, { cover: coverAt(t), carX: carAt(t), hand: zeHand(), hose: hoseOn, thermo: thermoAt(t), heat: heatAt(t) });
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  zoo.update(t, cam, L.tint);

  // ---- bonecos 2D: luz da cena (tinta), recorte na borda, sombra projetada, emotes
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = cd.rim.visible = !!P; cd.emote.visible = cd.emote2.visible = false;
    if (!P) continue;
    const o = OUT[key];
    const talking = !!P.talkExpr && mouthOpen(key, t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, y0 = P.y ?? 0;
    const d = cam.position.distanceTo(v3.set(P.x, y0 + 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const mode = P.mode ?? "stand", ph = mode === "march" ? Math.floor((P.phase ?? 0) * 4) / 4 : 0;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${mode}|${wv ?? "-"}|${P.headTilt ?? 0}|${ph}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, o, { expr, mode, phase: ph, facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: P.headTilt ?? 0, lift: mode === "march" ? 90 : 60 }));
    cd.mesh.position.set(P.x, y0, P.z);
    const yaw = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc, sc, 1);
    cd.mat.color.setRGB(...L.tint);
    const rim = L.rim; cd.rim.visible = rim[3] > 0.01;
    if (cd.rim.visible) { const back = v3.subVectors(cd.mesh.position, cam.position).setY(0).normalize(); cd.rim.position.copy(cd.mesh.position).addScaledVector(back, 0.02); cd.rim.position.y -= 0.012; cd.rim.rotation.copy(cd.mesh.rotation); cd.rim.scale.set(sc * 1.03, sc * 1.03, 1); cd.rimMat.color.setRGB(rim[0] * rim[3] * 2.2, rim[1] * rim[3] * 2.2, rim[2] * rim[3] * 2.2); }
    cd.shadow.position.set(P.x, 0.03 + y0, P.z); cd.shadow.scale.set(0.32 * sc / SCALE, 1, 0.16);
    const headY = y0 + (mode === "sit" ? 1.25 : 1.62) * sc / SCALE;
    if (P.emote) {
      const head = v3.set(P.x, headY, P.z);
      const em = EMO[P.emote], bob = Math.sin(t * 7) * 0.025, pulse = 1 + 0.08 * Math.sin(t * 11);
      const put = (m: THREE.Mesh, side: number, up: number, s: number) => { (m.material as THREE.MeshBasicMaterial).map = em; (m.material as THREE.MeshBasicMaterial).needsUpdate = true; m.visible = true; m.position.copy(head).addScaledVector(right, side * sc).add(new THREE.Vector3(0, up + bob, 0)); m.rotation.set(0, yaw, 0); m.scale.setScalar(s * pulse * sc / SCALE); };
      if (P.emote === "sweat") put(cd.emote, 0.27, 0.05 - ((t * 0.35) % 0.12), 0.2);
      else if (P.emote === "anger") put(cd.emote, 0.26, 0.2, 0.22);
      else if (P.emote === "sparkle") { put(cd.emote, 0.34, 0.05, 0.36); put(cd.emote2, -0.36, -0.15, 0.26); }
      else if (P.emote === "shock") put(cd.emote, 0, 0.28, 0.42);
    }
    cloth.visible = !!P.cloth && key === "ze";
    if (cloth.visible) { const fwdC = v3.subVectors(cam.position, cd.mesh.position).setY(0).normalize(); cloth.position.set(P.x, headY - 0.45, P.z).addScaledVector(fwdC, 0.06).addScaledVector(right, 0.01); cloth.rotation.set(0, yaw, 0.08 * Math.sin(t * 3)); }
  }
  if (!poses.some((p) => p.cloth)) cloth.visible = false;
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex) cards[key].setTex(r.tex); }

  // ---- o Bolota
  const pp = seg.pig(t);
  pigEmote.visible = false;
  if (pp) {
    pig.set(cam, pp.pos, { ...pp, tint: L.tint, rim: L.rim, step: pp.pose === "stand" ? 0 : 0 });
    if (pp.emote) {
      const yaw = Math.atan2(cam.position.x - pp.pos.x, cam.position.z - pp.pos.z), hx = pp.pos.clone().addScaledVector(right, 0.48 * pp.dir);
      const m = pigEmote.material as THREE.MeshBasicMaterial; m.map = EMO[pp.emote]; m.needsUpdate = true; pigEmote.visible = true;
      const s = pp.emote === "shock" ? 0.4 : 0.2, up = pp.emote === "shock" ? 1.35 : 1.15 - ((t * 0.35) % 0.12);
      pigEmote.position.copy(hx).addScaledVector(right, (pp.emote === "sweat" ? 0.12 : 0) * pp.dir).add(new THREE.Vector3(0, up, 0)); pigEmote.rotation.set(0, yaw, 0); pigEmote.scale.setScalar(s * (1 + 0.08 * Math.sin(t * 11)));
    }
  } else pig.set(cam, new THREE.Vector3(), { pose: "stand", face: "happy", mud: 0, visible: false });

  // ---- estúdio: raio-X, corte em seção, relógio, termômetros
  world.xray.visible = world.xrayRim.visible = si === 6;
  if (seg.studio) {
    drawXray(world.xrayCv.getContext("2d")!, t, xrayMud(t), xrayHeat(t)); world.xrayTex.needsUpdate = true;
    const wf = waterFilm(t), mf = mudFilm(t);
    world.waterFilm.visible = wf > 0.004; world.waterFilm.scale.y = Math.max(0.001, wf); world.waterFilm.position.y = 0.88 + wf / 2;
    world.mudFilm.scale.y = mf; world.mudFilm.position.y = 0.88 + mf / 2;
    world.clock.set(`${clockAt(t)} MIN`); const st = slabTemp(t); world.slabThermoW.set(st.w.toFixed(0)); world.slabThermoM.set(st.m.toFixed(0));
  }

  // ---- partículas
  const { fine, drops, soft } = parts; fine.begin(); drops.begin(); soft.begin();
  const lk = c.look;
  // poeira dourada no ar em volta do assunto (sempre)
  cA.set(seg.studio ? "#9fc4ff" : "#fff1c8").multiplyScalar(seg.studio ? 0.9 : 1.4);
  for (let i = 0; i < 160; i++) { const x = lk.x + (rr(i) - 0.5) * 4 + Math.sin(t * 0.4 + i) * 0.15, y = lk.y - 0.8 + ((rr(i + 7) * 2.6 + t * 0.05 * (0.5 + rr(i + 3))) % 2.6), z = lk.z + (rr(i + 11) - 0.5) * 4 + Math.cos(t * 0.3 + i * 1.7) * 0.15; fine.add(x, y, z, cA); }
  // moscas em volta do porco
  if (pp && !seg.studio) { cA.set("#1a1418"); const hx = pp.pos.x + 0.45 * pp.dir, hy = (pp.pose === "lie" ? 0.55 : 0.9); for (let i = 0; i < 3; i++) { const a = t * (5 + i) + i * 2.1; drops.add(hx + Math.cos(a) * (0.28 + 0.06 * i), hy + 0.2 + Math.sin(a * 1.7) * 0.12, pp.pos.z + Math.sin(a) * 0.25, cA); } }
  // terra caindo e levantando poeira quando o Zé tampa o lamaçal
  if (t > 3.7 && t < 5.7) { cA.set("#8a6640"); cB.set("#d8c4a0"); for (let i = 0; i < 90; i++) { const ph = (t * 1.3 + rr(i)) % 1, a = rr(i + 5) * 6.283, r = 0.3 + ph * 1.4 * rr(i + 9); const x = MUD.x + Math.cos(a) * r * 1.3, z = MUD.z + Math.sin(a) * r, y = 0.05 + Math.sin(ph * Math.PI) * 0.5 * rr(i + 13); (i % 3 ? drops : soft).add(x, y, z, i % 3 ? cA : cB); } }
  // poeira nos pés do Gustavo correndo
  if (t > 8.75 && t < 10.4) { cB.set("#e0cba4"); for (let i = 0; i < 30; i++) { const ph = (t * 2 + rr(i)) % 1, back = gusRun(t - ph * 0.4); soft.add(back.x + (rr(i + 2) - 0.5) * 0.3, 0.08 + ph * 0.35, back.z + (rr(i + 4) - 0.5) * 0.3, cB); } }
  // jato da mangueira: arco de gotas da mão do Zé até o Bolota, com respingo
  if (sprayOn(t)) { const h = zeHand(), tg = PIG_WASH.clone().add(new THREE.Vector3(0.05, 0.65, 0)); cA.set("#bfe8ff").multiplyScalar(1.3);
    for (let i = 0; i < 260; i++) { const k = (t * 2.4 + i / 260) % 1, j = (rr(i) - 0.5) * 0.06; const x = h.x + (tg.x - h.x) * k + j, z = h.z + (tg.z - h.z) * k + (rr(i + 1) - 0.5) * 0.06, y = h.y + (tg.y - h.y) * k + Math.sin(k * Math.PI) * 0.35 + j; drops.add(x, y, z, cA); }
    for (let i = 0; i < 60; i++) { const ph = (t * 3 + rr(i + 50)) % 1, a = rr(i + 60) * 6.283; drops.add(tg.x + Math.cos(a) * ph * 0.4, tg.y - 0.1 + Math.sin(ph * Math.PI) * 0.3, tg.z + Math.sin(a) * ph * 0.3, cA); } }
  // respingos de lama quando o Bolota rola
  for (const tb of [29.45, 30.5, 31.55]) if (t > tb && t < tb + 0.7) { cA.set("#5a3a20"); const k = (t - tb) / 0.7; for (let i = 0; i < 50; i++) { const a = rr(i + tb * 10) * 6.283, sp = 0.6 + rr(i + 3) * 1.2; drops.add(MUD.x + Math.cos(a) * sp * k, 0.1 + sp * 1.4 * k - 2.4 * k * k, MUD.z + Math.sin(a) * sp * k * 0.6, cA); } }
  // bolhas de lama no gancho / loop
  if (pp && pp.pose === "lie") { cA.set("#7a5232"); for (let i = 0; i < 8; i++) { const ph = (t * 0.7 + rr(i + 80)) % 1; drops.add(MUD.x - 0.9 + rr(i + 81) * 1.8, 0.03 + ph * 0.05, MUD.z - 0.5 + rr(i + 82) * 1.0, cA); } }
  // vapor no corte em seção: rajada na água, fio contínuo na lama
  if (seg.studio) { const s = steamAt(t); cB.set("#ffffff").multiplyScalar(0.9);
    for (const [k, base, f] of [[s.w, SLAB_W, 3.2], [s.m, SLAB_M, 0.9]] as [number, THREE.Vector3, number][]) if (k > 0) for (let i = 0; i < 34 * k; i++) { const ph = (t * 0.8 * f / 2 + rr(i + 90)) % 1; soft.add(base.x + (rr(i + 91) - 0.5) * 1.2 + Math.sin(t * 2 + i) * 0.1, base.y + 1.0 + ph * 1.5, base.z + (rr(i + 92) - 0.5) * 0.8, cB); } }
  fine.end(); drops.end(); soft.end();

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.03, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, seg.grade);
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem): 1 ou 2 palavras por vez (palavra curta vai junto da seguinte), a ~70% da altura
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z-]/g, "");
const KEYN = KEYWORDS.map(norm);
type Chunk = { words: string[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let i = 0; i < CAPTIONS.length; i++) {
    const w = CAPTIONS[i], nx = CAPTIONS[i + 1];
    if (nx && nx.line === w.line && norm(w.w).length <= 3 && !/[,.!?:…]$/.test(w.w) && nx.s - w.e < 0.12) { out.push({ words: [w.w, nx.w], s: w.s, e: nx.e }); i++; }
    else out.push({ words: [w.w], s: w.s, e: w.e });
  }
  return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((w, i) => t >= w.s - 0.02 && t < (CHUNKS[i + 1] && CHUNKS[i + 1].s - CHUNKS[i].e < 0.35 ? CHUNKS[i + 1].s - 0.02 : w.e + 0.15));
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: "68%", textAlign: "center" }}>
      {c.words.map((w, i) => { const key = KEYN.includes(norm(w)); return (
        <span key={i} style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 88, color: key ? "#ffd23a" : "#ffffff", letterSpacing: 0.5,
          WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)", marginLeft: i ? 22 : 0 }}>{w.replace(/[,.:;]$/, "")}</span>); })}
    </div>
  );
};
// ---- plaquinha da ciência: entra com estalo no alto da tela
const TagCard: React.FC<{ t: number }> = ({ t }) => {
  const g = tagAt(t); if (!g) return null;
  const k = (t - g.a) / 0.22, out = (g.b - t) / 0.15;
  const s = k < 1 ? 1.12 * sm(k) : 1 + 0.12 * Math.max(0, 1 - (k - 1) * 2), o = Math.min(1, out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "15%", display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, background: g.color, border: "10px solid #15101c", borderRadius: 26, padding: "16px 34px", boxShadow: "0 10px 0 rgba(10,6,16,.55)",
        fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 62, color: "#15101c", letterSpacing: 0.5, whiteSpace: "nowrap" }}>{g.text(t)}</div>
    </div>
  );
};
const CANVAS_GL = { alpha: false, antialias: false, stencil: false, powerPreference: "high-performance" as const, toneMappingExposure: 1.0 };

export const Porco2D: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const fl = FLASH_T.map((a) => f - Math.round(a * FPS)).find((k) => k >= -2 && k < 5);
  const flash = fl === undefined ? 0 : [0.45, 0.85, 1, 0.7, 0.4, 0.18, 0.06][fl + 2];
  const xf = xfadeAt(t);
  const thumb = (getInputProps() as { thumb?: boolean }).thumb;
  return (
    <AbsoluteFill style={{ background: "#bcd6f0" }}>
      <style>{FONT}</style>
      <ThreeCanvas width={1080} height={1920} shadows gl={CANVAS_GL} camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner layer="main" />
      </ThreeCanvas>
      {/* crossfade: o plano anterior continua por cima e some em 8 quadros */}
      <AbsoluteFill style={{ opacity: xf ? sm(xf.k) : 0 }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={CANVAS_GL} camera={{ fov: 40, near: 0.1, far: 1500 }}>
          <Inner layer="prev" />
        </ThreeCanvas>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {!thumb && <TagCard t={t} />}
      {!thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
