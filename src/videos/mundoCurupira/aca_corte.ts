// OS TRÊS CORTES DO MACHADO (agente do acabamento): desenho colado e curvado na superfície do tronco (nada saliente), talho deitado na diagonal,
// contorno preto grosso igual ao dos bonecos, metade de cima no escuro do fundo, metade de baixo em madeira nova, borda rasgada em dentes e lasca pendurada.
// Como segue a curva do tronco, encurta na beirada e some atrás dela: nunca passa da silhueta.
import * as THREE from "three";
import { ARVORE, MARCA, RAIO } from "./trajetos";
import { NOINK, ctex, lamb } from "./cen_mata";

export const A_M = Math.atan2(MARCA[0] - ARVORE[0], MARCA[2] - ARVORE[2]);
/** [y, meia-largura, altura de cima, altura de baixo, tombo em graus (o golpe desce da esquerda para a direita), semente] em metros */
const TALHO: [number, number, number, number, number, number][] = [[1.1, 0.185, 0.068, 0.066, 24, 3], [1.38, 0.165, 0.060, 0.058, 33, 11], [0.82, 0.20, 0.072, 0.070, 17, 23]];
export const CORTE_Y = TALHO.map((t) => t[0]);
const LW = 0.56, LH = 0.42, PX = 1024 / LW; // folha do desenho (m)

