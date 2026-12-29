// Quem está em cada plano e o que faz. Nada guarda estado: tudo sai de t.
import MOUTH from "./mouth.json";
import { INK, Outfit, Pen } from "../pisa/toon";
import { bicho, Bicho, CALMO, suave } from "../mundoBoi/elenco_bichos";
import { C, Cfg, Lugar, Mais, R_TONHO, R_ZE, Roupa, gente, pose } from "../carpas/elenco_gente";
import { P2, Pose, Rosto, curva, elipse, pisca } from "../mundoSaci/elenco_corpo";
import { FPS, HOUSE, NOITE, Sprite, V3, alto, cl, eo, inclina, mix, ss } from "./contrato";
const M = MOUTH as { f0: number; v: number[] }[];
/** abertura da boca da fala `i` (0 = primeira) no segundo t, entre `de` e `ate` */
const fala = (i: number, t: number, de = -1, ate = 99) => { const f = Math.round(t * FPS) - M[i].f0; return t >= de && t < ate && f >= 0 && f < M[i].v.length ? cl(M[i].v[f]) : 0; };
const doze = (t: number) => Math.floor(t * 12 + 1e-6) / 12, onda = (t: number, hz: number, s = 0) => Math.sin((t * hz + s) * 6.283), k01 = (t: number, a: number, d: number) => eo(cl((t - a) / d));
const olha = (f: Rosto, x: number, y: number): Rosto => ({ ...f, olhar: [x, y] });
const fal = (f: Rosto, v: number): Rosto => v < 0.08 ? f : ({ ...f, b: v < 0.5 ? "o" : "O", bk: 0.75 + 0.4 * v, ba: 0.5 + 0.5 * v });
const passo = (f: number, L = 74): Partial<Pose> => { const q = (h: number): P2 => { const a = (f + h) * 6.283; return [L * Math.cos(a), -34 * Math.max(0, -Math.sin(a))]; }; return { pe: [q(0.5), q(0)], q: [0, 6 - 8 * Math.abs(Math.sin(f * 6.283))] }; };
const PIJ: Outfit = { ...R_TONHO.o, jacket: "#bcdcf4", pants: "#a4c8ea", boots: "#e88aa6", buttons: "#ffffff" }, R_PIJ: Roupa = { ...R_TONHO, nome: "tonhoPijama", o: PIJ };
const R_CIEN: Roupa = { nome: "cientista", sem: 11, tipo: "mulher", saia: 210, o: { jacket: "#f4f6fa", pants: "#4a5a7a", boots: "#6a3a2a", hat: "hair", hair: "#3a2418", skin: "#c98a5e", buttons: "#8a94a8" } };
const pes = (s: number, id: string, R: Roupa) => (t: number, P: Pose, x: Partial<Mais>, c: Cfg): Sprite => gente(id, R, { ...P, lid: Math.max(P.lid, pisca(doze(t) + s, 3) ? 1 : 0) }, x, { sombra: 0.42, sy: 1 + 0.008 * Math.sin(t * 2.6 + s), ...c });
const ze = pes(40, "ze", R_ZE), tonho = pes(17, "tonho", R_TONHO), pijama = pes(23, "tonho", R_PIJ), cien = pes(8, "cien", R_CIEN);
const chao = (x: number, z: number, y = 0): V3 => [x, alto(x, z) + y, z];

