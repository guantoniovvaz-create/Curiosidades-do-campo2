// Atuação do NT6, segunda parte (s19, s21, s23–s33 e s37–s41): a subida, a gruta, a palha, a alegria e a sala do Zé.
import { INK, Pen } from "../pisa/toon";
import { Sprite, V3 } from "./contrato";
import { BOCA, BOIZINHO, POUSA, T, brilho, menino, procissao, rajada, subida, surge } from "./trajetos";
import { CARA, CURVA, P2, Pose, TONHO_R, ZE, doze, elipse, gente, seq, soma } from "../mundoSaci/elenco_corpo";
import { bicho } from "./elenco_bichos";
import { ALDEAO, AMIGO, AVO, GURI, HOMEM, LENCO, MENINA, MOCO, MULHER, Mais, Roupa, VELHO, cara, gentil } from "./elenco_povo";
import { boizinho, corda, maoZe, oMenino } from "./elenco_miudos";
import { B, BOM, BOMRI, BOMSERIO, CONTA, Lista, TERNO, vida } from "./elenco_vila";
import { GENTE, cadencia, camera, cl, mix, naLinha, onda, passo, pz, ramp, vivo } from "./elenco_util";

const S = (q: number, ini: Partial<Pose>, passos: Parameters<typeof seq>[2], seed = 1): Pose => { const P = seq(q, ini, passos); if (pz(q, seed)) P.lid = 1; return P; };
const E1 = (k: number) => CURVA.b(k);



// s19 (22,1–23,75): o amigo de lanterna puxa os dois para dentro da gruta
const s19 = (t: number): Sprite[] => {
  const q = doze(t), x = subida(t), v = 2.3, some = (px: number) => 1 - cl((px - BOCA - 0.05) / 0.35), out: Sprite[] = [];
  const ps = passo(q * cadencia(v, 78, GENTE) * 0.62, 78), P = S(q, { f: cara(CARA.serio, { o: ["dot", "dot"], b: "dash", olhar: [0.6, 0] }), vira: 1, tr: 6, mD: [150, 40], fD: true, mE: [-150, 74], cE: 1, ...ps }, [[22.9, 23.05, { cb: -12, vira: -0.6, f: cara(BOM, { olhar: [-0.7, 0] }) }, "o"], [23.3, 23.42, { cb: 0, vira: 1, f: cara(CARA.serio, { o: ["dot", "dot"], b: "smirk", olhar: [0.6, 0] }) }, "o"]], 6);
  const fb = q * 1.55, fu = q * 2.0 + 0.3, bx = x - 1.68, ux = x - 3.66, pb = Math.abs(onda(t, 1.55)), pu = Math.abs(onda(t, 2.0));
  const boi = B({ ...vida(t), fase: fb % 1, yaw: 42 - (q > 22.7 && q < 23.1 ? 26 : 0), pitch: 2, cab: [4 * onda(q, 1.55), 8 * onda(q, 3.1)], sob: 0.5, lid: q > 22.9 && q < 23.0 ? 1 : 0.1, olhar: [0.5, -0.1], sorri: 1 });
  const bu = B({ ...vida(t, 5), fase: fu % 1, yaw: 38 + 20 * onda(q, 0.7), pitch: -4, cab: [5 * onda(q, 2), 8 * onda(q, 4)], sob: 0.8, olhar: [0.4, -0.5], sorri: 0.8, oE: 10 * onda(q, 2), oD: -10 * onda(q, 2) });
  const op = (px: number): Partial<Sprite> => { const k = some(px); return k >= 1 ? {} : { opac: Math.max(0.01, k) }; };
  if (some(x) > 0.02) out.push(...gentil("amigo", AMIGO, P, { lado: true, iD: "lanterna", bal: 1.2 * onda(q, 1.5) }, { pos: [x, 0, 0], larg: 860, t, ...op(x) }).map((s) => (some(x) < 1 ? { ...s, opac: Math.max(0.01, some(x)) } : s)));
  const mao: V3 = [x + (-150 + 6) * GENTE, (975 - 447 - 74) * GENTE, 0.05], pesc: V3 = [bx + 0.2, 0.9 + 0.012 * pb, 0.05]; if (some(x) > 0.5) out.push(corda("corda", pesc, mao, 34));
  const pescU: V3 = [ux + 0.16, 0.72, 0.05], traB: V3 = [bx - 1.0, 0.92, 0.05]; out.push(corda("corda2", pescU, traB, 9 + 5 * onda(q, 2.0)));
  out.push(bicho("boi", "boi", boi, { pos: [bx, 0.012 * pb, 0], ...op(bx) }), bicho("burro", "burro", bu, { pos: [ux, 0.012 * pu, 0] }));
  return out;
};

