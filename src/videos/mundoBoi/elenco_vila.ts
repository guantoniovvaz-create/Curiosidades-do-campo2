// Atuação do NT6, primeira parte (s01–s18 e s20): a rua, o convite, o amigo, o feno, a fofoca. Cada fala vira ação no segundo dela.
import { Sprite, V3 } from "./contrato";
import { BROCHE, T, porta } from "./trajetos";
import { CARA, CURVA, Passo, Pose, Rosto, doze, seq, soma } from "../mundoSaci/elenco_corpo";
import { Bicho, CALMO, bicho, desManto, mantoBoi, mantoMao, mantoVoa, punho } from "./elenco_bichos";
import { ALDEAO, AMIGO, AVO, GORDO, HOMEM, LENCO, MENINA, MOCO, MULHER, Mais, cara, gentil, maoEm } from "./elenco_povo";
import { canto, passaro, pesDescalcos } from "./elenco_miudos";
import { GENTE, cadencia, camera, cl, fala, mix, naLinha, noCartao, onda, passo, pz, ramp, vivo } from "./elenco_util";

export type Lista = Record<string, (t: number, u: number) => Sprite[]>;
export const B = (d: Partial<Bicho>): Bicho => ({ ...CALMO, ...d });
/** rabo e pano da capa andando sozinhos */
export const vida = (t: number, s = 0): Partial<Bicho> => ({ vento: Math.floor(t * 9 + s) % 12, rabo: Math.floor(t * 7 + s * 2) % 12 });
const R = (o: Rosto["o"], sob: Rosto["sob"], b: Rosto["b"], x: Partial<Rosto> = {}): Rosto => ({ o, sob, b, bk: 1, ba: 1, olhar: [0, 0], ro: 1, ...x });
/** caras do homem bom: olho aberto e manso, sobrancelha leve para cima no meio */
export const BOM = R(["dot", "dot"], [-3, 1, -3, 1], "smile"), BOMRI = R(["happy", "happy"], [-3, 0, -3, 0], "smileWide"), BOMSERIO = R(["dot", "dot"], [-1, 0, -1, 0], "dash"), TERNO = R(["dot", "dot"], [-7, -1, -7, -1], "smile", { bk: 0.85 }), CONTA = R(["dot", "dot"], [-4, 0, -4, 0], "grin", { ba: 0.5, bk: 0.8 });
const S = (q: number, ini: Partial<Pose>, passos: Passo[], seed = 1): Pose => { const P = seq(q, ini, passos); if (pz(q, seed)) P.lid = 1; return P; };
const E1 = (k: number) => CURVA.b(k);

