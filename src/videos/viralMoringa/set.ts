// Quarto/cozinha da casa do Zé à noite (piloto 3 da "Manga com leite"): cômodo de 6 x 5 m com pé-direito de 2,8 m e a
// parede da frente aberta para a câmera. Tudo pintado à mão em canvas (textura de reboco, tábuas, colcha de retalhos,
// chita) e iluminado de verdade: lua azul entrando pela janela (única luz com sombra direcional), fogo do fogão a lenha,
// vela do criado-mudo e lamparina da mesa (luzes quentes que tremem). Sombra colorida: o ambiente é roxo-azulado, nunca cinza.
// Coordenadas locais do cômodo: x -3..3 (esquerda..direita de quem olha da frente), z -2.5 (fundo) .. 2.5 (frente aberta).
import * as THREE from "three";
import { ctex, rep, jit, planksHD, beamHD } from "../bridge/paint";
import { NOINK } from "../pisa/ink";

type R = () => number;
const TAU = Math.PI * 2;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const MOR_P = [[0, 0], [0.07, 0], [0.11, 0.04], [0.125, 0.11], [0.115, 0.18], [0.07, 0.24], [0.035, 0.28]];
export const morR = (h: number) => { for (let i = 1; i < MOR_P.length; i++) if (h <= MOR_P[i][1]) { const [r0, h0] = MOR_P[i - 1], [r1, h1] = MOR_P[i]; return r0 + ((r1 - r0) * (h - h0)) / (h1 - h0); } return 0.035; };
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const lamb = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);

// ---------------- texturas pintadas
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};
/** reboco caiado: creme manchado, rachaduras finas, pinceladas; `barra` = faixa pintada embaixo (proporção da altura) */
const plaster = (key: string, base: string, barra?: string, barraH = 0.3) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) blot(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 20, 120), r() > 0.5 ? "255,250,235" : "150,120,80", U(r, 0.04, 0.1));
  g.globalAlpha = 0.18; g.strokeStyle = "#ffffff"; g.lineWidth = 6;
  for (let i = 0; i < 120; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + U(r, -40, 40), y + U(r, -10, 10), x + U(r, 30, 90), y + U(r, -20, 20)); g.stroke(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 14; i++) { // rachaduras
    let x = U(r, 0, 1024), y = U(r, 0, 1024); g.strokeStyle = "rgba(90,70,60,0.45)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += U(r, -18, 18); y += U(r, 6, 22); g.lineTo(x, y); } g.stroke();
  }
  for (let i = 0; i < 40; i++) blot(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 6, 22), "120,90,60", 0.15); // furinhos e sujeira
  if (barra) {
    const y0 = 1024 * (1 - barraH);
    g.fillStyle = barra; g.fillRect(0, y0, 1024, 1024 - y0);
    for (let i = 0; i < 120; i++) blot(g, U(r, 0, 1024), U(r, y0, 1024), U(r, 10, 60), r() > 0.5 ? "255,255,255" : "0,0,0", 0.07);
    g.fillStyle = "rgba(40,30,30,0.35)"; g.fillRect(0, y0 - 3, 1024, 6);
    for (let x = 0; x < 1024; x += U(r, 14, 40)) { // escorridos de tinta
      const l = U(r, 4, 30); g.fillStyle = barra; g.beginPath(); g.ellipse(x, y0 - l / 2, 3, l / 2 + 2, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < 30; i++) blot(g, U(r, 0, 1024), 1024 - U(r, 0, 60), U(r, 20, 60), "70,45,25", 0.2); // barro perto do chão
  }
});
/** colcha de retalhos (chita) */
const quiltTex = () => ctex("quilt", 1024, 1024, (g, r) => {
  const cols = ["#d64a3a", "#e8a33a", "#3d7fb8", "#4f9a55", "#e6d3a8", "#b84a8a", "#f2c84b", "#2f5f8f"];
  const N = 8, S = 1024 / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const c = jit(r, cols[Math.floor(r() * cols.length)], 0.08, 4, 0.1), x = i * S, y = j * S;
    g.fillStyle = c; g.fillRect(x, y, S, S);
    const kind = Math.floor(r() * 4);
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.75)" : "rgba(30,20,40,0.45)";
    if (kind === 0) for (let k = 0; k < 9; k++) { const fx = x + U(r, 12, S - 12), fy = y + U(r, 12, S - 12); for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(fx + Math.cos(p * TAU / 5) * 7, fy + Math.sin(p * TAU / 5) * 7, 5, 0, TAU); g.fill(); } g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(fx, fy, 4, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.75)"; }
    else if (kind === 1) for (let k = 0; k < S; k += 18) g.fillRect(x + k, y, 7, S);
    else if (kind === 2) for (let a = 0; a < S; a += 22) for (let b = 0; b < S; b += 22) { g.beginPath(); g.arc(x + a + 11, y + b + 11, 4, 0, TAU); g.fill(); }
    else { for (let a = 0; a < S; a += 32) { g.fillRect(x + a, y, 12, S); g.fillRect(x, y + a, S, 12); } }
    g.strokeStyle = "rgba(255,245,220,0.9)"; g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeRect(x + 6, y + 6, S - 12, S - 12); g.setLineDash([]);
    g.strokeStyle = "rgba(40,25,30,0.6)"; g.lineWidth = 3; g.strokeRect(x, y, S, S);
  }
});
/** chita vermelha de flores grandes (cortina) */
const chita = () => ctex("chita", 512, 512, (g, r) => {
  g.fillStyle = "#c8342c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const x = U(r, 0, 512), y = U(r, 0, 512), s = U(r, 18, 34), c = ["#ffd23f", "#ffffff", "#2e7fc0", "#f08ab0"][i % 4];
    g.fillStyle = "#2f7a3a"; g.beginPath(); g.ellipse(x + s, y + s * 0.4, s * 0.6, s * 0.25, 0.6, 0, TAU); g.fill();
    g.fillStyle = c; for (let p = 0; p < 6; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * TAU / 6) * s * 0.55, y + Math.sin(p * TAU / 6) * s * 0.55, s * 0.42, s * 0.3, p * TAU / 6, 0, TAU); g.fill(); }
    g.fillStyle = "#1b1b2a"; g.beginPath(); g.arc(x, y, s * 0.25, 0, TAU); g.fill();
    g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(x, y, s * 0.13, 0, TAU); g.fill();
  }
});
/** tapete de retalho trançado (oval) */
const rugTex = () => ctex("rug", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const cols = ["#7a3b2e", "#c9733a", "#e9c46a", "#4a6a8a", "#a33b3b", "#d8cfae", "#5a7a4a"];
  for (let k = 0; k < 18; k++) {
    const t = 1 - k / 18; g.strokeStyle = cols[k % cols.length]; g.lineWidth = 14;
    g.beginPath(); g.ellipse(256, 256, 248 * t, 248 * t, 0, 0, TAU); g.stroke();
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.setLineDash([6, 10]); g.stroke(); g.setLineDash([]);
  }
});
const checkTex = () => ctex("checkCloth", 256, 256, (g) => {
  g.fillStyle = "#fbf4ea"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(214,58,48,0.55)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); }
});
const hills = (g: CanvasRenderingContext2D, y: number, amp: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 1024);
  for (let x = 0; x <= 2048; x += 16) g.lineTo(x, y + Math.sin(x * 0.003 + seed) * amp + Math.sin(x * 0.011 + seed * 2) * amp * 0.3); g.lineTo(2048, 1024); g.fill(); };
