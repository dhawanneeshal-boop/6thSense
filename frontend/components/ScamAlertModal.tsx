"use client";

import React, { useEffect, useState } from "react";
import type { RiskPayload } from "@/lib/types";
import { getAggregatedDoSteps, getSayScripts } from "@/lib/scam-guidance";
import { CheckIcon, CloseIcon, CopyIcon, EyeIcon, PhoneOffIcon, ShieldAlertIcon, WarnIcon } from "./Icons";

type Props = {
  open: boolean;
  risk: RiskPayload;
  onDismiss: () => void;
  onEndCall: () => void;
};

export function ScamAlertModal({ open, risk, onDismiss, onEndCall }: Props) {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onDismiss]);

  if (!open) return null;

  const doSteps = getAggregatedDoSteps(risk.indicators, "RED").slice(0, 3);
  const scripts = getSayScripts(risk.indicators, "RED");
  const primaryScript = scripts[0];
  const scriptText = lang === "en" ? primaryScript?.english : primaryScript?.hinglish;

  const handleCopy = async () => {
    if (!scriptText) return;
    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-red-950/70 backdrop-blur-md backdrop-fade"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="scam-alert-title"
    >
      {/* Outer crimson pulsing radial glow */}
      <div className="pointer-events-none fixed inset-0 red-vignette" />

      <div className="relative w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#2b060a]/95 via-[#1d0407]/96 to-[#140204]/98 border-2 border-red-500/80 shadow-[0_0_90px_rgba(239,68,68,0.55)] p-6 sm:p-8 modal-pop animate-alert-shake overflow-hidden max-h-[92vh] overflow-y-auto red-mode-scroll">
        {/* Top urgent stripe */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-400 to-red-600 animate-pulse" />

        <button
          onClick={onDismiss}
          aria-label="Close alert and inspect transcript"
          className="absolute right-4 top-4 h-9 w-9 rounded-full border border-red-400/40 bg-red-950/70 text-red-200 hover:bg-red-900/70 hover:text-white flex items-center justify-center transition"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 pr-8">
          <div className="relative shrink-0">
            <span className="absolute inset-0 rounded-2xl bg-red-500/50 pulse-ring" />
            <div className="relative h-14 w-14 rounded-2xl bg-red-500/25 border border-red-400/70 flex items-center justify-center text-red-200">
              <ShieldAlertIcon className="h-7 w-7" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-widest uppercase bg-red-500 text-white shadow-lg shadow-red-600/40">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                Scam Detected
              </span>
              <span className="font-mono text-xs font-bold text-red-200 bg-red-500/20 border border-red-400/40 px-2.5 py-0.5 rounded-full">
                Risk {risk.score}/100
              </span>
            </div>
            <h2 id="scam-alert-title" className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Warning: High-Risk Call!
            </h2>
            <p className="mt-1 text-sm font-medium text-red-200">{risk.label}</p>
          </div>
        </div>

        {/* Detected reasons pills */}
        {risk.indicators.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-red-300/90 mb-2">
              Why we flagged this call
            </p>
            <div className="flex flex-wrap gap-2">
              {risk.indicators.map((ind) => (
                <span
                  key={ind.name}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-red-500/20 border border-red-400/45 text-red-100"
                >
                  <WarnIcon className="h-3.5 w-3.5 text-red-300" />
                  {ind.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Urgent Do NOT steps */}
        <div className="mt-5 rounded-2xl bg-red-950/60 border border-red-400/35 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-red-200 mb-2.5">
            What to do immediately
          </p>
          <ul className="space-y-2 text-sm text-red-50">
            {doSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-red-500/30 border border-red-400/60 text-red-100 flex items-center justify-center text-[11px] font-bold shrink-0">
                  {i + 1}
                </span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Featured Copyable Script: What to Say */}
        {primaryScript && (
          <div className="mt-4 rounded-2xl bg-black/45 border border-red-400/35 p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-200">
                Say this right now
              </p>
              <div className="flex items-center gap-1.5">
                <div className="flex rounded-lg border border-red-400/30 overflow-hidden text-[11px] font-semibold">
                  <button
                    onClick={() => setLang("en")}
                    className={`px-2.5 py-1 transition ${lang === "en" ? "bg-red-500 text-white" : "text-red-200 hover:bg-red-500/20"}`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLang("hi")}
                    className={`px-2.5 py-1 transition ${lang === "hi" ? "bg-red-500 text-white" : "text-red-200 hover:bg-red-500/20"}`}
                  >
                    Hinglish
                  </button>
                </div>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-400/35 bg-red-500/15 hover:bg-red-500/25 text-[11px] font-medium text-red-100 transition"
                >
                  {copied ? <><CheckIcon className="h-3 w-3 text-emerald-300" /> Copied</> : <><CopyIcon className="h-3 w-3" /> Copy</>}
                </button>
              </div>
            </div>
            <p className="text-sm sm:text-[15px] text-white font-medium leading-relaxed italic">
              &ldquo;{scriptText}&rdquo;
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onDismiss}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold bg-white text-red-950 hover:bg-red-50 transition shadow-lg"
          >
            <EyeIcon className="h-4 w-4" />
            View Reasons &amp; Suggestions
          </button>
          <button
            onClick={onEndCall}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold bg-red-600 text-white border border-red-400/60 hover:bg-red-500 transition shadow-lg shadow-red-600/30"
          >
            <PhoneOffIcon className="h-4 w-4" />
            End Monitoring
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-red-200/75">
          Emergency? Report suspected cyber fraud at <span className="font-mono font-bold text-white">1930</span> or <span className="underline">cybercrime.gov.in</span>
        </p>
      </div>
    </div>
  );
}
