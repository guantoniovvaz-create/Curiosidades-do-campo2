// "MANGA COM LEITE MATA?!" — 1º vídeo no FORMATO VIRAL (15/12/2026). Mesmo motor do EP01 da Fazenda do Zé (cartões 2D,
// boca pelo volume, take, crash zoom, tremor, chicote, legenda em blocos), na frente do galinheiro já pronto, com a mesa
// do copo de leite e da manga, a vela, a pergunta gigante, onomatopeias, o copo de vitamina com carimbo MITO e o quadro sépia.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pen, bodyFront, bodySide, INK, Outfit, Expr } from "../pisa/toon";
import { Pool } from "../pisa/cast";
import { Zoo } from "../formigas/animals";
import { softShadows } from "../formigas/realism";
import { FarmWorld, HT } from "../fazenda/farm";
import { grainTex } from "../formigas/detail";
import {
  FPS, TOTAL, CAPTIONS, KEYWORDS, segAt, mouthOpen, ActorPose, Who, lightAt, nightAt, WHIPS, shakeAt, tagAt, takeScale, sm, CALS,
  TABLE, GLASS, MANGA, CANDLE, milkAt, candleAt, QUESTION, ONOS, VITA, SEPIA,
} from "./story";

export const VIRAL_MANGA_FRAMES = TOTAL;
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  tonho: { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
};
const WHO: Who[] = ["ze", "tonho", "gus"];
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; shadow: THREE.Mesh; req?: { tex?: THREE.Texture }; emote: THREE.Mesh; emote2: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: true });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1a1428", transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    const em = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 3; m.visible = false; return m; };
    this.emote = em(); this.emote2 = em();
    parent.add(this.mesh, this.shadow, this.emote, this.emote2);
  }
}

// ---------------- emotes desenhados (sem texto)
const etex = (draw: (g: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const outl = (g: CanvasRenderingContext2D) => { g.lineWidth = 12; g.strokeStyle = "#15101c"; g.lineJoin = "round"; g.stroke(); };
const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * 0.38 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#ffe14a"; g.fill(); outl(g); };
const EMO: Record<string, THREE.Texture> = {
  sparkle: etex((g) => { star(g, 92, 110, 62); star(g, 190, 70, 38); star(g, 180, 190, 30); }),
  laugh: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[26, "#15101c"], [12, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const [x, y, a] of [[70, 80, -0.6], [128, 50, 0], [186, 80, 0.6]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 50, y - Math.cos(a) * 50 + 60); g.stroke(); } } }),
  sweat: etex((g) => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 90, 200, 140, 200, 175); g.arc(128, 175, 72, 0, Math.PI); g.bezierCurveTo(56, 140, 106, 90, 128, 30); g.closePath(); g.fillStyle = "#7fd0ff"; g.fill(); outl(g); g.fillStyle = "#e8f8ff"; g.beginPath(); g.ellipse(100, 170, 14, 26, 0.3, 0, 7); g.fill(); }),
  anger: etex((g) => { g.strokeStyle = "#15101c"; g.lineWidth = 34; g.lineCap = "round"; const v = () => { for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { g.save(); g.translate(128, 128); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(22, -40); g.quadraticCurveTo(30, -10, 60, -18); g.stroke(); g.restore(); } }; v(); g.strokeStyle = "#e8333a"; g.lineWidth = 20; v(); }),
  shock: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[30, "#15101c"], [16, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 200 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 160, 200 + Math.sin(a) * 160); g.stroke(); } } }),
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 0.95, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const UP = new THREE.Vector3(0, 1, 0);


