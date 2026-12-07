// Bonecos v3 do canal (Seu Zé, Doutor Gustavo e figurantes): o mesmo traço chapado do toon.ts, com mais detalhe e
// mais expressão — orelhas, nariz, bochechas, olhos com íris e brilho, sobrancelhas grossas, bocas com dentes e língua,
// bigode farto, sombreado em duas tonalidades (recorte duro, "cel") com luz de borda, braços e pernas com volume,
// mãos com polegar, botas, gola, bolso, cinto, palha trançada no chapéu e costuras no boné.
// Mesma entrada do bodyFront (Pen, Outfit, FrontOpts) e mesmo espaço de desenho 600 x 1000 (sola em y = 975), com a
// cabeça no mesmo lugar: troque o import e o resto do episódio (câmeras, mangueira, pano) continua batendo.
import { Pen, Outfit, FrontOpts, Expr, INK, SKIN, Blob, blobPts, headBlob, thickAngle, mul, shade, mix, bodyFront, faceFront } from "./toon";

type P2 = [number, number];
const WHITE = "#ffffff", MOUTH = "#4a1520", TONGUE = "#e8707c", IRIS = "#6b4226", BLUSH = "#ff8f8f", RIMC = "#fff1c9";
const rad = (d: number) => (d * Math.PI) / 180;
const rotAbout = (q: P2, a: number, c: P2): P2 => [c[0] + (q[0] - c[0]) * Math.cos(a) - (q[1] - c[1]) * Math.sin(a), c[1] + (q[0] - c[0]) * Math.sin(a) + (q[1] - c[1]) * Math.cos(a)];
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map((q) => rotAbout(q, a, [cx, cy]));
const curve = (a: P2, k: P2, b: P2, n = 14): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return out;
};
const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};
const shift = (pts: P2[], dx: number, dy: number): P2[] => pts.map(([x, y]) => [x + dx, y + dy]);
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};
/** sombreado em duas tonalidades com recorte duro + luz de borda do lado da luz */
const cel = (p: Pen, pts: P2[], base: string, light: number, R: number, o: { sh?: number; k?: number; rim?: number; rimA?: number } = {}) => {
  const g = p.g, s = (o.sh ?? 0.2) * R, rimW = (o.rim ?? 0.05) * R, dx = Math.cos(light), dy = Math.sin(light), k = o.k ?? 0.8;
  p.path(pts, true); g.fillStyle = mul(base, [k, k * 0.97, Math.min(1, k * 1.06)]); g.fill();
  g.save(); p.path(pts, true); g.clip();
  const lit = shift(pts, dx * s, dy * s);
  p.path(lit, true); g.fillStyle = base; g.fill();
  if (rimW > 0) {
    g.save(); p.path(lit, true); g.clip();
    g.globalAlpha = o.rimA ?? 0.55; p.path(pts, true); g.lineWidth = 2 * rimW; g.strokeStyle = RIMC; g.stroke(); g.globalAlpha = 1;
    g.restore();
  }
  g.restore();
};
const softDot = (p: Pen, x: number, y: number, r: number, col: string, a: number) => {
  const g = p.g, [X, Y] = p.P(x, y), gr = g.createRadialGradient(X, Y, 0, X, Y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, col + "00");
  g.save(); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, Math.PI * 2); g.fill(); g.restore();
};

