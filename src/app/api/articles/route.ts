import { count, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { articles } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";

const PAGE_SIZE = 10;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedPage = Number(searchParams.get("page"));
    const page =
      Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const includeAll = searchParams.get("all") === "1";

    const env = await getCloudflareEnv();
    const session = await getSession(env.AUTH_SECRET);
    const canViewDrafts =
      includeAll && hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"]);

    const db = await getDb();
    const condition = canViewDrafts ? undefined : eq(articles.isPublished, true);

    const [{ total }] = condition
      ? await db.select({ total: count() }).from(articles).where(condition)
      : await db.select({ total: count() }).from(articles);

    const totalPages = Math.max(1, Math.ceil(Number(total) / PAGE_SIZE));
    const normalizedPage = Math.min(page, totalPages);

    const rows = condition
      ? await db
          .select()
          .from(articles)
          .where(condition)
          .orderBy(desc(articles.createdAt))
          .limit(PAGE_SIZE)
          .offset((normalizedPage - 1) * PAGE_SIZE)
      : await db
          .select()
          .from(articles)
          .orderBy(desc(articles.createdAt))
          .limit(PAGE_SIZE)
          .offset((normalizedPage - 1) * PAGE_SIZE);

    return NextResponse.json({
      articles: rows,
      page: normalizedPage,
      pageSize: PAGE_SIZE,
      total: Number(total),
      totalPages,
    });
  } catch (error) {
    console.error("Failed to fetch articles:", error);
    return NextResponse.json(
      { error: "Gagal mengambil artikel" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const content = typeof body.content === "string" ? body.content : "";

    if (!title || !slug || !category || !content) {
      return NextResponse.json(
        { error: "Judul, slug, kategori, dan konten wajib diisi." },
        { status: 400 },
      );
    }

    const now = new Date();
    const isPublished = body.isPublished !== false;
    const db = await getDb();

    const [article] = await db
      .insert(articles)
      .values({
        id: crypto.randomUUID(),
        title,
        slug,
        category,
        image: typeof body.image === "string" ? body.image : null,
        content,
        excerpt: typeof body.excerpt === "string" ? body.excerpt || null : null,
        metaTitle:
          typeof body.metaTitle === "string" ? body.metaTitle || null : null,
        metaDesc:
          typeof body.metaDesc === "string" ? body.metaDesc || null : null,
        keywords:
          typeof body.keywords === "string" ? body.keywords || null : null,
        isPublished,
        publishedAt: isPublished ? now : null,
        authorId: session?.sub ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error("Failed to create article:", error);
    return NextResponse.json(
      { error: "Gagal membuat artikel" },
      { status: 500 },
    );
  }
}
