// ATUAÇÃO DOS PEIXES, plano por plano, no segundo t. A boca de cada peixe fica no ponto combinado em trajetos.ts; o corpo sai dela para trás.
import { Sprite, V3 } from "./contrato";
import { DUR, PUXOES, T, cabecuda, feixe, focinho, prateada } from "./trajetos";
import { CABECUDA, CAPIM, COMUM, PRATEADA, Peixe } from "./elenco_peixe";
import { CAPIM_COR, folha as folhinha, folhaNaBoca, minhoca, pulga, sapo } from "./elenco_coisas";
import { curva } from "../mundoSaci/elenco_corpo";
import { CfgPeixe, carpa, cl, daBoca, eo, mix, mola, onda, pulso, ramp, ss } from "./elenco_util";

export type Lista = Record<string, (t: number, u: number) => Sprite[]>;
const UN = 0.0013, graus = (d: number) => (d * Math.PI) / 180;
/** batida das nadadeiras do peito */
const rema = (t: number, hz = 0.9, s = 0) => 0.55 * onda(t, hz, s);
/** um cartão da carpa-capim com uma folha presa na boca. `longe` = ponta de fora da folha, no mundo */
const comFolha = (id: string, S: Partial<Peixe>, c: CfgPeixe, f: { longe: V3; estica?: number; w?: number; cor?: number; ond?: number; dentro?: number } | null): Sprite => {
  if (!f) return carpa(id, CAPIM, S, c);
  const l = daBoca(f.longe, c.pos, c.un, c.rotZ ?? 0).map((v) => Math.round(v / 5) * 5) as [number, number], e = Math.round((f.estica ?? 0) * 8) / 8, o = Math.round((f.ond ?? 0) * 8) / 8;
  return carpa(id, CAPIM, S, { ...c, tag: `f${l}|${e}|${o}|${f.cor ?? 1}|${f.w ?? 30}|${f.dentro ?? 46}`, ex: { naBoca: (p, m) => folhaNaBoca(p, m, l, { estica: e, w: f.w ?? 30, cor: CAPIM_COR[f.cor ?? 1], ond: o, dentro: f.dentro }) } });
};
/** puxão: 0 antes, 1 na hora, balança e morre */
const puxa = (t: number, p: number, m = 6, w = 19) => (t < p ? 0 : t < p + 0.05 ? (t - p) / 0.05 : Math.exp(-(t - p - 0.05) * m) * Math.cos((t - p - 0.05) * w));
/** abre a boca ANTES do puxão e fecha nele */
const abocanha = (t: number, p: number, a = 0.2) => (t < p - a || t > p ? 0 : t < p - 0.06 ? ss((t - p + a) / (a - 0.06)) : 1 - ss((t - p + 0.06) / 0.06));
const mast = (t: number, hz = 3.4) => Math.sin(t * hz * 6.283);

