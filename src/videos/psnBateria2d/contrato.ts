// "NASCI COM 1% DE BATERIA" em 2D (teste das falas 1 a 5): tempo, lugares e câmera de cada plano. Coordenadas locais do lugar, em metros.
export type V3 = [number, number, number];
export type Lugar = "mat" | "rua" | "lad" | "pat";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export const FPS = 30, DUR = 24.9, PR = 46, INC = 0.3;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const ramp = (t: number, a: number, b: number) => ss((t - a) / (b - a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** mola: 0 a 1 passando do ponto e voltando */
export const mola = (k: number) => { k = cl(k); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };
/** pulso: sobe em `a` s depois de t0 e morre devagar */
export const pulso = (t: number, t0: number, a = 0.05, m = 7) => (t < t0 ? 0 : t < t0 + a ? (t - t0) / a : Math.exp(-(t - t0 - a) * m));
/** altura do chão: planeta pequeno (cai em curva) e ladeira que desce para +x */
export const solo = (x: number, z: number, inc = 0) => -(x * x + z * z) / (2 * PR) - inc * 16 * Math.tanh(x / 16) + (z < -3 ? 0.05 * (-z - 3) : 0);
/** batidas da história (s) */
export const T = { um: 4.04, tapa1: 7.96, tapa2: 8.29, menos1: 15.71, zero: 16.86, freia: 23.62 };
/** o corredor e o carrinho andam de verdade: a câmera e o elenco leem o mesmo caminho */
export const correX = (t: number) => -2.6 + 3.6 * (t - 13.55), cansaX = (t: number) => -0.5 + 0.62 * (1 - Math.exp(-(t - 16.1) * 3)), desceX = (t: number) => -3.3 + 4.4 * (t - 22), chegaX = (t: number) => -2.0 + 1.5 * eo((t - 23.28) / 0.5);

export type Plano = { id: string; a: number; set: Lugar; c: (u: number, k: number, t: number) => Cam; crash?: { at: number; k: number; look: V3 } };
/** d = afastamento da câmera em relação ao ponto olhado */
const longe = (c: Cam, d: number): Cam => ({ ...c, pos: c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * d) as V3 });
const de = (a0: Cam, b0: Cam, d = 1, a = longe(a0, d), b = longe(b0, d)) => (_: number, k: number): Cam => ({ pos: a.pos.map((v, i) => mix(v, b.pos[i], k)) as V3, look: a.look.map((v, i) => mix(v, b.look[i], k)) as V3, fov: mix(a.fov, b.fov, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });
export const PLANOS: Plano[] = [
  { id: "p01", a: 0, set: "rua", c: de({ pos: [0.55, 1.5, 5.3], look: [0.05, 0.92, -2], fov: 41, roll: 0.03 }, { pos: [0.05, 1.15, 3.7], look: [0, 0.82, -2], fov: 41 }) },
  { id: "p02", a: 1.05, set: "mat", c: de({ pos: [3.5, 1.75, 0.75], look: [0.4, 0.98, -1.25], fov: 42, roll: -0.03 }, { pos: [1.5, 1.5, 0.55], look: [-1.0, 1.0, -1.25], fov: 42 }) },
  { id: "p03", a: 2.2, set: "mat", c: de({ pos: [-0.8, 1.35, 0.55], look: [-1.18, 1.08, -1.2], fov: 38 }, { pos: [-1.1, 1.2, 0.1], look: [-1.2, 1.06, -1.2], fov: 38, roll: 0.025 }, 1.2) },
  { id: "p04", a: 3.33, set: "mat", crash: { at: T.um, k: 0.8, look: [0, 1.06, -1.2] }, c: de({ pos: [0.5, 1.55, 1.15], look: [0.05, 1.1, -1.2], fov: 38 }, { pos: [0.06, 1.2, 0.3], look: [0, 1.07, -1.2], fov: 38 }, 1.12) },
  { id: "p05", a: 4.93, set: "mat", c: de({ pos: [0.1, 1.2, 1.75], look: [1.42, 1.12, -1.2], fov: 42, roll: -0.03 }, { pos: [0.55, 1.35, 1.35], look: [1.4, 1.14, -1.2], fov: 44, roll: 0.02 }) },
  { id: "p06", a: 6.47, set: "mat", c: de({ pos: [0.1, 1.55, 2.1], look: [0.36, 1.18, -1.2], fov: 38 }, { pos: [0.3, 1.35, 1.35], look: [0.34, 1.18, -1.2], fov: 38, roll: 0.02 }, 1.42) },
  { id: "p07", a: 7.55, set: "mat", c: de({ pos: [-0.25, 1.2, 1.35], look: [0.36, 1.16, -1.2], fov: 37, roll: -0.025 }, { pos: [0.1, 1.2, 1.05], look: [0.25, 1.16, -1.2], fov: 37 }, 1.5) },
  { id: "p08", a: 8.75, set: "mat", c: de({ pos: [0.9, 1.15, 1.5], look: [0.72, 1.36, -1.0], fov: 38 }, { pos: [0.75, 1.25, 1.2], look: [0.84, 1.4, -1.0], fov: 37, roll: 0.02 }, 1.35) },
  { id: "p09", a: 9.44, set: "mat", c: de({ pos: [0.5, 1.5, 0.95], look: [0.8, 1.38, -0.9], fov: 37 }, { pos: [0.66, 1.52, 0.6], look: [0.84, 1.4, -0.9], fov: 36, roll: -0.02 }, 1.85) },
  { id: "p10", a: 10.62, set: "rua", c: de({ pos: [0.1, 0.78, 1.15], look: [0.0, 0.7, 0], fov: 36 }, { pos: [0.6, 1.15, 3.1], look: [0.0, 0.72, 0], fov: 38, roll: 0.02 }) },
  { id: "p11", a: 12.0, set: "rua", c: de({ pos: [-1.0, 1.5, 4.9], look: [-0.1, 0.8, -0.6], fov: 41, roll: 0.02 }, { pos: [0.7, 1.25, 4.3], look: [0.1, 0.8, -0.6], fov: 41 }) },
  { id: "p12", a: 13.55, set: "rua", c: (u, k, t) => ({ pos: [correX(t) - 0.55 + 0.5 * k, 0.95, 3.3 - 0.3 * k], look: [correX(t) + 0.1, 0.72, 0.2], fov: 41, roll: -0.03 + 0.03 * k }) },
  { id: "p13", a: 14.78, set: "rua", c: de({ pos: [2.5, 1.1, 2.5], look: [2.88, 0.84, 0], fov: 38 }, { pos: [2.95, 1.05, 2.1], look: [2.92, 0.86, 0], fov: 37, roll: 0.03 }, 1.2) },
  { id: "p14", a: 16.1, set: "rua", crash: { at: T.zero, k: 0.72, look: [0.09, 0.84, 0.2] }, c: de({ pos: [0.35, 1.2, 3.3], look: [-0.15, 0.74, 0.2], fov: 39, roll: 0.02 }, { pos: [0.0, 1.0, 2.6], look: [0.05, 0.76, 0.2], fov: 39 }, 1.12) },
  { id: "p15", a: 17.3, set: "rua", c: de({ pos: [0.8, 1.1, 2.6], look: [0.15, 0.84, 0.2], fov: 38 }, { pos: [0.3, 1.1, 2.2], look: [0.13, 0.88, 0.2], fov: 37, roll: -0.03 }, 1.25) },
  { id: "p16", a: 18.45, set: "rua", c: de({ pos: [-4.2, 0.85, 3.9], look: [-3.55, 0.66, 0], fov: 41, roll: -0.02 }, { pos: [-3.3, 0.95, 3.3], look: [-3.4, 0.68, 0], fov: 41 }) },
  { id: "p17", a: 19.98, set: "pat", c: de({ pos: [-0.7, 0.95, 4.3], look: [0, 0.95, 0], fov: 42, roll: 0.02 }, { pos: [0.1, 0.9, 3.8], look: [0, 0.92, 0], fov: 42 }) },
  { id: "p18", a: 20.74, set: "pat", c: de({ pos: [0.3, 1.1, 2.35], look: [0.1, 0.9, 0.3], fov: 37 }, { pos: [0.02, 1.04, 1.8], look: [0.06, 0.94, 0.3], fov: 36, roll: 0.03 }, 1.25) },
  { id: "p19", a: 22.0, set: "lad", c: (u, k, t) => ({ pos: [desceX(t) + 0.9 - 0.7 * k, solo(desceX(t), 0, INC) + 1.1, 5.6 - 0.4 * k], look: [desceX(t) + 0.26, solo(desceX(t), 0, INC) + 0.72, 0], fov: 41, roll: 0.05 - 0.02 * k }) },
  { id: "p20", a: 23.28, set: "pat", c: de({ pos: [0.4, 1.3, 5.9], look: [0.06, 0.9, -0.6], fov: 42, roll: -0.02 }, { pos: [0.0, 1.2, 5.2], look: [0.1, 0.86, -0.6], fov: 42 }, 1.05) },
];
export const planoIdx = (t: number) => { let i = 0; while (i + 1 < PLANOS.length && t >= PLANOS[i + 1].a - 1e-4) i++; return i; };
export const planoFim = (i: number) => PLANOS[i + 1]?.a ?? DUR;
