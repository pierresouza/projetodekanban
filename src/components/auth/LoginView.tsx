"use client";

import { motion } from "framer-motion";
import {
  Dumbbell,
  BookOpen,
  Briefcase,
  Utensils,
  AlarmClock,
  RotateCw,
  Cloud,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { AuthForm } from "./AuthForm";

export function LoginView({ initialError }: { initialError?: string }) {
  const { t } = useI18n();

  const heroBadges = [
    { icon: Dumbbell, label: t.categories.academia, color: "text-orange-400" },
    { icon: BookOpen, label: t.categories.estudos, color: "text-sky-400" },
    { icon: Briefcase, label: t.categories.trabalho, color: "text-indigo-400" },
    {
      icon: Utensils,
      label: t.categories.alimentacao,
      color: "text-emerald-400",
    },
    {
      icon: AlarmClock,
      label: t.categories.hora_de_acordar,
      color: "text-amber-400",
    },
  ];

  return (
    <main className="relative min-h-screen flex flex-col lg:flex-row bg-zinc-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Floating Theme & Language Controls */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>

      {/* Left Hero Panel */}
      <section className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-zinc-900 p-12 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.35),_transparent_50%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_50%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/30">
            RF
          </div>
          <span className="text-xl font-semibold tracking-tight">
            RotinaFlow
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative z-10 max-w-lg space-y-6"
        >
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            {t.auth.heroTitle}
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">
            {t.auth.heroDesc}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {heroBadges.map(({ icon: Icon, label, color }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200"
              >
                <Icon className={`h-3.5 w-3.5 ${color}`} />
                {label}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="relative z-10 grid grid-cols-2 gap-4 pt-8 border-t border-white/10">
          <div className="flex items-start gap-3">
            <RotateCw className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">{t.auth.midnightTitle}</p>
              <p className="text-xs text-zinc-400">{t.auth.midnightDesc}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Cloud className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">{t.auth.cloudTitle}</p>
              <p className="text-xs text-zinc-400">{t.auth.cloudDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Right Auth Panel */}
      <section className="flex flex-1 flex-col items-center justify-center p-4 pt-16 sm:p-10 lg:pt-10">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/25">
            RF
          </div>
          <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            RotinaFlow
          </span>
        </div>

        <AuthForm initialError={initialError} />
      </section>
    </main>
  );
}