// s21 (25,05–27,2): a procissão; sete do povo, fogo alto
const FILA: { id: string; o: Roupa; x: number; z: number; f: number; m: Partial<Mais>; P: Partial<Pose>; sd: number }[] = [
  // da frente para o fim da fila. Fogo sempre para fora do rosto: vela na altura do peito, tocha alta e de braço aberto; criança só onde não há fogo atrás dela
  { id: "menina", o: MENINA, x: -0.86, z: 0.5, f: 0.3, m: { iD: "vela", aD: 6 }, P: { mD: [172, 92], mE: [-80, 150] }, sd: 8 },
  { id: "aldeao", o: ALDEAO, x: -1.43, z: -0.1, f: 0, m: { iD: "tocha", aD: 10 }, P: { mD: [196, -36], mE: [-90, 150] }, sd: 4 },
  { id: "mulher", o: MULHER, x: -2.1, z: -0.15, f: 0.8, m: { iD: "vela", aD: 6 }, P: { mD: [174, 78], mE: [-80, 140] }, sd: 3 },
  { id: "guri", o: GURI, x: -2.48, z: 0.5, f: 0.4, m: { iD: "lanterna" }, P: { mD: [128, 60], mE: [-90, 140] }, sd: 12 },
  { id: "moco", o: MOCO, x: -2.89, z: -0.12, f: 0.15, m: { iE: "tocha", aE: -10 }, P: { mE: [-196, -36], mD: [96, 140] }, sd: 9 },
  { id: "lenco", o: LENCO, x: -3.72, z: 0.1, f: 0.7, m: { iD: "vela", aD: 6 }, P: { mD: [172, 84], mE: [-80, 150] }, sd: 17 },
];
const s21 = (t: number): Sprite[] => {
  const q = doze(t), out: Sprite[] = [];
  for (const w of FILA) {
    const un = GENTE * (w.o.crianca ? 0.76 : 1), L = 76, ph = (tt: number) => (tt - 25.05) * cadencia(1.35, L, un) + w.f, sobe = q > T.tocha && (w.m.iD === "tocha" || w.m.iE === "tocha") ? E1((q - T.tocha) / 0.24) : q > T.vela && w.m.iD === "vela" ? E1((q - T.vela) / 0.24) : 0, ps = passo(ph(q), L);
    const P = S(q, { f: cara(w.sd % 2 ? BOMRI : BOM, w.sd % 2 ? {} : { olhar: [0.5, -0.4] }), vira: 0.85, tr: 4, fD: true, ...w.P, ...ps }, [], w.sd); if (w.m.iE) P.mE = [P.mE[0] - 4 * onda(ph(q), 1), P.mE[1] - 46 * sobe]; else P.mD = [P.mD[0] + 4 * onda(ph(q), 1), P.mD[1] - (w.m.iD === "vela" ? 30 : 46) * sobe]; P.cb = 3 * onda(ph(q), 1) - 4 * sobe;
    out.push(...gentil(w.id, w.o, P, { ...w.m, lado: true, bal: 1.3 * onda(ph(q), 1), aD: (w.m.aD ?? 0) + 3 * onda(ph(q), 1), aE: (w.m.aE ?? 0) - 3 * onda(ph(q), 1) }, { pos: [w.x + procissao(t), 0.02 * Math.abs(onda(ph(t), 1)), w.z], larg: 900, t, deita: -0.2 }));
  }
  return out;
};

// ---------------- na gruta: o boi à esquerda do cocho, o burro à direita
const BOIP: V3 = [-0.98, 0, -0.35], BURP: V3 = [0.98, 0, -0.35];
const boiG = (t: number, d: Parameters<typeof B>[0], pos: V3 = BOIP, perto = false, k = 1): Sprite => bicho("boi", "boi", B({ ...vida(t), lid: pz(t, 2) ? 1 : 0.12, ...d }), { pos, perto, sx: k, sy: k * vivo(t, 0), ...(pos[1] > 0.1 ? { sombra: 0 } : {}) });
const burG = (t: number, d: Parameters<typeof B>[0], pos: V3 = BURP, perto = false, k = 1): Sprite => bicho("burro", "burro", B({ ...vida(t, 5), lid: pz(t, 7) ? 1 : 0.1, ...d }), { pos, esp: true, perto, sx: k, sy: k * vivo(t, 2), ...(pos[1] > 0.1 ? { sombra: 0 } : {}) });
/** cabeça baixa sobre a palha */
const OLHAP = { yaw: 40, pitch: 30, cab: [60, 150] as P2, olhar: [0.5, 0.6] as P2 }, OLHAU = { yaw: 38, pitch: 30, cab: [70, 110] as P2, olhar: [0.5, 0.6] as P2 };

