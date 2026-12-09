// Bichos/objetos que podem ir na capa. Cada episódio novo registra aqui o desenho do seu assunto
// (função que pinta num canvas 512x512, "pé" em y = 500), reaproveitando o mesmo desenho do vídeo.
import { drawBug } from "../videos/joaninha2d/bugs";
import { drawNetureFront } from "../videos/bergvannNeture/pkg";

export type SubjectDraw = (g: CanvasRenderingContext2D) => void;

export const SUBJECTS: Record<string, SubjectDraw> = {
  larva: (g) => drawBug(g, "larva", 0),
  joaninha: (g) => drawBug(g, "ladybug", 0),
  pulgao: (g) => drawBug(g, "aphid", 0),
  formiga: (g) => drawBug(g, "ant", 0),
  // Bergvann inoculação: raiz da soja com nódulos rosados, um deles cortado ao meio
  nodulo: (g) => {
    g.lineCap = "round"; g.lineJoin = "round";
    const root = (pts: number[][], w: number) => {
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
      g.strokeStyle = "#1c1410"; g.lineWidth = w + 12; g.stroke();
      g.strokeStyle = "#f3e6c8"; g.lineWidth = w; g.stroke();
    };
    root([[256, 10], [250, 150], [262, 300], [254, 470]], 26);
    root([[252, 120], [170, 190], [90, 230]], 14);
    root([[256, 160], [340, 220], [430, 250]], 14);
    root([[258, 300], [180, 360], [110, 420]], 12);
    root([[256, 330], [330, 390], [400, 450]], 12);
    const nod = (x: number, y: number, r: number) => {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = "#f06292"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#1c1410"; g.stroke();
      g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2); g.fillStyle = "#ffd1e0"; g.fill();
    };
    nod(150, 200, 26); nod(110, 222, 20); nod(380, 238, 24); nod(160, 380, 22); nod(360, 418, 24); nod(212, 168, 18);
    // nódulo grande cortado: rosado por dentro
    const x = 290, y = 300, r = 92;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = "#d9b98c"; g.fill();
    g.lineWidth = 10; g.strokeStyle = "#1c1410"; g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.78, 0, Math.PI * 2); g.fillStyle = "#e91e63"; g.fill();
    g.fillStyle = "#ad1457";
    for (let i = 0; i < 40; i++) { const a = i * 2.39, d = r * 0.7 * Math.sqrt((i + 0.5) / 40);
      g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 6, 3, a, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.arc(x - 28, y - 30, 18, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
  },
  // Bergvann NETURE (P01): a caixa do produto em pé, com a lateral aparecendo
  neture: (g) => {
    const x = 120, y = 100, w = 300, h = 380, d = 70;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 0.8, y - d * 0.6); g.lineTo(x + w + d * 0.8, y - d * 0.6); g.lineTo(x + w, y); g.closePath();
    g.fillStyle = "#f3f3ee"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#15101c"; g.stroke();
    g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + d * 0.8, y - d * 0.6); g.lineTo(x + w + d * 0.8, y + h - d * 0.6); g.lineTo(x + w, y + h); g.closePath();
    g.fillStyle = "#d9dee8"; g.fill(); g.stroke();
    g.fillStyle = "#2238b8"; g.beginPath(); g.moveTo(x + w, y + h * 0.78); g.lineTo(x + w + d * 0.8, y + h * 0.78 - d * 0.6); g.lineTo(x + w + d * 0.8, y + h * 0.91 - d * 0.6); g.lineTo(x + w, y + h * 0.91); g.closePath(); g.fill(); g.stroke();
    drawNetureFront(g, x, y, w, h, 9);
  },
};
