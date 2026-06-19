"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { addDays, startOfDay, isBefore, isAfter, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Clock, Globe, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { TimeSlot } from "@/lib/scheduling";
import { CallType } from "@/lib/callTypes";

interface CalendlyStylePickerProps {
  callType: CallType;
  slots: TimeSlot[];
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  onSlotSelect: (slot: TimeSlot) => void;
  isLoadingSlots: boolean;
}

export function CalendlyStylePicker({
  callType,
  slots,
  selectedDate,
  onDateSelect,
  onSlotSelect,
  isLoadingSlots,
}: CalendlyStylePickerProps) {
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 14);
  const [tempSelectedSlot, setTempSelectedSlot] = useState<TimeSlot | null>(null);

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      onDateSelect(date);
      setTempSelectedSlot(null);
    }
  };

  const handleSlotClick = (slot: TimeSlot) => {
    if (tempSelectedSlot?.startISO === slot.startISO) {
      // If clicking the same slot, confirm it
      onSlotSelect(slot);
    } else {
      // First click - select temporarily
      setTempSelectedSlot(slot);
    }
  };

  const handleConfirmSlot = () => {
    if (tempSelectedSlot) {
      onSlotSelect(tempSelectedSlot);
    }
  };

  const formattedDate = selectedDate
    ? format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })
    : null;

  return (
    <div className="space-y-6">
      {/* Header with call type info */}
      <div className="border-b pb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground font-bold text-lg shadow-lg">
            {callType.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{callType.name}</h2>
            <p className="text-sm text-muted-foreground">{callType.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-4">
          <span className="flex items-center gap-1.5">
            <Globe className="h-4 w-4" />
            Horário de Brasília
          </span>
        </div>
      </div>

      {/* Main content - Calendar and Slots side by side */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Calendar Section */}
        <div>
          <h3 className="font-semibold text-foreground mb-4">Selecione uma data</h3>
          <div className="bg-muted/30 rounded-2xl p-4">
            <Calendar
              mode="single"
              selected={selectedDate ?? undefined}
              onSelect={handleDateSelect}
              locale={ptBR}
              disabled={(date) =>
                isBefore(date, today) || isAfter(date, maxDate)
              }
            />
          </div>
        </div>

        {/* Time Slots Section */}
        <div>
          <h3 className="font-semibold text-foreground mb-4">
            {selectedDate ? (
              <span className="capitalize">{formattedDate}</span>
            ) : (
              "Selecione uma data primeiro"
            )}
          </h3>

          {!selectedDate ? (
            <div className="h-[300px] flex items-center justify-center bg-muted/30 rounded-2xl border-2 border-dashed">
              <div className="text-center text-muted-foreground">
                <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Selecione uma data para ver os horários</p>
              </div>
            </div>
          ) : isLoadingSlots ? (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : slots.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center bg-muted/30 rounded-2xl border-2 border-dashed">
              <div className="text-center text-muted-foreground">
                <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Nenhum horário disponível</p>
                <p className="text-xs mt-1">Selecione outra data</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-2 scrollbar-thin">
              {slots.map((slot) => {
                const isSelected = tempSelectedSlot?.startISO === slot.startISO;
                
                return (
                  <div key={slot.startISO} className="flex gap-2">
                    <button
                      className={cn(
                        "flex-1 h-12 rounded-lg border-2 font-semibold text-sm transition-all",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-primary/30 text-primary hover:border-primary hover:bg-primary/5"
                      )}
                      onClick={() => handleSlotClick(slot)}
                    >
                      {slot.startFormatted}
                    </button>
                    
                    {isSelected && (
                      <button
                        className="h-12 px-4 rounded-lg bg-foreground text-background font-semibold text-sm flex items-center gap-1 hover:opacity-90 transition-opacity"
                        onClick={handleConfirmSlot}
                      >
                        Confirmar
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Timezone info */}
      <div className="pt-4 border-t">
        <p className="text-xs text-muted-foreground text-center">
          Todos os horários estão no fuso horário de Brasília (GMT-3)
        </p>
      </div>
    </div>
  );
}
