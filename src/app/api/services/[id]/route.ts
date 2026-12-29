import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { services } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";
import { formatRupiah, mapServiceRow } from "@/lib/site-data";

type ServiceRouteContext = {
  params: Promise<{ id: string }>;
};

const ALLOWED_CATEGORIES = ["merek", "cipta", "ecommerce"] as const;

function normalizeStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET(_request: Request, { params }: ServiceRouteContext) {
  try {
    const { id } = await params;
    const db = await getDb();
    const [row] = await db
      .select()
      .from(services)
      .where(eq(services.id, id))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan" },
        { status: 404 },
      );
    }

    if (!row.isPublished) {
      const env = await getCloudflareEnv();
      const session = await getSession(env.AUTH_SECRET);
      if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
        return NextResponse.json(
          { error: "Layanan tidak ditemukan" },
          { status: 404 },
        );
      }
    }

    return NextResponse.json(mapServiceRow(row));
  } catch (error) {
    console.error("Failed to fetch service:", error);
    return NextResponse.json(
      { error: "Gagal mengambil layanan" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: ServiceRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat mengubah layanan." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Partial<typeof services.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json(
          { error: "Judul layanan wajib diisi." },
          { status: 400 },
        );
      }
      updates.title = title;
    }

    if (typeof body.slug === "string") {
      const slug = toSlug(body.slug);
      if (!slug) {
        return NextResponse.json(
          { error: "Slug layanan tidak valid." },
          { status: 400 },
        );
      }
      updates.slug = slug;
    }

    if (typeof body.category === "string") {
      if (!(ALLOWED_CATEGORIES as readonly string[]).includes(body.category)) {
        return NextResponse.json(
          { error: "Kategori layanan tidak valid." },
          { status: 400 },
        );
      }
      updates.category = body.category;
    }

    if (typeof body.shortDesc === "string") {
      updates.shortDesc = body.shortDesc.trim();
    }

    if (body.price !== undefined) {
      const parsed =
        body.price === "" || body.price === null ? null : Number(body.price);
      updates.price =
        parsed !== null && Number.isFinite(parsed) && parsed >= 0
          ? Math.round(parsed)
          : null;
    }

    if (body.priceLabel !== undefined) {
      const rawLabel =
        typeof body.priceLabel === "string" ? body.priceLabel.trim() : "";
      updates.priceLabel =
        rawLabel ||
        (updates.price !== undefined && updates.price !== null
          ? formatRupiah(updates.price)
          : "Hubungi Kami");
    }

    if (body.features !== undefined) {
      updates.featuresJson = JSON.stringify(normalizeStringList(body.features));
    }
    if (body.requirements !== undefined) {
      updates.requirementsJson = JSON.stringify(
        normalizeStringList(body.requirements),
      );
    }
    if (body.process !== undefined) {
      updates.processJson = JSON.stringify(normalizeStringList(body.process));
    }
    if (body.contentHtml !== undefined) {
      updates.contentHtml =
        typeof body.contentHtml === "string" && body.contentHtml.trim()
          ? body.contentHtml.trim()
          : null;
    }
    if (typeof body.isPublished === "boolean") {
      updates.isPublished = body.isPublished;
    }
    if (body.sortOrder !== undefined) {
      const parsed = Number(body.sortOrder);
      if (Number.isFinite(parsed)) updates.sortOrder = Math.round(parsed);
    }

    const db = await getDb();
    const [updated] = await db
      .update(services)
      .set(updates)
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(mapServiceRow(updated));
  } catch (error) {
    console.error("Failed to update service:", error);
    const msg =
      error instanceof Error && error.message.includes("UNIQUE")
        ? "Slug layanan sudah digunakan. Gunakan slug lain."
        : "Gagal memperbarui layanan.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: ServiceRouteContext,
) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat menghapus layanan." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;
    const db = await getDb();
    await db.delete(services).where(eq(services.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete service:", error);
    return NextResponse.json(
      { error: "Gagal menghapus layanan" },
      { status: 500 },
    );
  }
}
