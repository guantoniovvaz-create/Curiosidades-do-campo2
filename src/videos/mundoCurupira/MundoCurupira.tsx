// "NESSE MUNDO" N02 (27/12/2026, 20h45). Mesmo motor de src/videos/carpas/Carpas.tsx (e do piloto do Saci).
// Motor (direção): lê planos.ts (câmera), trajetos.ts (caminhos), os 3 cenários e o elenco (cartões 2D). Quadro de teste: COMP=MundoCurupira scripts/bridge-stills.mjs
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK, VEU } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { comDesfoque } from "../pisa/desfoque";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { Pool } from "../pisa/cast";
import { cardShade, CARD_K } from "../pisa/cardshade";
import { CHAR } from "../pisa/shade";
import { softShadows } from "../formigas/realism";
import { FPS, Mundo, SetId, V3, eo, ss } from "./contrato";
import { DUR } from "./trajetos";
import { PLANOS, planoFim, planoIdx } from "./planos";
import { Trilha } from "./trilha";
import { Clareira } from "./clareira";
import { Beira } from "./beira";
import { borrachaMat } from "./cen_mata";
import { cena } from "./elenco";
import CAPTIONS from "./captions.json";

export const MUNDO_CURUPIRA_FRAMES = Math.ceil(DUR * FPS);
const OFF: Record<SetId, V3> = { trilha: [0, 0, 0], clareira: [900, 0, 0], beira: [1800, 0, 0] };
/** tremida curta no impacto (s) */
const KICKS = [11.85, 16.2, 18.0, 18.45, 24.2, 34.55, 58.35];
const kickAt = (t: number) => { let k = 0; for (const a of KICKS) { const d = (t - a) * FPS; if (d >= 0 && d < 7) k += (Math.round(d) % 2 ? -1 : 1) * 0.012 * (1 - d / 7); } return k; };
/** escurecidas/clarões curtos nas trocas de lugar e de noite */
const DIPS: { t: number; col: string; w: number }[] = [{ t: 3.95, col: "#fff0d8", w: 0.12 }, { t: 25.0, col: "#04050c", w: 0.12 }, { t: 54.2, col: "#04050c", w: 0.08 }];

/** planos em que poeira ou névoa passa na frente do cenário: ali o contorno a tinta enfraquece junto com o que ela cobre */
const COM_VENTO = new Set(["s12", "s48"]);
const RENTE = new Set<string>([]);