// ---------------- rosto ----------------
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** olhos [trás, frente], sobrancelhas [interna, externa] em u (+ = baixo), boca — mesmas expressões do toon.ts, com
 *  sobrancelhas mais marcadas e bochecha corada quando sorri. A fala troca só a boca (olhos iguais = sem "piscar"). */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK; blush?: number }> = {
  neutral: { eye: ["dot", "dot"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [5, -3], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-4, -4], mouth: "grin", blush: 1 },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-6, -5], mouth: "laugh", blush: 1 },
  whistle: { eye: ["dash", "dash"], brow: [-3, -5], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-5, 3], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-9, -8], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-3, 2], mouth: "smileWide", blush: 0.8 },
  relief_open: { eye: ["happy", "happy"], brow: [-3, 2], mouth: "grin", blush: 0.8 },
  dazed: { eye: ["spiral", "spiral"], brow: [-4, 3], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-4, 3], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [-1, -2], mouth: "smirk", blush: 0.5 },
  smile_closed: { eye: ["happy", "happy"], brow: [-1, -2], mouth: "smile", blush: 0.6 },
  lick: { eye: ["dot", "dot"], brow: [-1, -2], mouth: "lick" },
  angry: { eye: ["lid", "lid"], brow: [9, -4], mouth: "frown" },
  angry_talk: { eye: ["lid", "lid"], brow: [9, -4], mouth: "teeth" },
  talk: { eye: ["dot", "dot"], brow: [-2, -2], mouth: "o" },
  talk_wide: { eye: ["dot", "dot"], brow: [-3, -3], mouth: "O" },
  smile_talk: { eye: ["dot", "dot"], brow: [-2, -3], mouth: "grin", blush: 0.5 },
  happy_talk: { eye: ["happy", "happy"], brow: [-4, -4], mouth: "O", blush: 1 },
  nervous_talk: { eye: ["small", "small"], brow: [-5, 3], mouth: "o" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK => lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string, brow: number) => {
  const lw = 4.6 * u, lx = x + look * 3 * u;
  const open = (rx: number, ry: number, ir: number, lidY: number | null, tilt: number) => {
    const sc = ellPts(x, ey, rx, ry);
    p.poly(sc, WHITE, 0);
    p.clip(sc, () => {
      p.ell(lx, ey + 1.5 * u, ir, ir * 1.08, IRIS, 0);
      p.ell(lx, ey + 1.5 * u, ir * 0.55, ir * 0.6, INK, 0);
      p.dot(lx - ir * 0.35, ey - ir * 0.25, ir * 0.3, WHITE);
      p.dot(lx + ir * 0.35, ey + ir * 0.45, ir * 0.13, WHITE);
      if (lidY !== null) // pálpebra caída (bravo / cansado): pele por cima, inclinada para o centro
        p.poly([[x - rx - 2 * u, ey - ry - 2 * u], [x + rx + 2 * u, ey - ry - 2 * u], [x + rx + 2 * u, lidY + side * tilt * u], [x - rx - 2 * u, lidY - side * tilt * u]], mul(skin, [0.92, 0.84, 0.82]), 0);
    });
    p.poly(sc, null, 2.4 * u);
    if (lidY !== null) p.stroke([[x - rx - u, lidY - side * tilt * u], [x + rx + u, lidY + side * tilt * u]], lw);
    else p.arc(x, ey, rx + 0.6 * u, ry + 0.6 * u, 195, 345, lw * 0.95); // linha grossa da pálpebra de cima
  };
  switch (kind) {
    case "dot": open(8.6 * u, 10.6 * u, 6 * u, null, 0); break;
    case "small": open(8 * u, 9.6 * u, 3.6 * u, null, 0); break;
    case "lid": open(8.6 * u, 10.2 * u, 6 * u, ey - 2.5 * u + Math.max(0, brow) * 0.35 * u, brow > 3 ? 2.2 : 0); break;
    case "slit": open(8.6 * u, 10.2 * u, 6 * u, ey + 3.5 * u, 0); break;
    case "happy": p.arc(x, ey + 4 * u, 9 * u, 8 * u, 200, 340, lw * 1.1); p.stroke([[x + side * 8 * u, ey - 0.5 * u], [x + side * 12 * u, ey - 3 * u]], 2.2 * u); break;
    case "dash": p.stroke([[x - 9 * u, ey + u], [x + 9 * u, ey + u]], lw); p.stroke([[x + side * 8 * u, ey + u], [x + side * 11 * u, ey - 1.5 * u]], 2.2 * u); break;
    case "squeeze": p.stroke([[x + 7 * u * side, ey - 6 * u], [x - 6 * u * side, ey], [x + 7 * u * side, ey + 6 * u]], lw * 1.05); break;
    case "shock": case "shockHalf": {
      const sc = ellPts(x, ey - u, 12.5 * u, 13.5 * u);
      p.poly(sc, WHITE, 2.8 * u);
      p.dot(lx - side * 1.2 * u, ey + u, 3.2 * u); p.dot(lx - side * 1.2 * u - 1.2 * u, ey - 0.4 * u, 1 * u, WHITE);
      if (kind === "shockHalf") { p.clip(sc, () => p.poly([[x - 14 * u, ey - 16 * u], [x + 14 * u, ey - 16 * u], [x + 14 * u, ey - u], [x - 14 * u, ey - u]], skin, 0)); p.stroke([[x - 12.5 * u, ey - u], [x + 12.5 * u, ey - u]], 2.8 * u); }
      break;
    }
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 18; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.6 * u);
    }
  }
};

