"use client";

import { TimeSlot } from "@/lib/scheduling";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TimeSlotSelectorProps {
  date: Date;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelect: (slot: TimeSlot) => void;
  isLoading?: boolean;
  duration: number;
}

export function TimeSlotSelector({
  date,
  slots,
  selectedSlot,
  onSelect,
  isLoading = false,
}: TimeSlotSelectorProps) {
  const formattedDate = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Clock className="h-4 w-4" />
            Horários disponíveis
          </div>
          <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#000029] to-[#173DED] dark:from-[#DCDEE2] dark:to-[#173DED] bg-clip-text text-transparent">
            Carregando horários...
          </h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Clock className="h-4 w-4" />
            Horários disponíveis
          </div>
          <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#000029] to-[#173DED] dark:from-[#DCDEE2] dark:to-[#173DED] bg-clip-text text-transparent capitalize">
            {formattedDate}
          </h2>
        </div>
        <div className="text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed">
          <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
            <CalendarDays className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-foreground">
            Nenhum horário disponível
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Por favor, selecione outra data
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Clock className="h-4 w-4" />
          Horários disponíveis
        </div>
        <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#000029] to-[#173DED] dark:from-[#DCDEE2] dark:to-[#173DED] bg-clip-text text-transparent capitalize">
          {formattedDate}
        </h2>
        <p className="text-muted-foreground mt-2">
          Horário de Brasília (GMT-3)
        </p>
      </div>
      
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {slots.map((slot) => (
          <button
            key={slot.startISO}
            className={cn(
              "h-12 text-sm font-semibold rounded-xl border-2 transition-all duration-200",
              "hover:border-primary hover:bg-primary/5 hover:scale-105",
              selectedSlot?.startISO === slot.startISO 
                ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                : "border-border bg-card hover:shadow-md"
            )}
            onClick={() => onSelect(slot)}
          >
            {slot.startFormatted}
          </button>
        ))}
      </div>
      
      {selectedSlot && (
        <div className="text-center mt-6 p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
          <p className="text-sm font-semibold text-primary">
            ✓ Horário selecionado: {selectedSlot.startFormatted} - {selectedSlot.endFormatted}
          </p>
        </div>
      )}
    </div>
  );
}
