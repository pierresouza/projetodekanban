import { AuthForm } from "@/components/auth/AuthForm";
import {
  Dumbbell,
  BookOpen,
  Briefcase,
  Utensils,
  AlarmClock,
  RotateCw,
  Cloud,
} from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen flex flex-col lg:flex-row bg-zinc-50 dark:bg-zinc-950">
      {/* Left Hero Panel */}
      <section className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-zinc-900 p-12 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.35),_transparent_50%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_50%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/30">
            RF
          </div>
          <span className="text-xl font-semibold tracking-tight">
            RotinaFlow
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Sua rotina organizada em um Kanban que acompanha o seu dia.
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">
            Gerencie academia, estudos, trabalho, alimentação e hora de acordar
            em um só lugar. Tudo salvo na nuvem com Supabase — e tarefas diárias
            voltam automaticamente para o fluxo à meia-noite.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { icon: Dumbbell, label: "Academia", color: "text-orange-400" },
              { icon: BookOpen, label: "Estudos", color: "text-sky-400" },
              { icon: Briefcase, label: "Trabalho", color: "text-indigo-400" },
              { icon: Utensils, label: "Alimentação", color: "text-emerald-400" },
              { icon: AlarmClock, label: "Hora de Acordar", color: "text-amber-400" },
            ].map(({ icon: Icon, label, color }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200"
              >
                <Icon className={`h-3.5 w-3.5 ${color}`} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 pt-8 border-t border-white/10">
          <div className="flex items-start gap-3">
            <RotateCw className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">Reset à meia-noite</p>
              <p className="text-xs text-zinc-400">
                Hábitos diários voltam automaticamente para &quot;A Fazer&quot;
                às 00:00.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Cloud className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">Salvo no Supabase</p>
              <p className="text-xs text-zinc-400">
                Acesse do PC ou celular sem nunca perder suas tarefas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Right Auth Panel */}
      <section className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/25">
            RF
          </div>
          <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            RotinaFlow
          </span>
        </div>

        <AuthForm initialError={params.error} />
      </section>
    </main>
  );
}