// ---------------- s01 e fim do s28: a mesma função. w = segundos contados do 1º quadro do vídeo (no s28 é negativo)
const E01: [number, number, number, number] = [1090, 330, 420, 330];
const capim01 = (w: number, t: number): Sprite[] => {
  const F = feixe(t)!.pos, chega = ss(cl((w + 1.72) / 1.36)), sobra = 0.05 * pulso(w, -0.36, 0.1, 6);
  const j1 = puxa(w, 0.35), j2 = puxa(w, 0.95, 5), J = 0.9 * j1 + 1.15 * j2, pre = ramp(w, 0.2, 0.33) * (w < 0.35 ? 1 : 0) + ramp(w, 0.76, 0.93) * (w < 0.95 ? 1 : 0), firme = w > -0.12 && w < 0.95;
  const sobe = chega * chega, pos: V3 = [mix(-1.75, 0.1, chega) + sobra * 0.6 + 0.025 * pre - 0.085 * J, mix(-0.62, -0.3, sobe) + sobra + 0.02 * pre - 0.07 * J + 0.008 * onda(w, 0.8), -0.85], rot = graus(mix(4, 21, chega) + 9 * Math.sin(Math.PI * chega) - 7 * J + 2 * pre + 1.2 * onda(w, 0.6));
  const come = cl((w - 1.0) / 0.46), ab = w < -0.12 ? 0.85 * abocanha(w, -0.12, 0.3) : w < 0.95 ? 0.16 + 0.1 * pre : 0.18 * (1 - ramp(w, 1.4, 1.46)) + (come > 0 && come < 1 ? 0.08 * (1 + mast(w, 5)) : 0), forca = Math.max(pre, w > 0.35 && w < 0.6 ? 0.8 : 0, w > 0.95 && w < 1.1 ? 1 : 0);
  const S: Partial<Peixe> = { yaw: 22, fase: w * 1.2 - 0.9 * (1 - chega), amp: 0.95 + 0.35 * (1 - chega), peito: rema(w, 1.2) + 0.4 * J, ab, sorri: w < 0.95 ? 0.5 : 0.9, boch: 0.15 + 0.7 * come, bico: come > 0 && come < 1 ? 0.45 : 0, sob: forca > 0.4 ? [9, -5] : [0, 0], lid: 0.05 + 0.24 * forca, esb: w < -0.15 && w > -0.7 ? 0.5 : 0, olhar: w > 1.12 ? [0.1, 0.05] : [0.75, -0.55], feliz: ramp(w, 1.3, 1.42) * 0.5 };
  // a folha: presa no feixe até o 2º puxão; depois vai inteira com a boca e some para dentro
  let folha: Parameters<typeof comFolha>[3] = null; const raiz: V3 = [F[0] - 0.14, F[1] - 0.05, F[2]];
  if (w >= -0.14 && w < 0.95) folha = { longe: raiz, estica: cl(0.25 + 0.75 * pre + 0.9 * j1), ond: w * 0.9 };
  else if (w >= 0.95 && come < 1) { const k = 1 - come, a = graus(mix(62, 8, eo((w - 0.95) / 0.4)) + 10 * mast(w, 2.6)), L = 0.31 * k; folha = { longe: [pos[0] + Math.cos(a) * L, pos[1] + Math.sin(a) * L, pos[2]], estica: 0.35, ond: w * 1.6 }; }
  return [comFolha("capim", S, { pos, un: UN, rotZ: rot, em: E01 }, folha)];
};
const s01 = (t: number) => capim01(t, t), s28 = (t: number) => capim01(t - DUR, t);

// s02 (1,5–3,1), sempre DE LADO: suga a folha comprida feito macarrão até 2,2 e sobra um pedacinho no canto da boca; em 2,30 o olho vira para
// a câmera e a sobrancelha sobe; mastiga de bochecha cheia desde 2,48 e pisca para quem assiste em 2,72
const s02 = (t: number): Sprite[] => {
  const F = feixe(t)!.pos, j = puxa(t, 1.58, 7), k = cl((t - 1.62) / 0.58), come = 0.12 * Math.sin(k * 25) * k * (1 - k) * 2 + k, nota = mola(ramp(t, 2.3, 2.46)), some = pulso(t, 2.2, 0.04, 8), chupa = k > 0 && k < 1 ? 0.5 + 0.5 * Math.sin(k * 25) : 0, m = ramp(t, 2.46, 2.54), pi = t > 2.72 && t < 2.9 ? 1 : 0, eng = pulso(t, 2.72, 0.06, 7), mz = m * mast(t, 2.3);
  const pos: V3 = [0.17 - 0.035 * j + 0.02 * some + 0.105 * nota, -0.36 - 0.035 * j + 0.025 * some - 0.012 * chupa + 0.006 * onda(t, 0.8) + 0.02 * eng - 0.012 * nota, -0.8], rot = graus(12 - 5 * j + 5 * some - 3 * nota + 1.4 * mz - 3 * eng);
  const S: Partial<Peixe> = {
    yaw: 27, persp: 0.2, fase: t * 1.1, amp: 0.8, peito: rema(t, 1.1) - 0.5 * eng, bico: t < 2.24 ? 0.55 + 0.45 * chupa : 0, ab: t < 1.58 ? 0.2 : k < 1 ? 0.16 + 0.08 * chupa : 0, masca: mz * 0.9,
    boch: 0.1 + 0.4 * k + 0.12 * mz, sorri: mix(0.2, 0.8, ramp(t, 2.3, 2.44)), feliz: some > 0.25 && t < 2.32 ? 0.9 : 0, pisco: pi, esb: t > 1.6 && t < 2.2 ? 0.35 : 0.5 * nota, lid: t < 1.6 ? 0.22 : 0.02, sob: t < 1.62 ? [8, -4] : [0, 0], arco: t < 2.3 ? 0 : nota + 0.35 * eng, olhar: t < 2.2 ? [0.55, -0.6 + 0.5 * k] : [mix(0.55, 0.0, nota), mix(-0.1, 0.02, nota)], cora: 0.4 * ramp(t, 2.36, 2.56),
  };
  let folha: Parameters<typeof comFolha>[3] = null;
  if (t < 1.58) folha = { longe: [F[0] - 0.05, F[1] - 0.05, F[2]], estica: 0.9, w: 34 };
  else if (k < 1) { const L = mix(0.44, 0.14, come), a = graus(mix(82, 50, eo((t - 1.58) / 0.3)) + 15 * Math.sin(k * 21) * (0.4 + k)); folha = { longe: [pos[0] + 0.05 + Math.cos(a) * L, pos[1] + Math.sin(a) * L, pos[2]], estica: 0.15, w: mix(34, 26, k), ond: t * 2.3 }; }
  const c: CfgPeixe = { pos, un: 0.00158, rotZ: rot, em: [640, 340, 420, 330] }; if (folha) return [comFolha("capim", S, c, folha)];
  // o pedacinho que ficou para fora: duas pontas de capim, que balançam com a mastigada
  const g = Math.round((8 * mz + 14 * eng) / 3) * 3, ab = Math.round(ramp(t, 2.18, 2.4) * 8) / 8;
  return [carpa("capim", CAPIM, S, { ...c, tag: `pt${g}|${ab}`, ex: { naBoca: (p, m) => { for (const [d, L1, w, cor] of [[-14, 86, 19, 2], [10, 122, 22, 1]] as const) { const a = graus(mix(-50, d, ab) - g), L = mix(88, L1, ab), x = m.c[0] - 16, y = m.c[1]; folhinha(p, curva([x, y], [x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55 - 9], [x + Math.cos(a) * L, y + Math.sin(a) * L + L * 0.22 * ab], 10), w, CAPIM_COR[cor], 6); } } } })];
};

