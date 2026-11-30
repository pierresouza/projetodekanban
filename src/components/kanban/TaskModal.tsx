"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  X,
  Trash2,
  RotateCw,
  Clock,
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  ListChecks,
} from "lucide-react";
import {
  CATEGORY_COLOR_PRESETS,
  CUSTOM_COLOR_OPTIONS,
  CUSTOM_ICON_OPTIONS,
  PRIORITY_META,
  type CategoryColorKey,
  type CategoryIconKey,
  type CustomCategory,
  type KanbanColumn,
  type KanbanTask,
  type ResolvedCategory,
  type Subtask,
  type TaskCategory,
  type TaskPriority,
} from "@/types/kanban";
import type { CategoryInput, TaskInput } from "@/hooks/useKanban";
import { useI18n } from "@/i18n/I18nContext";
import { CategoryIcon } from "./CategoryIcon";

interface TaskModalProps {
  open: boolean;
  columns: KanbanColumn[];
  categories: ResolvedCategory[];
  defaultColumnId: string;
  editingTask: KanbanTask | null;
  onClose: () => void;
  onSave: (input: TaskInput, editingTaskId?: string) => Promise<void>;
  onDelete?: (taskId: string) => Promise<void>;
  onCreateCategory: (input: CategoryInput) => Promise<CustomCategory | null>;
  onDeleteCategory: (categoryRecordId: string) => Promise<void>;
}

