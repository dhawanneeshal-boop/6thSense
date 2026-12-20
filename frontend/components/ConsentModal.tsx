"use client";

import React, { useEffect, useState } from "react";
import { CheckIcon, CloseIcon, LockIcon, MicIcon, PlayIcon, ShieldIcon } from "./Icons";

type Props = {
  open: boolean;
  onClose: () => void;
  onGiveConsent: () => void;
  onStartDemo: () => void;
};

export function ConsentModal({ open, onClose, onGiveConsent, onStartDemo }: Props) {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (open) setChecked(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-md backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-3xl glass-strong border border-cyan-400/25 p-6 sm:p-8 modal-pop overflow-hidden">
        {/* Ambient cyan glow inside modal */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-cyan-400/20 blur-3xl" />

        <button
          onClick={onClose}
          aria-label="Close consent dialog"
          className="absolute right-4 top-4 h-9 w-9 rounded-full border border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-500 flex items-center justify-center transition"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <div className="relative">
          {/* Animated shield badge */}
          <div className="relative mx-auto sm:mx-0 w-fit mb-5">
            <span className="absolute inset-0 rounded-2xl bg-cyan-400/30 pulse-ring" />
            <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-400/25 to-indigo-500/25 border border-cyan-300/40 flex items-center justify-center shadow-lg shadow-cyan-500/15">
              <LockIcon className="h-6 w-6 text-cyan-200" />
            </div>
          </div>

          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-300">
            Privacy &amp; Consent Required
          </p>
          <h2 id="consent-modal-title" className="mt-1.5 text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
            Permission to listen in real time
          </h2>
          <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
            Before 6thSense opens your microphone and transitions to the live transcript shield, please confirm your consent below.
          </p>

          {/* Privacy guarantees */}
          <div className="mt-5 space-y-2.5">
            {[
              ["No audio stored", "Audio is streamed temporarily in memory and immediately discarded after analysis."],
              ["No phone integration", "You keep your call on loudspeaker — we never access contacts, call logs, or SMS."],
              ["Stop anytime", "Revoke microphone listening instantly with a single click from the live screen."],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-xl bg-slate-900/65 border border-slate-800/90 px-3.5 py-2.5"
              >
                <span className="mt-0.5 h-5 w-5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <CheckIcon className="h-3 w-3" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-100">{title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Consent Toggle Checkbox */}
          <label className="mt-5 flex items-start gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/[0.06] hover:bg-cyan-400/[0.1] p-3.5 cursor-pointer select-none transition">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-cyan-400 rounded cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              I give consent to temporary microphone processing solely for real-time scam detection. I understand no recordings are saved.
            </span>
          </label>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              onClick={onGiveConsent}
              disabled={!checked}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all ${
                checked
                  ? "btn-primary-glow text-slate-950 cursor-pointer"
                  : "bg-slate-800/80 text-slate-500 border border-slate-700/70 cursor-not-allowed"
              }`}
            >
              <MicIcon className="h-4 w-4" />
              Give Consent &amp; Start
            </button>
            <button
              onClick={onClose}
              className="sm:w-auto px-5 py-3.5 rounded-xl border border-slate-700/80 bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-800/80 text-sm font-medium transition"
            >
              Cancel
            </button>
          </div>

          {/* Judge-friendly Demo fallback */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldIcon className="h-3.5 w-3.5 text-cyan-300" />
              No backend or mic right now?
            </span>
            <button
              onClick={onStartDemo}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 px-3 py-1.5 rounded-lg bg-cyan-400/10 border border-cyan-400/25 hover:bg-cyan-400/15 transition"
            >
              <PlayIcon className="h-3 w-3" />
              Give Consent &amp; Run Live Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
