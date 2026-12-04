// "A palhada do Seu Zé" — formato novo (narrador conta a história, várias luzes e lugares, figurantes, emotes,
// chuva e raios, corte do solo). Bonecos em cartões 2D no mundo 3D (PalhaWorld). Mesmo acabamento do modelo:
// contorno -> lente -> bloom -> tone map NEUTRAL -> cor. Legenda palavra a palavra.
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
import { Zoo } from "../formigas/animals";
import { softShadows } from "../formigas/realism";
import { PalhaWorld, TOP_Y, A_X, BW, LAB } from "./world";
import {
  FPS, TOTAL, CAPTIONS, segAt, mouthOpen, FLASH_T, ActorPose, Who, Emote, lightAt, stormAt, rainAt, isNight, isAfter, inLab, lightningAt,
  HITS, DROP0, dropY, LZ, sm,
} from "./story";

export const PALHA2D_FRAMES = TOTAL;
const SKIN_PURPLE = "#a47ad8";
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
  tonho: { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" },
  v1: { jacket: "#c95b8f", pants: "#4a3a2a", boots: "#4a3424", hat: "bonnet", dress: "#c95b8f", cap: "#f4e7c8", skin: "#f0c49a" },
  v2: { jacket: "#5a8f4e", pants: "#3b4f73", boots: INK, hat: "hair", hair: "#3a2a20", skin: "#c98d63", buttons: "#e9d9b0" },
  v3: { jacket: "#e07b39", pants: "#3b4f73", boots: INK, hat: "cap", cap: "#e0b030", skin: "#f3cfa6", build: "kid" },
};
const WHO: Who[] = ["ze", "gus", "tonho", "v1", "v2", "v3"];
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; shadow: THREE.Mesh; req?: { tex?: THREE.Texture }; emote: THREE.Mesh; emote2: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: true });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2040", transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    const em = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.layers.set(NOINK); m.renderOrder = 3; m.visible = false; return m; };
    this.emote = em(); this.emote2 = em();
    parent.add(this.mesh, this.shadow, this.emote, this.emote2);
  }
}

