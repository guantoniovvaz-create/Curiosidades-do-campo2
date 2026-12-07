// Folha de prévia dos bonecos: antes (toon.ts) × depois (toon2.ts), corpo inteiro e closes das expressões.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, INK, Outfit, Expr, FrontOpts } from "../videos/pisa/toon";
import { bodyFront2 } from "../videos/pisa/toon2";

const ZE: Outfit = { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" };
const GUS: Outfit = { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" };
type Draw = typeof bodyFront;

const fig = (draw: Draw, o: Outfit, opts: FrontOpts) => {
  const cv = document.createElement("canvas"); cv.width = 600; cv.height = 1000;
  draw(new Pen(cv.getContext("2d")!), o, opts); return cv;
};
const W = 1920, H = 2000;

export const Bonecos: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#bfe3f5"); bg.addColorStop(1, "#e9f3d6"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const label = (t: string, x: number, y: number, size = 44, col = "#241726") => { g.font = `900 ${size}px sans-serif`; g.textAlign = "center"; g.fillStyle = col; g.fillText(t, x, y); };
    // linha 1: corpo inteiro
    g.fillStyle = "#ffffff55"; g.fillRect(0, 0, W / 2 - 10, 900); g.fillStyle = "#ffffff99"; g.fillRect(W / 2 + 10, 0, W / 2 - 10, 900);
    label("ANTES", W / 4, 70, 60); label("DEPOIS", (3 * W) / 4, 70, 60, "#1f6b3a");
    const full: [Draw, Outfit, FrontOpts, number][] = [
      [bodyFront, ZE, { expr: "smile", mode: "stand", seed: 3, facing: 1 }, 0], [bodyFront, GUS, { expr: "smile", mode: "stand", seed: 5, facing: -1 }, 1],
      [bodyFront2, ZE, { expr: "smile", mode: "stand", seed: 3, facing: 1 }, 2], [bodyFront2, GUS, { expr: "smile", mode: "stand", seed: 5, facing: -1 }, 3],
    ];
    for (const [d, o, op, i] of full) g.drawImage(fig(d, o, op), 0, 80, 600, 920, i * 480 - 30, 100, 540, 828);
    // linhas 2 e 3: closes das expressões (novo)
    const heads: [Outfit, Expr, string, Partial<FrontOpts>][] = [
      [ZE, "angry", "BRAVO", {}], [ZE, "angry_talk", "BRAVO FALANDO", {}], [ZE, "shock", "SUSTO", {}], [ZE, "grin", "FELIZ", {}], [ZE, "nervous", "NERVOSO", {}], [ZE, "relief", "ALÍVIO", {}],
      [GUS, "smile", "CALMO", {}], [GUS, "smile_talk", "EXPLICANDO", {}], [GUS, "nervous", "PREOCUPADO", {}], [GUS, "shock", "SUSTO", {}], [GUS, "laugh", "RISADA", {}], [GUS, "neutral", "PISCANDO", { blink: 1 }],
    ];
    heads.forEach(([o, e, t, extra], i) => {
      const col = i % 6, row = Math.floor(i / 6), x = col * 320, y = 940 + row * 520;
      g.fillStyle = row ? "#ffffff66" : "#ffffff44"; g.fillRect(x + 8, y, 304, 500);
      const cv = fig(bodyFront2, o, { expr: e, mode: "stand", seed: o === ZE ? 3 : 5, facing: o === ZE ? 1 : -1, ...extra });
      g.drawImage(cv, 90, 90, 420, 520, x + 12, y + 10, 296, 366 * 1.2);
      label(t, x + 160, y + 485, 34);
    });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
