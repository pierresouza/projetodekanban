"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  Plus,
  Search,
  RotateCw,
  LogOut,
  Cloud,
  CloudOff,
  Loader2,
  Sparkles,
  X,
  AlertTriangle,
  CheckCircle2,
  Database,
  BarChart3,
  ArrowUpDown,
  Undo2,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  PRIORITY_META,
  resolveCategory,
  type CustomCategory,
  type KanbanColumn as ColumnType,
  type KanbanTask,
  type SortMode,
  type TaskCategory,
  type TaskCompletion,
} from "@/types/kanban";
import { useKanban, type TaskInput } from "@/hooks/useKanban";
import { useI18n } from "@/i18n/I18nContext";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";
import { CategoryIcon } from "./CategoryIcon";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { InstallPwaButton } from "@/components/pwa/InstallPwaButton";

const TaskModal = dynamic(
  () => import("./TaskModal").then((mod) => mod.TaskModal),
  { ssr: false }
);

const StatsModal = dynamic(
  () => import("./StatsModal").then((mod) => mod.StatsModal),
  { ssr: false }
);

const PomodoroWidget = dynamic(
  () => import("./PomodoroWidget").then((mod) => mod.PomodoroWidget),
  { ssr: false }
);

interface KanbanBoardProps {
  user: {
    id: string;
    email: string;
    name: string;
    avatarUrl: string | null;
  };
  initialColumns: ColumnType[];
  initialTasks: KanbanTask[];
  initialCategories: CustomCategory[];
  initialCompletions: TaskCompletion[];
  schemaMissing?: boolean;
  categoriesTableMissing?: boolean;
  completionsTableMissing?: boolean;
}

const COLUMN_COLORS = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#0ea5e9",
  "#8b5cf6",
];

