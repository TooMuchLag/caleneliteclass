"use client";

import { Calendar } from "@/components/ui/calendar";
import { addDays, startOfDay, isBefore, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays } from "lucide-react";

interface DateSelectorProps {
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
}

export function DateSelector({ selectedDate, onSelect }: DateSelectorProps) {
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 14);

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onSelect(date);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
          <CalendarDays className="h-4 w-4" />
          Selecione a data
        </div>
        <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#000029] to-[#173DED] dark:from-[#DCDEE2] dark:to-[#173DED] bg-clip-text text-transparent">
          Quando podemos conversar?
        </h2>
        <p className="text-muted-foreground mt-2">
          Escolha um dia nos próximos 14 dias
        </p>
      </div>
      
      <div className="flex justify-center">
        <div className="bg-card rounded-2xl border-2 p-4 shadow-sm">
          <Calendar
            mode="single"
            selected={selectedDate ?? undefined}
            onSelect={handleSelect}
            locale={ptBR}
            disabled={(date) =>
              isBefore(date, today) || isAfter(date, maxDate)
            }
            className="rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}
