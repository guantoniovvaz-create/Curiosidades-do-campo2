// "A horta que sumia de noite" — Causos do Zé, conto de suspense (modelo do kit de suspense, 11/12/2026).
// Bonecos 2D em cartões no mundo 3D (HortaWorld). Novidades do kit: boca pelo volume da voz, "take" (estica/achata),
// crash zoom e tremor de câmera, chicote (whip) e mergulho no preto nas viradas, lampião e lanterna que esquentam os
// bonecos, vinheta à noite, legenda que estala (1,25 -> 1) com palavras-chave amarelas e plaquinhas de ciência.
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
import { HortaWorld, TRAIL, SZ } from "./world";
import {
  FPS, TOTAL, CAPTIONS, KEYWORDS, segAt, mouthOpen, ActorPose, Who, lightAt, nightAt, lampAt, torchAt, riverAt, shutterAt, houseLitAt,
  WHIPS, BLACKS, shakeAt, tagAt, takeScale, sm, wordT,
} from "./story";

export const CAUSO_HORTA_FRAMES = TOTAL;
const OUT: Record<Who, Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
  tonho: { jacket: "#3d6fb0", pants: "#4a3a2a", boots: INK, hat: "cap", cap: "#c2402f", moustache: "#2a1a10", skin: "#e9b48c", buttons: "#f4e7c8", build: "stout" },
};
const WHO: Who[] = ["ze", "gus", "tonho"];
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
const EMO: Record<string, THREE.Texture> = {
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

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new HortaWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const hens = useMemo(() => { const g = new THREE.Group(); world.root.add(g); return g; }, [world]);
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "dog", x: -5.4, z: 1.6, seed: 5 }]), [world]);
  const zooDay = useMemo(() => new Zoo(hens, [{ kind: "hen", x: -6.6, z: 3.2, seed: 1 }, { kind: "henB", x: -7.4, z: 2.6, seed: 2 }, { kind: "chick", x: -7.0, z: 2.9, seed: 3 }]), [hens]);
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
  const under = cam.position.y < -0.005;
  cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const L = lightAt(t), night = nightAt(t), lamp = lampAt(t), torch = torchAt(t);
  world.update(cam, c.look, scene, L, { night, owlOn: night > 0.5, lantern: lamp.i, lanternPos: lamp.p, torch: torch.on, torchPos: torch.p, torchAim: torch.aim,
    river: riverAt(t), t, shutter: shutterAt(t), houseLit: houseLitAt(t), under, section: seg.sec ?? 0.6, owl: t > wordT("calou", 42) });
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  zoo.update(t, cam, L.tint); hens.visible = night < 0.5; if (night < 0.5) zooDay.update(t, cam, L.tint);

  // ---- luz quente do lampião/lanterna nos cartões (eles não recebem luz da cena)
  const warm = (x: number, y: number, z: number): [number, number, number] => {
    const out: [number, number, number] = [...L.tint];
    if (lamp.i > 0.01) { const d = lamp.p.distanceTo(v3.set(x, y, z)), k = lamp.i * Math.max(0, 1 - d / 3.2) ** 1.3; out[0] += 1.05 * k; out[1] += 0.72 * k; out[2] += 0.3 * k; }
    if (torch.on > 0.01) { const d = torch.p.distanceTo(v3.set(x, y, z)), k = torch.on * Math.max(0, 1 - d / 2.4) * 0.5; out[0] += 0.6 * k; out[1] += 0.6 * k; out[2] += 0.55 * k; }
    return out.map((v) => Math.min(1.12, v)) as [number, number, number];
  };

  // ---- bonecos 2D + emotes
  const right = tmp.set(1, 0, 0).applyQuaternion(cam.quaternion).clone();
  const poses: ActorPose[] = under && t > 68 ? [] : seg.actors(t);
  for (const key of WHO) {
    const cd = cards[key], P = poses.find((p) => p.who === key);
    cd.mesh.visible = cd.shadow.visible = !!P; cd.emote.visible = cd.emote2.visible = false;
    if (!P) continue;
    const talking = !!P.talkExpr && mouthOpen(key, t);
    const expr = (talking ? P.talkExpr : P.expr) as Expr;
    const sc = P.scale ?? SCALE, y0 = P.y ?? 0;
    const d = cam.position.distanceTo(v3.set(P.x, y0 + 1.2, P.z));
    const [w, h, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : [600, 1000, 1.0];
    const blink = blinkAt(t, WHO.indexOf(key) + 1), wv = P.wave === undefined ? undefined : Math.round(P.wave * 4) / 4;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${wv ?? "-"}|${P.headTilt ?? 0}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, OUT[key], { expr, mode: P.mode ?? "stand", facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: P.headTilt ?? 0 }));
    cd.mesh.position.set(P.x, y0, P.z);
    const yaw = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
    const [tx, ty] = takeScale(t, P.take), breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(key));
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc * tx, sc * ty * breathe, 1);
    cd.mat.color.setRGB(...warm(P.x, y0 + 1.2, P.z));
    cd.shadow.position.set(P.x, 0.02 + Math.max(0, y0), P.z); cd.shadow.scale.set(0.32 * sc / SCALE, 1, 0.16); cd.shadow.visible = y0 > -0.1;
    if (P.emote) {
      const head = v3.set(P.x, y0 + (P.mode === "sit" ? 1.25 : 1.62) * sc / SCALE, P.z);
      const em = EMO[P.emote], bob = Math.sin(t * 7) * 0.025, pulse = 1 + 0.08 * Math.sin(t * 11);
      const put = (m: THREE.Mesh, side: number, up: number, s: number) => { (m.material as THREE.MeshBasicMaterial).map = em; (m.material as THREE.MeshBasicMaterial).needsUpdate = true; m.visible = true; m.position.copy(head).addScaledVector(right, side * sc).add(new THREE.Vector3(0, up + bob, 0)); m.rotation.set(0, yaw, 0); m.scale.setScalar(s * pulse * sc / SCALE); };
      if (P.emote === "sweat") put(cd.emote, 0.27, 0.05 - ((t * 0.35) % 0.12), 0.2);
      else if (P.emote === "anger") put(cd.emote, 0.26, 0.2, 0.22);
      else if (P.emote === "shock") put(cd.emote, 0, 0.28, 0.42);
    }
  }
  pool.flush();
  for (const key of WHO) { const r = cards[key].req; if (r?.tex && cards[key].mat.map !== r.tex) { cards[key].mat.map = r.tex; cards[key].mat.needsUpdate = true; } }

  // ---- rio de folhas: formigas com pedaços de folha seguindo a trilha (só à noite)
  { const amt = riverAt(t), per = world.riverN / 4, base = 230, n = Math.min(world.riverN, Math.round(base * amt * (t < 5.65 || t > 41 ? 1 : 0) * 2));
    const cnt = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const j = i % 4; if (cnt[j] >= per) continue;
      const uu = (rr(i * 3 + 1) + t * (0.011 + rr(i) * 0.004)) % 1;
      const p = TRAIL.getPointAt(uu), tg = TRAIL.getTangentAt(uu), off = (rr(i * 3 + 2) - 0.5) * 0.12 * Math.min(1, uu * 12);
      const nx = -tg.z, nz = tg.x, l = Math.hypot(nx, nz) || 1;
      e3.set(0, Math.atan2(-tg.z, tg.x) + Math.sin(t * 5 + i) * 0.25, 0); q.setFromEuler(e3);
      m4.compose(s3.set(p.x + (nx / l) * off, p.y + 0.016 + 0.004 * Math.sin(t * 13 + i), p.z + (nz / l) * off), q, v3.set(1, 1, 1).multiplyScalar(0.85 + rr(i + 7) * 0.4));
      world.rivers[j].setMatrixAt(cnt[j]++, m4);
    }
    world.rivers.forEach((im, j) => { im.count = cnt[j]; im.instanceMatrix.needsUpdate = true; }); }

  // ---- corte do subsolo: formigas nos túneis e na câmara do fungo
  if (under) {
    const T = world.tunnels, nT = T.length; let na = 0, nl = 0;
    const put = (im: THREE.InstancedMesh, k: number, x: number, y: number, dx: number, dy: number, s = 1) => {
      const flip = dx < 0, ang = flip ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx);
      e3.set(0, 0, ang); q.setFromEuler(e3); m4.compose(s3.set(x, y, SZ + 0.02), q, v3.set(flip ? -s : s, s, 1)); im.setMatrixAt(k, m4);
    };
    for (let i = 0; i < 360; i++) {
      const tn = T[i % nT]; const seg2 = [tn[0].distanceTo(tn[1]), tn[1].distanceTo(tn[2])], len = seg2[0] + seg2[1];
      const down = i % 3 === 0; let s = ((rr(i + 9) + t * 0.16 / Math.max(0.3, len)) % 1) * len; if (down) s = len - s;
      const a = s < seg2[0] ? tn[0] : tn[1], b = s < seg2[0] ? tn[1] : tn[2], k = s < seg2[0] ? s / seg2[0] : (s - seg2[0]) / seg2[1];
      const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k; let dx = (b.x - a.x), dy = (b.y - a.y); if (down) { dx = -dx; dy = -dy; }
      if (down && nl < 200) put(world.sectionAntsLeaf, nl++, x, y, dx, dy); else if (!down && na < 400) put(world.sectionAnts, na++, x, y, dx, dy);
    }
    for (let i = 0; i < 26; i++) { // jardineiras no fungo da câmara do close (7.1, -1.35)
      const x = 7.1 + (rr(i + 300) - 0.5) * 0.72 + Math.sin(t * (0.6 + rr(i) * 0.6) + i) * 0.05, y = -1.35 - 0.04 - rr(i + 301) * 0.1 + Math.sin(t * 3 + i) * 0.004;
      const dx = Math.cos(t * (0.6 + rr(i) * 0.6) + i), s = 0.7;
      if (i % 3 === 0 && nl < 200) put(world.sectionAntsLeaf, nl++, x, y, dx, 0.1, s); else if (na < 400) put(world.sectionAnts, na++, x, y, dx, 0.1, s);
    }
    world.sectionAnts.count = na; world.sectionAntsLeaf.count = nl;
    world.sectionAnts.instanceMatrix.needsUpdate = true; world.sectionAntsLeaf.instanceMatrix.needsUpdate = true;
  }

  // ---- foco
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.03, seg.focus(t, c).sub(cam.position).dot(fwd));
  fx.lens.cInf = seg.blur;
  gradeFor(fx.grade, "day");
  void UP;
  return <primitive object={world.root} dispose={null} />;
};

