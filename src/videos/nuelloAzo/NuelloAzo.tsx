// REEL DA BERGVANN "A BACTÉRIA QUE NÃO FAZ NÓDULO" (NUELLO AZO, 01/01/2027 18h30, só Instagram). Motor de src/videos/peixeArroz, sem desfoque de lente.
// Quadro de teste: scripts/quadros_teste.sh NuelloAzo out/nuello/qt <quadros>
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK, VEU } from "../pisa/ink";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pool } from "../pisa/cast";
import { cardShade, CARD_K } from "../pisa/cardshade";
import { CHAR } from "../pisa/shade";
import { softShadows } from "../formigas/realism";
import { DUR, FPS, Mundo, PLANOS, SetId, T, V3, eo, planoFim, planoIdx, ss } from "./contrato";
import { Roca } from "./roca";
import { Chao } from "./chao";
import { Galpao } from "./galpao";
import { cena } from "./elenco";
import CAPTIONS from "./captions.json";

export const NUELLO_FRAMES = Math.round(DUR * FPS);
const OFF: Record<SetId, V3> = { roca: [0, 0, 0], chao: [900, 0, 0], galpao: [1800, 0, 0] };
/** tremida curta no impacto (s) */
const KICKS = [0.42, 1.02, 1.62, 9.6, 16.1, 16.5, 16.9, 24.22, 29.25, 51.25, 51.66, 52.68];
const kickAt = (t: number) => { let k = 0; for (const a of KICKS) { const d = (t - a) * FPS; if (d >= 0 && d < 7) k += (Math.round(d) % 2 ? -1 : 1) * 0.012 * (1 - d / 7); } return k; };
/** escurecidas/clarões curtos nas trocas de lugar e de noite */
const DIPS: { t: number; col: string; w: number }[] = [4.11, 8.81, 30.11, 36.58, 39.87, 42.5, 48.28].map((t) => ({ t, col: "#fff4dc", w: 0.1 }));

