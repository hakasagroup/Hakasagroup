import { redirect } from "next/navigation";
import { getCloudflareEnv } from "@/db";
import { getSession, hasRole } from "@/lib/auth";
import InvoicesClient from "./InvoicesClient";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) redirect("/login");
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) redirect("/admin");

  return <InvoicesClient />;
}
