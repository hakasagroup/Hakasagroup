import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { services } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";
import { formatRupiah, mapServiceRow } from "@/lib/site-data";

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "1";

    const env = await getCloudflareEnv();
    const session = await getSession(env.AUTH_SECRET);
    const canViewDrafts =
      includeAll && hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"]);

    const db = await getDb();
    const rows = canViewDrafts
      ? await db
          .select()
          .from(services)
          .orderBy(asc(services.sortOrder), asc(services.title))
      : await db
          .select()
          .from(services)
          .where(eq(services.isPublished, true))
          .orderBy(asc(services.sortOrder), asc(services.title));

    return NextResponse.json(rows.map(mapServiceRow));
  } catch (error) {
    console.error("Failed to fetch services:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar layanan" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya ADMIN atau SUPER_ADMIN yang dapat menambah layanan." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : title;
    const slug = toSlug(rawSlug);
    const category =
      typeof body.category === "string" ? body.category.trim() : "merek";
    const shortDesc =
      typeof body.shortDesc === "string" ? body.shortDesc.trim() : "";

    if (!title || !slug || !shortDesc) {
      return NextResponse.json(
        { error: "Judul, slug, dan deskripsi singkat wajib diisi." },
        { status: 400 },
      );
    }

    if (!(ALLOWED_CATEGORIES as readonly string[]).includes(category)) {
      return NextResponse.json(
        { error: "Kategori layanan tidak valid." },
        { status: 400 },
      );
    }

    const parsedPrice =
      body.price === "" || body.price === null || body.price === undefined
        ? null
        : Number(body.price);
    const price =
      parsedPrice !== null && Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? Math.round(parsedPrice)
        : null;

    const rawPriceLabel =
      typeof body.priceLabel === "string" ? body.priceLabel.trim() : "";
    const priceLabel =
      rawPriceLabel || (price !== null ? formatRupiah(price) : "Hubungi Kami");

    const sortOrderRaw = Number(body.sortOrder);
    const sortOrder = Number.isFinite(sortOrderRaw)
      ? Math.round(sortOrderRaw)
      : 0;

    const features = normalizeStringList(body.features);
    const requirements = normalizeStringList(body.requirements);
    const processSteps = normalizeStringList(body.process);

    const db = await getDb();
    const [created] = await db
      .insert(services)
      .values({
        id: crypto.randomUUID(),
        slug,
        title,
        category,
        price,
        priceLabel,
        shortDesc,
        featuresJson: JSON.stringify(features),
        requirementsJson: JSON.stringify(requirements),
        processJson: JSON.stringify(processSteps),
        contentHtml:
          typeof body.contentHtml === "string" && body.contentHtml.trim()
            ? body.contentHtml.trim()
            : null,
        isPublished: body.isPublished !== false,
        sortOrder,
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json(mapServiceRow(created), { status: 201 });
  } catch (error) {
    console.error("Failed to create service:", error);
    const msg =
      error instanceof Error && error.message.includes("UNIQUE")
        ? "Slug layanan sudah digunakan. Gunakan slug lain."
        : "Gagal menambahkan layanan.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
