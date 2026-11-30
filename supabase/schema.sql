-- ============================================================
-- Rotina Kanban — Schema do Banco de Dados (Supabase Postgres)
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
  position integer not null default 0,
  completed_at timestamptz,
  completed_date text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

-- 4. Índices para performance
create index if not exists idx_columns_user_position on public.columns(user_id, position);
create index if not exists idx_tasks_user_column_position on public.tasks(user_id, column_id, position);
create index if not exists idx_tasks_user_daily on public.tasks(user_id, is_daily) where is_daily = true;
create index if not exists idx_categories_user on public.categories(user_id, created_at);

-- 5. Trigger para atualizar updated_at automaticamente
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

-- 6. Row Level Security (RLS)
alter table public.columns enable row level security;
alter table public.tasks enable row level security;
alter table public.categories enable row level security;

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
