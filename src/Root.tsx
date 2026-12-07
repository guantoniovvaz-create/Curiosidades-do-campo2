import React from "react";
import { Composition, Still } from "remotion";
import { Capa } from "./capa/Capa";
import { Bonecos } from "./capa/Bonecos";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { DumontShort, DUMONT_FRAMES } from "./videos/dumont3d/Dumont";
import { FormigasShort, FORMIGAS_FRAMES } from "./videos/formigas/Formigas";
import { Campo2D, CAMPO2D_FRAMES } from "./videos/campo2d/Campo2D";
import { Vaca2D, VACA2D_FRAMES } from "./videos/vaca2d/Vaca2D";
import { Palha2D, PALHA2D_FRAMES } from "./videos/palha2d/Palha2D";
import { Joaninha2D, JOANINHA2D_FRAMES } from "./videos/joaninha2d/Joaninha2D";
import { Porco2D, PORCO2D_FRAMES } from "./videos/porco2d/Porco2D";
// Cada desenho novo: copie templates/pisa/ (2D) ou templates/dumont3d/ (3D) para src/videos/<nome>/, renomeie e registre aqui.
export const Root: React.FC = () => (
  <>
    <Still id="Bonecos" component={Bonecos} width={1920} height={2000} />
    <Still id="Capa" component={Capa} width={1080} height={1920} defaultProps={{ subject: "larva", who: "ze" as const, expr: "shock" as const, bg: "amarelo" as const, subjectScale: 1, ring: true, flip: false }} />
    <Composition id="Joaninha2D" component={Joaninha2D} durationInFrames={JOANINHA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Porco2D" component={Porco2D} durationInFrames={PORCO2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Palha2D" component={Palha2D} durationInFrames={PALHA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Vaca2D" component={Vaca2D} durationInFrames={VACA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Campo2D" component={Campo2D} durationInFrames={CAMPO2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Formigas" component={FormigasShort} durationInFrames={FORMIGAS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Dumont3D" component={DumontShort} durationInFrames={DUMONT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
