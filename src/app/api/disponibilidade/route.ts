import { NextResponse } from "next/server";

const AVAILABILITY_URL =
  "https://webhooks.scaleclub.shop/webhook/413fe78b-2763-4e69-b9b3-41f055d0591f-disponibilidade";

export async function GET() {
  try {
    const response = await fetch(AVAILABILITY_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // Revalidate every 60 seconds
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      console.error("Failed to fetch availability:", response.status);
      return NextResponse.json(
        { error: "Falha ao buscar disponibilidade" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Erro ao buscar disponibilidade" },
      { status: 500 }
    );
  }
}
