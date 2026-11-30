# RotinaFlow — Kanban de Rotina & Tarefas (Next.js + Supabase)

Aplicativo Kanban moderno para organizar sua rotina diária (**Academia, Estudos, Trabalho, Alimentação, Hora de Acordar** e **categorias personalizadas**) com autenticação completa (**E-mail/Senha** e **Google OAuth**), sincronização em nuvem no **Supabase**, **reset automático à meia-noite**, animações suaves com **Framer Motion**, **Dark/Light Mode** e suporte a **Português, Inglês e Espanhol (i18n)**.

## Como rodar o projeto

### 1. Criar / atualizar as tabelas no Supabase
1. Acesse o painel do seu projeto no Supabase.
2. Vá em **SQL Editor** → **New query**.
3. Copie e execute todo o conteúdo de `supabase/schema.sql` (cria `columns`, `tasks`, `categories` e políticas RLS).

### 2. Configurar Login com Google (opcional)
1. Em **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** adicione `http://localhost:3000/auth/callback`
2. Em **Authentication → Providers → Google**:
   - Ative o provedor e informe o **Client ID** e **Client Secret** do Google Cloud Console.

### 3. Executar localmente
```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.
