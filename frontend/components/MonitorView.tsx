"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { RiskPayload, TranscriptLine } from "@/lib/types";
import {
  DEMO_SCENARIOS,
  getAggregatedDoSteps,
  getGuidanceForIndicator,
  getSayScripts,
} from "@/lib/scam-guidance";
import { AudioWave } from "./AudioWave";
import { RiskGauge } from "./RiskGauge";
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  MessageIcon,
  MicIcon,
  PhoneIcon,
  PlayIcon,
  RotateIcon,
  ShieldAlertIcon,
  ShieldIcon,
  SparklesIcon,
  StopIcon,
  WarnIcon,
} from "./Icons";

type SidebarTab = "reasons" | "todo" | "say";

type Props = {
  lines: TranscriptLine[];
  interim: TranscriptLine | null;
  risk: RiskPayload;
  listening: boolean;
  demoMode: boolean;
  activeScenarioId: string | null;
  demoPlaying: boolean;
  status: string;
  error: string | null;
  sessionSeconds: number;
  onBackHome: () => void;
  onStop: () => void;
  onStartLiveMic: () => void;
  onReset: () => void;
  onOpenAlertModal: () => void;
  onRunDemoScenario: (scenarioId: string) => void;
};

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightByTerms(text: string, terms: string[]) {
  if (!terms || terms.length === 0) return escapeHtml(text);
  const uniq = Array.from(new Set(terms.map((t) => t.trim()).filter((t) => t.length >= 2)))
    .sort((a, b) => b.length - a.length)
    .slice(0, 35);
  if (uniq.length === 0) return escapeHtml(text);
  const pattern = uniq
    .map((t) => {
      const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const lead = /^[A-Za-z0-9]/.test(t) ? "(?<![A-Za-z0-9])" : "";
      const trail = /[A-Za-z0-9]$/.test(t) ? "(?![A-Za-z0-9])" : "";
      return `${lead}${escaped}${trail}`;
    })
    .join("|");
  const re = new RegExp(`(${pattern})`, "gi");
  let result = "";
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    result += escapeHtml(text.slice(lastIndex, m.index));
    result += `<mark class="risk-hit">${escapeHtml(m[0])}</mark>`;
    lastIndex = m.index + m[0].length;
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  result += escapeHtml(text.slice(lastIndex));
  return result;
}

const TAB_ORDER: SidebarTab[] = ["reasons", "todo", "say"];

