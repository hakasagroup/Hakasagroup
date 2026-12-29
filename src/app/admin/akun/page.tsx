import { redirect } from "next/navigation";
import { getCloudflareEnv } from "@/db";
import { getSession } from "@/lib/auth";
import AccountClient from "./AccountClient";

export const dynamic = "force-dynamic";

export default async function AdminAkunPage() {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) redirect("/login");

  return (
    <AccountClient
      user={{
        email: session.email,
        name: session.name,
        role: session.role,
      }}
    />
  );
}