// ---------------- emotes desenhados (sem texto)
const etex = (draw: (g: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const outl = (g: CanvasRenderingContext2D) => { g.lineWidth = 12; g.strokeStyle = "#15101c"; g.lineJoin = "round"; g.stroke(); };
const EMO: Record<string, THREE.Texture> = {
  sweat: etex((g) => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 90, 200, 140, 200, 175); g.arc(128, 175, 72, 0, Math.PI); g.bezierCurveTo(56, 140, 106, 90, 128, 30); g.closePath(); g.fillStyle = "#7fd0ff"; g.fill(); outl(g); g.fillStyle = "#e8f8ff"; g.beginPath(); g.ellipse(100, 170, 14, 26, 0.3, 0, 7); g.fill(); }),
  steam: etex((g) => { for (const [x, y, r] of [[90, 160, 52], [150, 130, 60], [120, 80, 46], [180, 70, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#f4f4f8"; g.fill(); outl(g); } for (const [x, y, r] of [[90, 160, 46], [150, 130, 54], [120, 80, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#ffffff"; g.fill(); } }),
  anger: etex((g) => { g.strokeStyle = "#15101c"; g.lineWidth = 34; g.lineCap = "round"; const v = () => { for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { g.save(); g.translate(128, 128); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(22, -40); g.quadraticCurveTo(30, -10, 60, -18); g.stroke(); g.restore(); } }; v(); g.strokeStyle = "#e8333a"; g.lineWidth = 20; v(); }),
  sparkle: etex((g) => { const star = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#fff2a0"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#15101c"; g.stroke(); }; star(90, 110, 70); star(185, 70, 40); star(180, 190, 32); }),
  laugh: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[26, "#15101c"], [14, "#ffffff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-0.7, -0.2, 0.3]) { g.beginPath(); g.moveTo(70 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(70 + Math.cos(a) * 140, 128 + Math.sin(a) * 140); g.stroke(); } } }),
  shock: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[30, "#15101c"], [16, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 200 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 160, 200 + Math.sin(a) * 160); g.stroke(); } } }),
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const im = new THREE.InstancedMesh(geo, mat, n); im.layers.set(NOINK); im.frustumCulled = false; im.count = 0; return im; };

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new PalhaWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "hen", x: -3.9, z: 4.2, seed: 1 }, { kind: "henB", x: -4.6, z: 3.6, seed: 2 }, { kind: "chick", x: -4.2, z: 3.9, seed: 3 }, { kind: "dog", x: -5.4, z: 1.6, seed: 5 }, { kind: "bird", x: -0.05, y: 1.32, z: -6.9, seed: 7 }, { kind: "fly", x: -2.0, y: 1.0, z: 2.0, seed: 9 }, { kind: "henB", x: -6.6, z: 5.2, seed: 11 }]), [world]);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(world.root)])) as Record<Who, Card>, [world]);
  const fxp = useMemo(() => {
    const R = world.root;
    const rain = inst(new THREE.BoxGeometry(0.007, 0.34, 0.007), new THREE.MeshBasicMaterial({ color: "#d4e0ff", transparent: true, opacity: 0.5, depthWrite: false, fog: false }), 2600);
    const straw = inst(new THREE.BoxGeometry(0.22, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: "#e2c27a" }), 40);
    const drops = inst(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.8, 1.25), toneMapped: false }), 40);
    const grains = inst(new THREE.SphereGeometry(0.016, 6, 5), new THREE.MeshToonMaterial({ color: "#6a4024" }), 900);
    const spray = inst(new THREE.SphereGeometry(0.011, 6, 5), new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.85 }), 900);
    const runoff = inst(new THREE.SphereGeometry(0.02, 6, 5), new THREE.MeshToonMaterial({ color: "#7a4a28" }), 220);
    const lines = inst(new THREE.BoxGeometry(0.006, 0.5, 0.006), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, depthWrite: false }), 60);
    R.add(rain, straw, drops, grains, spray, runoff, lines);
    return { rain, straw, drops, grains, spray, runoff, lines };
  }, [world]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.golden, 1),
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

  const cam = camera as THREE.PerspectiveCamera, seg = segAt(t);
  const u = (t - seg.a) / (seg.b - seg.a), c = seg.cam(u, t);
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov; cam.near = inLab(t) ? 0.03 : 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const L = lightAt(t), flash = isNight(t) ? lightningAt(t) : 0;
  world.update(cam, c.look, scene, L, { storm: stormAt(t), flash, after: isAfter(t), porch: isNight(t) ? 1 : 0, night: isNight(t) });
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  const tint = L.tint.map((v) => v * (1 + flash * 0.6)) as [number, number, number];
  zoo.update(t, cam, tint);

  // ---- bonecos 2D + emotes
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  const poses: ActorPose[] = seg.actors(t);
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = !!P; cd.emote.visible = cd.emote2.visible = false;
    if (!P) continue;
    const o = P.purple ? { ...OUT[key], skin: SKIN_PURPLE } : OUT[key];
    const talking = !!P.talkExpr && mouthOpen(key, t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, y0 = P.y ?? 0;
    const d = cam.position.distanceTo(v3.set(P.x, y0 + 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${P.purple ? 1 : 0}|${wv ?? "-"}|${P.headTilt ?? 0}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, o, { expr, mode: P.mode ?? "stand", facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: P.headTilt ?? 0 }));
    cd.mesh.position.set(P.x, y0, P.z);
    const yaw = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc, sc, 1);
    cd.mat.color.setRGB(...tint);
    cd.shadow.position.set(P.x, 0.03 + y0, P.z); cd.shadow.scale.set(0.32 * sc / SCALE, 1, 0.16);
    if (P.emote) {
      const head = v3.set(P.x, y0 + (P.mode === "sit" ? 1.25 : 1.62) * sc / SCALE, P.z);
      const em = EMO[P.emote], bob = Math.sin(t * 7) * 0.025, pulse = 1 + 0.08 * Math.sin(t * 11);
      const put = (m: THREE.Mesh, side: number, up: number, s: number) => { (m.material as THREE.MeshBasicMaterial).map = em; (m.material as THREE.MeshBasicMaterial).needsUpdate = true; m.visible = true; m.position.copy(head).addScaledVector(right, side * sc).add(new THREE.Vector3(0, up + bob, 0)); m.rotation.set(0, yaw, 0); m.scale.setScalar(s * pulse * sc / SCALE); };
      if (P.emote === "sweat") put(cd.emote, 0.27, 0.05 - ((t * 0.35) % 0.12), 0.2);
      else if (P.emote === "steam") { put(cd.emote, -0.28, 0.2 + ((t * 0.6) % 0.25), 0.32); put(cd.emote2, 0.3, 0.2 + (((t + 0.2) * 0.6) % 0.25), 0.28); cd.emote2.scale.x *= -1; }
      else if (P.emote === "anger") put(cd.emote, 0.26, 0.2, 0.22);
      else if (P.emote === "sparkle") { put(cd.emote, 0.34, 0.05, 0.36); put(cd.emote2, -0.36, -0.15, 0.26); }
      else if (P.emote === "laugh") { put(cd.emote, 0.36, -0.05, 0.36); put(cd.emote2, -0.36, -0.05, 0.36); cd.emote2.scale.x *= -1; }
      else if (P.emote === "shock") put(cd.emote, 0, 0.28, 0.42);
    }
  }
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- chuva (instâncias em volta do que a câmera olha)
  { const amt = rainAt(t), n = Math.floor(2600 * amt), cx = c.look.x * 0.5 + cam.position.x * 0.5, cz = c.look.z * 0.5 + cam.position.z * 0.5, cy = cam.position.y;
    e3.set(0, 0, 0.2); q.setFromEuler(e3);
    for (let i = 0; i < n; i++) { const yy = ((rr(i * 3 + 1) * 12 - t * 13) % 12 + 12) % 12 - 5; m4.compose(s3.set(cx + (rr(i * 3) - 0.5) * 22 - yy * 0.2, cy + yy, cz + (rr(i * 3 + 2) - 0.5) * 22), q, v3.set(1, 1, 1)); fxp.rain.setMatrixAt(i, m4); }
    fxp.rain.count = n; fxp.rain.instanceMatrix.needsUpdate = true;
    (fxp.rain.material as THREE.MeshBasicMaterial).opacity = 0.42 + flash * 0.4; }
  // ---- palha caindo da mão do Zé no gancho
  { const n = t < 3.2 ? 26 : 0;
    for (let i = 0; i < n; i++) { const t0 = rr(i + 50) * 2.4, k = t - t0; const y = k < 0 ? 1.05 : Math.max(0.04, 1.05 - 2.2 * k * k); e3.set(rr(i) * 3 + k * 4 * rr(i + 9), rr(i + 1) * 6, rr(i + 2) * 3 + k * 3); q.setFromEuler(e3); m4.compose(s3.set(-1.15 + (rr(i + 4) - 0.5) * 0.4 + k * 0.1, y, 0.75 + (rr(i + 5) - 0.5) * 0.3), q, v3.set(k < 0 ? 0 : 1, 1, 1)); fxp.straw.setMatrixAt(i, m4); }
    fxp.straw.count = n; fxp.straw.instanceMatrix.needsUpdate = true; }
  // ---- laboratório: gotas, respingos de terra (pelada) e de água (palhada), enxurrada, crosta, água entrando
  { let nd = 0, ng = 0, ns = 0;
    const lab = inLab(t);
    if (lab) {
      // gota em destaque + linhas de velocidade
      if (t < DROP0.hit) { const y = dropY(t); m4.compose(s3.set(DROP0.x, y, DROP0.z), q.identity(), v3.set(1.5, 2.6, 1.5)); fxp.drops.setMatrixAt(nd++, m4);
        for (let i = 0; i < 40; i++) { const yy = ((rr(i + 70) * 4 + t * 9) % 4) - 2; m4.compose(s3.set(DROP0.x + (rr(i + 71) - 0.5) * 1.6, y + yy, DROP0.z + (rr(i + 72) - 0.5) * 1.4 - 0.2), q.identity(), v3.set(1, 1, 1)); fxp.lines.setMatrixAt(i, m4); }
        fxp.lines.count = y > TOP_Y + 0.6 ? 40 : 0; } else fxp.lines.count = 0;
      for (const hh of HITS) {
        const k = t - hh.t;
        if (k < 0 && k > -0.3 && !(hh.big && hh.b === "A")) { m4.compose(s3.set(hh.x, TOP_Y + 0.02 - k * 9, hh.z), q.identity(), v3.set(1, 2.4, 1).multiplyScalar(hh.big ? 1.5 : 0.8)); if (nd < 40) fxp.drops.setMatrixAt(nd++, m4); }
        if (k >= 0 && k < 0.5) {
          const pelada = hh.b === "A", nG = pelada ? (hh.big ? 22 : t > 45 ? 7 : 3) : 0, nS = pelada ? 6 : (hh.big ? 14 : 5);
          const top = TOP_Y + (pelada ? 0 : 0.06);
          for (let j = 0; j < nG && ng < 900; j++) { const a = rr(j * 7 + hh.t * 100) * 6.28, sp = (0.6 + rr(j * 3 + hh.t * 50) * 0.9) * (hh.big ? 1.4 : 1), vy = 1.4 + rr(j + hh.t * 30) * 1.4; const y = top + vy * k - 4.9 * k * k; if (y < top - 0.02) continue; m4.compose(s3.set(hh.x + Math.cos(a) * sp * k, y, hh.z + Math.sin(a) * sp * k), q.identity(), v3.set(1, 1, 1)); fxp.grains.setMatrixAt(ng++, m4); }
          for (let j = 0; j < nS && ns < 900; j++) { const a = rr(j * 5 + hh.t * 80) * 6.28, sp = pelada ? 1.1 : 0.35, vy = pelada ? 1.8 : 0.6; const y = top + vy * k - 4.9 * k * k; if (y < top - 0.02) continue; m4.compose(s3.set(hh.x + Math.cos(a) * sp * k, y, hh.z + Math.sin(a) * sp * k), q.identity(), v3.set(1, 1, 1)); fxp.spray.setMatrixAt(ns++, m4); }
        }
      }
    } else fxp.lines.count = 0;
    fxp.drops.count = nd; fxp.grains.count = ng; fxp.spray.count = ns;
    for (const im of [fxp.drops, fxp.grains, fxp.spray, fxp.lines]) im.instanceMatrix.needsUpdate = true;
    // crosta, enxurrada e cachoeirinha de barro, água entrando na palhada
    (world.crust.material as THREE.MeshToonMaterial).opacity = 0.9 * sm((t - 47.1) / 0.9);
    const fl = sm((t - 48.6) / 0.6), fa = sm((t - 49.2) / 0.6);
    (world.flow.material as THREE.MeshBasicMaterial).opacity = 0.85 * fl; ((world.flow.material as THREE.MeshBasicMaterial).map as THREE.Texture).offset.x = t * 0.7;
    (world.fall.material as THREE.MeshBasicMaterial).opacity = 0.8 * fa; ((world.fall.material as THREE.MeshBasicMaterial).map as THREE.Texture).offset.x = -t * 1.2;
    world.fingers.scale.y = Math.max(0.001, sm((t - 54.6) / 1.8));
    let nr = 0;
    if (lab && t > 48.8) for (let i = 0; i < 220; i++) { // grãos levados pela enxurrada, caindo pela beira esquerda
      const ph = (rr(i + 300) * 2.2 + (t - 48.8) * 0.9) % 2.2, x0 = LAB.x + A_X + BW / 2 - 0.1 - ph * 1.0, edge = LAB.x + A_X - BW / 2;
      const z = LZ + (rr(i + 301) - 0.5) * 1.2; let x = x0, y = TOP_Y + 0.02;
      if (x0 < edge) { const k = (edge - x0) / 1.0; x = edge - k * 0.25; y = TOP_Y - 4.9 * k * k * 1.6; }
      if (y < LAB.y - 1.6) continue;
      m4.compose(s3.set(x, y, z), q.identity(), v3.set(1, 1, 1)); fxp.runoff.setMatrixAt(nr++, m4);
    }
    fxp.runoff.count = nr; fxp.runoff.instanceMatrix.needsUpdate = true; }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.05, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, seg.grade);
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem): uma palavra por vez, branca com contorno escuro, "pula" ao entrar
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((w, i) => t >= w.s - 0.02 && t < (CAPTIONS[i + 1] && CAPTIONS[i + 1].s - CAPTIONS[i].e < 0.35 ? CAPTIONS[i + 1].s - 0.02 : w.e + 0.15));
  if (!c) return null;
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 0.82 + 0.18 * (1 - (1 - k) * (1 - k)) + 0.04 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "66%", textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 84, color: "#ffffff", letterSpacing: 0.5,
        WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)" }}>{c.w}</span>
    </div>
  );
};

export const Palha2D: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const fl = FLASH_T.map((a) => f - Math.round(a * FPS)).find((k) => k >= 0 && k < 5);
  const flash = fl === undefined ? 0 : [0.95, 0.7, 0.45, 0.2, 0.08][fl];
  const bolt = isNight(t) ? lightningAt(t) : 0;
  return (
    <AbsoluteFill style={{ background: "#bcd6f0" }}>
      <style>{FONT}</style>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {bolt > 0.5 && <AbsoluteFill style={{ background: "#dfe6ff", opacity: 0.25 * bolt }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {/* capa (thumbnail): renderize com --props='{"thumb":true}' para sair sem legenda */}
      {!(getInputProps() as { thumb?: boolean }).thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