// ---------------- a mesa: toalha xadrez, copo de leite, manga e a vela
const checker = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!; g.fillStyle = "#fbf4ea"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(214,58,48,0.55)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.3); return t; };
const flameTex = () => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 84, 2, 32, 76, 40); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.35, "rgba(255,210,90,0.95)"); gr.addColorStop(0.7, "rgba(255,120,30,0.5)"); gr.addColorStop(1, "rgba(255,80,0,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(60, 60, 56, 120, 32, 122); g.bezierCurveTo(8, 120, 4, 60, 32, 4); g.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
class Table {
  root = new THREE.Group(); milk: THREE.Mesh; candle: THREE.Group; flame: THREE.Mesh; glow: THREE.Mesh; light: THREE.PointLight;
  constructor(parent: THREE.Object3D) {
    const R = this.root; R.position.set(TABLE.x, HT, TABLE.z); parent.add(R);
    const wood = new THREE.MeshStandardMaterial({ map: grainTex("#9a6a3e"), roughness: 0.85 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.56), [wood, wood, new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.9 }), wood, wood, wood]);
    top.position.y = TABLE.top - 0.025; top.castShadow = top.receiveShadow = true; R.add(top);
    for (const [x, z] of [[-0.4, -0.23], [0.4, -0.23], [-0.4, 0.23], [0.4, 0.23]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, TABLE.top - 0.05, 0.05), wood); l.position.set(x, (TABLE.top - 0.05) / 2, z); l.castShadow = true; R.add(l); }
    // copo (vidro) + leite que desce
    const gx = GLASS.x - TABLE.x, gz = GLASS.z - TABLE.z;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.043, 0.15, 28, 1, true), new THREE.MeshPhongMaterial({ color: "#dff2ff", transparent: true, opacity: 0.32, shininess: 120, specular: new THREE.Color("#ffffff"), side: THREE.DoubleSide, depthWrite: false }));
    glass.position.set(gx, TABLE.top + 0.075, gz); glass.renderOrder = 2; R.add(glass);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.012, 28), new THREE.MeshPhongMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.5 })); bottom.position.set(gx, TABLE.top + 0.006, gz); R.add(bottom);
    const mg = new THREE.CylinderGeometry(0.046, 0.041, 1, 28); mg.translate(0, 0.5, 0);
    this.milk = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: "#fbfaf4", roughness: 0.35 })); this.milk.position.set(gx, TABLE.top + 0.012, gz); R.add(this.milk);
    // manga (verde → amarelo → vermelho) com cabinho e folha
    const sg = new THREE.SphereGeometry(0.075, 32, 20); const pos = sg.attributes.position, col: number[] = [];
    const cG = new THREE.Color("#5aa83a"), cY = new THREE.Color("#ffc42a"), cR = new THREE.Color("#e8452e"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const k = (pos.getX(i) / 0.075 + 1) / 2, h = (pos.getY(i) / 0.075 + 1) / 2; c.copy(cG).lerp(cY, Math.min(1, k * 1.6)); c.lerp(cR, Math.max(0, h - 0.45) * Math.max(0, k - 0.3) * 2.2); col.push(c.r, c.g, c.b); }
    sg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const manga = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); manga.scale.set(1.3, 0.95, 0.85); manga.rotation.z = 0.35;
    manga.position.set(MANGA.x - TABLE.x, TABLE.top + 0.068, MANGA.z - TABLE.z); manga.castShadow = true; R.add(manga);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.03, 8), new THREE.MeshStandardMaterial({ color: "#5a3a1e" })); stem.position.set(manga.position.x - 0.05, manga.position.y + 0.075, manga.position.z); stem.rotation.z = 0.5; R.add(stem);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshStandardMaterial({ color: "#3f8a3c", roughness: 0.6 })); leaf.scale.set(1.6, 0.25, 0.6); leaf.position.set(stem.position.x - 0.035, stem.position.y + 0.01, stem.position.z); leaf.rotation.z = 0.4; R.add(leaf);
    // a vela num pires
    this.candle = new THREE.Group(); this.candle.position.set(CANDLE.x - TABLE.x, TABLE.top, CANDLE.z - TABLE.z); R.add(this.candle);
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.012, 24), new THREE.MeshStandardMaterial({ color: "#f2efe8" })); saucer.position.y = 0.006; this.candle.add(saucer);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.17, 16), new THREE.MeshStandardMaterial({ color: "#f6eed8", roughness: 0.6, emissive: new THREE.Color("#c8b48a"), emissiveIntensity: 0.55 })); wax.position.y = 0.097; wax.name = "wax"; this.candle.add(wax);
    const fm = new THREE.MeshBasicMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    this.flame = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), fm); this.flame.layers.set(NOINK); this.flame.renderOrder = 4; this.candle.add(this.flame);
    this.glow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshBasicMaterial({ color: "#ffb050", transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.glow.layers.set(NOINK); this.glow.renderOrder = 3; this.candle.add(this.glow);
    this.light = new THREE.PointLight("#ffb060", 0, 4.5, 1.6); this.candle.add(this.light);
  }
  update(t: number, cam: THREE.Camera, night: number) {
    const lv = Math.max(0.03, milkAt(t)); this.milk.scale.set(1, 0.13 * lv, 1);
    const c = candleAt(t); this.candle.visible = c > 0;
    if (c > 0) { const wax = this.candle.getObjectByName("wax")!; wax.scale.y = c; wax.position.y = 0.012 + 0.085 * c;
      const top = 0.012 + 0.17 * c, fl = 1 + 0.12 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37);
      this.flame.position.set(0, top + 0.045, 0); this.flame.scale.set(fl, fl * (1 + 0.1 * Math.sin(t * 17)), 1); this.flame.quaternion.copy(cam.quaternion);
      this.glow.position.set(0, top + 0.04, 0); this.glow.quaternion.copy(cam.quaternion); (this.glow.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.3 * night;
      this.light.position.set(0, top + 0.06, 0); this.light.intensity = (0.6 + 2.6 * night) * fl; }
  }
}

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new FarmWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "dog", x: 2.6, z: 3.4, seed: 2 }, { kind: "hen", x: -1.9, z: 2.6, seed: 1 }, { kind: "henB", x: 2.1, z: 0.9, seed: 3 }, { kind: "hen", x: -2.3, z: 0.6, seed: 5 }]), [world]);
  const table = useMemo(() => new Table(world.root), [world]);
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
  if (seg.blur >= 9) { c.pos.sub(c.look).multiplyScalar(1.45).add(c.look); c.look.y -= 0.24; } // close: rosto acima do meio, legenda no peito
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll ?? 0);
  { const [sx, sy] = shakeAt(t); const r = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion), up = v3.set(0, 1, 0).applyQuaternion(cam.quaternion); cam.position.addScaledVector(r, sx).addScaledVector(up, sy); }
  cam.fov = c.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const L = lightAt(t);
  const poses: ActorPose[] = seg.actors(t);
  world.update(cam, c.look, scene, L, { t, night: nightAt(t), marker: 0, gamba: null, feathers: null }); table.update(t, cam, nightAt(t));
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  zoo.update(t, cam, L.tint);

  // ---- bonecos 2D + emotes
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = !!P; cd.emote.visible = cd.emote2.visible = false;
    if (!P) continue;
    const talking = !!P.talkExpr && mouthOpen(P.lip ?? "Z", t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, y0 = P.y ?? 0;
    const d = cam.position.distanceTo(v3.set(P.x, y0 + 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const ph = P.phase === undefined ? undefined : Math.round(P.phase * 16) / 16;
    const outfit = OUT[key], ht = Math.round((P.headTilt ?? 0) / 2) * 2;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${wv ?? "-"}|${ht}|${ph ?? "-"}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, outfit, { expr, mode: P.mode ?? "stand", facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: ht,
      phase: ph, prop: null }));
    cd.mesh.position.set(P.x, y0, P.z);
        const yaw = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
    const [tx, ty] = takeScale(t, P.take), breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(key));
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc * tx, sc * ty * breathe, 1);
    cd.mat.color.setRGB(...(L.tint.map((v) => Math.min(1.12, v)) as [number, number, number]));
    cd.shadow.position.set(P.x, 0.02 + y0, P.z); cd.shadow.scale.set(0.32 * sc / SCALE, 1, 0.16); cd.shadow.visible = true;
    if (P.emote) {
      const head = v3.set(P.x, y0 + 1.62 * sc / SCALE, P.z);
      const em = EMO[P.emote], bob = Math.sin(t * 7) * 0.025, pulse = 1 + 0.08 * Math.sin(t * 11);
      const put = (m: THREE.Mesh, side: number, up: number, s: number) => { (m.material as THREE.MeshBasicMaterial).map = em; (m.material as THREE.MeshBasicMaterial).needsUpdate = true; m.visible = true; m.position.copy(head).addScaledVector(right, side * sc).add(new THREE.Vector3(0, up + bob, 0)); m.rotation.set(0, yaw, 0); m.scale.setScalar(s * pulse * sc / SCALE); };
      if (P.emote === "sweat") put(cd.emote, 0.27, 0.05 - ((t * 0.35) % 0.12), 0.2);
      else if (P.emote === "anger") put(cd.emote, 0.26, 0.2, 0.22);
      else if (P.emote === "shock") put(cd.emote, 0, 0.28, 0.42);
      else if (P.emote === "laugh") put(cd.emote, 0.3, 0.12, 0.24);
      else if (P.emote === "sparkle") put(cd.emote, 0.3, 0.16, 0.26);
    }
  }
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.03, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, "day");
  void UP; void right;
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem): uma palavra por vez, estala ao entrar (1,25 -> 1 em 0,12 s); palavra-chave em amarelo
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z-]/g, "");
const KEYN = KEYWORDS.map(norm);
/** legenda em blocos de 1 a 2 palavras (no máximo ~13 letras); quebra em pontuação e na troca de fala */
type Block = { words: typeof CAPTIONS; s: number; e: number };
const BLOCKS: Block[] = (() => {
  const out: Block[] = []; let cur: typeof CAPTIONS = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPTIONS.forEach((w, i) => {
    const prev = CAPTIONS[i - 1];
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 2 || len > 13 || /[.,:!?…]$/.test(prev.w) || prev.line !== w.line || w.s - prev.e > 0.3)) push();
    cur.push(w);
  }); push(); return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.35 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.15));
  if (i < 0) return null;
  const c = BLOCKS[i];
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.12), s = 1.22 - 0.22 * sm(k);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: "66%", textAlign: "center", transform: `scale(${s})` }}>
      {c.words.map((w, j) => { const key = KEYN.includes(norm(w.w)); const said = t >= w.s - 0.03;
        return <span key={j} style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 88, color: key ? "#ffd23a" : "#ffffff", opacity: said ? 1 : 0.55, letterSpacing: 0.5,
          WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)", marginRight: j < c.words.length - 1 ? 22 : 0 }}>{w.w.replace(/[.,:!?…]+$/, (m) => (m === "!" || m === "?" ? m : ""))}</span>; })}
    </div>
  );
};
/** plaquinha pendurada por duas cordinhas, balançando (cor da borda por assunto) */
const HangTag: React.FC<{ t: number }> = ({ t }) => {
  const g = tagAt(t); if (!g) return null;
  const k = (t - g.a), drop = sm(k / 0.25), o = Math.min(1, (g.b - t) / 0.15);
  const swing = 7 * Math.exp(-k * 2.2) * Math.sin(k * 9) + 1.2 * Math.sin(t * 2.1);
  const y = -300 + 380 * drop + (k < 0.32 ? 0 : 10 * Math.exp(-(k - 0.32) * 6) * Math.sin((k - 0.32) * 18));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transformOrigin: "50% 0", transform: `translateY(${y.toFixed(0)}px) rotate(${swing.toFixed(2)}deg)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 340 }}>{[0, 1].map((i) => <div key={i} style={{ width: 8, height: 190, background: "#3a2a1a", borderRadius: 4 }} />)}</div>
        <div style={{ marginTop: -6, background: "#fffaf0", border: `12px solid ${g.color}`, outline: "8px solid #15101c", borderRadius: 30, padding: "14px 34px 12px", boxShadow: "0 12px 0 rgba(10,6,16,.5)", textAlign: "center" }}>
          <div style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: g.text.length > 18 ? 64 : 80, color: "#15101c", letterSpacing: 0.5, whiteSpace: "nowrap" }}>{g.text}</div>
          {g.sub && <div style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 36, color: "#5a4a3a", marginTop: 2 }}>{g.sub}</div>}
        </div>
      </div>
    </div>
  );
};
/** folhinha de calendário que vira a página no salto de tempo */
const Calendar: React.FC<{ t: number }> = ({ t }) => {
  const g = CALS.find((x) => t >= x.a && t < x.b); if (!g) return null;
  const k = t - g.a, pop = k < 0.2 ? sm(k / 0.2) * 1.08 : 1 + 0.08 * Math.max(0, 1 - (k - 0.2) * 4), o = Math.min(1, (g.b - t) / 0.2);
  const flip = Math.min(1, Math.max(0, (k - 0.25) / 0.35));
  const page = (front: boolean, rot: number) => (
    <div style={{ position: "absolute", left: 0, top: 70, width: 400, height: 250, background: front ? "#fffaf0" : "#efe6d4", border: "8px solid #15101c", borderTop: "none", borderRadius: "0 0 22px 22px", display: "flex", alignItems: "center", justifyContent: "center",
      transformOrigin: "50% 0", transform: `perspective(900px) rotateX(${rot}deg)`, backfaceVisibility: "hidden" }}>
      {front ? <div style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 58, color: "#15101c", textAlign: "center", lineHeight: 1.0, padding: "0 16px" }}>{g.text}</div>
        : <div style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 120, color: "#bfb4a0" }}>…</div>}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "11%", display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", width: 400, height: 330, transform: `scale(${pop.toFixed(3)}) rotate(-4deg)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 400, height: 84, background: g.color, border: "8px solid #15101c", borderRadius: "22px 22px 0 0" }} />
        {[90, 290].map((x) => <div key={x} style={{ position: "absolute", left: x, top: -24, width: 20, height: 56, background: "#d8d8de", border: "6px solid #15101c", borderRadius: 10 }} />)}
        {page(true, 0)}
        {flip < 1 && page(false, -170 * flip)}
      </div>
    </div>
  );
};
const FF = "NunitoBlack, DejaVu Sans, sans-serif";
/** pergunta gigante: 1º quadro (o gancho) e de novo no fim (o loop); no "é vitamina" ela volta menor e leva o carimbo MITO */
const Question: React.FC<{ t: number }> = ({ t }) => {
  const sp = QUESTION.spans.find(([a, b]) => t >= a && t < b), vit = t >= VITA.a && t < VITA.b;
  if (!sp && !vit) return null;
  const a = sp ? sp[0] : VITA.a, k = t - a, pop = a < 0.05 ? 1 : k < 0.16 ? 0.6 + 0.5 * sm(k / 0.16) : 1 + 0.1 * Math.max(0, 1 - (k - 0.16) * 5);
  const wob = Math.sin(t * 9) * 1.2, s = (vit ? 0.62 : 1) * pop;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: vit ? "4%" : "7%", textAlign: "center", transform: `scale(${s.toFixed(3)}) rotate(${(-3 + wob).toFixed(2)}deg)`, transformOrigin: "50% 0" }}>
      {QUESTION.text.map((l, i) => <div key={i} style={{ fontFamily: FF, fontWeight: 900, fontSize: 150, lineHeight: 1.0, color: i ? "#ffd23a" : "#ffffff", WebkitTextStroke: "22px #15101c", paintOrder: "stroke fill",
        textShadow: "0 12px 0 rgba(10,6,16,.6)", letterSpacing: 1 }}>{l}</div>)}
      {vit && t >= VITA.stamp && (() => { const q = t - VITA.stamp, ss = q < 0.12 ? 2.4 - 1.4 * sm(q / 0.12) : 1;
        return <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${ss.toFixed(3)}) rotate(-12deg)`, border: "18px solid #e8333a", borderRadius: 30, padding: "0 50px", color: "#e8333a", fontFamily: FF, fontWeight: 900, fontSize: 230, lineHeight: 1.05,
            background: "rgba(255,250,240,.88)", boxShadow: "0 14px 0 rgba(10,6,16,.45)", WebkitTextStroke: "6px #15101c", paintOrder: "stroke fill" }}>MITO!</div></div>; })()}
    </div>
  );
};
/** onomatopeias em letra de gibi */
const Onos: React.FC<{ t: number }> = ({ t }) => (<>{ONOS.filter((o) => t >= o.a && t < o.a + o.d).map((o, i) => {
  const k = t - o.a, s = k < 0.1 ? 0.3 + 0.9 * sm(k / 0.1) : 1.2 - 0.2 * Math.min(1, (k - 0.1) / 0.2), op = Math.min(1, (o.a + o.d - t) / 0.12);
  return <div key={i} style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, transform: `translate(-50%,-50%) scale(${s.toFixed(3)}) rotate(${o.rot}deg)`, opacity: op,
    fontFamily: FF, fontWeight: 900, fontSize: o.size, color: o.color, WebkitTextStroke: "18px #15101c", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(10,6,16,.55)", whiteSpace: "nowrap" }}>{o.text}</div>; })}</>);
/** copo gigante de vitamina de manga, pulando de baixo */
const Vitamina: React.FC<{ t: number }> = ({ t }) => {
  if (t < VITA.a || t >= VITA.b) return null;
  const k = t - VITA.a, up = k < 0.3 ? sm(k / 0.3) : 1, bounce = k < 0.3 ? 0 : 18 * Math.exp(-(k - 0.3) * 6) * Math.sin((k - 0.3) * 20), o = Math.min(1, (VITA.b - t) / 0.15);
  return (
    <div style={{ position: "absolute", left: "3%", top: "30%", width: 400, height: 640, opacity: o, transform: `translateY(${((1 - up) * 1300 - bounce).toFixed(0)}px) rotate(${(-6 + 2 * Math.sin(t * 3)).toFixed(2)}deg)` }}>
      <svg width="400" height="640" viewBox="0 0 400 640">
        <rect x="236" y="0" width="34" height="250" rx="12" fill="#ff4a7a" stroke="#15101c" strokeWidth="12" transform="rotate(14 253 125)" />
        <path d="M60 120 L340 120 L310 610 Q200 630 90 610 Z" fill="#fff8e0" stroke="#15101c" strokeWidth="16" strokeLinejoin="round" />
        <path d="M70 200 L330 200 L308 598 Q200 616 92 598 Z" fill="#ffb627" />
        <path d="M70 200 Q200 240 330 200" fill="none" stroke="#ffd56a" strokeWidth="14" />
        <ellipse cx="150" cy="380" rx="22" ry="12" fill="#ffd56a" opacity=".8" /><ellipse cx="240" cy="470" rx="18" ry="10" fill="#ffd56a" opacity=".8" />
        <path d="M78 140 L100 590" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" opacity=".7" />
        <path d="M250 120 Q330 40 380 120 Z" fill="#ffb627" stroke="#15101c" strokeWidth="12" strokeLinejoin="round" />
        <path d="M262 112 Q330 66 366 112" fill="none" stroke="#5aa83a" strokeWidth="10" />
      </svg>
      <div style={{ position: "absolute", left: -20, right: -20, top: 270, textAlign: "center", fontFamily: FF, fontWeight: 900, fontSize: 70, color: "#ffffff", WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", transform: "rotate(-8deg)" }}>VITAMINA</div>
    </div>
  );
};
/** "contam que": quadro sépia de filme antigo — casa-grande ao fundo, latão de leite com corrente e cadeado */
const Sepia: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  if (t < SEPIA.a || t >= SEPIA.b) return null;
  const k = t - SEPIA.a, o = Math.min(1, k / 0.18, (SEPIA.b - t) / 0.15), second = t >= 28.7;
  const zoom = second ? 1.55 + 0.12 * (t - 28.7) : 1.0 + 0.05 * k, cx = second ? 50 : 50, cy = second ? 58 : 50;
  const r = (i: number) => { const x = Math.sin((f + i * 7.13) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const sway = Math.sin(t * 2.2) * 2;
  return (
    <AbsoluteFill style={{ opacity: o, background: "#e9d3a6", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom.toFixed(3)})`, transformOrigin: `${cx}% ${cy}%` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <defs><radialGradient id="vg" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#2a1a08" stopOpacity=".75" /></radialGradient></defs>
          <rect width="1080" height="1920" fill="#e2c894" />
          <path d="M0 1080 Q300 1010 540 1050 T1080 1030 L1080 1920 L0 1920 Z" fill="#c9a36a" />
          {/* casa-grande */}
          <g transform="translate(120 560)" fill="#b58a52" stroke="#3a2410" strokeWidth="8">
            <path d="M0 220 L420 40 L840 220 Z" fill="#9a6a3a" />
            <rect x="40" y="220" width="760" height="300" />
            {[100, 220, 340, 460, 580, 700].map((x) => <rect key={x} x={x} y="260" width="44" height="220" fill="#d8b884" />)}
            {[160, 400, 640].map((x) => <rect key={x} x={x - 30} y="300" width="60" height="90" fill="#5a3a1a" />)}
          </g>
          {/* palmeiras e cerca */}
          {[[60, 980], [990, 960]].map(([x, y], i) => <g key={i} stroke="#3a2410" strokeWidth="8" fill="#8a6a3a"><path d={`M${x} ${y + 120} Q${x + 10} ${y - 200} ${x} ${y - 300}`} fill="none" strokeWidth="18" />
            {[-60, -20, 20, 60].map((a) => <path key={a} d={`M${x} ${y - 300} q${a * 2} ${-40 + Math.abs(a)} ${a * 4} ${60 + Math.abs(a)}`} fill="none" strokeWidth="14" />)}</g>)}
          {/* latão de leite com corrente e cadeado */}
          <g transform={`translate(540 1360) rotate(${sway.toFixed(2)})`} stroke="#2a1808" strokeWidth="12" strokeLinejoin="round">
            <path d="M-170 -240 L170 -240 L200 330 Q0 380 -200 330 Z" fill="#c8b48a" />
            <path d="M-110 -240 L-90 -360 L90 -360 L110 -240 Z" fill="#b8a47a" />
            <rect x="-110" y="-400" width="220" height="50" rx="16" fill="#a8946a" />
            <path d="M-150 -330 Q-260 -300 -230 -180" fill="none" strokeWidth="20" /><path d="M150 -330 Q260 -300 230 -180" fill="none" strokeWidth="20" />
            <text x="0" y="60" textAnchor="middle" fontFamily={FF} fontWeight={900} fontSize="120" fill="#5a3a1a" stroke="none">LEITE</text>
            {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx={-215 + i * 36} cy={-120 + 14 * Math.sin(i)} rx="22" ry="14" fill="none" stroke="#3a3a3a" strokeWidth="11" />)}
            <g transform="translate(0 -60)"><path d="M-48 -10 L-48 -70 Q0 -130 48 -70 L48 -10" fill="none" stroke="#2a2a2a" strokeWidth="22" />
              <rect x="-80" y="-20" width="160" height="140" rx="22" fill="#d4a63a" /><circle cx="0" cy="40" r="16" fill="#2a1808" /><rect x="-6" y="40" width="12" height="40" fill="#2a1808" /></g>
          </g>
          <rect width="1080" height="1920" fill="url(#vg)" />
        </svg>
      </div>
      {/* riscos e poeira do filme */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => r(i) > 0.4 && <line key={i} x1={r(i + 10) * 1080} y1="0" x2={r(i + 10) * 1080 + (r(i + 20) - 0.5) * 30} y2="1920" stroke="#3a2410" strokeOpacity={0.25 + 0.3 * r(i + 30)} strokeWidth={2 + 3 * r(i + 40)} />)}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={r(i + 50) * 1080} cy={r(i + 70) * 1920} r={1.5 + 5 * r(i + 90)} fill="#2a1808" fillOpacity={0.35 * r(i + 110)} />)}
      </svg>
      <AbsoluteFill style={{ background: "#5a3a10", opacity: 0.08 + 0.05 * r(200), mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

export const ViralManga: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const thumb = (getInputProps() as { thumb?: boolean }).thumb;
  const w = WHIPS.map((a) => (t - a) / 0.14).find((k) => k > -1 && k < 1);
  const blur = w === undefined ? 0 : 22 * (1 - Math.abs(w)), shift = w === undefined ? 0 : (w < 0 ? -1 : 1) * -120 * (1 - Math.abs(w));
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <style>{FONT}</style>
      <AbsoluteFill style={{ filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined, transform: shift ? `translateX(${shift.toFixed(0)}px) scale(1.06)` : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.1, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.22) 100%)" }} />
      <Vitamina t={t} />
      <Sepia t={t} f={f} />
      {!thumb && <HangTag t={t} />}
      {!thumb && <Calendar t={t} />}
      {!thumb && <Onos t={t} />}
      {!thumb && <Question t={t} />}
      {!thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