export function KanbanBoard({
  user,
  initialColumns,
  initialTasks,
  initialCategories,
  initialCompletions,
  schemaMissing = false,
  categoriesTableMissing = false,
  completionsTableMissing = false,
}: KanbanBoardProps) {
  const { t } = useI18n();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    columns,
    tasks,
    setTasks,
    allCategories,
    completions,
    streakByTaskId,
    createCategory,
    deleteCategory,
    syncStatus,
    errorMessage,
    setErrorMessage,
    midnightNotice,
    setMidnightNotice,
    pendingDeleteTask,
    undoDeleteTask,
    createTask,
    updateTask,
    deleteTask,
    toggleQuickComplete,
    persistTaskOrder,
    createColumn,
    renameColumn,
    deleteColumn,
    resetExpiredDailyTasks,
    loadStarterRoutine,
    doneColumnId,
  } = useKanban({
    userId: user.id,
    initialColumns,
    initialTasks,
    initialCategories,
    initialCompletions,
    schemaMissing,
    categoriesTableMissing,
    completionsTableMissing,
  });

  // Filters & Sorting
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    TaskCategory | "all"
  >("all");
  const [onlyDaily, setOnlyDaily] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("manual");

  // Modals & Widgets
  const [modalOpen, setModalOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [focusTask, setFocusTask] = useState<KanbanTask | null>(null);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [defaultColumnId, setDefaultColumnId] = useState<string>("");

  // Add column inline state
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");

  // Drag & Drop state
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const dragOriginColumnRef = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleOpenNewTask = useCallback(
    (colId?: string) => {
      setEditingTask(null);
      setDefaultColumnId(colId || columns[0]?.id || "");
      setModalOpen(true);
    },
    [columns]
  );

  const handleEditTask = useCallback((task: KanbanTask) => {
    setEditingTask(task);
    setDefaultColumnId(task.column_id);
    setModalOpen(true);
  }, []);

  // Keyboard shortcuts: N = new task, / = search, D = toggle daily filter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isTyping || modalOpen || statsOpen) return;

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        if (columns.length > 0) handleOpenNewTask();
      } else if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "d" || e.key === "D") {
        e.preventDefault();
        setOnlyDaily((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [columns.length, handleOpenNewTask, modalOpen, statsOpen]);

  // Pre-grouped & sorted tasks per column (O(N) once per change)
  const tasksByColumn = useMemo(() => {
    const query = search.trim().toLowerCase();
    const map = new Map<string, KanbanTask[]>();

    for (const col of columns) {
      map.set(col.id, []);
    }

    for (const task of tasks) {
      if (selectedCategory !== "all" && task.category !== selectedCategory) {
        continue;
      }
      if (onlyDaily && !task.is_daily) {
        continue;
      }
      if (query) {
        const matchTitle = task.title.toLowerCase().includes(query);
        const matchDesc = (task.description ?? "")
          .toLowerCase()
          .includes(query);
        if (!matchTitle && !matchDesc) continue;
      }
      const list = map.get(task.column_id);
      if (list) list.push(task);
    }

    for (const [, list] of map) {
      list.sort((a, b) => {
        if (sortMode === "time") {
          const ta = a.scheduled_time ?? "99:99";
          const tb = b.scheduled_time ?? "99:99";
          if (ta !== tb) return ta.localeCompare(tb);
          return a.position - b.position;
        }
        if (sortMode === "priority") {
          const wa = PRIORITY_META[a.priority]?.weight ?? 2;
          const wb = PRIORITY_META[b.priority]?.weight ?? 2;
          if (wa !== wb) return wb - wa;
          return a.position - b.position;
        }
        return a.position - b.position;
      });
    }

    return map;
  }, [columns, tasks, search, selectedCategory, onlyDaily, sortMode]);

  // Daily progress & best streak stats
  const totalTasks = tasks.length;
  const completedTasks = useMemo(
    () =>
      doneColumnId
        ? tasks.filter((t) => t.column_id === doneColumnId).length
        : 0,
    [tasks, doneColumnId]
  );
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const completedDailyCount = useMemo(
    () =>
      doneColumnId
        ? tasks.filter((t) => t.is_daily && t.column_id === doneColumnId).length
        : 0,
    [tasks, doneColumnId]
  );

  const bestStreak = useMemo(() => {
    let max = 0;
    for (const val of streakByTaskId.values()) {
      if (val > max) max = val;
    }
    return max;
  }, [streakByTaskId]);

  const handleSaveTask = useCallback(
    async (input: TaskInput, editingTaskId?: string) => {
      if (editingTaskId) {
        await updateTask(editingTaskId, input);
      } else {
        await createTask(input);
      }
    },
    [createTask, updateTask]
  );

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  // Drag handlers
  const handleDragStart = (event: DragStartEvent) => {
    const taskId = String(event.active.id);
    const found = tasks.find((t) => t.id === taskId) ?? null;
    setActiveTask(found);
    dragOriginColumnRef.current = found?.column_id ?? null;
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeData = active.data.current;
    if (activeData?.type !== "Task") return;

    setTasks((prev) => {
      const activeIndex = prev.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return prev;

      const activeItem = prev[activeIndex];
      const overTask = prev.find((t) => t.id === overId);
      const overColumn = columns.find((c) => c.id === overId);

      const targetColumnId = overTask
        ? overTask.column_id
        : overColumn
        ? overColumn.id
        : null;

      if (!targetColumnId || activeItem.column_id === targetColumnId) {
        return prev;
      }

      const targetColumnTasks = prev.filter(
        (t) => t.column_id === targetColumnId
      );
      const nextPosition = overTask
        ? overTask.position
        : targetColumnTasks.length;

      return prev.map((t) =>
        t.id === activeId
          ? { ...t, column_id: targetColumnId, position: nextPosition }
          : t
      );
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) {
      dragOriginColumnRef.current = null;
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    const originColumnId = dragOriginColumnRef.current;
    dragOriginColumnRef.current = null;

    const activeItem = tasks.find((t) => t.id === activeId);
    if (!activeItem) return;

    const overTask = tasks.find((t) => t.id === overId);
    const overColumn = columns.find((c) => c.id === overId);
    const targetColumnId = overTask
      ? overTask.column_id
      : overColumn
      ? overColumn.id
      : activeItem.column_id;

    let updatedTasks = [...tasks];

    if (activeItem.column_id === targetColumnId) {
      const colTasks = updatedTasks
        .filter((t) => t.column_id === targetColumnId)
        .sort((a, b) => a.position - b.position);

      const oldIndex = colTasks.findIndex((t) => t.id === activeId);
      const newIndex = overTask
        ? colTasks.findIndex((t) => t.id === overId)
        : colTasks.length - 1;

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const reordered = arrayMove(colTasks, oldIndex, newIndex).map(
          (t, idx) => ({ ...t, position: idx })
        );
        const reorderedMap = new Map(reordered.map((t) => [t.id, t]));
        updatedTasks = updatedTasks.map((t) => reorderedMap.get(t.id) ?? t);
      }
    } else {
      updatedTasks = updatedTasks.map((t) =>
        t.id === activeId ? { ...t, column_id: targetColumnId } : t
      );
    }

    const affected = [targetColumnId];
    if (originColumnId && originColumnId !== targetColumnId) {
      affected.push(originColumnId);
    }

    void persistTaskOrder(updatedTasks, affected);
  };

  const handleAddColumnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    const color = COLUMN_COLORS[columns.length % COLUMN_COLORS.length];
    await createColumn(newColumnTitle, color);
    setNewColumnTitle("");
    setAddingColumn(false);
  };

  const userInitial = (user.name || user.email || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 dark:border-zinc-800/90 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 h-16">
          {/* Brand & Sync Status */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-sm shadow-indigo-600/25">
              RF
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                  RotinaFlow
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    syncStatus === "saving"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : syncStatus === "error"
                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {syncStatus === "saving" ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      {t.sync.saving}
                    </>
                  ) : syncStatus === "error" ? (
                    <>
                      <CloudOff className="h-3 w-3" />
                      {t.sync.error}
                    </>
                  ) : (
                    <>
                      <Cloud className="h-3 w-3" />
                      {t.sync.saved}
                    </>
                  )}
                </span>
              </div>
              <p className="hidden md:block text-xs text-zinc-500 dark:text-zinc-400">
                {t.appTagline}
              </p>
            </div>
          </div>

          {/* Center: Daily Progress */}
          <div className="hidden lg:flex items-center gap-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/70 px-4 py-2 min-w-[240px]">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-zinc-600 dark:text-zinc-300">
                  {t.board.todayProgress}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {completedTasks}/{totalTasks} ({progressPercent}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <m.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </div>
            </div>
          </div>

          {/* Right: Actions, Stats, PWA, Language, Theme & User */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <m.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => handleOpenNewTask()}
              disabled={columns.length === 0}
              title={`${t.board.newTask} (N)`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{t.board.newTask}</span>
            </m.button>

            <m.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setStatsOpen(true)}
              title={t.board.statsBtn}
              aria-label={t.board.statsBtn}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <BarChart3 className="h-4 w-4 text-indigo-500" />
              <span className="hidden xl:inline">{t.board.statsBtn}</span>
            </m.button>

            <InstallPwaButton />
            <LanguageSwitcher />
            <ThemeToggle />

            <div className="flex items-center gap-2 pl-1.5 sm:pl-2 ml-0.5 border-l border-zinc-200 dark:border-zinc-800">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="hidden sm:block h-8 w-8 rounded-full border border-zinc-200 dark:border-zinc-700 object-cover"
                />
              ) : (
                <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {userInitial}
                </div>
              )}
              <div className="hidden 2xl:block leading-tight">
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[130px] truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-zinc-400 max-w-[130px] truncate">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title={t.board.logout}
                aria-label={t.board.logout}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/5 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-3 sm:px-6 py-4 sm:py-5 gap-3.5 sm:gap-4">
        {/* Mobile & Tablet Daily Progress */}
        <div className="flex lg:hidden items-center gap-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 px-3.5 py-2.5">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-zinc-600 dark:text-zinc-300">
                {t.board.todayProgress}
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {completedTasks}/{totalTasks} ({progressPercent}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <m.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
          </div>
        </div>

        {/* Schema Missing Banner */}
        {schemaMissing && (
          <m.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-900 dark:text-amber-200"
          >
            <div className="flex items-start gap-3">
              <Database className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p className="font-semibold">{t.board.schemaMissingTitle}</p>
                <p className="text-xs leading-relaxed opacity-90">
                  {t.board.schemaMissingDescPrefix}{" "}
                  <code className="rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5 font-mono">
                    supabase/schema.sql
                  </code>{" "}
                  {t.board.schemaMissingDescSuffix}
                </p>
              </div>
            </div>
          </m.div>
        )}

        {/* Midnight Reset Toast Banner */}
        <AnimatePresence>
          {midnightNotice && (
            <m.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-xs font-medium text-indigo-700 dark:text-indigo-300"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{midnightNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setMidnightNotice(null)}
                className="rounded-lg p-1 hover:bg-indigo-500/15 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </m.div>
          )}
        </AnimatePresence>

        {/* Error Banner */}
        <AnimatePresence>
          {errorMessage && (
            <m.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="rounded-lg p-1 hover:bg-rose-500/15 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </m.div>
          )}
        </AnimatePresence>

        {/* Toolbar: Search + Category Filters + Sorting + Daily Reset */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.board.searchPlaceholder}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Category Pills (Built-in + Custom) */}
            <div className="flex w-full sm:w-auto flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {t.board.allCategories}
              </button>

              {allCategories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(active ? "all" : cat.id)
                    }
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? cat.badgeClass
                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <CategoryIcon icon={cat.icon} className="h-3 w-3" />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Controls: Sort Mode + Daily Filter + Manual Reset */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Sort Mode Selector */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-600 dark:text-zinc-300">
              <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
              <select
                aria-label={t.board.sortLabel}
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="bg-transparent text-xs font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="manual">{t.board.sortManual}</option>
                <option value="time">{t.board.sortTime}</option>
                <option value="priority">{t.board.sortPriority}</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setOnlyDaily((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                onlyDaily
                  ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              {t.board.onlyDaily}
            </button>

            {completedDailyCount > 0 && (
              <m.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void resetExpiredDailyTasks(true)}
                title={t.board.resetDailyTooltip}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                {t.board.resetDailyBtn} ({completedDailyCount})
              </m.button>
            )}
          </div>
        </div>

        {/* Starter Routine Banner when empty */}
        <AnimatePresence>
          {!schemaMissing && columns.length > 0 && tasks.length === 0 && (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 via-sky-500/5 to-emerald-500/10 p-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {t.board.starterTitle}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {t.board.starterDesc}
                  </p>
                </div>
              </div>
              <m.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void loadStarterRoutine()}
                className="shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
              >
                {t.board.starterBtn}
              </m.button>
            </m.div>
          )}
        </AnimatePresence>

        {/* Kanban Columns Board */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-1 items-start gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory sm:snap-none pb-6">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn.get(column.id) ?? []}
                categories={allCategories}
                streakByTaskId={streakByTaskId}
                canDelete={columns.length > 1}
                onAddTask={handleOpenNewTask}
                onEditTask={handleEditTask}
                onToggleComplete={toggleQuickComplete}
                onFocusTask={setFocusTask}
                onRenameColumn={renameColumn}
                onDeleteColumn={deleteColumn}
              />
            ))}

            {/* Add New Column Card */}
            {!schemaMissing && (
              <div className="w-[85vw] max-w-[340px] sm:w-[300px] shrink-0 snap-center">
                {addingColumn ? (
                  <m.form
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onSubmit={handleAddColumnSubmit}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3 shadow-sm"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={newColumnTitle}
                      onChange={(e) => setNewColumnTitle(e.target.value)}
                      placeholder={t.board.newColumnPlaceholder}
                      className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {t.board.addBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingColumn(false);
                          setNewColumnTitle("");
                        }}
                        className="rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        {t.board.cancelBtn}
                      </button>
                    </div>
                  </m.form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingColumn(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-100/40 dark:bg-zinc-900/30 py-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/5 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {t.board.newColumn}
                  </button>
                )}
              </div>
            )}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                category={resolveCategory(activeTask.category, allCategories)}
                streak={streakByTaskId.get(activeTask.id) ?? 0}
                isDone={activeTask.column_id === doneColumnId}
                onEdit={() => {}}
                onToggleComplete={() => {}}
                isOverlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Undo Delete Toast */}
      <AnimatePresence>
        {pendingDeleteTask && (
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs text-zinc-100 shadow-2xl"
          >
            <span>
              {t.board.undoDeleted}:{" "}
              <strong className="font-semibold">
                {pendingDeleteTask.title}
              </strong>
            </span>
            <button
              type="button"
              onClick={undoDeleteTask}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
            >
              <Undo2 className="h-3 w-3" />
              {t.board.undoAction}
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Lazy-loaded Modals & Pomodoro Focus Widget */}
      {modalOpen && (
        <TaskModal
          open={modalOpen}
          columns={columns}
          categories={allCategories}
          defaultColumnId={defaultColumnId}
          editingTask={editingTask}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveTask}
          onDelete={deleteTask}
          onCreateCategory={createCategory}
          onDeleteCategory={deleteCategory}
        />
      )}

      {statsOpen && (
        <StatsModal
          open={statsOpen}
          onClose={() => setStatsOpen(false)}
          completions={completions}
          categories={allCategories}
          bestStreak={bestStreak}
        />
      )}

      {focusTask && (
        <PomodoroWidget task={focusTask} onClose={() => setFocusTask(null)} />
      )}
    </div>
  );
}
