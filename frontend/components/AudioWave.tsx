"use client";

import React from "react";

type Props = {
  active?: boolean;
  tone?: "cyan" | "emerald" | "amber" | "red";
  bars?: number;
  height?: number;
};

const TONES = {
  cyan: "from-cyan-400 to-indigo-400",
  emerald: "from-emerald-400 to-cyan-400",
  amber: "from-amber-400 to-orange-500",
  red: "from-red-500 to-rose-300",
};

const DELAYS = [0, 0.14, 0.28, 0.08, 0.22, 0.36, 0.12, 0.26, 0.04, 0.18, 0.32, 0.1, 0.24, 0.38];

export function AudioWave({ active = false, tone = "cyan", bars = 9, height = 22 }: Props) {
  return (
    <div
      className="flex items-end gap-[3px] shrink-0"
      style={{ height }}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, idx) => (
        <span
          key={idx}
          className={`w-[3px] rounded-full bg-gradient-to-t ${TONES[tone]} ${active ? "eq-bar" : "eq-bar-idle"}`}
          style={{
            height: `${height}px`,
            animationDelay: `${DELAYS[idx % DELAYS.length]}s`,
            animationDuration: active ? `${0.68 + (idx % 4) * 0.14}s` : `${1.9 + (idx % 3) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}
