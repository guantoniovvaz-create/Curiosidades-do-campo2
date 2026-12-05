// Bichos/objetos que podem ir na capa. Cada episódio novo registra aqui o desenho do seu assunto
// (função que pinta num canvas 512x512, "pé" em y = 500), reaproveitando o mesmo desenho do vídeo.
import { drawBug } from "../videos/joaninha2d/bugs";

export type SubjectDraw = (g: CanvasRenderingContext2D) => void;

export const SUBJECTS: Record<string, SubjectDraw> = {
  larva: (g) => drawBug(g, "larva", 0),
  joaninha: (g) => drawBug(g, "ladybug", 0),
  pulgao: (g) => drawBug(g, "aphid", 0),
  formiga: (g) => drawBug(g, "ant", 0),
};
