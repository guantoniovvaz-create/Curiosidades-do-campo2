// Molde de capa do canal (composição `Capa`, 1080x1920): fundo de cor chapada com raios, o assunto do episódio
// bem grande, o Zé (ou o Gustavo) em close com emoção forte e um círculo vermelho no detalhe curioso.
// O título, o selo e a marca do canal entram depois com scripts/thumb.py (--bg-art). Ver ESTILO_2D.md.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, INK, Outfit, Expr } from "../videos/pisa/toon";
import { SUBJECTS } from "./subjects";

const OUT: Record<"ze" | "gus", Outfit> = {
  ze: { jacket: "#d6553a", pants: "#5a4636", boots: INK, hat: "straw", cap: "#ecd08a", moustache: "#3a2a20", skin: "#f3cfa6", buttons: "#f4e7c8" },
  gus: { jacket: "#d9bf84", pants: "#3b4f73", boots: "#4a3424", hat: "cap", cap: "#2f6b45", skin: "#e8b88e", buttons: "#8a7448" },
};
/** fundos aprovados: uma cor por vídeo, alternando, para o perfil virar uma coleção */
export const CAPA_BG: Record<string, [string, string]> = {
  amarelo: ["#ffc61a", "#ffdc5c"], vermelho: ["#e8352b", "#ff5a45"], azul: ["#1f8be0", "#4fb0ff"], verde: ["#21a65a", "#4cc97b"], roxo: ["#7a3fd1", "#9c66f0"],
};

export type CapaProps = {
  /** chave de SUBJECTS (ex.: "larva") */
  subject: string;
  who?: "ze" | "gus";
  expr?: Expr;
  bg?: keyof typeof CAPA_BG;
  /** escala do assunto (1 = 512 px de quadro → ~760 px) */
  subjectScale?: number;
  /** círculo vermelho em volta do assunto */
  ring?: boolean;
  /** espelha o assunto (deixe a cabeça do bicho para a ESQUERDA, longe do personagem) */
  flip?: boolean;
};

const W = 1080, H = 1920;

export const Capa: React.FC<CapaProps> = ({ subject, who = "ze", expr = "shock", bg = "amarelo", subjectScale = 1, ring = true, flip = false }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const [c0, c1] = CAPA_BG[bg] ?? CAPA_BG.amarelo;
    // fundo + raios saindo do assunto
    const cx = 400, cy = 1180;
    const rg = g.createRadialGradient(cx, cy, 80, cx, cy, 1500); rg.addColorStop(0, c1); rg.addColorStop(1, c0);
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = 0.18; g.fillStyle = "#ffffff";
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 2600, a, a + Math.PI / 36); g.closePath(); g.fill(); }
    g.restore();
    // assunto: grande, à esquerda/centro, com sombra
    const draw = SUBJECTS[subject];
    const sc = 1.35 * subjectScale, sw = 512 * sc;
    const sx = cx - sw / 2, sy = cy - sw * 0.62;
    if (draw) {
      const cv = document.createElement("canvas"); cv.width = cv.height = 512; draw(cv.getContext("2d")!);
      g.save(); g.fillStyle = "rgba(30,10,40,.28)"; g.beginPath(); g.ellipse(cx, sy + 500 * sc, sw * 0.42, 40, 0, 0, 7); g.fill(); g.restore();
      g.save(); if (flip) { g.translate(cx * 2, 0); g.scale(-1, 1); } g.drawImage(cv, sx, sy, sw, sw); g.restore();
    }
    if (ring) {
      for (const [w, c] of [[34, "rgba(0,0,0,.45)"], [20, "#ff2a2a"]] as [number, string][]) {
        g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(cx, sy + 395 * sc, sw * 0.5, sw * 0.3, -0.08, 0, 7); g.stroke();
      }
    }
    // personagem em close (cabeça + peito), cortado na base, à direita
    const pc = document.createElement("canvas"); pc.width = 600; pc.height = 1000;
    bodyFront(new Pen(pc.getContext("2d")!), OUT[who], { expr, mode: "stand", facing: -1, look: -0.7, seed: who === "ze" ? 3 : 5 });
    const k = 2.05; // 600x1000 → 1230x2050
    g.drawImage(pc, 1080 - 600 * k * 0.66, 1920 - 1000 * k * 0.6, 600 * k, 1000 * k);
  }, [subject, who, expr, bg, subjectScale, ring, flip]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