export function MonitorView({
  lines,
  interim,
  risk,
  listening,
  demoMode,
  activeScenarioId,
  demoPlaying,
  status,
  error,
  sessionSeconds,
  onBackHome,
  onStop,
  onStartLiveMic,
  onReset,
  onOpenAlertModal,
  onRunDemoScenario,
}: Props) {
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("reasons");
  const [tabDir, setTabDir] = useState<"left" | "right">("right");
  const [scriptLang, setScriptLang] = useState<"en" | "hi">("en");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const linesEndRef = useRef<HTMLDivElement | null>(null);

  const isRed = risk.level === "RED";
  const isAmber = risk.level === "AMBER";
  const isGreen = risk.level === "GREEN";
  const isActive = listening || demoPlaying;

  useEffect(() => {
    linesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines, interim]);

  const switchTab = (next: SidebarTab) => {
    if (next === sidebarTab) return;
    setTabDir(TAB_ORDER.indexOf(next) > TAB_ORDER.indexOf(sidebarTab) ? "right" : "left");
    setSidebarTab(next);
  };

  const indicatorTerms = useMemo(() => {
    const terms: string[] = [];
    for (const ind of risk.indicators || []) {
      for (const ev of ind.evidence || []) terms.push(ev);
    }
    terms.push(
      "499",
      "25,000",
      "OTP",
      "otp",
      "PAN",
      "Aadhaar",
      "AnyDesk",
      "TeamViewer",
      "abhi",
      "turant",
      "immediately",
      "bhejo",
      "kisi ko mat batana",
      "call mat kaatna",
      "do not tell anyone",
      "do not disconnect",
      "arrest",
      "FIR",
      "blocked",
      "suspended"
    );
    return terms;
  }, [risk]);

  const doSteps = useMemo(() => getAggregatedDoSteps(risk.indicators, risk.level), [risk]);
  const scripts = useMemo(() => getSayScripts(risk.indicators, risk.level), [risk]);

  const activeTranscript = [...lines, ...(interim ? [interim] : [])];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
    } catch {}
  };

  const panelClass = isRed ? "glass-red" : isAmber ? "glass-amber" : "glass-green";
  const waveTone = isRed ? "red" : isAmber ? "amber" : "emerald";

  return (
    <div className={`relative min-h-screen flex flex-col transition-colors duration-500 ${isRed ? "red-mode-scroll" : ""}`}>
      {/* Urgent Full-Screen Red Alert Strip at Top */}
      {isRed && (
        <div className="sticky top-0 z-40 bg-gradient-to-r from-red-700 via-red-600 to-rose-700 border-b border-red-300/40 text-white shadow-[0_6px_30px_rgba(220,38,38,0.55)]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse shrink-0" />
              <ShieldAlertIcon className="h-4 w-4 shrink-0" />
              <p className="text-xs sm:text-sm font-bold tracking-wide truncate">
                SCAM DETECTED ({risk.score}/100) — {risk.label}
              </p>
            </div>
            <button
              onClick={onOpenAlertModal}
              className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white text-red-700 hover:bg-red-50 transition shadow-sm shrink-0"
            >
              Open Alert Pop-up
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Safe GREEN Status Strip at Top */}
      {isGreen && (isActive || lines.length > 0) && (
        <div className="sticky top-0 z-40 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 border-b border-emerald-300/35 text-white shadow-[0_6px_28px_rgba(16,185,129,0.4)]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-200 pulse-dot shrink-0" />
              <ShieldIcon className="h-4 w-4 shrink-0" />
              <p className="text-xs sm:text-sm font-bold tracking-wide truncate">
                {lines.length > 0
                  ? `NO SCAM DETECTED (${risk.score}/100) — Conversation looks safe`
                  : "SHIELD ACTIVE — Monitoring live call, no scam signals detected"}
              </p>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-emerald-200/35 shrink-0">
              Protected
            </span>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header
        className={`sticky ${isRed || (isGreen && (isActive || lines.length > 0)) ? "top-[46px]" : "top-0"} z-30 border-b backdrop-blur-xl transition-colors duration-500 ${
          isRed
            ? "border-red-400/35 bg-[#1b0306]/80"
            : isAmber
            ? "border-amber-400/25 bg-[#140d02]/80"
            : "border-emerald-400/25 bg-[#031a12]/80"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBackHome}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                isRed
                  ? "border-red-400/35 bg-red-950/50 text-red-100 hover:bg-red-900/60"
                  : "border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                  isRed
                    ? "bg-red-500/25 border-red-400/60 text-red-200"
                    : isAmber
                    ? "bg-amber-500/20 border-amber-400/50 text-amber-200"
                    : "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                }`}
              >
                {isRed ? <ShieldAlertIcon className="h-5 w-5" /> : <ShieldIcon className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm sm:text-base text-white tracking-tight">Live Call Shield</span>
                  <span
                    className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      demoMode
                        ? "bg-indigo-500/20 text-indigo-200 border-indigo-400/40"
                        : isRed
                        ? "bg-red-500/20 text-red-200 border-red-400/40"
                        : "bg-emerald-500/15 text-emerald-200 border-emerald-400/35"
                    }`}
                  >
                    {demoMode ? "Demo Mode" : "Live Mic"}
                  </span>
                </div>
                <p className={`text-[11px] truncate ${isRed ? "text-red-200/80" : "text-slate-400"}`}>{status}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Live Audio Wave + Timer */}
            <div
              className={`hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-xl border ${
                isRed
                  ? "border-red-400/35 bg-red-950/60"
                  : isAmber
                  ? "border-amber-400/30 bg-amber-950/40"
                  : "border-white/10 bg-white/[0.04]"
              }`}
            >
              <AudioWave active={isActive} tone={waveTone} bars={8} height={16} />
              <span className="font-mono text-xs font-semibold text-white tabular-nums">
                {formatTime(sessionSeconds)}
              </span>
            </div>

            {isActive ? (
              <button
                onClick={onStop}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold bg-red-500/20 text-red-100 border border-red-400/50 hover:bg-red-500/30 transition"
              >
                <StopIcon className="h-3.5 w-3.5" />
                Stop
              </button>
            ) : (
              <button
                onClick={onStartLiveMic}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                  isRed
                    ? "bg-white text-red-900 hover:bg-red-50 shadow-md"
                    : isGreen
                    ? "bg-emerald-400 text-emerald-950 hover:bg-emerald-300 shadow-md shadow-emerald-500/25"
                    : "btn-primary-glow text-slate-950"
                }`}
              >
                <MicIcon className="h-3.5 w-3.5" />
                Start Mic
              </button>
            )}

            <button
              onClick={onReset}
              title="Reset session"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium border transition ${
                isRed
                  ? "border-red-400/35 bg-red-950/50 text-red-100 hover:bg-red-900/60"
                  : "border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.09]"
              }`}
            >
              <RotateIcon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="relative z-10 flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-5 space-y-5">
        {/* Interactive Judge Demo Scenario Bar */}
        <div
          className={`rounded-2xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border transition-colors ${
            isRed
              ? "bg-red-950/55 border-red-400/30"
              : isGreen
              ? "bg-emerald-950/55 border-emerald-400/28"
              : "bg-slate-900/55 border-white/[0.08]"
          }`}
        >
          <div className="flex items-center gap-2 text-xs">
            <SparklesIcon className={`h-4 w-4 shrink-0 ${isRed ? "text-red-300" : isGreen ? "text-emerald-300" : "text-cyan-300"}`} />
            <span className={`font-semibold ${isRed ? "text-red-100" : isGreen ? "text-emerald-100" : "text-slate-200"}`}>
              Simulate Call:
            </span>
            <span className={`hidden sm:inline ${isRed ? "text-red-200/75" : isGreen ? "text-emerald-200/75" : "text-slate-400"}`}>
              Test Green Safe vs Red Scam Alert live without a mic
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_SCENARIOS.map((sc) => {
              const selected = activeScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => onRunDemoScenario(sc.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    selected
                      ? isRed
                        ? "bg-red-500 text-white border-red-300/70 shadow-md shadow-red-600/30"
                        : isGreen
                        ? "bg-emerald-500 text-emerald-950 border-emerald-200/70 shadow-md shadow-emerald-600/30"
                        : "bg-cyan-400/20 text-cyan-100 border-cyan-400/50"
                      : isRed
                      ? "bg-red-950/60 text-red-100 border-red-400/25 hover:bg-red-900/60"
                      : isGreen
                      ? "bg-emerald-950/60 text-emerald-100 border-emerald-400/25 hover:bg-emerald-900/60"
                      : "bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.09] hover:text-white"
                  }`}
                >
                  <PlayIcon className="h-3 w-3" />
                  {sc.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Backend Error Banner (graceful fallback) */}
        {error && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-amber-100">
              <WarnIcon className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => onRunDemoScenario("fake-hr")}
              className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
            >
              <PlayIcon className="h-3 w-3" />
              Run Demo Simulation
            </button>
          </div>
        )}

        {/* 2-Column Live Command Grid */}
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* ───────── LEFT: LIVE TRANSCRIPT ───────── */}
          <section className={`xl:col-span-7 rounded-3xl overflow-hidden flex flex-col min-h-[540px] lg:min-h-[620px] ${panelClass}`}>
            {/* Panel header */}
            <div
              className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
                isRed ? "border-red-400/25" : isAmber ? "border-amber-400/20" : "border-white/[0.08]"
              }`}
            >
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                  Live Conversation Transcript
                </h2>
                <p className={`text-xs mt-0.5 ${isRed ? "text-red-200/80" : "text-slate-400"}`}>
                  Speaker-separated in real time &middot; suspicious phrases highlighted automatically
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border shrink-0 ${
                  isRed
                    ? "border-red-400/50 bg-red-500/25 text-red-100"
                    : isActive
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : "border-slate-700 bg-slate-900/70 text-slate-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isRed ? "bg-red-300 animate-pulse" : isActive ? "bg-emerald-400 pulse-dot" : "bg-slate-500"
                  }`}
                />
                {isRed ? "Scam Alert" : isAmber ? "Caution" : isActive ? "Live" : "Ready"}
              </span>
            </div>

            {/* Transcript stream */}
            <div
              className={`flex-1 p-4 sm:p-5 space-y-3.5 overflow-y-auto max-h-[600px] ${
                isRed ? "bg-black/25" : "bg-slate-950/35"
              }`}
            >
              {activeTranscript.length === 0 && (
                <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center px-6">
                  <div className="relative mb-6">
                    <span className="absolute inset-0 rounded-full bg-cyan-400/25 pulse-ring" />
                    <div className="relative h-20 w-20 rounded-full glass-strong border border-cyan-400/35 flex items-center justify-center">
                      <AudioWave active={isActive} tone={waveTone} bars={7} height={26} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {isActive ? "Listening for speech..." : "Ready to monitor conversation"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 max-w-md leading-relaxed">
                    {isActive
                      ? "Keep your phone on loudspeaker near your laptop microphone. Words will stream in live with speaker separation."
                      : "Start your live microphone or trigger one of the simulated scam calls below to watch real-time detection and Red Alert mode."}
                  </p>
                  {!isActive && (
                    <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                      <button
                        onClick={() => onRunDemoScenario("fake-hr")}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-primary-glow text-slate-950"
                      >
                        <PlayIcon className="h-3.5 w-3.5" />
                        Play Fake HR ₹499 Scam Demo
                      </button>
                      <button
                        onClick={() => onRunDemoScenario("bank-otp")}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 transition"
                      >
                        Play Bank OTP Demo
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTranscript.map((line) => {
                const isCaller = line.speaker % 2 === 0;
                const flagged = !!line.lineRisk?.flagged;
                const lineIsRed = line.lineRisk?.level === "RED" || line.lineRisk?.display === "RED";
                return (
                  <div
                    key={line.id}
                    className={`line-enter flex gap-3 ${!line.isFinal ? "opacity-75" : ""}`}
                  >
                    <div
                      className={`mt-0.5 h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${
                        lineIsRed
                          ? "bg-red-500/25 text-red-100 border-red-400/60"
                          : isCaller
                          ? "bg-sky-500/15 text-sky-200 border-sky-400/35"
                          : "bg-violet-500/15 text-violet-200 border-violet-400/35"
                      }`}
                    >
                      S{line.speaker + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-semibold ${
                            lineIsRed ? "text-red-200" : isCaller ? "text-sky-200" : "text-violet-200"
                          }`}
                        >
                          {isCaller ? `Speaker ${line.speaker + 1} (Caller)` : `Speaker ${line.speaker + 1} (You)`}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {formatTime(line.start)}
                        </span>
                        {!line.isFinal && (
                          <span className="text-[10px] italic text-slate-400">transcribing...</span>
                        )}
                        {flagged && (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              lineIsRed
                                ? "bg-red-500/25 text-red-100 border-red-400/55"
                                : "bg-amber-500/20 text-amber-100 border-amber-400/45"
                            }`}
                          >
                            <AlertIcon className="h-3 w-3" />
                            {line.lineRisk?.message || "Suspicious phrase detected"}
                          </span>
                        )}
                      </div>

                      <div
                        className={`mt-1.5 rounded-2xl px-4 py-3 border transition-colors ${
                          lineIsRed
                            ? "bg-red-500/[0.18] border-red-400/50 text-red-50"
                            : flagged
                            ? "bg-amber-500/[0.13] border-amber-400/35 text-amber-50"
                            : isCaller
                            ? "bg-white/[0.04] border-white/[0.08] text-slate-100"
                            : "bg-indigo-500/[0.08] border-indigo-400/20 text-slate-100"
                        }`}
                      >
                        <p
                          className="text-sm sm:text-[15px] leading-relaxed break-words"
                          dangerouslySetInnerHTML={{ __html: highlightByTerms(line.text, indicatorTerms) }}
                        />
                        {flagged && line.lineRisk?.indicators && line.lineRisk.indicators.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {line.lineRisk.indicators.map((sig) => (
                              <span
                                key={sig}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                                  lineIsRed
                                    ? "bg-red-950/70 text-red-200 border border-red-400/30"
                                    : "bg-amber-950/60 text-amber-200 border border-amber-400/30"
                                }`}
                              >
                                {sig}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={linesEndRef} />
            </div>

            {/* Footer bar */}
            <div
              className={`px-5 py-3 border-t text-[11px] flex items-center justify-between gap-3 flex-wrap ${
                isRed ? "border-red-400/25 text-red-200/80" : "border-white/[0.08] text-slate-400"
              }`}
            >
              <span>Temporary in-memory analysis only &middot; zero audio saved</span>
              <span className="font-mono">
                {demoMode ? "Simulated Scam Stream" : "Deepgram Nova-3 (EN / HI / Hinglish)"}
              </span>
            </div>
          </section>

          {/* ───────── RIGHT SIDEBAR: RISK + REASONS + WHAT TO DO + WHAT TO SAY ───────── */}
          <aside className="xl:col-span-5 space-y-5">
            {/* Risk Score Gauge Card */}
            <div className={`rounded-3xl p-5 sm:p-6 transition-all duration-500 ${panelClass} ${isRed ? "risk-red-glow" : isAmber ? "risk-amber-glow" : "risk-green-glow"}`}>
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <RiskGauge score={risk.score} level={risk.level} size={136} />
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                        isRed
                          ? "bg-red-500 text-white border-red-300/60 animate-pulse"
                          : isAmber
                          ? "bg-amber-500/20 text-amber-200 border-amber-400/45"
                          : "bg-emerald-500/15 text-emerald-200 border-emerald-400/40"
                      }`}
                    >
                      {isRed ? "RED ALERT" : isAmber ? "AMBER CAUTION" : "GREEN SAFE"}
                    </span>
                    <span className="text-xs font-mono text-slate-300">
                      {risk.indicators.length} {risk.indicators.length === 1 ? "signal" : "signals"}
                    </span>
                  </div>
                  <h3 className={`mt-2.5 text-lg font-bold leading-snug ${isRed ? "text-white" : isAmber ? "text-amber-100" : "text-white"}`}>
                    {risk.label}
                  </h3>
                  <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${isRed ? "text-red-100/90" : "text-slate-300"}`}>
                    {risk.recommended_action}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Tabbed Guidance Sidebar: Reasons | What To Do | What To Say */}
            <div className={`rounded-3xl overflow-hidden ${panelClass}`}>
              {/* Sliding tab bar */}
              <div
                className={`p-2 grid grid-cols-3 gap-1.5 border-b ${
                  isRed ? "border-red-400/25 bg-black/25" : "border-white/[0.08] bg-slate-950/40"
                }`}
              >
                <button
                  onClick={() => switchTab("reasons")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-semibold transition-all ${
                    sidebarTab === "reasons"
                      ? isRed
                        ? "bg-red-500 text-white shadow-md shadow-red-600/30"
                        : isGreen
                        ? "bg-emerald-500/30 text-white border border-emerald-400/45"
                        : "bg-cyan-400/20 text-white border border-cyan-400/40"
                      : isRed
                      ? "text-red-200/80 hover:bg-red-500/15"
                      : isGreen
                      ? "text-emerald-200/80 hover:bg-emerald-500/15"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <WarnIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>Reasons</span>
                  {risk.indicators.length > 0 && (
                    <span
                      className={`ml-0.5 text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        sidebarTab === "reasons" ? "bg-black/25 text-white" : isRed ? "bg-red-500/30 text-red-100" : "bg-white/10 text-slate-200"
                      }`}
                    >
                      {risk.indicators.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => switchTab("todo")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-semibold transition-all ${
                    sidebarTab === "todo"
                      ? isRed
                        ? "bg-red-500 text-white shadow-md shadow-red-600/30"
                        : isGreen
                        ? "bg-emerald-500/30 text-white border border-emerald-400/45"
                        : "bg-cyan-400/20 text-white border border-cyan-400/40"
                      : isRed
                      ? "text-red-200/80 hover:bg-red-500/15"
                      : isGreen
                      ? "text-emerald-200/80 hover:bg-emerald-500/15"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>What to Do</span>
                </button>
                <button
                  onClick={() => switchTab("say")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-semibold transition-all ${
                    sidebarTab === "say"
                      ? isRed
                        ? "bg-red-500 text-white shadow-md shadow-red-600/30"
                        : isGreen
                        ? "bg-emerald-500/30 text-white border border-emerald-400/45"
                        : "bg-cyan-400/20 text-white border border-cyan-400/40"
                      : isRed
                      ? "text-red-200/80 hover:bg-red-500/15"
                      : isGreen
                      ? "text-emerald-200/80 hover:bg-emerald-500/15"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <MessageIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>What to Say</span>
                </button>
              </div>

              {/* Tab Content with slide left/right animation */}
              <div className="p-5 min-h-[300px]">
                <div
                  key={sidebarTab}
                  className={tabDir === "right" ? "slide-in-from-right" : "slide-in-from-left"}
                >
                  {/* TAB 1: REASONS */}
                  {sidebarTab === "reasons" && (
                    <div className="space-y-3">
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isRed ? "text-red-200" : "text-slate-400"}`}>
                        Why this call is {isRed ? "flagged as a scam" : isAmber ? "suspicious" : "safe so far"}
                      </p>

                      {risk.indicators.length === 0 ? (
                        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4 flex items-start gap-3">
                          <ShieldIcon className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-emerald-100">No threat reasons yet</p>
                            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                              6thSense watches for 9 fraud tactics including OTP requests, UPI fees, secrecy pressure, threats, and impersonation.
                            </p>
                          </div>
                        </div>
                      ) : (
                        risk.indicators.map((ind) => {
                          const g = getGuidanceForIndicator(ind.name);
                          return (
                            <div
                              key={ind.name}
                              className={`rounded-2xl border p-3.5 ${
                                isRed
                                  ? "bg-red-950/60 border-red-400/35"
                                  : isAmber
                                  ? "bg-amber-950/45 border-amber-400/30"
                                  : "bg-slate-900/60 border-white/10"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-semibold text-white">{ind.label}</span>
                                <span
                                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                    g.severity === "CRITICAL"
                                      ? "bg-red-500/30 text-red-100 border-red-400/50"
                                      : g.severity === "HIGH"
                                      ? "bg-orange-500/25 text-orange-100 border-orange-400/45"
                                      : "bg-amber-500/20 text-amber-100 border-amber-400/40"
                                  }`}
                                >
                                  {g.severity}
                                </span>
                              </div>
                              <p className={`mt-1.5 text-xs leading-relaxed ${isRed ? "text-red-100/85" : "text-slate-300"}`}>
                                {g.why}
                              </p>
                              {ind.evidence && ind.evidence.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {ind.evidence.slice(0, 4).map((ev) => (
                                    <span
                                      key={ev}
                                      className={`text-[11px] font-mono px-2 py-0.5 rounded-md ${
                                        isRed
                                          ? "bg-red-500/25 text-red-100 border border-red-400/40"
                                          : "bg-white/10 text-slate-200 border border-white/15"
                                      }`}
                                    >
                                      &ldquo;{ev}&rdquo;
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* TAB 2: WHAT TO DO */}
                  {sidebarTab === "todo" && (
                    <div className="space-y-3">
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isRed ? "text-red-200" : "text-slate-400"}`}>
                        Recommended Action Plan
                      </p>
                      <ul className="space-y-2.5">
                        {doSteps.map((step, i) => (
                          <li
                            key={i}
                            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-sm ${
                              isRed
                                ? "bg-red-950/60 border-red-400/35 text-red-50"
                                : "bg-white/[0.04] border-white/10 text-slate-200"
                            }`}
                          >
                            <span
                              className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                isRed
                                  ? "bg-red-500 text-white"
                                  : isAmber
                                  ? "bg-amber-500/25 text-amber-200 border border-amber-400/40"
                                  : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span className="leading-snug">{step}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Emergency Helpline card */}
                      <div className="mt-3 rounded-2xl border border-rose-400/35 bg-gradient-to-r from-red-500/20 to-rose-500/10 p-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-xl bg-red-500/30 border border-red-400/50 flex items-center justify-center text-white">
                            <PhoneIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">Cyber Crime Helpline (India)</p>
                            <p className="text-[11px] text-red-100/85">Report fraud immediately at cybercrime.gov.in</p>
                          </div>
                        </div>
                        <span className="font-mono text-lg font-extrabold text-white bg-red-600/80 px-3 py-1 rounded-xl border border-red-300/40 shrink-0">
                          1930
                        </span>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: WHAT TO SAY */}
                  {sidebarTab === "say" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isRed ? "text-red-200" : "text-slate-400"}`}>
                          Ready-to-Say Responses
                        </p>
                        <div
                          className={`flex rounded-xl border overflow-hidden text-[11px] font-semibold ${
                            isRed ? "border-red-400/40" : "border-white/15"
                          }`}
                        >
                          <button
                            onClick={() => setScriptLang("en")}
                            className={`px-3 py-1 transition ${
                              scriptLang === "en"
                                ? isRed
                                  ? "bg-red-500 text-white"
                                  : "bg-cyan-400 text-slate-950"
                                : "text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            English
                          </button>
                          <button
                            onClick={() => setScriptLang("hi")}
                            className={`px-3 py-1 transition ${
                              scriptLang === "hi"
                                ? isRed
                                  ? "bg-red-500 text-white"
                                  : "bg-cyan-400 text-slate-950"
                                : "text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            Hinglish
                          </button>
                        </div>
                      </div>

                      {scripts.map((sc) => {
                        const text = scriptLang === "en" ? sc.english : sc.hinglish;
                        const isCopied = copiedId === sc.id;
                        return (
                          <div
                            key={sc.id}
                            className={`rounded-2xl border p-4 ${
                              isRed
                                ? "bg-black/35 border-red-400/35"
                                : "bg-slate-950/55 border-white/10"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                  sc.id === "red-exit"
                                    ? "bg-red-500 text-white"
                                    : isRed
                                    ? "bg-red-500/25 text-red-100"
                                    : "bg-cyan-400/15 text-cyan-200"
                                }`}
                              >
                                {sc.tag}
                              </span>
                              <button
                                onClick={() => handleCopy(sc.id, text)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
                              >
                                {isCopied ? (
                                  <>
                                    <CheckIcon className="h-3 w-3 text-emerald-300" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <CopyIcon className="h-3 w-3" />
                                    Copy
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-sm text-white leading-relaxed italic">
                              &ldquo;{text}&rdquo;
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