// ---- legenda (dublagem): uma palavra por vez, estala ao entrar (1,25 -> 1 em 0,12 s); palavra-chave em amarelo
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z-]/g, "");
const KEYN = KEYWORDS.map(norm);
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((w, i) => t >= w.s - 0.02 && t < (CAPTIONS[i + 1] && CAPTIONS[i + 1].s - CAPTIONS[i].e < 0.35 ? CAPTIONS[i + 1].s - 0.02 : w.e + 0.15));
  if (!c) return null;
  const k = Math.min(1, (t - (c.s - 0.02)) / 0.12), s = 1.25 - 0.25 * sm(k);
  const key = KEYN.includes(norm(c.w));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "66%", textAlign: "center", transform: `scale(${s * (key ? 1.1 : 1)})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 84, color: key ? "#ffd23a" : "#ffffff", letterSpacing: 0.5,
        WebkitTextStroke: "14px #15101c", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(10,6,16,.55)" }}>{c.w}</span>
    </div>
  );
};
const TagCard: React.FC<{ t: number }> = ({ t }) => {
  const g = tagAt(t); if (!g) return null;
  const k = (t - g.a) / 0.22, out = (g.b - t) / 0.15;
  const s = k < 1 ? 1.12 * sm(k) : 1 + 0.12 * Math.max(0, 1 - (k - 1) * 2), o = Math.min(1, out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "15%", display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, background: g.color, border: "10px solid #15101c", borderRadius: 26, padding: "16px 34px", boxShadow: "0 10px 0 rgba(10,6,16,.55)",
        fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 62, color: "#15101c", letterSpacing: 0.5, whiteSpace: "nowrap" }}>{g.text}</div>
    </div>
  );
};
/** selo do quadro, só no comecinho */
const Stamp: React.FC<{ t: number }> = ({ t }) => {
  if (t > 1.6) return null;
  const k = sm(t / 0.2), o = Math.min(1, (1.6 - t) / 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "9%", display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, background: "#c2402f", border: "8px solid #15101c", borderRadius: 18, padding: "10px 26px",
        fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 50, color: "#fff4d8", letterSpacing: 1, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(10,6,16,.5)" }}>CAUSOS DO ZÉ</div>
    </div>
  );
};

export const CausoHorta: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const thumb = (getInputProps() as { thumb?: boolean }).thumb;
  // whip: borrão e deslocamento rápido nas viradas
  const w = WHIPS.map((a) => (t - a) / 0.14).find((k) => k > -1 && k < 1);
  const blur = w === undefined ? 0 : 22 * (1 - Math.abs(w)), shift = w === undefined ? 0 : (w < 0 ? -1 : 1) * -120 * (1 - Math.abs(w));
  const blk = BLACKS.map(([a, b]) => (t < a || t > b ? 0 : 1 - Math.abs((t - (a + b) / 2) / ((b - a) / 2)))).reduce((m, v) => Math.max(m, v), 0);
  const night = nightAt(t);
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <style>{FONT}</style>
      <AbsoluteFill style={{ filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined, transform: shift ? `translateX(${shift.toFixed(0)}px) scale(1.06)` : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.1, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 52%, rgba(4,3,10,${(0.28 + 0.42 * night).toFixed(2)}) 100%)` }} />
      {blk > 0 && <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, blk * 1.6) }} />}
      {!thumb && <Stamp t={t} />}
      {!thumb && <TagCard t={t} />}
      {!thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
