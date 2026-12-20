"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { getWsUrl } from "@/lib/ws";
import type { RiskPayload, ServerEvent, TranscriptLine } from "@/lib/types";
import { DEMO_SCENARIOS } from "@/lib/scam-guidance";
import { LandingView } from "@/components/LandingView";
import { MonitorView } from "@/components/MonitorView";
import { ConsentModal } from "@/components/ConsentModal";
import { ScamAlertModal } from "@/components/ScamAlertModal";
import { SummaryModal } from "@/components/SummaryModal";

const DEFAULT_RISK: RiskPayload = {
  type: "risk",
  level: "GREEN",
  score: 0,
  label: "SAFE — Monitoring conversation",
  reasons: [],
  indicators: [],
  recommended_action:
    "Continue monitoring. Do not share OTP, PIN, passwords, or make payments to unverified callers.",
  highlight_spans: [],
  window_text: "",
};

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function Home() {
  // Navigation between Page 1 (landing) and Page 2 (monitor) with directional slide
  const [view, setView] = useState<"landing" | "monitor">("landing");
  const [viewSlideDir, setViewSlideDir] = useState<"right" | "left">("right");

  // Modals
  const [showConsent, setShowConsent] = useState(false);
  const [showScamAlert, setShowScamAlert] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Session state
  const [listening, setListening] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready");
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [interim, setInterim] = useState<TranscriptLine | null>(null);
  const [risk, setRisk] = useState<RiskPayload>(DEFAULT_RISK);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [summary, setSummary] = useState<RiskPayload | null>(null);

  // Refs for real mic / audio / WS / timers
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const demoTimersRef = useRef<number[]>([]);
  const prevRiskLevelRef = useRef<string>("GREEN");
  const riskRef = useRef<RiskPayload>(DEFAULT_RISK);

  useEffect(() => {
    riskRef.current = risk;
  }, [risk]);

  // Trigger Scam Alert pop-up automatically once per transition into RED
  useEffect(() => {
    const prev = prevRiskLevelRef.current;
    if (risk.level === "RED" && prev !== "RED" && view === "monitor") {
      setShowScamAlert(true);
    }
    prevRiskLevelRef.current = risk.level;
  }, [risk.level, view]);

  // Session elapsed timer
  useEffect(() => {
    if (!listening && !demoPlaying) return;
    timerRef.current = window.setInterval(() => setSessionSeconds((s) => s + 1), 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [listening, demoPlaying]);

  const clearDemoTimers = useCallback(() => {
    for (const id of demoTimersRef.current) window.clearTimeout(id);
    demoTimersRef.current = [];
    setDemoPlaying(false);
  }, []);

  const stopHardwareAndWs = useCallback(async () => {
    setListening(false);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      workletRef.current?.disconnect();
    } catch {}
    try {
      sourceRef.current?.disconnect();
    } catch {}
    try {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        await audioCtxRef.current.close();
      }
    } catch {}
    workletRef.current = null;
    sourceRef.current = null;
    audioCtxRef.current = null;

    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
      streamRef.current = null;
    }

    const ws = wsRef.current;
    wsRef.current = null;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      try {
        ws.send(JSON.stringify({ type: "close" }));
      } catch {}
      try {
        ws.close();
      } catch {}
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearDemoTimers();
      void stopHardwareAndWs();
    };
  }, [clearDemoTimers, stopHardwareAndWs]);

  const stopAll = useCallback(
    async (openSummaryAfter = true) => {
      clearDemoTimers();
      await stopHardwareAndWs();
      setStatus("Monitoring stopped");
      setShowScamAlert(false);
      if (openSummaryAfter) {
        setSummary(riskRef.current);
        setShowSummary(true);
      }
    },
    [clearDemoTimers, stopHardwareAndWs]
  );

  const navigateToMonitor = () => {
    setViewSlideDir("right");
    setView("monitor");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToLanding = async () => {
    clearDemoTimers();
    await stopHardwareAndWs();
    setShowScamAlert(false);
    setShowSummary(false);
    setShowConsent(false);
    setDemoMode(false);
    setActiveScenarioId(null);
    setLines([]);
    setInterim(null);
    setRisk(DEFAULT_RISK);
    prevRiskLevelRef.current = "GREEN";
    setError(null);
    setSessionSeconds(0);
    setStatus("Ready");
    setViewSlideDir("left");
    setView("landing");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startLiveMic = useCallback(async () => {
    clearDemoTimers();
    await stopHardwareAndWs();

    setDemoMode(false);
    setActiveScenarioId(null);
    setError(null);
    setSummary(null);
    setShowSummary(false);
    setShowScamAlert(false);
    setRisk(DEFAULT_RISK);
    prevRiskLevelRef.current = "GREEN";
    setLines([]);
    setInterim(null);
    setSessionSeconds(0);

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Microphone access is not supported in this browser. Try the live scam demo instead.");
      setStatus("Microphone unavailable");
      return;
    }

    try {
      setStatus("Requesting microphone permission...");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      setStatus("Connecting to 6thSense backend...");
      const ws = new WebSocket(getWsUrl());
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      ws.onopen = async () => {
        try {
          setStatus("Starting live audio stream...");
          const audioCtx = new (window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          audioCtxRef.current = audioCtx;
          await audioCtx.audioWorklet.addModule("/audio/pcm-processor.js");
          const source = audioCtx.createMediaStreamSource(stream);
          sourceRef.current = source;
          const worklet = new AudioWorkletNode(audioCtx, "pcm-processor");
          workletRef.current = worklet;

          worklet.port.onmessage = (ev) => {
            const wsCur = wsRef.current;
            if (wsCur && wsCur.readyState === WebSocket.OPEN) {
              try {
                wsCur.send(ev.data);
              } catch {}
            }
          };

          source.connect(worklet);
          setListening(true);
          setStatus("Microphone active — monitoring live call");
        } catch (e) {
          console.error(e);
          setError("Failed to start audio processing. Try running a simulated scam demo instead.");
          setStatus("Audio error");
          await stopHardwareAndWs();
        }
      };

      ws.onmessage = (ev) => {
        let msg: ServerEvent;
        try {
          msg = JSON.parse(ev.data as string);
        } catch {
          return;
        }

        if (msg.type === "status") {
          const e = (msg as { event?: string }).event;
          if (e === "deepgram_connected") setStatus("Connected — listening for speech");
          else if (e === "speechstarted") setStatus("Speech detected — analyzing live");
          else if (e === "utteranceend") setStatus("Microphone active — monitoring");
          return;
        }

        if (msg.type === "error") {
          const m = (msg as { message?: string }).message || "Unknown backend error";
          setError(m);
          setStatus("Backend error");
          return;
        }

        if (msg.type === "transcript") {
          const t = msg as unknown as {
            text: string;
            is_final: boolean;
            speaker: number;
            start: number;
            line_risk?: TranscriptLine["lineRisk"];
          };
          const line: TranscriptLine = {
            id: `${t.is_final ? "f" : "i"}-${t.start}-${t.speaker}-${t.text.slice(0, 16)}`,
            speaker: typeof t.speaker === "number" ? t.speaker : 0,
            text: t.text,
            start: typeof t.start === "number" ? t.start : 0,
            isFinal: !!t.is_final,
            updatedAt: Date.now(),
            lineRisk: t.line_risk,
          };
          if (t.is_final) {
            setInterim(null);
            setLines((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.isFinal && last.text === line.text && last.speaker !== line.speaker) {
                const copy = [...prev];
                copy[copy.length - 1] = {
                  ...last,
                  speaker: line.speaker,
                  lineRisk: line.lineRisk || last.lineRisk,
                };
                return copy;
              }
              if (last && last.isFinal && last.speaker === line.speaker && last.text === line.text) {
                return prev;
              }
              return [...prev, line].slice(-200);
            });
          } else {
            setInterim(line);
          }
          return;
        }

        if (msg.type === "risk") {
          setRisk(msg as unknown as RiskPayload);
          return;
        }

        if (msg.type === "summary") {
          const s = msg as unknown as RiskPayload;
          setSummary(s);
          setRisk({ ...s, type: "risk" });
          return;
        }
      };

      ws.onerror = () => {
        setError("Could not reach the FastAPI backend on port 8000. You can run a live scam simulation right here!");
        setStatus("Backend unreachable");
      };

      ws.onclose = () => {
        setListening((was) => {
          if (was) setStatus("Disconnected");
          return false;
        });
      };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        setError("Microphone permission was denied. Allow mic access or run a demo simulation.");
      } else {
        setError(`Could not start monitoring: ${msg}`);
      }
      setStatus("Error");
      await stopHardwareAndWs();
    }
  }, [clearDemoTimers, stopHardwareAndWs]);

  const runDemoScenario = useCallback(
    async (scenarioId: string) => {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId) || DEMO_SCENARIOS[0];
      clearDemoTimers();
      await stopHardwareAndWs();

      setDemoMode(true);
      setDemoPlaying(true);
      setActiveScenarioId(scenario.id);
      setError(null);
      setSummary(null);
      setShowSummary(false);
      setShowScamAlert(false);
      setLines([]);
      setInterim(null);
      setRisk(DEFAULT_RISK);
      prevRiskLevelRef.current = "GREEN";
      setSessionSeconds(0);
      setStatus(`Simulating: ${scenario.title} (${scenario.language})`);

      let elapsed = 0;
      scenario.steps.forEach((step, idx) => {
        elapsed += step.delayMs;
        const tid = window.setTimeout(() => {
          setLines((prev) => [
            ...prev,
            {
              ...step.line,
              id: `demo-${scenario.id}-${idx}-${Date.now()}`,
              updatedAt: Date.now(),
            },
          ]);
          setRisk(step.risk);
          if (idx === scenario.steps.length - 1) {
            setDemoPlaying(false);
            setStatus(
              step.risk.level === "RED"
                ? `SCAM DETECTED — ${scenario.title}`
                : `Completed: ${scenario.title}`
            );
          }
        }, elapsed);
        demoTimersRef.current.push(tid);
      });
    },
    [clearDemoTimers, stopHardwareAndWs]
  );

  // Flow handlers
  const handleGiveConsentAndStart = async () => {
    setShowConsent(false);
    navigateToMonitor();
    await startLiveMic();
  };

  const handleGiveConsentAndDemo = async () => {
    setShowConsent(false);
    navigateToMonitor();
    await runDemoScenario("fake-hr");
  };

  const handleReset = async () => {
    clearDemoTimers();
    await stopHardwareAndWs();
    setShowScamAlert(false);
    setShowSummary(false);
    setSummary(null);
    setError(null);
    setActiveScenarioId(null);
    setLines([]);
    setInterim(null);
    setRisk(DEFAULT_RISK);
    prevRiskLevelRef.current = "GREEN";
    setSessionSeconds(0);
    setStatus("Ready");
  };

  const isRed = view === "monitor" && risk.level === "RED";
  const isAmber = view === "monitor" && risk.level === "AMBER";
  const isGreen = view === "monitor" && risk.level === "GREEN";

  return (
    <main
      className={`relative min-h-screen overflow-x-hidden transition-colors duration-700 ${
        isRed ? "bg-red-mode" : isAmber ? "bg-amber-mode" : isGreen ? "bg-green-mode" : "bg-cyber"
      }`}
    >
      {/* Animated Grid Overlay */}
      <div
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ${
          isRed ? "grid-overlay-red opacity-100" : isGreen ? "grid-overlay-green opacity-100" : "grid-overlay opacity-100"
        }`}
      />

      {/* Ambient Floating Aurora Blobs (landing & amber modes) */}
      {!isRed && !isGreen && (
        <>
          <div className="pointer-events-none fixed -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-cyan-500/[0.11] blur-[110px] aurora-blob z-0" />
          <div className="pointer-events-none fixed top-[30%] -right-40 h-[480px] w-[480px] rounded-full bg-indigo-500/[0.12] blur-[120px] aurora-blob-delayed z-0" />
        </>
      )}

      {/* Full-Screen GREEN SAFE Atmospheric Effect */}
      {isGreen && (
        <div className="pointer-events-none fixed inset-0 z-[1] green-vignette" />
      )}

      {/* Full-Screen RED ALERT Atmospheric Effects */}
      {isRed && (
        <>
          <div className="pointer-events-none fixed inset-0 z-[1] red-vignette" />
          <div className="pointer-events-none fixed inset-x-0 top-0 z-[2] red-scanline" />
        </>
      )}

      {/* Directional Slide Left / Right Page Switcher */}
      <div className="relative z-10">
        {view === "landing" ? (
          <div
            key="landing-view"
            className={viewSlideDir === "left" ? "slide-in-from-left" : "fade-up"}
          >
            <LandingView
              onStartClick={() => setShowConsent(true)}
              onDemoClick={() => {
                void handleGiveConsentAndDemo();
              }}
            />
          </div>
        ) : (
          <div key="monitor-view" className="slide-in-from-right">
            <MonitorView
              lines={lines}
              interim={interim}
              risk={risk}
              listening={listening}
              demoMode={demoMode}
              activeScenarioId={activeScenarioId}
              demoPlaying={demoPlaying}
              status={status}
              error={error}
              sessionSeconds={sessionSeconds}
              onBackHome={() => {
                void navigateToLanding();
              }}
              onStop={() => {
                void stopAll(true);
              }}
              onStartLiveMic={() => {
                void startLiveMic();
              }}
              onReset={() => {
                void handleReset();
              }}
              onOpenAlertModal={() => setShowScamAlert(true)}
              onRunDemoScenario={(id) => {
                void runDemoScenario(id);
              }}
            />
          </div>
        )}
      </div>

      {/* Consent Pop-up Modal */}
      <ConsentModal
        open={showConsent}
        onClose={() => setShowConsent(false)}
        onGiveConsent={() => {
          void handleGiveConsentAndStart();
        }}
        onStartDemo={() => {
          void handleGiveConsentAndDemo();
        }}
      />

      {/* Full-Impact Scam Alert Pop-up Modal */}
      <ScamAlertModal
        open={showScamAlert}
        risk={risk}
        onDismiss={() => setShowScamAlert(false)}
        onEndCall={() => {
          void stopAll(true);
        }}
      />

      {/* Post-Call Summary Modal */}
      <SummaryModal
        open={showSummary && !!summary}
        summary={summary || risk}
        durationLabel={formatTime(sessionSeconds)}
        lineCount={lines.length}
        onClose={() => setShowSummary(false)}
        onRestart={() => {
          setShowSummary(false);
          if (demoMode) {
            void runDemoScenario(activeScenarioId || "fake-hr");
          } else {
            void startLiveMic();
          }
        }}
        onBackHome={() => {
          void navigateToLanding();
        }}
      />
    </main>
  );
}