const PLANE = new THREE.PlaneGeometry(1, 1);
class Cartao {
  g = new THREE.Group(); luz: THREE.Mesh; liso: THREE.Mesh; sombra: THREE.Mesh; req?: { tex?: THREE.Texture };
  constructor(parent: THREE.Object3D) {
    const m = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
    this.luz = new THREE.Mesh(PLANE, m); this.luz.receiveShadow = this.luz.castShadow = true;
    this.liso = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    for (const x of [this.luz, this.liso]) { x.layers.set(NOINK); x.renderOrder = x === this.luz ? 1 : 3; this.g.add(x); }
    this.sombra = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#140f24", transparent: true, opacity: 0.45, depthWrite: false }));
    this.sombra.layers.set(NOINK); this.sombra.visible = false; parent.add(this.g, this.sombra);
  }
}
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.85, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, si = planoIdx(t), S = PLANOS[si], u = t - S.a, dur = planoFim(si) - S.a;
  const { camera, scene } = useThree();
  const mundos = useMemo(() => {
    const m: Record<SetId, Mundo> = { roca: new Roca(), chao: new Chao(), galpao: new Galpao() };
    for (const k of Object.keys(m) as SetId[]) m[k].root.position.set(...OFF[k]);
    return m;
  }, []);
  const elencoG = useMemo(() => new THREE.Group(), []);
  const world = useMemo(() => { const g = new THREE.Group(); for (const m of Object.values(mundos)) g.add(m.root); g.add(elencoG); noInkFallback(g); g.traverse((o) => { if (o.userData.veu) o.layers.enable(VEU); }); return g; }, [mundos, elencoG]);
  const pool = useMemo(() => new Pool(), []);
  const cartoes = useMemo(() => new Map<string, Cartao>(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.golden, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl), size = useThree((st) => st.size);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { composer.render(dt); }, 1);
  softShadows(gl);
  scene.background = new THREE.Color("#bfe3f2");

  for (const k of Object.keys(mundos) as SetId[]) mundos[k].root.visible = k === S.set;
  const M = mundos[S.set], off = new THREE.Vector3(...OFF[S.set]);

  // ---- câmera
  const cam = camera as THREE.PerspectiveCamera, [c0, c1] = S.cam, B = c1 ?? c0, k = !c1 ? 0 : S.linear ? ss(u / dur) : eo(u / Math.max(0.5, dur * 0.9));
  const P = new THREE.Vector3(...c0.pos).lerp(new THREE.Vector3(...B.pos), k).add(off), L = new THREE.Vector3(...c0.look).lerp(new THREE.Vector3(...B.look), k).add(off);
  cam.position.copy(P); cam.up.set(0, 1, 0); cam.lookAt(L); cam.rotateZ((c0.roll ?? 0) + ((B.roll ?? 0) - (c0.roll ?? 0)) * k + kickAt(t));
  cam.fov = (c0.fov + (B.fov - c0.fov) * k) * (S.crash ? 1 - (1 - S.crash.k) * eo((t - S.crash.at) / 0.16) : 1); cam.near = 0.05; cam.far = 700; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  const camLocal = cam.clone(); camLocal.position.sub(off); camLocal.updateMatrixWorld();
  M.update(t, camLocal, S.id); scene.fog = (M.root.userData.fog as THREE.FogExp2 | null | undefined) ?? null; // também no 1º quadro de cada navegador

  // ---- elenco: cartões 2D pintados com a luz que chega neles
  CHAR.uCharTint.value.set(1, 1, 1); CHAR.uCharShade.value = 1; CHAR.uGrad.value = 0.06; CHAR.uBodyGrad.value = 0.12; CHAR.uSideTint.value.set(0.9, 0.88, 1.0); CARD_K.uGain.value = 1.0;
  const tintAt = (p: THREE.Vector3) => M.amb(p);
  for (const c of cartoes.values()) c.g.visible = c.sombra.visible = false;
  const sprites = cena(S.id, t);
  const px = 960 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); // pixels por metro a 1 m
  for (const s of sprites) {
    let c = cartoes.get(s.id); if (!c) { c = new Cartao(elencoG); cartoes.set(s.id, c); }
    const pos = new THREE.Vector3(...s.pos), d = Math.max(0.2, camLocal.position.distanceTo(pos.clone().setY(pos.y + (s.pe[1] - s.h / 2) * s.un)));
    const need = (px / d) * s.un, cap = Math.min(2400 / s.w, 3200 / s.h), kk = Math.min(cap, need < 0.9 ? 1 : need < 1.7 ? 1.8 : 3);
    c.req = pool.req(`${s.id}|${s.key}`, Math.round(s.w * kk), Math.round(s.h * kk), kk, s.draw);
    const plain = !!s.aceso || (s.opac ?? 1) < 1; c.luz.visible = !plain; c.liso.visible = plain;
    const m = plain ? c.liso : c.luz, sx = s.sx ?? 1, sy = s.sy ?? 1;
    c.g.visible = true; c.g.position.copy(pos).add(off);
    c.g.rotation.set(0, s.rotY ?? Math.atan2(camLocal.position.x - pos.x, camLocal.position.z - pos.z), 0); if (s.rotZ) c.g.rotateZ(s.rotZ);
    m.scale.set(s.w * s.un * sx, s.h * s.un * sy, 1); m.position.set((s.w / 2 - s.pe[0]) * s.un * sx, (s.pe[1] - s.h / 2) * s.un * sy, 0);
    const mt = m.material as THREE.MeshBasicMaterial;
    if (plain) mt.opacity = s.opac ?? 1;
    if (s.aceso) mt.color.set("#ffffff"); else mt.color.copy(tintAt(pos.clone().setY(pos.y + (s.pe[1] - s.h * 0.5) * s.un)));
    if (s.sombra) { c.sombra.visible = true; c.sombra.position.copy(pos).setY(pos.y + 0.014).add(off); c.sombra.scale.set(s.sombra, 1, s.sombra * 0.5); }
  }
  pool.flush();
  for (const s of sprites) { const c = cartoes.get(s.id)!; for (const m of [c.luz, c.liso]) { const mt = m.material as THREE.MeshBasicMaterial; if (c.req?.tex && mt.map !== c.req.tex) { mt.map = c.req.tex; mt.needsUpdate = true; } } }

  gradeFor(fx.grade, M.grade());
  return <primitive object={world} dispose={null} />;
};

