// Quadro sépia de filme antigo (casa-grande, latão de leite com corrente e cadeado) — copiado de viralManga/ViralManga.tsx.
import React from "react";
import { AbsoluteFill } from "remotion";
const FF = "NunitoBlack, DejaVu Sans, sans-serif";
export const Sepia: React.FC<{ t: number; f: number; SEPIA: { a: number; b: number }; split: number }> = ({ t, f, SEPIA, split }) => {
  if (t < SEPIA.a || t >= SEPIA.b) return null;
  const k = t - SEPIA.a, o = Math.min(1, k / 0.18, (SEPIA.b - t) / 0.15), second = t >= split;
  const zoom = second ? 1.55 + 0.12 * (t - split) : 1.0 + 0.05 * k, cx = second ? 50 : 50, cy = second ? 58 : 50;
  const r = (i: number) => { const x = Math.sin((f + i * 7.13) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const sway = Math.sin(t * 2.2) * 2;
  return (
    <AbsoluteFill style={{ opacity: o, background: "#e9d3a6", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom.toFixed(3)})`, transformOrigin: `${cx}% ${cy}%` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <defs><radialGradient id="vg" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#2a1a08" stopOpacity=".75" /></radialGradient></defs>
          <rect width="1080" height="1920" fill="#e2c894" />
          <path d="M0 1080 Q300 1010 540 1050 T1080 1030 L1080 1920 L0 1920 Z" fill="#c9a36a" />
          {/* casa-grande */}
          <g transform="translate(120 560)" fill="#b58a52" stroke="#3a2410" strokeWidth="8">
            <path d="M0 220 L420 40 L840 220 Z" fill="#9a6a3a" />
            <rect x="40" y="220" width="760" height="300" />
            {[100, 220, 340, 460, 580, 700].map((x) => <rect key={x} x={x} y="260" width="44" height="220" fill="#d8b884" />)}
            {[160, 400, 640].map((x) => <rect key={x} x={x - 30} y="300" width="60" height="90" fill="#5a3a1a" />)}
          </g>
          {/* palmeiras e cerca */}
          {[[60, 980], [990, 960]].map(([x, y], i) => <g key={i} stroke="#3a2410" strokeWidth="8" fill="#8a6a3a"><path d={`M${x} ${y + 120} Q${x + 10} ${y - 200} ${x} ${y - 300}`} fill="none" strokeWidth="18" />
            {[-60, -20, 20, 60].map((a) => <path key={a} d={`M${x} ${y - 300} q${a * 2} ${-40 + Math.abs(a)} ${a * 4} ${60 + Math.abs(a)}`} fill="none" strokeWidth="14" />)}</g>)}
          {/* latão de leite com corrente e cadeado */}
          <g transform={`translate(540 1360) rotate(${sway.toFixed(2)})`} stroke="#2a1808" strokeWidth="12" strokeLinejoin="round">
            <path d="M-170 -240 L170 -240 L200 330 Q0 380 -200 330 Z" fill="#c8b48a" />
            <path d="M-110 -240 L-90 -360 L90 -360 L110 -240 Z" fill="#b8a47a" />
            <rect x="-110" y="-400" width="220" height="50" rx="16" fill="#a8946a" />
            <path d="M-150 -330 Q-260 -300 -230 -180" fill="none" strokeWidth="20" /><path d="M150 -330 Q260 -300 230 -180" fill="none" strokeWidth="20" />
            <text x="0" y="60" textAnchor="middle" fontFamily={FF} fontWeight={900} fontSize="120" fill="#5a3a1a" stroke="none">LEITE</text>
            {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx={-215 + i * 36} cy={-120 + 14 * Math.sin(i)} rx="22" ry="14" fill="none" stroke="#3a3a3a" strokeWidth="11" />)}
            <g transform="translate(0 -60)"><path d="M-48 -10 L-48 -70 Q0 -130 48 -70 L48 -10" fill="none" stroke="#2a2a2a" strokeWidth="22" />
              <rect x="-80" y="-20" width="160" height="140" rx="22" fill="#d4a63a" /><circle cx="0" cy="40" r="16" fill="#2a1808" /><rect x="-6" y="40" width="12" height="40" fill="#2a1808" /></g>
          </g>
          <rect width="1080" height="1920" fill="url(#vg)" />
        </svg>
      </div>
      {/* riscos e poeira do filme */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => r(i) > 0.4 && <line key={i} x1={r(i + 10) * 1080} y1="0" x2={r(i + 10) * 1080 + (r(i + 20) - 0.5) * 30} y2="1920" stroke="#3a2410" strokeOpacity={0.25 + 0.3 * r(i + 30)} strokeWidth={2 + 3 * r(i + 40)} />)}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={r(i + 50) * 1080} cy={r(i + 70) * 1920} r={1.5 + 5 * r(i + 90)} fill="#2a1808" fillOpacity={0.35 * r(i + 110)} />)}
      </svg>
      <AbsoluteFill style={{ background: "#5a3a10", opacity: 0.08 + 0.05 * r(200), mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

