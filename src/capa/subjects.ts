// Bichos/objetos que podem ir na capa. Cada episódio novo registra aqui o desenho do seu assunto
// (função que pinta num canvas 512x512, "pé" em y = 500), reaproveitando o mesmo desenho do vídeo.
import { drawBug } from "../videos/joaninha2d/bugs";
import { drawPig } from "../videos/porco2d/pig";

export type SubjectDraw = (g: CanvasRenderingContext2D) => void;

export const SUBJECTS: Record<string, SubjectDraw> = {
  larva: (g) => drawBug(g, "larva", 0),
  joaninha: (g) => drawBug(g, "ladybug", 0),
  pulgao: (g) => drawBug(g, "aphid", 0),
  formiga: (g) => drawBug(g, "ant", 0),
  porco: (g) => { g.save(); g.scale(0.5, 0.5); drawPig(g, { pose: "lie", face: "bliss", mud: 1 }); g.restore(); },
};
