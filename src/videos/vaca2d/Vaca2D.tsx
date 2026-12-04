// "Por que a vaca rumina" (teste 2D) — Zé, Gustavo e a Mimosa em cartões 2D no pasto 3D (PastoWorld), com raio-X.
// Acabamento igual ao do episódio 01: contorno -> lente -> bloom -> tone map NEUTRAL -> cor. Legenda palavra a palavra.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../pisa/grade";
import { Pen, bodyFront, bodySide, INK, Outfit, Expr } from "../pisa/toon";
import { Pool } from "../pisa/cast";
import { Zoo } from "../formigas/animals";
import { softShadows } from "../formigas/realism";
import { PastoWorld } from "./world";
import { drawCow, COW_W, COW_H } from "./cow";
import { FPS, TOTAL, CAPTIONS, segAt, mouthOpen, FLASH_T, ActorPose, COW, HEAD, cowAt, chewAt } from "./story";

export const VACA2D_FRAMES = TOTAL;
const CW = 2.6, CH = (CW * COW_H) / COW_W;
const COWG = (() => { const g = new THREE.PlaneGeometry(CW, CH); g.translate(0, CH * (0.5 - 20 / COW_H), 0); return g; })();

const ZE: Outfit = { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" };
const GUS: Outfit = { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" };
const SU = 0.00216, SCALE = 0.86;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const TINT: Record<string, [number, number, number]> = { day: [1, 1, 1], golden: [1.0, 0.9, 0.8], night: [0.42, 0.5, 0.78], under: [1.0, 0.96, 0.9] };

class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; shadow: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: true });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2040", transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.layers.set(NOINK); this.shadow.visible = false;
    parent.add(this.mesh, this.shadow);
  }
}
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new PastoWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "hen", x: -2.3, z: -1.4, seed: 1 }, { kind: "henB", x: -1.9, z: -2.3, seed: 2 }, { kind: "chick", x: -2.1, z: -1.8, seed: 3 }, { kind: "chick", x: -2.5, z: -2.0, seed: 4 }, { kind: "dog", x: 2.3, z: -2.1, seed: 5 }, { kind: "cat", x: 1.5, y: 1.38, z: -4, seed: 6 }, { kind: "bird", x: -1.5, y: 1.38, z: -4, seed: 7 }, { kind: "bird", x: 4.5, y: 1.38, z: -1.0, seed: 8 }, { kind: "fly", x: -1.0, y: 1.0, z: 1.2, seed: 9 }, { kind: "fly", x: 2.0, y: 0.9, z: -1.5, seed: 10 }, { kind: "henB", x: 3.0, z: 1.0, seed: 11 }, { kind: "chick", x: 3.3, z: 1.2, seed: 12 }]), [world]);
  const cards = useMemo(() => ({ ze: new Card(world.root), gus: new Card(world.root) }), [world]);
  const cow = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }), xmat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(COWG, mat); mesh.layers.set(NOINK); mesh.renderOrder = 2; world.root.add(mesh);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2040", transparent: true, opacity: 0.3, depthWrite: false }));
    sh.layers.set(NOINK); sh.position.set(COW.x, 0.012, COW.z); sh.scale.set(1.0, 1, 0.3); world.root.add(sh);
    return { mesh, mat, xmat, req: null as null | { tex?: THREE.Texture } };
  }, [world]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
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
  cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  world.update(cam, c.look, scene);
  { const x = cowAt(t).xray ? 1 : 0, k = Math.min(1, Math.max(0, x ? (t - 9.0) / 0.25 : 1 - (t - 19.65) / 0.25)); (world.xrayBack.material as THREE.MeshBasicMaterial).opacity = 0.88 * (x ? k : Math.max(0, k)); world.xrayBack.visible = x === 1 || (t > 19.65 && t < 19.9); }
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  // ---- bonecos 2D
  const light = "day", tint = TINT.day;
  zoo.update(t, cam, tint);
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  const poses: ActorPose[] = seg.actors ? seg.actors(t) : [];
  for (const key of ["ze", "gus"] as const) {
    const c = cards[key], P = poses.find((p) => p.who === key);
    c.mesh.visible = c.shadow.visible = !!P;
    if (!P) continue;
    const o = key === "ze" ? ZE : GUS, spk = key === "ze" ? "Z" : "G";
    const talking = !!P.talkExpr && mouthOpen(spk, t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const d = cam.position.distanceTo(new THREE.Vector3(P.x, 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const run = P.mode === "run", phase = run ? ((t * 2.6) % 1) : 0, blink = blinkAt(t, key === "ze" ? 1 : 2);
    const mirror = run && (P.dir ?? 1) * right.x < 0;
    const q = (v: number) => Math.round(v * 12) / 12;
    const rkey = `${key}|${expr}|${run ? "S" + q(phase) : "F"}|${P.facing}|${blink}`;
    const r = pool.req(rkey, w, h, k, (pen: Pen) => run
      ? bodySide(pen, o, { expr, mode: "march", phase, blink, seed: key === "ze" ? 3 : 5, stride: 1.3 })
      : bodyFront(pen, o, { expr, mode: "stand", facing: P.facing, blink, seed: key === "ze" ? 3 : 5, look: P.facing * 0.6 }));
    (c as unknown as { req: typeof r }).req = r;
    c.mesh.position.set(P.x, P.y ?? 0, P.z);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - P.x, cam.position.z - P.z), 0);
    c.mesh.scale.set((mirror ? -1 : 1) * (P.scale ?? SCALE), P.scale ?? SCALE, 1);
    c.mat.color.setRGB(...tint);
    c.shadow.position.set(P.x, 0.012 + (P.y ?? 0), P.z); c.shadow.scale.set(0.32, 1, 0.16);
  }
  const cs = cowAt(t), chew = Math.round(chewAt(t) * 8) / 8, cblink = blinkAt(t, 3);
  const ck = `cow|${cs.xray ? 1 : 0}|${cs.parts}|${cs.bolus?.toFixed(2)}|${cs.bolusUp}|${cs.rumenK.toFixed(2)}|${cs.microbes > 0 ? frame : 0}|${chew}|${cs.drool.toFixed(2)}|${cblink}`;
  cow.req = pool.req(ck, 1800, 1200, 1.5, (pen: Pen) => drawCow((pen as unknown as { g: CanvasRenderingContext2D }).g, { chew, blink: cblink, time: t, ...cs }));
  cow.mesh.position.set(COW.x, 0, COW.z);
  pool.flush();
  { const tx = cow.req?.tex; const m = cs.xray ? cow.xmat : cow.mat; if (tx && m.map !== tx) { m.map = tx; m.needsUpdate = true; } cow.mesh.material = m; m.color.setRGB(...tint); }
  for (const key of ["ze", "gus"] as const) { const r = (cards[key] as unknown as { req?: { tex?: THREE.Texture } }).req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- foco: no rosto do boneco em cena, senão no ponto que a câmera olha
  cam.getWorldDirection(fwd);
  const main = poses.find((p) => p.talkExpr && mouthOpen(p.who === "ze" ? "Z" : "G", t)) ?? poses[0];
  const fp = seg.focus === "talker" && main ? new THREE.Vector3(main.x, 1.45, main.z) : seg.focus === "cow" && u < 0.35 && seg.a === 0 ? HEAD.clone() : new THREE.Vector3(COW.x + 0.3, 0.9, COW.z);
  fx.lens.focus = Math.max(0.05, fp.sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, "day");
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem em português): uma palavra por vez, branca com contorno escuro, "pula" ao entrar
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((w, i) => t >= w.s - 0.02 && t < (CAPTIONS[i + 1] && CAPTIONS[i + 1].s - CAPTIONS[i].e < 0.35 ? CAPTIONS[i + 1].s - 0.02 : w.e + 0.15));
  if (!c) return null;
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 0.82 + 0.18 * (1 - (1 - k) * (1 - k)) + 0.04 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "64%", textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 84, color: "#ffffff", letterSpacing: 0.5,
        WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)" }}>{c.w}</span>
    </div>
  );
};

export const Vaca2D: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const fl = FLASH_T.map((a) => f - Math.round(a * FPS)).find((k) => k >= 0 && k < 4);
  const flash = fl === undefined ? 0 : [0.9, 0.6, 0.3, 0.1][fl];
  return (
    <AbsoluteFill style={{ background: "#bcd6f0" }}>
      <style>{FONT}</style>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {/* capa (thumbnail): renderize com --props='{"thumb":true}' para sair sem legenda */}
      {!(getInputProps() as { thumb?: boolean }).thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