/** boca aberta em "D": fundo escuro, dentes de cima, língua, contorno */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number) => {
  const sh = ellPts(mx, y, rx, ry, 0, 180);
  p.poly(sh, MOUTH, 0);
  p.clip(sh, () => {
    p.poly([[mx - rx, y - u], [mx + rx, y - u], [mx + rx, y + 0.28 * ry], [mx - rx, y + 0.28 * ry]], WHITE, 0);
    p.ell(mx + 1.5 * u, y + ry * 0.95, rx * 0.55, ry * 0.5, TONGUE, 0);
  });
  p.poly(sh, null, 3.2 * u);
};
const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number) => {
  const mw = 4.6 * u, tick = (x: number, y: number, s: number) => p.stroke([[x, y], [x + s * 2.5 * u, y - 2.5 * u]], 2.4 * u);
  switch (kind) {
    case "dash": p.stroke([[mx - 7 * u, my], [mx, my + 0.6 * u], [mx + 7 * u, my - 0.6 * u]], mw); break;
    case "frown": p.arc(mx, my + 4 * u, 8 * u, 4.5 * u, 200, 340, mw); tick(mx - 8 * u, my + 3.5 * u, -1); tick(mx + 8 * u, my + 3.5 * u, 1); break;
    case "smirk": p.arc(mx + u, my - 4 * u, 9 * u, 5 * u, 10, 150, mw); tick(mx + 9.5 * u, my - 2.5 * u, 1); break;
    case "smile": p.arc(mx, my - 4 * u, 10 * u, 6 * u, 20, 160, mw); tick(mx - 9.5 * u, my - 2 * u, -1); tick(mx + 9.5 * u, my - 2 * u, 1); break;
    case "smileWide": p.arc(mx, my - 5 * u, 13 * u, 7.5 * u, 15, 165, mw); tick(mx - 12.5 * u, my - 3 * u, -1); tick(mx + 12.5 * u, my - 3 * u, 1); break;
    case "grin": dmouth(p, mx, my - 2 * u, 13 * u, 10 * u, u); break;
    case "laugh": dmouth(p, mx, my - u, 17 * u, 14 * u, u); break;
    case "o": { const sh = ellPts(mx + 3 * u, my, 4.6 * u, 5.6 * u); p.poly(sh, MOUTH, 0); p.clip(sh, () => p.ell(mx + 3 * u, my + 5 * u, 3.4 * u, 2.6 * u, TONGUE, 0)); p.poly(sh, null, 3 * u); break; }
    case "O": {
      const sh = ellPts(mx, my + 2 * u, 10 * u, 12.5 * u);
      p.poly(sh, MOUTH, 0);
      p.clip(sh, () => { p.poly([[mx - 11 * u, my - 12 * u], [mx + 11 * u, my - 12 * u], [mx + 11 * u, my - 7 * u], [mx - 11 * u, my - 7 * u]], WHITE, 0); p.ell(mx + u, my + 13 * u, 7 * u, 5.5 * u, TONGUE, 0); });
      p.poly(sh, null, 3.4 * u); break;
    }
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 14; i++) s.push([mx - 10 * u + i * 1.45 * u, my + 1.8 * u * Math.sin(i * 1.25)]); p.stroke(s, 3.6 * u); break; }
    case "teeth": {
      const sh: P2[] = [[mx - 13 * u, my - 5 * u], [mx + 13 * u, my - 5 * u], [mx + 11 * u, my + 6 * u], [mx - 11 * u, my + 6 * u]];
      p.poly(sh, MOUTH, 0);
      p.clip(sh, () => { p.poly([[mx - 14 * u, my - 6 * u], [mx + 14 * u, my - 6 * u], [mx + 14 * u, my - 0.5 * u], [mx - 14 * u, my - 0.5 * u]], WHITE, 0); p.poly([[mx - 14 * u, my + 2.2 * u], [mx + 14 * u, my + 2.2 * u], [mx + 14 * u, my + 7 * u], [mx - 14 * u, my + 7 * u]], WHITE, 0); });
      for (const j of [-1, 0, 1]) { p.stroke([[mx + j * 6 * u, my - 5 * u], [mx + j * 6 * u, my - 0.5 * u]], 1.4 * u); p.stroke([[mx + j * 5.5 * u, my + 2.2 * u], [mx + j * 5.5 * u, my + 6 * u]], 1.4 * u); }
      p.poly(sh, null, 3.2 * u); break;
    }
    case "lick": p.arc(mx, my - 4 * u, 10 * u, 6 * u, 20, 160, mw); p.ell(mx + 6 * u, my + 3.5 * u, 4 * u, 5 * u, TONGUE, 2.4 * u); break;
  }
};