// s23 (29,15–30,25): o povo espia da boca da gruta
const s23 = (t: number): Sprite[] => {
  const q = doze(t), out: Sprite[] = [];
  const W: { id: string; o: Roupa; x: number; z: number; de: number; a: number; m: Partial<Mais>; P: Partial<Pose>; f: Pose["f"]; sd: number }[] = [
    { id: "velho", o: VELHO, x: 0.06, z: 4.75, de: 0, a: 29.1, m: {}, P: { tr: 1 }, f: cara(CARA.curioso, {}), sd: 2 },
    { id: "aldeao", o: ALDEAO, x: 0.54, z: 4.6, de: 0.8, a: 29.12, m: { iE: "tocha", aE: -5 }, P: { mE: [-153, -10], fE: true, tr: 2 }, f: cara(CARA.espia, { olhar: [0, 0.4], ro: 1.05 }), sd: 4 },
    { id: "mulher", o: MULHER, x: -0.69, z: 4.6, de: -0.8, a: 29.2, m: { iD: "vela", aD: 6 }, P: { mD: [84, 126], fD: true, tr: -2 }, f: cara(CARA.ue, { olhar: [0, 0.4] }), sd: 3 },
    { id: "menina", o: MENINA, x: 0.27, z: 4.2, de: 0.7, a: 29.32, m: { iE: "vela", aE: -6, joelho: true }, P: { mE: [-150, 104], fE: true, q: [0, 74], tr: 2 }, f: cara(CARA.curioso, { olhar: [0, 0.3] }), sd: 8 },
    { id: "guri", o: GURI, x: -0.31, z: 4.2, de: -0.7, a: 29.4, m: { iD: "lanterna" }, P: { mD: [120, 60], fD: true, q: [0, 74], tr: -2 }, f: cara(CARA.espia, { olhar: [0, 0.4], ro: 1.1 }), sd: 12 },
  ];
  for (const w of W) { const k = E1((t - w.a) / 0.34), P = S(q, { f: w.f, vira: w.x > 0 ? 0.4 : -0.4, tr: w.x > 0 ? 7 : -7, ...w.P }, [[29.78, 29.92, { cb: w.x > 0 ? 6 : -6, cd: [0, 8], f: w.sd % 2 ? cara(w.f, { sob: [-8, -5, -8, -5] }) : cara(w.f, { b: "o" }) }]], w.sd); out.push(...gentil(w.id, w.o, P, w.m, { pos: [w.x + w.de * (1 - k), 0, w.z], larg: 900, t, virado: true, sy: vivo(t, w.sd) })); }
  return out;
};
// s24 (30,25–31,05): só o boi: pisca devagar e olha para a câmera
const s24 = (t: number): Sprite[] => { const q = doze(t), k = ramp(q, 30.44, 30.6), l = q > 30.62 && q < 30.92 ? Math.sin(Math.PI * ((q - 30.62) / 0.3)) : 0; return [boiG(t, { yaw: mix(42, 14, k), pitch: mix(12, 0, k), cab: [mix(14, 0, k), mix(40, 34, k)], olhar: k > 0.5 ? [0, 0] : [0.5, 0.4], lid: k < 0.5 ? 0.25 : Math.max(0.12, l), sob: 0.2 + 0.6 * k, sorri: 0.9, oE: 8 * onda(q, 0.8), oD: q > 30.7 ? 16 * onda(q, 2.4) : 0 }, [-1.14, 0, -0.5], true)]; };
// s25 (31,05–31,75): o burro: mexe uma orelha
const s25 = (t: number): Sprite[] => { const q = doze(t), k = ramp(q, 31.16, 31.3); return [burG(t, { yaw: mix(40, 10, k), pitch: mix(10, -2, k), roll: -5 * k, cab: [0, mix(30, 22, k)], olhar: k > 0.5 ? [0, 0] : [0.5, 0.4], lid: q > 31.5 && q < 31.6 ? 1 : 0.1, sob: 0.3 + 0.7 * k, sorri: 1, oE: q > 31.22 && q < 31.62 ? -34 * Math.abs(onda(q, 2.5)) : 0, oD: 4 * onda(q, 1) }, [1.08, 0, -0.6], true)]; };
// s26 (31,75–33,8): os dois olham a palha vazia; em 32,9 se entreolham
const s26 = (t: number): Sprite[] => {
  const q = doze(t), k = q > 32.94 ? E1((q - 32.94) / 0.2) : 0, c = q > 33.3 ? ramp(q, 33.3, 33.42) : 0;
  return [boiG(t, { ...OLHAP, pitch: 26 - 22 * k, cab: [40 - 6 * k, 110 - 20 * k], olhar: c > 0.5 ? [0, 0] : k > 0.4 ? [0.8, 0] : [0.6, 0.7], sob: 0.3 + 0.7 * k, pena: 0.3 * k, yaw: 40 - 14 * c, sorri: 0.3 - 0.2 * k, lid: q > 32.4 && q < 32.52 ? 1 : 0.1 }, [-0.52, 0.21, -0.42], false, 0.5), burG(t, { ...OLHAU, pitch: 26 - 22 * k, cab: [60 - 6 * k, 84 - 14 * k], olhar: k > 0.4 ? [0.8, -0.1] : [0.6, 0.7], sob: 0.3 + 0.7 * k, pena: 0.4 * k, sorri: 0.2, oE: -20 * k + 6 * onda(q, 1.3), oD: 20 * k }, [0.2, 0.28, -0.44], false, 0.52)];
};
// s27 (33,8–35,35): cochicham; em 34,4 param, tiram o gorro, a boca fecha
const s27 = (t: number): Sprite[] => {
  const q = doze(t), out: Sprite[] = [], coch = q < 34.4, cala = q > 34.42;
  const W: { id: string; o: Roupa; x: number; z: number; dir: number; m: Partial<Mais>; P: Partial<Pose>; sd: number; gorro?: boolean }[] = [
    { id: "aldeao", o: ALDEAO, x: -0.57, z: 3.66, dir: 1, m: {}, P: { mD: [146, -56], fD: true, cD: 0.6 }, sd: 4 }, { id: "mulher", o: MULHER, x: -0.03, z: 3.74, dir: -1, m: {}, P: { mE: [-146, -56], fE: true, cE: 0.6 }, sd: 3 }, { id: "moco", o: MOCO, x: 0.5, z: 3.62, dir: -1, m: {}, P: { mE: [-150, -56], fE: true, cE: 0.6 }, sd: 9, gorro: true },
    { id: "guri", o: GURI, x: -0.24, z: 2.9, dir: 1, m: {}, P: { mD: [146, -48], fD: true, cD: 0.6 }, sd: 12, gorro: true }, { id: "menina", o: MENINA, x: 0.25, z: 2.9, dir: -1, m: {}, P: { mE: [-146, -48], fE: true, cE: 0.6 }, sd: 8 }];
  for (const w of W) {
    const a = 34.4 + (w.sd % 5) * 0.05, fc = cara(w.sd % 2 ? CARA.sabido : CARA.ue, { olhar: [w.dir * 0.8, 0], b: Math.floor(q * 9 + w.sd) % 3 ? "o" : "dash" });
    const P = S(q, { f: fc, vira: w.dir * 0.9, tr: 5 * w.dir, cb: 5 * w.dir, ...w.P }, [[a, a + 0.14, { vira: 0, tr: 0, cb: 0, f: cara(CARA.curioso, { b: "dash" }) }, "b"], ...(w.gorro ? [[a + 0.1, a + 0.18, { mE: [w.o.crianca ? -184 : -166, -74], fE: true }, "s"] as [number, number, Partial<Pose>, string]] : []), [a + 0.18, a + 0.34, w.gorro ? { mE: [w.o.crianca ? -134 : -120, -192], mD: [104, 130], fE: true, fD: true } : { mE: [-40, 96], mD: [40, 100], fE: true, fD: true, cb: 4 }, "s"], ...(w.gorro ? [[a + 0.38, a + 0.47, { mE: [w.o.crianca ? -196 : -168, -50] }, "s"] as [number, number, Partial<Pose>, string], [a + 0.47, a + 0.62, { mE: [-34, 112], mD: [40, 108], cb: 5, f: cara(TERNO, { b: "dash" }) }, "s"] as [number, number, Partial<Pose>, string]] : [[a + 0.45, a + 0.6, { f: cara(TERNO, { b: "dash" }) }] as [number, number, Partial<Pose>]])], w.sd);
    if (coch) P.q = [3 * onda(q, 3, w.sd * 0.2), 0]; if (w.o.crianca) P.q = [P.q[0], P.q[1] + 26];
    const sem = !!w.gorro && q > a + 0.36;
    out.push(...gentil(w.id, w.o, P, { hD: coch && w.dir > 0 ? "concha" : "punho", hE: coch && w.dir < 0 ? "concha" : "punho", aD: -60, aE: 60, semGorro: sem, iE: sem ? "gorro" : null }, { pos: [w.x, 0, w.z], larg: 820, t, sy: vivo(t, w.sd) }));
  }
  void cala; return out;
};
const DE_COQUE: Roupa = { ...MULHER, nome: "mulher_coque", cabeca: "coque", cabelo: "#8a4a2a" };
// s28 (35,35–37,3): ele abre os braços e conta; no "menino", embala; no "assim", mostra a palha
const s28 = (t: number): Sprite[] => {
  const q = doze(t), b = q > 35.7 ? 0.3 + 0.6 * Math.abs(Math.sin(q * 10.3)) : 0, P = S(q, { f: BOMSERIO, mE: [-70, 120], mD: [70, 120], fE: true, fD: true }, [[35.55, 35.68, { mE: [-60, 96], mD: [60, 96], q: [0, 8] }], [35.7, 35.92, { mE: [-196, -44], mD: [196, -44], q: [0, -6], cb: -3, f: CONTA }, "b"], [36.36, 36.56, { mE: [-52, 86], mD: [56, 96], q: [0, 0], cb: 7, tr: 2, f: cara(TERNO, { b: "grin", bk: 0.6 }) }, "s"], [36.98, 37.18, { mE: [-128, 96], mD: [128, 96], cb: 4, tr: 0, f: cara(BOM, { olhar: [0, 0.7] }) }, "b"]], 1);
  if (b && q < 36.98) P.f = cara(P.f, { ba: b }); if (q > 36.56 && q < 36.96) P.tr = 3 * onda(q, 1.6);
  // quem ouve, de costas, no pé do quadro: coque e xale, tranças, com os ombros à mostra; anda junto com a câmera para ficar no mesmo lugar da tela
  const C = camera("s28", t), cb = (id: string, o: Roupa, x: number, y: number, sd: number): Sprite[] => gentil(id, o, S(q, { cb: 3 * onda(q, 0.5, sd), tr: 2 * onda(q, 0.4, sd) }, []), { costas: true }, { pos: [C[0] + x, C[1] + y, C[2] - 2.15], larg: 760, t, sombra: 0, esc: 0.72 });
  return [boiG(t, { yaw: 28, pitch: 6, olhar: [0.6, -0.3], sob: 0.5, sorri: 0.8, cab: [0, 20 + 6 * onda(q, 0.5)] }), burG(t, { yaw: 26, pitch: 4, olhar: [0.6, -0.3], sob: 0.6, sorri: 0.8, cab: [0, 10], oE: q > 36.6 ? 12 * onda(q, 2) : 0 }), ...gentil("homem", HOMEM, P, { hE: "aberta", hD: "aberta" }, { pos: [0, 0, -0.95], larg: 900, sy: vivo(t, 0), t }), ...cb("mulher", DE_COQUE, -0.42, -1.6, 1), ...cb("menina", MENINA, 0.42, -1.45, 2)];
};
// s29 (37,3–38,55): o frio: mãos se esfregando, nariz corado, olhar doce
const s29 = (t: number): Sprite[] => {
  const q = doze(t), r = rajada(t), e = 13 * onda(q, 3.4), P = S(q, { f: BOMSERIO, vira: 0.2, mE: [-30, 70], mD: [32, 70], fE: true, fD: true, cb: 2 }, [[37.86, 37.98, { tr: -5, cb: -5, q: [-6, 10], f: cara(CARA.medo, { o: ["squeeze", "squeeze"], b: "dash" }), mE: [-22, 40], mD: [24, 38] }, "b"], [38.26, 38.42, { tr: 0, cb: 6, q: [0, 0], f: cara(BOM, { olhar: [0, 0.8] }), mE: [-26, 52], mD: [28, 52] }, "s"]], 1);
  P.mE = [P.mE[0] + e * 0.4, P.mE[1] - e]; P.mD = [P.mD[0] + e * 0.4, P.mD[1] + e]; if (r > 0.3) P.q = [P.q[0] + 2.5 * onda(q, 6), P.q[1]];
  return gentil("homem", HOMEM, P, { frio: 1, cora: 0.55, hE: "aberta", hD: "aberta", bal: -0.8 * r }, { pos: [0, 0, -0.9], larg: 800, sy: vivo(t, 0), t });
};
// s30 (38,55–39,85): os bichos aquecem a palha com o bafo; ele olha com carinho
const s30 = (t: number): Sprite[] => {
  const q = doze(t), so = cl(1.3 * Math.sin(((q - 38.7) / 0.62) * 6.283)) * (q > 38.7 ? 1 : 0), de = ramp(q, 38.55, 38.78);
  const P = S(q, { f: cara(BOM, { olhar: [0, 0.8] }), cb: 5, mE: [-46, 100], mD: [46, 100], fE: true, fD: true }, [[39.1, 39.26, { f: TERNO, cb: 9 }], [39.5, 39.66, { f: cara(BOMRI, { b: "smile" }), cb: 5 }]], 1);
  return [boiG(t, { ...OLHAP, yaw: 44, pitch: 14 + 18 * de + 5 * so, cab: [6 + 44 * de + 8 * so, 40 + 60 * de + 8 * so], sopra: so, sorri: so > 0.3 ? 0.3 : 0.9, lid: so > 0.5 ? 0.5 : 0.2 }, [-0.96, 0.04, -0.35], false, 0.8), burG(t, { ...OLHAU, yaw: 42, pitch: 14 + 18 * de + 5 * so, cab: [16 + 50 * de + 8 * so, 30 + 66 * de + 8 * so], sopra: so, sorri: so > 0.3 ? 0.3 : 0.9, lid: so > 0.5 ? 0.5 : 0.15, oE: -14, oD: 14 }, [0.84, 0.06, -0.35], false, 0.84), ...gentil("homem", HOMEM, P, {}, { pos: [0.05, 0, -0.95], larg: 760, sy: vivo(t, 0), t })];
};
// s31 (39,85–41,25): o aldeão esfrega os olhos, olha de novo; a luz dourada chega no rosto
const s31 = (t: number): Sprite[] => {
  const q = doze(t), e = 9 * onda(q, 4), lz = Math.round(brilho(t) * 8) / 8, P = S(q, { f: cara(CARA.neutro, { o: ["dot", "dot"], b: "dash", olhar: [0, 0.4] }), vira: 0, mE: [-84, 150], mD: [84, 150] }, [[40.02, 40.16, { cb: 5, f: cara(CARA.ue, { olhar: [0, 0.6] }), q: [0, 4] }, "b"], [40.32, 40.46, { mE: [-40, -122], mD: [40, -122], fE: true, fD: true, cE: 1, cD: 1, cb: 0, f: cara(CARA.gargalha, { b: "wave" }) }, "o"], [40.84, 40.92, { mE: [-98, 116], mD: [98, 116], cE: 0.55, cD: 0.55, cb: -4, q: [0, -8], f: cara(CARA.susto, { b: "O", ba: 0.5, ro: 1.15, olhar: [0, 0.5] }) }, "b"], [41.06, 41.2, { mE: [-34, 128], mD: [34, 128], cE: 0.6, cD: 0.6, cb: 3, q: [0, 0], f: cara(BOM, { b: "smileWide", olhar: [0, 0.5], sob: [-7, -2, -7, -2] }) }, "s"]], 4);
  if (q > 40.42 && q < 40.86) { P.mE = [P.mE[0] + e, P.mE[1] + e * 0.6]; P.mD = [P.mD[0] - e, P.mD[1] - e * 0.6]; P.lid = 0; } if (q > 40.84) P.lid = 0;
  return gentil("aldeao", ALDEAO, P, { luzR: lz, lagrima: q > 41.1 ? 1 : 0 }, { pos: [0.55, 0, 2.5], larg: 800, sy: vivo(t, 3), t });
};
// s32 (41,25–42,9): o Menino dormindo na palha; o boi e o burro olham com carinho
const s32 = (t: number): Sprite[] => {
  const q = doze(t), k = ramp(q, 41.5, 41.8);
  return [boiG(t, { yaw: 42, pitch: 30, cab: [20, 60 + 4 * onda(q, 0.4)], olhar: [0.5, 0.7], lid: q > 42.2 && q < 42.34 ? 1 : 0.3, sob: 0.5 * k, pena: 0.5, sorri: 1 }, [-0.54, 0.21, -0.42], false, 0.5), burG(t, { yaw: 40, pitch: 30, cab: [10, 40 + 4 * onda(q, 0.4, 0.3)], olhar: [0.5, 0.7], lid: q > 41.9 && q < 42.02 ? 1 : 0.25, sob: 0.6 * k, pena: 0.5, sorri: 1, oE: -16, oD: 16 }, [0.17, 0.28, -0.44], false, 0.5), ...oMenino(t, cl(menino(t) * 2.8))];
};
// s33 (42,9–45,55): foi uma alegria só
const s33 = (t: number): Sprite[] => {
  const q = doze(t), out: Sprite[] = [], ri = (s: number) => Math.abs(onda(q, 1.5, s)), lag = (s: number) => 1 + (Math.floor(q * 6 + s) % 4), lz = 0.35;
  const bota = (id: string, o: Roupa, pos: V3, P: Pose, x: Partial<Mais>, larg = 820) => out.push(...gentil(id, o, P, { luzR: lz, ...x }, { pos, larg, t, sy: vivo(t, pos[0] * 3) }));
  const kn = { q: [0, 196] as P2 };
  out.push(boiG(t, { yaw: 24, pitch: 0, cab: [0, 6 + 6 * onda(q, 0.7)], olhar: [0.2, 0.3], sorri: 1, feliz: q > 43.6 && q < 44.4 ? 1 : 0, sob: 0.6 }), burG(t, { yaw: 22, pitch: -6, cab: [0, -14 + 8 * onda(q, 1.1)], sorri: 1, ab: q > 43.3 && q < 44.1 ? 0.5 * ri(0) : 0, feliz: q > 43.3 && q < 44.1 ? 1 : 0, sob: 0.8, oE: 10 * onda(q, 1.6), oD: -10 * onda(q, 1.6) }, [0.95, 0, -0.35]));
  bota("homem", HOMEM, [-0.07, 0, -0.95], soma(S(q, { f: BOM, mE: [-44, 84], mD: [44, 92], fE: true, fD: true }, [[43.1, 43.28, { f: BOMRI, cb: 4 }], [44.2, 44.4, { mE: [-150, 10], mD: [150, 10], cb: -3, f: cara(BOMRI, {}) }, "b"]], 1), { tr: 1.5 * onda(q, 0.5) }), { hE: q > 44.2 ? "aberta" : "punho", hD: q > 44.2 ? "aberta" : "punho" });
  // abraço: a avó ajoelhada e a menina, de lado, uma nos braços da outra
  const emb = 3 * onda(q, 0.9), pu = q > 43.1 ? Math.abs(Math.sin((t - 43.1) * 7.2)) : 0, pal = 26 * ri(0.4);
  bota("avo", AVO, [-0.8, 0, 1.34], soma(S(q, { ...kn, f: cara(BOMRI, {}), vira: 1, tr: 2, cb: 2, mE: [-90, 120], mD: [226, 34], fD: true }, [], 7), { tr: emb }), { joelho: true, lagrima: lag(0) }, 900);
  const av = out[out.length - 1];
  bota("menina", MENINA, [-0.39, 0, 1.38], soma(S(q, { f: cara(BOMRI, {}), vira: -1, tr: -6, cb: -5, mE: [-170, 66], mD: [84, 130], fE: true }, [], 8), { tr: emb }), {});
  // o braço da avó passa por cima das costas da menina: o mesmo desenho, só o pedaço do braço, um palmo à frente
  out.push({ ...av, id: "avo_braco", key: `braco|${av.key}`, sombra: 0, ...naLinha(camera("s33", t), av.pos, av.un, 0.3), draw: (p) => { const g = p.g; g.save(); g.beginPath(); g.rect(450 + 112, 694, 340, 180); g.clip(); av.draw(p); g.restore(); } });
  // o velho ergue o cajado; a mulher ergue o braço; o guri pula de braços para cima; o aldeão, de joelhos, bate palmas
  bota("velho", VELHO, [-1.07, 0, 0.3], soma(S(q, { f: cara(BOM, { b: "smileWide", o: ["happy", "happy"] }), vira: 0.4, tr: 2, cb: 3, mE: [-130, -40], mD: [90, 110] }, [], 2), { q: [0, -6 * ri(0.1)], mE: [0, -22 * ri(0.1)] }), { iE: "cajado", lagrima: lag(2) });
  bota("mulher", MULHER, [1.11, 0, 0.4], soma(S(q, { f: cara(CARA.riso, { ba: 0.6, bk: 0.8 }), vira: -0.4, cb: -3, mE: [-30, 92], mD: [158, -190], fE: true, fD: true }, [], 3), { tr: 2.5 * onda(q, 1.1), q: [0, -8 * ri(0.3)], mD: [10 * onda(q, 3), 0] }), { hD: "aberta", lagrima: lag(3) }, 900);
  bota("aldeao", ALDEAO, [0.79, 0, 1.36], soma(S(q, { q: [0, 232], f: cara(CARA.gargalha, { ba: 0.5 }), vira: -0.5, cb: -4, mE: [-22, 84], mD: [26, 84], fE: true, fD: true }, [], 4), { cb: 3 * onda(q, 1.1), mE: [-pal, 0], mD: [pal, 0] }), { joelho: true, hE: "concha", hD: "concha" });
  out.push(...gentil("guri", GURI, S(q, { f: cara(BOMRI, { b: "riso", ba: 0.8 }), vira: -0.3, mE: [-190, -112 - 16 * pu], mD: [128, 74 - 8 * pu], fE: true, fD: true, pe: [[-10, -20 * pu], [10, -20 * pu]] }, [], 12), { luzR: lz, hE: "aberta", hD: "punho" }, { pos: [0.18, 0.08 * pu, 1.1], larg: 900, t, sombra: 0.24 }));
  return out;
};

