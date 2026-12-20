"use client";

import React, { useEffect, useState } from "react";
import { SIGNAL_CATALOG } from "@/lib/scam-guidance";
import { AudioWave } from "./AudioWave";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GlobeIcon,
  LockIcon,
  MicIcon,
  PlayIcon,
  ShieldAlertIcon,
  ShieldIcon,
  SparklesIcon,
  ZapIcon,
} from "./Icons";

type Props = {
  onStartClick: () => void;
  onDemoClick: () => void;
};

const SLIDES = [
  { id: "pipeline", label: "How It Works" },
  { id: "signals", label: "9 Scam Signals" },
  { id: "escalation", label: "Alert Flow" },
] as const;

export function LandingView({ onStartClick, onDemoClick }: Props) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"left" | "right">("right");
  const [statStep, setStatStep] = useState(0);

  // Subtle count-up animation on mount
  useEffect(() => {
    let frame = 0;
    const total = 18;
    const id = window.setInterval(() => {
      frame += 1;
      setStatStep(Math.min(1, frame / total));
      if (frame >= total) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, []);

  const goToSlide = (next: number) => {
    const wrapped = (next + SLIDES.length) % SLIDES.length;
    setSlideDir(next > slideIdx ? "right" : "left");
    setSlideIdx(wrapped);
  };

  const handleNext = () => {
    setSlideDir("right");
    setSlideIdx((i) => (i + 1) % SLIDES.length);
  };

  const handlePrev = () => {
    setSlideDir("left");
    setSlideIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  };

  const countSignals = Math.round(9 * statStep);
  const countLangs = Math.max(1, Math.round(3 * statStep));

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Sticky sleek top nav */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#040711]/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/25 border border-cyan-400/40 flex items-center justify-center shadow-lg shadow-cyan-500/15 shrink-0">
              <ShieldIcon className="h-5 w-5 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">6thSense</span>
                <span className="hidden sm:inline text-slate-600">|</span>
                <span className="hidden sm:inline text-sm font-medium text-slate-300">Call Shield</span>
                <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-cyan-400/10 text-cyan-300 border border-cyan-400/30">
                  AI Guard
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#showcase"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition"
            >
              Explore Features
            </a>
            <button
              onClick={onDemoClick}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-white px-3.5 py-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 hover:bg-cyan-400/20 transition"
            >
              <PlayIcon className="h-3 w-3" />
              Live Demo
            </button>
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 text-[11px] font-medium text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
              Shield Ready
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-14 space-y-12 sm:space-y-16">
        {/* ───────── HERO ───────── */}
        <section className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Copy + Primary CTA */}
          <div className="lg:col-span-7 fade-up">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/[0.08] text-cyan-200 text-xs font-medium shadow-inner shadow-cyan-300/10">
              <span className="h-2 w-2 rounded-full bg-cyan-400 pulse-dot" />
              Real-Time Call Scam Shield
              <span className="text-slate-500">&bull;</span>
              <span className="text-indigo-200">EN / HI / Hinglish</span>
            </div>

            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight leading-[1.06] text-white">
              Hear the scam{" "}
              <span className="text-gradient-cyan">before</span>
              <br className="hidden sm:block" /> it costs you anything.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300/95 leading-relaxed max-w-2xl">
              Put your call on loudspeaker. 6thSense transcribes live, separates speakers, detects fraud tactics in real time, and flips your screen into an instant defense alert — telling you{" "}
              <span className="text-white font-medium">why it&apos;s risky</span>,{" "}
              <span className="text-white font-medium">what to do</span>, and{" "}
              <span className="text-white font-medium">exactly what to say</span>.
            </p>

            {/* Primary CTA buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                onClick={onStartClick}
                className="group relative overflow-hidden btn-primary-glow rounded-2xl px-7 py-4 text-base font-bold text-slate-950 inline-flex items-center justify-center gap-2.5"
              >
                {/* Animated light shimmer sweep */}
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/35 blur-md animate-shimmer" />
                <MicIcon className="h-5 w-5 relative z-10" />
                <span className="relative z-10">Start Monitoring</span>
                <ArrowRightIcon className="h-4 w-4 relative z-10 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                onClick={onDemoClick}
                className="rounded-2xl px-6 py-4 text-sm sm:text-base font-semibold text-slate-100 border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] hover:border-cyan-400/40 transition-all inline-flex items-center justify-center gap-2.5"
              >
                <SparklesIcon className="h-4 w-4 text-cyan-300" />
                Try Interactive Scam Demo
              </button>
            </div>

            {/* Trust pills */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <LockIcon className="h-3.5 w-3.5 text-emerald-400" />
                Consent-first &amp; zero recordings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GlobeIcon className="h-3.5 w-3.5 text-cyan-400" />
                English, Hindi &amp; Hinglish
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ZapIcon className="h-3.5 w-3.5 text-indigo-400" />
                Powered by Deepgram Nova-3
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Animated Radar Shield Core */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[400px] aspect-square flex items-center justify-center">
              {/* Background soft glow */}
              <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-500/15 to-emerald-400/10 blur-3xl animate-pulse" />

              {/* Outer dashed spinning orbit */}
              <div className="absolute inset-2 rounded-full border border-dashed border-cyan-400/20 animate-spin-slow" />
              <div className="absolute inset-9 rounded-full border border-slate-700/60" />
              <div className="absolute inset-16 rounded-full border border-cyan-400/20 animate-spin-reverse" />

              {/* Radar sweep beam */}
              <div className="absolute inset-9 rounded-full overflow-hidden opacity-70">
                <div className="w-full h-full radar-sweep" />
              </div>

              {/* Expanding sonar rings */}
              <span className="absolute h-36 w-36 rounded-full border border-cyan-400/40 pulse-ring" />
              <span
                className="absolute h-36 w-36 rounded-full border border-indigo-400/35 pulse-ring"
                style={{ animationDelay: "1.2s" }}
              />

              {/* Central Shield Orb */}
              <div className="relative z-10 h-36 w-36 sm:h-40 sm:w-40 rounded-[32px] glass-strong border border-cyan-300/35 flex flex-col items-center justify-center gap-2.5 shadow-[0_0_60px_rgba(34,211,238,0.28)]">
                <ShieldIcon className="h-11 w-11 text-cyan-300 drop-shadow-[0_0_14px_rgba(34,211,238,0.75)]" />
                <AudioWave active tone="cyan" bars={7} height={18} />
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-200">
                  Listening
                </span>
              </div>

              {/* Floating threat signal chips */}
              <div className="absolute top-3 left-1 sm:-left-3 glass rounded-xl px-3 py-2 border border-red-400/35 shadow-lg shadow-red-900/20 animate-float-slow">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-200">
                  <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
                  OTP Request
                </div>
                <p className="text-[10px] font-mono text-red-300/80 mt-0.5">+35 Risk</p>
              </div>

              <div
                className="absolute top-14 right-0 sm:-right-3 glass rounded-xl px-3 py-2 border border-amber-400/35 shadow-lg shadow-amber-900/20 animate-float-slow"
                style={{ animationDelay: "1.4s" }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  ₹499 UPI Fee
                </div>
                <p className="text-[10px] font-mono text-amber-300/80 mt-0.5">Urgent Trap</p>
              </div>

              <div
                className="absolute bottom-14 left-0 sm:-left-4 glass rounded-xl px-3 py-2 border border-indigo-400/35 shadow-lg shadow-indigo-900/20 animate-float-slow"
                style={{ animationDelay: "0.7s" }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-200">
                  <span className="h-2 w-2 rounded-full bg-indigo-400" />
                  Fake Police
                </div>
                <p className="text-[10px] font-mono text-indigo-300/80 mt-0.5">Impersonation</p>
              </div>

              <div
                className="absolute bottom-4 right-2 sm:-right-2 glass rounded-xl px-3 py-2 border border-emerald-400/35 shadow-lg shadow-emerald-900/20 animate-float-slow"
                style={{ animationDelay: "2.1s" }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Zero Storage
                </div>
                <p className="text-[10px] font-mono text-emerald-300/80 mt-0.5">100% Private</p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── ANIMATED STATS STRIP ───────── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 fade-up" style={{ animationDelay: "0.12s" }}>
          {[
            { value: `${countSignals}`, label: "Fraud Signal Categories", sub: "Context + Multilingual Rules", accent: "text-cyan-300" },
            { value: `${countLangs}`, label: "Languages Supported", sub: "English · Hindi · Hinglish", accent: "text-indigo-300" },
            { value: "<2s", label: "Real-Time Alert Speed", sub: "Streaming Nova-3 Diarization", accent: "text-amber-300" },
            { value: "0 B", label: "Call Audio Stored", sub: "Temporary In-Memory Only", accent: "text-emerald-300" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass rounded-2xl p-4 sm:p-5 hover:border-cyan-400/30 transition-colors group"
            >
              <p className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${stat.accent}`}>
                {stat.value}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">{stat.label}</p>
              <p className="mt-0.5 text-xs text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </section>

        {/* ───────── INTERACTIVE SLIDE LEFT / RIGHT SHOWCASE ───────── */}
        <section id="showcase" className="glass rounded-3xl p-5 sm:p-8 relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

          {/* Header & Slide Tabs + Left/Right Controls */}
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-2 flex-wrap">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => goToSlide(idx)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    slideIdx === idx
                      ? "bg-gradient-to-r from-cyan-400/20 to-indigo-500/25 text-white border border-cyan-400/45 shadow-sm shadow-cyan-500/15"
                      : "text-slate-400 hover:text-slate-100 border border-transparent hover:bg-white/5"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <div className="flex items-center gap-1.5 mr-2">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    aria-label={`Go to slide ${idx + 1}: ${s.label}`}
                    onClick={() => goToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      slideIdx === idx ? "w-7 bg-cyan-400" : "w-2 bg-slate-600 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={handlePrev}
                aria-label="Slide left"
                className="h-10 w-10 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-cyan-400/15 hover:border-cyan-400/40 text-slate-200 hover:text-white flex items-center justify-center transition"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Slide right"
                className="h-10 w-10 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-cyan-400/15 hover:border-cyan-400/40 text-slate-200 hover:text-white flex items-center justify-center transition"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Animated Slide Viewport */}
          <div className="mt-6 min-h-[260px]">
            <div
              key={SLIDES[slideIdx].id}
              className={slideDir === "right" ? "slide-in-from-right" : "slide-in-from-left"}
            >
              {slideIdx === 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      step: "01",
                      title: "Consent & Capture",
                      desc: "Tap Start Monitoring, grant consent in the pop-up, and keep your phone on loudspeaker beside your laptop.",
                      color: "text-cyan-300 border-cyan-400/30 bg-cyan-400/10",
                    },
                    {
                      step: "02",
                      title: "Live Diarization",
                      desc: "Deepgram Nova-3 streams multilingual speech in real time and separates Speaker 1 vs Speaker 2 automatically.",
                      color: "text-indigo-300 border-indigo-400/30 bg-indigo-400/10",
                    },
                    {
                      step: "03",
                      title: "Risk Analysis",
                      desc: "Contextual NLP flags OTP requests, UPI fees, secrecy pressure, threats, and impersonation in EN/HI/Hinglish.",
                      color: "text-amber-300 border-amber-400/30 bg-amber-400/10",
                    },
                    {
                      step: "04",
                      title: "Red Shield Defense",
                      desc: "On scam detection, the entire screen flashes red with an alert pop-up, exact reasons, and copyable defense scripts.",
                      color: "text-red-300 border-red-400/35 bg-red-500/10",
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl bg-slate-950/55 border border-white/[0.08] hover:border-cyan-400/35 p-5 flex flex-col justify-between transition-all hover:-translate-y-1"
                    >
                      <div>
                        <span className={`inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${item.color}`}>
                          STEP {item.step}
                        </span>
                        <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
                        <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {slideIdx === 1 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {SIGNAL_CATALOG.map((sig) => (
                    <div
                      key={sig.key}
                      className={`rounded-2xl border bg-gradient-to-br p-4 transition-all hover:-translate-y-0.5 ${sig.color}`}
                    >
                      <p className="text-sm font-semibold">{sig.label}</p>
                      <p className="mt-1.5 text-xs font-mono opacity-80">{sig.ex}</p>
                    </div>
                  ))}
                </div>
              )}

              {slideIdx === 2 && (
                <div className="grid lg:grid-cols-3 gap-4 items-stretch">
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.07] p-5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                      <ShieldIcon className="h-4 w-4" /> GREEN · 0–29
                    </span>
                    <h4 className="mt-3 text-base font-semibold text-white">Calm Monitoring</h4>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Clean obsidian workspace streams live speaker-separated transcripts while scoring every sentence in the background.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/[0.08] p-5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      <ZapIcon className="h-4 w-4" /> AMBER · 30–59
                    </span>
                    <h4 className="mt-3 text-base font-semibold text-white">Early Caution Shift</h4>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Suspicious lines highlight with warning badges as the workspace warms to amber and surfaces verification tips.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-red-400/50 bg-red-500/[0.14] p-5 flex flex-col justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-red-200">
                        <ShieldAlertIcon className="h-4 w-4" /> RED · 60–100
                      </span>
                      <h4 className="mt-3 text-base font-semibold text-white">Full-Screen Scam Alert</h4>
                      <p className="mt-2 text-sm text-red-100/90 leading-relaxed">
                        The entire screen turns crimson with a pop-up alert, sidebar breakdown of exact reasons, and instant &ldquo;What to say&rdquo; scripts.
                      </p>
                    </div>
                    <button
                      onClick={onDemoClick}
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 hover:bg-red-400 text-white font-semibold text-xs py-2.5 px-4 transition shadow-lg shadow-red-600/25"
                    >
                      <PlayIcon className="h-3.5 w-3.5" />
                      Preview Full-Screen Red Alert
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            <span className="text-slate-300 font-medium">6thSense Call Shield</span> — Real-time scam assistance. Always verify independently.
          </p>
          <p>No call integration &middot; No audio storage &middot; Consent-gated processing</p>
        </footer>
      </div>
    </div>
  );
}
