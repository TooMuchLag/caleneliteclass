"use client";

import { CallType } from "@/lib/callTypes";
import { cn } from "@/lib/utils";
import { ArrowRight, Sparkles } from "lucide-react";

interface CallTypeSelectorProps {
  callTypes: CallType[];
  onSelect: (callType: CallType) => void;
}

const iconColors = [
  "from-violet-500 to-purple-600",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-amber-500",
  "from-pink-500 to-rose-500",
  "from-indigo-500 to-blue-600",
];

export function CallTypeSelector({
  callTypes,
  onSelect,
}: CallTypeSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" />
          Escolha sua sessão
        </div>
        <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-100 dark:to-zinc-400 bg-clip-text text-transparent">
          Qual tema você precisa?
        </h2>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          Selecione o tipo de call que melhor se encaixa na sua necessidade
        </p>
      </div>
      
      <div className="grid gap-4">
        {callTypes.map((callType, index) => (
          <div
            key={callType.id}
            className={cn(
              "group relative overflow-hidden rounded-2xl border bg-card p-5 cursor-pointer",
              "transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30 hover:-translate-y-1"
            )}
            onClick={() => onSelect(callType)}
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-lg shadow-lg",
                iconColors[index % iconColors.length]
              )}>
                {callType.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                  {callType.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                  {callType.description}
                </p>
              </div>
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <ArrowRight className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                </div>
              </div>
            </div>
            {/* Hover gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
