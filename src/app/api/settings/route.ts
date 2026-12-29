import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";
import { getSiteSettings, SITE_SETTING_KEYS } from "@/lib/site-data";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Failed to fetch settings:", error);
    return NextResponse.json(
      { error: "Gagal mengambil pengaturan sistem." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat mengubah pengaturan." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const db = await getDb();
    const now = new Date();

    for (const key of SITE_SETTING_KEYS) {
      if (typeof body[key] === "string") {
        let value = body[key].trim();
        if (key === "whatsapp") {
          const digits = value.replace(/\D/g, "");
          if (digits) {
            value = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
          }
        }
        await db
          .insert(siteSettings)
          .values({ key, value, updatedAt: now })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value, updatedAt: now },
          });
      }
    }

    const updated = await getSiteSettings();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update settings:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan sistem." },
      { status: 500 },
    );
  }
}
