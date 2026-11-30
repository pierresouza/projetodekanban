export type TaskPriority = "low" | "medium" | "high";

export type TaskCategory =
  | "academia"
  | "estudos"
  | "trabalho"
  | "alimentacao"
  | "hora_de_acordar"
  | "pessoal";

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
  position: number;
  completed_at: string | null;
  completed_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoryMeta {
  id: TaskCategory;
  label: string;
  badgeClass: string;
  dotColor: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "academia",
    label: "Academia",
    badgeClass:
      "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/25",
    dotColor: "#f97316",
  },
  {
    id: "estudos",
    label: "Estudos",
    badgeClass:
      "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
    dotColor: "#0ea5e9",
  },
  {
    id: "trabalho",
    label: "Trabalho",
    badgeClass:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    dotColor: "#6366f1",
  },
  {
    id: "alimentacao",
    label: "Alimentação",
    badgeClass:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    dotColor: "#10b981",
  },
  {
    id: "hora_de_acordar",
    label: "Hora de Acordar",
    badgeClass:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
    dotColor: "#f59e0b",
  },
  {
    id: "pessoal",
    label: "Pessoal",
    badgeClass:
      "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/25",
    dotColor: "#71717a",
  },
];

export const CATEGORY_MAP: Record<TaskCategory, CategoryMeta> =
  CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<TaskCategory, CategoryMeta>
  );

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; className: string; dotClass: string }
> = {
  low: {
    label: "Baixa",
    className: "text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
  },
  medium: {
    label: "Média",
    className: "text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
  },
  high: {
    label: "Alta",
    className: "text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
  },
};

export const DEFAULT_COLUMNS = [
  { title: "A Fazer", position: 0, color: "#6366f1", is_done: false },
  { title: "Em Andamento", position: 1, color: "#f59e0b", is_done: false },
  { title: "Concluído", position: 2, color: "#10b981", is_done: true },
];

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
