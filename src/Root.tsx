import React from "react";
import { Composition, Still } from "remotion";
import { Capa } from "./capa/Capa";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { DumontShort, DUMONT_FRAMES } from "./videos/dumont3d/Dumont";
import { FormigasShort, FORMIGAS_FRAMES } from "./videos/formigas/Formigas";
import { Campo2D, CAMPO2D_FRAMES } from "./videos/campo2d/Campo2D";
import { Vaca2D, VACA2D_FRAMES } from "./videos/vaca2d/Vaca2D";
import { Palha2D, PALHA2D_FRAMES } from "./videos/palha2d/Palha2D";
import { CausoHorta, CAUSO_HORTA_FRAMES } from "./videos/causoHorta/CausoHorta";
import { CausoCoruja, CAUSO_CORUJA_FRAMES } from "./videos/causoCoruja/CausoCoruja";
import { ComoGalinheiro, COMO_GALINHEIRO_FRAMES } from "./videos/comoGalinheiro/ComoGalinheiro";
import { ComoGalinheiro2, COMO_GALINHEIRO2_FRAMES } from "./videos/comoGalinheiro2/ComoGalinheiro2";
import { CausoCapim, CAUSO_CAPIM_FRAMES } from "./videos/causoCapim/CausoCapim";
import { FazendaEp01, FAZENDA_EP01_FRAMES } from "./videos/fazendaEp01/FazendaEp01";
import { ViralManga, VIRAL_MANGA_FRAMES } from "./videos/viralManga/ViralManga";
import { ViralManga2, VIRAL_MANGA2_FRAMES } from "./videos/viralManga2/ViralManga2";
import { ViralManga3, VIRAL_MANGA3_FRAMES } from "./videos/viralManga3/ViralManga3";
import { ViralMoringa, VIRAL_MORINGA_FRAMES } from "./videos/viralMoringa/ViralMoringa";
import { MundoSaci, MUNDO_SACI_FRAMES } from "./videos/mundoSaci/MundoSaci";
import { MundoBoi, MUNDO_BOI_FRAMES } from "./videos/mundoBoi/MundoBoi";
import { Carpas, CARPAS_FRAMES } from "./videos/carpas/Carpas";
import { VelhoChuva, VELHO_FRAMES } from "./videos/velhoChuva/VelhoChuva";
import { VacaIma, VACA_IMA_FRAMES } from "./videos/vacaIma/VacaIma";
import { TelefoneVaca, TELEFONE_FRAMES } from "./videos/telefoneVaca/TelefoneVaca";
import { TILAPIA_FRAMES, Tilapia } from "./videos/tilapia/Tilapia";
import { PeixeArroz, ARROZ_FRAMES } from "./videos/peixeArroz/PeixeArroz";
import { ComediaMilho, MILHO_FRAMES } from "./videos/comediaMilho/ComediaMilho";
import { MundoCurupira, MUNDO_CURUPIRA_FRAMES } from "./videos/mundoCurupira/MundoCurupira";
import { NuelloAzo, NUELLO_FRAMES } from "./videos/nuelloAzo/NuelloAzo";
import { Trinador, TRINADOR_FRAMES } from "./videos/trinador/Trinador";
import { CausoSapos, CAUSO_SAPOS_FRAMES } from "./videos/causoSapos/CausoSapos";
import { Joaninha2D, JOANINHA2D_FRAMES } from "./videos/joaninha2d/Joaninha2D";
import { BergvannInoculacao, BERGVANN_INOC_FRAMES } from "./videos/bergvann/BergvannInoculacao";
import { BergvannSignum, BERGVANN_SIGNUM_FRAMES } from "./videos/bergvannSignum/BergvannSignum";
import { BergvannNeture, BERGVANN_NETURE_FRAMES } from "./videos/bergvannNeture/BergvannNeture";
import { BergvannBicos, BERGVANN_BICOS_FRAMES } from "./videos/bergvannBicos/BergvannBicos";
import { PsnBateria, PSN_BATERIA_FRAMES } from "./videos/psnBateria/PsnBateria";
import { PsnBateria2d, PSN_BATERIA2D_FRAMES } from "./videos/psnBateria2d/PsnBateria2d";
// Cada desenho novo: copie templates/pisa/ (2D) ou templates/dumont3d/ (3D) para src/videos/<nome>/, renomeie e registre aqui.
export const Root: React.FC = () => (
  <>
    <Still id="Capa" component={Capa} width={1080} height={1920} defaultProps={{ subject: "larva", who: "ze" as const, expr: "shock" as const, bg: "amarelo" as const, subjectScale: 1, ring: true, flip: false }} />
    <Composition id="PsnBateria" component={PsnBateria} durationInFrames={PSN_BATERIA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PsnBateria2d" component={PsnBateria2d} durationInFrames={PSN_BATERIA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Joaninha2D" component={Joaninha2D} durationInFrames={JOANINHA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BergvannInoculacao" component={BergvannInoculacao} durationInFrames={BERGVANN_INOC_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BergvannSignum" component={BergvannSignum} durationInFrames={BERGVANN_SIGNUM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BergvannNeture" component={BergvannNeture} durationInFrames={BERGVANN_NETURE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BergvannBicos" component={BergvannBicos} durationInFrames={BERGVANN_BICOS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Palha2D" component={Palha2D} durationInFrames={PALHA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CausoHorta" component={CausoHorta} durationInFrames={CAUSO_HORTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ComoGalinheiro" component={ComoGalinheiro} durationInFrames={COMO_GALINHEIRO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ComoGalinheiro2" component={ComoGalinheiro2} durationInFrames={COMO_GALINHEIRO2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CausoCapim" component={CausoCapim} durationInFrames={CAUSO_CAPIM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FazendaEp01" component={FazendaEp01} durationInFrames={FAZENDA_EP01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ViralManga" component={ViralManga} durationInFrames={VIRAL_MANGA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ViralManga2" component={ViralManga2} durationInFrames={VIRAL_MANGA2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ViralManga3" component={ViralManga3} durationInFrames={VIRAL_MANGA3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MundoSaci" component={MundoSaci} durationInFrames={MUNDO_SACI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MundoBoi" component={MundoBoi} durationInFrames={MUNDO_BOI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VelhoChuva" component={VelhoChuva} durationInFrames={VELHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VacaIma" component={VacaIma} durationInFrames={VACA_IMA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TelefoneVaca" component={TelefoneVaca} durationInFrames={TELEFONE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Tilapia" component={Tilapia} durationInFrames={TILAPIA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PeixeArroz" component={PeixeArroz} durationInFrames={ARROZ_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ComediaMilho" component={ComediaMilho} durationInFrames={MILHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Carpas" component={Carpas} durationInFrames={CARPAS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MundoCurupira" component={MundoCurupira} durationInFrames={MUNDO_CURUPIRA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="NuelloAzo" component={NuelloAzo} durationInFrames={NUELLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Trinador" component={Trinador} durationInFrames={TRINADOR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ViralMoringa" component={ViralMoringa} durationInFrames={VIRAL_MORINGA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CausoSapos" component={CausoSapos} durationInFrames={CAUSO_SAPOS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CausoCoruja" component={CausoCoruja} durationInFrames={CAUSO_CORUJA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Vaca2D" component={Vaca2D} durationInFrames={VACA2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Campo2D" component={Campo2D} durationInFrames={CAMPO2D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Formigas" component={FormigasShort} durationInFrames={FORMIGAS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Dumont3D" component={DumontShort} durationInFrames={DUMONT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