const moustacheShape = (p: Pen, mx: number, my: number, u: number, col: string, stout: boolean, open: boolean) => {
  const k = stout ? 1.15 : 1, l = open ? -2.5 * u : 0;
  for (const s of [-1, 1]) {
    const pts: P2[] = [[mx, my - 3 * u + l], [mx + s * 7 * u * k, my - 5.5 * u + l], [mx + s * 15 * u * k, my - 3.5 * u + l], [mx + s * 21 * u * k, my + 1.5 * u + l],
      [mx + s * 19 * u * k, my + 5 * u + l], [mx + s * 13 * u * k, my + 3.2 * u + l], [mx + s * 9 * u * k, my + 5 * u + l], [mx + s * 4 * u * k, my + 3 * u + l], [mx, my + 3.5 * u + l]];
    p.poly(pts, col, 2.4 * u);
    p.stroke([[mx + s * 6 * u * k, my - 1.5 * u + l], [mx + s * 13 * u * k, my + 0.5 * u + l]], 1.4 * u, shade(col, 1.6));
  }
};

const face = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: number, skin: string,
  moustache: string | undefined, browCol: string, stout: boolean) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, ey = cy - 3 * u;
  for (const side of [-1, 1]) softDot(p, fx + side * 25 * u, cy + 12 * u, 11 * u, BLUSH, 0.22 + 0.2 * (F.blush ?? 0)); // bochechas
  for (const side of [-1, 1]) {
    const x = fx + side * 14.5 * u, kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    const [dI, dO] = F.brow, by = ey - (brim || 22) * u;
    eye(p, kind, x, ey, u, side, look, skin, dI);
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 8 * u, 10 * u, 4 * u, 200, 340, 5 * u, browCol);
    else taper(p, [x - side * 9 * u, by + dI * u], [x + side * 10 * u, by + dO * u], 7.5 * u, 3.4 * u, browCol);
  }
  // nariz: bolinha de pele com contorno embaixo e brilho
  const nx = fx + 1.5 * u * facing, ny = cy + 9 * u;
  p.ell(nx, ny, 7 * u, 6 * u, mul(skin, [1.0, 0.93, 0.9]), 0);
  p.arc(nx, ny, 7 * u, 6 * u, 20, 160, 2.6 * u);
  p.dot(nx - 2.5 * u, ny - 2 * u, 1.6 * u, "#ffffffb0");
  mouth(p, F.mouth, cx + 8 * u * facing, cy + 25 * u, u);
  if (moustache) moustacheShape(p, nx, cy + 17 * u, u, moustache, stout, F.mouth === "O" || F.mouth === "laugh" || F.mouth === "grin");
  if (expr === "nervous" || expr === "nervous_talk") { // gota de suor
    const sx = cx + 42 * u * (facing || 1), sy = cy - 24 * u;
    p.poly([[sx, sy - 7 * u], [sx + 4.5 * u, sy + 1 * u], [sx, sy + 5 * u], [sx - 4.5 * u, sy + 1 * u]], "#9fd4ff", 2 * u);
    p.dot(sx - 1.2 * u, sy, 1.2 * u, WHITE);
  }
};

