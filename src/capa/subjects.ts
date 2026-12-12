// Bichos/objetos que podem ir na capa. Cada episódio novo registra aqui o desenho do seu assunto
// (função que pinta num canvas 512x512, "pé" em y = 500), reaproveitando o mesmo desenho do vídeo.
import { drawBug } from "../videos/joaninha2d/bugs";
import { drawNetureFront } from "../videos/bergvannNeture/pkg";

export type SubjectDraw = (g: CanvasRenderingContext2D) => void;

export const SUBJECTS: Record<string, SubjectDraw> = {
  galinheiro: (g) => { // galinheiro pronto (mureta de tijolo, tela, telhado vermelho) com uma galinha na frente
    g.lineCap = "round"; g.lineJoin = "round";
    const ink = (w = 10) => { g.lineWidth = w; g.strokeStyle = "#15101c"; g.stroke(); };
    const rect = (x: number, y: number, w: number, h: number, c: string, lw = 10) => { g.beginPath(); g.rect(x, y, w, h); g.fillStyle = c; g.fill(); ink(lw); };
    rect(40, 190, 432, 250, "#cfe3d0");                                                  // fundo claro atrás da tela
    g.save(); g.beginPath(); g.rect(40, 190, 432, 250); g.clip(); g.strokeStyle = "#8a96a0"; g.lineWidth = 4;
    for (let i = -300; i < 600; i += 34) { g.beginPath(); g.moveTo(i, 190); g.lineTo(i + 250, 440); g.stroke(); g.beginPath(); g.moveTo(i + 250, 190); g.lineTo(i, 440); g.stroke(); } g.restore();
    for (const x of [40, 248, 448]) rect(x, 180, 24, 270, "#8a5a34", 8);                   // esteios
    rect(36, 400, 440, 60, "#b8603e"); g.strokeStyle = "#7a3a24"; g.lineWidth = 4;        // mureta
    for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(36, 420 + r * 20); g.lineTo(476, 420 + r * 20); g.stroke(); for (let x = 36 + (r % 2) * 25; x < 476; x += 50) { g.beginPath(); g.moveTo(x, 400 + r * 20); g.lineTo(x, 420 + r * 20); g.stroke(); } }
    g.beginPath(); g.moveTo(10, 200); g.lineTo(80, 110); g.lineTo(432, 110); g.lineTo(502, 200); g.closePath(); g.fillStyle = "#c0473a"; g.fill(); ink(12); // telhado
    g.strokeStyle = "#8f2e24"; g.lineWidth = 5; for (let x = 60; x < 470; x += 34) { g.beginPath(); g.moveTo(x, 116); g.lineTo(x - 22 + (x - 256) * 0.12, 196); g.stroke(); }
    // galinha branca na frente (cabeça para a esquerda)
    g.beginPath(); g.ellipse(300, 430, 92, 64, 0, 0, Math.PI * 2); g.fillStyle = "#fbf6ec"; g.fill(); ink(10);
    g.beginPath(); g.moveTo(380, 420); g.quadraticCurveTo(440, 340, 410, 330); g.quadraticCurveTo(400, 380, 372, 395); g.fillStyle = "#fbf6ec"; g.fill(); ink(9);
    g.beginPath(); g.arc(225, 360, 44, 0, Math.PI * 2); g.fillStyle = "#fbf6ec"; g.fill(); ink(10);
    g.beginPath(); g.moveTo(205, 322); g.quadraticCurveTo(212, 296, 226, 318); g.quadraticCurveTo(236, 292, 246, 320); g.fillStyle = "#e8333a"; g.fill(); ink(6);
    g.beginPath(); g.moveTo(186, 356); g.lineTo(158, 366); g.lineTo(186, 376); g.closePath(); g.fillStyle = "#f2b32a"; g.fill(); ink(6);
    g.beginPath(); g.ellipse(196, 388, 9, 13, 0, 0, Math.PI * 2); g.fillStyle = "#e8333a"; g.fill();
    g.beginPath(); g.arc(214, 352, 8, 0, Math.PI * 2); g.fillStyle = "#15101c"; g.fill(); g.beginPath(); g.arc(217, 349, 3, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
    for (const x of [280, 320]) { g.beginPath(); g.moveTo(x, 490); g.lineTo(x, 500); g.lineTo(x - 14, 500); ink(8); }
    g.beginPath(); g.moveTo(290, 420); g.quadraticCurveTo(330, 445, 360, 420); ink(6);
  },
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
  // Causos do Zé C14: saúva de lado carregando um pedaço de folha (cabeça à direita; use flip para pôr à esquerda)
  sauva: (g) => {
    g.lineCap = "round"; g.lineJoin = "round";
    const ink = (w = 10) => { g.lineWidth = w; g.strokeStyle = "#15101c"; g.stroke(); };
    // folha (erguida pelas mandíbulas, por cima do corpo)
    g.beginPath(); g.moveTo(330, 250); g.lineTo(250, 40); g.quadraticCurveTo(340, 10, 450, 70); g.lineTo(480, 190); g.closePath();
    g.fillStyle = "#5cc05a"; g.fill(); ink();
    g.beginPath(); g.moveTo(320, 220); g.lineTo(420, 80); g.strokeStyle = "#3a8a3a"; g.lineWidth = 6; g.stroke();
    for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(350 + k * 25, 175 - k * 35); g.lineTo(300 + k * 25, 130 - k * 35); g.stroke(); }
    // pernas
    for (const [x0, x1, x2] of [[230, 180, 150], [270, 260, 250], [300, 350, 390]]) { g.beginPath(); g.moveTo(x0, 360); g.lineTo(x1, 420); g.lineTo(x2, 500); g.lineWidth = 16; g.strokeStyle = "#15101c"; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#7a2a12"; g.stroke(); }
    // corpo: abdômen, tórax com espinhos, cabeça grande
    const blob = (x: number, y: number, rx: number, ry: number, c: string) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); ink(); };
    blob(140, 340, 95, 75, "#9a3a1a"); blob(255, 335, 55, 42, "#a8401c");
    for (const x of [235, 270]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x - 6, 270); ink(8); }
    blob(355, 300, 72, 66, "#b44820");
    g.beginPath(); g.arc(380, 285, 16, 0, Math.PI * 2); g.fillStyle = "#15101c"; g.fill(); g.beginPath(); g.arc(386, 279, 6, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
    g.beginPath(); g.moveTo(395, 250); g.quadraticCurveTo(430, 180, 470, 170); ink(8);
    g.beginPath(); g.moveTo(410, 325); g.lineTo(445, 300); g.lineTo(420, 285); ink(9);
    g.beginPath(); g.ellipse(120, 320, 40, 18, -0.3, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.3)"; g.fill();
  },
  coruja: (g) => { // suindara (rasga-mortalha) com rosto de coração, segurando um rato
    g.lineCap = "round"; g.lineJoin = "round";
    const ink = (w = 10) => { g.lineWidth = w; g.strokeStyle = "#15101c"; g.stroke(); };
    const egg = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
    const cx = 270;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 60, 230); g.quadraticCurveTo(cx + s * 140, 230, cx + s * 135, 380); g.quadraticCurveTo(cx + s * 100, 400, cx + s * 70, 380); g.closePath(); g.fillStyle = "#c98f4a"; g.fill(); ink(9); }
    egg(cx, 330, 100, 140); g.fillStyle = "#d9a560"; g.fill(); ink(11);
    egg(cx, 352, 70, 108); g.fillStyle = "#fbf6ec"; g.fill();
    for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(cx - 42 + (i % 4) * 28 + (Math.floor(i / 4) % 2) * 12, 300 + Math.floor(i / 4) * 32, 4, 0, 7); g.fillStyle = "#8a6a4a"; g.fill(); }
    // rato pendurado pelo rabo no pé
    g.save(); g.translate(150, 440); g.rotate(-0.5); egg(0, 0, 44, 24); g.fillStyle = "#7c6e66"; g.fill(); ink(8); egg(-40, -6, 20, 15); g.fill(); ink(7);
    g.beginPath(); g.arc(-48, -10, 4, 0, 7); g.fillStyle = "#111"; g.fill(); g.beginPath(); g.moveTo(-58, -6); g.lineTo(-66, -2); ink(4); g.restore();
    g.beginPath(); g.moveTo(190, 430); g.quadraticCurveTo(220, 470, cx - 20, 480); g.strokeStyle = "#e3a3a3"; g.lineWidth = 6; g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 24, 462); g.lineTo(cx + s * 30, 500); ink(14); g.strokeStyle = "#d8c8b0"; g.lineWidth = 8; g.stroke(); }
    g.save(); g.translate(cx, 170);
    egg(0, 0, 108, 96); g.fillStyle = "#d9a560"; g.fill(); ink(11);
    g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(-33, -100, -112, -76, -94, -4); g.bezierCurveTo(-83, 50, -28, 76, 0, 100); g.bezierCurveTo(28, 76, 83, 50, 94, -4); g.bezierCurveTo(112, -76, 33, -100, 0, -52); g.closePath();
    g.fillStyle = "#fffdf6"; g.fill(); ink(8);
    for (const s of [-1, 1]) { egg(s * 42, -2, 21, 25); g.fillStyle = "#120c10"; g.fill(); g.beginPath(); g.arc(s * 42 + 7, -10, 7, 0, 7); g.fillStyle = "#fff"; g.fill(); }
    g.beginPath(); g.moveTo(-10, 24); g.lineTo(10, 24); g.lineTo(0, 54); g.closePath(); g.fillStyle = "#e8c8a0"; g.fill(); ink(5);
    g.restore();
  },
};
