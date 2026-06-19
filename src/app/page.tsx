import { SchedulingWizard } from "@/components/scheduling";
import { Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-[#BABABA] dark:from-[#000029] dark:via-[#000051] dark:to-[#000029]">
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
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#000029] via-[#000051] to-[#173DED] dark:from-[#DCDEE2] dark:via-[#BABABA] dark:to-[#173DED] bg-clip-text text-transparent mb-4">
            Elite Class
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto">
            Agende sua call de forma rápida e simples.
            <span className="block text-base mt-1 text-muted-foreground/80">Escolha o tema, data e horário ideal para você.</span>
          </p>
        </div>

        {/* Scheduling Wizard */}
        <SchedulingWizard />

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-muted-foreground/70">
          <p>© {new Date().getFullYear()} Elite Class. Todos os direitos reservados.</p>
        </footer>
      </main>
    </div>
  );
}
