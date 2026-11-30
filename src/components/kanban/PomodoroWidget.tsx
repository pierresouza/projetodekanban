"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Play, Pause, RotateCcw, X, Timer, Coffee } from "lucide-react";
import type { KanbanTask } from "@/types/kanban";
import { useI18n } from "@/i18n/I18nContext";

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.42);
    });
  } catch {
    // ignore audio errors
  }
}

export function PomodoroWidget({
  task,
  onClose,
}: {
  task: KanbanTask | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const taskIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (task && task.id !== taskIdRef.current) {
      taskIdRef.current = task.id;
      setPhase("focus");
      setSecondsLeft(FOCUS_SECONDS);
      setRunning(true);
      setStatusMsg(null);
    }
    if (!task) {
      taskIdRef.current = null;
      setRunning(false);
    }
  }, [task]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          if (phase === "focus") {
            setStatusMsg(t.pomodoro.finishedFocus);
            setPhase("break");
            return BREAK_SECONDS;
          } else {
            setStatusMsg(t.pomodoro.finishedBreak);
            setPhase("focus");
            return FOCUS_SECONDS;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, running, t.pomodoro.finishedBreak, t.pomodoro.finishedFocus]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const total = phase === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
  const pct = Math.round(((total - secondsLeft) / total) * 100);

  return (
    <AnimatePresence>
      {task && (
        <m.aside
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.95 }}
          transition={{ type: "spring", duration: 0.3, bounce: 0.15 }}
          className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-indigo-500/30 bg-white/95 dark:bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                {phase === "focus" ? (
                  <Timer className="h-4 w-4" />
                ) : (
                  <Coffee className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  {phase === "focus"
                    ? t.pomodoro.focusMode
                    : t.pomodoro.breakMode}
                </p>
                <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {task.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.pomodoro.close}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Timer Display */}
          <div className="flex items-center justify-between gap-3 my-3">
            <span className="font-mono text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {mins}:{secs}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStatusMsg(null);
                  setRunning((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    {t.pomodoro.pause}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {t.pomodoro.start}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setStatusMsg(null);
                  setSecondsLeft(
                    phase === "focus" ? FOCUS_SECONDS : BREAK_SECONDS
                  );
                }}
                title={t.pomodoro.reset}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          {statusMsg && (
            <p className="mt-2.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              {statusMsg}
            </p>
          )}
        </m.aside>
      )}
    </AnimatePresence>
  );
}
