import { z } from "zod";

export const bookingFormSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),
  phone: z
    .string()
    .min(10, "Celular deve ter pelo menos 10 dígitos")
    .max(20, "Celular muito longo")
    .regex(
      /^[\d\s()+-]+$/,
      "Celular deve conter apenas números e caracteres válidos"
    ),
  email: z.string().email("Email inválido"),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;

export interface BookingPayload {
  callType: string;
  start: string;
  end: string;
  name: string;
  phone: string;
  email: string;
  timezone: string;
}