// s04: um sapinho leva o susto da vida e pula fora da água
const s04 = (t: number): Sprite[] => { const k = (t - 4.63) / 0.42; if (k < 0 || k > 1) return []; return [sapo("sapo", cl(Math.sin(k * 3.1) * 1.3), [mix(0.62, 1.12, k), -0.05 + 3.1 * k * (1 - k * 0.72), -0.55], 0.0011, -0.2 - 1.1 * k)]; };

// s07 (7,65–9,5): a carpa inteira entra nadando, abre a boca em 8,65, abocanha em 8,8 e puxa em 8,87
const s07 = (t: number): Sprite[] => {
  const F = feixe(t)!.pos, k = cl((t - 7.6) / 1.08), nada = 1 - Math.pow(1 - k, 1.9), bote = ramp(t, 8.62, 8.79), p = T.puxando, j = puxa(t, p, 5, 17), pre = ramp(t, 8.8, 8.87) * (t < p ? 1 : 0), come = cl((t - 9.02) / 0.4);
  const pos: V3 = [mix(-1.3, 0.13, nada) + 0.08 * bote - 0.1 * j - 0.05 * ramp(t, p, p + 0.3), mix(-0.78, -0.4, nada) + 0.06 * bote - 0.075 * j + 0.012 * onda(t, 0.9), -0.85], rot = graus(mix(3, 13, nada) + 7 * bote - 7 * j - 4 * ramp(t, p, p + 0.4));
  const S: Partial<Peixe> = { yaw: 21, fase: t * 1.3 + 0.6 * 1.08 * (1 - Math.pow(1 - k, 2.9)) / 2.9, amp: mix(1.25, 0.9, nada), peito: rema(t, 1.3) + 0.5 * bote, ab: t < 8.8 ? 0.9 * abocanha(t, 8.8, 0.24) : t < 9.42 ? 0.17 + (come > 0 ? 0.08 * mast(t, 5) : 0) : 0, bico: come > 0 && come < 1 ? 0.4 : 0, boch: 0.65 * come, sorri: 0.75, esb: t > 8.2 && t < 8.8 ? 0.5 : 0, olhar: t > 9.2 ? [0.15, 0.1] : [0.8, -0.4], lid: t > 8.8 && t < 9.05 ? 0.34 : 0.05, sob: t > 8.8 && t < 9.05 ? [9, -4] : [0, 0], feliz: ramp(t, 9.32, 9.42) * 0.9 };
  let folha: Parameters<typeof comFolha>[3] = null;
  if (t >= 8.79 && t < p) folha = { longe: [F[0] - 0.08, F[1] - 0.05, F[2]], estica: 0.6 + 0.4 * pre }; else if (t >= p && come < 1) { const a = graus(mix(58, 14, eo((t - p) / 0.35)) + 9 * mast(t, 2.4)), L = 0.3 * (1 - come); folha = { longe: [pos[0] + Math.cos(a) * L, pos[1] + Math.sin(a) * L, pos[2]], estica: 0.3, ond: t * 1.6 }; }
  return [comFolha("capim", S, { pos, un: 0.00118, rotZ: rot, em: E01 }, folha)];
};

