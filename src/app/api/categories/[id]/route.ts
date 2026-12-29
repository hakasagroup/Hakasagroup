import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { categories } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";

type CategoryRouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  _request: Request,
  { params }: CategoryRouteContext,
) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const db = await getDb();
    await db.delete(categories).where(eq(categories.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete category:", error);
    return NextResponse.json({ error: "Gagal menghapus" }, { status: 500 });
  }
}
