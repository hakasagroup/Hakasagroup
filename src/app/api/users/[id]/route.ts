import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { USER_ROLES, users, type UserRole } from "@/db/schema";
import { getSession, hashPassword, hasRole } from "@/lib/auth";

type UserRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: UserRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya SUPER_ADMIN yang dapat mengubah akun tim." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nama tidak boleh kosong." },
          { status: 400 },
        );
      }
      updates.name = name;
    }

    if (typeof body.role === "string") {
      if (!(USER_ROLES as readonly string[]).includes(body.role)) {
        return NextResponse.json(
          { error: "Role tidak valid." },
          { status: 400 },
        );
      }
      if (id === session.sub && body.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { error: "Tidak dapat menurunkan role akun Anda sendiri." },
          { status: 400 },
        );
      }
      updates.role = body.role as UserRole;
    }

    if (typeof body.isActive === "boolean") {
      if (id === session.sub && !body.isActive) {
        return NextResponse.json(
          { error: "Tidak dapat menonaktifkan akun Anda sendiri." },
          { status: 400 },
        );
      }
      updates.isActive = body.isActive;
    }

    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      if (body.newPassword.length < 8) {
        return NextResponse.json(
          { error: "Password baru minimal 8 karakter." },
          { status: 400 },
        );
      }
      updates.passwordHash = await hashPassword(body.newPassword);
    }

    const db = await getDb();
    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    if (!updated) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update user:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui akun tim." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: UserRouteContext) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya SUPER_ADMIN yang dapat menghapus akun tim." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;
    if (id === session.sub) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun Anda sendiri." },
        { status: 400 },
      );
    }

    const db = await getDb();
    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete user:", error);
    return NextResponse.json(
      { error: "Gagal menghapus akun tim." },
      { status: 500 },
    );
  }
}