// ---------------- chapéus ----------------
const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, facing: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 4.4 * u;
  const a = H.rot, R = (pts: P2[]) => rotPts(pts, a, cx, hc), deg = (a * 180) / Math.PI;
  const sag = (yb: number, wb: number): P2[] => { const b: P2[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; b.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); } return b; };
  if (o.hat === "straw") {
    const col = o.cap ?? "#e9cf86", yb = crown + 0.13 * HH, ht = 0.44 * HH, wb = 0.35 * W, wt = 0.27 * W;
    const [bx, by] = R([[cx, yb + 1 * u]])[0], brimP = ellPts(bx, by, 0.68 * W, 0.085 * HH, 0, 360, deg);
    // aba: palha com fios em raio, parte de baixo mais escura, borda desfiada
    p.poly(brimP, col, 0);
    p.clip(brimP, () => {
      p.ell(bx, by + 0.03 * HH, 0.66 * W, 0.06 * HH, mul(col, [0.78, 0.74, 0.7]), 0, 0, 360, deg);
      p.g.globalAlpha = 0.4;
      for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; p.stroke([[bx + Math.cos(t) * 0.3 * W, by + Math.sin(t) * 0.04 * HH], [bx + Math.cos(t) * 0.7 * W, by + Math.sin(t) * 0.09 * HH]], 1.1 * u, shade(col, 0.7)); }
      p.g.globalAlpha = 1;
    });
    p.poly(brimP, null, ow);
    for (let i = 0; i < 18; i++) { const t = Math.PI * (0.05 + (0.9 * i) / 17), x = bx + Math.cos(t) * 0.68 * W, y = by + Math.sin(t) * 0.085 * HH; p.stroke([[x, y], [x + Math.cos(t) * 2.5 * u, y + 3.2 * u]], 1.4 * u, shade(col, 0.6)); }
    // copa por cima da aba, com trançado e fita
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht + 4 * u], [cx - wt * 0.75, yb - ht - 0.04 * HH], [cx, yb - ht - 0.07 * HH], [cx + wt * 0.75, yb - ht - 0.04 * HH], [cx + wt, yb - ht + 4 * u]]);
    cel(p, body, col, light, wt, { sh: 0.25, k: 0.82, rim: 0.06 });
    p.clip(body, () => {
      p.g.globalAlpha = 0.45;
      for (let i = -14; i <= 14; i++) {
        const x = cx + i * 6 * u;
        p.stroke(R([[x, yb + 4 * u], [x + 0.6 * ht, yb - ht - 0.1 * HH]]), 1.3 * u, shade(col, 0.72));
        p.stroke(R([[x, yb + 4 * u], [x - 0.6 * ht, yb - ht - 0.1 * HH]]), 1.0 * u, shade(col, 1.08));
      }
      p.g.globalAlpha = 1;
      p.band(R([[cx - wt - 6 * u, yb - 0.11 * HH], [cx + wt + 6 * u, yb - 0.11 * HH]]), "#3a2a20", 0.12 * HH, 0.8 * u);
      p.stroke(R([[cx - wt - 6 * u, yb - 0.15 * HH], [cx + wt + 6 * u, yb - 0.15 * HH]]), 1.2 * u, "#5a4232");
    });
    p.poly(body, null, ow);
    p.stroke(R([[cx - 0.1 * wt, yb - ht - 0.06 * HH], [cx + 0.05 * wt, yb - ht + 0.08 * HH]]), 2 * u, shade(col, 0.7)); // amassado do topo
  } else if (o.hat === "cap") {
    const cut = crown + 0.21 * HH, n = hp.length, keep = (y: number) => y < cut;
    const startIdx = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([, y]) => keep(y)).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length < 3) return;
    const col = o.cap!;
    cel(p, arc, col, light, H.a, { sh: 0.22, k: 0.72, rim: 0.05 });
    p.clip(arc, () => { // gomos e costura da faixa
      for (const s of [-0.45, 0.05, 0.55]) p.stroke(curve([cx + s * 50 * u, crown - 2 * u], [cx + s * 60 * u + 4 * u * facing, crown + 0.15 * HH], [cx + s * 78 * u, cut + 2 * u]), 1.6 * u, shade(col, 0.62));
      p.g.setLineDash([2.5 * u, 2.5 * u]); p.stroke(sag(cut - 4 * u, 0.52 * W), 1.1 * u, shade(col, 1.5)); p.g.setLineDash([]);
    });
    p.poly(arc, null, ow);
    p.ell(cx + 3 * u * facing, crown - 0.6 * u, 4.5 * u, 3 * u, shade(col, 0.85), 2 * u); // botão do topo
    const lx = cx + 10 * u * facing, ly = crown + 0.17 * HH; // logo: folhinha num círculo claro
    p.ell(lx, ly, 8 * u, 7 * u, "#f3ecd2", 2 * u);
    p.poly([[lx - 4 * u, ly + 3 * u], [lx - 1 * u, ly - 4 * u], [lx + 4.5 * u, ly - 4.5 * u], [lx + 2 * u, ly + 2 * u]], "#3c8a4e", 1.2 * u);
    const s = facing || 1, [px, py] = R([[cx + s * 5 * u, cut + 1.5 * u]])[0]; // pala: costura clara
    const visor = ellPts(px, py, 34 * u, 0.06 * HH, 0, 180, deg);
    p.poly(visor, shade(col, 0.82), 0);
    p.clip(visor, () => p.ell(px, py - 0.02 * HH, 34 * u, 0.05 * HH, shade(col, 1.08), 0, 0, 180, deg));
    p.poly(visor, null, ow);
    p.g.setLineDash([2 * u, 2.2 * u]); p.arc(px, py, 28 * u, 0.05 * HH, 20, 160, 1 * u, shade(col, 1.6)); p.g.setLineDash([]);
  }
};

