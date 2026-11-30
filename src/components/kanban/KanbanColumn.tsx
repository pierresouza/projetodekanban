"use client";

import { memo, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AnimatePresence, m } from "framer-motion";
import { Plus, MoreHorizontal, Pencil, Trash2, Check } from "lucide-react";
import {
  resolveCategory,
  type KanbanColumn as ColumnType,
  type KanbanTask,
  type ResolvedCategory,
} from "@/types/kanban";
import { useI18n } from "@/i18n/I18nContext";
import { TaskCard } from "./TaskCard";

interface KanbanColumnProps {
  column: ColumnType;
  tasks: KanbanTask[];
  categories: ResolvedCategory[];
  streakByTaskId: Map<string, number>;
  canDelete: boolean;
  onAddTask: (columnId: string) => void;
  onEditTask: (task: KanbanTask) => void;
  onToggleComplete: (task: KanbanTask) => void;
  onFocusTask: (task: KanbanTask) => void;
  onRenameColumn: (columnId: string, title: string) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
}

export const KanbanColumn = memo(function KanbanColumn({
  column,
  tasks,
  categories,
  streakByTaskId,
  canDelete,
  onAddTask,
  onEditTask,
  onToggleComplete,
  onFocusTask,
  onRenameColumn,
  onDeleteColumn,
}: KanbanColumnProps) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);

  const handleSaveRename = async () => {
    setRenaming(false);
    if (draftTitle.trim() && draftTitle.trim() !== column.title) {
      await onRenameColumn(column.id, draftTitle.trim());
    } else {
      setDraftTitle(column.title);
    }
  };

  return (
    <m.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="flex w-[85vw] max-w-[340px] sm:w-[320px] shrink-0 snap-center flex-col rounded-2xl border border-zinc-200/80 dark:border-zinc-800/90 bg-zinc-100/70 dark:bg-zinc-900/50 max-h-[calc(100dvh-260px)] sm:max-h-[calc(100vh-230px)] min-h-[260px]"
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-zinc-200/70 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: column.color }}
          />
          {renaming ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSaveRename();
              }}
              className="flex items-center gap-1 flex-1"
            >
              <input
                type="text"
                autoFocus
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={handleSaveRename}
                className="w-full rounded-md border border-indigo-500 bg-white dark:bg-zinc-900 px-2 py-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md p-1 text-indigo-600 hover:bg-indigo-500/10"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {column.title}
            </h3>
          )}

          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-200/90 dark:bg-zinc-800 px-1.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
            {tasks.length}
          </span>
        </div>

        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={() => onAddTask(column.id)}
            title={t.board.addTaskInColumn}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            aria-label={t.board.columnOptions}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <m.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.95 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setDraftTitle(column.title);
                      setRenaming(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {t.board.renameColumn}
                  </button>
                  {canDelete && !column.is_done && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void onDeleteColumn(column.id);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t.board.deleteColumn}
                    </button>
                  )}
                </m.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Droppable Task List */}
      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[140px] transition-colors rounded-b-xl ${
          isOver ? "bg-indigo-500/5 ring-2 ring-inset ring-indigo-500/30" : ""
        }`}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              category={resolveCategory(task.category, categories)}
              streak={streakByTaskId.get(task.id) ?? 0}
              isDone={column.is_done}
              onEdit={onEditTask}
              onToggleComplete={onToggleComplete}
              onFocus={onFocusTask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300/80 dark:border-zinc-800 py-8 px-4 text-center">
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              {column.is_done ? t.board.emptyDoneColumn : t.board.emptyColumn}
            </p>
          </div>
        )}
      </div>

      {/* Footer Quick Add */}
      <div className="p-2.5 pt-0">
        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.board.addTaskInColumn}
        </button>
      </div>
    </m.section>
  );
});