/** lá fora, de noite: céu, lua com halo, estrelas, serras, mata, cerca, casinha com janela acesa, vaga-lumes */
const nightTex = () => ctex("nightOut", 2048, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 1024); sk.addColorStop(0, "#0c1030"); sk.addColorStop(0.55, "#26306a"); sk.addColorStop(0.8, "#4a4a8a"); sk.addColorStop(1, "#2a2650");
  g.fillStyle = sk; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,240,${U(r, 0.3, 1)})`; const s = U(r, 1, 3.2); g.fillRect(U(r, 0, 2048), U(r, 0, 620), s, s); }
  blot(g, 1300, 230, 260, "170,190,255", 0.35); blot(g, 1300, 230, 120, "220,230,255", 0.5);
  g.fillStyle = "#f6f2dc"; g.beginPath(); g.arc(1300, 230, 70, 0, TAU); g.fill();
  g.fillStyle = "rgba(180,170,150,0.35)"; for (const [x, y, s] of [[1280, 210, 16], [1320, 250, 12], [1290, 260, 9]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  hills(g, 560, 60, "#3b3f7a", 1); hills(g, 640, 45, "#2c2f62", 3); hills(g, 720, 30, "#1f2350", 5);
  for (let i = 0; i < 60; i++) { // mata: copas redondas
    const x = U(r, 0, 2048), y = U(r, 700, 780), s = U(r, 30, 70); g.fillStyle = jit(r, "#1a1d40", 0.1, 3, 0.1);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + U(r, -s, s) * 0.6, y - U(r, 0, s) * 0.7, s * U(r, 0.5, 0.8), 0, TAU); g.fill(); }
  }
  g.fillStyle = "#1c1a3a"; g.fillRect(420, 700, 150, 90); g.beginPath(); g.moveTo(400, 702); g.lineTo(495, 640); g.lineTo(590, 702); g.fill();
  g.fillStyle = "#ffcf6a"; g.fillRect(460, 725, 28, 26); blot(g, 474, 738, 60, "255,200,100", 0.35);
  g.fillStyle = "#141633"; g.fillRect(0, 800, 2048, 224);
  g.strokeStyle = "#0e1028"; g.lineWidth = 8; for (let x = 0; x < 2048; x += 70) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x + 4, 790); g.stroke(); }
  g.lineWidth = 6; for (const y of [810, 845]) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y + 6); g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = U(r, 0, 2048), y = U(r, 760, 980); g.fillStyle = "rgba(255,240,120,0.9)"; g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); blot(g, x, y, 10, "255,240,120", 0.3); }
});
/** lá fora, de manhã */
const morningTex = () => ctex("morningOut", 2048, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 1024); sk.addColorStop(0, "#5c8fd6"); sk.addColorStop(0.5, "#a9c6ea"); sk.addColorStop(0.75, "#ffd9a0"); sk.addColorStop(1, "#f3b779");
  g.fillStyle = sk; g.fillRect(0, 0, 2048, 1024);
  blot(g, 700, 640, 380, "255,220,150", 0.55); g.fillStyle = "#fff4d0"; g.beginPath(); g.arc(700, 640, 60, 0, TAU); g.fill();
  for (let i = 0; i < 8; i++) { const x = U(r, 0, 2048), y = U(r, 120, 420); g.fillStyle = "rgba(255,250,240,0.85)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + k * 30, y + Math.sin(k) * 10, U(r, 24, 44), 0, TAU); g.fill(); } }
  hills(g, 600, 60, "#9fb5c8", 1); hills(g, 670, 45, "#79a06a", 3); hills(g, 740, 30, "#5d8a4a", 5);
  for (let i = 0; i < 60; i++) { const x = U(r, 0, 2048), y = U(r, 720, 790), s = U(r, 30, 70); g.fillStyle = jit(r, "#3f7a36", 0.12, 4, 0.1);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + U(r, -s, s) * 0.6, y - U(r, 0, s) * 0.7, s * U(r, 0.5, 0.8), 0, TAU); g.fill(); } }
  g.fillStyle = "#6a9a48"; g.fillRect(0, 800, 2048, 224);
  g.strokeStyle = "#8a6a4a"; g.lineWidth = 8; for (let x = 0; x < 2048; x += 70) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x + 4, 790); g.stroke(); }
  g.lineWidth = 6; for (const y of [810, 845]) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y + 6); g.stroke(); }
});
/** quadro oval com retrato antigo */
const portraitTex = (seed: number) => ctex("portrait" + seed, 256, 320, (g) => {
  g.clearRect(0, 0, 256, 320);
  g.fillStyle = "#6a4426"; g.beginPath(); g.ellipse(128, 160, 124, 156, 0, 0, TAU); g.fill();
  g.fillStyle = "#d9c49a"; g.beginPath(); g.ellipse(128, 160, 100, 132, 0, 0, TAU); g.fill();
  g.fillStyle = "#4a3828"; g.beginPath(); g.ellipse(128, 250, 70, 60, 0, Math.PI, TAU); g.fill(); g.fillRect(58, 250, 140, 40);
  g.fillStyle = "#c8a882"; g.beginPath(); g.ellipse(128, 140, 42, 52, 0, 0, TAU); g.fill();
  g.fillStyle = "#3a2a1c"; if (seed % 2) { g.beginPath(); g.ellipse(128, 100, 46, 26, 0, Math.PI, TAU); g.fill(); g.fillRect(112, 160, 32, 8); }
  else { g.beginPath(); g.ellipse(128, 110, 50, 40, 0, Math.PI, TAU); g.fill(); g.beginPath(); g.arc(128, 70, 18, 0, TAU); g.fill(); }
  g.fillStyle = "#2a1a10"; g.fillRect(108, 132, 8, 6); g.fillRect(140, 132, 8, 6);
  g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 6; g.beginPath(); g.ellipse(128, 160, 100, 132, 0, 0, TAU); g.stroke();
});
const calendarTex = () => ctex("calendar", 256, 360, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 256, 360);
  g.fillStyle = "#c0392b"; g.fillRect(0, 0, 256, 70); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("1962", 128, 50);
  g.fillStyle = "#4a8f5a"; g.fillRect(16, 84, 224, 90); g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(70, 130, 26, 0, TAU); g.fill();
  g.fillStyle = "#e07a2e"; g.beginPath(); g.ellipse(170, 135, 40, 28, 0.4, 0, TAU); g.fill();
  g.fillStyle = "#333"; g.font = "bold 26px sans-serif"; g.fillText("JANEIRO", 128, 210);
  g.font = "18px sans-serif"; for (let i = 0; i < 31; i++) g.fillText(String(i + 1), 34 + (i % 7) * 32, 244 + Math.floor(i / 7) * 26);
});
/** folhinha grande da parede: o mês em vermelho e os dias já riscados com X (setembro, outubro, novembro) */
export const MONTHS = ["SETEMBRO", "OUTUBRO", "NOVEMBRO"];
const folhinhaTex = (m: number) => ctex("folhinha" + m, 512, 720, (g, r) => {
  g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 512, 720);
  g.fillStyle = "#2f63a8"; g.fillRect(0, 0, 512, 120); g.fillStyle = "#fff"; g.font = "900 64px NunitoBlack, DejaVu Sans, sans-serif"; g.textAlign = "center"; g.fillText("ARMAZÉM", 256, 84);
  g.fillStyle = "#c0302a"; g.font = "900 " + (m === 0 ? 76 : 84) + "px NunitoBlack, DejaVu Sans, sans-serif"; g.fillText(MONTHS[m], 256, 214, 480);
  g.strokeStyle = "#c9b48a"; g.lineWidth = 3; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(26 + i * 65.7, 250); g.lineTo(26 + i * 65.7, 690); g.stroke(); }
  for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(26, 250 + j * 88); g.lineTo(486, 250 + j * 88); g.stroke(); }
  g.font = "bold 34px DejaVu Sans, sans-serif"; g.fillStyle = "#3a2a1c";
  const n = m === 1 ? 31 : 30, off = [2, 4, 0][m];
  for (let i = 0; i < n; i++) { const c = (i + off) % 7, rr = Math.floor((i + off) / 7); if (rr > 4) continue; const x = 26 + c * 65.7, y = 250 + rr * 88;
    g.fillStyle = c === 0 ? "#c0302a" : "#3a2a1c"; g.fillText(String(i + 1), x + 33, y + 42);
    if (i < [24, 26, 22][m]) { g.strokeStyle = "rgba(200,40,30,0.85)"; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 10 + U(r, -3, 3), y + 12); g.lineTo(x + 56, y + 76 + U(r, -4, 4)); g.moveTo(x + 56, y + 12); g.lineTo(x + 10, y + 76); g.stroke(); } }
  g.fillStyle = "rgba(120,90,50,0.15)"; g.fillRect(0, 700, 512, 20);
});
const dropTex = () => ctex("gota", 128, 176, (g) => {
  const path = () => { g.beginPath(); g.moveTo(64, 8); g.bezierCurveTo(78, 54, 116, 74, 116, 116); g.bezierCurveTo(116, 152, 92, 168, 64, 168); g.bezierCurveTo(36, 168, 12, 152, 12, 116); g.bezierCurveTo(12, 74, 50, 54, 64, 8); g.closePath(); };
  path(); const gr = g.createLinearGradient(0, 20, 0, 170); gr.addColorStop(0, "rgba(40,14,4,0.42)"); gr.addColorStop(0.45, "rgba(120,60,30,0.16)"); gr.addColorStop(1, "rgba(255,226,190,0.55)"); g.fillStyle = gr; g.fill();
  g.lineWidth = 5; g.strokeStyle = "rgba(50,18,6,0.6)"; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.ellipse(42, 98, 9, 17, 0.35, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(86, 142, 6, 0, Math.PI * 2); g.fill();
});
const radioTex = () => ctex("radioFace", 512, 320, (g) => {
  g.fillStyle = "#7a4a28"; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#e8d6a8"; g.beginPath(); g.roundRect(24, 24, 300, 272, 30); g.fill();
  g.strokeStyle = "#5a3a1c"; g.lineWidth = 5; for (let y = 50; y < 280; y += 18) { g.beginPath(); g.moveTo(40, y); g.lineTo(308, y); g.stroke(); }
  g.fillStyle = "#f6e9b8"; g.fillRect(344, 40, 146, 120); g.strokeStyle = "#3a2a1c"; g.lineWidth = 4; g.strokeRect(344, 40, 146, 120);
  g.fillStyle = "#3a2a1c"; for (let k = 0; k < 7; k++) g.fillRect(356 + k * 19, 110, 3, 30); g.fillStyle = "#c0302a"; g.fillRect(410, 58, 4, 86);
  for (const x of [380, 455]) { g.fillStyle = "#2a1a10"; g.beginPath(); g.arc(x, 230, 34, 0, TAU); g.fill(); g.fillStyle = "#c9a24a"; g.beginPath(); g.arc(x, 230, 20, 0, TAU); g.fill(); }
});
const clayTex = () => ctex("clayPores", 512, 512, (g, r) => {
  g.fillStyle = "#c06a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 200; i++) { const x = r() * 512, y = r() * 512, rad = U(r, 20, 70), gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() > 0.5 ? "230,140,90" : "140,70,40"; gr.addColorStop(0, `rgba(${c},0.25)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.3 ? "rgba(70,30,15,0.55)" : "rgba(255,210,170,0.4)"; g.beginPath(); g.arc(r() * 512, r() * 512, U(r, 0.8, 2.6), 0, TAU); g.fill(); }
  for (let y = 0; y < 512; y += U(r, 20, 40)) { g.strokeStyle = "rgba(120,60,30,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + U(r, -6, 6)); g.stroke(); } // marcas do torno
});
export { clayTex };
const clockFace = () => ctex("clockFace", 256, 256, (g) => {
  g.fillStyle = "#f6efdc"; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
  g.strokeStyle = "#5a3a1c"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#2a1c14"; g.font = "bold 30px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = (i / 12) * TAU - Math.PI / 2; g.fillText(n, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); });
});
const saintsTex = () => ctex("saints", 256, 256, (g) => {
  g.fillStyle = "#2c4a8a"; g.fillRect(0, 0, 256, 256);
  blot(g, 128, 110, 140, "255,220,140", 0.55);
  for (const [x, c] of [[70, "#3a6fd0"], [128, "#d04040"], [186, "#e8c060"]] as [number, string][]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 26, 230); g.lineTo(x - 14, 100); g.lineTo(x + 14, 100); g.lineTo(x + 26, 230); g.fill();
    g.fillStyle = "#f0d0b0"; g.beginPath(); g.arc(x, 86, 15, 0, TAU); g.fill();
    g.strokeStyle = "#ffe070"; g.lineWidth = 4; g.beginPath(); g.arc(x, 86, 22, 0, TAU); g.stroke();
  }
});

