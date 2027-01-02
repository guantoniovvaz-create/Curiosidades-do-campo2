// PLANETA SEM NOÇÃO, piloto "NASCI COM 1% DE BATERIA" (TikTok + YouTube Shorts). Bonecos 3D próprios num planeta curvo; sem desfoque de lente.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { softShadows } from "../formigas/realism";
import { Mundo } from "./mundo";
import { DUR, Historia, PLANOS, TT0, fim, idx, luzDe, w } from "./historia";
import { INK, V, ss } from "./bonecos";
import CAPTIONS from "./captions.json";

const FPS = 30;
export const PSN_BATERIA_FRAMES = Math.round(DUR * FPS);
/** tremida curta no impacto */
const KICKS = [w(2, 10) + 0.06, w(2, 11) + 0.1, TT0.apaga, TT0.encaixa, TT0.racha, TT0.mil, w(16, 18) + 0.42, w(17, 7)];
const kick = (t: number) => { let k = 0; for (const a of KICKS) { const d = (t - a) * FPS; if (d >= 0 && d < 7) k += (Math.round(d) % 2 ? -1 : 1) * 0.011 * (1 - d / 7); } return k; };
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.75, luminanceThreshold: 0.92, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip); mip.setSize = (a: number, h: number) => setSize(Math.round((1920 * a) / Math.max(h, 1)), 1920); return b;
};
const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, i = idx(t + 1e-4), P = PLANOS[i], u = t - P.a, dur = fim(i) - P.a, { camera, scene } = useThree();
  const M = useMemo(() => new Mundo(), []), H = useMemo(() => new Historia(M), [M]), world = useMemo(() => { const g = new THREE.Group(); g.add(M.raiz, H.g); return g; }, [M, H]);
  const fx = useMemo(() => ({ ink: new InkPass(scene, camera as THREE.PerspectiveCamera, { color: INK, widthNear: 6, widthFar: 3.2, distNear: 4, distFar: 60, depthLo: 0.02, depthHi: 0.05, angleLo: 50, angleHi: 66 }), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1) }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((s) => s.gl), size = useThree((s) => s.size);
  const composer = useMemo(() => { const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType }); c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink); c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade)); return c; }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { composer.render(dt); }, 1);
  softShadows(gl);
  H.cena(P.id, t, u, dur);
  const anc = typeof P.anc === "function" ? P.anc(t) : P.anc, [a, b0] = P.c, b = b0 ?? a, x = u / dur, k = P.lin ? x : 1 - (1 - Math.min(1, x)) ** 2.2, L = a.map((v, j) => v + (b[j] - v) * k);
  const cam = camera as THREE.PerspectiveCamera; cam.up.copy(V(0, 1, 0).transformDirection(anc)); cam.position.copy(V(L[0], L[1], L[2]).applyMatrix4(anc)); cam.lookAt(V(L[3], L[4], L[5]).applyMatrix4(anc)); cam.rotateZ(kick(t)); cam.fov = L[6]; cam.near = 0.06; cam.far = 900; cam.setViewOffset(1080, 1920, 0, P.sobe ?? 120, 1080, 1920); cam.updateMatrixWorld(); H.perfil(cam.position); cam.layers.enable(NOINK);
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  const eOutro = P.onde === "outro" || P.id === "olhaceu" || P.id === "rostoceu";
  M.ambiente(t, luzDe(t, P.id), anc, P.onde === "outro" ? "outro" : P.onde ?? "rua", cam); M.outro.visible = eOutro;
  noInkFallback(world); gradeFor(fx.grade, "day");
  return <primitive object={world} dispose={null} />;
};

// ---------------- legenda: 1–2 palavras por bloco, branca com contorno redondo
type Cap = { w: string; s: number; e: number; line: string }; type Block = { words: Cap[]; s: number; e: number };
const CAPS = CAPTIONS as Cap[];
const BLOCKS: Block[] = (() => { const out: Block[] = []; let cur: Cap[] = []; const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPS.forEach((q, i) => { const prev = CAPS[i - 1], len = cur.reduce((n, c) => n + c.w.length + 1, 0) + q.w.length; if (cur.length && (cur.length >= (cur.some((c) => c.w.length <= 2) ? 3 : 2) || len > 13 || /[.,:!?…]"?$/.test(prev.w) || prev.line !== q.line || q.s - prev.e > 0.3)) push(); cur.push(q); }); push(); return out; })();
const CONTORNO = [11, 6].flatMap((r) => Array.from({ length: 48 }, (_, i) => `${(Math.cos((i / 24) * Math.PI) * r).toFixed(2)}px ${(Math.sin((i / 24) * Math.PI) * r).toFixed(2)}px 0 ${INK}`)).join(",");
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.4 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.2)); if (i < 0) return null;
  const c = BLOCKS[i], k = Math.min(1, (t - (c.s - 0.02)) / 0.1), tx = c.words.map((q) => q.w.replace(/["“”]/g, "").replace(/[.,:…]+$/, "")).join(" ");
  return <div style={{ position: "absolute", left: 40, right: 40, top: "75%", textAlign: "center", transform: `scale(${1.12 - 0.12 * ss(k)})` }}><span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 96, color: "#ffffff", letterSpacing: 1, textShadow: CONTORNO }}>{tx}</span></div>;
};
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
const useFontReady = () => { const [ready, set] = React.useState(false), [h] = React.useState(() => delayRender("fonte NunitoBlack")); useEffect(() => { document.fonts.load('900 64px "NunitoBlack"').catch(() => undefined).then(() => { set(true); continueRender(h); }); }, [h]); return ready; };
export const PsnBateria: React.FC = () => {
  const t = useCurrentFrame() / FPS, ready = useFontReady(), nocap = (getInputProps() as { nocap?: boolean }).nocap;
  return (
    <AbsoluteFill style={{ background: "#0d0a2e" }}>
      <style>{FONT}</style>
      <AbsoluteFill>{ready && <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.06, far: 900 }}><Inner /></ThreeCanvas>}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 58%, rgba(10,3,24,0.26) 100%)" }} />
      {!nocap && <Caption t={t} />}
    </AbsoluteFill>
  );
};
