"use client";

import React from "react";
import type { RiskPayload } from "@/lib/types";
import { RiskGauge } from "./RiskGauge";
import { ArrowLeftIcon, CheckIcon, CloseIcon, RotateIcon, ShieldAlertIcon, ShieldIcon } from "./Icons";
import { getGuidanceForIndicator } from "@/lib/scam-guidance";

type Props = {
  open: boolean;
  summary: RiskPayload;
  durationLabel: string;
  lineCount: number;
  onClose: () => void;
  onRestart: () => void;
  onBackHome: () => void;
};

export function SummaryModal({ open, summary, durationLabel, lineCount, onClose, onRestart, onBackHome }: Props) {
  if (!open) return null;

  const isRed = summary.level === "RED";
  const isAmber = summary.level === "AMBER";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
    >
      <div
        className={`relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 modal-pop max-h-[90vh] overflow-y-auto ${
          isRed ? "glass-red border-red-400/50" : isAmber ? "glass-amber border-amber-400/40" : "glass-strong border-emerald-400/30"
        }`}
      >
        <button
          onClick={onClose}
          aria-label="Close summary"
          className="absolute right-4 top-4 h-9 w-9 rounded-full border border-white/15 bg-black/30 text-slate-300 hover:text-white flex items-center justify-center transition"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <RiskGauge score={summary.score} level={summary.level} size={136} />
          <div className="flex-1 text-center sm:text-left">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
                isRed
                  ? "bg-red-500/20 text-red-200 border-red-400/50"
                  : isAmber
                  ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
                  : "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
              }`}
            >
              {isRed ? <ShieldAlertIcon className="h-3.5 w-3.5" /> : <ShieldIcon className="h-3.5 w-3.5" />}
              Call Summary · {summary.level}
            </span>
            <h2 id="summary-modal-title" className="mt-2.5 text-2xl font-bold text-white">
              {summary.label}
            </h2>
            <p className="mt-2 text-sm text-slate-200/90 leading-relaxed">{summary.recommended_action}</p>

            <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-3 text-xs font-mono">
              <div className="px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 text-slate-200">
                Duration: <span className="text-white font-semibold">{durationLabel}</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 text-slate-200">
                Lines analyzed: <span className="text-white font-semibold">{lineCount}</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-black/30 border border-white/10 text-slate-200">
                Signals: <span className="text-white font-semibold">{summary.indicators.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Indicators Breakdown */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300 mb-3">
            Detected Indicators
          </p>
          {summary.indicators.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 text-sm text-emerald-100">
              <CheckIcon className="h-4 w-4 text-emerald-300" />
              No suspicious scam signals were detected during this session.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {summary.indicators.map((ind) => {
                const g = getGuidanceForIndicator(ind.name);
                return (
                  <div key={ind.name} className="rounded-xl bg-black/35 border border-white/10 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{ind.label}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                        {g.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300/85 leading-relaxed">{g.why}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onRestart}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold btn-primary-glow text-slate-950"
          >
            <RotateIcon className="h-4 w-4" />
            Monitor New Call
          </button>
          <button
            onClick={onBackHome}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold border border-white/15 bg-white/5 hover:bg-white/10 text-white transition"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
