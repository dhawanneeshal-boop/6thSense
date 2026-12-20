"use client";

import React from "react";
import type { RiskLevel } from "@/lib/types";

type Props = {
  score: number;
  level: RiskLevel;
  size?: number;
};

export function RiskGauge({ score, level, size = 132 }: Props) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  const palette =
    level === "RED"
      ? { stroke: "#ef4444", glow: "rgba(239,68,68,0.65)", text: "text-red-300", track: "rgba(239,68,68,0.16)", label: "SCAM RISK" }
      : level === "AMBER"
      ? { stroke: "#f59e0b", glow: "rgba(245,158,11,0.55)", text: "text-amber-300", track: "rgba(245,158,11,0.15)", label: "CAUTION" }
      : { stroke: "#10b981", glow: "rgba(16,185,129,0.45)", text: "text-emerald-300", track: "rgba(16,185,129,0.14)", label: "SAFE" };

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-label={`Risk score ${clamped} out of 100`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={palette.track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={palette.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.4s ease",
            filter: `drop-shadow(0 0 8px ${palette.glow})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono text-3xl font-bold leading-none tabular-nums transition-colors duration-300 ${palette.text}`}>
          {clamped}
        </span>
        <span className="text-[10px] font-mono text-slate-400 mt-1 tracking-widest uppercase">
          / 100
        </span>
        <span className={`text-[9px] font-semibold tracking-widest uppercase mt-1 ${palette.text}`}>
          {palette.label}
        </span>
      </div>
    </div>
  );
}
