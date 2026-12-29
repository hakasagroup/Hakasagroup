import { redirect } from "next/navigation";
import { getCloudflareEnv } from "@/db";
import { getSession, hasRole } from "@/lib/auth";
import UsersClient from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) redirect("/login");
  if (!hasRole(session, ["SUPER_ADMIN"])) redirect("/admin");

  return <UsersClient currentUserId={session.sub} />;
}