// s08 (9,5–10,5): de baixo para cima, uma folha por puxão (9,61 · 10,03 · 10,32): abre, morde, tranco, engole
const s08 = (t: number): Sprite[] => {
  const F = feixe(t)!.pos, P = PUXOES.filter((p) => p > 9.5 && p < 10.4), gx = [-0.12, 0.05, 0.16];
  let i = 0; while (i < P.length - 1 && t > P[i] + (i === 0 ? 0.2 : 0.15)) i++; const p = P[i], j = P.reduce((s, q) => s + puxa(t, q, 8, 19), 0), pre = abocanha(t, p, 0.17), solta = t >= p, eng = cl((t - p - 0.05) / (i === 0 ? 0.2 : 0.16)), ax = t < 9.8 ? gx[0] : t < 10.2 ? mix(gx[0], gx[1], ramp(t, 9.8, 9.94)) : mix(gx[1], gx[2], ramp(t, 10.18, 10.27));
  const pos: V3 = [F[0] + ax * 0.7 - 0.05 * j - 0.02, -0.18 + 0.045 * pre - 0.1 * Math.abs(j) - 0.05 * (solta ? ramp(t, p, p + 0.08) : 0), -0.8], rot = graus(52 - 9 * j + 4 * pre);
  const S: Partial<Peixe> = { yaw: 26, tilt: 8, fase: t * 1.7, amp: 0.95, peito: rema(t, 1.8) - 0.5 * j, ab: Math.max(0.95 * pre, solta && eng < 1 ? 0.2 : 0.05), boch: cl(0.35 + 0.22 * i + 0.2 * eng), sorri: 0.8, olhar: [0.45, -0.75], lid: solta && t < p + 0.12 ? 0.4 : 0.05, sob: solta && t < p + 0.14 ? [10, -4] : [0, 0], esb: pre * 0.6, masca: eng >= 1 ? 0.6 * mast(t, 4) : 0 };
  let folha: Parameters<typeof comFolha>[3] = null; const raiz: V3 = [F[0] + gx[i], F[1] - 0.05, F[2]];
  if (!solta && t > p - 0.05) folha = { longe: raiz, estica: 0.8, cor: i }; else if (solta && eng < 1) { const L = 0.24 * (1 - eng), a = graus(74 - 40 * eng); folha = { longe: [pos[0] + Math.cos(a) * L, pos[1] + Math.sin(a) * L, pos[2]], estica: 0.3, cor: i, ond: t * 3 }; }
  return [comFolha("capim", S, { pos, un: 0.0014, rotZ: rot, em: [1090, 330, 420, 330] }, folha)];
};
// s09: só o rabo, que some à direita
const s09 = (t: number): Sprite[] => { const x = 1.12 + 1.55 * Math.pow(cl((t - 10.42) / 0.62), 1.5); return x > 2.5 ? [] : [carpa("capim", CAPIM, { yaw: 16, fase: t * 2.4, amp: 1.35, boch: 0.6, sorri: 1, feliz: 1 }, { pos: [x, -0.17, -0.75], un: UN, rotZ: graus(-4) })]; };

