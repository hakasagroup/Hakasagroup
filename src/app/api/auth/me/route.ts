import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const env = await getCloudflareEnv().catch(() => ({ AUTH_SECRET: undefined }));
  const session = await getSession(env.AUTH_SECRET);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    user: {
      id: session.sub,
      email: session.email,
      name: session.name,
      role: session.role,
    },
  });
}
