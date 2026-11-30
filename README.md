# RotinaFlow — Kanban de Rotina & Tarefas (Next.js + Supabase + PWA)

Aplicativo Kanban moderno e instalável (**PWA**) para organizar sua rotina diária (**Academia, Estudos, Trabalho, Alimentação, Hora de Acordar** e **categorias personalizadas**) com autenticação (**E-mail/Senha** e **Google OAuth**), sincronização em tempo real no **Supabase**, **reset automático à meia-noite**, **subtarefas**, **streaks & estatísticas semanais**, **Modo Foco (Pomodoro)**, animações otimizadas com **Framer Motion (`LazyMotion`)**, **Dark/Light Mode** e idiomas **PT / EN / ES**.

## Como rodar o projeto

### 1. Criar / atualizar o banco no Supabase
1. Acesse o painel do seu projeto no Supabase.
2. Vá em **SQL Editor** → **New query**.
3. Copie e execute todo o conteúdo de `supabase/schema.sql` (idempotente: cria/atualiza `columns`, `tasks` com `subtasks`, `categories`, `task_completions`, função RPC `batch_update_tasks`, RLS e Supabase Realtime).

### 2. Executar localmente
```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.