// ---------------- a barriga
const BAR = 0.00104;
// s10 (11,8–13,05): barriga de vidro com o capim rodando; cara de quem passou da conta; soluço em 12,55
const s10 = (t: number): Sprite[] => {
  const so = pulso(t, 12.55, 0.05, 6), pr = ramp(t, 12.4, 12.54) * (t < 12.55 ? 1 : 0), so2 = pulso(t, 12.92, 0.04, 9) * 0.45, h = so + so2;
  const S: Partial<Peixe> = { yaw: 15, fase: t * 0.55, amp: 0.5, peito: 0.5 * onda(t, 0.7) - 0.7 * h, barriga: 1 + 0.07 * onda(t, 0.8) - 0.12 * pr + 0.12 * h, raiox: 1, giro: t * 0.42 + 0.12 * h, boch: 0.7 * pr + 0.25, ab: 0.7 * h, sorri: -0.75, lid: h > 0.3 ? 0 : 0.46 - 0.2 * pr, esb: 0.9 * h, sob: h > 0.3 ? [-12, -8] : [-11, 3], olhar: h > 0.3 ? [0.2, -0.2] : [-0.25, 0.55], cora: 0.25 };
  return [carpa("capim", CAPIM, S, { pos: [0.47 + 0.02 * h, -0.87 + 0.05 * h + 0.015 * onda(t, 0.7), -0.85], un: BAR, rotZ: graus(1 + 5 * h - 3 * pr + 1.4 * onda(t, 0.7, 0.2)), em: [1090, 130, 330, 400] }), ...bolhinha("sol", t, 12.56, [0.55, -0.83, -0.8], 5), ...bolhinha("sol2", t, 12.94, [0.55, -0.83, -0.8], 3)];
};
/** bolhas do soluço */
const bolhinha = (id: string, t: number, t0: number, p: V3, n: number): Sprite[] => { const k = (t - t0) / 0.5; if (k < 0 || k > 1) return []; const q = Math.round(k * 15) / 15; return [{ id, key: `bo|${q}|${n}`, w: 240, h: 420, pe: [120, 340], un: 0.001, pos: p, sombra: 0, draw: (P) => { for (let i = 0; i < n; i++) { const r = (9 + 7 * ((i * 37) % 3)) * (1 - 0.3 * q), x = 120 + 30 * Math.sin(i * 2.3 + q * 4) + i * 6 * q, y = 330 - q * (150 + 34 * ((i * 53) % 4)); P.dot(x, y, r + 4); P.dot(x, y, r, "#dff6ff"); P.dot(x - r * 0.3, y - r * 0.35, r * 0.34, "#ffffff"); } } }]; };
// s11 (13,05–14,65): aperto, alívio (13,42, "sai do outro lado"), olha para trás (14,0, "vira adubo") e sai de fininho para a direita
const s11 = (t: number): Sprite[] => {
  const ap = ramp(t, 13.06, 13.26) * (1 - ramp(t, 13.37, 13.45)), al = ramp(t, 13.37, 13.51), tras = mola(ramp(t, 13.94, 14.16)) * (1 - ramp(t, 14.32, 14.46)), foge = Math.pow(cl((t - 14.32) / 0.32), 1.7), vaz = ramp(t, 13.4, 14.05), tr = ap * 0.6 * onda(t, 11), vg = t > 13.96;
  const S: Partial<Peixe> = { yaw: 15 + 6 * tras, cy: 72 * tras, cp: 6 * tras, fase: t * 0.6 + 2.4 * foge, amp: 0.4 + 0.25 * al + 0.6 * foge, peito: 0.5 * onda(t, 0.9) - 0.5 * ap, barriga: mix(1, 0.12, vaz) + 0.05 * tr, boch: 0.75 * ap, ab: al * (vg ? 0 : 0.2) * (1 - ramp(t, 13.8, 13.94)), sorri: ap > 0.3 ? -0.9 : vg ? 0.35 : 0.9, feliz: vg ? 0 : al * 0.95, lid: ap > 0.3 ? 0.7 : vg ? 0.12 : 0.1, sob: ap > 0.3 ? [12, -6] : vg ? [-13, 1] : [-6, -3], olhar: vg ? (t > 14.32 ? [0.8, 0] : [-0.75, 0.4]) : [0.2, 0.1], cora: vg ? 1 : 0.35 * ap, esb: vg && t < 14.28 ? 0.4 : 0 };
  return [carpa("capim", CAPIM, S, { pos: [0.2 - 0.05 * tras + 0.8 * foge + 0.004 * tr, -0.87 + 0.03 * al - 0.02 * ap + 0.012 * onda(t, 0.7) - 0.05 * foge, -0.85], un: 0.00096, rotZ: graus(3 * al - 4 * ap - 5 * foge + tr * 1.2), em: [1090, 220, 330, 400] })];
};
// s12: a culpada vai embora, pequena, no alto à direita
const s12 = (t: number): Sprite[] => { const k = cl((t - 14.62) / 1.15), x = mix(0.72, 2.6, Math.pow(k, 1.35)); return k >= 1 ? [] : [carpa("capim", CAPIM, { yaw: 14, cy: k < 0.36 ? 58 * (1 - ramp(k, 0.2, 0.36)) : 0, fase: t * 1.9, amp: 1.1, peito: rema(t, 2), sorri: 0.4, cora: 0.8, sob: [-10, 1], olhar: k < 0.3 ? [-0.7, 0.2] : [0.6, 0] }, { pos: [x, -0.42 + 0.03 * onda(t, 1.2), -1.1], un: 0.00092, rotZ: graus(4) })]; };

