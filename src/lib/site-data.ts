import { and, asc, eq } from "drizzle-orm";
import { SERVICES } from "@/data/services";
import { getDb } from "@/db";
import { services, siteSettings } from "@/db/schema";

export type PublicService = {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number | null;
  priceLabel: string | null;
  shortDesc: string;
  features: string[];
  requirements: string[];
  process: string[];
  contentHtml: string | null;
  isPublished: boolean;
  sortOrder: number;
};

export type SiteSettings = {
  site_name: string;
  tagline: string;
  whatsapp: string;
  whatsapp_display: string;
  email: string;
  address: string;
  seo_title: string;
  seo_description: string;
};

export const SITE_SETTING_KEYS = [
  "site_name",
  "tagline",
  "whatsapp",
  "whatsapp_display",
  "email",
  "address",
  "seo_title",
  "seo_description",
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: "HAKASA Group",
  tagline: "Konsultan Kekayaan Intelektual & E-Commerce",
  whatsapp: "6285179986415",
  whatsapp_display: "+62 851-7998-6415",
  email: "hakasagroup.consulting@gmail.com",
  address: "Jakarta Barat, Indonesia",
  seo_title: "HAKASA Group | Konsultan Kekayaan Intelektual & E-Commerce",
  seo_description:
    "Layanan profesional pendampingan pendaftaran Merek, Hak Cipta, dan akselerasi bisnis di Shopee Mall & TikTok Mall.",
};

export const SERVICE_SLUG_ALIASES: Record<string, string> = {
  "pendaftaran-merek": "daftar-merek",
  "sanggahan-oposisi": "sanggahan-merek",
  "hak-cipta": "daftar-hak-cipta",
};

function parseStringArray(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as unknown;
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item)).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function extractFallbackPrice(content?: string): {
  price: number | null;
  priceLabel: string;
} {
  if (!content) return { price: null, priceLabel: "Hubungi Kami" };
  const match = content.match(/Rp\s*([\d.]+)/i);
  if (!match) return { price: null, priceLabel: "Hubungi Kami" };
  const numeric = Number(match[1].replace(/\./g, ""));
  if (!Number.isFinite(numeric)) {
    return { price: null, priceLabel: "Hubungi Kami" };
  }
  return { price: numeric, priceLabel: `Rp ${match[1]}` };
}

export function getStaticFallbackServices(): PublicService[] {
  return SERVICES.map((svc, idx) => {
    const content = "content" in svc ? svc.content : undefined;
    const { price, priceLabel } = extractFallbackPrice(content);
    return {
      id: `svc-${svc.slug}`,
      slug: svc.slug,
      title: svc.title,
      category: svc.category,
      price,
      priceLabel,
      shortDesc: svc.description,
      features: svc.features,
      requirements: svc.requirements,
      process: svc.process,
      contentHtml: content ?? null,
      isPublished: true,
      sortOrder: idx + 1,
    };
  });
}

export function mapServiceRow(
  row: typeof services.$inferSelect,
): PublicService {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    price: row.price ?? null,
    priceLabel: row.priceLabel ?? null,
    shortDesc: row.shortDesc,
    features: parseStringArray(row.featuresJson),
    requirements: parseStringArray(row.requirementsJson),
    process: parseStringArray(row.processJson),
    contentHtml: row.contentHtml ?? null,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
  };
}

export async function getPublishedServices(): Promise<PublicService[]> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isPublished, true))
      .orderBy(asc(services.sortOrder), asc(services.title));

    if (rows.length === 0) return getStaticFallbackServices();
    return rows.map(mapServiceRow);
  } catch {
    return getStaticFallbackServices();
  }
}

export async function getServiceBySlugFromDb(
  slug: string,
): Promise<PublicService | null> {
  const canonicalSlug = SERVICE_SLUG_ALIASES[slug] ?? slug;
  try {
    const db = await getDb();
    const [row] = await db
      .select()
      .from(services)
      .where(
        and(eq(services.slug, canonicalSlug), eq(services.isPublished, true)),
      )
      .limit(1);

    if (row) return mapServiceRow(row);
    return null;
  } catch {
    return (
      getStaticFallbackServices().find((s) => s.slug === canonicalSlug) ?? null
    );
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const db = await getDb();
    const rows = await db.select().from(siteSettings);
    const merged: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
    for (const row of rows) {
      if ((SITE_SETTING_KEYS as readonly string[]).includes(row.key)) {
        merged[row.key as keyof SiteSettings] = row.value;
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}