/** as mãozinhas e o novelo no luar (s34, s35) */
const MAOS_LUAR = new Set(["s34", "s35"]);
const PLANE = new THREE.PlaneGeometry(1, 1);
class Cartao {
  g = new THREE.Group(); luz: THREE.Mesh; liso: THREE.Mesh; apaga: THREE.Mesh; sombra: THREE.Mesh; req?: { tex?: THREE.Texture };
  constructor(parent: THREE.Object3D) {
    const m = cardShade(new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
    this.luz = new THREE.Mesh(PLANE, m); this.luz.receiveShadow = this.luz.castShadow = true;
    this.liso = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.apaga = new THREE.Mesh(PLANE, borrachaMat(new THREE.Texture())); this.apaga.layers.set(NOINK); this.apaga.renderOrder = 9; this.apaga.visible = false; this.g.add(this.apaga); // tira o contorno do cenário de cima do cartão liso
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
const fwd = new THREE.Vector3();

const Inner: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, si = planoIdx(t), S = PLANOS[si], u = t - S.a, dur = planoFim(si) - S.a;
  const { camera, scene } = useThree();
  const mundos = useMemo(() => {
    const m: Record<SetId, Mundo> = { trilha: new Trilha(), clareira: new Clareira(), beira: new Beira() };
    for (const k of Object.keys(m) as SetId[]) m[k].root.position.set(...OFF[k]);
    return m;
  }, []);
  const elencoG = useMemo(() => new THREE.Group(), []);
  const world = useMemo(() => { const g = new THREE.Group(); for (const m of Object.values(mundos)) g.add(m.root); g.add(elencoG); noInkFallback(g); g.traverse((o) => { if (o.userData.veu) o.layers.enable(VEU); }); return g; }, [mundos, elencoG]);
  const pool = useMemo(() => new Pool(), []);
  const cartoes = useMemo(() => new Map<string, Cartao>(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.golden, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl), size = useThree((st) => st.size);
  const desfoque = comDesfoque(useVideoConfig().id);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink);
    if (desfoque) { c.addPass(new EffectPass(camera, fx.lens.pre)); c.addPass(new EffectPass(camera, fx.lens.main)); }
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx, desfoque]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { composer.render(dt); }, 1);
  softShadows(gl);
  scene.background = new THREE.Color("#05060c");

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
  const luzes = M.luzes();
  const tintAt = (p: THREE.Vector3) => {
    const c = M.amb(p).clone();
    for (const w of luzes) { const d2 = w.p.distanceToSquared(p); c.add(w.col.clone().multiplyScalar((w.I * 0.16) / (0.12 + d2))); }
    const m = Math.max(c.r, c.g, c.b); if (m > 1.15) c.multiplyScalar(1.15 / m);
    return c;
  };
  for (const c of cartoes.values()) c.g.visible = c.sombra.visible = false;
  const sprites = cena(S.id, t, u);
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
    const mao = plain && MAOS_LUAR.has(S.id) && /^(novelo|mz_)/.test(s.id); // entra no buraco escurecendo, nunca transparente
    c.apaga.visible = mao; if (mao) { c.apaga.scale.copy(m.scale); c.apaga.position.copy(m.position); (c.apaga.material as THREE.ShaderMaterial).uniforms.k.value = 1; }
    if (plain) { mt.opacity = mao ? 1 : s.opac ?? 1; mt.depthTest = !s.id.endsWith("_br"); } // o clarão do lampião não é cortado pelo boneco do lado
    if (s.aceso || mao) mt.color.setScalar(mao ? s.opac ?? 1 : 1); else mt.color.copy(tintAt(pos.clone().setY(pos.y + (s.pe[1] - s.h * 0.5) * s.un)));
    if (s.sombra) { c.sombra.visible = true; c.sombra.position.copy(pos).setY(0.014).add(off); c.sombra.scale.set(s.sombra, 1, s.sombra * 0.5); }
  }
  pool.flush();
  for (const s of sprites) { const c = cartoes.get(s.id)!; for (const m of [c.luz, c.liso]) { const mt = m.material as THREE.MeshBasicMaterial; if (c.req?.tex && mt.map !== c.req.tex) { mt.map = c.req.tex; mt.needsUpdate = true; } } if (c.req?.tex) (c.apaga.material as THREE.ShaderMaterial).uniforms.map.value = c.req.tex; }

  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.05, new THREE.Vector3(...S.foco).add(off).sub(cam.position).dot(fwd)); fx.lens.cInf = S.blur;
  gradeFor(fx.grade, M.grade());
  fx.ink.veu = COM_VENTO.has(S.id);
  if (RENTE.has(S.id)) fx.ink.folga(0.996, 0.01); else fx.ink.folga(); // gente encostada na cerca: o contorno da régua riscava a manga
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
    <div style={{ position: "absolute", left: 40, right: 40, top: "68%", textAlign: "center", transform: `scale(${s})` }}>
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
export const MundoCurupira: React.FC = () => {
  const t = useCurrentFrame() / FPS, ready = useFontReady(), nocap = (getInputProps() as { nocap?: boolean }).nocap;
  let dip = 0, dipCol = "#000"; for (const d of DIPS) { const o = 1 - Math.abs(t - d.t) / d.w; if (o > dip) { dip = o; dipCol = d.col; } }
  return (
    <AbsoluteFill style={{ background: "#05060c" }}>
      <style>{FONT}</style>
      <AbsoluteFill>
        {ready && <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 700 }}>
          <Inner />
        </ThreeCanvas>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 55%, rgba(4,3,10,0.3) 100%)" }} />
      {dip > 0 && <AbsoluteFill style={{ background: dipCol, opacity: Math.min(0.84, dip * 1.15) }} />}
      {!nocap && <Caption t={t} />}
    </AbsoluteFill>
  );
};
