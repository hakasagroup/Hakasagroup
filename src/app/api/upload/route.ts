import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/db";
import { getSession, hasRole } from "@/lib/auth";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const extensionByType: Record<string, string> = {
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

export async function POST(request: Request) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN", "EDITOR"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!env.UPLOADS_BUCKET) {
    return NextResponse.json(
      {
        error:
          "Storage Cloudflare R2 belum diaktifkan. Sementara gunakan opsi Link URL gambar.",
      },
      { status: 501 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar wajib diunggah" },
        { status: 400 },
      );
    }

    const extension = extensionByType[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Format file harus JPG, PNG, GIF, SVG, atau WebP" },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran gambar harus lebih dari 0 dan maksimal 5 MB" },
        { status: 400 },
      );
    }

    const key = `uploads/${crypto.randomUUID()}${extension}`;
    await env.UPLOADS_BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });

    return NextResponse.json({ url: `/api/uploads/${key}` });
  } catch (error) {
    console.error("Failed to upload image:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah gambar" },
      { status: 500 },
    );
  }
}
