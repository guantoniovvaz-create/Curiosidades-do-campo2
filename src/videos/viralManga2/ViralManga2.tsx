// "MANGA COM LEITE MATA?!" — PILOTO DO VISUAL NOVO (19/12/2026). Mesmo motor do viralManga (cartões 2D, boca pelo
// volume, take, crash zoom, tremor, chicote) com: bonecos iluminados pela luz da cena (cardShade da skill, como na
// Ponte), quintal da casa do Zé com planos abertos, velas de verdade iluminando a noite, jarra passando de mão em mão,
// vizinhos, e só a legenda pequena (1–2 palavras, branca com contorno preto) — sem pergunta gigante, plaquinhas,
// folhinha nem onomatopeias.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pen, bodyFront, INK, Outfit, Expr } from "../pisa/toon";
import { Pool } from "../pisa/cast";
import { cardShade, CARD_K } from "../pisa/cardshade";
import { CHAR } from "../pisa/shade";
import { Zoo } from "../formigas/animals";
import { softShadows } from "../formigas/realism";
import { FarmWorld } from "../fazenda/farm";
import { grainTex } from "../formigas/detail";
import { Sepia } from "./sepia";
import {
  FPS, TOTAL, CAPTIONS, segAt, mouthOpen, ActorPose, Who, lightAt, lightKeyAt, nightAt, WHIPS, shakeAt, takeScale, sm, CHARL,
  TABLE, W, STAGE_YAW, jarAt, glassAt, candleAt, chairOn, CHAIR_POS, SEPIA, Hold,
} from "./story";

export const VIRAL_MANGA2_FRAMES = TOTAL;
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  tonho: { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
  cida: { jacket: "#8a4a9a", pants: "#3a2a2a", boots: INK, hat: "hair", hair: "#2a1a14", dress: "#8a4a9a", skin: "#c98f68" },
  bento: { jacket: "#6a7a4a", pants: "#4a3a2a", boots: INK, hat: "straw", cap: "#d8c080", moustache: "#bdbdbd", skin: "#e2a982", buttons: "#e8dcc0" },
  lurdes: { jacket: "#d07a3a", pants: "#3a2a2a", boots: INK, hat: "hair", hair: "#d8d4cc", dress: "#d07a3a", skin: "#f0c8a0" },
};
const WHO: Who[] = ["ze", "tonho", "gus", "cida", "bento", "lurdes"];
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

class Card {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; shadow: THREE.Mesh; req?: { tex?: THREE.Texture }; emote: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false; this.mesh.receiveShadow = true;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1a1428", transparent: true, opacity: 0.38, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    this.emote = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    this.emote.layers.set(NOINK); this.emote.renderOrder = 3; this.emote.visible = false;
    parent.add(this.mesh, this.shadow, this.emote);
  }
}

// ---------------- emotes desenhados
const etex = (draw: (g: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const outl = (g: CanvasRenderingContext2D) => { g.lineWidth = 12; g.strokeStyle = "#15101c"; g.lineJoin = "round"; g.stroke(); };
const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * 0.38 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#ffe14a"; g.fill(); outl(g); };
const zee = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => { g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y - s); g.lineTo(x - s, y + s); g.lineTo(x + s, y + s); g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = s * 0.75; g.strokeStyle = "#15101c"; g.stroke(); g.lineWidth = s * 0.38; g.strokeStyle = "#e8f0ff"; g.stroke(); };
const EMO: Record<string, THREE.Texture> = {
  sparkle: etex((g) => { star(g, 92, 110, 62); star(g, 190, 70, 38); star(g, 180, 190, 30); }),
  laugh: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[26, "#15101c"], [12, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const [x, y, a] of [[70, 80, -0.6], [128, 50, 0], [186, 80, 0.6]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 50, y - Math.cos(a) * 50 + 60); g.stroke(); } } }),
  sweat: etex((g) => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 90, 200, 140, 200, 175); g.arc(128, 175, 72, 0, Math.PI); g.bezierCurveTo(56, 140, 106, 90, 128, 30); g.closePath(); g.fillStyle = "#7fd0ff"; g.fill(); outl(g); g.fillStyle = "#e8f8ff"; g.beginPath(); g.ellipse(100, 170, 14, 26, 0.3, 0, 7); g.fill(); }),
  shock: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[30, "#15101c"], [16, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 200 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 160, 200 + Math.sin(a) * 160); g.stroke(); } } }),
  zzz: etex((g) => { zee(g, 70, 190, 34); zee(g, 140, 120, 26); zee(g, 196, 62, 19); }),
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.75, luminanceThreshold: 0.9, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), v3 = new THREE.Vector3();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };

