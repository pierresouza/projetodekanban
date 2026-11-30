import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import {
  shiftDateString,
  type CustomCategory,
  type KanbanColumn,
  type KanbanTask,
  type TaskCompletion,
} from "@/types/kanban";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const thirtyDaysAgo = shiftDateString(-30);

  const [columnsRes, tasksRes, categoriesRes, completionsRes] =
    await Promise.all([
      supabase
        .from("columns")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true }),
      supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true }),
      supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("task_completions")
        .select("*")
        .eq("user_id", user.id)
        .gte("completed_date", thirtyDaysAgo)
        .order("completed_date", { ascending: false }),
    ]);

  const isMissingTable = (err: { code?: string; message?: string } | null) =>
    Boolean(
      err?.code === "42P01" ||
        err?.message?.toLowerCase().includes("does not exist") ||
        err?.message?.toLowerCase().includes("schema cache")
    );

  const schemaMissing =
    isMissingTable(columnsRes.error) || isMissingTable(tasksRes.error);
  const categoriesTableMissing = isMissingTable(categoriesRes.error);
  const completionsTableMissing = isMissingTable(completionsRes.error);

  const initialColumns = (columnsRes.data ?? []) as KanbanColumn[];
  const initialTasks = (tasksRes.data ?? []) as KanbanTask[];
  const initialCategories = (categoriesRes.data ?? []) as CustomCategory[];
  const initialCompletions = (completionsRes.data ?? []) as TaskCompletion[];

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Usuário";

  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined) ||
    null;

  return (
    <KanbanBoard
      user={{
        id: user.id,
        email: user.email ?? "",
        name: displayName,
        avatarUrl,
      }}
      initialColumns={initialColumns}
      initialTasks={initialTasks}
      initialCategories={initialCategories}
      initialCompletions={initialCompletions}
      schemaMissing={schemaMissing}
      categoriesTableMissing={categoriesTableMissing}
      completionsTableMissing={completionsTableMissing}
    />
  );
}