// ---------------- legenda: 1–2 palavras por bloco (artigo de uma letra nunca fica sozinho), branca com contorno grosso
type Cap = { w: string; s: number; e: number; line: string };
type Block = { words: Cap[]; s: number; e: number };
const CAPS = CAPTIONS as Cap[];
const BLOCKS: Block[] = (() => {
  const out: Block[] = []; let cur: Cap[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPS.forEach((w, i) => {
    const prev = CAPS[i - 1], len = cur.reduce((n, c) => n + c.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 2 || len > (cur[0].w.length === 1 ? 17 : 11) || /[.,:!?…]"?$/.test(prev.w) || prev.line !== w.line || w.s - prev.e > 0.3)) push();
    cur.push(w);
  }); push(); return out;
})();
/** contorno de canto redondo: o WebkitTextStroke fazia farpas pretas nas pontas do Z, do z e do f */
const CONTORNO = [11, 6].flatMap((r) => Array.from({ length: 48 }, (_, i) => `${(Math.cos((i / 24) * Math.PI) * r).toFixed(2)}px ${(Math.sin((i / 24) * Math.PI) * r).toFixed(2)}px 0 #0b0910`)).join(",");
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.5 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.2));
  if (i < 0) return null;
  const c = BLOCKS[i], k = Math.min(1, (t - (c.s - 0.02)) / 0.1), s = 1.12 - 0.12 * ss(k);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: `${PLANOS[planoIdx(c.s + 0.015)].leg ?? 68}%`, textAlign: "center", transform: `translateX(${PLANOS[planoIdx(c.s + 0.015)].legX ?? 0}px) scale(${s})` }}>
      <span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 92, color: "#ffffff", letterSpacing: 1, textShadow: CONTORNO }}>
        {c.words.map((w) => w.w.replace(/["“”]/g, "").replace(/[.,:…]+$/, "")).join(" ")}</span>
    </div>
  );
};
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
/** segura o quadro até a letra carregar: as placas são pintadas uma vez só, na criação do cenário */
const useFontReady = () => {
  const [ready, set] = React.useState(false), [h] = React.useState(() => delayRender("fonte NunitoBlack"));
  useEffect(() => { document.fonts.load('900 64px "NunitoBlack"').catch(() => undefined).then(() => { set(true); continueRender(h); }); }, [h]);
  return ready;
};
/** cartão curto da logo, no fim */
const Logo: React.FC<{ t: number }> = ({ t }) => {
  const k = eo((t - T.logo) / 0.35), s = 0.86 + 0.14 * k + 0.012 * (t - T.logo);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 48%, #ffffff 0%, #f3f6ef 60%, #dfe8d6 100%)", alignItems: "center", justifyContent: "center", opacity: Math.min(1, k * 1.4) }}>
      <Img src={staticFile("bergvann/logo.png")} style={{ width: 860, transform: `scale(${s})` }} />
    </AbsoluteFill>
  );
};
export const NuelloAzo: React.FC = () => {
  const t = useCurrentFrame() / FPS, ready = useFontReady(), nocap = (getInputProps() as { nocap?: boolean }).nocap;
  let dip = 0, dipCol = "#000"; for (const d of DIPS) { const o = 1 - Math.abs(t - d.t) / d.w; if (o > dip) { dip = o; dipCol = d.col; } }
  return (
    <AbsoluteFill style={{ background: "#bfe3f2" }}>
      <style>{FONT}</style>
      <AbsoluteFill>
        {ready && <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 700 }}>
          <Inner />
        </ThreeCanvas>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.3) 100%)" }} />
      {dip > 0 && <AbsoluteFill style={{ background: dipCol, opacity: Math.min(0.84, dip * 1.15) }} />}
      {!nocap && t < T.logo && <Caption t={t} />}
      {t >= T.logo && <Logo t={t} />}
    </AbsoluteFill>
  );
};