// ---------------- boi: pelagem muda por filtro (o contorno preto continua preto)
const TOM = ["none", "saturate(0.22) brightness(1.75)", "saturate(0.75) brightness(0.62)", "saturate(0.85) brightness(1.4)"];
const tinge = (s: Sprite, tom: number): Sprite => !tom ? s : { ...s, key: `${s.key}|tom${tom}`, draw: (p) => { s.draw(p); const g = p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "copy"; g.filter = TOM[tom]; g.drawImage(g.canvas, 0, 0); g.restore(); } };
/** v = velocidade (m/s) para a direita; anda subindo o relevo */
const boi = (id: string, x0: number, z: number, t: number, tom: number, o: { v?: number; t0?: number; b?: Partial<Bicho>; esp?: boolean; un?: number } = {}): Sprite => {
  const v = o.v ?? 0, x = x0 + v * (t - (o.t0 ?? 0)), d = doze(t), s = x0 * 3.7; return tinge(bicho(id, "boi", { ...CALMO, capa: 0, yaw: 40, fase: v ? (((x / 0.95) % 1) + 1) % 1 : -1, rabo: 0.8 * onda(d, 0.5, s), masca: v ? 0 : onda(d, 1.2, s), lid: ((d + s) % 3.1) < 0.12 ? 1 : 0.12, oE: ((d + s) % 2.3) < 0.2 ? -14 : 0, sorri: 0.7, ...o.b }, { pos: chao(x, z), esp: o.esp, un: o.un ?? 0.00135, sombra: 0.7, rotZ: (v ? 0.75 : 0.4) * inclina(x, z) }), tom); };
const boiFrente = (id: string, pos: V3, t: number, tom: number): Sprite => tinge(bicho(id, "boi", { ...CALMO, capa: 0, yaw: 0, sorri: 0.8, cab: [6 * onda(t, 0.9), 9 * onda(t, 1.8)], roll: 3 * onda(t, 0.9) }, { pos: [pos[0], pos[1] + 0.03 * Math.abs(onda(t, 0.9)), pos[2]], frente: true, un: 0.00135, rotZ: 0.03 * onda(t, 0.9) }), tom);

// ---------------- celular
type Tela = "sol" | "chuva";
const quina = (x: number, y: number, w: number, h: number, r: number): P2[] => { const o: P2[] = []; for (const [cx, cy, a0] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
const tela = (p: Pen, x: number, y: number, w: number, h: number, q: Tela, t: number) => {
  const S = quina(x, y, w, h, w * 0.09), g = p.g; p.clip(S, () => {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, q === "sol" ? "#2f9cf0" : "#26345e"); gr.addColorStop(1, q === "sol" ? "#bfe8ff" : "#5a74a8"); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.textAlign = "center"; g.textBaseline = "middle"; const T = (s: string, px: number, yy: number, c = "#ffffff") => { g.font = `900 ${px * w}px NunitoBlack, DejaVu Sans, sans-serif`; g.fillStyle = c; g.fillText(s, x + w / 2, y + yy * h); };
    if (q === "sol") { const cx = x + w / 2, cy = y + h * 0.27, R = w * 0.19; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + t * 0.6; p.stroke([[cx + Math.cos(a) * R * 1.3, cy + Math.sin(a) * R * 1.3], [cx + Math.cos(a) * R * 1.72, cy + Math.sin(a) * R * 1.72]], w * 0.05, "#ffd21e"); } p.poly(elipse(cx, cy, R, R), "#ffd21e", 0); T("0%", 0.34, 0.6); T("DE CHUVA", 0.15, 0.74); }
    else { const cx = x + w / 2, cy = y + h * 0.22; for (let i = 0; i < 9; i++) { const f = (rn(i) + t * 1.1) % 1, xx = cx - w * 0.28 + (i % 5) * w * 0.14, yy = cy + w * 0.12 + f * w * 0.34; p.stroke([[xx, yy], [xx - w * 0.02, yy + w * 0.08]], w * 0.028, "#8fd0ff"); } for (const [dx, dy, R] of [[-0.2, 0.04, 0.14], [0, -0.05, 0.19], [0.2, 0.03, 0.15]]) p.poly(elipse(cx + dx * w, cy + dy * w, R * w, R * w), "#eef4ff", 0); g.fillStyle = "#eef4ff"; g.fillRect(cx - 0.2 * w, cy, 0.4 * w, 0.18 * w); T("POSSIBILIDADE", 0.108, 0.58); T("DE CHUVA", 0.19, 0.7); }
  }); };
