"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, m } from "framer-motion";
import { X, Flame, CheckCircle2, BarChart3 } from "lucide-react";
import {
  resolveCategory,
  shiftDateString,
  type ResolvedCategory,
  type TaskCompletion,
} from "@/types/kanban";
import { useI18n } from "@/i18n/I18nContext";
import { CategoryIcon } from "./CategoryIcon";

interface StatsModalProps {
  open: boolean;
  onClose: () => void;
  completions: TaskCompletion[];
  categories: ResolvedCategory[];
  bestStreak: number;
}

export function StatsModal({
  open,
  onClose,
  completions,
  categories,
  bestStreak,
}: StatsModalProps) {
  const { t, dateLocale } = useI18n();

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  const last7Days = useMemo(() => {
    const days: { date: string; label: string; count: number }[] = [];
    for (let i = -6; i <= 0; i++) {
      const dateStr = shiftDateString(i);
      const count = completions.filter(
        (c) => c.completed_date === dateStr
      ).length;
      const d = new Date(`${dateStr}T12:00:00`);
      const label = new Intl.DateTimeFormat(dateLocale, {
        weekday: "short",
      })
        .format(d)
        .replace(".", "")
        .slice(0, 3);
      days.push({ date: dateStr, label, count });
    }
    return days;
  }, [completions, dateLocale]);

  const maxDayCount = Math.max(1, ...last7Days.map((d) => d.count));
  const totalWeek = last7Days.reduce((acc, d) => acc + d.count, 0);

  const byCategory = useMemo(() => {
    const dateSet = new Set(last7Days.map((d) => d.date));
    const counts = new Map<string, number>();
    for (const c of completions) {
      if (dateSet.has(c.completed_date)) {
        counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([catId, count]) => ({
        category: resolveCategory(catId, categories),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [categories, completions, last7Days]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={onClose}
        >
          <m.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", duration: 0.28, bounce: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800 px-5 sm:px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {t.stats.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {t.stats.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Top KPI Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span>{t.stats.totalWeek}</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                    {totalWeek}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span>{t.stats.bestStreak}</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                    {bestStreak}{" "}
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.stats.daysUnit}
                    </span>
                  </p>
                </div>
              </div>

              {/* Last 7 Days Bar Chart */}
              <div>
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {t.stats.last7Days}
                </p>
                <div className="grid grid-cols-7 gap-2 items-end h-36 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 p-3 pt-5">
                  {last7Days.map((day, idx) => {
                    const heightPct = Math.max(
                      8,
                      Math.round((day.count / maxDayCount) * 100)
                    );
                    const isToday = idx === last7Days.length - 1;
                    return (
                      <div
                        key={day.date}
                        className="flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                          {day.count > 0 ? day.count : ""}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <m.div
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPct}%` }}
                            transition={{
                              duration: 0.35,
                              delay: idx * 0.04,
                              ease: "easeOut",
                            }}
                            className={`w-full max-w-[28px] rounded-t-lg ${
                              day.count === 0
                                ? "bg-zinc-200 dark:bg-zinc-800"
                                : isToday
                                ? "bg-gradient-to-t from-indigo-600 to-emerald-500"
                                : "bg-indigo-500/80"
                            }`}
                          />
                        </div>
                        <span
                          className={`text-[10px] uppercase font-medium ${
                            isToday
                              ? "text-indigo-600 dark:text-indigo-400 font-bold"
                              : "text-zinc-500 dark:text-zinc-400"
                          }`}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* By Category Breakdown */}
              <div>
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {t.stats.byCategory}
                </p>
                {byCategory.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 py-6 text-center text-xs text-zinc-400">
                    {t.stats.noData}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {byCategory.map(({ category, count }) => {
                      const pct = Math.round(
                        (count / Math.max(1, totalWeek)) * 100
                      );
                      return (
                        <div key={category.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                              <CategoryIcon
                                icon={category.icon}
                                className="h-3.5 w-3.5"
                              />
                              {category.label}
                            </span>
                            <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                            <m.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.35 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: category.dotColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
