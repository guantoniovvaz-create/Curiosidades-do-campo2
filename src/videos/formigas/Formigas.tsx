// "As formigas fazendeiras" — Seu Zé, Sr. Geraldo e as saúvas (bonecos em 3D, ~63,6 s).
// Mesma cadeia de acabamento da Torre de Pisa: contorno -> lente (pré + principal) -> [bloom, tone map NEUTRAL, cor].
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../pisa/grade";
import { FarmWorld, OUT_FRAMES, FLASHES, shotAt, focusAt, blurAt, newToOld, oldToNew } from "./scene";

export const FORMIGAS_FRAMES = OUT_FRAMES;
const FL = FLASHES.map(([F, k]) => [Math.round(oldToNew(F / 30) * 30), k] as [number, number]);

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = newToOld(useCurrentFrame() / 30) * 30; // quadro na linha do tempo original da animação
  const { camera, scene } = useThree();
  const world = useMemo(() => new FarmWorld(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl);
  const size = useThree((st) => st.size);
  const nopost = (getInputProps() as { nopost?: boolean }).nopost;
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.pre));
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { if (nopost) gl.render(scene, camera); else composer.render(dt); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  world.update(f, cam, scene);
  // a câmera muda o plano near por plano (macro = 0,02 m): a lente precisa do near/far deste quadro para medir a
  // profundidade; o postprocessing só copia isso quando o EffectPass é criado, então atualizamos todo quadro.
  for (const p of composer.passes) if (p instanceof EffectPass) (p.fullscreenMaterial as unknown as { copyCameraSettings: (c: THREE.Camera) => void }).copyCameraSettings(cam);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  const fp = focusAt(f, world, cam.position);
  const fd = Math.max(0.05, fp.sub(cam.position).dot(fwd));
  fx.lens.focus = fd;
  if ((getInputProps() as { dbg?: boolean }).dbg) console.warn(`DBG f=${f.toFixed(1)} shot=${shotAt(f).id} focus=${fd.toFixed(3)} cam=${cam.position.toArray().map((v) => v.toFixed(2))} fwd=${fwd.toArray().map((v) => v.toFixed(2))}`);
  fx.lens.cInf = blurAt(f) * ((getInputProps() as { blurK?: number }).blurK ?? 1); // blurK: teste de nitidez
  const L = shotAt(f).light;
  gradeFor(fx.grade, L === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

export const FormigasShort: React.FC = () => {
  const f = useCurrentFrame();
  const flash = FL.reduce((a, [F, k]) => (f >= F && f < F + 4 ? [1, 0.7, 0.4, 0.15][f - F] * k : a), 0);
  return (
    <AbsoluteFill style={{ background: "#bcd6f0" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.1, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