// ---------------- carpa-prateada
// s17 (20,95–22,65): vem de frente, avoada; o bocão vai abrindo e coa a água
const s17 = (t: number): Sprite[] => {
  const p = prateada(t), k = ramp(t, 20.95, 22.65), ab = ramp(t, 21.4, 21.85), g = 0.1 * onda(t, 1.5) * ab;
  const S: Partial<Peixe> = { yaw: 88 + 9 * onda(t, 0.65), pitch: 3, persp: 1.05, fase: t * 1.3, amp: 1.2, peito: 0.8 * onda(t, 1.1), ab: cl(0.1 + 0.82 * ab + g), sorri: 0.5, lid: t < 21.35 ? 0.34 : t > 22.2 && t < 22.3 ? 1 : 0.2 + 0.06 * onda(t, 0.8), olhar: [0.3 * onda(t, 0.45), -0.25], sob: [-4, -4] };
  return [carpa("prateada", PRATEADA, S, { pos: [p[0] + 0.03 * onda(t, 0.65), p[1] + 0.012 * onda(t, 0.9), p[2]], un: 0.0021 + 0.0003 * k, rotZ: graus(3 * onda(t, 0.65, 0.2)), em: [560, 560, 420, 420] })];
};
// s18 (22,65–23,8): de lado; em 22,98 a tampa da guelra abre e mostra o pente
const s18 = (t: number): Sprite[] => {
  const p = prateada(t), g = mola(ramp(t, 22.78, 23.04)), S: Partial<Peixe> = { yaw: 15, fase: t * 1.1, amp: 0.75, peito: rema(t, 1.1), ab: 0.62 + 0.14 * onda(t, 1.6), guelra: cl(0.72 * g + 0.05 * onda(t, 1.6), 0, 0.85), lid: t > 23.4 && t < 23.5 ? 1 : 0.24, sorri: 0.4, olhar: [0.35, -0.3], sob: [-3, -6] };
  return [carpa("prateada", PRATEADA, S, { pos: [p[0], p[1] + 0.012 * onda(t, 0.9), p[2]], un: 0.0015, rotZ: graus(2 + 1.5 * onda(t, 0.7)), em: [1090, 130, 330, 330] })];
};

// ---------------- cabeçuda
// s19 (23,8–24,65): surge da esquerda, para, encara: boca fechada e cara de poucos amigos
const s19 = (t: number): Sprite[] => {
  const p = cabecuda(t), ch = eo((t - 23.8) / 0.5), en = ramp(t, 24.02, 24.26), bufa = pulso(t, T.engole, 0.06, 6);
  const S: Partial<Peixe> = { yaw: 30 + 36 * mola(en), fase: t * 1.0, amp: 1 - 0.5 * ch, peito: 0.8 * onda(t, 0.8), sorri: -1, sob: [mix(8, 19, en), mix(-4, -12, en)], lid: 0.2 + 0.18 * en, olhar: [mix(0.6, 0.1, en), 0.1], boch: 0.5 * bufa, esb: 0 };
  return [carpa("cabecuda", CABECUDA, S, { pos: [p[0] + 0.05 * en, p[1] + 0.012 * onda(t, 0.8) + 0.012 * bufa, p[2]], un: 0.00172, rotZ: graus(-3 + 3 * ch + 2 * bufa), em: [1000, 330, 400, 380] })];
};
// s20 (24,65–26,05): as pulgas pulam; a bocarra abre em 24,95 e engole a nuvem até 25,6; uma escapa por cima
const PUL = [[0.12, -0.82, 0], [0.34, -0.78, 1], [0.52, -0.95, 2], [0.24, -1.02, 0], [0.44, -1.2, 1], [0.12, -1.22, 2]] as const;
const s20 = (t: number): Sprite[] => {
  const p = cabecuda(t), ab = ramp(t, 24.86, 25.1), fecha = ramp(t, 25.58, 25.68), ch = t > 25.72 ? 1 : 0, eng = pulso(t, 25.68, 0.05, 7), S: Partial<Peixe> = { yaw: 26, fase: t * 1.5, amp: 0.9 - 0.3 * fecha, peito: 0.8 * onda(t, 1.2), ab: ab * (1 - fecha) * (0.94 + 0.06 * onda(t, 3)), boch: 0.95 * ramp(t, 25.5, 25.68) * (1 - 0.65 * ramp(t, 25.8, 25.92)), sorri: t > 25.62 ? 0.7 : -0.5, sob: t > 25.74 ? [-4, -5] : [13, -8], lid: 0.12 + 0.3 * ramp(t, 25.7, 25.8), feliz: 0.28 * ramp(t, 25.78, 25.9), olhar: t > 25.3 && t < 25.6 ? [0.6, -0.5] : [0.7, 0], masca: ch * 0.6 * mast(t, 2.4) };
  const out = [carpa("cabecuda", CABECUDA, S, { pos: [p[0] + 0.03 * eng + 0.16 * ramp(t, 25.5, 25.75), p[1] + 0.012 * onda(t, 0.9) + 0.02 * eng, p[2]], un: 0.00155, rotZ: graus(4 * ab * (1 - fecha) + 4 * eng), em: [1090, 200, 420, 420] })];
  PUL.forEach(([x, y, cor], i) => {
    const bat = ((t * 2.6 + i * 0.37) % 1 + 1) % 1, sal = bat < 0.3 ? ss(bat / 0.3) : 1 - ss((bat - 0.3) / 0.7), hx = x + 0.02 * onda(t, 0.7, i * 0.3), hy = y + 0.055 * sal - 0.02, foge = i === 1, t0 = 25.0 + i * 0.075, k = cl((t - t0) / 0.27), susto = t > 24.96;
    let q: V3 = [hx, hy, -0.62 - 0.02 * i], un = 0.0006, rz = 0.12 * onda(t, 0.9, i * 0.2);
    if (foge) { const f = cl((t - 25.12) / 0.62); q = [hx + 0.05 * Math.sin(f * 14) * f, hy + 0.5 * Math.pow(f, 1.6) - 0.03 * pulso(t, 25.0, 0.05, 6), -0.6]; un = 0.00064; if (q[1] > -0.2) return; }
    else if (k > 0) { if (k >= 1 || t > 25.6) return; const e = k * k, dx = (hx - p[0]) * (1 - e), dy = (hy - p[1]) * (1 - e), a = e * 1.5; q = [p[0] - 0.05 * e + dx * Math.cos(a) - dy * Math.sin(a) * 0.4, p[1] - 0.02 + dy * Math.cos(a) + dx * Math.sin(a) * 0.35, -0.62]; un *= 1 - 0.45 * e; rz += 5 * e; }
    out.push(pulga(`pulga${i}`, { bate: susto ? onda(t, 6, i * 0.2) : mix(1, -1, sal), olha: susto ? [-0.9, 0.1] : [0.6 * onda(t, 0.5, i * 0.31), -0.2], medo: susto, ovo: i === 3, cor }, q, un, rz));
  });
  return out;
};