/** vala em V: em cima a parede de madeira na sombra, que escurece até o fundo; embaixo a parede clara de madeira nova, com anéis de crescimento; casca rasgada em volta */
const corteTex = (i: number) => ctex("curuCorte" + i, 1024, 768, (g, r) => { g.clearRect(0, 0, 1024, 768); const [, w, hc, hb, tb] = TALHO[i], L = w * PX, C = hc * PX, B = hb * PX, tinta = "#140a08"; g.lineJoin = "round"; g.lineCap = "round"; g.translate(512, 384); g.rotate((tb * Math.PI) / 180);
  const v = () => (r() - 0.5) * 0.10, cima: [number, number][] = [[-1, 0.02], [-0.74, -0.52 + v()], [-0.42 + v(), -0.80], [-0.34 + v(), -0.62], [0.02 + v(), -1], [0.40 + v(), -0.86], [0.46 + v(), -0.62], [0.76, -0.42 + v()], [1, 0]], baixo: [number, number][] = [[1, 0], [0.76 + v(), 0.42], [0.60, 0.44], [0.34 + v(), 0.92], [-0.08 + v(), 1], [-0.16, 0.80], [-0.52 + v(), 0.78], [-0.80, 0.34 + v()], [-1, 0.02]], px = ([x, y]: [number, number]): [number, number] => [x * L, y < 0 ? y * C : y * B];
  const reta = (l: [number, number][]) => { g.beginPath(); l.forEach((q, k) => (k ? g.lineTo(...px(q)) : g.moveTo(...px(q)))); }, boca = () => { reta([...cima, ...baixo]); g.closePath(); };
  // racha na fibra: nas duas pontas do talho e para cima e para baixo no pé da casca
  const racha = (x: number, y: number, a: number, c: number, l: number) => { const k = (a * Math.PI) / 180, dx = Math.cos(k), dy = Math.sin(k); g.beginPath(); g.moveTo(x - dy * l, y + dx * l); g.lineTo(x + dx * c * 0.5 + dy * l * 0.5, y + dy * c * 0.5 + 5); g.lineTo(x + dx * c, y + dy * c); g.lineTo(x + dy * l, y - dx * l); g.closePath(); g.fillStyle = tinta; g.fill(); }; racha(-L * 0.97, 0, 186, 62, 11); racha(L * 0.97, 0, 5, 78, 12); racha(L * 0.40, -C * 0.8, -90 - tb, 66, 9); racha(-L * 0.5, B * 0.74, 90 - tb, 58, 9);
  // tira de casca solta na ponta de baixo e lasca erguida em cima
  const peca = (l: [number, number][], cor: string, luz: string) => { g.beginPath(); l.forEach((q, k) => (k ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.lineWidth = 24; g.strokeStyle = tinta; g.stroke(); g.fillStyle = cor; g.fill(); g.beginPath(); g.moveTo(...l[0]); g.lineTo(...l[1]); g.lineTo(...l[2]); g.closePath(); g.fillStyle = luz; g.fill(); };
  { const x = L * [0.52, 0.44, 0.6][i], y = B * 0.56, c = Math.cos((-tb * Math.PI) / 180), q = Math.sin((-tb * Math.PI) / 180), G = (a: number, b: number): [number, number] => [x + a * c - b * q, y + a * q + b * c], h = [92, 70, 100][i]; peca([G(-22, -10), G(-26, h * 0.5), G(-6, h), G(12, h * 0.62), G(26, h * 0.5), G(24, -14)], "#7c4a22", "#f0bf6c"); }
  boca(); g.lineWidth = 46; g.strokeStyle = tinta; g.stroke(); g.save(); boca(); g.clip();
  { const q = g.createLinearGradient(0, -C, 0, 0); q.addColorStop(0, "#d08c40"); q.addColorStop(0.36, "#c07a34"); q.addColorStop(0.46, "#6a3614"); q.addColorStop(0.7, "#241006"); q.addColorStop(1, "#0e0502"); g.fillStyle = q; g.fillRect(-520, -400, 1040, 800); g.fillStyle = "#140803"; reta([[-0.93, 0.02], [-0.55, -0.34], [-0.1, -0.52], [0.3, -0.48], [0.66, -0.26], [0.94, 0], [0.5, 0.2], [-0.5, 0.2]]); g.closePath(); g.fill(); g.strokeStyle = "#ffdf9c"; g.lineWidth = 8; reta(cima.map(([x, y]) => [x * 0.93, y * 0.86] as [number, number])); g.stroke(); }
  reta([[-1.1, 0.1], [-0.96, 0.02], [-0.5, -0.10], [0, 0.10], [0.5, -0.06], [0.96, 0], [1.1, 0.1], [1.1, 1.4], [-1.1, 1.4]]); g.closePath(); { const q = g.createLinearGradient(0, 0, 0, B); q.addColorStop(0, "#fff0b8"); q.addColorStop(0.55, "#fbd588"); q.addColorStop(1, "#eab05a"); g.fillStyle = q; g.fill(); }
  // anéis: acompanham a beirada de baixo
  g.strokeStyle = "#c07c34"; for (const [k, l] of [[0.74, 9], [0.46, 8]]) { g.lineWidth = l; reta(baixo.map(([x, y]) => [x * (0.42 + 0.55 * k), y * k + 0.05] as [number, number])); g.stroke(); } g.restore();
  // fio claro na quina de baixo da vala
  g.strokeStyle = "#fffbe0"; g.lineWidth = 7; reta([[-0.86, 0.10], [-0.5, 0.02], [0, 0.18], [0.5, 0.05], [0.86, 0.08]]); g.stroke(); });
const folhaG = (i: number, raio: (a: number, y: number) => number, fora: number) => { const g = new THREE.PlaneGeometry(1, 1, 24, 14), p = g.attributes.position, y0 = TALHO[i][0]; for (let j = 0; j < p.count; j++) { const s = p.getX(j) * LW, yy = y0 + p.getY(j) * LH, a = A_M + s / RAIO, R = raio(a, yy) + fora; p.setXYZ(j, ARVORE[0] + Math.sin(a) * R, yy, ARVORE[2] + Math.cos(a) * R); } g.computeVertexNormals(); return g; };

const sombraTex = () => ctex("curuCorteSombra", 256, 192, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 192); g.translate(128, 96); g.rotate(0.46); g.scale(1, 0.5); const q = g.createRadialGradient(0, 0, 20, 0, 0, 112); q.addColorStop(0, "#5a4030"); q.addColorStop(0.55, "#7c6250"); q.addColorStop(1, "#fff"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill(); });

export class Talhos { private l: { o: THREE.Mesh; m: THREE.MeshLambertMaterial }[] = [];
  constructor(G: THREE.Object3D, raio: (a: number, y: number) => number) { const som = new THREE.MeshBasicMaterial({ map: sombraTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true }); TALHO.forEach((_, i) => { const u = corteTex(i), m = lamb({ map: u, alphaTest: 0.5, emissive: "#ffffff", emissiveMap: u, emissiveIntensity: 0.2 }), o = new THREE.Mesh(folhaG(i, raio, 0.010), m), h = new THREE.Mesh(folhaG(i, raio, 0.006), som); o.layers.set(NOINK); o.renderOrder = 0.5; h.layers.set(NOINK); h.renderOrder = 0.4; o.add(h); G.add(o); this.l.push({ o, m }); }); }
  /** n cortes à vista; `brilho` = quanto da madeira nova aparece no escuro; cor e luz = tinta da cena */
  update(n: number, brilho: number, cor: string, luz = cor) { this.l.forEach(({ o, m }, i) => { o.visible = i < n; m.color.set(cor); m.emissive.set(luz); m.emissiveIntensity = brilho; }); }
}

