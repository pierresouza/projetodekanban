-- ============================================================
-- RotinaFlow — Schema Completo do Banco de Dados (Supabase Postgres)
-- Seguro para executar múltiplas vezes (idempotente).
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================

-- 1. Tabela de Colunas do Kanban
create table if not exists public.columns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  color text not null default '#6366f1',
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Tabela de Tarefas (Cards)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  column_id uuid not null references public.columns(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'pessoal',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  scheduled_time text,
  due_date date,
  is_daily boolean not null default false,
  subtasks jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  completed_at timestamptz,
  completed_date text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Garante a coluna subtasks caso a tabela tasks já exista
alter table public.tasks
  add column if not exists subtasks jsonb not null default '[]'::jsonb;

-- 3. Tabela de Categorias Personalizadas
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  color text not null default 'violet',
  icon text not null default 'tag',
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);

-- 4. Tabela de Histórico de Conclusões (Streaks & Estatísticas Semanais)
create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  category text not null default 'pessoal',
  completed_date text not null,
  created_at timestamptz not null default now(),
  unique (user_id, task_id, completed_date)
);

-- 5. Índices para performance
create index if not exists idx_columns_user_position on public.columns(user_id, position);
create index if not exists idx_tasks_user_column_position on public.tasks(user_id, column_id, position);
create index if not exists idx_tasks_user_daily on public.tasks(user_id, is_daily) where is_daily = true;
create index if not exists idx_categories_user on public.categories(user_id, created_at);
create index if not exists idx_completions_user_date on public.task_completions(user_id, completed_date desc);

-- 6. Trigger para atualizar updated_at automaticamente
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row
  execute function public.handle_updated_at();

-- 7. Função RPC para atualização em lote (1 requisição no drag-and-drop e reset)
create or replace function public.batch_update_tasks(payload jsonb)
returns void
language plpgsql
security invoker
as $$
declare
  item jsonb;
begin
  for item in select * from jsonb_array_elements(payload)
  loop
    update public.tasks
    set
      column_id = (item->>'column_id')::uuid,
      position = (item->>'position')::integer,
      completed_at = case
        when item->>'completed_at' is null or item->>'completed_at' = '' then null
        else (item->>'completed_at')::timestamptz
      end,
      completed_date = nullif(item->>'completed_date', '')
    where id = (item->>'id')::uuid
      and user_id = auth.uid();
  end loop;
end;
$$;

-- 8. Row Level Security (RLS)
alter table public.columns enable row level security;
alter table public.tasks enable row level security;
alter table public.categories enable row level security;
alter table public.task_completions enable row level security;

-- Políticas para columns
drop policy if exists "Users can view own columns" on public.columns;
create policy "Users can view own columns"
  on public.columns for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own columns" on public.columns;
create policy "Users can insert own columns"
  on public.columns for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own columns" on public.columns;
create policy "Users can update own columns"
  on public.columns for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own columns" on public.columns;
create policy "Users can delete own columns"
  on public.columns for delete
  using (auth.uid() = user_id);

-- Políticas para tasks
drop policy if exists "Users can view own tasks" on public.tasks;
create policy "Users can view own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own tasks" on public.tasks;
create policy "Users can insert own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own tasks" on public.tasks;
create policy "Users can update own tasks"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own tasks" on public.tasks;
create policy "Users can delete own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- Políticas para categories
drop policy if exists "Users can view own categories" on public.categories;
create policy "Users can view own categories"
  on public.categories for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own categories" on public.categories;
create policy "Users can insert own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own categories" on public.categories;
create policy "Users can update own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own categories" on public.categories;
create policy "Users can delete own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- Políticas para task_completions
drop policy if exists "Users can view own completions" on public.task_completions;
create policy "Users can view own completions"
  on public.task_completions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own completions" on public.task_completions;
create policy "Users can insert own completions"
  on public.task_completions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own completions" on public.task_completions;
create policy "Users can delete own completions"
  on public.task_completions for delete
  using (auth.uid() = user_id);

-- 9. Habilitar Supabase Realtime para sincronização ao vivo entre dispositivos
do $$
begin
  alter publication supabase_realtime add table public.columns;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.tasks;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.categories;
exception when duplicate_object then null;
end $$;