const rn = (i: number) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
/** celular na mão, visto por quem segura (700 x 1100, meio do aparelho em 350, 470) */
const celular = (q: Tela, t: number, manga: string, e: Partial<Sprite> & { pos: V3 }): Sprite => { const tt = Math.round(t * 10) / 10; return { id: "celular", key: `${q}|${tt}|${manga}`, w: 700, h: 1100, pe: [350, 470], un: 0.00062, sombra: 0, ...e, draw: (p) => {
  const PL = "#e9b48c"; p.poly(suave([[250, 1110], [230, 960], [180, 880], [170, 760], [540, 760], [560, 880], [500, 960], [480, 1110]]), PL, 12); p.poly([[215, 1040], [515, 1040], [530, 1120], [200, 1120]], manga, 12);
  p.poly(quina(130, 40, 440, 850, 54), "#23202c", 12); p.poly(quina(142, 52, 416, 826, 46), null, 5); tela(p, 158, 78, 384, 776, q, tt); p.poly(quina(300, 92, 100, 22, 10), "#23202c", 0);
  for (let i = 0; i < 4; i++) p.poly(suave([[632, 470 + i * 92], [596, 462 + i * 92], [560, 476 + i * 92], [550, 506 + i * 92], [566, 534 + i * 92], [622, 540 + i * 92], [648, 510 + i * 92]]), PL, 10);
  p.poly(suave([[66, 830], [54, 700], [76, 610], [104, 560], [146, 552], [160, 590], [138, 650], [146, 720], [186, 800], [150, 880]]), PL, 11); p.arc(134, 586, 20, 24, 200, 330, 5, "#c98a62");
} }; };
/** celular pequeno na mão do boneco */
const celMao = (q: Tela, dx = 0, dy = -46, rot = 0.1) => (H: "E" | "D" | "meio") => (p: Pen, L: Lugar) => { const c: P2 = H === "meio" ? [(L.E[0] + L.D[0]) / 2, (L.E[1] + L.D[1]) / 2] : L[H], g = p.g; g.save(); g.translate(c[0] + dx, c[1] + dy); g.rotate(rot); p.poly(quina(-38, -70, 76, 140, 14), "#23202c", 8); tela(p, -29, -58, 58, 116, q, 0); g.restore(); };
/** guarda-chuva preso na mão direita */
const guarda = (p: Pen, L: Lugar) => { const [x, y] = L.D, top: P2 = [x - 60, y - 520]; p.stroke([[x + 4, y + 46], [x, y], [top[0], top[1]]], 17); p.stroke([[x + 4, y + 46], [x, y], [top[0], top[1]]], 8, "#c89a5c"); const a = 400, Y = top[1] + 150, D: P2[] = [...curva([top[0] - a, Y], [top[0] - a * 0.7, top[1] - 90], [top[0], top[1] - 24], 12), ...curva([top[0], top[1] - 24], [top[0] + a * 0.7, top[1] - 90], [top[0] + a, Y], 12)]; for (let i = 3; i >= 0; i--) { const x1 = top[0] - a + (i * a) / 2; D.push(...curva([x1 + a / 2, Y], [x1 + a / 4, Y - 46], [x1, Y], 6)); } p.poly(D, "#c8382e", 12); p.clip(D, () => { p.poly([[top[0] - a / 2, Y], [top[0] - a * 0.3, top[1] - 40], [top[0], top[1] - 30], [top[0], Y]], "#e8604a", 0); p.poly([[top[0] + a / 2, Y], [top[0] + a * 0.34, top[1] - 30], [top[0] + a * 1.1, top[1] - 60], [top[0] + a * 1.1, Y]], "#a02a28", 0); }); p.poly(D, null, 12); for (const i of [-1, 0, 1]) p.stroke(curva([top[0], top[1] - 24], [top[0] + i * a * 0.42, top[1] + 10], [top[0] + (i * a) / 2, Y], 10), 5); };
/** bolinhas do pijama no peito, por baixo dos braços */
const bolinhas = (p: Pen, L: Lugar) => { const x = L.cab[0], y = L.queixo; for (const [a, b] of [[-62, 60], [58, 74], [-78, 130], [74, 146], [-46, 178], [42, 200], [-84, 214]]) p.dot(x + a, y + b, 11, "#ffffff"); };

