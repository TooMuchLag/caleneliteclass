"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ChevronLeft, AlertCircle } from "lucide-react";
import { CallTypeSelector } from "./CallTypeSelector";
import { CalendlyStylePicker } from "./CalendlyStylePicker";
import { BookingDialog } from "./BookingDialog";
import { CallType, getAvailableCallTypes } from "@/lib/callTypes";
import {
  BusyData,
  TimeSlot,
  getAvailableSlots,
  getAllEmailsFromBusyData,
} from "@/lib/scheduling";
import { BookingFormData } from "@/lib/validations";

type Step = "callType" | "datetime" | "confirm";

const ONBOARDING_KEY = "onboarding_done";

export function SchedulingWizard() {
  // State
  const [step, setStep] = useState<Step>("callType");
  const [onboardingDone, setOnboardingDone] = useState<boolean>(false);
  const [busyData, setBusyData] = useState<BusyData | null>(null);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(true);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  
  const [selectedCallType, setSelectedCallType] = useState<CallType | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check onboarding status on mount
  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY) === "true";
    setOnboardingDone(done);
  }, []);

  // Fetch availability data
  const fetchAvailability = useCallback(async () => {
    setIsLoadingAvailability(true);
    setAvailabilityError(null);
    
    try {
      const response = await fetch("/api/disponibilidade");
      if (!response.ok) {
        throw new Error("Falha ao carregar disponibilidade");
      }
      const data = await response.json();
      setBusyData(data);
    } catch (error) {
      console.error("Error fetching availability:", error);
      setAvailabilityError("Não foi possível carregar a disponibilidade. Tente novamente.");
      toast.error("Erro ao carregar disponibilidade");
    } finally {
      setIsLoadingAvailability(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Calculate available slots when date or call type changes
  useEffect(() => {
    if (!selectedDate || !selectedCallType || !busyData) {
      setAvailableSlots([]);
      return;
    }

    setIsLoadingSlots(true);
    
    // Get emails to check based on call type
    let emailsToCheck: string[];
    if (selectedCallType.id === "onboarding") {
      // For onboarding, check all calendars
      emailsToCheck = getAllEmailsFromBusyData(busyData);
    } else {
      emailsToCheck = selectedCallType.emails;
    }

    const slots = getAvailableSlots(
      selectedDate,
      selectedCallType.duration,
      busyData,
      emailsToCheck
    );

    setAvailableSlots(slots);
    setIsLoadingSlots(false);
    setSelectedSlot(null);
  }, [selectedDate, selectedCallType, busyData]);

  // Get available call types based on onboarding status
  const callTypes = getAvailableCallTypes(onboardingDone);

  // Handle call type selection
  const handleCallTypeSelect = (callType: CallType) => {
    setSelectedCallType(callType);
    setSelectedDate(null);
    setSelectedSlot(null);
    setStep("datetime");
  };

  // Handle date selection
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  // Handle slot selection
  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
    setDialogOpen(true);
  };

  // Handle booking submission
  const handleBookingSubmit = async (formData: BookingFormData) => {
    if (!selectedCallType || !selectedSlot) return;

    setIsSubmitting(true);

    try {
      const payload = {
        callType: selectedCallType.name,
        start: selectedSlot.startISO,
        end: selectedSlot.endISO,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        timezone: "America/Sao_Paulo",
      };

      const response = await fetch("/api/agendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 200) {
        // Success
        toast.success("Agendamento realizado com sucesso!", {
          description: `${selectedCallType.name} agendado para ${selectedSlot.startFormatted}. Minutos antes de começar, o link da call será enviado no grupo.`,
          duration: 6000,
        });

        // If it was onboarding, mark as done
        if (selectedCallType.id === "onboarding") {
          localStorage.setItem(ONBOARDING_KEY, "true");
          setOnboardingDone(true);
        }

        // Reset state
        setDialogOpen(false);
        setSelectedCallType(null);
        setSelectedDate(null);
        setSelectedSlot(null);
        setStep("callType");
        
        // Refresh availability
        fetchAvailability();
      } else if (response.status === 409) {
        // Conflict - time slot already taken
        toast.error("Horário indisponível", {
          description: "Infelizmente esse horário já está ocupado, por favor agende em outro horário.",
        });
      } else {
        // Other error status codes
        toast.error("Erro ao agendar", {
          description: "Infelizmente ocorreu um erro ao agendar a call, por favor nos mande uma mensagem no grupo privado que vamos agendar por lá.",
        });
      }
    } catch (error) {
      // Network error or no response
      console.error("Error creating booking:", error);
      toast.error("Erro ao agendar", {
        description: "Infelizmente ocorreu um erro ao agendar a call, por favor nos mande uma mensagem no grupo privado que vamos agendar por lá.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle "already did onboarding" click
  const handleSkipOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setOnboardingDone(true);
    toast.success("Onboarding marcado como concluído!");
  };

  // Handle back navigation
  const handleBack = () => {
    if (step === "datetime") {
      setStep("callType");
      setSelectedDate(null);
      setSelectedSlot(null);
      setSelectedCallType(null);
    }
  };

  // Loading state
  if (isLoadingAvailability) {
    return (
      <Card className="w-full max-w-4xl mx-auto shadow-xl border-0 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-72" />
            </div>
            <div className="grid gap-4 mt-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (availabilityError) {
    return (
      <Card className="w-full max-w-4xl mx-auto shadow-xl border-0 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-8">
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="h-10 w-10 text-destructive" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Ops! Algo deu errado</h3>
            <p className="text-muted-foreground mb-6">{availabilityError}</p>
            <Button onClick={fetchAvailability} size="lg" className="rounded-full px-8">
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full max-w-4xl mx-auto shadow-xl border-0 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-6 md:p-8">
          {/* Back button */}
          {step !== "callType" && (
            <Button
              variant="ghost"
              size="sm"
              className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
              onClick={handleBack}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Voltar
            </Button>
          )}

          {/* Step content */}
          {step === "callType" && (
            <CallTypeSelector
              callTypes={callTypes}
              onSelect={handleCallTypeSelect}
            />
          )}

          {step === "datetime" && selectedCallType && (
            <CalendlyStylePicker
              callType={selectedCallType}
              slots={availableSlots}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              onSlotSelect={handleSlotSelect}
              isLoadingSlots={isLoadingSlots}
            />
          )}

          {/* Skip onboarding option */}
          {!onboardingDone && step === "callType" && (
            <div className="mt-10 pt-6 border-t border-dashed text-center">
              <p className="text-sm text-muted-foreground mb-3">
                Já participou da call de onboarding?
              </p>
              <Button
                variant="outline"
                onClick={handleSkipOnboarding}
                className="rounded-full px-6"
              >
                Sim, já fiz meu onboarding
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Dialog */}
      {selectedCallType && selectedDate && selectedSlot && (
        <BookingDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          callType={selectedCallType}
          date={selectedDate}
          slot={selectedSlot}
          onSubmit={handleBookingSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
}