// ---------------- objetos de cena
const flameTex = () => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 84, 2, 32, 76, 40); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.35, "rgba(255,210,90,0.95)"); gr.addColorStop(0.7, "rgba(255,120,30,0.5)"); gr.addColorStop(1, "rgba(255,80,0,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(60, 60, 56, 120, 32, 122); g.bezierCurveTo(8, 120, 4, 60, 32, 4); g.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const FLAME = flameTex();
const GLOW = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
/** vela (cera + chama + brilho); a de mão é menor */
class Candle {
  g = new THREE.Group(); flame: THREE.Mesh; glow: THREE.Mesh; h: number;
  constructor(parent: THREE.Object3D, h = 0.17, r = 0.022) {
    this.h = h;
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 14), new THREE.MeshStandardMaterial({ color: "#f6eed8", roughness: 0.6, emissive: new THREE.Color("#e0b070"), emissiveIntensity: 0.6 }));
    wax.position.y = h / 2; this.g.add(wax);
    this.flame = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), new THREE.MeshBasicMaterial({ map: FLAME, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.flame.layers.set(NOINK); this.flame.renderOrder = 4; this.g.add(this.flame);
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: GLOW, color: "#ffb050", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.glow.layers.set(NOINK); this.glow.renderOrder = 3; this.g.add(this.glow);
    parent.add(this.g); this.g.visible = false;
  }
  update(t: number, cam: THREE.Camera, night: number, seed: number) {
    const fl = 1 + 0.12 * Math.sin(t * 23 + seed) + 0.08 * Math.sin(t * 37 + seed * 2);
    this.flame.position.set(0, this.h + 0.045, 0); this.flame.scale.set(fl, fl * (1 + 0.1 * Math.sin(t * 17 + seed)), 1); this.flame.quaternion.copy(cam.quaternion);
    this.glow.position.set(0, this.h + 0.04, 0); this.glow.quaternion.copy(cam.quaternion); (this.glow.material as THREE.MeshBasicMaterial).opacity = 0.1 + 0.32 * night;
    return fl;
  }
}
/** jarra de vidro com vitamina de manga (cheia até `fill`), com alça */
class Jar {
  g = new THREE.Group(); juice: THREE.Mesh;
  constructor(parent: THREE.Object3D, kind: "jar" | "glass") {
    const big = kind === "jar", R0 = big ? 0.075 : 0.042, R1 = big ? 0.065 : 0.036, H = big ? 0.24 : 0.13;
    const prof = [new THREE.Vector2(R1, 0), new THREE.Vector2(R0, H * 0.55), new THREE.Vector2(R0 * 0.92, H)];
    const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshPhongMaterial({ color: "#e6f6ff", transparent: true, opacity: 0.3, shininess: 140, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide, depthWrite: false }));
    glass.renderOrder = 2; this.g.add(glass);
    const jg = new THREE.CylinderGeometry(R0 * 0.9, R1 * 0.9, 1, 28); jg.translate(0, 0.5, 0);
    this.juice = new THREE.Mesh(jg, new THREE.MeshStandardMaterial({ color: "#ffb02a", roughness: 0.4, emissive: new THREE.Color("#7a3a00"), emissiveIntensity: 0.15 })); this.juice.position.y = 0.005; this.g.add(this.juice);
    if (big) { const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 20, Math.PI), new THREE.MeshPhongMaterial({ color: "#dff2ff", transparent: true, opacity: 0.55 }));
      handle.rotation.z = -Math.PI / 2; handle.position.set(R0 + 0.01, H * 0.55, 0); this.g.add(handle); }
    this.juiceH = H * 0.96; parent.add(this.g);
  }
  juiceH: number;
  set(fill: number) { const f = Math.max(0.001, fill); this.juice.scale.set(1, this.juiceH * f, 1); this.juice.visible = fill > 0.01; }
}
/** mesa com toalha xadrez */
const checker = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!; g.fillStyle = "#fbf4ea"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(214,58,48,0.55)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.3); return t; };
const buildTable = (parent: THREE.Object3D) => {
  const R = new THREE.Group(); R.position.copy(W(TABLE.x, 0, TABLE.z)); R.rotation.y = STAGE_YAW; parent.add(R);
  const wood = new THREE.MeshStandardMaterial({ map: grainTex("#9a6a3e"), roughness: 0.85 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6), [wood, wood, new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.9 }), wood, wood, wood]);
  top.position.y = TABLE.top - 0.025; top.castShadow = top.receiveShadow = true; R.add(top);
  for (const [x, z] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, TABLE.top - 0.05, 0.05), wood); l.position.set(x, (TABLE.top - 0.05) / 2, z); l.castShadow = true; R.add(l); }
  // manga em cima da mesa
  const sg = new THREE.SphereGeometry(0.075, 32, 20); const pos = sg.attributes.position, col: number[] = [];
  const cG = new THREE.Color("#5aa83a"), cY = new THREE.Color("#ffc42a"), cR = new THREE.Color("#e8452e"), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const k = (pos.getX(i) / 0.075 + 1) / 2, h = (pos.getY(i) / 0.075 + 1) / 2; c.copy(cG).lerp(cY, Math.min(1, k * 1.6)); c.lerp(cR, Math.max(0, h - 0.45) * Math.max(0, k - 0.3) * 2.2); col.push(c.r, c.g, c.b); }
  sg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  for (const [x, z, r] of [[0.3, -0.05, 0.35], [0.38, 0.1, -0.6]]) { const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); m.scale.set(1.3, 0.95, 0.85); m.rotation.set(0, r, 0.35); m.position.set(x, TABLE.top + 0.068, z); m.castShadow = true; R.add(m); }
  return R;
};
/** cadeira de madeira da varanda */
const buildChair = (parent: THREE.Object3D) => {
  const R = new THREE.Group(); R.position.copy(W(CHAIR_POS[0], 0, CHAIR_POS[1] - 0.12)); R.rotation.y = STAGE_YAW; parent.add(R);
  const wood = new THREE.MeshStandardMaterial({ map: grainTex("#7a4a2a"), roughness: 0.9 });
  const add = (w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; R.add(m); };
  add(0.5, 0.05, 0.45, 0, 0.45, 0); for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) add(0.045, 0.45, 0.045, x, 0.225, z);
  add(0.045, 0.6, 0.045, -0.22, 0.75, -0.2); add(0.045, 0.6, 0.045, 0.22, 0.75, -0.2); for (const y of [0.7, 0.85, 1.0]) add(0.48, 0.06, 0.03, 0, y, -0.2);
  return R;
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new FarmWorld();
    // a moita da fazenda em (8.6, -2) cai no meio do quintal deste episódio
    for (const o of w.root.children) if ((o as THREE.Group).isGroup && Math.abs(o.position.x - 8.6) < 0.05 && Math.abs(o.position.z + 2) < 0.05) o.visible = false;
    return w; }, []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => { const a = W(-2.6, 0, 1.6), b = W(2.9, 0, 2.2), c = W(-1.8, 0, -2.6);
    return new Zoo(world.root, [{ kind: "dog", x: a.x, z: a.z, seed: 2 }, { kind: "hen", x: b.x, z: b.z, seed: 1 }, { kind: "henB", x: c.x, z: c.z, seed: 3 }]); }, [world]);
  const props = useMemo(() => {
    const table = buildTable(world.root), chair = buildChair(world.root);
    const jar = new Jar(world.root, "jar"), glass = new Jar(world.root, "glass");
    const tCandle = new Candle(world.root); tCandle.g.position.copy(W(TABLE.x + 0.15, TABLE.top, TABLE.z + 0.1));
    const hand = [0, 1, 2, 3].map(() => new Candle(world.root, 0.1, 0.016));
    const lights = [0, 1, 2].map(() => { const l = new THREE.PointLight("#ffa858", 0, 5.5, 1.5); world.root.add(l); return l; });
    return { table, chair, jar, glass, tCandle, hand, lights };
  }, [world]);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(world.root)])) as Record<Who, Card>, [world]);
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
  useFrame((_, dt) => { composer.render(dt); }, 1);
  softShadows(gl);

  // ---- câmera (com tremor)
  const cam = camera as THREE.PerspectiveCamera, seg = segAt(t);
  const u = (t - seg.a) / (seg.b - seg.a), c = seg.cam(u, t);
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll ?? 0);
  { const [sx, sy] = shakeAt(t); const r = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion), up = v3.set(0, 1, 0).applyQuaternion(cam.quaternion); cam.position.addScaledVector(r, sx).addScaledVector(up, sy); }
  cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const L = lightAt(t), LK = lightKeyAt(t), night = nightAt(t);
  world.update(cam, c.look, scene, L, { t, night, marker: 0, gamba: null, feathers: null });
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  zoo.update(t, cam, L.tint);
  // luz dos bonecos (cardShade) pela cena
  { const C = CHARL[LK]; CHAR.uCharTint.value.set(...C.tint); CHAR.uCharShade.value = C.shade; CHAR.uGrad.value = C.grad; CHAR.uBodyGrad.value = C.grad * 2.6; CHAR.uSideTint.value.set(...C.side); CARD_K.uGain.value = C.gain; }

  // ---- bonecos 2D
  const poses: ActorPose[] = seg.actors(t);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); right.y = 0; right.normalize();
  const where = new Map<Who, { base: THREE.Vector3; toCam: THREE.Vector3; sc: number; side: number; sit: boolean }>();
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = false; cd.emote.visible = false;
    if (!P) continue;
    cd.mesh.visible = cd.shadow.visible = true;
    const talking = !!P.talkExpr && mouthOpen(P.lip ?? "Z", t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, sit = P.mode === "sit";
    const base = W(P.x, 0, P.z); const toCam = new THREE.Vector3(cam.position.x - base.x, 0, cam.position.z - base.z).normalize();
    if (sit) base.addScaledVector(toCam, 0.12);
    where.set(key, { base: base.clone(), toCam, sc, side: P.facing === 0 ? 1 : P.facing, sit });
    const d = cam.position.distanceTo(v3.set(base.x, 1.1, base.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const ph = P.phase === undefined ? undefined : Math.round(P.phase * 16) / 16;
    const outfit = OUT[key], ht = Math.round((P.headTilt ?? 0) / 2) * 2;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${wv ?? "-"}|${ht}|${ph ?? "-"}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, outfit, { expr, mode: P.mode ?? "stand", facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: ht, phase: ph, prop: null }));
    cd.mesh.position.copy(base);
    const yaw = Math.atan2(cam.position.x - base.x, cam.position.z - base.z);
    const [tx, ty] = takeScale(t, P.take), breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(key));
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc * tx, sc * ty * breathe, 1);
    cd.shadow.position.set(base.x, 0.02, base.z); cd.shadow.scale.set(0.34 * sc / SCALE, 1, 0.17); cd.shadow.visible = !sit;
    if (P.emote) {
      const head = v3.set(base.x, (sit ? 1.2 : 1.6) * sc / SCALE, base.z);
      const em = EMO[P.emote], bob = Math.sin(t * 7) * 0.025, pulse = 1 + 0.08 * Math.sin(t * 11), m = cd.emote, mm = m.material as THREE.MeshBasicMaterial;
      if (mm.map !== em) { mm.map = em; mm.needsUpdate = true; }
      const [side, up, s] = P.emote === "sweat" ? [0.27, 0.05 - ((t * 0.35) % 0.12), 0.2] : P.emote === "shock" ? [0, 0.28, 0.42] : P.emote === "zzz" ? [0.3, 0.2 + 0.03 * Math.sin(t * 2), 0.32] : [0.3, 0.14, 0.25];
      m.visible = true; m.position.copy(head).addScaledVector(right, side * sc).add(new THREE.Vector3(0, up + bob, 0)).addScaledVector(toCam, 0.05);
      m.rotation.set(0, yaw, 0); m.scale.setScalar(s * pulse * sc / SCALE);
    }
  }
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- objetos: jarra, copo, velas, cadeira
  const place = (obj: THREE.Group, H: Hold, tableAt: THREE.Vector3) => {
    obj.visible = H.on !== "none"; obj.rotation.set(0, 0, 0);
    if (H.on === "table") { obj.position.copy(tableAt); return; }
    const A = H.who ? where.get(H.who) : undefined; if (!A) { obj.position.copy(tableAt); return; }
    const k = A.sc / SCALE;
    if (H.on === "hand") obj.position.copy(A.base).addScaledVector(right, A.side * 0.26 * k).addScaledVector(A.toCam, 0.14).setY(0.72 * k);
    else { obj.position.copy(A.base).addScaledVector(right, A.side * 0.1 * k).addScaledVector(A.toCam, 0.2).setY(1.0 * k);
      const ax = new THREE.Vector3().crossVectors(A.toCam, new THREE.Vector3(0, 1, 0)).normalize(); obj.quaternion.setFromAxisAngle(ax, -1.0 * A.side * 0 - 1.05); }
  };
  { const J = jarAt(t); place(props.jar.g, J, W(TABLE.x - 0.18, TABLE.top, TABLE.z + 0.02)); props.jar.set(J.fill);
    const G = glassAt(t); place(props.glass.g, G, W(TABLE.x + 0.05, TABLE.top, TABLE.z + 0.12)); props.glass.set(G.fill); if (t >= 4.5 && t < 40.68) props.glass.g.visible = false; }
  props.chair.visible = chairOn(t);
  const tc = candleAt(t); props.tCandle.g.visible = tc > 0;
  let li = 0; for (const l of props.lights) l.intensity = 0;
  if (tc > 0) { const fl = props.tCandle.update(t, cam, Math.max(night, 0.5), 1); const l = props.lights[li++]; l.position.copy(props.tCandle.g.position).add(new THREE.Vector3(0, 0.26, 0)); l.intensity = (1.2 + 3.2 * night) * fl; }
  { let hi = 0; for (const P of poses) { if (!P.candle) continue; const A = where.get(P.who)!; const hc = props.hand[hi++]; if (!hc) break; hc.g.visible = true;
      hc.g.position.copy(A.base).addScaledVector(A.toCam, 0.16).setY(0.78 * A.sc / SCALE); const fl = hc.update(t, cam, night, hi * 3);
      if (li < props.lights.length && hi % 2 === 1) { const l = props.lights[li++]; l.position.copy(hc.g.position).add(new THREE.Vector3(0, 0.2, 0)).addScaledVector(A.toCam, 0.15); l.intensity = 2.6 * night * fl; } }
    for (; hi < props.hand.length; hi++) props.hand[hi].g.visible = false; }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.03, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, LK === "golden" || LK === "dusk" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda: 1–2 palavras, branca com contorno preto grosso, a ~70% da altura (como nas referências)
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
type Block = { words: typeof CAPTIONS; s: number; e: number };
const BLOCKS: Block[] = (() => {
  const out: Block[] = []; let cur: typeof CAPTIONS = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPTIONS.forEach((w, i) => {
    const prev = CAPTIONS[i - 1];
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 2 || len > 11 || /[.,:!?…]$/.test(prev.w) || prev.line !== w.line || w.s - prev.e > 0.3)) push();
    cur.push(w);
  }); push(); return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.5 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.2));
  if (i < 0) return null;
  const c = BLOCKS[i];
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 1.12 - 0.12 * sm(k);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: "68%", textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 92, color: "#ffffff", letterSpacing: 1,
        WebkitTextStroke: "22px #0b0910", paintOrder: "stroke fill" }}>{c.words.map((w) => w.w.replace(/[.,:…]+$/, "")).join(" ")}</span>
    </div>
  );
};

export const ViralManga2: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const thumb = (getInputProps() as { thumb?: boolean }).thumb;
  const w = WHIPS.map((a) => (t - a) / 0.12).find((k) => k > -1 && k < 1);
  const blur = w === undefined ? 0 : 18 * (1 - Math.abs(w)), shift = w === undefined ? 0 : (w < 0 ? -1 : 1) * -100 * (1 - Math.abs(w));
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <style>{FONT}</style>
      <AbsoluteFill style={{ filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined, transform: shift ? `translateX(${shift.toFixed(0)}px) scale(1.05)` : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.05, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 64% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.28) 100%)" }} />
      <Sepia t={t} f={f} SEPIA={SEPIA} split={38.1} />
      {!thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
