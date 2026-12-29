import { asc, desc, eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { getDb } from "@/db";
import { articles, services } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://hakasagroup.com";

  let articleUrls: MetadataRoute.Sitemap = [];
  let serviceUrls: MetadataRoute.Sitemap = [];

  try {
    const db = await getDb();
    const [articleRows, serviceRows] = await Promise.all([
      db
        .select({ slug: articles.slug, updatedAt: articles.updatedAt })
        .from(articles)
        .where(eq(articles.isPublished, true))
        .orderBy(desc(articles.updatedAt)),
      db
        .select({ slug: services.slug, updatedAt: services.updatedAt })
        .from(services)
        .where(eq(services.isPublished, true))
        .orderBy(asc(services.sortOrder)),
    ]);

    articleUrls = articleRows.map((article) => ({
      url: `${baseUrl}/artikel/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    serviceUrls = serviceRows.map((service) => ({
      url: `${baseUrl}/layanan/${service.slug}`,
      lastModified: service.updatedAt,
      changeFrequency: "monthly",
      priority: 0.9,
    }));
  } catch {
    // Tetap kembalikan halaman statis jika DB belum tersedia saat build
  }

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/layanan`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/artikel`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tentang-kami`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  return [...staticUrls, ...serviceUrls, ...articleUrls];
}