// ---------------- lugares fixos
const CE: V3 = [-1.1, 0.42, -1.12]; // Tonho trepado na ripa de baixo, atrás da cerca
const TE: V3 = [HOUSE[0], 3.06, HOUSE[2] + 0.34]; // no telhado
const noTelhado = (t: number, f: Rosto, d: Partial<Pose>, x: Partial<Mais> = {}, g: Cfg["g"] = {}) => pijama(t, pose({ f, q: [0, 74], pe: [[-34, 0], [34, 0]], mE: [44, 78], mD: [-40, 104], fE: true, fD: true, ...d }), { hE: "punho", hD: "punho", ...x }, { pos: TE, larg: 900, sombra: 0, tag: "pij", g: { meio: bolinhas, ...g } });
const manada = (t: number): Sprite[] => [boi("b1", 12.5, -4.2, t, 0, { esp: true }), boi("b2", 9.4, -4.4, t, 3), boi("b3", 13.6, -5.4, t, 3, { esp: true })];
const zeAlto = (t: number, f: Rosto, d: Partial<Pose> = {}, x: Partial<Mais> = {}) => t < NOITE ? ze(t, pose({ f, ...d }), x, { pos: chao(10.95, -3), larg: 860 }) : ze(t, pose({ f, mD: [150, 60], fD: true, ...d }), { hD: "segura", ...x }, { pos: chao(10.95, -3), larg: 1180, topo: 420, tag: "guarda", g: { naD: guarda } });
const tocando = (t: number, x: number, z = -2.5): Sprite => { const a = onda(t, 1.5); return ze(t, pose({ ...passo(x / 0.8), f: olha(C.sabe, 0.8, 0), vira: 0.7, tr: 7, mE: [-112 - 30 * a, 180], mD: [176 + 14 * a, -30 - 40 * a], fD: true }), { hD: "aberta" }, { pos: chao(x, z), larg: 860, rotZ: 0.12 }); };

