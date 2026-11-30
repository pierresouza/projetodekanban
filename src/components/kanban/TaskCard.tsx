"use client";

import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { m } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  RotateCw,
  GripVertical,
  Flame,
  ListChecks,
  Timer,
} from "lucide-react";
import {
  PRIORITY_META,
  type KanbanTask,
  type ResolvedCategory,
} from "@/types/kanban";
import { useI18n } from "@/i18n/I18nContext";
import { CategoryIcon } from "./CategoryIcon";

interface TaskCardProps {
  task: KanbanTask;
  category: ResolvedCategory;
  streak?: number;
  isDone: boolean;
  onEdit: (task: KanbanTask) => void;
  onToggleComplete: (task: KanbanTask) => void;
  onFocus?: (task: KanbanTask) => void;
  isOverlay?: boolean;
}

export const TaskCard = memo(function TaskCard({
  task,
  category,
  streak = 0,
  isDone,
  onEdit,
  onToggleComplete,
  onFocus,
  isOverlay = false,
}: TaskCardProps) {
  const { t, dateLocale } = useI18n();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
    disabled: isOverlay,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const priority = PRIORITY_META[task.priority] ?? PRIORITY_META.medium;
  const priorityLabel = t.priorities[task.priority] ?? t.priorities.medium;

  const formattedDate = task.due_date
    ? new Intl.DateTimeFormat(dateLocale, {
        day: "2-digit",
        month: "short",
      }).format(new Date(`${task.due_date}T12:00:00`))
    : null;

  const subtasks = task.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.done).length;
  const subtaskPct =
    subtasks.length > 0
      ? Math.round((completedSubtasks / subtasks.length) * 100)
      : 0;

  return (
    <div ref={setNodeRef} style={style}>
      <m.div
        initial={isOverlay ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: isDragging ? 0.4 : 1, y: 0 }}
        whileHover={isOverlay || isDragging ? undefined : { y: -2 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        onClick={() => !isOverlay && onEdit(task)}
        className={`group relative rounded-xl border bg-white dark:bg-zinc-900 p-3.5 transition-colors select-none ${
          isDragging
            ? "border-indigo-500/50 shadow-none"
            : isOverlay
            ? "border-indigo-500 shadow-2xl shadow-indigo-500/20 rotate-1 cursor-grabbing"
            : "border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-xs hover:shadow-md hover:shadow-zinc-900/5 dark:hover:shadow-black/30 cursor-pointer"
        }`}
      >
        {/* Top Row: Category + Priority + Focus + Drag Handle */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium max-w-[155px] ${category.badgeClass}`}
          >
            <CategoryIcon
              icon={category.icon}
              className="h-3 w-3 shrink-0"
            />
            <span className="truncate">{category.label}</span>
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <span
              title={`${t.board.priorityPrefix}: ${priorityLabel}`}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-0.5"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`}
              />
              <span className="hidden sm:inline">{priorityLabel}</span>
            </span>

            {onFocus && !isDone && !isOverlay && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocus(task);
                }}
                title={t.board.focusBtn}
                aria-label={t.board.focusBtn}
                className="rounded-md p-1 text-zinc-400 hover:text-indigo-500 hover:bg-indigo-500/10 transition-colors cursor-pointer"
              >
                <Timer className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              aria-label={t.board.dragTaskAria}
              className="rounded-md p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing touch-none"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Main Content: Quick Check + Title + Description */}
        <div className="flex items-start gap-2.5">
          <m.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(task);
            }}
            title={isDone ? t.board.markPending : t.board.markComplete}
            className="mt-0.5 shrink-0 text-zinc-400 hover:text-emerald-500 transition-colors cursor-pointer"
          >
            {isDone ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
          </m.button>

          <div className="min-w-0 flex-1">
            <h4
              className={`text-sm font-medium leading-snug break-words ${
                isDone
                  ? "line-through text-zinc-400 dark:text-zinc-500"
                  : "text-zinc-900 dark:text-zinc-100"
              }`}
            >
              {task.title}
            </h4>
            {task.description && (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Subtasks Progress Bar */}
        {subtasks.length > 0 && (
          <div className="mt-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1 font-medium">
                <ListChecks className="h-3 w-3 text-indigo-500" />
                {completedSubtasks}/{subtasks.length}
              </span>
              <span>{subtaskPct}%</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${subtaskPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer Meta: Time, Due Date, Streak, Midnight Reset Badge */}
        {(task.scheduled_time || formattedDate || task.is_daily || streak > 0) && (
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
              {task.scheduled_time && (
                <span className="inline-flex items-center gap-1 font-medium text-zinc-600 dark:text-zinc-300">
                  <Clock className="h-3 w-3 text-indigo-500" />
                  {task.scheduled_time}
                </span>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formattedDate}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {streak > 0 && (
                <span
                  title={t.board.streakTooltip(streak)}
                  className="inline-flex items-center gap-0.5 rounded-md bg-orange-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400"
                >
                  <Flame className="h-3 w-3" />
                  {streak}d
                </span>
              )}

              {task.is_daily && (
                <span
                  title={t.board.resetsAtMidnightTooltip}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400"
                >
                  <RotateCw className="h-3 w-3" />
                  {t.board.resetsAtMidnight}
                </span>
              )}
            </div>
          </div>
        )}
      </m.div>
    </div>
  );
});
