// Embalagem do NETURE desenhada em 2D no traço do canal, a partir da foto do dono (public/bergvann/produtos/neture.jpg):
// caixa branca, logo (triângulo laranja/verde/preto + "Neture"), painel com filetes azuis e "NETURE" em preto, texto
// miúdo em barrinhas cinza, "3 L" e a faixa azul "PRODUTO MICROBIOLÓGICO" embaixo. Usada na caixa 3D (textura da
// frente) e na tela do raio-X.
const INK = "#15101c", BLUE = "#2238b8";
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

export const netureLogo = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.lineJoin = "round";
  const tri = (pts: number[][], c: string) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); };
  tri([[-130, 18], [-104, -30], [-92, -8]], "#f08a1c");
  tri([[-130, 18], [-92, -8], [-82, 18]], "#3fa34a");
  tri([[-104, -30], [-78, 18], [-92, -8]], "#2a2a30");
  g.fillStyle = INK; g.font = "900 54px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Neture", -66, -4);
  g.restore();
};

/** frente da caixa num retângulo (x, y, w, h) do canvas */
export const drawNetureFront = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink = 10) => {
  g.save(); g.translate(x, y);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#e9edf4");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  netureLogo(g, w * 0.6, h * 0.1, w / 512);
  const px0 = w * 0.18, px1 = w * 0.82, py0 = h * 0.18, py1 = h * 0.74;
  g.fillStyle = BLUE; g.fillRect(px0, py0, w * 0.018, py1 - py0); g.fillRect(px1 - w * 0.018, py0, w * 0.018, py1 - py0);
  g.fillStyle = INK; g.font = `900 ${Math.round(w * 0.135)}px NunitoBlack, DejaVu Sans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("NETURE", w / 2, h * 0.25);
  for (let i = 0; i < 9; i++) { const ly = h * (0.32 + i * 0.022), lw = (px1 - px0) * (0.55 + rnd(i) * 0.35); g.fillStyle = "rgba(40,40,60,.38)"; g.fillRect(w / 2 - lw / 2, ly, lw, h * 0.008); }
  g.fillStyle = INK; g.font = `900 ${Math.round(w * 0.085)}px NunitoBlack, DejaVu Sans, sans-serif`; g.fillText("3 L", w / 2, h * 0.56);
  for (let i = 0; i < 6; i++) { const ly = h * (0.62 + i * 0.018), lw = (px1 - px0) * (0.5 + rnd(i + 20) * 0.35); g.fillStyle = "rgba(40,40,60,.3)"; g.fillRect(w / 2 - lw / 2, ly, lw, h * 0.007); }
  const by = h * 0.78, bh = h * 0.13;
  g.fillStyle = BLUE; g.fillRect(0, by, w, bh);
  g.fillStyle = "#ffffff"; let fs = Math.round(w * 0.085); g.font = `900 ${fs}px NunitoBlack, DejaVu Sans, sans-serif`;
  while (g.measureText("PRODUTO MICROBIOLÓGICO").width > w * 0.9 && fs > 8) { fs -= 1; g.font = `900 ${fs}px NunitoBlack, DejaVu Sans, sans-serif`; }
  g.fillText("PRODUTO MICROBIOLÓGICO", w / 2, by + bh / 2 + 1);
  g.lineWidth = ink; g.strokeStyle = INK; g.strokeRect(ink / 2, ink / 2, w - ink, h - ink);
  g.restore();
};

/** lateral: branca com a faixa azul continuando */
export const drawNetureSide = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#eef1f6"; g.fillRect(0, 0, w, h);
  g.fillStyle = BLUE; g.fillRect(0, h * 0.78, w, h * 0.13);
  for (let i = 0; i < 12; i++) { const ly = h * (0.2 + i * 0.03), lw = w * (0.4 + rnd(i + 40) * 0.4); g.fillStyle = "rgba(40,40,60,.22)"; g.fillRect(w / 2 - lw / 2, ly, lw, h * 0.01); }
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
};
