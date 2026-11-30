"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  DEFAULT_COLUMNS,
  getLocalDateString,
  getMsUntilNextMidnight,
  type KanbanColumn,
  type KanbanTask,
  type TaskCategory,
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
}

interface UseKanbanProps {
  userId: string;
  initialColumns: KanbanColumn[];
  initialTasks: KanbanTask[];
  schemaMissing?: boolean;
}

export function useKanban({
  userId,
  initialColumns,
  initialTasks,
  schemaMissing = false,
}: UseKanbanProps) {
  const supabase = useMemo(() => createClient(), []);
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [midnightNotice, setMidnightNotice] = useState<string | null>(null);
  const seededRef = useRef(false);
  const columnsRef = useRef(columns);
  const tasksRef = useRef(tasks);

  columnsRef.current = columns;
  tasksRef.current = tasks;

  const getDoneColumn = useCallback(
    (cols: KanbanColumn[] = columnsRef.current) => {
      return (
        cols.find((c) => c.is_done) ??
        cols[cols.length - 1] ??
        null
      );
    },
    []
  );

  const getStartColumn = useCallback(
    (cols: KanbanColumn[] = columnsRef.current) => {
      return cols.find((c) => !c.is_done) ?? cols[0] ?? null;
    },
    []
  );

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
        setErrorMessage(
          "Não foi possível criar as colunas iniciais. Verifique se o schema SQL foi executado no Supabase."
        );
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

        if (forceAllCompletedDaily) {
          return inDoneColumn;
        }

        if (!inDoneColumn && !task.completed_date) return false;

        if (task.completed_date) {
          return task.completed_date < today;
        }

        if (task.completed_at) {
          const completedLocalDay = getLocalDateString(
            new Date(task.completed_at)
          );
          return completedLocalDay < today;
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

      // Optimistic update
      setTasks((prev) =>
        prev.map((task) =>
          resetIds.has(task.id)
            ? {
                ...task,
                column_id: startColumn.id,
                completed_at: null,
                completed_date: null,
                position: positionMap.get(task.id) ?? task.position,
              }
            : task
        )
      );

      setSyncStatus("saving");
      const updates = tasksToReset.map((task) =>
        supabase
          .from("tasks")
          .update({
            column_id: startColumn.id,
            completed_at: null,
            completed_date: null,
            position: positionMap.get(task.id) ?? task.position,
          })
          .eq("id", task.id)
          .eq("user_id", userId)
      );

      const results = await Promise.all(updates);
      const hasError = results.some((r) => r.error);

      if (hasError) {
        setSyncStatus("error");
        setErrorMessage("Erro ao resetar tarefas diárias no Supabase.");
      } else {
        setSyncStatus("saved");
        setMidnightNotice(
          forceAllCompletedDaily
            ? `${tasksToReset.length} tarefa(s) diária(s) retornaram para "${startColumn.title}".`
            : `Novo dia! ${tasksToReset.length} tarefa(s) diária(s) voltaram automaticamente para "${startColumn.title}".`
        );
      }

      return tasksToReset.length;
    },
    [getStartColumn, supabase, userId]
  );

  // Run midnight reset check on mount, on midnight crossover, and when returning to tab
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

      setSyncStatus("saving");
      setErrorMessage(null);

      const { data, error } = await supabase
        .from("tasks")
        .insert({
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
        })
        .select("*")
        .single();

      if (error || !data) {
        setSyncStatus("error");
        setErrorMessage("Não foi possível salvar a tarefa.");
        return null;
      }

      const created = data as KanbanTask;
      setTasks((prev) => [...prev, created]);
      setSyncStatus("saved");
      return created;
    },
    [getDoneColumn, supabase, userId]
  );

  const updateTask = useCallback(
    async (taskId: string, input: TaskInput) => {
      const existing = tasksRef.current.find((t) => t.id === taskId);
      if (!existing) return;

      const doneCol = getDoneColumn();
      const isDone = doneCol?.id === input.column_id;
      const wasDone = doneCol?.id === existing.column_id;

      let completed_at = existing.completed_at;
      let completed_date = existing.completed_date;

      if (isDone && !wasDone) {
        completed_at = new Date().toISOString();
        completed_date = getLocalDateString();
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
        completed_at,
        completed_date,
      };

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updatedFields } : t))
      );

      setSyncStatus("saving");
      setErrorMessage(null);

      const { error } = await supabase
        .from("tasks")
        .update(updatedFields)
        .eq("id", taskId)
        .eq("user_id", userId);

      if (error) {
        setSyncStatus("error");
        setErrorMessage("Não foi possível atualizar a tarefa.");
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? existing : t))
        );
        return;
      }

      setSyncStatus("saved");
    },
    [getDoneColumn, supabase, userId]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      const previous = tasksRef.current;
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setSyncStatus("saving");
      setErrorMessage(null);

      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", taskId)
        .eq("user_id", userId);

      if (error) {
        setTasks(previous);
        setSyncStatus("error");
        setErrorMessage("Não foi possível excluir a tarefa.");
        return;
      }

      setSyncStatus("saved");
    },
    [supabase, userId]
  );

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
        setErrorMessage("Erro ao atualizar status da tarefa.");
        return;
      }

      setSyncStatus("saved");
    },
    [getDoneColumn, getStartColumn, supabase, userId]
  );

  const persistTaskOrder = useCallback(
    async (nextTasks: KanbanTask[], affectedColumnIds: string[]) => {
      const affectedSet = new Set(affectedColumnIds);
      const doneCol = getDoneColumn();
      const nowIso = new Date().toISOString();
      const today = getLocalDateString();

      // Recompute clean sequential positions per affected column
      const normalized = nextTasks.map((t) => ({ ...t }));
      for (const colId of affectedSet) {
        const colTasks = normalized
          .filter((t) => t.column_id === colId)
          .sort((a, b) => a.position - b.position);

        colTasks.forEach((task, idx) => {
          task.position = idx;
          if (doneCol && colId === doneCol.id) {
            if (!task.completed_at) task.completed_at = nowIso;
            if (!task.completed_date) task.completed_date = today;
          } else if (doneCol && colId !== doneCol.id) {
            task.completed_at = null;
            task.completed_date = null;
          }
        });
      }

      setTasks(normalized);
      setSyncStatus("saving");

      const tasksToPersist = normalized.filter((t) =>
        affectedSet.has(t.column_id)
      );

      const results = await Promise.all(
        tasksToPersist.map((t) =>
          supabase
            .from("tasks")
            .update({
              column_id: t.column_id,
              position: t.position,
              completed_at: t.completed_at,
              completed_date: t.completed_date,
            })
            .eq("id", t.id)
            .eq("user_id", userId)
        )
      );

      if (results.some((r) => r.error)) {
        setSyncStatus("error");
        setErrorMessage("Erro ao salvar nova posição das tarefas.");
      } else {
        setSyncStatus("saved");
      }
    },
    [getDoneColumn, supabase, userId]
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
        setErrorMessage("Não foi possível criar a coluna.");
        return;
      }

      setColumns((prev) => [...prev, data as KanbanColumn]);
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
        setErrorMessage("Não foi possível renomear a coluna.");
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
        setErrorMessage("Não foi possível excluir a coluna.");
        return;
      }

      setSyncStatus("saved");
    },
    [supabase, userId]
  );

  const loadStarterRoutine = useCallback(async () => {
    const startCol = getStartColumn();
    if (!startCol) return;

    const starterTasks = [
      {
        title: "Acordar no horário e beber água",
        description: "Levantar sem soneca e começar o dia hidratado.",
        category: "hora_de_acordar" as TaskCategory,
        priority: "high" as TaskPriority,
        scheduled_time: "06:30",
        is_daily: true,
      },
      {
        title: "Alimentação — Preparar refeições do dia",
        description: "Café da manhã reforçado, almoço equilibrado e 2L de água.",
        category: "alimentacao" as TaskCategory,
        priority: "medium" as TaskPriority,
        scheduled_time: "07:30",
        is_daily: true,
      },
      {
        title: "Bloco de foco no Trabalho",
        description: "Priorizar as 3 entregas mais importantes do dia.",
        category: "trabalho" as TaskCategory,
        priority: "high" as TaskPriority,
        scheduled_time: "09:00",
        is_daily: false,
      },
      {
        title: "Treino na Academia",
        description: "Treino completo + 15 min de cardio.",
        category: "academia" as TaskCategory,
        priority: "high" as TaskPriority,
        scheduled_time: "18:00",
        is_daily: true,
      },
      {
        title: "Sessão de Estudos (1h)",
        description: "Revisar anotações e praticar exercícios.",
        category: "estudos" as TaskCategory,
        priority: "medium" as TaskPriority,
        scheduled_time: "20:00",
        is_daily: true,
      },
    ];

    setSyncStatus("saving");
    const payload = starterTasks.map((t, idx) => ({
      ...t,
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
      setErrorMessage("Erro ao carregar rotina exemplo.");
      return;
    }

    setTasks((prev) => [...prev, ...(data as KanbanTask[])]);
    setSyncStatus("saved");
  }, [getStartColumn, supabase, userId]);

  return {
    columns,
    tasks,
    setTasks,
    syncStatus,
    errorMessage,
    setErrorMessage,
    midnightNotice,
    setMidnightNotice,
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