// ---------------- hoje, na sala do Zé
// s37 (48,65–50,1): a mão do Zé pousa o boizinho em 49,75 e sai
const RY_BOI = 0.12; // giro da figura pousada em sala.ts (focinho para o cocho)
const s37 = (t: number): Sprite[] => {
  const vem = CURVA.o((t - 48.75) / 0.62), des = t < 49.5 ? 0 : ramp(t, 49.5, POUSA), sai = t > POUSA + 0.12 ? Math.pow(ramp(t, POUSA + 0.12, 50.15), 1.4) : 0, ergue = t > POUSA + 0.05 ? Math.pow(ramp(t, POUSA + 0.05, 50.1), 1.15) : 0, solta = ramp(t, POUSA + 0.02, POUSA + 0.12), C = camera("s37", t), UN = 0.00074;
  const pos: V3 = [BOIZINHO[0] + mix(0.42, 0, vem) + 0.16 * sai + 0.006 * onda(t, 1.3) * (1 - des), BOIZINHO[1] + mix(0.34, 0.11, vem) - 0.11 * des + 0.42 * ergue + 0.01 * onda(t, 0.9) * (1 - des), BOIZINHO[2]], rz = 0.06 * (1 - vem) - 0.05 * sai, tras = naLinha(C, pos, UN, -0.09), fr = naLinha(C, pos, UN, 0.09), yaw = Math.atan2(C[0] - pos[0], C[2] - pos[2]);
  const out = [maoZe("polegar", "polegar", 1 - solta, tras.pos, tras.un, rz + 0.17), maoZe("maoze", "mao", 1 - solta, fr.pos, fr.un, rz + 0.17)] /* +0,17: o braço vem mais de cima, a palma não encosta no rosto de Maria */;
  if (t < POUSA) out.push({ ...boizinho("boizinho", RY_BOI, yaw, (C[1] - pos[1]) / 0.19, Math.hypot(C[0] - pos[0], C[2] - pos[2]) / 0.19, pos), rotZ: rz });
  return out;
};
const NETA: Roupa = { ...MENINA, nome: "neta", tunica: "#e0607a", avental: undefined, hem: 116, meia: "#f7cda6", pe: "#f2ead8", cabelo: "#4a2a1a" };
// s38 (50,1–51,3): a família na sala, olhando o presépio
const s38 = (t: number): Sprite[] => {
  const q = doze(t), Z = S(q, { f: cara(CARA.orgulho, {}), vira: 0.9, mE: [-104, 178], mD: [-60, 90], fD: true, tr: 2, cb: 4 }, [[50.4, 50.56, { mD: [172, 0], tr: 5, cb: 2, f: cara(CARA.riso, { ba: 0.4 }) }, "b"], [50.9, 51.05, { mD: [150, 40], f: cara(CARA.orgulho, {}) }]], 1), To = S(q, { f: cara(CARA.curioso, { olhar: [-0.7, 0.3] }), vira: -0.9, mE: [-104, 170], mD: [104, 170], cb: -4 }, [[50.62, 50.76, { cb: 3, tr: -5, f: cara(CARA.orgulho, { b: "smileWide" }) }, "b"]], 7), N = S(q, { tr: 2 * onda(q, 0.7), mE: [-84, 120], mD: [84, 120] }, [[50.6, 50.75, { mD: [150, -60] }, "b"]], 8);
  return [gente("ze", ZE, Z, { pos: [-0.78, 0, -0.62], larg: 760, sy: vivo(t, 0) }) as Sprite, gente("tonho", TONHO_R, To, { pos: [0.84, 0, -0.5], larg: 700, sy: vivo(t, 2) }) as Sprite, ...gentil("neta", NETA, N, { costas: true, hD: q > 50.62 ? "aponta" : "punho" }, { pos: [0.36, 0, -0.1], larg: 760, esc: 0.86, t })];
};
// s39 (51,3–52,65): o Zé vira para quem assiste, ergue a sobrancelha e abre o braço para o lado, convidando para o presépio atrás dele
/** mão aberta de palma para cima em (x, y); `g` = giro em graus, `k` = abertura 0..1 */
const palma = (p: Pen, x: number, y: number, g: number, k: number) => {
  const a = (g * Math.PI) / 180, R = (q: P2): P2 => [x + q[0] * Math.cos(a) - q[1] * Math.sin(a), y + q[0] * Math.sin(a) + q[1] * Math.cos(a)], PELE = "#f3cfa6";
  const dedos = ([[20, -10, -40, 40], [25, -2, -20, 45], [25, 7, -2, 44], [20, 15, 16, 36]] as const).map(([bx, by, an, l]): P2[] => { const z = (an * k * Math.PI) / 180, L = l * (0.55 + 0.45 * k); return [R([bx - 8, by]), R([bx + L * Math.cos(z), by + L * Math.sin(z)])]; });
  const pol: P2[] = [R([-2, -10]), R([4 + 4 * k, -26 - 8 * k])];
  for (const d of [pol, ...dedos]) p.stroke(d, 23, INK); p.poly(elipse(x, y, 30, 25).map((q) => R([q[0] - x, q[1] - y])), PELE, 9);
  for (const d of [pol, ...dedos]) p.stroke(d, 12, PELE); p.poly(elipse(x, y, 23, 18).map((q) => R([q[0] - x, q[1] - y])), PELE, 0); p.stroke([R([-6, 4]), R([4, 9]), R([15, 6])], 3.5, "#d6a27a");
};
const s39 = (t: number): Sprite[] => {
  const q = doze(t), sob = (a: number, b: number): Pose["f"] => cara(CARA.sobrancelha, { o: ["dot", "dot"], b: "smileWide", sob: [a, a - 1, -b, -b + 1] });
  const Z = S(q, { f: cara(CARA.orgulho, {}), vira: 0.95, mE: [-104, 178], mD: [84, 150], cb: 5, tr: 3 }, [[51.42, 51.52, { cb: 9, vira: 0.95 }, "s"], [51.53, 51.72, { vira: -0.05, cb: -4, tr: -2, q: [-6, -6], f: cara(CARA.sobrancelha, { o: ["dot", "dot"], b: "smile", sob: [2, 1, -5, -4] }) }, "b"], [51.84, 51.92, { mD: [92, 128], fD: true, cb: -2, tr: 1, q: [2, 2] }, "s"], [52.0, 52.17, { mD: [200, 90], mE: [-104, 170], cb: -6, tr: -3, q: [-10, 0], f: sob(2, 5) }, "b"], [52.42, 52.54, { mD: [212, 86], cb: -3, f: sob(1, 7) }]], 1), k = Math.round(8 * ramp(q, 52.0, 52.14)) / 8;
  if (q > 51.4 && q < 51.52) Z.lid = 1;
  return [gente("ze", ZE, Z, { pos: [-0.47, 0, -0.6], larg: 800, sy: vivo(t, 0), tag: `mao${k}`, ex: { frente: (p, m) => { if (k > 0) palma(p, m.D[0] + 12, m.D[1] - 2, 0, k); } } }) as Sprite];
};
// s41 (54,12–55,17): o boi de capa e convite na boca surge na janela e pisca; o burro aparece do lado
const s41 = (t: number): Sprite[] => {
  const q = doze(t), k = surge(t), ku = E1((t - 54.68) / 0.24), ps = q > 54.78 && q < 55.02;
  const out = [bicho("boi", "boi", B({ ...vida(t), env: 1, yaw: -14, pitch: -4 + 10 * (1 - k), roll: ps ? 6 : -3, cab: [0, 4 * onda(q, 1)], sob: q < 54.7 ? 1 : 0.7, sorri: 1, pisco: ps ? 1 : 0, lid: 0, oE: 14 * onda(q, 2), oD: ps ? -20 : 0 }), { pos: [1.4, -1.05 + 1.27 * k, -2.45], frente: true, sombra: 0 })];
  if (t > 54.66) out.push(bicho("burro", "burro", B({ ...vida(t, 4), yaw: -20, pitch: -4, roll: 5 * onda(q, 1.2), sob: 1, sorri: 1, feliz: q > 54.98 ? 1 : 0, olhar: [-0.2, 0], oE: 14 * onda(q, 2.6), oD: -14 * onda(q, 2.6) }), { pos: [1.98, -1.1 + 1.34 * ku, -2.7], frente: true, sombra: 0 }));
  return out;
};

export const NOITE: Lista = { s19, s21, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s37, s38, s39, s41 };
