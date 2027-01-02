// PLANETA SEM NOÇÃO, "NASCI COM 1% DE BATERIA" EM 2D: TESTE das falas 1 a 5 (mesma voz e mesma legenda do piloto 3D de psnBateria).
// Bonecos desenhados em cartão virado para a câmera dentro de um mundo 3D; motor dos vídeos da roça. Quadro de teste: COMP=PsnBateria2d node scripts/bridge-stills.mjs
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK, VEU } from "../pisa/ink";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pool } from "../pisa/cast";
import { cardShade, CARD_K } from "../pisa/cardshade";
import { CHAR } from "../pisa/shade";
import { softShadows } from "../formigas/realism";
import { DUR, FPS, INC, Lugar, PLANOS, T, V3, eo, planoFim, planoIdx, ss } from "./contrato";
import { Cena, Cidade, Maternidade } from "./mundo";
import { cena } from "./elenco";
import CAPTIONS from "./captions.json";

export const PSN_BATERIA2D_FRAMES = Math.round(DUR * FPS);
const OFF: Record<Lugar, V3> = { mat: [0, 0, 0], rua: [900, 0, 0], lad: [1800, 0, 0], pat: [2700, 0, 0] };
/** tremida curta no impacto (s) */
const KICKS = [T.um, T.tapa1, T.tapa2, T.zero, T.freia];
const kickAt = (t: number) => { let k = 0; for (const a of KICKS) { const d = (t - a) * FPS; if (d >= 0 && d < 7) k += (Math.round(d) % 2 ? -1 : 1) * 0.012 * (1 - d / 7); } return k; };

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
    const m: Record<Lugar, Cena> = { mat: new Maternidade(), rua: new Cidade({ sem: 3 }), lad: new Cidade({ sem: 6, inc: INC }), pat: new Cidade({ sem: 4, escola: true }) };
    for (const k of Object.keys(m) as Lugar[]) m[k].root.position.set(...OFF[k]);
    return m;
  }, []);
  const elencoG = useMemo(() => new THREE.Group(), []);
  const world = useMemo(() => { const g = new THREE.Group(); g.add(mundos.mat.root, mundos.rua.root, mundos.lad.root, mundos.pat.root); g.add(elencoG); noInkFallback(g); g.traverse((o) => { if (o.userData.veu) o.layers.enable(VEU); }); return g; }, [mundos, elencoG]);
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
  scene.background = new THREE.Color("#9ac0e8");

  for (const k of Object.keys(mundos) as Lugar[]) mundos[k].root.visible = S.set === k;
  const M = mundos[S.set], off = new THREE.Vector3(...OFF[S.set]);

  // ---- câmera
  const cam = camera as THREE.PerspectiveCamera, C = S.c(u, 0.35 * (u / dur) + 0.65 * eo(u / dur), t), z = S.crash ? eo((t - S.crash.at) / 0.16) : 0;
  const L = new THREE.Vector3(...C.look); if (S.crash) L.lerp(new THREE.Vector3(...S.crash.look), z);
  cam.position.set(...C.pos).add(off); cam.up.set(0, 1, 0); cam.lookAt(L.add(off)); cam.rotateZ((C.roll ?? 0) + kickAt(t)); cam.fov = C.fov * (S.crash ? 1 - (1 - S.crash.k) * z : 1); cam.near = 0.05; cam.far = 700; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  const camLocal = cam.clone(); camLocal.position.sub(off); camLocal.updateMatrixWorld();
  M.update(t, camLocal); scene.fog = (M.root.userData.fog as THREE.FogExp2 | null | undefined) ?? null; // também no 1º quadro de cada navegador

  // ---- elenco: cartões 2D pintados com a luz que chega neles
  CHAR.uCharTint.value.set(1, 1, 1); CHAR.uCharShade.value = 1; CHAR.uGrad.value = 0.06; CHAR.uBodyGrad.value = 0.12; CHAR.uSideTint.value.set(0.9, 0.88, 1.0); CARD_K.uGain.value = 1.0;
  const tint = S.set === "mat" ? new THREE.Color(1.05, 1.0, 0.96) : new THREE.Color(1.03, 1.0, 0.98);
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
    if (s.aceso) mt.color.set("#ffffff"); else mt.color.copy(tint);
    if (s.sombra) { c.sombra.visible = true; c.sombra.position.copy(pos).setY(pos.y + 0.014).add(off); c.sombra.scale.set(s.sombra, 1, s.sombra * 0.5); }
  }
  pool.flush();
  for (const s of sprites) { const c = cartoes.get(s.id)!; for (const m of [c.luz, c.liso]) { const mt = m.material as THREE.MeshBasicMaterial; if (c.req?.tex && mt.map !== c.req.tex) { mt.map = c.req.tex; mt.needsUpdate = true; } } }

  gradeFor(fx.grade, "day");
  return <primitive object={world} dispose={null} />;
};

