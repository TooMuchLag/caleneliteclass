import { z } from "zod";

export const bookingFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),
  phone: z
    .string()
    .trim()
    .min(10, "Celular deve ter pelo menos 10 digitos")
    .max(20, "Celular muito longo")
    .regex(
      /^[\d\s()+-]+$/,
      "Celular deve conter apenas numeros e caracteres validos"
    ),
  email: z.string().trim().email("Email invalido"),
  issue: z
    .string()
    .trim()
    .min(10, "Descreva sua dúvida ou problema com pelo menos 10 caracteres")
    .max(1000, "Descricao muito longa"),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;

export interface BookingPayload {
  callType: string;
  start: string;
  end: string;
  name: string;
  phone: string;
  email: string;
  issue: string;
  timezone: string;
}