// ---------------- corpo ----------------
// cabeça um pouco maior (a 124 em vez de 118) e o centro dela no mesmo lugar do toon.ts (tronco/pernas compensam)
const BUILD = { adult: { a: 124, torso: 1.02, legs: 1.3, tw: 0.86 }, stout: { a: 124, torso: 1.08, legs: 1.24, tw: 0.98 }, kid: { a: 116, torso: 0.82, legs: 0.98, tw: 0.76 } };
const DEF_LIGHT = rad(-120);

/** membro com volume: contorno de tinta, cor por trechos (manga / pele) */
const limb = (p: Pen, pts: P2[], parts: { to: number; col: string; w: number }[], ow: number) => {
  const n = pts.length - 1, seg = (a: number, b: number) => pts.slice(Math.round(a * n), Math.round(b * n) + 1);
  let from = 0;
  for (const pr of parts) { const s = seg(from, pr.to); if (s.length > 1) p.stroke(s, pr.w + 2 * ow, INK); from = pr.to; }
  from = 0;
  for (const pr of parts) { const s = seg(from, pr.to); if (s.length > 1) p.stroke(s, pr.w, pr.col); from = pr.to; }
};
const hand = (p: Pen, x: number, y: number, u: number, skin: string, side: number, open = false) => {
  if (open) for (let i = 0; i < 4; i++) { const a = rad(-125 + i * 22), tx = x + side * Math.cos(a) * -11 * u, ty = y + Math.sin(a) * 11 * u; p.line([[x, y], [tx, ty]], skin, 4.2 * u); }
  p.ell(x, y, 8.5 * u, 8 * u, skin, 2.6 * u);
  p.ell(x - side * 6.5 * u, y - 3 * u, 3.6 * u, 4.6 * u, skin, 2.2 * u, 0, 360, -side * 30);
  p.stroke([[x + side * 1 * u, y - 2 * u], [x + side * 4 * u, y + 1 * u]], 1.4 * u, mul(skin, [0.8, 0.7, 0.68]));
};
const boot = (p: Pen, x: number, y: number, side: number, u: number, col: string) => {
  p.poly([[x - side * 7 * u, y - 10 * u], [x + side * 8 * u, y - 10 * u], [x + side * 17 * u, y - 3 * u], [x + side * 17 * u, y + 3 * u], [x - side * 8 * u, y + 3 * u], [x - side * 8 * u, y - 6 * u]], col, 2.8 * u);
  p.stroke([[x - side * 8 * u, y + 1 * u], [x + side * 17 * u, y + 1 * u]], 3 * u, mix(col, INK, 0.6));
  p.dot(x + side * 9 * u, y - 5 * u, 1.6 * u, shade(col, 1.6));
};