// s01 (0–1,3): o homem oferece o convite; o boi estica, pega com a boca em 0,97 e levanta a cabeça, todo orgulhoso
const s01 = (t: number): Sprite[] => {
  const q = doze(t), pega = ramp(q, 0.68, 0.95), sobe = q > T.homem ? E1((q - T.homem) / 0.2) : 0, tem = q >= T.homem - 0.02;
  const P = S(q, { f: BOM, vira: 0.9, tr: 3, cb: 2, mD: [214, 40], mE: [-84, 176], fD: true, cD: 1 }, [[0.3, 0.55, { mD: [222, 34], tr: 5 }], [0.7, 0.92, { mD: [226, 50], tr: 7, cb: 5 }], [0.99, 1.14, { mD: [176, 60], tr: -2, cb: -3, f: BOMRI, q: [-6, 0] }, "b"]]);
  const h = B({ ...vida(t), yaw: 40 - 10 * sobe, pitch: 8 + 6 * pega - 24 * sobe, cab: [-14 + 50 * pega * (1 - sobe) - 20 * sobe, 10 - 14 * pega - 16 * sobe], olhar: tem ? [0.1, -0.1] : [0.6, 0.5], sob: tem ? 1 : 0.7 + 0.3 * pega, lid: tem ? (q > 1.12 ? 0.35 : 0.12) : 0, sorri: tem ? 1 : 0.4, env: tem ? 1 : 0, ab: tem ? 0 : 0.4 * pega, oE: 10 * onda(q, 1.4) * (tem ? 0 : 1) - 10 * sobe, oD: -12 * sobe });
  const hm = gentil("homem", HOMEM, P, { iD: tem ? null : "envelope", hD: tem ? "aberta" : "punho", aD: -6 }, { pos: [-0.36, 0, 0.02], larg: 940, sy: vivo(t, 0), t }), H0 = hm[0];
  // solto o envelope, o braço volta por cima dele: o mesmo desenho, só a manga e a mão, um palmo à frente
  if (tem) hm.push({ ...H0, id: "homem_braco", key: `braco|${H0.key}`, sombra: 0, ...naLinha(camera("s01", t), H0.pos, H0.un, 0.45), draw: (p) => { const g = p.g; g.save(); g.beginPath(); g.rect(566, 430, 374, 270); g.clip(); H0.draw(p); g.restore(); } });
  return [...hm, bicho("boi", "boi", h, { pos: [0.63, 0, 0.12], esp: true, perto: true, sy: vivo(t, 2), sombra: 0.7 })];
};
// s02 (1,3–2,45): os dois arrumados, em pose de festa; um passo; o burro ergue a cabeça em 2,14
const s02 = (t: number, u: number): Sprite[] => {
  const q = doze(t), k = cl((t - 1.34) / 0.62), dx = 0.17 * k - 0.1, f = q < 1.96 ? (q - 1.3) * 0.8 : -1, up = q > 2.02 ? (q < 2.14 ? -0.35 * ramp(q, 2.02, 2.12) : E1((q - 2.12) / 0.2)) : 0;
  const boi = B({ ...vida(t), fase: f, env: 1, yaw: 16, pitch: -6 + 3 * onda(q, 1.3), roll: 3 * onda(q, 0.9), cab: [0, -8 + 8 * onda(q, 1.6)], sob: 0.8, lid: q > 1.8 && q < 1.95 ? 1 : 0.12, sorri: 1, olhar: q > 2.1 ? [0.8, 0.1] : [-0.1, 0] });
  const bu = B({ ...vida(t, 5), fase: f < 0 ? -1 : f + 0.4, yaw: 20 - 14 * Math.max(0, up), pitch: 12 - 24 * up, cab: [6 * up, 26 - 60 * up], sob: 0.2 + 0.8 * Math.max(0, up), lid: q < 2.1 ? 0.3 : 0, feliz: q > 2.3 ? 1 : 0, sorri: 1, ab: q > 2.14 ? 0.5 : 0, oE: -20 * (1 - Math.max(0, up)) + 8 * onda(q, 3), oD: -20 * (1 - Math.max(0, up)) - 8 * onda(q, 3) });
  void u; return [bicho("boi", "boi", boi, { pos: [-1.6 + dx, 0, 0.6], sy: vivo(t, 0) }), bicho("burro", "burro", bu, { pos: [-0.32 + dx, 0, 0.95], sy: vivo(t, 2) })];
};
// s03 (2,45–3,55): a porta abre; o aldeão da capa sai com a tocha e o queixo despenca em 2,8
const s03 = (t: number): Sprite[] => {
  const q = doze(t), sus = ramp(q, 2.78, 2.92), out: Sprite[] = [];
  const boi = B({ ...vida(t), env: 1, yaw: 30, pitch: -4 - 6 * sus, cab: [6 * ramp(q, 2.5, 2.7), 0], sob: 0.6 + 0.4 * sus, lid: q > 3.2 && q < 3.32 ? 1 : 0, olhar: q > 3.3 ? [-0.5, 0] : [0.75, -0.1], sorri: 1, oE: 8 * sus, oD: 10 * onda(q, 2) * (q > 3 ? 1 : 0) });
  const bu = B({ ...vida(t, 4), yaw: 32, pitch: -8, cab: [0, -8 + 6 * onda(q, 1.4)], sob: 0.7, olhar: [0.7, -0.3], sorri: 1, oE: -14 + 12 * onda(q, 1.7), oD: 8, lid: pz(q + 0.3, 5) });
  out.push(bicho("boi", "boi", boi, { pos: [0.16, 0, -0.1], sy: vivo(t, 0) }), bicho("burro", "burro", bu, { pos: [-0.2, 0, 0.42], sy: vivo(t, 1) }));
  if (t > 2.56) {
    const k = E1((t - 2.56) / 0.3), P = S(q, { f: cara(BOM, { olhar: [-0.4, 0] }), vira: -0.5, mD: [170, 24], fD: true, mE: [-104, 150], tr: 6 }, [[2.76, 2.88, { f: cara(CARA.queixo, { olhar: [-0.7, 0.1], ro: 1.2, ba: 0.6 }), tr: -9, cb: -8, q: [10, -16], mE: [-150, 30], vira: -0.7 }, "b"], [2.92, 3.04, { f: cara(CARA.queixo, { olhar: [-0.75, 0.15], ro: 1.28, ba: 1 }), tr: -4, cb: -3, q: [6, 6] }, "b"], [3.24, 3.4, { cb: 4, tr: -2, f: cara(CARA.queixo, { olhar: [-0.75, 0.3], ro: 1.28, ba: 0.8 }) }]], 4);
    if (q < 2.9) P.lid = 0;
    out.push(...gentil("aldeao", ALDEAO, P, { iD: "tocha", hE: "aberta", aD: 4 }, { pos: [1.36, 0, mix(-1.9, -0.72, k)], larg: 860, t, sy: vivo(t, 3) }));
  }
  void porta; return out;
};
// s06 (7,25–8,7): pés descalços na trilha; o pé no chão não escorrega
const s06 = (t: number): Sprite[] => {
  const v = 0.52, x = -0.36 + v * (t - 7.25), per = 1.12, L = v * per * 0.5, pe = (ph: number): [number, number, number] => { const f = (((t - 7.25) / per + ph) % 1 + 1) % 1; if (f < 0.5) return [mix(L / 2, -L / 2, f / 0.5) * 1000, 0, f < 0.07 ? -10 * (1 - f / 0.07) : f > 0.4 ? 26 * ((f - 0.4) / 0.1) : 0]; const k = (f - 0.5) / 0.5; return [mix(-L / 2, L / 2, k * k * (3 - 2 * k)) * 1000, 110 * Math.sin(Math.PI * Math.pow(k, 0.8)), mix(34, -12, k)]; };
  const n = pe(0.12), f = pe(0.62), fase = (((t - 7.25) / per + 0.12) % 0.5) / 0.5, qual = (((t - 7.25) / per + 0.12) % 1) < 0.5 ? n : f;
  return [pesDescalcos("pes", n, f, 34 * onda(t / per, 1, 0.1), [qual[0], cl(fase / 0.6)], [x, 0.004, 0])];
};
// s07 (8,7–9,9): estende a mão; o passarinho vem voando e pousa no dedo em 9,3
const DEDO: V3 = [0.38, 1.262, 0.03];
const s07 = (t: number): Sprite[] => {
  const q = doze(t), po = 9.3, k = cl((t - 8.72) / (po - 8.72)), kk = 1 - Math.pow(1 - k, 2.2), baixa = t > po ? 0.03 * Math.exp(-(t - po) * 9) * Math.cos((t - po) * 26) : 0;
  const P = S(q, { f: cara(BOM, { olhar: [0.6, -0.6] }), vira: 0.7, mE: [-92, 180], mD: [128, 120], fD: true, tr: -2, cb: -6 }, [[8.76, 9.08, { mD: [205, -100], tr: 3 }, "b"], [9.12, 9.26, { cb: -2, f: cara(BOM, { olhar: [0.7, -0.3], o: ["dot", "dot"] }) }], [9.3, 9.42, { mD: [205, -90], cb: 2, f: cara(BOMRI, { b: "smileWide" }) }, "b"], [9.55, 9.7, { f: cara(BOM, { olhar: [0.7, 0] }), mD: [205, -98], cb: 5, tr: 4 }]]);
  const px = mix(0.95, DEDO[0], kk), py = mix(1.95, DEDO[1], kk) + 0.07 * Math.sin(k * 9) * (1 - k) - baixa, voa = t < po;
  return [...gentil("homem", HOMEM, P, { hD: "aponta" }, { pos: [0, 0, 0], larg: 900, sy: vivo(t, 0), t }), passaro("passarinho", { asa: voa ? Math.floor(t * 15) % 3 : 0, canta: 0, cab: voa ? 0 : [0, -10, 8, 0][Math.floor(q * 5) % 4], pisca: !voa && q > 9.62 && q < 9.7, voa }, [px, py, DEDO[2]], voa ? { rotZ: 0.24 * (1 - k) } : {})];
};
// s08 (9,9–11,0): olho no olho; o passarinho canta em 10,16; ele sorri e concorda
const s08 = (t: number): Sprite[] => {
  const q = doze(t), ca = q > 10.12 && q < 10.62 ? Math.abs(Math.sin((q - 10.12) * 13)) : 0;
  const P = S(q, { f: cara(BOM, { olhar: [0.8, 0.05], bk: 0.8 }), vira: 1, mE: [-92, 180], mD: [205, -98], fD: true, tr: 1, cb: 2 }, [[10.0, 10.12, { cb: 5, f: cara(BOM, { olhar: [0.8, 0.05], sob: [-6, -2, -6, -2] }) }], [10.4, 10.55, { f: cara(BOM, { b: "smileWide", olhar: [0.8, 0.05] }), cb: 3 }], [10.62, 10.72, { f: BOMRI, cb: 11, cd: [4, 6] }, "s"], [10.74, 10.84, { cb: 3, cd: [0, 0] }, "s"], [10.86, 10.96, { cb: 9, cd: [3, 5] }, "s"]]);
  const pos: V3 = [0.36, DEDO[1] + 0.004 * onda(t, 1), 0.03], out = [...gentil("homem", HOMEM, P, { hD: "aponta" }, { pos: [-0.05, 0, 0], larg: 900, sy: vivo(t, 0), t }), passaro("passarinho", { asa: 0, canta: Math.round(ca * 4) / 4, cab: ca ? -14 : [6, -6, 0][Math.floor(q * 4) % 3], pisca: q > 10.7 && q < 10.8, voa: false }, pos)];
  if (ca) out.push(canto("canto", ((q - 10.12) * 4) % 1, [pos[0] - 0.07, pos[1] + 0.2, 0.05]));
  return out;
};
// s09 (11,0–12,15): risca os 15 dias na parede, um por um; de costas, sempre à direita do giz, e sai descobrindo os riscos
const s09 = (t: number): Sprite[] => {
  const n = cl((t - 11.12) / 0.062, 0, 14.9), g = Math.floor(n / 5), j = Math.floor(n % 5), z = Math.abs(Math.sin((t - 11.12) * 25.3)), fim = ramp(t, 12.04, 12.14), gx = GIZ.x0 + g * GIZ.grupo + (j === 4 ? 0.13 - 0.26 * z : (j - 1.5) * GIZ.passo), gy = GIZ.y + (j === 4 ? -0.08 + 0.16 * z : 0.13 - 0.26 * z);
  const px = gx + 0.42 + 0.16 * fim, un = GENTE, P = seq(t, { mD: [70, 150], tr: -5, cb: -7 }, []); P.mE = [(gx - px) / un + 6, 975 - 447 - gy / un - 40 + 60 * fim];
  return gentil("homem", HOMEM, P, { costas: true, iE: "giz", aE: -16 }, { pos: [px, 0, -1.42], larg: 960, sy: 1, t });
};
/** onde ficam os 15 riscos da parede: as mesmas contas de RISCO(i) em vila.ts */
const GIZ = { x0: -1.25, grupo: 0.285, passo: 0.05, y: 1.42 };
// s10 (12,15–13,75): mão no ombro do amigo; em 13,43 mostra três dedos
const s10 = (t: number): Sprite[] => {
  const q = doze(t), b = q > 12.3 && q < 13.65 ? 0.35 + 0.65 * Math.abs(Math.sin(q * 11)) : 0;
  const P = S(q, { f: cara(BOM, { olhar: [0.7, 0] }), vira: 0.8, mE: [-90, 170], mD: [90, 90], fD: true, tr: 0 }, [[12.2, 12.42, { mD: [304, -14], tr: 6, cb: 4 }, "b"], [12.7, 12.86, { cb: 8, f: cara(BOM, { b: "smileWide", olhar: [0.7, 0] }) }], [13.16, 13.3, { mD: [120, 60], tr: 0, cb: 0 }, "s"], [13.36, 13.5, { mD: [184, -62], cb: -4, tr: -3, f: cara(BOM, { sob: [-7, -4, -7, -4], olhar: [0.6, 0], b: "smileWide" }) }, "b"]]);
  const A = S(q, { f: cara(CARA.neutro, { o: ["dot", "dot"], olhar: [-0.7, 0] }), vira: -0.7, mE: [-104, 176], mD: [100, 178], tr: 0 }, [[12.4, 12.5, { q: [6, 6], tr: 3 }, "b"], [12.8, 12.95, { cb: 6 }], [13.0, 13.12, { cb: 0 }], [13.46, 13.6, { f: cara(CARA.ue, { olhar: [-0.7, -0.4], o: ["dot", "dot"] }), cb: -5, tr: 4 }, "b"]], 6);
  void b; return [...gentil("amigo", AMIGO, A, {}, { pos: [0.42, 0, 0.1], larg: 760, sy: vivo(t, 2), t }), ...gentil("homem", HOMEM, P, { hD: q > 13.28 ? "tres" : "punho" }, { pos: [-0.3, 0, 0.24], larg: 980, sy: vivo(t, 0), t })];
};
/** o rosto (e o que passar acima de `corta`) de novo, `d` metros mais perto da câmera e no mesmo lugar da tela: a palha que voa passa por trás dele */
const rosto = (C: V3, d: number, corta: number, id: string, o: Parameters<typeof gentil>[1], P: Pose, x: Partial<Mais>, c: Parameters<typeof gentil>[4]): Sprite[] => { const N = naLinha(C, [c.pos[0], c.pos[1] + (975 - corta) * GENTE * (c.sy ?? 1), c.pos[2]], GENTE, d); return gentil(`${id}_rosto`, o, P, x, { ...c, pos: N.pos, un: N.un, corta, sombra: 0 }); };
// s11 (13,75–14,8): o fardo cai em 14,2 e os dois pulam
const s11 = (t: number): Sprite[] => {
  const q = doze(t), pulo = t > 14.2 && t < 14.56 ? 0.2 * Math.sin(Math.PI * ((t - 14.2) / 0.36)) : 0, no = t > 14.2;
  const sus = (lado: number): Passo[] => [[13.9, 14.02, { f: cara(CARA.ue, { olhar: [lado * 0.5, -0.9] }), cb: -10 * lado }, "o"], [14.17, 14.24, { f: cara(CARA.susto, { ro: 1.2, olhar: [lado * 0.6, 0.5] }), mE: [-190, -128], mD: [190, -128], fE: true, fD: true, tr: -7 * lado, cb: 0, pe: [[-16, 0], [16, 0]] }, "o"], [14.56, 14.66, { mE: [-140, 20], mD: [140, 20], tr: -5 * lado, q: [0, 14] }, "b"], [14.68, 14.8, { q: [0, 0], f: lado > 0 ? BOMRI : cara(CARA.susto, { ro: 1.05, olhar: [-0.6, 0.6] }) }]];
  const H = S(q, { f: BOM, vira: 0.6, mD: [140, -20], mE: [-96, 168] }, sus(1), 1), A = S(q, { f: cara(CARA.neutro, { olhar: [-0.6, 0] }), vira: -0.6, mE: [-104, 176], mD: [104, 176] }, sus(-1), 6);
  if (pulo) { H.lid = A.lid = 0; for (const X of [H, A]) X.pe = [[-26, -34], [26, -20]]; }
  const C = camera("s11", t), mh: Partial<Mais> = { hE: no ? "aberta" : "punho", hD: no ? "aberta" : "punho" }, sal = ramp(t, 14.2, 14.5), ch = { pos: [mix(-0.87, -0.72, sal), pulo, -0.4] as V3, larg: 860, sy: vivo(t, 0), t, sombra: 0.32 * (1 - pulo * 2) }, ca = { pos: [mix(0.86, 0.78, sal), pulo * 0.8, -0.3] as V3, larg: 860, sy: vivo(t, 2), t, sombra: 0.32 * (1 - pulo * 2) };
  return [...gentil("homem", HOMEM, H, mh, ch), ...gentil("amigo", AMIGO, A, mh, ca), ...(no ? [...rosto(C, 2.4, 450 + H.q[1], "homem", HOMEM, H, mh, ch), ...rosto(C, 2.2, 450 + A.q[1], "amigo", AMIGO, A, mh, ca)] : [])];
};
// s12 (14,8–15,5): o boi mete a cara no quadro e lambe o focinho
const s12 = (t: number): Sprite[] => {
  const q = doze(t), k = E1((t - 14.88) / 0.24), l = q > 15.12 && q < 15.42 ? (q - 15.12) / 0.3 : -1;
  const boi = B({ ...vida(t), capa: 0, yaw: 14 - 6 * ramp(q, 15.0, 15.15), pitch: -2, roll: -5 + 5 * k, cab: [20 * k, 0], olhar: l >= 0 ? [0, 0.35] : [0.1, 0], sob: 1, lid: l > 0.3 && l < 0.7 ? 0.5 : 0, feliz: q > 15.42 ? 1 : 0, sorri: 1, lingua: l, ab: l >= 0 ? 0.3 : 0, oE: 12 * onda(q, 3), oD: -12 * onda(q, 3) });
  const A = S(q, { f: cara(CARA.susto, { ro: 1.05, olhar: [-0.5, 0.5] }), vira: -0.6, mE: [-120, 60], mD: [120, 120], tr: 4 }, [[14.94, 15.06, { tr: 11, cb: 5, f: cara(CARA.esbugalhado, { olhar: [-0.8, 0.1], ro: 1.35, b: "O", ba: 0.6 }), mE: [-60, 20], mD: [150, 30], fE: true }, "b"], [15.26, 15.4, { cb: 9, f: cara(CARA.esbugalhado, { olhar: [-0.9, 0.2], ro: 1.2, b: "wave" }) }]], 6); A.lid = 0;
  const ma: Partial<Mais> = { hE: "aberta", hD: "aberta" }, ca = { pos: [0.33, 0, -0.5] as V3, larg: 800, sy: vivo(t, 2), t };
  return [bicho("boi", "boi", boi, { pos: [mix(-1.75, -0.68, k), 0, 0.62], perto: true, sombra: 0.7 }), ...gentil("amigo", AMIGO, A, ma, ca), ...rosto(camera("s12", t), 2.15, 450 + A.q[1], "amigo", AMIGO, A, ma, ca)];
};
// s13 (15,5–16,4): o burro brota de baixo em 15,8, orelhas em pé, mastigando feno
const s13 = (t: number): Sprite[] => {
  const q = doze(t), k = E1((t - 15.72) / 0.24), m = Math.sin((q - 15.9) * 15), ma = q > 15.95;
  const bu = B({ ...vida(t), capa: 0, yaw: q > 16.12 ? 10 * onda(q, 0.8) : 0, pitch: 4 - 8 * k, roll: ma ? 3 * m : 0, cab: [ma ? 5 * m : 0, ma ? 4 * Math.abs(m) : 0], feno: true, masca: ma ? m : 0, ab: ma ? 0.25 + 0.2 * Math.abs(m) : 0.15, sob: q < 16.05 ? 1 : 0.4, lid: q > 16.18 && q < 16.28 ? 1 : q > 16.05 ? 0.25 : 0, sorri: 0.7, olhar: q > 16.1 ? [0.5 * onda(q, 0.9), 0] : [0, -0.1], oE: -28 * (1 - k) + (q > 16.0 ? 16 * onda(q, 2.6) : 0), oD: -28 * (1 - k) - (q > 16.0 ? 16 * onda(q, 2.6, 0.3) : 0) });
  const H = S(q, { f: cara(BOM, { olhar: [0.5, 0.2] }), vira: 0.6, mE: [-96, 168], mD: [110, 90] }, [[15.8, 15.92, { f: cara(BOMRI, { b: "riso", ba: 0.5, bk: 0.7 }), cb: 6, tr: -5 }, "b"]], 1);
  return [bicho("burro", "burro", bu, { pos: [0.17, mix(-1.7, 0.06, k), 1.0], frente: true, sombra: 0, sx: 0.88, sy: 0.88 }), ...gentil("homem", HOMEM, H, {}, { pos: [-0.62, 0, -0.5], larg: 760, sy: vivo(t, 0), t })];
};
// ---- a fofoca. Janelas: A com peitoril em 0,9 (os dois de cotovelo nele), B/C/D de cima
const PEIT = 0.92, ZJ = -1.52;
const busto = (id: string, o: Parameters<typeof gentil>[1], P: Pose, x: Partial<Mais>, px: number, py: number, t: number, corta = 604, esc = 1, z = ZJ): Sprite[] => gentil(id, o, P, x, { pos: [px, py, z], corta, larg: 820, t, esc });
// s14 (16,4–17,4): "Endoidou!", ela, com a mão em concha
const s14 = (t: number): Sprite[] => {
  const q = doze(t), b = fala(4, t, 16.5, 17.12);
  const M = S(q, { f: cara(CARA.susto, { olhar: [0.6, 0], ro: 0.95 }), vira: 0.5, mE: [-120, 130], mD: [70, 132], fE: true, fD: true, tr: 0 }, [[16.44, 16.54, { mD: [150, -34], cD: 0.55, tr: 3, cb: 7, vira: 0.9, f: cara(CARA.susto, { olhar: [0.8, 0], ro: 1.05 }) }, "b"], [17.1, 17.22, { tr: 5, cb: 2, f: cara(CARA.sabido, { olhar: [0.8, 0], b: "aperta" }) }]], 3);
  if (q < 17.12) { M.f = cara(M.f, { b: b > 0.3 ? "O" : "dash", ba: cl(0.3 + b * 0.6) }); M.lid = 0; }
  const G = S(q, { f: cara(CARA.neutro, { o: ["dot", "dot"], olhar: [-0.6, 0] }), vira: -0.6, mE: [-86, 140], mD: [110, 138], fE: true, fD: true, tr: -6, cb: -4 }, [[16.78, 16.9, { f: cara(CARA.queixo, { olhar: [-0.7, 0], ro: 1, ba: 0.3 }), tr: 3, cb: 4, q: [6, -8] }, "b"], [17.14, 17.28, { f: cara(CARA.sobrancelha, { olhar: [-0.7, 0], b: "smirk" }), cb: -4, tr: -3 }]], 5);
  return [...busto("gordo", GORDO, G, {}, -2.8, PEIT, t), ...busto("mulher", MULHER, M, { hD: "concha", aD: -60 }, -3.5, PEIT, t, 604, 1, ZJ + 0.03)];
};
// s15 (17,4–18,35): janelas de cima; uma cabeça de cada vez, cochichando para a do lado
const s15 = (t: number): Sprite[] => {
  const q = doze(t), sobe = (a: number) => 330 * (1 - E1((q - a) / 0.2)), W: [string, Parameters<typeof gentil>[1], number, number, number, number, number][] = [["moco", MOCO, -4.0, 2.56, 17.52, 0.8, 3], ["avo", AVO, -3.0, 2.76, 17.74, -0.8, 7], ["lenco", LENCO, -2.0, 2.56, 17.96, -0.8, 9]];
  const out: Sprite[] = [];
  for (const [id, R0, x, y, a, dir, sd] of W) { if (t < a) continue; const coch = q > a + 0.3, P = S(q, { f: cara(CARA.espia, { olhar: [dir * 0.9, 0] }), vira: dir, mE: [-90, 150], mD: [90, 150], fE: true, fD: true, tr: -4 * dir }, [[a + 0.22, a + 0.34, { f: cara(CARA.sabido, { olhar: [dir * 0.8, 0], b: "aperta" }), tr: 7 * Math.sign(dir), cb: 5 * Math.sign(dir), ...(dir > 0 ? { mD: [98, 0] as [number, number] } : { mE: [-98, 0] as [number, number] }) }, "b"]], sd); P.q = [P.q[0] + (coch ? 3 * onda(q, 4, sd) : 0), sobe(a)]; out.push(...busto(id, R0, P, dir > 0 ? { hD: "concha", aD: -60 } : { hE: "concha", aE: 60 }, x, y, t, 590, 0.94)); }
  const G = S(q, { f: cara(CARA.ue, { olhar: [0.3, -0.9] }), vira: 0.4, mE: [-86, 140], mD: [110, 138], fE: true, fD: true, cb: 4 }, [], 5), M = S(q, { f: cara(CARA.sabido, { olhar: [0.4, -0.8] }), vira: 0.6, mE: [-120, 130], mD: [70, 132], fE: true, fD: true, cb: -4 }, [], 3);
  return [...busto("gordo", GORDO, G, {}, -2.8, PEIT, t), ...busto("mulher", MULHER, M, {}, -3.5, PEIT, t, 604, 1, ZJ + 0.03), ...out];
};
// s16 (18,35–19,75): ele imita orelha de burro ("Vai dar festa para bicho?"), ela não aguenta de rir
const s16 = (t: number): Sprite[] => {
  const q = doze(t), b = fala(4, t, 18.36, 19.62), ab = 12 * onda(q, 3.2), G = S(q, { f: cara(CARA.riso, { o: ["dot", "dot"], olhar: [0.1, 0], sob: [-5, -3, -5, -3] }), vira: -0.3, mE: [-92, 60], mD: [92, 60], fE: false, fD: false, tr: 0 }, [[18.4, 18.54, { mE: [-104, -312], mD: [84, -316], cE: -1, cD: -1, tr: -3, cb: -4 }, "b"], [19.2, 19.34, { cb: 7, tr: 4, f: cara(CARA.riso, { o: ["squeeze", "squeeze"] }) }, "b"]], 5);
  if (q > 18.5) { G.mE = [G.mE[0] - ab * 0.7, G.mE[1] + Math.abs(ab)]; G.mD = [G.mD[0] + ab * 0.7, G.mD[1] + Math.abs(ab)]; } G.f = b > 0.25 ? cara(G.f, { b: "grin", ba: cl(0.4 + b * 0.6) }) : cara(G.f, { b: "smileWide" }); if (q < 19.2) G.lid = 0;
  const ri = Math.abs(onda(q, 1.7)), M = soma(S(q, { f: cara(CARA.riso, { bk: 0.7, ba: 0.4 }), vira: 0.5, mE: [-118, 134], mD: [60, 132], fE: true, fD: true, tr: 2 }, [[18.62, 18.76, { f: cara(CARA.gargalha, { bk: 0.75 }), mD: [54, 26], tr: 7, cb: -6 }, "b"]], 3), { q: [0, 9 * ri], cb: 3 * ri }); M.f = cara(M.f, { ba: 0.4 + 0.5 * ri });
  return [...busto("gordo", GORDO, G, { hE: "aberta", hD: "aberta" }, -2.82, PEIT, t), ...busto("mulher", MULHER, M, { lagrima: q > 19.0 ? 1 + (Math.floor(q * 8) % 3) : 0, hD: "aberta" }, -3.5, PEIT, t, 604, 1, ZJ + 0.03)];
};
// s17 (19,75–20,95): o amigo não ri: olha a janela, volta, faz que sim
const s17 = (t: number): Sprite[] => {
  const q = doze(t), A = S(q, { f: cara(CARA.serio, { olhar: [-0.9, -0.1] }), vira: -1, mE: [66, 74], mD: [-62, 92], fE: true, fD: true, tr: 0, cb: -4 }, [[20.02, 20.2, { vira: -0.1, f: cara(CARA.serio, { o: ["dot", "dot"], olhar: [0, 0], b: "dash" }), cb: 0 }, "o"], [20.38, 20.5, { cd: [0, 12], cb: 3, f: cara(CARA.serio, { olhar: [0, 0.3] }) }], [20.5, 20.6, { cd: [0, -5], cb: 0 }], [20.62, 20.74, { cd: [0, 10], cb: 2 }], [20.76, 20.88, { cd: [0, 0], cb: 0, f: cara(CARA.serio, { o: ["dot", "dot"], b: "smirk", sob: [1, -3, 1, -3] }) }]], 6);
  return gentil("amigo", AMIGO, A, {}, { pos: [0.5, 0, 0.25], larg: 760, sy: vivo(t, 2), t });
};
// s18 (20,95–22,1): segura a capa aberta nas duas mãos, dá impulso, joga em 21,2 (ela voa e assenta em 21,42) e prende o broche em 21,5
const s18 = (t: number): Sprite[] => {
  const VOA = 21.21, POUSOU = 21.42, q = t > 21.0 && t < 21.5 ? t : doze(t), na = t < VOA, voa = !na && t < POUSOU, solta = t < BROCHE, br = t > BROCHE - 0.02 && t < BROCHE + 0.4 ? Math.sin(Math.PI * cl((t - BROCHE + 0.02) / 0.4)) : 0, C = camera("s18", t), BP: V3 = [-0.24, 0, 0.4], U = 0.0017;
  const f0 = cara(BOMRI, { olhar: [-0.5, 0] }), A = S(q, { f: cara(BOM, { olhar: [-0.7, 0.1], b: "smileWide" }), vira: -0.6, mE: [-184, -8], mD: [124, -14], fE: true, fD: true, tr: 0, q: [0, 0] }, [[21.03, 21.12, { mE: [-84, 34], mD: [196, 6], tr: 10, cb: 6, q: [18, 10], f: cara(CARA.forca, { o: ["dot", "dot"], b: "aperta", olhar: [-0.7, -0.2] }) }, "s"], [21.12, 21.2, { mE: [-250, -186], mD: [-164, -24], tr: -13, cb: -6, q: [-28, -14], vira: -0.9 }, "i"], [21.22, 21.32, { mE: [-304, -30], mD: [-210, 6], q: [-34, 12], f: cara(CARA.serio, { o: ["dot", "dot"], olhar: [-0.8, 0] }) }, "s"], [21.34, 21.44, { mE: [-292, 44], mD: [-222, 66], tr: -11, q: [-42, 48], cb: -2, f: cara(CARA.mira, { o: ["dot", "dot"], olhar: [-0.8, 0.5] }) }, "s"], [21.64, 21.78, { mE: [-120, 110], mD: [86, 150], tr: 4, cb: -3, q: [4, -4], vira: -0.7, f: f0 }, "b"], [21.86, 21.98, { cb: 4 }]], 6);
  if (t < 21.6) A.lid = 0;
  const px = mix(0.8, 0.64, ramp(t, 21.1, 21.36)), AP: V3 = [px, 0.035 * Math.sin(Math.PI * cl((t - 21.1) / 0.26)), 0.62], ponto = (h: [number, number], P: V3): [number, number] => { const [a, z] = noCartao(C, P, (h[0] - 300) * GENTE, (975 - h[1]) * GENTE, BP); return [830 + a / U, 1250 - z / U]; };
  const vt = vida(t).vento ?? 0, bal = na ? -90 * ramp(q, 21.03, 21.12) + 260 * ramp(q, 21.12, 21.2) + 8 * onda(q, 1.5) : 0;
  const pano = (): [number, number][] => { if (na) return mantoMao(ponto(maoEm(A, "E"), AP), ponto(maoEm(A, "D"), AP), 400 - 60 * ramp(q, 21.12, 21.2), bal, vt); const P0 = S(VOA, { mE: [-250, -186], mD: [-164, -24], q: [-28, -14] }, [], 6), p0: V3 = [mix(0.8, 0.64, ramp(VOA, 21.1, 21.36)), 0.035 * Math.sin(Math.PI * cl((VOA - 21.1) / 0.26)), 0.62], M0 = mantoMao(ponto(maoEm(P0, "E"), p0), ponto(maoEm(P0, "D"), p0), 340, 170, vt); return mantoVoa(M0, mantoBoi(vt), cl((t - VOA) / (POUSOU - VOA)), 330); };
  const M = solta ? pano() : undefined, ass = t >= POUSOU && t < 21.52, viraC = ramp(q, 21.08, 21.2) * (1 - ramp(q, 21.64, 21.78));
  const boi = B({ ...vida(t), capa: solta ? 0 : 1, ...(M && !na ? { manto: M } : {}), yaw: na ? 26 : 22 - 40 * viraC, pitch: ass ? 6 : q > 21.7 ? -10 : -6 * viraC, cab: [-108 * viraC, ass ? 0 : q > 21.7 ? -20 : -20 * viraC], olhar: na ? [0.7, 0.3 - 0.8 * ramp(q, 21.1, 21.2)] : voa ? [-0.5, -0.7] : q < 21.62 ? [0.2, 0.6] : [0, 0], lid: ass ? 1 : q > 21.7 ? 0.35 : 0, sob: na ? 0.8 : 1, sorri: q > 21.5 ? 1 : 0.4, brilha: br, oE: ass ? -20 : 0, oD: ass ? 20 : 0 });
  const bu = B({ ...vida(t, 4), yaw: 26, pitch: -4 + 5 * onda(q, 1.1), sob: 0.7, sorri: 1, olhar: [0.6, voa ? -0.7 : 0], feliz: q > 21.62 ? 1 : 0, oE: 10 * onda(q, 2), oD: q > 21.5 ? 18 * onda(q, 3) : 0 });
  const out = [bicho("burro", "burro", bu, { pos: [1.42, 0, -0.75], esp: true, sy: vivo(t, 3) }), bicho("boi", "boi", boi, { pos: BP, sy: ass ? 0.985 : 1 }), ...gentil("amigo", AMIGO, A, {}, { pos: AP, larg: 1040, t })];
  if (M && na) { const E0 = ponto(maoEm(A, "E"), AP), D0 = ponto(maoEm(A, "D"), AP), K = M.map((z) => [Math.round(z[0]), Math.round(z[1])] as [number, number]); out.push({ id: "capa", key: JSON.stringify([K, E0, D0].flat(2).map(Math.round)), w: 2000, h: 1290, pe: [830, 1250], ...naLinha(C, BP, U, 0.42), draw: (p) => { desManto(p, K); for (const [h, s] of [[E0, -1], [D0, 1]] as const) punho(p, h[0], h[1], s, AMIGO.pele); } }); }
  return out;
};
// s20 (23,75–25,05): noite de Natal: saem de casa com fogo na mão
const s20 = (t: number): Sprite[] => {
  const q = doze(t), out: Sprite[] = [];
  const vai = (id: string, o: Parameters<typeof gentil>[1], a: V3, b: V3, t0: number, t1: number, P0: Partial<Pose>, x: Partial<Mais>, sd: number, fim: Rosto) => {
    const k = cl((t - t0) / (t1 - t0)), e = k * (2 - k), pos: V3 = [mix(a[0], b[0], e), 0, mix(a[2], b[2], e)], anda = k < 1, un = GENTE * (o.crianca ? 0.76 : 1), v = Math.hypot(b[0] - a[0], b[2] - a[2]) / (t1 - t0), ps = anda ? passo((q - t0) * cadencia(v, 40, un) * 0.8, 40) : {};
    if (t < t0) return; const P = S(q, { f: CARA.neutro, ...P0, ...ps }, [[t1 - 0.1, t1 + 0.1, { f: fim }]], sd); out.push(...gentil(id, o, P, x, { pos, larg: 860, t, sy: vivo(t, sd) }));
  };
  vai("mulher", MULHER, [1.4, 0, -1.3], [0.98, 0, -0.05], 23.6, 24.9, { vira: -0.3, mE: [-96, 150], fD: true, mD: [172, 80], f: cara(BOM, {}) }, { iD: "vela", aD: 6 }, 3, cara(BOMRI, {}));
  vai("aldeao", ALDEAO, [1.2, 0, -0.9], [0.24, 0, 0.35], 23.55, 24.75, { vira: -0.2, mE: [-194, -30], fE: true, mD: [100, 150], f: cara(BOM, { o: ["dot", "dot"] }) }, { iE: "tocha", aE: -10 }, 4, cara(BOM, { olhar: [-0.4, -0.5], b: "o" }));
  vai("menina", MENINA, [0.8, 0, -0.5], [-0.5, 0, 0.6], 23.45, 24.6, { vira: -0.2, mD: [172, 90], fD: true, mE: [-90, 150], f: cara(BOMRI, {}) }, { iD: "vela", aD: 6 }, 8, cara(BOM, { b: "smileWide", olhar: [0, -0.4] }));
  return out;
};
export const DIA: Lista = { s01, s02, s03, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s20 };
