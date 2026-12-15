// A FAZENDA DO ZÉ — EP. 1: o galinheiro (teste, 15/12/2026). Componente copiado do piloto do capim (cartões 2D, boca
// pelo volume, take, crash zoom, tremor, chicote, legenda em blocos, plaquinhas, folhinha, botões), sobre a fazenda fixa
// da série (src/videos/fazenda): a obra do episódio segue coopAt(t); o que já foi construído vem de BUILT.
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
import { FarmWorld, LOT } from "../fazenda/farm";
import {
  FPS, TOTAL, CAPTIONS, KEYWORDS, segAt, mouthOpen, ActorPose, Who, lightAt, nightAt, coopAt, markerAt, gambaAt, feathersAt,
  zeHensAt, tonhoHensAt, WHIPS, shakeAt, tagAt, takeScale, sm, CALS, CTA,
} from "./story";

export const FAZENDA_EP01_FRAMES = TOTAL;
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

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new FarmWorld(), []);
  const pool = useMemo(() => new Pool(), []);
  const HT = LOT.galinheiro.y;
  const zoo = useMemo(() => new Zoo(world.root, [{ kind: "dog", x: 8.2, z: -3.4, seed: 2 }]), [world]);
  // galinhas do Zé (dentro do galinheiro, em cima da maravalha) e as do Tonho (no terreiro dele)
  const zeHens = useMemo(() => new Zoo(world.root, [{ kind: "hen", x: -0.5, y: HT + 0.06, z: 0.3, seed: 1 }, { kind: "henB", x: 0.4, y: HT + 0.06, z: 0.1, seed: 2 },
    { kind: "hen", x: 0.1, y: HT + 0.06, z: 0.55, seed: 3 }, { kind: "henB", x: -0.2, y: HT + 0.62, z: -0.45, seed: 4, scale: 0.9 }]), [world, HT]);
  const tonhoHens = useMemo(() => new Zoo(world.root, [{ kind: "henB", x: -11.0, z: 2.0, seed: 5 }, { kind: "hen", x: -12.4, z: 2.3, seed: 6 }]), [world]);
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
  world.update(cam, c.look, scene, L, { t, night: nightAt(t), coop: coopAt(t), marker: markerAt(t), gamba: gambaAt(t), feathers: feathersAt(t) });
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  zoo.update(t, cam, L.tint); zeHens.update(t, cam, L.tint); tonhoHens.update(t, cam, L.tint);
  for (const it of zeHens.items) it.mesh.visible = zeHensAt(t);
  for (const it of tonhoHens.items) it.mesh.visible = tonhoHensAt(t);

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
    const ph = P.phase === undefined ? undefined : Math.round(P.phase * 16) / 16, tk = P.tool ? Math.round(P.tool.k * 6) / 6 : undefined;
    const outfit = OUT[key], ht = Math.round((P.headTilt ?? 0) / 2) * 2;
    const rkey = `${key}|${expr}|${P.facing}|${blink}|${P.mode ?? "stand"}|${wv ?? "-"}|${ht}|${ph ?? "-"}|${P.tool?.kind ?? "-"}${tk ?? ""}`;
    cd.req = pool.req(rkey, w, h, k, (pen: Pen) => bodyFront(pen, outfit, { expr, mode: P.mode ?? "stand", facing: P.facing, blink, seed: WHO.indexOf(key) * 2 + 3, look: P.facing * 0.6, wave: wv, headTilt: ht,
      phase: ph, prop: P.tool ? [P.tool.kind, tk!] : null }));
    cd.mesh.position.set(P.x, y0, P.z);
    const scSide = 1;
    const yaw = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
    const [tx, ty] = takeScale(t, P.take), breathe = 1 + 0.008 * Math.sin(t * 2.4 + WHO.indexOf(key));
    cd.mesh.rotation.set(0, yaw, 0); cd.mesh.scale.set(sc * tx * scSide, sc * ty * breathe * scSide, 1);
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
/** chamada no meio: botões MARCA ELE / SEGUIR / CURTIR que pulam na palavra, com um dedinho tocando */
const Heart: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width="70" height="64" viewBox="-64 -64 128 112"><path d="M0 40 C-80 -10 -40 -80 0 -38 C40 -80 80 -10 0 40 Z" fill={fill} stroke="#15101c" strokeWidth="12" strokeLinejoin="round" /></svg>
);
const ICON = (ch: string, col: string) => <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 62, color: col, WebkitTextStroke: "6px #15101c", paintOrder: "stroke fill" }}>{ch}</span>;
const CtaButtons: React.FC<{ t: number }> = ({ t }) => {
  if (t < CTA.a || t >= CTA.b) return null;
  const o = Math.min(1, (CTA.b - t) / 0.2);
  const btn = (t0: number, label: string, bg: string, icon: React.ReactNode, i: number) => {
    const k = t - t0; if (k < -0.02) return <div key={label} style={{ height: 100 }} />;
    const s = k < 0.18 ? 1.25 * sm(k / 0.18) : 1 + 0.25 * Math.max(0, 1 - (k - 0.18) * 4);
    const tapped = k > 0.45, tap = k > 0.3 && k < 0.6;
    return (
      <div key={label} style={{ position: "relative", transform: `scale(${(s * (tap ? 0.92 : 1)).toFixed(3)}) rotate(${(i - 1) * 3}deg)`, display: "flex", alignItems: "center", gap: 14, background: tapped ? bg : "#fffaf0",
        border: "9px solid #15101c", borderRadius: 999, padding: "12px 34px 12px 22px", boxShadow: "0 10px 0 rgba(10,6,16,.5)" }}>
        {icon}
        <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 70, color: tapped ? "#fff" : "#15101c", WebkitTextStroke: tapped ? "8px #15101c" : undefined, paintOrder: "stroke fill" }}>{label}</span>
        {tap && <div style={{ position: "absolute", right: -30, bottom: -60, width: 70, height: 90, background: "#f3cfa6", border: "8px solid #15101c", borderRadius: "40px 40px 30px 30px" }} />}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: "7%", display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: o }}>
      {btn(CTA.mark, "MARCA ELE", "#3a8ee6", ICON("@", "#3a8ee6"), 0)}
      {btn(CTA.follow, "SEGUIR", "#e8333a", ICON("+", "#e8333a"), 1)}
      {btn(CTA.like, "CURTIR", "#ff4a7a", <Heart fill="#ff4a7a" />, 2)}
    </div>
  );
};

export const FazendaEp01: React.FC = () => {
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
      {!thumb && <HangTag t={t} />}
      {!thumb && <Calendar t={t} />}
      {!thumb && <CtaButtons t={t} />}
      {!thumb && <Caption t={t} />}
    </AbsoluteFill>
  );
};