// ---------------- carpa-comum
// s21: no canto de baixo, só o focinho e os bigodes entram em 26,8
const s21 = (t: number): Sprite[] => { const k = eo((t - 26.72) / 0.5); return t < 26.72 ? [] : [carpa("comum", COMUM, { yaw: 24, fase: t * 1.3, amp: 0.8, peito: rema(t), sorri: 0.7, olhar: [0.8, 0.5], esb: 0.3, sob: [-4, -6] }, { pos: [mix(-0.95, -0.3, k), -2.16 + 0.015 * onda(t, 1.2), -0.72], un: 0.00145, rotZ: graus(-14), em: [1090, 200, 330, 330] })]; };
// s22 (27,15–28,45): ara o fundo; o beiço estica e fuça, a cabeça sacode a cada fuçada
const s22 = (t: number): Sprite[] => {
  const p = focinho(t), f = ((t - 27.15) * 3.2) % 1, cava = f < 0.35 ? ss(f / 0.35) : 1 - ss((f - 0.35) / 0.65), rv = pulso(t, T.revira, 0.06, 5), S: Partial<Peixe> = { yaw: 21, fase: t * 1.5, amp: 1.15, peito: rema(t, 1.6), bico: 0.45 + 0.55 * cava, ab: 0.1 + 0.2 * cava, lama: 0.5 + 0.5 * ramp(t, 27.2, 27.9), sorri: 0.6, lid: 0.12 + 0.3 * cava, sob: [4 * cava, -4], olhar: [0.35, 0.7] };
  return [carpa("comum", COMUM, S, { pos: [p[0], p[1] + 0.035 * (1 - cava), p[2]], un: 0.0015, rotZ: graus(-41 + 7 * cava - 5 * rv + 2 * onda(t, 1.4)), em: [1090, 200, 400, 330] })];
};
// s23 (28,45–29,55): cara feliz, a minhoquinha some feito macarrão até 28,95 e ela mastiga de olho fechado
const s23 = (t: number): Sprite[] => {
  const k = cl((t - 28.52) / 0.42), eng = pulso(t, 28.95, 0.04, 7), m = t > 29.0 ? 1 : 0, r = Math.round((1 - k) * 12) / 12, o = Math.round(((t * 2.4) % 1) * 8) / 8, S: Partial<Peixe> = { yaw: 46, persp: 0.3, fase: t * 1.0, amp: 0.7, peito: rema(t), lama: 1, bico: k < 1 ? 0.55 + 0.35 * Math.sin(k * 22) : 0, ab: k < 1 ? 0.2 : m * 0.05 * (1 + mast(t)), masca: m * mast(t, 1.8), boch: 0.2 + 0.35 * k + 0.25 * m, sorri: 1, feliz: k < 0.9 ? 0.25 : 1, olhar: [0.3, 0.6], sob: [-6, -5], cora: 0.35, esb: k < 0.5 ? 0.4 : 0 };
  return [carpa("comum", COMUM, S, { pos: [0.33 + 0.01 * eng, -1.99 + 0.018 * eng + 0.008 * onda(t, 1.7), -0.75], un: 0.00165, rotZ: graus(2 + 5 * eng + m * 2 * onda(t, 1.7)), em: [760, 300, 400, 400], tag: `m${r}|${o}`, ex: { naBoca: (P, M) => minhoca(P, M, r, o) } })];
};