// ---------------- geometria
/** caixa com UV em metros (textura não estica): x0..x1, y0..y1, z0..z1 */
export const wbox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material | THREE.Material[], tile = 1) => {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number, number, number][] = [[d, h, z0, y0], [d, h, z0, y0], [w, d, x0, z0], [w, d, x0, z0], [w, h, x0, y0], [w, h, x0, y0]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; const [a, b, oa, ob] = dims[f]; uv.setXY(i, (uv.getX(i) * a + oa) / tile, (uv.getY(i) * b + ob) / tile); }
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true;
  return m;
};
const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.castShadow = m.receiveShadow = true; return m; };
const sph = (r: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.castShadow = m.receiveShadow = true; return m; };
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const plane = (w: number, h: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true; return m; };
const lathe = (pts: number[][], mat: THREE.Material, seg = 18) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(Math.max(a, 0.001), b)), seg), mat); m.castShadow = m.receiveShadow = true; return m; };

// ---------------- chama + brilho
const flameTex = () => ctex("flame3", 64, 128, (g) => {
  g.clearRect(0, 0, 64, 128);
  const gr = g.createRadialGradient(32, 84, 2, 32, 76, 40); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.35, "rgba(255,210,90,0.95)"); gr.addColorStop(0.7, "rgba(255,120,30,0.5)"); gr.addColorStop(1, "rgba(255,80,0,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(60, 60, 56, 120, 32, 122); g.bezierCurveTo(8, 120, 4, 60, 32, 4); g.fill();
});
export const glowTex = () => ctex("glow3", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** chama que sempre olha para a câmera + halo; `update` faz tremer e devolve o fator de brilho */
export class Flame {
  g = new THREE.Group(); f: THREE.Mesh; halo: THREE.Mesh;
  constructor(size = 1, haloCol = "#ffb050", halo = 0.45) {
    this.f = new THREE.Mesh(new THREE.PlaneGeometry(0.05 * size, 0.1 * size), new THREE.MeshBasicMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(2.2, 1.9, 1.5) }));
    this.f.position.y = 0.04 * size;
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(0.42 * size, 0.42 * size), new THREE.MeshBasicMaterial({ map: glowTex(), color: haloCol, transparent: true, opacity: halo, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.halo.position.y = 0.04 * size;
    for (const m of [this.f, this.halo]) { m.layers.set(NOINK); m.renderOrder = 4; this.g.add(m); }
  }
  update(t: number, cam: THREE.Camera, seed: number) {
    const fl = 1 + 0.12 * Math.sin(t * 23 + seed) + 0.08 * Math.sin(t * 37 + seed * 2);
    this.f.scale.set(fl, fl * (1 + 0.1 * Math.sin(t * 17 + seed)), 1);
    this.g.updateWorldMatrix(true, false);
    const q = new THREE.Quaternion(); this.g.getWorldQuaternion(q); q.invert().multiply(cam.quaternion);
    this.f.quaternion.copy(q); this.halo.quaternion.copy(q);
    return fl;
  }
}

export type Look = "night" | "morning";
export type LightSrc = { p: THREE.Vector3; col: THREE.Color; I: number };

/** o cômodo inteiro; `setLook` troca noite/manhã; `update` faz o fogo e as velas tremerem */
export class Room {
  root = new THREE.Group();
  moon = new THREE.DirectionalLight("#9db4ff", 2.2);
  hemi = new THREE.HemisphereLight("#4a4f9a", "#3a2440", 1.3);
  fire = new THREE.PointLight("#ff7a2a", 7, 0, 2);
  candle = new THREE.PointLight("#ffb060", 3.2, 0, 2);
  lamp = new THREE.PointLight("#ffa040", 2.6, 0, 2);
  flames: { fl: Flame; light?: THREE.PointLight; base: number; seed: number }[] = [];
  outside!: THREE.Mesh; outMat!: THREE.MeshBasicMaterial; shaft!: THREE.Mesh; fireGlow!: THREE.Mesh; quilt!: THREE.Mesh;
  hourHand!: THREE.Mesh; minHand!: THREE.Mesh;
  folhinha!: THREE.Mesh; month = -1; drops: { m: THREE.Mesh; x: number; y0: number; a: number; sp: number; ph: number }[] = []; radioDial!: THREE.Mesh;
  static readonly MORINGA = { x: 1.15 + 0.4, z: 0.25 + 0.15, top: 0.78 };
  cupLid!: THREE.Mesh; chairR!: THREE.Group;
  static readonly FOLHINHA = { x: 2.19, y: 1.55, z: -2.47 };
  look: Look = "night";
  chairZe: THREE.Group;
  static readonly WIN = { x0: 0.45, x1: 1.45, y0: 1.0, y1: 2.05 };
  static readonly BED = { x0: -2.95, x1: -1.0, z0: -1.75, z1: -0.7, top: 0.58 };
  static readonly TABLE = { x: 1.15, z: 0.25, w: 1.2, d: 0.75, top: 0.78 };
  static readonly MOON_DIR = new THREE.Vector3(0.28, -0.62, 1).normalize(); // sentido em que a luz anda (fundo-alto -> frente-baixo)

  constructor() {
    const R = this.root;
    const wallM = lamb({ map: plaster("wallBarra", "#eadcbf", "#4f8a86", 0.32) });
    const wallTop = lamb({ map: plaster("wallPlain", "#e8d8b8") });
    const floorM = lamb({ map: rep(planksHD(), 1, 1), color: "#b89a7a" });
    const beamM = lamb({ map: beamHD(), color: "#a07a5a" });
    const ceilM = lamb({ map: rep(planksHD(), 1, 1), color: "#7a5a46" });
    const darkWood = lamb({ map: beamHD(), color: "#7a5236" });
    const W = Room.WIN, B = Room.BED, T = Room.TABLE, wallH = 2.8;
    // ---- chão, paredes (a do fundo com o vão da janela), teto e vigas
    R.add(wbox(-3.15, -0.1, -2.65, 3.15, 0, 2.6, floorM, 2.2));
    const wt = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => R.add(wbox(x0, y0, z0, x1, y1, z1, wallM, wallH));
    wt(-3.15, 0, -2.65, W.x0, wallH, -2.5); wt(W.x1, 0, -2.65, 3.15, wallH, -2.5);
    wt(W.x0, 0, -2.65, W.x1, W.y0, -2.5); R.add(wbox(W.x0, W.y1, -2.65, W.x1, wallH, -2.5, wallTop, wallH));
    wt(-3.15, 0, -2.5, -3.0, wallH, 2.6); wt(3.0, 0, -2.5, 3.15, wallH, 2.6);
    R.add(wbox(-3.15, wallH, -2.65, 3.15, wallH + 0.08, 2.6, ceilM, 2));
    for (let x = -2.6; x <= 2.7; x += 1.05) R.add(wbox(x - 0.08, wallH - 0.2, -2.5, x + 0.08, wallH, 2.6, beamM, 1));
    R.add(wbox(-3.0, wallH - 0.24, 2.1, 3.0, wallH, 2.3, beamM, 1)); // viga mestra na boca do cômodo
    for (const [x0, z0, x1, z1] of [[-3.0, -2.5, 3.0, -2.47], [-3.0, -2.5, -2.97, 2.6], [2.97, -2.5, 3.0, 2.6]]) R.add(wbox(x0, 0, z0, x1, 0.12, z1, darkWood, 1)); // rodapé

    // ---- janela: batente, cruz (desenha a sombra da lua), folhas abertas, cortina de chita, peitoril com vaso e manga
    const frame = lamb({ map: beamHD(), color: "#5f86a8" });
    R.add(wbox(W.x0 - 0.08, W.y0 - 0.06, -2.66, W.x1 + 0.08, W.y0, -2.38, frame, 1));
    R.add(wbox(W.x0 - 0.08, W.y1, -2.66, W.x1 + 0.08, W.y1 + 0.07, -2.48, frame, 1));
    for (const x of [W.x0 - 0.08, W.x1]) R.add(wbox(x, W.y0, -2.66, x + 0.08, W.y1, -2.48, frame, 1));
    const mx = (W.x0 + W.x1) / 2, my = (W.y0 + W.y1) / 2 + 0.08;
    R.add(wbox(mx - 0.025, W.y0, -2.6, mx + 0.025, W.y1, -2.56, frame, 1));
    R.add(wbox(W.x0, my - 0.025, -2.6, W.x1, my + 0.025, -2.56, frame, 1));
    for (const s of [-1, 1]) { // folhas de madeira abertas para dentro
      const g = new THREE.Group(), lw = 0.5, lh = W.y1 - W.y0 - 0.02;
      g.add(wbox(s < 0 ? 0 : -lw, 0, 0, s < 0 ? lw : 0, lh, 0.04, lamb({ map: beamHD(), color: "#4f7ea6" }), 1));
      for (const y of [0.2, 0.5, 0.8]) g.add(wbox(s < 0 ? 0.04 : -lw + 0.04, y, 0.04, s < 0 ? lw - 0.04 : -0.04, y + 0.05, 0.06, frame, 1));
      at(g, s < 0 ? W.x0 : W.x1, W.y0 + 0.01, -2.47, s < 0 ? 1.2 : -1.2); R.add(g);
    }
    const chitaM = lamb({ map: rep(chita(), 1.2, 1.6), side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      const cg = new THREE.PlaneGeometry(0.42, 1.35, 24, 1), pos = cg.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 42) * 0.03);
      cg.computeVertexNormals();
      const c = new THREE.Mesh(cg, chitaM); c.castShadow = c.receiveShadow = true;
      at(c, s < 0 ? W.x0 - 0.3 : W.x1 + 0.3, W.y1 - 0.55, -2.42); R.add(c);
    }
    R.add(wbox(W.x0 - 0.55, W.y1 + 0.1, -2.44, W.x1 + 0.55, W.y1 + 0.13, -2.41, darkWood, 1)); // varão
    { const pot = cyl(0.07, 0.05, 0.12, lamb({ color: "#b5532e" })); at(pot, W.x0 + 0.2, W.y0 + 0.06, -2.5); R.add(pot);
      for (let k = 0; k < 7; k++) { const lf = sph(0.05, lamb({ color: k % 2 ? "#3f8a3a" : "#5aa84a" })); lf.scale.set(0.6, 1.6, 0.4);
        at(lf, W.x0 + 0.2 + Math.cos(k) * 0.05, W.y0 + 0.2 + (k % 3) * 0.03, -2.5 + Math.sin(k) * 0.04, k, 0, Math.cos(k) * 0.5); R.add(lf); }
      const mango = sph(0.055, lamb({ color: "#f2a22a" })); mango.scale.set(1.3, 0.9, 0.9); at(mango, W.x1 - 0.22, W.y0 + 0.05, -2.48); R.add(mango); }
    // lá fora: chão + painel pintado (céu, lua, serra, mata, vizinho)
    R.add(wbox(-8, -0.1, -9, 8, 0, -2.66, lamb({ color: "#2f3a5a" }), 2));
    this.outMat = new THREE.MeshBasicMaterial({ map: nightTex(), toneMapped: false, fog: false });
    this.outside = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), this.outMat); this.outside.position.set(0.9, 3.5, -9); this.outside.layers.set(NOINK); R.add(this.outside);
    // feixe da lua (névoa iluminada) saindo da janela + poeira
    { const d = Room.MOON_DIR, pts: THREE.Vector3[] = [];
      const corners = [[W.x0, W.y0], [W.x1, W.y0], [W.x1, W.y1], [W.x0, W.y1]].map(([x, y]) => new THREE.Vector3(x, y, -2.5));
      for (const c of corners) { const k = c.y / -d.y; pts.push(c, c.clone().addScaledVector(d, k * 0.98)); }
      const P: number[] = [], A: number[] = [];
      const quadF = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, e: THREE.Vector3) => { for (const [v, al] of [[a, 1], [b, 0.15], [c, 0.15], [a, 1], [c, 0.15], [e, 1]] as [THREE.Vector3, number][]) { P.push(v.x, v.y, v.z); A.push(al); } };
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quadF(pts[i * 2], pts[i * 2 + 1], pts[j * 2 + 1], pts[j * 2]); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("alpha", new THREE.Float32BufferAttribute(A, 1));
      const m = new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color("#6f86e8") }, k: { value: 0.16 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: "attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 col; uniform float k; varying float vA; void main(){ gl_FragColor = vec4(col * k * vA, 1.0); }" });
      this.shaft = new THREE.Mesh(g, m); this.shaft.layers.set(NOINK); this.shaft.renderOrder = 5; this.shaft.frustumCulled = false; R.add(this.shaft);
      const dust: number[] = []; let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < 220; i++) { const c = new THREE.Vector3(W.x0 + rnd() * (W.x1 - W.x0), W.y0 + rnd() * (W.y1 - W.y0), -2.5); c.addScaledVector(d, rnd() * (c.y / -d.y)); dust.push(c.x, c.y, c.z); }
      const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dust, 3));
      const dm = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#c8d4ff", size: 0.012, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      dm.layers.set(NOINK); R.add(dm); }

    // ---- cama de madeira (cabeceira na parede da esquerda, encostada no fundo)
    { const frameM = lamb({ map: beamHD(), color: "#8a5232" });
      R.add(wbox(B.x0, 0.28, B.z0, B.x1, 0.4, B.z1, frameM, 1));
      for (const [x, z] of [[B.x0, B.z0], [B.x0, B.z1], [B.x1, B.z0], [B.x1, B.z1]]) { // pés torneados
        const hh = x === B.x0 ? 1.15 : 0.82, prof = [[0.001, 0], [0.04, 0], [0.035, 0.3 * hh], [0.05, 0.42 * hh], [0.03, 0.7 * hh], [0.045, 0.9 * hh], [0.02, 0.97 * hh], [0.001, hh]];
        const post = lathe(prof, frameM, 12); at(post, x + (x === B.x0 ? 0.04 : -0.04), 0, z + (z === B.z0 ? 0.04 : -0.04)); R.add(post);
      }
      R.add(wbox(B.x0 + 0.02, 0.4, B.z0 + 0.06, B.x0 + 0.06, 1.05, B.z1 - 0.06, lamb({ map: beamHD(), color: "#a8643a" }), 1)); // cabeceira
      R.add(wbox(B.x1 - 0.06, 0.4, B.z0 + 0.06, B.x1 - 0.02, 0.72, B.z1 - 0.06, frameM, 1)); // peseira
      R.add(wbox(B.x0 + 0.05, 0.4, B.z0 + 0.03, B.x1 - 0.05, B.top, B.z1 - 0.03, lamb({ color: "#efe6d2" }), 1)); // colchão
      const pw = sph(0.22, lamb({ color: "#f6f0e2" })); pw.scale.set(0.75, 0.3, 1.8); at(pw, B.x0 + 0.27, B.top + 0.04, (B.z0 + B.z1) / 2); R.add(pw); // travesseiro
      // colcha estufada (cobre o corpo do Zé do pé até o peito): caixa com o topo abaulado e abas caídas
      const qg = new THREE.BoxGeometry(1, 1, 1, 24, 2, 12), qp = qg.attributes.position;
      for (let i = 0; i < qp.count; i++) {
        const x = qp.getX(i), y = qp.getY(i), z = qp.getZ(i);
        const puff = Math.cos(z * Math.PI * 0.9) * 0.55 + 0.45, wav = 0.08 * Math.sin(x * 19) * Math.cos(z * 7);
        let ny = y > 0 ? y * (0.5 + 0.9 * puff) + wav * 0.4 : y;
        if (Math.abs(z) > 0.49 && y < 0) ny = y - 0.9 + 0.2 * Math.sin(x * 23);
        qp.setY(i, ny);
      }
      qg.computeVertexNormals();
      const quilt = new THREE.Mesh(qg, lamb({ map: rep(quiltTex(), 1.3, 0.9) })); quilt.castShadow = quilt.receiveShadow = true;
      quilt.scale.set(1.3, 0.2, 1.12); at(quilt, B.x1 - 0.7, B.top + 0.08, (B.z0 + B.z1) / 2); this.quilt = quilt; R.add(quilt);
      const enamel = lamb({ color: "#f2f2ec" });
      const pot = lathe([[0, 0], [0.11, 0.01], [0.12, 0.08], [0.115, 0.15], [0.13, 0.16], [0, 0.16]], enamel); at(pot, B.x1 - 0.35, 0, B.z1 + 0.18); R.add(pot); // penico
      const prim = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.012, 6, 20), lamb({ color: "#2f5f9f" })); at(prim, B.x1 - 0.35, 0.16, B.z1 + 0.18, 0, Math.PI / 2); R.add(prim);
      for (const s of [0, 1]) { const sl = wbox(-0.13, 0, -0.05, 0.13, 0.03, 0.05, lamb({ color: "#7a3a2a" }), 1); at(sl, B.x1 + 0.2 + s * 0.13, 0.015, B.z1 + 0.55 + s * 0.04, 0.3 - s * 0.5); R.add(sl); } // chinelos
    }
    // criado-mudo com vela, copo d'água, terço e livro
    { const nx = -2.62, nz = Room.BED.z1 + 0.3;
      R.add(wbox(nx - 0.2, 0, nz - 0.18, nx + 0.2, 0.5, nz + 0.18, lamb({ map: beamHD(), color: "#9a6038" }), 1));
      R.add(wbox(nx - 0.16, 0.22, nz + 0.18, nx + 0.16, 0.36, nz + 0.19, darkWood, 1));
      R.add(at(sph(0.015, lamb({ color: "#d8b060" })), nx, 0.29, nz + 0.2));
      R.add(at(cyl(0.06, 0.06, 0.012, lamb({ color: "#c9a24a" })), nx + 0.05, 0.506, nz + 0.02));
      R.add(at(cyl(0.018, 0.02, 0.16, lamb({ color: "#f6eed8", emissive: new THREE.Color("#6a4010") })), nx + 0.05, 0.59, nz + 0.02));
      const fl = new Flame(1); at(fl.g, nx + 0.05, 0.69, nz + 0.02); R.add(fl.g); this.flames.push({ fl, light: this.candle, base: 3.2, seed: 1 });
      this.candle.position.set(nx + 0.05, 0.78, nz + 0.05);
      this.candle.castShadow = true; this.candle.shadow.mapSize.set(1024, 1024); this.candle.shadow.bias = -0.004; this.candle.shadow.camera.near = 0.05;
      R.add(this.candle);
      R.add(at(cyl(0.035, 0.03, 0.11, new THREE.MeshPhongMaterial({ color: "#dff2ff", transparent: true, opacity: 0.45, shininess: 120 })), nx - 0.09, 0.555, nz - 0.05));
      const book = wbox(-0.065, 0, -0.07, 0.065, 0.035, 0.07, lamb({ color: "#7a1f1f" }), 1); at(book, nx - 0.08, 0.5175, nz + 0.09, 0.2); R.add(book);
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; R.add(at(sph(0.008, lamb({ color: "#4a2a1a" })), nx - 0.04 + Math.cos(a) * 0.05, 0.505, nz - 0.1 + Math.sin(a) * 0.03)); }
    }
    // oratório com santos numa prateleira; quadros ovais; relógio de pêndulo; calendário na lateral
    { const ox = -1.95, oy = 1.45;
      R.add(wbox(ox - 0.3, oy - 0.04, -2.5, ox + 0.3, oy, -2.25, darkWood, 1));
      const box = new THREE.Group(); at(box, ox, oy, -2.4); R.add(box);
      const caseM = lamb({ map: beamHD(), color: "#5a8ab0" });
      box.add(wbox(-0.2, 0, -0.08, 0.2, 0.42, -0.06, lamb({ map: saintsTex() }), 0.42));
      for (const s of [-1, 1]) box.add(wbox(s * 0.2 - 0.02, 0, -0.08, s * 0.2 + 0.02, 0.42, 0.08, caseM, 1));
      box.add(wbox(-0.22, 0.42, -0.09, 0.22, 0.46, 0.09, caseM, 1));
      const roofG = new THREE.ConeGeometry(0.2, 0.14, 4); roofG.rotateY(Math.PI / 4); const roof = new THREE.Mesh(roofG, caseM); roof.scale.set(1.2, 1, 0.5); roof.position.y = 0.53; box.add(roof);
      const gold = lamb({ color: "#e0c060" });
      box.add(wbox(-0.006, 0.6, -0.006, 0.006, 0.7, 0.006, gold, 1)); box.add(wbox(-0.03, 0.66, -0.006, 0.03, 0.67, 0.006, gold, 1));
      for (let k = 0; k < 3; k++) box.add(at(cyl(0.012, 0.012, 0.05, lamb({ color: ["#e85050", "#f0d040", "#5080e0"][k] }), 8), -0.1 + k * 0.1, 0.025, 0.03)); // florzinhas
      const fl = new Flame(0.6, "#ffb060", 0.35); at(fl.g, 0.13, 0.08, 0.04); box.add(fl.g); this.flames.push({ fl, base: 0, seed: 4 });
      for (const [x, y, s, sc] of [[-1.2, 1.85, 1, 1], [-0.75, 1.7, 2, 0.8], [-2.65, 1.95, 3, 0.75]] as const) R.add(at(plane(0.32 * sc, 0.4 * sc, lamb({ map: portraitTex(s), transparent: true, alphaTest: 0.5 })), x, y, -2.49));
      R.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), lamb({ map: clockFace() })), -0.45, 2.15, -2.48));
      R.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.02, 8, 32), darkWood), -0.45, 2.15, -2.48));
      R.add(wbox(-0.51, 1.62, -2.5, -0.39, 1.96, -2.45, darkWood, 1));
      R.add(at(cyl(0.04, 0.04, 0.01, lamb({ color: "#d8b050" })), -0.45, 1.7, -2.44, 0, Math.PI / 2));
      const handM = lamb({ color: "#1a1410" });
      this.hourHand = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.1).translate(0, 0.045, 0), handM); at(this.hourHand, -0.45, 2.15, -2.465); R.add(this.hourHand);
      this.minHand = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.15).translate(0, 0.068, 0), handM); at(this.minHand, -0.45, 2.15, -2.46); R.add(this.minHand);
      R.add(at(plane(0.26, 0.36, lamb({ map: calendarTex() })), -2.98, 1.6, 0.0, Math.PI / 2));
      { const F = Room.FOLHINHA; this.folhinha = plane(0.42, 0.59, lamb({ map: folhinhaTex(0) })); R.add(at(this.folhinha, F.x, F.y, F.z));
        R.add(at(cyl(0.006, 0.006, 0.02, lamb({ color: "#2a2a2a" }), 6), F.x, F.y + 0.33, F.z + 0.005, 0, Math.PI / 2)); }
    }
    // porta de tábua na parede da esquerda, ferradura, tranca, chapéu de palha no prego
    { const dz0 = 0.45, dz1 = 1.4;
      R.add(wbox(-3.0, 0, dz0, -2.96, 2.05, dz1, lamb({ map: beamHD(), color: "#6a8a5a" }), 0.5));
      for (const y of [0.4, 1.0, 1.6]) R.add(wbox(-2.96, y, dz0 + 0.05, -2.94, y + 0.1, dz1 - 0.05, lamb({ map: beamHD(), color: "#557048" }), 1));
      R.add(wbox(-2.99, 2.05, dz0 - 0.08, -2.93, 2.13, dz1 + 0.08, darkWood, 1));
      for (const z of [dz0 - 0.08, dz1]) R.add(wbox(-2.99, 0, z, -2.93, 2.05, z + 0.08, darkWood, 1));
      R.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16, Math.PI * 1.4), lamb({ color: "#5a5a60" })), -2.93, 1.85, (dz0 + dz1) / 2, Math.PI / 2, 0, Math.PI * 1.2));
      R.add(at(sph(0.025, lamb({ color: "#2a2a2a" })), -2.93, 1.0, dz1 - 0.1));
      const hat = new THREE.Group(), straw = lamb({ color: "#e8c878" });
      hat.add(cyl(0.19, 0.19, 0.01, straw, 24)); hat.add(at(cyl(0.1, 0.11, 0.1, straw, 18), 0, 0.05, 0)); hat.add(at(cyl(0.111, 0.111, 0.025, lamb({ color: "#6a2a1a" }), 18), 0, 0.02, 0));
      at(hat, -2.84, 1.62, 1.75, 0, 0, Math.PI / 2 - 0.25); R.add(hat);
    }
    // fogão a lenha na parede da direita, chaminé, panelas, chaleira, lenha, prateleiras, réstias
    { const fx0 = 2.3, fx1 = 2.98, fz0 = -2.45, fz1 = -0.95, fh = 0.82;
      const brickM = lamb({ map: plaster("fogao", "#e9dcc4", "#b5482e", 0.55) });
      R.add(wbox(fx0, 0, fz0, fx1, fh - 0.04, fz1, brickM, 0.82));
      R.add(wbox(fx0 - 0.03, fh - 0.04, fz0, fx1, fh, fz1, lamb({ color: "#2a2a30" }), 1));
      for (const z of [-2.1, -1.55]) R.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 20), lamb({ color: "#4a4a52" })), 2.62, fh + 0.005, z, 0, Math.PI / 2));
      // boca da fornalha (brasa) virada para a frente do cômodo
      R.add(wbox(fx0 + 0.08, 0.18, fz1 - 0.02, fx0 + 0.44, 0.48, fz1 + 0.005, lamb({ color: "#1a1416" }), 1));
      this.fireGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.2, 0.3), toneMapped: false }));
      at(this.fireGlow, fx0 + 0.26, 0.31, fz1 + 0.01); this.fireGlow.layers.set(NOINK); R.add(this.fireGlow);
      const fl = new Flame(2.2, "#ff8a30", 0.6); at(fl.g, fx0 + 0.26, 0.2, fz1 + 0.04); R.add(fl.g); this.flames.push({ fl, light: this.fire, base: 7, seed: 2 });
      this.fire.position.set(fx0 + 0.26, 0.4, fz1 + 0.35); R.add(this.fire);
      R.add(wbox(fx0 + 0.15, fh, fz0, fx1, wallH, fz0 + 0.4, brickM, 0.82)); // chaminé
      const iron = lamb({ color: "#33333a" }), enamel = lamb({ color: "#e9e4d6" }), enRed = lamb({ color: "#c0392b" }), blueRim = lamb({ color: "#2f5f9f" });
      R.add(at(cyl(0.13, 0.11, 0.16, iron, 18), 2.62, fh + 0.08, -2.1)); R.add(at(cyl(0.135, 0.135, 0.015, iron, 18), 2.62, fh + 0.165, -2.1));
      R.add(at(cyl(0.1, 0.09, 0.14, enRed, 18), 2.6, fh + 0.07, -1.5));
      const kettle = sph(0.1, enamel); kettle.scale.set(1, 0.8, 1); R.add(at(kettle, 2.55, fh + 0.08, -1.2));
      R.add(at(cyl(0.012, 0.02, 0.12, enamel, 8), 2.45, fh + 0.12, -1.2, 0, 0, 0.9));
      const lenha = lamb({ map: beamHD(), color: "#8a6040" });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) R.add(at(cyl(0.05, 0.055, 0.55, lenha, 8), 2.68 + (j % 2) * 0.02, 0.05 + i * 0.09, -0.6 + j * 0.105 + i * 0.05, 0, Math.PI / 2));
      for (const y of [1.45, 1.9]) {
        R.add(wbox(2.72, y - 0.03, -0.9, 2.98, y, 0.6, darkWood, 1));
        for (let k = 0; k < 6; k++) {
          const z = -0.8 + k * 0.25, kind = (k + (y > 1.6 ? 1 : 0)) % 3;
          if (kind === 0) { R.add(at(cyl(0.06, 0.06, 0.18, new THREE.MeshPhongMaterial({ color: ["#f2a23a", "#c03a3a", "#e8d070"][k % 3], shininess: 60 })), 2.85, y + 0.09, z)); R.add(at(cyl(0.063, 0.063, 0.03, lamb({ color: "#c84a3a" })), 2.85, y + 0.195, z)); }
          else if (kind === 1) { R.add(at(cyl(0.045, 0.045, 0.09, enamel), 2.85, y + 0.045, z)); R.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 4, 16), blueRim), 2.85, y + 0.09, z, 0, Math.PI / 2)); }
          else R.add(at(cyl(0.11, 0.11, 0.012, enamel, 24), 2.94, y + 0.11, z, 0, 0, Math.PI / 2 - 0.15));
        }
      }
      for (const [x, z, kind] of [[2.4, -0.4, 0], [2.4, 0.0, 1], [2.4, 0.35, 2]] as const) { // réstias penduradas na viga
        R.add(wbox(x - 0.004, 1.9, z - 0.004, x + 0.004, wallH - 0.2, z + 0.004, lamb({ color: "#8a7050" }), 1));
        for (let k = 0; k < 7; k++) {
          const y = 1.95 + k * 0.08, ox = Math.sin(k * 2.1) * 0.04;
          if (kind === 0) { const b = sph(0.035, lamb({ color: "#f0e8d8" })); b.scale.set(1, 0.85, 1); R.add(at(b, x + ox, y, z)); }
          else if (kind === 1 && k % 2 === 0) { const c = sph(0.04, lamb({ color: "#f2c230" })); c.scale.set(0.8, 2.4, 0.8); R.add(at(c, x + ox, y, z, 0, 0, ox * 6)); }
          else if (kind === 2) { const p = sph(0.018, lamb({ color: "#d42a1a" })); p.scale.set(0.8, 2.2, 0.8); R.add(at(p, x + ox * 1.5, y, z)); }
        }
      }
    }
    // mesa com toalha xadrez, fruteira de mangas, pão na tábua, bule, canecas, lamparina
    { const tw = lamb({ map: beamHD(), color: "#b07848" });
      R.add(wbox(T.x - T.w / 2, T.top - 0.05, T.z - T.d / 2, T.x + T.w / 2, T.top, T.z + T.d / 2, [tw, tw, lamb({ map: rep(checkTex(), 2, 1.3) }), tw, tw, tw], 1));
      for (const s of [-1, 1]) R.add(wbox(T.x - T.w / 2 - 0.01, T.top - 0.22, T.z + s * (T.d / 2) - 0.005, T.x + T.w / 2 + 0.01, T.top - 0.04, T.z + s * (T.d / 2) + 0.005, lamb({ map: rep(checkTex(), 2, 0.4) }), 1));
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R.add(wbox(T.x + x * (T.w / 2 - 0.08) - 0.03, 0, T.z + z * (T.d / 2 - 0.08) - 0.03, T.x + x * (T.w / 2 - 0.08) + 0.03, T.top - 0.05, T.z + z * (T.d / 2 - 0.08) + 0.03, tw, 1));
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), lamb({ color: "#c9733a", side: THREE.DoubleSide })); bowl.castShadow = true; R.add(at(bowl, T.x + 0.25, T.top + 0.13, T.z - 0.1));
      const mangoG = new THREE.SphereGeometry(0.07, 20, 14); const mp = mangoG.attributes.position, mc: number[] = [], cc = new THREE.Color();
      for (let i = 0; i < mp.count; i++) { const k = (mp.getX(i) / 0.07 + 1) / 2, h = (mp.getY(i) / 0.07 + 1) / 2; cc.set("#5aa83a").lerp(new THREE.Color("#ffc42a"), Math.min(1, k * 1.6)).lerp(new THREE.Color("#e8452e"), Math.max(0, h - 0.45) * Math.max(0, k - 0.3) * 2.2); mc.push(cc.r, cc.g, cc.b); }
      mangoG.setAttribute("color", new THREE.Float32BufferAttribute(mc, 3));
      for (const [x, y, z, r] of [[0.2, 0.06, -0.12, 0.3], [0.32, 0.07, -0.05, -0.7], [0.26, 0.1, -0.02, 1.4], [0.18, 0.1, -0.04, 2.2]]) { const m = new THREE.Mesh(mangoG, lamb({ vertexColors: true })); m.scale.set(1.3, 0.95, 0.85); m.castShadow = true; R.add(at(m, T.x + x, T.top + y, T.z + z, r, 0, 0.3)); }
      R.add(wbox(T.x - 0.42, T.top, T.z + 0.04, T.x - 0.1, T.top + 0.02, T.z + 0.26, lamb({ map: beamHD(), color: "#c89a60" }), 1));
      const bread = sph(0.07, lamb({ color: "#d8954a" })); bread.scale.set(1.5, 0.7, 1); R.add(at(bread, T.x - 0.26, T.top + 0.06, T.z + 0.15));
      // a moringa da cozinha (barro, suando), no pratinho, com o copo de alumínio emborcado na boca e um copo d'água do lado
      { const M = Room.MORINGA, clay = lamb({ map: clayTex(), color: "#ffffff" });
        R.add(at(cyl(0.13, 0.11, 0.02, lamb({ color: "#b05a32" }), 24), M.x, M.top + 0.01, M.z));
        const mor = lathe([[0, 0], [0.07, 0], [0.11, 0.04], [0.125, 0.11], [0.115, 0.18], [0.07, 0.24], [0.035, 0.28], [0.032, 0.33], [0.042, 0.345], [0.03, 0.35]], clay, 28);
        R.add(at(mor, M.x, M.top + 0.02, M.z));
        this.cupLid = cyl(0.04, 0.032, 0.07, lamb({ color: "#c8ccd2" }), 16); R.add(at(this.cupLid, M.x, M.top + 0.02 + 0.38, M.z)); // copo emborcado na boca (sai quando o Zé serve a água)
        const wet = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: "#7a5030", transparent: true, opacity: 0.35, shininess: 90, depthWrite: false })); R.add(at(wet, M.x, M.top + 0.022, M.z)); // pratinho molhado
        const dropM = new THREE.MeshBasicMaterial({ map: dropTex(), transparent: true, depthWrite: false }); // gota transparente: brilho em cima, sombra e reflexo embaixo
        for (let k = 0; k < 46; k++) { const a = rnd(k) * TAU, y0 = 0.05 + rnd(k + 9) * 0.17, q = 0.0085 + rnd(k + 3) * 0.006, d = new THREE.Mesh(new THREE.PlaneGeometry(q, q * 1.4), dropM); d.rotation.y = Math.PI / 2 - a; d.renderOrder = 2; d.layers.set(NOINK); R.add(d);
          this.drops.push({ m: d, x: M.x, y0: M.top + 0.02 + y0, a, sp: rnd(k + 5) > 0.7 ? 0.02 + rnd(k) * 0.03 : 0, ph: rnd(k + 7) }); }
        R.add(at(cyl(0.035, 0.03, 0.09, new THREE.MeshPhongMaterial({ color: "#c8ccd2", shininess: 80 }), 16), M.x - 0.2, T.top + 0.045, M.z + 0.08));
      }
      // rádio de válvula na mesa
      { const rg = new THREE.Group(), wood = lamb({ map: beamHD(), color: "#8a5030" });
        rg.add(wbox(-0.15, 0, -0.06, 0.15, 0.17, 0.06, wood, 1));
        const top = cyl(0.06, 0.06, 0.3, wood, 16); top.rotation.z = Math.PI / 2; top.scale.set(1, 1, 1); top.position.set(0, 0.17, 0); rg.add(top);
        const face = plane(0.29, 0.16, lamb({ map: radioTex() })); face.position.set(0, 0.09, 0.061); rg.add(face);
        at(rg, T.x - 0.22, T.top, T.z - 0.12, 0.25); R.add(rg); }
      for (const [x, z] of [[-0.02, 0.22], [0.05, -0.25]]) R.add(at(cyl(0.045, 0.04, 0.09, lamb({ color: "#f0ece0" })), T.x + x, T.top + 0.045, T.z + z));
      R.add(at(cyl(0.045, 0.05, 0.09, lamb({ color: "#9aa0a8" })), T.x - 0.45, T.top + 0.045, T.z - 0.18)); // lamparina de lata
      R.add(at(cyl(0.008, 0.01, 0.05, lamb({ color: "#6a6a70" })), T.x - 0.45, T.top + 0.115, T.z - 0.18));
      const fl = new Flame(0.9); at(fl.g, T.x - 0.45, T.top + 0.15, T.z - 0.18); R.add(fl.g); this.flames.push({ fl, light: this.lamp, base: 2.6, seed: 3 });
      this.lamp.position.set(T.x - 0.45, T.top + 0.25, T.z - 0.12); R.add(this.lamp);
    }
    // cadeiras (a do Zé muda de lugar por plano)
    const chair = () => { const g = new THREE.Group(), cw = lamb({ map: beamHD(), color: "#8a5a34" });
      g.add(wbox(-0.22, 0.42, -0.21, 0.22, 0.46, 0.21, cw, 1));
      g.add(wbox(-0.2, 0.46, -0.19, 0.2, 0.475, 0.19, lamb({ color: "#c8a060" }), 1)); // palhinha
      for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) g.add(wbox(x - 0.022, 0, z - 0.022, x + 0.022, 0.42, z + 0.022, cw, 1));
      for (const x of [-0.19, 0.19]) g.add(wbox(x - 0.022, 0.42, -0.2, x + 0.022, 1.0, -0.16, cw, 1));
      for (const y of [0.68, 0.84, 0.97]) g.add(wbox(-0.2, y, -0.2, 0.2, y + 0.05, -0.17, cw, 1));
      return g; };
    this.chairZe = chair(); R.add(this.chairZe);
    R.add(at(chair(), T.x - 0.85, 0, T.z + 0.05, Math.PI / 2 + 0.2));
    this.chairR = chair(); R.add(at(this.chairR, T.x + 0.85, 0, T.z + 0.05, -Math.PI / 2 - 0.2));
    // tapete trançado, sacos, vassoura, balde, latão de leite, baú com lampião debaixo da janela
    { const rug = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), lamb({ map: rugTex(), transparent: true, alphaTest: 0.3 })); rug.scale.set(1.5, 1, 1); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.9, 0.006, 0.45); rug.receiveShadow = true; R.add(rug);
      const sackM = lamb({ color: "#d8c39a" });
      for (const [x, z, s] of [[2.6, 1.1, 1], [2.75, 1.5, 0.85]]) { const sk = sph(0.22, sackM); sk.scale.set(1, 1.5 * s, 0.9); R.add(at(sk, x, 0.3 * s, z)); R.add(at(cyl(0.05, 0.07, 0.06, lamb({ color: "#a08860" })), x, 0.62 * s, z)); }
      const broom = new THREE.Group(); broom.add(at(cyl(0.012, 0.012, 1.2, lamb({ color: "#a07040" }), 6), 0, 0.75, 0)); const bristle = cyl(0.04, 0.12, 0.3, lamb({ color: "#d8b860" }), 8); bristle.scale.z = 0.35; bristle.position.y = 0.15; broom.add(bristle);
      R.add(at(broom, 2.88, 0, 1.9, 0, 0, 0.12));
      R.add(at(cyl(0.13, 0.1, 0.26, lamb({ color: "#8a9aa8" })), 2.35, 0.13, 1.9));
      R.add(at(lathe([[0, 0], [0.15, 0], [0.16, 0.35], [0.1, 0.45], [0.08, 0.52], [0.09, 0.55], [0, 0.56]], lamb({ color: "#b8c0c8" })), 2.55, 0, 0.75));
      R.add(wbox(0.4, 0, -2.45, 1.5, 0.45, -2.0, lamb({ map: beamHD(), color: "#7a4a2a" }), 0.5));
      for (const x of [0.6, 1.3]) R.add(wbox(x - 0.03, 0.05, -2.0, x + 0.03, 0.44, -1.99, lamb({ color: "#3a3a3a" }), 1));
      const lant = new THREE.Group(); lant.add(at(cyl(0.06, 0.07, 0.03, lamb({ color: "#2a2a2a" })), 0, 0.015, 0)); lant.add(at(cyl(0.055, 0.055, 0.14, new THREE.MeshPhongMaterial({ color: "#ffe8b0", transparent: true, opacity: 0.4 })), 0, 0.1, 0));
      lant.add(at(cyl(0.02, 0.06, 0.05, lamb({ color: "#2a2a2a" })), 0, 0.2, 0)); R.add(at(lant, 0.75, 0.45, -2.25));
    }
    // luzes: a lua é a direcional 0 (a única com sombra direcional; os cartões usam a direção dela)
    this.moon.castShadow = true; this.moon.shadow.mapSize.set(2048, 2048);
    const sc = this.moon.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 30;
    this.moon.shadow.bias = -0.0008; this.moon.shadow.normalBias = 0.02;
    this.moon.target.position.set(0.9, 0, -0.4); this.moon.position.copy(this.moon.target.position).addScaledVector(Room.MOON_DIR, -14);
    R.add(this.moon, this.moon.target, this.hemi);
  }

  setLook(look: Look) {
    this.look = look;
    const night = look === "night";
    this.moon.color.set(night ? "#8fa6ff" : "#ffd8a0"); this.moon.intensity = night ? 2.4 : 7.5;
    this.hemi.color.set(night ? "#4a4f9a" : "#b8c8f0"); this.hemi.groundColor.set(night ? "#3a2440" : "#8a6a5a"); this.hemi.intensity = night ? 1.3 : 2.4;
    this.outMat.map = night ? nightTex() : morningTex(); this.outMat.needsUpdate = true;
    const sm = this.shaft.material as THREE.ShaderMaterial; sm.uniforms.col.value.set(night ? "#6f86e8" : "#ffc878"); sm.uniforms.k.value = night ? 0.16 : 0.22;
    for (const f of this.flames) f.fl.g.visible = night || f.light === this.fire;
    this.candle.visible = this.lamp.visible = night;
  }
  /** mês da folhinha (0 setembro, 1 outubro, 2 novembro) */
  setMonth(m: number) { if (m === this.month) return; this.month = m; (this.folhinha.material as THREE.MeshLambertMaterial).map = folhinhaTex(m); (this.folhinha.material as THREE.MeshLambertMaterial).needsUpdate = true; }
  /** gotinhas na parede da moringa: a maioria parada, algumas escorrendo e recomeçando */
  sweat(t: number) {
    for (const d of this.drops) { const fall = d.sp ? ((t * d.sp + d.ph * 0.15) % 0.15) : 0, y = Math.max(Room.MORINGA.top + 0.03, d.y0 - fall);
      const rr = morR(y - Room.MORINGA.top - 0.02) + 0.003;
      d.m.position.set(d.x + Math.cos(d.a) * rr, y, Room.MORINGA.z + Math.sin(d.a) * rr); }
  }
  /** hora no relógio (0..24, fração = minutos) */
  setClock(h: number) { this.hourHand.rotation.z = -((h % 12) / 12) * TAU; this.minHand.rotation.z = -(h % 1) * TAU; }
  update(t: number, cam: THREE.Camera) {
    for (const f of this.flames) { if (!f.fl.g.visible) continue; const k = f.fl.update(t, cam, f.seed); if (f.light) f.light.intensity = f.base * k * (this.look === "morning" && f.light === this.fire ? 0.25 : 1); }
    (this.fireGlow.material as THREE.MeshBasicMaterial).color.setRGB(3.2 * (0.9 + 0.1 * Math.sin(t * 13)), 1.2, 0.3);
  }
  /** luzes quentes acesas agora (para tingir os bonecos 2D, que não recebem luz pontual) */
  warm(): LightSrc[] {
    const out: LightSrc[] = [];
    for (const l of [this.fire, this.candle, this.lamp]) if (l.visible && l.intensity > 0) out.push({ p: l.getWorldPosition(new THREE.Vector3()), col: l.color, I: l.intensity });
    return out;
  }
}
