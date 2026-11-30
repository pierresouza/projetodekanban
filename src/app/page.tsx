import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import type {
  CustomCategory,
  KanbanColumn,
  KanbanTask,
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

  const [columnsRes, tasksRes, categoriesRes] = await Promise.all([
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
  ]);

  const schemaMissing = Boolean(
    columnsRes.error?.code === "42P01" ||
      tasksRes.error?.code === "42P01" ||
      columnsRes.error?.message?.toLowerCase().includes("does not exist") ||
      columnsRes.error?.message?.toLowerCase().includes("schema cache")
  );

  const categoriesTableMissing = Boolean(
    categoriesRes.error?.code === "42P01" ||
      categoriesRes.error?.message?.toLowerCase().includes("does not exist") ||
      categoriesRes.error?.message?.toLowerCase().includes("schema cache")
  );

  const initialColumns = (columnsRes.data ?? []) as KanbanColumn[];
  const initialTasks = (tasksRes.data ?? []) as KanbanTask[];
  const initialCategories = (categoriesRes.data ?? []) as CustomCategory[];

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
      schemaMissing={schemaMissing}
      categoriesTableMissing={categoriesTableMissing}
    />
  );
}