// ---------------- legenda: a mesma do piloto 3D
type Cap = { w: string; s: number; e: number; line: string }; type Block = { words: Cap[]; s: number; e: number };
const CAPS = CAPTIONS as Cap[];
const BLOCKS: Block[] = (() => { const out: Block[] = []; let cur: Cap[] = []; const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  CAPS.forEach((q, i) => { const prev = CAPS[i - 1], len = cur.reduce((n, c) => n + c.w.length + 1, 0) + q.w.length; if (cur.length && (cur.length >= (cur.some((c) => c.w.length <= 2) ? 3 : 2) || len > 13 || /[.,:!?…]"?$/.test(prev.w) || prev.line !== q.line || q.s - prev.e > 0.3)) push(); cur.push(q); }); push(); return out; })();
const CONTORNO = [11, 6].flatMap((r) => Array.from({ length: 48 }, (_, i) => `${(Math.cos((i / 24) * Math.PI) * r).toFixed(2)}px ${(Math.sin((i / 24) * Math.PI) * r).toFixed(2)}px 0 #17071f`)).join(",");
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = BLOCKS.findIndex((b, j) => t >= b.s - 0.02 && t < (BLOCKS[j + 1] && BLOCKS[j + 1].s - b.e < 0.4 ? BLOCKS[j + 1].s - 0.02 : b.e + 0.2)); if (i < 0) return null;
  const c = BLOCKS[i], k = Math.min(1, (t - (c.s - 0.02)) / 0.1), tx = c.words.map((q) => q.w.replace(/["“”]/g, "").replace(/[.,:…]+$/, "")).join(" ");
  return <div style={{ position: "absolute", left: 40, right: 40, top: "75%", textAlign: "center", transform: `scale(${1.12 - 0.12 * ss(k)})` }}><span style={{ fontFamily: "NunitoBlack, DejaVu Sans, sans-serif", fontWeight: 900, fontSize: 96, color: "#ffffff", letterSpacing: 1, textShadow: CONTORNO }}>{tx}</span></div>;
};
const FONT = `@font-face { font-family: "NunitoBlack"; src: url("${staticFile("fonts/nunito-latin-900-normal.woff2")}") format("woff2"); font-weight: 900; }`;
/** segura o quadro até a letra carregar: as placas são pintadas uma vez só, na criação do cenário */
const useFontReady = () => {
  const [ready, set] = React.useState(false), [h] = React.useState(() => delayRender("fonte NunitoBlack"));
  useEffect(() => { document.fonts.load('900 64px "NunitoBlack"').catch(() => undefined).then(() => { set(true); continueRender(h); }); }, [h]);
  return ready;
};
export const PsnBateria2d: React.FC = () => {
  const t = useCurrentFrame() / FPS, ready = useFontReady(), nocap = (getInputProps() as { nocap?: boolean }).nocap;
  return (
    <AbsoluteFill style={{ background: "#bfe3f2" }}>
      <style>{FONT}</style>
      <AbsoluteFill>
        {ready && <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 700 }}>
          <Inner />
        </ThreeCanvas>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.3) 100%)" }} />
      {!nocap && <Caption t={t} />}
    </AbsoluteFill>
  );
};
