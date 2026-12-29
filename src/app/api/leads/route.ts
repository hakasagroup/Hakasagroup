import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { leads } from "@/db/schema";

type TurnstileVerifyResponse = {
  success: boolean;
};

async function verifyTurnstile(
  token: string,
  secretKey: string,
  remoteIp: string | null,
): Promise<boolean> {
  const formData = new FormData();
  formData.append("secret", secretKey);
  formData.append("response", token);
  if (remoteIp) formData.append("remoteip", remoteIp);

  const verifyRes = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: formData },
  );
  if (!verifyRes.ok) return false;
  const result = (await verifyRes.json()) as TurnstileVerifyResponse;
  return result.success === true;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      whatsapp?: unknown;
      email?: unknown;
      source?: unknown;
      turnstileToken?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const whatsapp =
      typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : null;
    const source = typeof body.source === "string" ? body.source.trim() : null;
    const turnstileToken =
      typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi (2–120 karakter)." },
        { status: 400 },
      );
    }

    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 16) {
      return NextResponse.json(
        { error: "Nomor WhatsApp tidak valid (minimal 8 digit)." },
        { status: 400 },
      );
    }

    const env = await getCloudflareEnv();
    if (env.TURNSTILE_SECRET_KEY) {
      if (!turnstileToken) {
        return NextResponse.json(
          { error: "Mohon selesaikan verifikasi keamanan terlebih dahulu." },
          { status: 400 },
        );
      }
      const remoteIp = request.headers.get("CF-Connecting-IP");
      const validCaptcha = await verifyTurnstile(
        turnstileToken,
        env.TURNSTILE_SECRET_KEY,
        remoteIp,
      );
      if (!validCaptcha) {
        return NextResponse.json(
          { error: "Verifikasi keamanan gagal. Silakan coba lagi." },
          { status: 400 },
        );
      }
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
      { error: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}
