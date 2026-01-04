import { SchedulingWizard } from "@/components/scheduling";
import { Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
      </div>
      
      <main className="relative container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 rounded-full text-sm font-semibold mb-6 shadow-lg shadow-primary/25">
            <Zap className="h-4 w-4" />
            Agendamento Online
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-900 dark:from-zinc-100 dark:via-zinc-300 dark:to-zinc-100 bg-clip-text text-transparent mb-4">
            Scale Club
          </h1>
          <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto">
            Agende sua call de forma rápida e simples.
            <span className="block text-base mt-1 text-zinc-500">Escolha o tema, data e horário ideal para você.</span>
          </p>
        </div>

        {/* Scheduling Wizard */}
        <SchedulingWizard />

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-zinc-400">
          <p>© {new Date().getFullYear()} Scale Club. Todos os direitos reservados.</p>
        </footer>
      </main>
    </div>
  );
}
