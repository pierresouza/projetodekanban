"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("rotinaflow-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("rotinaflow-theme", "light");
    }
  };

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900" />
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={toggleTheme}
      title={dark ? t.theme.toLight : t.theme.toDark}
      aria-label={dark ? t.theme.toLight : t.theme.toDark}
      className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
        showLabel ? "px-3 text-xs font-medium" : "w-9"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {dark ? (
          <motion.span
            key="sun"
            initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            className="flex items-center"
          >
            <Sun className="h-4 w-4 text-amber-400" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 90, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: -90, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            className="flex items-center"
          >
            <Moon className="h-4 w-4 text-indigo-500" />
          </motion.span>
        )}
      </AnimatePresence>
      {showLabel && (
        <span>{dark ? t.theme.dark : t.theme.light}</span>
      )}
    </motion.button>
  );
}
