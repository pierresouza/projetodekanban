"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useI18n } from "@/i18n/I18nContext";
import {
  DEFAULT_COLUMNS,
  calculateTaskStreak,
  getAllCategories,
  getLocalDateString,
  getMsUntilNextMidnight,
  slugifyCategory,
  type CategoryColorKey,
  type CategoryIconKey,
  type CustomCategory,
  type KanbanColumn,
  type KanbanTask,
  type Subtask,
  type TaskCategory,
  type TaskCompletion,
  type TaskPriority,
} from "@/types/kanban";

export type SyncStatus = "saved" | "saving" | "error";

export interface TaskInput {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  column_id: string;
  scheduled_time: string | null;
  due_date: string | null;
  is_daily: boolean;
  subtasks: Subtask[];
}

export interface CategoryInput {
  name: string;
  color: CategoryColorKey;
  icon: CategoryIconKey;
}

interface UseKanbanProps {
  userId: string;
  initialColumns: KanbanColumn[];
  initialTasks: KanbanTask[];
  initialCategories: CustomCategory[];
  initialCompletions: TaskCompletion[];
  schemaMissing?: boolean;
  categoriesTableMissing?: boolean;
  completionsTableMissing?: boolean;
}

export function useKanban({
  userId,
  initialColumns,
  initialTasks,
  initialCategories,
  initialCompletions,
  schemaMissing = false,
  categoriesTableMissing = false,
  completionsTableMissing = false,
}: UseKanbanProps) {
  const { t } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;

  const supabase = useMemo(() => createClient(), []);
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks);
  const [customCategories, setCustomCategories] =
    useState<CustomCategory[]>(initialCategories);
  const [completions, setCompletions] =
    useState<TaskCompletion[]>(initialCompletions);
  const [useLocalCategories, setUseLocalCategories] = useState(
    categoriesTableMissing
  );
  const [useLocalCompletions, setUseLocalCompletions] = useState(
    completionsTableMissing
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [midnightNotice, setMidnightNotice] = useState<string | null>(null);

  // Undo delete toast state
  const [pendingDelete, setPendingDelete] = useState<{
    task: KanbanTask;
    timerId: ReturnType<typeof setTimeout>;
  } | null>(null);

  const seededRef = useRef(false);
  const columnsRef = useRef(columns);
  const tasksRef = useRef(tasks);
  columnsRef.current = columns;
  tasksRef.current = tasks;

  const localCatStorageKey = `rotinaflow-custom-categories-${userId}`;
  const localCompStorageKey = `rotinaflow-completions-${userId}`;

  // Load local fallback categories if needed
  useEffect(() => {
    if (!useLocalCategories) return;
    try {
      const raw = localStorage.getItem(localCatStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomCategory[];
        if (Array.isArray(parsed)) setCustomCategories(parsed);
      }
    } catch {
      // ignore
    }
  }, [localCatStorageKey, useLocalCategories]);

  // Load local fallback completions if needed
  useEffect(() => {
    if (!useLocalCompletions) return;
    try {
      const raw = localStorage.getItem(localCompStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as TaskCompletion[];
        if (Array.isArray(parsed)) setCompletions(parsed);
      }
    } catch {
      // ignore
    }
  }, [localCompStorageKey, useLocalCompletions]);

  const allCategories = useMemo(
    () => getAllCategories(customCategories, t),
    [customCategories, t]
  );

  const streakByTaskId = useMemo(() => {
    const map = new Map<string, number>();
    for (const task of tasks) {
      if (task.is_daily) {
        const s = calculateTaskStreak(task.id, completions);
        if (s > 0) map.set(task.id, s);
      }
    }
    return map;
  }, [tasks, completions]);

  const getDoneColumn = useCallback(
    (cols: KanbanColumn[] = columnsRef.current) => {
      return cols.find((c) => c.is_done) ?? cols[cols.length - 1] ?? null;
    },
    []
  );

  const getStartColumn = useCallback(
    (cols: KanbanColumn[] = columnsRef.current) => {
      return cols.find((c) => !c.is_done) ?? cols[0] ?? null;
    },
    []
  );

  // Helper: batch update tasks using single RPC call (with automatic fallback)
  const batchPersistTasks = useCallback(
    async (
      items: {
        id: string;
        column_id: string;
        position: number;
        completed_at: string | null;
        completed_date: string | null;
      }[]
    ) => {
      if (items.length === 0) return true;

      const { error: rpcError } = await supabase.rpc("batch_update_tasks", {
        payload: items,
      });

      if (!rpcError) return true;

      // Fallback if RPC hasn't been created yet in Supabase
      const results = await Promise.all(
        items.map((item) =>
          supabase
            .from("tasks")
            .update({
              column_id: item.column_id,
              position: item.position,
              completed_at: item.completed_at,
              completed_date: item.completed_date,
            })
            .eq("id", item.id)
            .eq("user_id", userId)
        )
      );

      return !results.some((r) => r.error);
    },
    [supabase, userId]
  );

  // Record a task completion for streaks & weekly stats
  const recordCompletion = useCallback(
    async (task: KanbanTask, dateStr: string) => {
      const exists = completions.some(
        (c) => c.task_id === task.id && c.completed_date === dateStr
      );
      if (exists) return;

      const localEntry: TaskCompletion = {
        id: crypto.randomUUID(),
        user_id: userId,
        task_id: task.id,
        category: task.category,
        completed_date: dateStr,
        created_at: new Date().toISOString(),
      };

      setCompletions((prev) => {
        const next = [localEntry, ...prev];
        if (useLocalCompletions) {
          try {
            localStorage.setItem(localCompStorageKey, JSON.stringify(next));
          } catch {
            // ignore
          }
        }
        return next;
      });

      if (useLocalCompletions) return;

      const { error } = await supabase.from("task_completions").upsert(
        {
          user_id: userId,
          task_id: task.id,
          category: task.category,
          completed_date: dateStr,
        },
        { onConflict: "user_id,task_id,completed_date" }
      );

      if (error) {
        const msg = error.message.toLowerCase();
        if (
          error.code === "42P01" ||
          msg.includes("does not exist") ||
          msg.includes("schema cache")
        ) {
          setUseLocalCompletions(true);
        }
      }
    },
    [completions, localCompStorageKey, supabase, useLocalCompletions, userId]
  );

  // Supabase Realtime multi-device sync
  useEffect(() => {
    if (schemaMissing) return;

    const channel = supabase
      .channel(`kanban-realtime-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as KanbanTask;
            setTasks((prev) =>
              prev.some((t) => t.id === row.id) ? prev : [...prev, row]
            );
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as KanbanTask;
            setTasks((prev) =>
              prev.map((t) => (t.id === row.id ? { ...t, ...row } : t))
            );
          } else if (payload.eventType === "DELETE") {
            const oldId = (payload.old as { id?: string }).id;
            if (oldId) {
              setTasks((prev) => prev.filter((t) => t.id !== oldId));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "columns",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as KanbanColumn;
            setColumns((prev) =>
              prev.some((c) => c.id === row.id)
                ? prev
                : [...prev, row].sort((a, b) => a.position - b.position)
            );
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as KanbanColumn;
            setColumns((prev) =>
              prev
                .map((c) => (c.id === row.id ? { ...c, ...row } : c))
                .sort((a, b) => a.position - b.position)
            );
          } else if (payload.eventType === "DELETE") {
            const oldId = (payload.old as { id?: string }).id;
            if (oldId) {
              setColumns((prev) => prev.filter((c) => c.id !== oldId));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "categories",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as CustomCategory;
            setCustomCategories((prev) =>
              prev.some((c) => c.id === row.id) ? prev : [...prev, row]
            );
          } else if (payload.eventType === "DELETE") {
            const oldId = (payload.old as { id?: string }).id;
            if (oldId) {
              setCustomCategories((prev) => prev.filter((c) => c.id !== oldId));
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [schemaMissing, supabase, userId]);

  // Seed default columns on first login if none exist
  useEffect(() => {
    if (schemaMissing || seededRef.current || columns.length > 0) return;
    seededRef.current = true;

    const seedColumns = async () => {
      setSyncStatus("saving");
      const payload = DEFAULT_COLUMNS.map((col) => ({
        ...col,
        user_id: userId,
      }));
      const { data, error } = await supabase
        .from("columns")
        .insert(payload)
        .select("*")
        .order("position", { ascending: true });

      if (error) {
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.seedColumns);
        return;
      }

      if (data) {
        setColumns(data as KanbanColumn[]);
        setSyncStatus("saved");
      }
    };

    void seedColumns();
  }, [columns.length, schemaMissing, supabase, userId]);

  // Reset expired daily tasks (completed before today's local date)
  const resetExpiredDailyTasks = useCallback(
    async (forceAllCompletedDaily = false) => {
      const cols = columnsRef.current;
      const currentTasks = tasksRef.current;
      if (cols.length === 0 || currentTasks.length === 0) return 0;

      const startColumn = getStartColumn(cols);
      const doneColumnIds = new Set(
        cols.filter((c) => c.is_done).map((c) => c.id)
      );
      if (!startColumn) return 0;

      const today = getLocalDateString();

      const tasksToReset = currentTasks.filter((task) => {
        if (!task.is_daily) return false;
        const inDoneColumn = doneColumnIds.has(task.column_id);

        if (forceAllCompletedDaily) return inDoneColumn;
        if (!inDoneColumn && !task.completed_date) return false;

        if (task.completed_date) return task.completed_date < today;

        if (task.completed_at) {
          return getLocalDateString(new Date(task.completed_at)) < today;
        }

        return false;
      });

      if (tasksToReset.length === 0) return 0;

      const resetIds = new Set(tasksToReset.map((t) => t.id));
      const existingStartCount = currentTasks.filter(
        (t) => t.column_id === startColumn.id && !resetIds.has(t.id)
      ).length;

      const positionMap = new Map<string, number>();
      tasksToReset.forEach((task, index) => {
        positionMap.set(task.id, existingStartCount + index);
      });

      setTasks((prev) =>
        prev.map((task) =>
          resetIds.has(task.id)
            ? {
                ...task,
                column_id: startColumn.id,
                completed_at: null,
                completed_date: null,
                position: positionMap.get(task.id) ?? task.position,
                subtasks: (task.subtasks ?? []).map((s) => ({
                  ...s,
                  done: false,
                })),
              }
            : task
        )
      );

      setSyncStatus("saving");
      const batchPayload = tasksToReset.map((task) => ({
        id: task.id,
        column_id: startColumn.id,
        position: positionMap.get(task.id) ?? task.position,
        completed_at: null,
        completed_date: null,
      }));

      const ok = await batchPersistTasks(batchPayload);

      // Also reset subtask checkmarks for daily tasks that have subtasks
      const withSubtasks = tasksToReset.filter(
        (t) => (t.subtasks?.length ?? 0) > 0
      );
      if (withSubtasks.length > 0) {
        await Promise.all(
          withSubtasks.map((t) =>
            supabase
              .from("tasks")
              .update({
                subtasks: (t.subtasks ?? []).map((s) => ({
                  ...s,
                  done: false,
                })),
              })
              .eq("id", t.id)
              .eq("user_id", userId)
          )
        );
      }

      if (!ok) {
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.resetDaily);
      } else {
        setSyncStatus("saved");
        setMidnightNotice(
          forceAllCompletedDaily
            ? tRef.current.board.midnightManualNotice(
                tasksToReset.length,
                startColumn.title
              )
            : tRef.current.board.midnightAutoNotice(
                tasksToReset.length,
                startColumn.title
              )
        );
      }

      return tasksToReset.length;
    },
    [batchPersistTasks, getStartColumn, supabase, userId]
  );

  // Midnight timer + tab visibility check
  useEffect(() => {
    if (schemaMissing) return;

    void resetExpiredDailyTasks(false);

    let timerId: ReturnType<typeof setTimeout>;
    const scheduleNextMidnight = () => {
      const ms = getMsUntilNextMidnight();
      timerId = setTimeout(async () => {
        await resetExpiredDailyTasks(false);
        scheduleNextMidnight();
      }, ms);
    };

    scheduleNextMidnight();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void resetExpiredDailyTasks(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [resetExpiredDailyTasks, schemaMissing]);

  const createCategory = useCallback(
    async (input: CategoryInput): Promise<CustomCategory | null> => {
      const trimmed = input.name.trim();
      if (!trimmed) return null;

      const slug = slugifyCategory(trimmed);
      const localRecord: CustomCategory = {
        id: crypto.randomUUID(),
        user_id: userId,
        slug,
        name: trimmed,
        color: input.color,
        icon: input.icon,
        created_at: new Date().toISOString(),
      };

      if (useLocalCategories) {
        setCustomCategories((prev) => {
          const next = [...prev, localRecord];
          try {
            localStorage.setItem(localCatStorageKey, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        return localRecord;
      }

      setSyncStatus("saving");
      setErrorMessage(null);

      const { data, error } = await supabase
        .from("categories")
        .insert({
          user_id: userId,
          slug,
          name: trimmed,
          color: input.color,
          icon: input.icon,
        })
        .select("*")
        .single();

      if (error || !data) {
        const msg = error?.message?.toLowerCase() ?? "";
        if (
          error?.code === "42P01" ||
          msg.includes("does not exist") ||
          msg.includes("schema cache")
        ) {
          setUseLocalCategories(true);
          setCustomCategories((prev) => {
            const next = [...prev, localRecord];
            try {
              localStorage.setItem(localCatStorageKey, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
          setSyncStatus("saved");
          return localRecord;
        }

        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.createCategory);
        return null;
      }

      const created = data as CustomCategory;
      setCustomCategories((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      setSyncStatus("saved");
      return created;
    },
    [localCatStorageKey, supabase, useLocalCategories, userId]
  );

  const deleteCategory = useCallback(
    async (categoryRecordId: string) => {
      const previous = customCategories;
      const nextList = previous.filter((c) => c.id !== categoryRecordId);
      setCustomCategories(nextList);

      if (useLocalCategories) {
        try {
          localStorage.setItem(localCatStorageKey, JSON.stringify(nextList));
        } catch {
          // ignore
        }
        return;
      }

      setSyncStatus("saving");
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", categoryRecordId)
        .eq("user_id", userId);

      if (error) {
        setCustomCategories(previous);
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.deleteCategory);
        return;
      }

      setSyncStatus("saved");
    },
    [customCategories, localCatStorageKey, supabase, useLocalCategories, userId]
  );

  const createTask = useCallback(
    async (input: TaskInput) => {
      const doneCol = getDoneColumn();
      const isDone = doneCol?.id === input.column_id;
      const columnTasks = tasksRef.current.filter(
        (t) => t.column_id === input.column_id
      );
      const nextPosition = columnTasks.length;

      const nowIso = new Date().toISOString();
      const today = getLocalDateString();

      // Optimistic task for instant UI feel
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimisticTask: KanbanTask = {
        id: tempId,
        user_id: userId,
        column_id: input.column_id,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        priority: input.priority,
        scheduled_time: input.scheduled_time || null,
        due_date: input.due_date || null,
        is_daily: input.is_daily,
        subtasks: input.subtasks,
        position: nextPosition,
        completed_at: isDone ? nowIso : null,
        completed_date: isDone ? today : null,
        created_at: nowIso,
        updated_at: nowIso,
      };

      setTasks((prev) => [...prev, optimisticTask]);
      setSyncStatus("saving");
      setErrorMessage(null);

      const basePayload = {
        user_id: userId,
        column_id: input.column_id,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        priority: input.priority,
        scheduled_time: input.scheduled_time || null,
        due_date: input.due_date || null,
        is_daily: input.is_daily,
        position: nextPosition,
        completed_at: isDone ? nowIso : null,
        completed_date: isDone ? today : null,
      };

      let { data, error } = await supabase
        .from("tasks")
        .insert({ ...basePayload, subtasks: input.subtasks })
        .select("*")
        .single();

      // Graceful fallback if subtasks column hasn't been added yet
      if (error && error.message.toLowerCase().includes("subtasks")) {
        const retry = await supabase
          .from("tasks")
          .insert(basePayload)
          .select("*")
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error || !data) {
        setTasks((prev) => prev.filter((t) => t.id !== tempId));
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.saveTask);
        return null;
      }

      const created = data as KanbanTask;
      setTasks((prev) => {
        const withoutTemp = prev.filter((t) => t.id !== tempId);
        return withoutTemp.some((t) => t.id === created.id)
          ? withoutTemp
          : [...withoutTemp, created];
      });
      if (isDone) {
        void recordCompletion(created, today);
      }
      setSyncStatus("saved");
      return created;
    },
    [getDoneColumn, recordCompletion, supabase, userId]
  );

  const updateTask = useCallback(
    async (taskId: string, input: TaskInput) => {
      const existing = tasksRef.current.find((t) => t.id === taskId);
      if (!existing) return;

      const doneCol = getDoneColumn();
      const isDone = doneCol?.id === input.column_id;
      const wasDone = doneCol?.id === existing.column_id;
      const today = getLocalDateString();

      let completed_at = existing.completed_at;
      let completed_date = existing.completed_date;

      if (isDone && !wasDone) {
        completed_at = new Date().toISOString();
        completed_date = today;
      } else if (!isDone && wasDone) {
        completed_at = null;
        completed_date = null;
      }

      const updatedFields = {
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        priority: input.priority,
        column_id: input.column_id,
        scheduled_time: input.scheduled_time || null,
        due_date: input.due_date || null,
        is_daily: input.is_daily,
        subtasks: input.subtasks,
        completed_at,
        completed_date,
      };

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updatedFields } : t))
      );

      setSyncStatus("saving");
      setErrorMessage(null);

      let { error } = await supabase
        .from("tasks")
        .update(updatedFields)
        .eq("id", taskId)
        .eq("user_id", userId);

      if (error && error.message.toLowerCase().includes("subtasks")) {
        const { subtasks: _ignored, ...withoutSubtasks } = updatedFields;
        void _ignored;
        const retry = await supabase
          .from("tasks")
          .update(withoutSubtasks)
          .eq("id", taskId)
          .eq("user_id", userId);
        error = retry.error;
      }

      if (error) {
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.updateTask);
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? existing : t))
        );
        return;
      }

      if (isDone && !wasDone) {
        void recordCompletion({ ...existing, ...updatedFields }, today);
      }

      setSyncStatus("saved");
    },
    [getDoneColumn, recordCompletion, supabase, userId]
  );

  // Soft-delete with 5-second Undo window
  const deleteTask = useCallback(
    async (taskId: string) => {
      const target = tasksRef.current.find((t) => t.id === taskId);
      if (!target) return;

      // Flush any previous pending delete immediately
      if (pendingDelete) {
        clearTimeout(pendingDelete.timerId);
        void supabase
          .from("tasks")
          .delete()
          .eq("id", pendingDelete.task.id)
          .eq("user_id", userId);
      }

      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      const timerId = setTimeout(async () => {
        setPendingDelete(null);
        setSyncStatus("saving");
        const { error } = await supabase
          .from("tasks")
          .delete()
          .eq("id", taskId)
          .eq("user_id", userId);

        if (error) {
          setTasks((prev) => [...prev, target]);
          setSyncStatus("error");
          setErrorMessage(tRef.current.errors.deleteTask);
          return;
        }
        setSyncStatus("saved");
      }, 5000);

      setPendingDelete({ task: target, timerId });
    },
    [pendingDelete, supabase, userId]
  );

  const undoDeleteTask = useCallback(() => {
    if (!pendingDelete) return;
    clearTimeout(pendingDelete.timerId);
    const restored = pendingDelete.task;
    setPendingDelete(null);
    setTasks((prev) =>
      prev.some((t) => t.id === restored.id) ? prev : [...prev, restored]
    );
  }, [pendingDelete]);

  const toggleQuickComplete = useCallback(
    async (task: KanbanTask) => {
      const doneCol = getDoneColumn();
      const startCol = getStartColumn();
      if (!doneCol || !startCol) return;

      const isCurrentlyDone = task.column_id === doneCol.id;
      const targetColumnId = isCurrentlyDone ? startCol.id : doneCol.id;
      const nowIso = new Date().toISOString();
      const today = getLocalDateString();

      const targetCount = tasksRef.current.filter(
        (t) => t.column_id === targetColumnId && t.id !== task.id
      ).length;

      const patch = {
        column_id: targetColumnId,
        position: targetCount,
        completed_at: isCurrentlyDone ? null : nowIso,
        completed_date: isCurrentlyDone ? null : today,
      };

      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, ...patch } : t))
      );
      setSyncStatus("saving");

      const { error } = await supabase
        .from("tasks")
        .update(patch)
        .eq("id", task.id)
        .eq("user_id", userId);

      if (error) {
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? task : t))
        );
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.toggleStatus);
        return;
      }

      if (!isCurrentlyDone) {
        void recordCompletion({ ...task, ...patch }, today);
      }

      setSyncStatus("saved");
    },
    [getDoneColumn, getStartColumn, recordCompletion, supabase, userId]
  );

  const persistTaskOrder = useCallback(
    async (nextTasks: KanbanTask[], affectedColumnIds: string[]) => {
      const affectedSet = new Set(affectedColumnIds);
      const doneCol = getDoneColumn();
      const nowIso = new Date().toISOString();
      const today = getLocalDateString();
      const newlyCompleted: KanbanTask[] = [];

      const normalized = nextTasks.map((t) => ({ ...t }));
      for (const colId of affectedSet) {
        const colTasks = normalized
          .filter((t) => t.column_id === colId)
          .sort((a, b) => a.position - b.position);

        colTasks.forEach((task, idx) => {
          task.position = idx;
          if (doneCol && colId === doneCol.id) {
            if (!task.completed_at) {
              task.completed_at = nowIso;
              newlyCompleted.push(task);
            }
            if (!task.completed_date) task.completed_date = today;
          } else if (doneCol && colId !== doneCol.id) {
            task.completed_at = null;
            task.completed_date = null;
          }
        });
      }

      setTasks(normalized);
      setSyncStatus("saving");

      const batchPayload = normalized
        .filter((t) => affectedSet.has(t.column_id))
        .map((t) => ({
          id: t.id,
          column_id: t.column_id,
          position: t.position,
          completed_at: t.completed_at,
          completed_date: t.completed_date,
        }));

      const ok = await batchPersistTasks(batchPayload);

      if (!ok) {
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.reorderTasks);
      } else {
        for (const t of newlyCompleted) {
          void recordCompletion(t, today);
        }
        setSyncStatus("saved");
      }
    },
    [batchPersistTasks, getDoneColumn, recordCompletion]
  );

  const createColumn = useCallback(
    async (title: string, color = "#6366f1") => {
      const trimmed = title.trim();
      if (!trimmed) return;

      setSyncStatus("saving");
      const position = columnsRef.current.length;
      const { data, error } = await supabase
        .from("columns")
        .insert({
          user_id: userId,
          title: trimmed,
          color,
          position,
          is_done: false,
        })
        .select("*")
        .single();

      if (error || !data) {
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.createColumn);
        return;
      }

      const created = data as KanbanColumn;
      setColumns((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      setSyncStatus("saved");
    },
    [supabase, userId]
  );

  const renameColumn = useCallback(
    async (columnId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;

      const prevCols = columnsRef.current;
      setColumns((prev) =>
        prev.map((c) => (c.id === columnId ? { ...c, title: trimmed } : c))
      );
      setSyncStatus("saving");

      const { error } = await supabase
        .from("columns")
        .update({ title: trimmed })
        .eq("id", columnId)
        .eq("user_id", userId);

      if (error) {
        setColumns(prevCols);
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.renameColumn);
        return;
      }

      setSyncStatus("saved");
    },
    [supabase, userId]
  );

  const deleteColumn = useCallback(
    async (columnId: string) => {
      if (columnsRef.current.length <= 1) return;
      const prevCols = columnsRef.current;
      const prevTasks = tasksRef.current;

      setColumns((prev) => prev.filter((c) => c.id !== columnId));
      setTasks((prev) => prev.filter((t) => t.column_id !== columnId));
      setSyncStatus("saving");

      const { error } = await supabase
        .from("columns")
        .delete()
        .eq("id", columnId)
        .eq("user_id", userId);

      if (error) {
        setColumns(prevCols);
        setTasks(prevTasks);
        setSyncStatus("error");
        setErrorMessage(tRef.current.errors.deleteColumn);
        return;
      }

      setSyncStatus("saved");
    },
    [supabase, userId]
  );

  const loadStarterRoutine = useCallback(async () => {
    const startCol = getStartColumn();
    if (!startCol) return;

    const st = tRef.current.starterTasks;
    const starterTasks = [
      {
        title: st.wakeTitle,
        description: st.wakeDesc,
        category: "hora_de_acordar",
        priority: "high" as TaskPriority,
        scheduled_time: "06:30",
        is_daily: true,
      },
      {
        title: st.foodTitle,
        description: st.foodDesc,
        category: "alimentacao",
        priority: "medium" as TaskPriority,
        scheduled_time: "07:30",
        is_daily: true,
      },
      {
        title: st.workTitle,
        description: st.workDesc,
        category: "trabalho",
        priority: "high" as TaskPriority,
        scheduled_time: "09:00",
        is_daily: false,
      },
      {
        title: st.gymTitle,
        description: st.gymDesc,
        category: "academia",
        priority: "high" as TaskPriority,
        scheduled_time: "18:00",
        is_daily: true,
      },
      {
        title: st.studyTitle,
        description: st.studyDesc,
        category: "estudos",
        priority: "medium" as TaskPriority,
        scheduled_time: "20:00",
        is_daily: true,
      },
    ];

    setSyncStatus("saving");
    const payload = starterTasks.map((item, idx) => ({
      ...item,
      user_id: userId,
      column_id: startCol.id,
      due_date: null,
      position: idx,
      completed_at: null,
      completed_date: null,
    }));

    const { data, error } = await supabase
      .from("tasks")
      .insert(payload)
      .select("*");

    if (error || !data) {
      setSyncStatus("error");
      setErrorMessage(tRef.current.errors.loadStarter);
      return;
    }

    setTasks((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const fresh = (data as KanbanTask[]).filter(
        (d) => !existingIds.has(d.id)
      );
      return [...prev, ...fresh];
    });
    setSyncStatus("saved");
  }, [getStartColumn, supabase, userId]);

  return {
    columns,
    tasks,
    setTasks,
    allCategories,
    customCategories,
    completions,
    streakByTaskId,
    createCategory,
    deleteCategory,
    syncStatus,
    errorMessage,
    setErrorMessage,
    midnightNotice,
    setMidnightNotice,
    pendingDeleteTask: pendingDelete?.task ?? null,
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
    doneColumnId: getDoneColumn()?.id ?? null,
  };
}
