import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { articles } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";

type ArticleRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: ArticleRouteContext) {
  try {
    const { id } = await params;
    const db = await getDb();
    const [article] = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id))
      .limit(1);

    if (!article) {
      return NextResponse.json(
        { error: "Artikel tidak ditemukan" },
        { status: 404 },
      );
    }

    if (!article.isPublished) {
      const env = await getCloudflareEnv();
      const session = await getSession(env.AUTH_SECRET);
      if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
        return NextResponse.json(
          { error: "Artikel tidak ditemukan" },
          { status: 404 },
        );
      }
    }

    return NextResponse.json(article);
  } catch (error) {
    console.error("Failed to fetch article:", error);
    return NextResponse.json(
      { error: "Gagal mengambil artikel" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: ArticleRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const db = await getDb();

    const isPublished =
      typeof body.isPublished === "boolean" ? body.isPublished : undefined;

    const [article] = await db
      .update(articles)
      .set({
        ...(typeof body.title === "string" ? { title: body.title.trim() } : {}),
        ...(typeof body.slug === "string" ? { slug: body.slug.trim() } : {}),
        ...(typeof body.category === "string"
          ? { category: body.category.trim() }
          : {}),
        ...(body.image !== undefined
          ? { image: typeof body.image === "string" ? body.image : null }
          : {}),
        ...(typeof body.content === "string" ? { content: body.content } : {}),
        ...(body.excerpt !== undefined
          ? { excerpt: typeof body.excerpt === "string" ? body.excerpt || null : null }
          : {}),
        ...(body.metaTitle !== undefined
          ? {
              metaTitle:
                typeof body.metaTitle === "string" ? body.metaTitle || null : null,
            }
          : {}),
        ...(body.metaDesc !== undefined
          ? {
              metaDesc:
                typeof body.metaDesc === "string" ? body.metaDesc || null : null,
            }
          : {}),
        ...(body.keywords !== undefined
          ? {
              keywords:
                typeof body.keywords === "string" ? body.keywords || null : null,
            }
          : {}),
        ...(isPublished !== undefined
          ? { isPublished, publishedAt: isPublished ? new Date() : null }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(articles.id, id))
      .returning();

    if (!article) {
      return NextResponse.json(
        { error: "Artikel tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(article);
  } catch (error) {
    console.error("Failed to update article:", error);
    return NextResponse.json(
      { error: "Gagal update artikel" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: ArticleRouteContext,
) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const db = await getDb();
    await db.delete(articles).where(eq(articles.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete article:", error);
    return NextResponse.json({ error: "Gagal menghapus" }, { status: 500 });
  }
}
