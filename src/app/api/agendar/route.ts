import { NextResponse } from "next/server";
import { bookingFormSchema } from "@/lib/validations";

const BOOKING_URL =
  "https://webhooks.scaleclub.shop/webhook/62d793c5-dcdf-4902-bf00-45cd38142e82-agendamento";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate the form data
    const formValidation = bookingFormSchema.safeParse({
      name: body.name,
      phone: body.phone,
      email: body.email,
      issue: body.issue,
    });

    if (!formValidation.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: formValidation.error.issues },
        { status: 400 }
      );
    }

    // Validate required booking fields
    if (!body.callType || !body.start || !body.end) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400 }
      );
    }

    const payload = {
      callType: body.callType,
      start: body.start,
      end: body.end,
      name: body.name,
      phone: body.phone,
      email: body.email,
      issue: body.issue,
      timezone: "America/Sao_Paulo",
    };

    const response = await fetch(BOOKING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error("Failed to create booking:", response.status);
      const errorText = await response.text();
      console.error("Error response:", errorText);
      return NextResponse.json(
        { error: "Falha ao criar agendamento" },
        { status: response.status }
      );
    }

    // Try to parse response, but handle non-JSON responses
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = { success: true };
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Erro ao criar agendamento" },
      { status: 500 }
    );
  }
}
