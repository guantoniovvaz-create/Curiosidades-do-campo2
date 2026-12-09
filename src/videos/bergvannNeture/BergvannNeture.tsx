// Reel da Bergvann (@bergvann_) — NETURE (P01, produto como solução), copiado do SIGNUM + caixa 3D do produto,
// despejo no tanque e névoa da pulverização; cartão com a logo da Bergvann no fim (2,4 s). Bonecos em cartões 2D no mundo 3D (LavouraWorld + tela do raio-X do solo).
// Mesmo acabamento do modelo joaninha2d: contorno -> lente -> bloom -> tone map -> cor; legenda palavra a palavra.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, Img, staticFile, useCurrentFrame } from "remotion";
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
import { LavouraWorld, NOZZLES, TANK } from "./world";
import { drawBoard } from "./board";
import {
  FPS, TOTAL, VOICE_S, CAPTIONS, KEYWORDS, segAt, mouthOpen, FLASH_T, ActorPose, Who, tagAt, boardAt, sm, fieldAt,
} from "./story";

export const BERGVANN_NETURE_FRAMES = TOTAL;
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
};
const WHO: Who[] = ["ze", "gus"];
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
const etex = (draw: (g: CanvasRenderingContext2D) => void) => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; draw(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const outl = (g: CanvasRenderingContext2D) => { g.lineWidth = 12; g.strokeStyle = "#15101c"; g.lineJoin = "round"; g.stroke(); };
const EMO: Record<string, THREE.Texture> = {
  sweat: etex((g) => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 90, 200, 140, 200, 175); g.arc(128, 175, 72, 0, Math.PI); g.bezierCurveTo(56, 140, 106, 90, 128, 30); g.closePath(); g.fillStyle = "#7fd0ff"; g.fill(); outl(g); g.fillStyle = "#e8f8ff"; g.beginPath(); g.ellipse(100, 170, 14, 26, 0.3, 0, 7); g.fill(); }),
  anger: etex((g) => { g.strokeStyle = "#15101c"; g.lineWidth = 34; g.lineCap = "round"; const v = () => { for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { g.save(); g.translate(128, 128); g.rotate(a + Math.PI / 4); g.beginPath(); g.moveTo(22, -40); g.quadraticCurveTo(30, -10, 60, -18); g.stroke(); g.restore(); } }; v(); g.strokeStyle = "#e8333a"; g.lineWidth = 20; v(); }),
  sparkle: etex((g) => { const star = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#fff2a0"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#15101c"; g.stroke(); }; star(90, 110, 70); star(185, 70, 40); star(180, 190, 32); }),
  shock: etex((g) => { g.lineCap = "round"; for (const [w, c] of [[30, "#15101c"], [16, "#ffe14a"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 200 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 160, 200 + Math.sin(a) * 160); g.stroke(); } } }),
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), v3 = new THREE.Vector3();
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * FPS) + seed * 17; const k = f % 67; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
const rr = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new LavouraWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "hen", x: -3.4, z: 3.0, seed: 1 }, { kind: "chick", x: -3.0, z: 3.3, seed: 3 }, { kind: "henB", x: 3.6, z: 3.2, seed: 2 }, { kind: "dog", x: 2.4, z: 2.4, seed: 5 }, { kind: "bird", x: 1.5, y: 0.92, z: 4.5, seed: 7 }, { kind: "hen", x: 31.8, z: 2.2, seed: 4 }]), [world]);
  const cards = useMemo(() => Object.fromEntries(WHO.map((w) => [w, new Card(world.root)])) as Record<Who, Card>, [world]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // névoa da pulverização (um cone por bico) e o fio do produto caindo no tanque
  const mist = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });
    const geo = new THREE.ConeGeometry(0.32, 0.85, 20, 1, true).translate(0, -0.425, 0).rotateX(Math.PI);
    const g = geo.clone(); g.rotateX(Math.PI);
    const cones = NOZZLES.map((n) => { const c = new THREE.Mesh(g, m.clone()); c.position.copy(n); c.layers.set(NOINK); c.visible = false; c.renderOrder = 4; world.root.add(c); return c; });
    const dropM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
    const dg = new THREE.SphereGeometry(0.012, 6, 4);
    const drops = Array.from({ length: 90 }, () => { const d = new THREE.Mesh(dg, dropM); d.layers.set(NOINK); d.visible = false; world.root.add(d); return d; });
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 1, 10).translate(0, -0.5, 0), new THREE.MeshToonMaterial({ color: "#d9ecf5" }));
    stream.visible = false; world.root.add(stream);
    return { cones, drops, stream };
  }, [world]);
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
  const u = (t - seg.a) / (seg.b - seg.a), c = seg.cam(Math.min(1, u), t);
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll ?? 0);
  cam.fov = c.fov; cam.near = c.macro ? 0.02 : 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  world.update(cam, c.look, scene, seg.sun ?? 0);
  const [fs, fg] = fieldAt(t); world.setField(fs, fg);
  // ---- caixa do NETURE
  const pp = seg.pkg?.(t);
  world.pkg.visible = !!pp;
  if (pp) { world.refreshPkg(); world.pkg.position.set(pp.x, pp.y + 0.205 * pp.s, pp.z); world.pkg.rotation.set(0, pp.ry, pp.rz); world.pkg.scale.setScalar(pp.s); }
  const pour = pp?.pour ?? 0;
  mist.stream.visible = pour > 0.05;
  if (pour > 0.05) { world.pkg.updateMatrixWorld(); const mouth = new THREE.Vector3(-0.15, 0.2, 0).applyMatrix4(world.pkg.matrixWorld); const top = TANK.y + 0.86;
    mist.stream.position.copy(mouth); const L = Math.max(0.05, mouth.y - top); mist.stream.scale.set(pour, L, pour); mist.stream.rotation.set(0, 0, 0); }
  // ---- névoa
  const sp = seg.spray?.(t) ?? 0;
  mist.cones.forEach((cn, i) => { cn.visible = sp > 0; const mm = cn.material as THREE.MeshBasicMaterial; mm.opacity = 0.32 * sp * (0.8 + 0.2 * Math.sin(t * 23 + i * 1.7)); cn.scale.set(1 + 0.05 * Math.sin(t * 17 + i), sp, 1 + 0.05 * Math.sin(t * 17 + i)); });
  mist.drops.forEach((d, i) => { const n = NOZZLES[i % NOZZLES.length], ph = (t * 1.6 + rr(i) ) % 1, a = rr(i + 7) * 6.28, r = 0.3 * ph * rr(i + 3);
    d.visible = sp > 0; d.position.set(n.x + Math.cos(a) * r, n.y - ph * 0.85, n.z + Math.sin(a) * r); });
  drawBoard(world.boardCv.getContext("2d")!, t, boardAt(t)); world.boardTex.needsUpdate = true;
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  const tint: [number, number, number] = [1, 1, 1];
  zoo.update(t, cam, tint);

  // ---- bonecos 2D + emotes
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  const poses: ActorPose[] = seg.actors(t);
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = !!P; cd.emote.visible = cd.emote2.visible = false;
    if (!P) continue;
    const o = OUT[key];
    const talking = !!P.talkExpr && mouthOpen(key, t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, y0 = P.y ?? 0;
    const d = cam.position.distanceTo(v3.set(P.x, y0 + 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const walking = P.mode === "march";
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${wv ?? "-"}|${P.headTilt ?? 0}|${walking ? Math.floor(t * 6) % 4 : "-"}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, o, { expr, mode: walking ? "march" : (P.mode as "stand" | "sit") ?? "stand", phase: walking ? (Math.floor(t * 6) % 4) / 4 : 0, facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: P.headTilt ?? 0 }));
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
      else if (P.emote === "anger") put(cd.emote, 0.26, 0.2, 0.22);
      else if (P.emote === "sparkle") { put(cd.emote, 0.34, 0.05, 0.36); put(cd.emote2, -0.36, -0.15, 0.26); }
      else if (P.emote === "shock") put(cd.emote, 0, 0.28, 0.42);
    }
  }
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.03, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, seg.grade);
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem): uma palavra por vez, branca com contorno escuro; palavra-chave em amarelo
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z-]/g, "");
const KEYN = KEYWORDS.map(norm);
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((w, i) => t >= w.s - 0.02 && t < (CAPTIONS[i + 1] && CAPTIONS[i + 1].s - CAPTIONS[i].e < 0.35 ? CAPTIONS[i + 1].s - 0.02 : w.e + 0.15));
  if (!c) return null;
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 0.82 + 0.18 * (1 - (1 - k) * (1 - k)) + 0.04 * Math.sin(Math.min(1, k) * Math.PI);
  const key = KEYN.includes(norm(c.w));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "66%", textAlign: "center", transform: `scale(${s * (key ? 1.12 : 1)})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 84, color: key ? "#ffd23a" : "#ffffff", letterSpacing: 0.5,
        WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)" }}>{c.w}</span>
    </div>
  );
};
// ---- plaquinha da ciência: entra com estalo (escala 0 -> 1,12 -> 1) no alto da tela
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

// ---- cartão final com a logo da Bergvann (pedido do dono, 08/12/2026): entra em fade sobre o último plano
const LogoCard: React.FC<{ t: number }> = ({ t }) => {
  const k = sm((t - (VOICE_S - 0.15)) / 0.45); if (k <= 0) return null;
  const s = 0.9 + 0.1 * sm((t - VOICE_S) / 0.6);
  return (
    <AbsoluteFill style={{ background: "#ffffff", opacity: k, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: "#1f2f5c" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 26, background: "#1f2f5c" }} />
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Img src={staticFile("bergvann/logo.png")} style={{ width: 960 }} />
        <div style={{ marginTop: 70, fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 64, color: "#1f2f5c", letterSpacing: 1 }}>@bergvann_</div>
      </div>
    </AbsoluteFill>
  );
};

export const BergvannNeture: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const fl = FLASH_T.map((a) => f - Math.round(a * FPS)).find((k) => k >= 0 && k < 4);
  const flash = fl === undefined ? 0 : [0.8, 0.5, 0.25, 0.08][fl];
  const thumb = (getInputProps() as { thumb?: boolean }).thumb;
  return (
    <AbsoluteFill style={{ background: "#bcd6f0" }}>
      <style>{FONT}</style>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {/* capa (thumbnail): renderize com --props='{"thumb":true}' para sair sem legenda nem plaquinha */}
      {!thumb && t < VOICE_S && <TagCard t={t} />}
      {!thumb && t < VOICE_S && <Caption t={t} />}
      {!thumb && <LogoCard t={t} />}
    </AbsoluteFill>
  );
};