export const cena = (pl: string, t: number): Sprite[] => {
  const d = doze(t);
  switch (pl) {
    case "s01": { const v = 0.62, a = t; return [celular("sol", t, "#3d6fb0", { pos: [5.94 + 0.235 * t + 0.01 * onda(t, 0.4), 2.63 + 0.015 * onda(t, 0.55) + 0.068 * t, 2.9 - 0.17 * t], rotZ: 0.06 + 0.02 * onda(t, 0.5) }), tocando(t, 7.0 + v * a), boi("b1", 8.6, -2.95, t, 1, { v }), boi("b2", 7.9, -6.2, t, 0, { v }), boi("b3", 10.4, -4.9, t, 3, { v })]; }
    case "s02": { const v = 0.75; return [tocando(t, 6.45 + v * (t - 2.3)), boi("b1", 8.5, -2.75, t, 1, { v, t0: 2.3 }), boi("b2", 7.4, -4.3, t, 0, { v, t0: 2.3 })]; }
    case "s03": { const v = 0.8, o = { v, t0: 3.6 }; return [boi("b1", 0.4, -2.6, t, 1, o), boi("b2", 2.4, -3.1, t, 0, o), boi("b3", -1.9, -3.2, t, 3, o), boi("b4", 4.4, -2.7, t, 2, o), tocando(t, -3.3 + v * (t - 3.6), -2.4)]; }
    case "s04": { const h = Math.abs(onda(d, 2.6)); return [tonho(t, pose({ f: h > 0.5 ? C.gargalha : C.semAr, cb: -7 + 7 * h, q: [0, -8 * h], tr: 3 * onda(d, 1.3), mE: [-66, 128 + 8 * h], mD: [150 + 10 * h, -30 - 20 * h], fE: true, fD: true }), { hD: "aponta" }, { pos: CE, larg: 900, sombra: 0 })]; }
    case "s05": { const k = ss(cl((t - 6.45) / 0.45)) * (1 - ss(cl((t - 7.1) / 0.35))), w = onda(d, 3.2); return [tonho(t, pose({ f: d < 6.5 ? C.gargalha : d < 7.2 ? C.berro : C.limpa, cb: -8 * k, mE: [mix(-66, -200, k), mix(128, -40 + 90 * w, k)], mD: [mix(120, 210, k), mix(160, -40 - 90 * w, k)], pe: [[0, 0], [70 * k, -60 * k]], fE: true, fD: true, hat: [0, -26 * k, 6 * k] }), { hE: k > 0.3 ? "aberta" : "punho", hD: "aberta" }, { pos: CE, larg: 960, topo: 120, sombra: 0, rotZ: 0.42 * k })]; }
    case "s06": case "s07": { const v = fala(3, t), k = k01(d, 7.55, 0.25), l = pl === "s07" ? 1 : 0; return [tonho(t, pose({ f: olha(fal(C.deboche, v), 0.3, -0.9), cb: -6, tr: -3 * k, mE: [mix(-120, -150, l), mix(200, -170, l)], mD: [mix(130, 128, k), mix(150, -232 + 8 * onda(d, 2), k)], fD: true, fE: l > 0 }), { hD: l ? "aberta" : "aponta", hE: l ? "aberta" : "punho" }, { pos: CE, larg: 960, topo: 160, sombra: 0 })]; }
    case "s08": { const v = fala(3, t), k = k01(d, 10.5, 0.25); return [tonho(t, pose({ f: olha(fal(C.deboche, v), 0.8, 0.5 * k), vira: 0.6, tr: 7 * k, cb: 3, mE: [-70, 130], mD: [mix(120, 196, k), mix(170, 214, k)], fD: true, fE: true }), { hD: "aponta" }, { pos: CE, larg: 960, sombra: 0 }), ze(t, pose({ f: olha(d < 10.9 ? C.manso : C.ue, d < 10.9 ? -0.7 : -0.2, d < 10.9 ? 0 : 0.95), vira: -0.4, cb: d < 10.9 ? 0 : 7, pe: [[0, 0], [0, 0]], mE: [-120, 200], mD: [118, 200] }), {}, { pos: chao(0.35, -0.35), larg: 800 })]; }
    case "s09": { const k = k01(d, 12.15, 0.28); return [ze(t, pose({ f: olha(d < 12.2 ? C.sabe : C.sereno, 0.4 * k, 0.9 * k), vira: 0.3, cb: 7 * k, tr: 5 * k, mE: [-120, 200], mD: [mix(118, 214, k), mix(204, 128, k) + 6 * onda(d, 2) * k], fD: true }), { hD: "aponta", gD: 48 }, { pos: chao(0.35, -0.35), larg: 900 })]; }
    case "s12": { const v = fala(5, t, 17.7, 19.3), b = Math.abs(onda(d, 1.4)); return [tonho(t, pose({ f: olha(fal(C.manso, v), 0.6, 0.4), cb: 5 * onda(d, 0.7), q: [0, -10 * b], mE: [-196, 52 - 16 * b], mD: [196, 52 - 16 * b] }), { hE: "aberta", hD: "aberta" }, { pos: CE, larg: 960, sombra: 0 })]; }
    case "s13": { const k = k01(d, 19.5, 0.3); return [tonho(t, pose({ f: C.deboche, vira: 0.6, cb: -4, mE: [-66, 124], mD: [74, 120], fE: true, fD: true }), {}, { pos: CE, larg: 900, sombra: 0 }), ze(t, pose({ f: olha(C.sereno, 0.2, 0.9), cb: 6 - 9 * k, mE: [-120, 204], mD: [118, 204] }), {}, { pos: chao(0.35, -0.35), larg: 800 })]; }
    case "s17": { const k = ss(cl((t - 27.25) / 0.75)), ab = k01(d, 26.95, 0.25), z = -4.6 + 2.0 * Math.max(0, t - 26.6); return [ze(t, pose({ f: olha(C.sabe, 0.7, 0.1), vira: 0.5, tr: 4 * ab, mE: [-118, 200], mD: [mix(118, 172 - 60 * k, ab), mix(204, 118, ab)], fD: true }), { hD: "segura" }, { pos: [0.72, 0, -0.42], larg: 860 }), boiFrente("b1", [2.25, 0, Math.min(z, -1.35)], t, 1), boiFrente("b2", [2.0, 0, -5.6 + 1.0 * (t - 26)], t + 0.4, 0)]; }
    case "s18": { const o = { v: 0.75, t0: 28.05 }; return [boi("b1", 9.4, -2.6, t, 1, o), boi("b2", 7.2, -3.0, t, 0, o), boi("b3", 5.0, -2.5, t, 3, o), boi("b4", 11.6, -3.0, t, 2, o), tocando(t, 6.9 + 0.75 * (t - 28.05), -1.35)]; }
    case "s19": { const v = fala(8, t, 30, 32.3), b = 14 * Math.abs(onda(d, 2)); return [tonho(t, pose({ f: fal(d < 31.45 ? C.berro : C.orgulho, v), cb: 4 * onda(d, 0.9), mE: [mix(-120, -96, k01(d, 31.4, 0.2)), 130], mD: [mix(150, 166, k01(d, 30.6, 0.2)), 212 - b], cE: -1, fD: true }), { hD: "aponta" }, { pos: [-3.35, 0, -3.0], larg: 900 })]; }
    case "s20": { const v = fala(8, t, 31.7, 32.3); return [tonho(t, pose({ f: olha(fal(C.orgulho, v), 0.6, -0.2), mE: [-150, 40], mD: [150, -60 + 16 * onda(d, 2)], fD: true }), { hE: "aberta", hD: "aberta" }, { pos: [-5.7, 0, -2.6], larg: 900 }), boi("b1", 9.2, -2.6, t, 1, { v: 0.4, t0: 31.75 }), boi("b2", 11.4, -3.2, t, 0, { v: 0.4, t0: 31.75 }), boi("b3", 7.0, -3.2, t, 3, { v: 0.4, t0: 31.75 }), tocando(t, 7.6 + 0.4 * (t - 31.75), -1.6)]; }
    case "s21": { const k = k01(d, 34.7, 0.4); return [zeAlto(t, olha(C.sabe, 0.7 - 1.1 * k, -0.5 - 0.4 * k), { cb: -5 * k, vira: 0.3 - 0.6 * k, mE: [-118, 204], mD: [mix(118, 84, k), mix(204, -60, k)], fD: true }, { hD: "aponta" }), ...manada(t).slice(0, 2)]; }
    case "s22": case "s23": { const k = k01(d, 36.95, 0.5); return [ze(t, pose({ f: olha(k > 0.5 ? C.uau : C.sereno, -0.75, 0.6 - 0.9 * k), vira: -0.4, cb: 5 - 6 * k, mE: [mix(-120, -170, k), mix(196, 40, k)], mD: [118, 204] }), { hE: "aberta" }, { pos: chao(1.13, -0.4), larg: 860 })]; }
    case "s25": return [tonho(t, pose({ f: { ...olha(C.calmo, 0, 0), b: "smile" }, cb: 5 * onda(d, 0.5), q: [0, 4 * onda(d, 1)], mE: [-54, 118], mD: [mix(96, 70, 0.5 + 0.5 * onda(d, 0.8)), 60], cE: -1, fD: true, fE: true }), { hD: "segura" }, { pos: [-3.35, 0, -3.0], larg: 860, tag: "cel", g: { naD: celMao("sol", 6, -40)("D") } })];
    case "s27": { const k = k01(d, 43.3, 0.4); return [cien(t, pose({ f: olha(C.sereno, 0.4 * k, 0.6), cb: 4 * k, mE: [-150, 120], mD: [mix(140, 176, k), mix(130, 40, k)], fD: true }), { hE: "aberta", hD: "aponta", gD: 30 }, { pos: [0, 0.3, -0.85], larg: 860 })]; }
    case "s28": return [];
    case "s30": { const k = k01(d, 48.0, 0.3); return [cien(t, pose({ f: olha(k > 0.5 ? C.uau : C.mira, 0.5, 0.8), cb: 4, mE: [mix(-130, -170, k), mix(150, 20, k)], mD: [mix(130, 170, k), mix(150, 20, k)] }), { hE: "aberta", hD: "aberta" }, { pos: [0, 0.3, -0.85], larg: 860 })]; }
    case "s34": return [];
    case "s35": return [zeAlto(t, olha(C.contente, 0.3, 0), { mE: [-140, 110], cb: 4 * onda(d, 0.8) }, { hE: "aberta" }), ...manada(t)];
    case "s36": { const w = onda(d, 1.6); return [noTelhado(t, olha(C.desespero, -0.4, 0.8), { cb: 5 * w, tr: 3 * onda(d, 3) }, {}, { meio: (p, L) => { bolinhas(p, L); celMao("sol", 0, -30, 0.2)("meio")(p, L); } })]; }
    case "s37": return [noTelhado(t, olha(C.gelou, 0.7 * Math.sign(onda(d, 0.6)), 0.6), { cb: 4 * onda(d, 5), tr: 2 * onda(d, 6) }, {}, { meio: (p, L) => { bolinhas(p, L); celMao("sol", 0, -30, 0.2)("meio")(p, L); } })];
    case "s38": { const a = onda(d, 0.9); return [noTelhado(t, olha(C.desespero, -0.2 * a, -0.4), { cb: 9 + 4 * a, tr: 4 * a, mE: [54, 66], mD: [-50, 96] }, {}, { meio: (p, L) => { bolinhas(p, L); celMao("sol", 0, -34, 0.15)("meio")(p, L); } })]; }
    case "s39": { const k = k01(d, 60.75, 0.35); return [noTelhado(t, olha(k > 0.5 ? C.queixoCaido : C.ue, 0.35 * k, 0.75 * k), { cb: 6 * k, mE: [-120, 170], mD: [mix(-40, 52, k), mix(104, 62, k)], fE: false }, { hD: "segura" }, { naD: celMao("chuva", 4, -44, -0.1)("D") })]; }
    case "s40": { const k = ss(cl((t - 61.7) / 0.3)); return [{ ...noTelhado(t, olha(d < 62.7 ? C.ue : C.murcha2, 0, 0.9), { cb: 3, mE: [-130, 170], mD: [130, 170], q: [0, 24], pe: [[-12, 0], [12, 0]], fE: false, fD: false }), pos: [TE[0] + 0.2, TE[1], TE[2]] as V3 }, celular("chuva", t, PIJ.jacket, { pos: [-4.71 + 0.01 * onda(t, 1.2), 4.25 - 0.25 * (1 - k), -3.5], rotZ: -0.05 + 0.02 * onda(t, 0.9), un: 0.00043 })]; }
    case "s41": { const k = k01(d, 64.75, 0.3); return [zeAlto(t, olha(k > 0.5 ? C.pisca : C.sabe, 0, 0), { cb: -4 + 9 * k, mE: [mix(-130, -150, k), mix(180, 60, k)] }, { hE: "aberta" }), boi("b1", 12.15, -5.0, t, 0, { esp: true })]; }
    case "s42": { const a = onda(d, 1.8); return [noTelhado(t, olha(C.berro, 0.8, 0), { cb: 4 * a, vira: 0.5, mE: [54, 70], mD: [170, -90 + 50 * a], fE: true, fD: true }, { hD: "aberta" }, { frente: undefined }), { ...zeAlto(t, C.contente, { mE: [-150, -60 + 30 * onda(d, 1.4)], fE: true }, { hE: "aberta" }), }, ...manada(t)]; }
    default: return [];
  }
};
void INK;
