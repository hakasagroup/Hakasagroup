import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCloudflareEnv, getDb } from "@/db";
import { USER_ROLES, users, type UserRole } from "@/db/schema";
import { getSession, hashPassword, hasRole } from "@/lib/auth";

export async function GET() {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya SUPER_ADMIN yang dapat mengakses manajemen tim." },
      { status: 403 },
    );
  }

  try {
    const db = await getDb();
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar akun tim." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasRole(session, ["SUPER_ADMIN"])) {
    return NextResponse.json(
      { error: "Hanya SUPER_ADMIN yang dapat menambah akun tim." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const roleRaw = typeof body.role === "string" ? body.role : "EDITOR";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 },
      );
    }
    if (!name) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi." },
        { status: 400 },
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password minimal 8 karakter." },
        { status: 400 },
      );
    }
    if (!(USER_ROLES as readonly string[]).includes(roleRaw)) {
      return NextResponse.json(
        { error: "Role tidak valid." },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();
    const db = await getDb();

    const [created] = await db
      .insert(users)
      .values({
        id: crypto.randomUUID(),
        email,
        name,
        passwordHash,
        role: roleRaw as UserRole,
        isActive: body.isActive !== false,
        createdAt: now,
        updatedAt: now,
      })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Failed to create user:", error);
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json(
        { error: "Email sudah terdaftar." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Gagal menambahkan akun tim." },
      { status: 500 },
    );
  }
}