export const bodyFront2 = (p: Pen, o: Outfit, opts: FrontOpts) => {
  if (o.dress || o.rifle || o.sword || (o.hat && o.hat !== "straw" && o.hat !== "cap")) return bodyFront(p, o, opts);
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 4.4 * u, lw = 2.6 * u, polo = o.hat === "cap";
  const hairCol = polo ? "#3a2a1e" : "#7a6a5c", browCol = polo ? "#3a2a1e" : (o.moustache ?? "#3a2a20");
  // ---- pernas: calça com volume + botas ----
  p.rot = null;
  const leg = (h: P2, k: P2, f: P2, side: number) => {
    const pts = curve(h, k, f);
    limb(p, pts, [{ to: 1, col: o.pants, w: 17 * u }], lw);
    p.stroke(pts.slice(2, 11).map(([x, y]) => [x - side * 2.5 * u, y] as P2), 1.6 * u, mul(o.pants, [0.74, 0.74, 0.84])); // vinco
  };
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 12 * u];
      leg(h, k, f, side); boot(p, f[0], sole - 4 * u, side, u, o.boots);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = mode === "fall" ? 0 : Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 21 * u, fy = sole - 12 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      leg([hx, hipY], k, [fx, fy], side); boot(p, fx + side * 2 * u, fy + 8 * u, side, u, o.boots);
    }
  }
  // ---- tronco: gira nos quadris ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.82 * T.a, chin + 0.14 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 6 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  const arms: { pts: [P2, P2, P2]; side: number; open?: boolean }[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ side, pts: [sh(side), [tcx + side * (1.1 * T.a + 8 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 12 * u), torsoBot + 0.04 * HH]] });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ side, open: true, pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]] });
  else {
    arms.push({ side: -1, pts: hang(-1, -sw) });
    if (wave !== undefined) { const S = sh(1); arms.push({ side: 1, open: true, pts: [S, [tcx + 1.1 * T.a + 12 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 18 * u + 12 * u * wave, S[1] - 0.6 * HH]] }); }
    else arms.push({ side: 1, pts: hang(1, sw) });
  }
  const sleeveTo = polo ? 0.42 : 0.5; // Gustavo: polo de manga curta; Zé: manga dobrada no cotovelo
  for (const a of arms) {
    const pts = curve(a.pts[0], a.pts[1], a.pts[2]);
    limb(p, pts, [{ to: sleeveTo, col: o.jacket, w: 16 * u }, { to: 1, col: skin, w: 10.5 * u }], lw);
    const ci = Math.round(sleeveTo * (pts.length - 1)), [x0, y0] = pts[ci], [x1, y1] = pts[Math.max(0, ci - 1)];
    const dx = x0 - x1, dy = y0 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.band([[x0 + nx * 9 * u, y0 + ny * 9 * u], [x0 - nx * 9 * u, y0 - ny * 9 * u]], polo ? shade(o.jacket, 0.85) : mix(o.jacket, "#ffffff", 0.18), 4 * u, 1.3 * u, "round");
    hand(p, a.pts[2][0], a.pts[2][1], u, skin, a.side, a.open);
  }
  // camisa: sombreado duro, bolso, botões / placa da polo, dobras, cinto
  cel(p, tp, o.jacket, light, T.a, { sh: 0.24, k: 0.74, rim: 0.05 });
  p.clip(tp, () => {
    const pc = -(facing || 1), px = tcx + pc * 0.42 * T.a, py = chin + 0.36 * HH;
    p.poly([[px - 11 * u, py - 9 * u], [px + 11 * u, py - 9 * u], [px + 10 * u, py + 9 * u], [px - 10 * u, py + 9 * u]], shade(o.jacket, 0.92), 1.8 * u);
    p.poly([[px - 12 * u, py - 10 * u], [px + 12 * u, py - 10 * u], [px + 11 * u, py - 4 * u], [px - 11 * u, py - 4 * u]], shade(o.jacket, 1.05), 1.8 * u);
    if (polo) p.band([[px + 4 * u, py - 16 * u], [px + 4 * u, py - 2 * u]], "#3b5b9a", 2.2 * u, 0.8 * u, "round"); // caneta do agrônomo
    for (const s of [-1, 1]) p.stroke(curve([tcx + s * 0.92 * T.a, chin + 0.28 * HH], [tcx + s * 0.75 * T.a, chin + 0.42 * HH], [tcx + s * 0.85 * T.a, chin + 0.55 * HH]), 1.6 * u, mul(o.jacket, [0.7, 0.7, 0.78]));
    const bx = tcx + 2 * u * facing;
    if (polo) p.poly([[bx - 4 * u, chin], [bx + 4 * u, chin], [bx + 4 * u, chin + 0.36 * HH], [bx - 4 * u, chin + 0.36 * HH]], shade(o.jacket, 0.9), 1.4 * u);
    else p.stroke([[bx, chin + 0.04 * HH], [bx, torsoBot]], 1.6 * u, mul(o.jacket, [0.75, 0.75, 0.82]));
    for (let i = 0; i < (polo ? 2 : 4); i++) { const y = chin + 0.13 * HH + i * 0.16 * HH; p.dot(bx, y, 3 * u, INK); p.dot(bx, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
    const belt = "#4a2e1c", by = torsoBot - 0.09 * HH;
    p.band([[tcx - 1.3 * T.a, by], [tcx + 1.3 * T.a, by]], belt, 0.085 * HH, 1.6 * u);
    p.poly([[tcx - 6 * u, by - 5.5 * u], [tcx + 6 * u, by - 5.5 * u], [tcx + 6 * u, by + 5.5 * u], [tcx - 6 * u, by + 5.5 * u]], "#d8b04a", 2 * u);
    p.poly([[tcx - 2.5 * u, by - 2.5 * u], [tcx + 2.5 * u, by - 2.5 * u], [tcx + 2.5 * u, by + 2.5 * u], [tcx - 2.5 * u, by + 2.5 * u]], belt, 0);
  });
  p.inkRing(tp, ow, thick);
  const colC = polo ? shade(o.jacket, 1.08) : mix(o.jacket, "#ffffff", 0.12); // gola
  for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin + 3 * u], [tcx + s * 24 * u, chin - 5 * u], [tcx + s * 19 * u, chin + 15 * u], [tcx + s * 5 * u, chin + 13 * u]], colC, 2.4 * u);
  // ---- cabeça: gira com o corpo + inclinação própria no queixo ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  p.poly([[300 - 13 * u, chin - 12 * u], [300 + 13 * u, chin - 12 * u], [300 + 12 * u, chin + 8 * u], [300 - 12 * u, chin + 8 * u]], mul(skin, [0.86, 0.76, 0.74]), 2.2 * u); // pescoço
  for (const side of [-1, 1]) { // orelhas, atrás da cabeça
    const ex = 300 - facing * 5 * u + side * 0.95 * H.a, ey = hc + 0.06 * H.b;
    p.ell(ex, ey, 0.17 * H.a, 0.25 * H.a, skin, 3.2 * u);
    p.arc(ex + side * 1.5 * u, ey, 0.08 * H.a, 0.14 * H.a, side > 0 ? -70 : 110, side > 0 ? 70 : 250, 2 * u, mul(skin, [0.8, 0.66, 0.64]));
  }
  const hp = blobPts(300, hc, H);
  cel(p, hp, skin, light, H.a, { sh: 0.2, k: 0.86, rim: 0.045, rimA: 0.6 });
  void hairCol;
  p.inkRing(hp, ow, thick);
  // rosto antes do chapéu: sobrancelha levantada some por baixo da aba/pala (não risca o chapéu)
  // rosto: o do jeito antigo (pedido do dono, 07/12) — olhos de bolinha, sobrancelhas finas, boca simples, bigode fino
  faceFront(p, 300, hc, W, expr, facing, look, lid, !!o.hat && o.hat !== "cap", skin, o.moustache, o.build === "stout");
  void face; void browCol;
  hatOn(p, o, hp, H, 300, hc, light, facing);
  p.rot = null;
};
