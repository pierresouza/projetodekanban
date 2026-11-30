import type { Translations } from "@/i18n/translations";

export type TaskPriority = "low" | "medium" | "high";
export type SortMode = "manual" | "time" | "priority";

export type BuiltInCategory =
  | "academia"
  | "estudos"
  | "trabalho"
  | "alimentacao"
  | "hora_de_acordar"
  | "pessoal";

export type TaskCategory = string;

export type CategoryColorKey =
  | "orange"
  | "sky"
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "violet"
  | "teal"
  | "zinc";

export type CategoryIconKey =
  | "dumbbell"
  | "book"
  | "briefcase"
  | "utensils"
  | "alarm"
  | "sparkles"
  | "heart"
  | "wallet"
  | "music"
  | "code"
  | "home"
  | "target"
  | "coffee"
  | "tag";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface CustomCategory {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  color: CategoryColorKey;
  icon: CategoryIconKey;
  created_at: string;
}

export interface TaskCompletion {
  id: string;
  user_id: string;
  task_id: string;
  category: string;
  completed_date: string;
  created_at: string;
}

export interface KanbanColumn {
  id: string;
  user_id: string;
  title: string;
  position: number;
  color: string;
  is_done: boolean;
  created_at: string;
}

export interface KanbanTask {
  id: string;
  user_id: string;
  column_id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  scheduled_time: string | null;
  due_date: string | null;
  is_daily: boolean;
  subtasks?: Subtask[];
  position: number;
  completed_at: string | null;
  completed_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResolvedCategory {
  id: string;
  label: string;
  badgeClass: string;
  dotColor: string;
  icon: CategoryIconKey;
  isCustom: boolean;
  customRecordId?: string;
}

export const CATEGORY_COLOR_PRESETS: Record<
  CategoryColorKey,
  { badgeClass: string; dotColor: string; swatchClass: string }
> = {
  orange: {
    badgeClass:
      "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/25",
    dotColor: "#f97316",
    swatchClass: "bg-orange-500",
  },
  sky: {
    badgeClass:
      "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
    dotColor: "#0ea5e9",
    swatchClass: "bg-sky-500",
  },
  indigo: {
    badgeClass:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    dotColor: "#6366f1",
    swatchClass: "bg-indigo-500",
  },
  emerald: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    dotColor: "#10b981",
    swatchClass: "bg-emerald-500",
  },
  amber: {
    badgeClass:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
    dotColor: "#f59e0b",
    swatchClass: "bg-amber-500",
  },
  rose: {
    badgeClass:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
    dotColor: "#f43f5e",
    swatchClass: "bg-rose-500",
  },
  violet: {
    badgeClass:
      "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/25",
    dotColor: "#8b5cf6",
    swatchClass: "bg-violet-500",
  },
  teal: {
    badgeClass:
      "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/25",
    dotColor: "#14b8a6",
    swatchClass: "bg-teal-500",
  },
  zinc: {
    badgeClass:
      "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/25",
    dotColor: "#71717a",
    swatchClass: "bg-zinc-500",
  },
};

export const CUSTOM_COLOR_OPTIONS: CategoryColorKey[] = [
  "violet",
  "rose",
  "teal",
  "sky",
  "emerald",
  "orange",
  "amber",
  "indigo",
];

export const CUSTOM_ICON_OPTIONS: CategoryIconKey[] = [
  "tag",
  "target",
  "heart",
  "wallet",
  "code",
  "book",
  "coffee",
  "home",
  "music",
  "dumbbell",
  "sparkles",
];

const BUILT_IN_CATEGORY_CONFIG: {
  id: BuiltInCategory;
  color: CategoryColorKey;
  icon: CategoryIconKey;
}[] = [
  { id: "academia", color: "orange", icon: "dumbbell" },
  { id: "estudos", color: "sky", icon: "book" },
  { id: "trabalho", color: "indigo", icon: "briefcase" },
  { id: "alimentacao", color: "emerald", icon: "utensils" },
  { id: "hora_de_acordar", color: "amber", icon: "alarm" },
  { id: "pessoal", color: "zinc", icon: "sparkles" },
];

export function getAllCategories(
  customCategories: CustomCategory[],
  t: Translations
): ResolvedCategory[] {
  const builtIn: ResolvedCategory[] = BUILT_IN_CATEGORY_CONFIG.map((item) => {
    const preset = CATEGORY_COLOR_PRESETS[item.color];
    return {
      id: item.id,
      label: t.categories[item.id],
      badgeClass: preset.badgeClass,
      dotColor: preset.dotColor,
      icon: item.icon,
      isCustom: false,
    };
  });

  const custom: ResolvedCategory[] = customCategories.map((cat) => {
    const preset =
      CATEGORY_COLOR_PRESETS[cat.color] ?? CATEGORY_COLOR_PRESETS.violet;
    return {
      id: cat.slug,
      label: cat.name,
      badgeClass: preset.badgeClass,
      dotColor: preset.dotColor,
      icon: cat.icon,
      isCustom: true,
      customRecordId: cat.id,
    };
  });

  return [...builtIn, ...custom];
}

export function resolveCategory(
  categoryId: string,
  allCategories: ResolvedCategory[]
): ResolvedCategory {
  return (
    allCategories.find((c) => c.id === categoryId) ??
    allCategories.find((c) => c.id === "pessoal") ??
    allCategories[0]
  );
}

export const PRIORITY_META: Record<
  TaskPriority,
  { className: string; dotClass: string; weight: number }
> = {
  low: {
    className: "text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    weight: 1,
  },
  medium: {
    className: "text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
    weight: 2,
  },
  high: {
    className: "text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
    weight: 3,
  },
};

export const DEFAULT_COLUMNS = [
  { title: "A Fazer", position: 0, color: "#6366f1", is_done: false },
  { title: "Em Andamento", position: 1, color: "#f59e0b", is_done: false },
  { title: "Concluído", position: 2, color: "#10b981", is_done: true },
];

export function slugifyCategory(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `custom_${base || "cat"}_${Date.now().toString(36).slice(-4)}`;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDateString(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateString(d);
}

export function calculateTaskStreak(
  taskId: string,
  completions: TaskCompletion[]
): number {
  const dates = new Set(
    completions.filter((c) => c.task_id === taskId).map((c) => c.completed_date)
  );
  if (dates.size === 0) return 0;

  const today = shiftDateString(0);
  const yesterday = shiftDateString(-1);

  let offset = dates.has(today) ? 0 : dates.has(yesterday) ? -1 : null;
  if (offset === null) return 0;

  let streak = 0;
  while (dates.has(shiftDateString(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

export function getMsUntilNextMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}