export function TaskModal({
  open,
  columns,
  categories,
  defaultColumnId,
  editingTask,
  onClose,
  onSave,
  onDelete,
  onCreateCategory,
  onDeleteCategory,
}: TaskModalProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("academia");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [columnId, setColumnId] = useState(defaultColumnId);
  const [scheduledTime, setScheduledTime] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isDaily, setIsDaily] = useState(true);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [saving, setSaving] = useState(false);

  // Custom Category Creator State
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState<CategoryColorKey>("violet");
  const [newCatIcon, setNewCatIcon] = useState<CategoryIconKey>("tag");
  const [creatingCat, setCreatingCat] = useState(false);

  useEffect(() => {
    if (!open) return;
    setShowNewCategory(false);
    setNewCatName("");
    setNewSubtaskTitle("");
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? "");
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setColumnId(editingTask.column_id);
      setScheduledTime(editingTask.scheduled_time ?? "");
      setDueDate(editingTask.due_date ?? "");
      setIsDaily(editingTask.is_daily);
      setSubtasks(editingTask.subtasks ?? []);
    } else {
      setTitle("");
      setDescription("");
      setCategory("academia");
      setPriority("medium");
      setColumnId(defaultColumnId || columns[0]?.id || "");
      setScheduledTime("");
      setDueDate("");
      setIsDaily(true);
      setSubtasks([]);
    }
  }, [open, editingTask, defaultColumnId, columns]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: crypto.randomUUID(), title: trimmed, done: false },
    ]);
    setNewSubtaskTitle("");
  };

  const handleCreateCustomCategory = async () => {
    if (!newCatName.trim() || creatingCat) return;
    setCreatingCat(true);
    try {
      const created = await onCreateCategory({
        name: newCatName.trim(),
        color: newCatColor,
        icon: newCatIcon,
      });
      if (created) {
        setCategory(created.slug);
        setNewCatName("");
        setShowNewCategory(false);
      }
    } finally {
      setCreatingCat(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !columnId) return;
    setSaving(true);
    try {
      await onSave(
        {
          title,
          description,
          category,
          priority,
          column_id: columnId,
          scheduled_time: scheduledTime || null,
          due_date: dueDate || null,
          is_daily: isDaily,
          subtasks,
        },
        editingTask?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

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
            <div className="flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800 px-5 sm:px-6 py-4">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {editingTask ? t.modal.editTitle : t.modal.newTitle}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {/* Title */}
              <div>
                <label
                  htmlFor="task-title"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  {t.modal.taskTitleLabel}
                </label>
                <input
                  id="task-title"
                  type="text"
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.modal.taskTitlePlaceholder}
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {/* Category Grid + Custom Category Creator */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {t.modal.categoryLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewCategory((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.modal.newCategoryBtn}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((cat) => {
                    const selected = category === cat.id;
                    return (
                      <div key={cat.id} className="relative group">
                        <button
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                            selected
                              ? `${cat.badgeClass} ring-2 ring-indigo-500/30`
                              : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                          }`}
                        >
                          <CategoryIcon
                            icon={cat.icon}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                          <span className="truncate">{cat.label}</span>
                        </button>

                        {cat.isCustom && cat.customRecordId && (
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await onDeleteCategory(cat.customRecordId!);
                              if (category === cat.id) {
                                setCategory("pessoal");
                              }
                            }}
                            title={t.modal.deleteCustomCategoryTooltip}
                            className="absolute -top-1.5 -right-1.5 flex sm:hidden sm:group-hover:flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline New Category Panel */}
                <AnimatePresence initial={false}>
                  {showNewCategory && (
                    <m.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-xl border border-indigo-500/25 bg-zinc-50 dark:bg-zinc-800/50 p-3.5 space-y-3">
                        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {t.modal.createCategoryTitle}
                        </p>

                        <input
                          type="text"
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void handleCreateCustomCategory();
                            }
                          }}
                          placeholder={t.modal.categoryNamePlaceholder}
                          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                            {t.modal.categoryColorLabel}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {CUSTOM_COLOR_OPTIONS.map((colorKey) => (
                              <button
                                key={colorKey}
                                type="button"
                                onClick={() => setNewCatColor(colorKey)}
                                className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                                  CATEGORY_COLOR_PRESETS[colorKey].swatchClass
                                } ${
                                  newCatColor === colorKey
                                    ? "scale-115 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900"
                                    : "opacity-75 hover:opacity-100"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                            {t.modal.categoryIconLabel}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {CUSTOM_ICON_OPTIONS.map((iconKey) => (
                              <button
                                key={iconKey}
                                type="button"
                                onClick={() => setNewCatIcon(iconKey)}
                                className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                  newCatIcon === iconKey
                                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                                    : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                                }`}
                              >
                                <CategoryIcon
                                  icon={iconKey}
                                  className="h-3.5 w-3.5"
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowNewCategory(false)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 cursor-pointer"
                          >
                            {t.modal.cancelBtn}
                          </button>
                          <button
                            type="button"
                            disabled={!newCatName.trim() || creatingCat}
                            onClick={() => void handleCreateCustomCategory()}
                            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                          >
                            {t.modal.createCategoryConfirm}
                          </button>
                        </div>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Subtasks / Checklist */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  <ListChecks className="h-3.5 w-3.5 text-indigo-500" />
                  {t.modal.subtasksLabel}
                </label>

                <div className="space-y-2">
                  {subtasks.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center gap-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSubtasks((prev) =>
                            prev.map((item) =>
                              item.id === st.id
                                ? { ...item, done: !item.done }
                                : item
                            )
                          )
                        }
                        className="shrink-0 text-zinc-400 hover:text-emerald-500 cursor-pointer"
                      >
                        {st.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Circle className="h-4 w-4" />
                        )}
                      </button>
                      <span
                        className={`flex-1 text-xs ${
                          st.done
                            ? "line-through text-zinc-400"
                            : "text-zinc-800 dark:text-zinc-200"
                        }`}
                      >
                        {st.title}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSubtasks((prev) =>
                            prev.filter((item) => item.id !== st.id)
                          )
                        }
                        className="rounded-md p-1 text-zinc-400 hover:text-rose-500 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newSubtaskTitle}
                      onChange={(e) => setNewSubtaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSubtask();
                        }
                      }}
                      placeholder={t.modal.subtaskPlaceholder}
                      className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubtask}
                      disabled={!newSubtaskTitle.trim()}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      {t.modal.addSubtaskBtn}
                    </button>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="task-desc"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  {t.modal.detailsLabel}
                </label>
                <textarea
                  id="task-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.modal.detailsPlaceholder}
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                />
              </div>

              {/* Column + Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-col"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    {t.modal.columnLabel}
                  </label>
                  <select
                    id="task-col"
                    value={columnId}
                    onChange={(e) => setColumnId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {columns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {t.modal.priorityLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["low", "medium", "high"] as TaskPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition-all cursor-pointer ${
                          priority === p
                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                            : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${PRIORITY_META[p].dotClass}`}
                        />
                        {t.priorities[p]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Time + Due Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-time"
                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    <Clock className="h-3.5 w-3.5 text-indigo-500" />
                    {t.modal.scheduledTimeLabel}
                  </label>
                  <input
                    id="task-time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="task-date"
                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                    {t.modal.dueDateLabel}
                  </label>
                  <input
                    id="task-date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Midnight Auto-Reset Toggle */}
              <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-4">
                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div className="flex items-start gap-2.5">
                    <RotateCw className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {t.modal.dailyTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        {t.modal.dailyDesc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isDaily}
                    onClick={() => setIsDaily((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      isDaily ? "bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-700"
                    }`}
                  >
                    <m.span
                      layout
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow ${
                        isDaily ? "ml-6" : "ml-1"
                      }`}
                    />
                  </button>
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
                {editingTask && onDelete ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await onDelete(editingTask.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.modal.deleteBtn}
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    {t.modal.cancelBtn}
                  </button>
                  <m.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={saving || !title.trim()}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {saving
                      ? t.modal.savingBtn
                      : editingTask
                      ? t.modal.saveChangesBtn
                      : t.modal.createTaskBtn}
                  </m.button>
                </div>
              </div>
            </form>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
