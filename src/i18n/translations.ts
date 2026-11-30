export type Locale = "pt" | "en" | "es";

export const LOCALE_META: Record<
  Locale,
  { code: string; label: string; htmlLang: string; dateLocale: string }
> = {
  pt: {
    code: "PT",
    label: "Português",
    htmlLang: "pt-BR",
    dateLocale: "pt-BR",
  },
  en: {
    code: "EN",
    label: "English",
    htmlLang: "en-US",
    dateLocale: "en-US",
  },
  es: {
    code: "ES",
    label: "Español",
    htmlLang: "es-ES",
    dateLocale: "es-ES",
  },
};

export interface Translations {
  appTagline: string;
  theme: {
    toLight: string;
    toDark: string;
    light: string;
    dark: string;
  };
  language: {
    label: string;
  };
  sync: {
    saving: string;
    saved: string;
    error: string;
  };
  auth: {
    heroTitle: string;
    heroDesc: string;
    midnightTitle: string;
    midnightDesc: string;
    cloudTitle: string;
    cloudDesc: string;
    tabLogin: string;
    tabSignup: string;
    welcomeBack: string;
    createAccountTitle: string;
    loginSubtitle: string;
    signupSubtitle: string;
    continueGoogle: string;
    orEmail: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    submitLogin: string;
    submitSignup: string;
    signupSuccess: string;
    googleCallbackError: string;
    googleInitError: string;
    unexpectedError: string;
    errInvalidCredentials: string;
    errAlreadyRegistered: string;
    errShortPassword: string;
    errEmailNotConfirmed: string;
  };
  board: {
    todayProgress: string;
    newTask: string;
    logout: string;
    schemaMissingTitle: string;
    schemaMissingDescPrefix: string;
    schemaMissingDescSuffix: string;
    searchPlaceholder: string;
    allCategories: string;
    onlyDaily: string;
    resetDailyBtn: string;
    resetDailyTooltip: string;
    starterTitle: string;
    starterDesc: string;
    starterBtn: string;
    newColumn: string;
    newColumnPlaceholder: string;
    addBtn: string;
    cancelBtn: string;
    emptyColumn: string;
    emptyDoneColumn: string;
    addTaskInColumn: string;
    renameColumn: string;
    deleteColumn: string;
    columnOptions: string;
    dragTaskAria: string;
    markPending: string;
    markComplete: string;
    resetsAtMidnight: string;
    resetsAtMidnightTooltip: string;
    priorityPrefix: string;
    midnightAutoNotice: (count: number, colTitle: string) => string;
    midnightManualNotice: (count: number, colTitle: string) => string;
    sortLabel: string;
    sortManual: string;
    sortTime: string;
    sortPriority: string;
    statsBtn: string;
    focusBtn: string;
    undoDeleted: string;
    undoAction: string;
    streakTooltip: (days: number) => string;
  };
  stats: {
    title: string;
    subtitle: string;
    last7Days: string;
    totalWeek: string;
    bestStreak: string;
    daysUnit: string;
    byCategory: string;
    noData: string;
    close: string;
  };
  pomodoro: {
    focusMode: string;
    breakMode: string;
    start: string;
    pause: string;
    reset: string;
    close: string;
    finishedFocus: string;
    finishedBreak: string;
  };
  modal: {
    editTitle: string;
    newTitle: string;
    taskTitleLabel: string;
    taskTitlePlaceholder: string;
    categoryLabel: string;
    newCategoryBtn: string;
    createCategoryTitle: string;
    categoryNamePlaceholder: string;
    categoryColorLabel: string;
    categoryIconLabel: string;
    createCategoryConfirm: string;
    deleteCustomCategoryTooltip: string;
    subtasksLabel: string;
    subtaskPlaceholder: string;
    addSubtaskBtn: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    columnLabel: string;
    priorityLabel: string;
    scheduledTimeLabel: string;
    dueDateLabel: string;
    dailyTitle: string;
    dailyDesc: string;
    deleteBtn: string;
    cancelBtn: string;
    savingBtn: string;
    saveChangesBtn: string;
    createTaskBtn: string;
  };
  categories: {
    academia: string;
    estudos: string;
    trabalho: string;
    alimentacao: string;
    hora_de_acordar: string;
    pessoal: string;
  };
  priorities: {
    low: string;
    medium: string;
    high: string;
  };
  starterTasks: {
    wakeTitle: string;
    wakeDesc: string;
    foodTitle: string;
    foodDesc: string;
    workTitle: string;
    workDesc: string;
    gymTitle: string;
    gymDesc: string;
    studyTitle: string;
    studyDesc: string;
  };
  errors: {
    seedColumns: string;
    resetDaily: string;
    saveTask: string;
    updateTask: string;
    deleteTask: string;
    toggleStatus: string;
    reorderTasks: string;
    createColumn: string;
    renameColumn: string;
    deleteColumn: string;
    loadStarter: string;
    createCategory: string;
    deleteCategory: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  pt: {
    appTagline: "Kanban pessoal com reset diário às 00:00",
    theme: {
      toLight: "Mudar para modo claro",
      toDark: "Mudar para modo escuro",
      light: "Claro",
      dark: "Escuro",
    },
    language: {
      label: "Idioma",
    },
    sync: {
      saving: "Salvando...",
      saved: "Salvo no Supabase",
      error: "Erro ao sincronizar",
    },
    auth: {
      heroTitle: "Sua rotina organizada em um Kanban que acompanha o seu dia.",
      heroDesc:
        "Gerencie academia, estudos, trabalho, alimentação e hora de acordar em um só lugar. Tudo salvo na nuvem com Supabase — e tarefas diárias voltam automaticamente para o fluxo à meia-noite.",
      midnightTitle: "Reset à meia-noite",
      midnightDesc:
        'Hábitos diários voltam automaticamente para "A Fazer" às 00:00.',
      cloudTitle: "Salvo no Supabase",
      cloudDesc: "Acesse do PC ou celular sem nunca perder suas tarefas.",
      tabLogin: "Entrar",
      tabSignup: "Criar conta",
      welcomeBack: "Bem-vindo de volta",
      createAccountTitle: "Crie sua conta gratuita",
      loginSubtitle:
        "Acesse suas tarefas e acompanhe sua rotina de qualquer lugar.",
      signupSubtitle:
        "Salve suas tarefas na nuvem e nunca perca seu progresso.",
      continueGoogle: "Continuar com Google",
      orEmail: "ou continue com e-mail",
      nameLabel: "Nome",
      namePlaceholder: "Seu nome",
      emailLabel: "E-mail",
      emailPlaceholder: "voce@exemplo.com",
      passwordLabel: "Senha",
      passwordPlaceholder: "Mínimo 6 caracteres",
      showPassword: "Mostrar senha",
      hidePassword: "Ocultar senha",
      submitLogin: "Entrar no Kanban",
      submitSignup: "Criar conta",
      signupSuccess:
        "Conta criada! Verifique seu e-mail para confirmar o cadastro e acessar seu Kanban.",
      googleCallbackError:
        "Não foi possível concluir o login com o Google. Tente novamente.",
      googleInitError: "Não foi possível iniciar o login com Google.",
      unexpectedError: "Ocorreu um erro inesperado. Tente novamente.",
      errInvalidCredentials: "E-mail ou senha incorretos.",
      errAlreadyRegistered:
        "Este e-mail já está cadastrado. Tente fazer login.",
      errShortPassword: "A senha precisa ter pelo menos 6 caracteres.",
      errEmailNotConfirmed:
        "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.",
    },
    board: {
      todayProgress: "Progresso de hoje",
      newTask: "Nova Tarefa",
      logout: "Sair da conta",
      schemaMissingTitle: "Falta apenas criar as tabelas no Supabase!",
      schemaMissingDescPrefix:
        "Abra o SQL Editor do seu projeto Supabase, cole e execute o conteúdo do arquivo",
      schemaMissingDescSuffix: "e depois recarregue esta página.",
      searchPlaceholder: "Buscar tarefas...",
      allCategories: "Todas",
      onlyDaily: "Só diárias (00:00)",
      resetDailyBtn: "Resetar diárias",
      resetDailyTooltip:
        "Voltar agora todas as tarefas diárias concluídas para o início",
      starterTitle:
        "Seu quadro está pronto! Quer começar com uma rotina exemplo?",
      starterDesc:
        "Carregue tarefas de Hora de Acordar, Alimentação, Trabalho, Academia e Estudos já configuradas com reset automático à meia-noite.",
      starterBtn: "Carregar rotina exemplo",
      newColumn: "Nova coluna",
      newColumnPlaceholder: "Nome da coluna (ex: Revisão)",
      addBtn: "Adicionar",
      cancelBtn: "Cancelar",
      emptyColumn: "Nenhuma tarefa nesta coluna",
      emptyDoneColumn: "Arraste tarefas concluídas para cá",
      addTaskInColumn: "Adicionar tarefa",
      renameColumn: "Renomear coluna",
      deleteColumn: "Excluir coluna",
      columnOptions: "Opções da coluna",
      dragTaskAria: "Arrastar tarefa",
      markPending: "Marcar como pendente",
      markComplete: "Concluir tarefa",
      resetsAtMidnight: "Reseta 00:00",
      resetsAtMidnightTooltip:
        "Tarefa diária: reseta automaticamente à meia-noite (00:00)",
      priorityPrefix: "Prioridade",
      midnightAutoNotice: (count, colTitle) =>
        `Novo dia! ${count} tarefa(s) diária(s) voltaram automaticamente para "${colTitle}".`,
      midnightManualNotice: (count, colTitle) =>
        `${count} tarefa(s) diária(s) retornaram para "${colTitle}".`,
      sortLabel: "Ordenar",
      sortManual: "Manual",
      sortTime: "Horário",
      sortPriority: "Prioridade",
      statsBtn: "Estatísticas",
      focusBtn: "Focar (Pomodoro)",
      undoDeleted: "Tarefa excluída",
      undoAction: "Desfazer",
      streakTooltip: (days) => `Sequência ativa: ${days} dia(s) seguido(s)`,
    },
    stats: {
      title: "Estatísticas da Semana",
      subtitle: "Acompanhe sua constância nos últimos 7 dias",
      last7Days: "Conclusões nos últimos 7 dias",
      totalWeek: "Concluídas (7d)",
      bestStreak: "Melhor sequência",
      daysUnit: "dias",
      byCategory: "Constância por categoria",
      noData: "Conclua tarefas para começar a ver suas estatísticas.",
      close: "Fechar",
    },
    pomodoro: {
      focusMode: "Foco (25m)",
      breakMode: "Pausa (5m)",
      start: "Iniciar",
      pause: "Pausar",
      reset: "Reiniciar",
      close: "Fechar timer",
      finishedFocus: "Ciclo de foco concluído! Hora de uma pausa de 5 min.",
      finishedBreak: "Pausa finalizada! Pronto para outro ciclo de foco.",
    },
    modal: {
      editTitle: "Editar Tarefa",
      newTitle: "Nova Tarefa",
      taskTitleLabel: "Título da tarefa",
      taskTitlePlaceholder:
        "Ex: Treino de musculação, Acordar às 06:30, Estudar TypeScript...",
      categoryLabel: "Categoria",
      newCategoryBtn: "Nova categoria",
      createCategoryTitle: "Criar categoria personalizada",
      categoryNamePlaceholder: "Ex: Leitura, Finanças, Meditação...",
      categoryColorLabel: "Cor",
      categoryIconLabel: "Ícone",
      createCategoryConfirm: "Criar",
      deleteCustomCategoryTooltip: "Excluir categoria personalizada",
      subtasksLabel: "Subtarefas / Checklist (opcional)",
      subtaskPlaceholder: "Ex: Supino reto, 15 min cardio...",
      addSubtaskBtn: "Adicionar",
      detailsLabel: "Detalhes / Anotações (opcional)",
      detailsPlaceholder:
        "Anotações rápidas, séries do treino, checklist de estudos...",
      columnLabel: "Coluna",
      priorityLabel: "Prioridade",
      scheduledTimeLabel: "Horário planejado",
      dueDateLabel: "Data limite (opcional)",
      dailyTitle: "Resetar automaticamente à meia-noite",
      dailyDesc:
        "Ideal para hábitos diários (academia, alimentação, acordar). Ao concluir hoje, ela volta automaticamente para o início do fluxo após as 00:00.",
      deleteBtn: "Excluir",
      cancelBtn: "Cancelar",
      savingBtn: "Salvando...",
      saveChangesBtn: "Salvar alterações",
      createTaskBtn: "Criar tarefa",
    },
    categories: {
      academia: "Academia",
      estudos: "Estudos",
      trabalho: "Trabalho",
      alimentacao: "Alimentação",
      hora_de_acordar: "Hora de Acordar",
      pessoal: "Pessoal",
    },
    priorities: {
      low: "Baixa",
      medium: "Média",
      high: "Alta",
    },
    starterTasks: {
      wakeTitle: "Acordar no horário e beber água",
      wakeDesc: "Levantar sem soneca e começar o dia hidratado.",
      foodTitle: "Alimentação — Preparar refeições do dia",
      foodDesc: "Café da manhã reforçado, almoço equilibrado e 2L de água.",
      workTitle: "Bloco de foco no Trabalho",
      workDesc: "Priorizar as 3 entregas mais importantes do dia.",
      gymTitle: "Treino na Academia",
      gymDesc: "Treino completo + 15 min de cardio.",
      studyTitle: "Sessão de Estudos (1h)",
      studyDesc: "Revisar anotações e praticar exercícios.",
    },
    errors: {
      seedColumns:
        "Não foi possível criar as colunas iniciais. Verifique se o schema SQL foi executado no Supabase.",
      resetDaily: "Erro ao resetar tarefas diárias no Supabase.",
      saveTask: "Não foi possível salvar a tarefa.",
      updateTask: "Não foi possível atualizar a tarefa.",
      deleteTask: "Não foi possível excluir a tarefa.",
      toggleStatus: "Erro ao atualizar status da tarefa.",
      reorderTasks: "Erro ao salvar nova posição das tarefas.",
      createColumn: "Não foi possível criar a coluna.",
      renameColumn: "Não foi possível renomear a coluna.",
      deleteColumn: "Não foi possível excluir a coluna.",
      loadStarter: "Erro ao carregar rotina exemplo.",
      createCategory: "Não foi possível criar a categoria.",
      deleteCategory: "Não foi possível excluir a categoria.",
    },
  },
  en: {
    appTagline: "Personal Kanban with automatic midnight reset",
    theme: {
      toLight: "Switch to light mode",
      toDark: "Switch to dark mode",
      light: "Light",
      dark: "Dark",
    },
    language: {
      label: "Language",
    },
    sync: {
      saving: "Saving...",
      saved: "Saved to Supabase",
      error: "Sync error",
    },
    auth: {
      heroTitle: "Your daily routine organized in a Kanban built for your day.",
      heroDesc:
        "Track gym, studies, work, meals, and wake-up time in one place. Everything synced in the cloud with Supabase — and daily habits automatically reset at midnight.",
      midnightTitle: "Midnight reset",
      midnightDesc:
        'Daily habits automatically return to "To Do" at 00:00.',
      cloudTitle: "Saved on Supabase",
      cloudDesc: "Access from desktop or mobile without ever losing tasks.",
      tabLogin: "Sign in",
      tabSignup: "Sign up",
      welcomeBack: "Welcome back",
      createAccountTitle: "Create your free account",
      loginSubtitle: "Access your tasks and track your routine from anywhere.",
      signupSubtitle: "Save your tasks in the cloud and never lose progress.",
      continueGoogle: "Continue with Google",
      orEmail: "or continue with email",
      nameLabel: "Name",
      namePlaceholder: "Your name",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 6 characters",
      showPassword: "Show password",
      hidePassword: "Hide password",
      submitLogin: "Open Kanban",
      submitSignup: "Create account",
      signupSuccess:
        "Account created! Check your email to confirm your signup and access your Kanban.",
      googleCallbackError:
        "Could not complete Google sign-in. Please try again.",
      googleInitError: "Could not start Google sign-in.",
      unexpectedError: "An unexpected error occurred. Please try again.",
      errInvalidCredentials: "Incorrect email or password.",
      errAlreadyRegistered: "This email is already registered. Try signing in.",
      errShortPassword: "Password must be at least 6 characters.",
      errEmailNotConfirmed:
        "Please confirm your email before signing in. Check your inbox.",
    },
    board: {
      todayProgress: "Today's progress",
      newTask: "New Task",
      logout: "Sign out",
      schemaMissingTitle: "Just one step left: create the tables in Supabase!",
      schemaMissingDescPrefix:
        "Open the SQL Editor in your Supabase project, paste and run the contents of",
      schemaMissingDescSuffix: "and then reload this page.",
      searchPlaceholder: "Search tasks...",
      allCategories: "All",
      onlyDaily: "Daily only (00:00)",
      resetDailyBtn: "Reset daily",
      resetDailyTooltip:
        "Move all completed daily tasks back to the start now",
      starterTitle:
        "Your board is ready! Want to start with a sample routine?",
      starterDesc:
        "Load Wake-up Time, Meals, Work, Gym, and Studies tasks already configured with automatic midnight reset.",
      starterBtn: "Load sample routine",
      newColumn: "New column",
      newColumnPlaceholder: "Column name (e.g. Review)",
      addBtn: "Add",
      cancelBtn: "Cancel",
      emptyColumn: "No tasks in this column",
      emptyDoneColumn: "Drag completed tasks here",
      addTaskInColumn: "Add task",
      renameColumn: "Rename column",
      deleteColumn: "Delete column",
      columnOptions: "Column options",
      dragTaskAria: "Drag task",
      markPending: "Mark as pending",
      markComplete: "Complete task",
      resetsAtMidnight: "Resets 00:00",
      resetsAtMidnightTooltip:
        "Daily task: automatically resets at midnight (00:00)",
      priorityPrefix: "Priority",
      midnightAutoNotice: (count, colTitle) =>
        `New day! ${count} daily task(s) automatically returned to "${colTitle}".`,
      midnightManualNotice: (count, colTitle) =>
        `${count} daily task(s) returned to "${colTitle}".`,
      sortLabel: "Sort",
      sortManual: "Manual",
      sortTime: "Time",
      sortPriority: "Priority",
      statsBtn: "Stats",
      focusBtn: "Focus (Pomodoro)",
      undoDeleted: "Task deleted",
      undoAction: "Undo",
      streakTooltip: (days) => `Active streak: ${days} day(s) in a row`,
    },
    stats: {
      title: "Weekly Statistics",
      subtitle: "Track your consistency over the last 7 days",
      last7Days: "Completions in the last 7 days",
      totalWeek: "Completed (7d)",
      bestStreak: "Best streak",
      daysUnit: "days",
      byCategory: "Consistency by category",
      noData: "Complete tasks to start seeing your statistics.",
      close: "Close",
    },
    pomodoro: {
      focusMode: "Focus (25m)",
      breakMode: "Break (5m)",
      start: "Start",
      pause: "Pause",
      reset: "Reset",
      close: "Close timer",
      finishedFocus: "Focus session complete! Time for a 5-min break.",
      finishedBreak: "Break finished! Ready for another focus block.",
    },
    modal: {
      editTitle: "Edit Task",
      newTitle: "New Task",
      taskTitleLabel: "Task title",
      taskTitlePlaceholder:
        "e.g. Gym workout, Wake up at 06:30, Study TypeScript...",
      categoryLabel: "Category",
      newCategoryBtn: "New category",
      createCategoryTitle: "Create custom category",
      categoryNamePlaceholder: "e.g. Reading, Finance, Meditation...",
      categoryColorLabel: "Color",
      categoryIconLabel: "Icon",
      createCategoryConfirm: "Create",
      deleteCustomCategoryTooltip: "Delete custom category",
      subtasksLabel: "Subtasks / Checklist (optional)",
      subtaskPlaceholder: "e.g. Bench press, 15 min cardio...",
      addSubtaskBtn: "Add",
      detailsLabel: "Details / Notes (optional)",
      detailsPlaceholder: "Quick notes, workout sets, study checklist...",
      columnLabel: "Column",
      priorityLabel: "Priority",
      scheduledTimeLabel: "Scheduled time",
      dueDateLabel: "Due date (optional)",
      dailyTitle: "Automatically reset at midnight",
      dailyDesc:
        "Great for daily habits (gym, meals, wake-up). When completed today, it automatically moves back to the start after 00:00.",
      deleteBtn: "Delete",
      cancelBtn: "Cancel",
      savingBtn: "Saving...",
      saveChangesBtn: "Save changes",
      createTaskBtn: "Create task",
    },
    categories: {
      academia: "Gym",
      estudos: "Studies",
      trabalho: "Work",
      alimentacao: "Nutrition",
      hora_de_acordar: "Wake-up Time",
      pessoal: "Personal",
    },
    priorities: {
      low: "Low",
      medium: "Medium",
      high: "High",
    },
    starterTasks: {
      wakeTitle: "Wake up on time & drink water",
      wakeDesc: "Get up without snoozing and start the day hydrated.",
      foodTitle: "Nutrition — Prep daily meals",
      foodDesc: "Balanced breakfast, lunch, and 2L of water.",
      workTitle: "Deep Work focus block",
      workDesc: "Prioritize the top 3 deliverables of the day.",
      gymTitle: "Gym workout",
      gymDesc: "Full session + 15 min cardio.",
      studyTitle: "Study session (1h)",
      studyDesc: "Review notes and practice exercises.",
    },
    errors: {
      seedColumns:
        "Could not create initial columns. Make sure the SQL schema was executed in Supabase.",
      resetDaily: "Error resetting daily tasks in Supabase.",
      saveTask: "Could not save the task.",
      updateTask: "Could not update the task.",
      deleteTask: "Could not delete the task.",
      toggleStatus: "Error updating task status.",
      reorderTasks: "Error saving new task order.",
      createColumn: "Could not create column.",
      renameColumn: "Could not rename column.",
      deleteColumn: "Could not delete column.",
      loadStarter: "Error loading sample routine.",
      createCategory: "Could not create category.",
      deleteCategory: "Could not delete category.",
    },
  },
  es: {
    appTagline: "Kanban personal con reinicio diario a las 00:00",
    theme: {
      toLight: "Cambiar a modo claro",
      toDark: "Cambiar a modo oscuro",
      light: "Claro",
      dark: "Oscuro",
    },
    language: {
      label: "Idioma",
    },
    sync: {
      saving: "Guardando...",
      saved: "Guardado en Supabase",
      error: "Error al sincronizar",
    },
    auth: {
      heroTitle: "Tu rutina organizada en un Kanban que acompaña tu día.",
      heroDesc:
        "Gestiona gimnasio, estudios, trabajo, alimentación y hora de despertar en un solo lugar. Todo guardado en la nube con Supabase — y los hábitos diarios se reinician automáticamente a medianoche.",
      midnightTitle: "Reinicio a medianoche",
      midnightDesc:
        'Los hábitos diarios vuelven automáticamente a "Por Hacer" a las 00:00.',
      cloudTitle: "Guardado en Supabase",
      cloudDesc: "Accede desde PC o móvil sin perder nunca tus tareas.",
      tabLogin: "Iniciar sesión",
      tabSignup: "Crear cuenta",
      welcomeBack: "Bienvenido de nuevo",
      createAccountTitle: "Crea tu cuenta gratuita",
      loginSubtitle:
        "Accede a tus tareas y sigue tu rutina desde cualquier lugar.",
      signupSubtitle:
        "Guarda tus tareas en la nube y nunca pierdas tu progreso.",
      continueGoogle: "Continuar con Google",
      orEmail: "o continúa con correo",
      nameLabel: "Nombre",
      namePlaceholder: "Tu nombre",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "tu@ejemplo.com",
      passwordLabel: "Contraseña",
      passwordPlaceholder: "Mínimo 6 caracteres",
      showPassword: "Mostrar contraseña",
      hidePassword: "Ocultar contraseña",
      submitLogin: "Entrar al Kanban",
      submitSignup: "Crear cuenta",
      signupSuccess:
        "¡Cuenta creada! Revisa tu correo para confirmar el registro y entrar a tu Kanban.",
      googleCallbackError:
        "No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo.",
      googleInitError: "No se pudo iniciar sesión con Google.",
      unexpectedError: "Ocurrió un error inesperado. Inténtalo de nuevo.",
      errInvalidCredentials: "Correo o contraseña incorrectos.",
      errAlreadyRegistered:
        "Este correo ya está registrado. Intenta iniciar sesión.",
      errShortPassword: "La contraseña debe tener al menos 6 caracteres.",
      errEmailNotConfirmed:
        "Confirma tu correo antes de entrar. Revisa tu bandeja de entrada.",
    },
    board: {
      todayProgress: "Progreso de hoy",
      newTask: "Nueva Tarea",
      logout: "Cerrar sesión",
      schemaMissingTitle: "¡Solo falta crear las tablas en Supabase!",
      schemaMissingDescPrefix:
        "Abre el SQL Editor de tu proyecto Supabase, pega y ejecuta el contenido del archivo",
      schemaMissingDescSuffix: "y luego recarga esta página.",
      searchPlaceholder: "Buscar tareas...",
      allCategories: "Todas",
      onlyDaily: "Solo diarias (00:00)",
      resetDailyBtn: "Reiniciar diarias",
      resetDailyTooltip:
        "Devolver ahora todas las tareas diarias completadas al inicio",
      starterTitle:
        "¡Tu tablero está listo! ¿Quieres empezar con una rutina de ejemplo?",
      starterDesc:
        "Carga tareas de Hora de Despertar, Alimentación, Trabajo, Gimnasio y Estudios ya configuradas con reinicio automático a medianoche.",
      starterBtn: "Cargar rutina de ejemplo",
      newColumn: "Nueva columna",
      newColumnPlaceholder: "Nombre de la columna (ej: Revisión)",
      addBtn: "Agregar",
      cancelBtn: "Cancelar",
      emptyColumn: "No hay tareas en esta columna",
      emptyDoneColumn: "Arrastra tareas completadas aquí",
      addTaskInColumn: "Agregar tarea",
      renameColumn: "Renombrar columna",
      deleteColumn: "Eliminar columna",
      columnOptions: "Opciones de columna",
      dragTaskAria: "Arrastrar tarea",
      markPending: "Marcar como pendiente",
      markComplete: "Completar tarea",
      resetsAtMidnight: "Reinicia 00:00",
      resetsAtMidnightTooltip:
        "Tarea diaria: se reinicia automáticamente a medianoche (00:00)",
      priorityPrefix: "Prioridad",
      midnightAutoNotice: (count, colTitle) =>
        `¡Nuevo día! ${count} tarea(s) diaria(s) volvieron automáticamente a "${colTitle}".`,
      midnightManualNotice: (count, colTitle) =>
        `${count} tarea(s) diaria(s) volvieron a "${colTitle}".`,
      sortLabel: "Ordenar",
      sortManual: "Manual",
      sortTime: "Horario",
      sortPriority: "Prioridad",
      statsBtn: "Estadísticas",
      focusBtn: "Enfocar (Pomodoro)",
      undoDeleted: "Tarea eliminada",
      undoAction: "Deshacer",
      streakTooltip: (days) => `Racha activa: ${days} día(s) seguido(s)`,
    },
    stats: {
      title: "Estadísticas Semanales",
      subtitle: "Sigue tu constancia en los últimos 7 días",
      last7Days: "Completadas en los últimos 7 días",
      totalWeek: "Completadas (7d)",
      bestStreak: "Mejor racha",
      daysUnit: "días",
      byCategory: "Constancia por categoría",
      noData: "Completa tareas para empezar a ver tus estadísticas.",
      close: "Cerrar",
    },
    pomodoro: {
      focusMode: "Enfoque (25m)",
      breakMode: "Pausa (5m)",
      start: "Iniciar",
      pause: "Pausar",
      reset: "Reiniciar",
      close: "Cerrar temporizador",
      finishedFocus: "¡Sesión de enfoque terminada! Hora de una pausa de 5 min.",
      finishedBreak: "¡Pausa terminada! Listo para otro bloque de enfoque.",
    },
    modal: {
      editTitle: "Editar Tarea",
      newTitle: "Nueva Tarea",
      taskTitleLabel: "Título de la tarea",
      taskTitlePlaceholder:
        "Ej: Entrenamiento en gimnasio, Despertar a las 06:30, Estudiar...",
      categoryLabel: "Categoría",
      newCategoryBtn: "Nueva categoría",
      createCategoryTitle: "Crear categoría personalizada",
      categoryNamePlaceholder: "Ej: Lectura, Finanzas, Meditación...",
      categoryColorLabel: "Color",
      categoryIconLabel: "Ícono",
      createCategoryConfirm: "Crear",
      deleteCustomCategoryTooltip: "Eliminar categoría personalizada",
      subtasksLabel: "Subtareas / Checklist (opcional)",
      subtaskPlaceholder: "Ej: Press banca, 15 min cardio...",
      addSubtaskBtn: "Agregar",
      detailsLabel: "Detalles / Notas (opcional)",
      detailsPlaceholder:
        "Notas rápidas, series de entrenamiento, checklist de estudio...",
      columnLabel: "Columna",
      priorityLabel: "Prioridad",
      scheduledTimeLabel: "Horario planificado",
      dueDateLabel: "Fecha límite (opcional)",
      dailyTitle: "Reiniciar automáticamente a medianoche",
      dailyDesc:
        "Ideal para hábitos diarios (gimnasio, alimentación, despertar). Al completarla hoy, vuelve automáticamente al inicio después de las 00:00.",
      deleteBtn: "Eliminar",
      cancelBtn: "Cancelar",
      savingBtn: "Guardando...",
      saveChangesBtn: "Guardar cambios",
      createTaskBtn: "Crear tarea",
    },
    categories: {
      academia: "Gimnasio",
      estudos: "Estudios",
      trabalho: "Trabajo",
      alimentacao: "Alimentación",
      hora_de_acordar: "Hora de Despertar",
      pessoal: "Personal",
    },
    priorities: {
      low: "Baja",
      medium: "Media",
      high: "Alta",
    },
    starterTasks: {
      wakeTitle: "Despertar a tiempo y beber agua",
      wakeDesc: "Levantarse sin posponer la alarma y empezar hidratado.",
      foodTitle: "Alimentación — Preparar comidas del día",
      foodDesc: "Desayuno completo, almuerzo equilibrado y 2L de agua.",
      workTitle: "Bloque de enfoque en el Trabajo",
      workDesc: "Priorizar las 3 entregas más importantes del día.",
      gymTitle: "Entrenamiento en Gimnasio",
      gymDesc: "Rutina completa + 15 min de cardio.",
      studyTitle: "Sesión de Estudios (1h)",
      studyDesc: "Repasar apuntes y practicar ejercicios.",
    },
    errors: {
      seedColumns:
        "No se pudieron crear las columnas iniciales. Verifica que el schema SQL se haya ejecutado en Supabase.",
      resetDaily: "Error al reiniciar tareas diarias en Supabase.",
      saveTask: "No se pudo guardar la tarea.",
      updateTask: "No se pudo actualizar la tarea.",
      deleteTask: "No se pudo eliminar la tarea.",
      toggleStatus: "Error al actualizar el estado de la tarea.",
      reorderTasks: "Error al guardar el nuevo orden de las tareas.",
      createColumn: "No se pudo crear la columna.",
      renameColumn: "No se pudo renombrar la columna.",
      deleteColumn: "No se pudo eliminar la columna.",
      loadStarter: "Error al cargar la rutina de ejemplo.",
      createCategory: "No se pudo crear la categoría.",
      deleteCategory: "No se pudo eliminar la categoría.",
    },
  },
};
