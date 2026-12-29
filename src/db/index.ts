import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export type AppCloudflareEnv = {
  DB: D1Database;
  ASSETS?: Fetcher;
  AUTH_SECRET?: string;
  UPLOADS_BUCKET?: R2Bucket;
  TURNSTILE_SECRET_KEY?: string;
};

export async function getCloudflareEnv(): Promise<AppCloudflareEnv> {
  const { env } = await getCloudflareContext({ async: true });
  return env as unknown as AppCloudflareEnv;
}

export async function getDb() {
  const env = await getCloudflareEnv();
  if (!env.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` tidak ditemukan. Pastikan wrangler.jsonc sudah dikonfigurasi.",
    );
  }
  return drizzle(env.DB, { schema });
}