// ---------------- s26 (32,95–34,8): os quatro andares; um (33,68), dois (33,86), três (34,03), cada um num pulinho e pisca
const s26 = (t: number): Sprite[] => {
  const F = feixe(t)!.pos, p = 33.3, j = puxa(t, p, 5, 17), come = cl((t - p - 0.12) / 0.36), pos: V3 = [0.2 - 0.06 * j, -0.29 - 0.05 * j + 0.008 * onda(t, 0.8), -0.85], a = graus(mix(58, 14, eo((t - p) / 0.35))), L = 0.27 * (1 - come);
  const out = [comFolha("capim", { yaw: 20, fase: t * 1.2, amp: 0.85, peito: rema(t, 1.1), ab: t < p ? 0.16 + 0.1 * ramp(t, p - 0.12, p) : come < 1 ? 0.18 : 0, boch: 0.25 + 0.5 * come, sorri: 0.9, olhar: t > 33.7 ? [0.1, 0.5] : [0.7, -0.5], feliz: t > 34.35 ? 0.9 : 0, lid: t > p && t < p + 0.15 ? 0.35 : 0.05 }, { pos, un: 0.00112, rotZ: graus(9 - 5 * j), em: E01 }, t < p ? { longe: [F[0] - 0.1, F[1] - 0.05, F[2]], estica: 0.5 + 0.5 * ramp(t, p - 0.12, p) } : come < 1 ? { longe: [pos[0] + Math.cos(a) * L, pos[1] + Math.sin(a) * L, pos[2]], estica: 0.3, ond: t * 1.6 } : null)];
  const entra = (id: string, E: typeof CAPIM, t0: number, x: number, y: number, un: number, S: Partial<Peixe>, pulo = 0.13) => { if (t < t0) return; const k = cl((t - t0) / 0.34), e = mola(k), pi = t > t0 + 0.3 && t < t0 + 0.52; out.push(carpa(id, E, { yaw: 20, fase: t * 1.15 + 1.05 * 0.34 * (k - (k * k) / 2), amp: mix(1.4, 0.8, k), peito: rema(t, 1.1, x), pisco: pi ? 1 : 0, ...S }, { pos: [x - 0.75 * (1 - e), y + pulo * Math.sin(Math.PI * k) * (1 - k * 0.4) + 0.008 * onda(t, 0.8, x), -0.85], un: un * mix(0.75, 1, e), rotZ: graus(16 * (1 - k) * (1 - 2 * k)) })); };
  entra("prateada", PRATEADA, T.mais, 0.9, -0.665, 0.00084, { sorri: 0.8, ab: 0.0, lid: 0.18, olhar: [0.2, -0.2], sob: [-3, -5] });
  entra("cabecuda", CABECUDA, T.tres, 0.19, -1.13, 0.00084, { sorri: t > T.tres + 0.26 ? 0.7 : -0.8, lid: 0.14, sob: t > T.tres + 0.26 ? [3, -5] : [13, -8], olhar: [0.2, 0] }, 0.04);
  entra("comum", COMUM, T.peixes, 0.66, -2.13, 0.00112, { sorri: 1, olhar: [0.2, 0.1], lama: 0.4 });
  return out;
};
export const AGUA: Lista = { s01, s02, s04, s07, s08, s09, s10, s11, s12, s17, s18, s19, s20, s21, s22, s23, s26, s28 };
