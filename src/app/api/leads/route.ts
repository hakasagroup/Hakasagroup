import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { leads } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      whatsapp?: unknown;
      email?: unknown;
      source?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const whatsapp =
      typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : null;
    const source = typeof body.source === "string" ? body.source.trim() : null;

    if (!name || !whatsapp) {
      return NextResponse.json(
        { error: "Nama dan WhatsApp wajib diisi" },
        { status: 400 },
      );
    }

    const db = await getDb();
    const [newLead] = await db
      .insert(leads)
      .values({
        id: crypto.randomUUID(),
        name,
        whatsapp,
        email: email || null,
        source: source || null,
        status: "NEW",
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(newLead, { status: 201 });
  } catch (error) {
    console.error("Failed to create lead:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 },
    );
  }
}
