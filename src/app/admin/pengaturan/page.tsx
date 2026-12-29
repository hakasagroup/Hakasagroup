"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SiteSettingsForm = {
  site_name: string;
  tagline: string;
  whatsapp: string;
  whatsapp_display: string;
  email: string;
  address: string;
  seo_title: string;
  seo_description: string;
};

const EMPTY_SETTINGS: SiteSettingsForm = {
  site_name: "",
  tagline: "",
  whatsapp: "",
  whatsapp_display: "",
  email: "",
  address: "",
  seo_title: "",
  seo_description: "",
};

export default function AdminPengaturanPage() {
  const [form, setForm] = useState<SiteSettingsForm>(EMPTY_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        const me = (await meRes.json()) as { user?: { role?: string } };
        const allowed =
          meRes.ok &&
          (me.user?.role === "SUPER_ADMIN" || me.user?.role === "ADMIN");
        setIsAuthorized(allowed);
        if (!allowed) {
          setIsLoading(false);
          return;
        }

        const res = await fetch("/api/settings");
        const data = (await res.json()) as Partial<SiteSettingsForm> & {
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "Gagal memuat pengaturan.");
        setForm({
          site_name: data.site_name ?? "",
          tagline: data.tagline ?? "",
          whatsapp: data.whatsapp ?? "",
          whatsapp_display: data.whatsapp_display ?? "",
          email: data.email ?? "",
          address: data.address ?? "",
          seo_title: data.seo_title ?? "",
          seo_description: data.seo_description ?? "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat pengaturan.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as Partial<SiteSettingsForm> & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan pengaturan.");
      }
      setForm({
        site_name: data.site_name ?? form.site_name,
        tagline: data.tagline ?? form.tagline,
        whatsapp: data.whatsapp ?? form.whatsapp,
        whatsapp_display: data.whatsapp_display ?? form.whatsapp_display,
        email: data.email ?? form.email,
        address: data.address ?? form.address,
        seo_title: data.seo_title ?? form.seo_title,
        seo_description: data.seo_description ?? form.seo_description,
      });
      setSuccessMsg(
        "Pengaturan berhasil disimpan ke Cloudflare D1 dan langsung aktif di website!",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isAuthorized === false) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8">
          <h1 className="mb-2 text-xl font-bold text-amber-900">
            Akses Ditolak (Khusus Admin)
          </h1>
          <p className="mb-6 text-sm text-amber-800">
            Hanya role <strong>ADMIN</strong> dan <strong>SUPER_ADMIN</strong>{" "}
            yang dapat mengubah pengaturan global website.
          </p>
          <Link
            href="/admin"
            className="inline-flex rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            ← Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8 lg:px-8 lg:py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">
          Pengaturan Sistem
        </h1>
        <p className="mt-1 font-medium text-slate-500">
          Atur identitas bisnis, kontak WhatsApp, email resmi, dan SEO global
          website dari satu tempat.
        </p>
      </div>

      {successMsg && (
        <div
          className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          role="status"
        >
          {successMsg}
        </div>
      )}
      {error && (
        <div
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          Memuat pengaturan sistem...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              Identitas &amp; Kontak Bisnis
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Nama Brand / Perusahaan
                </label>
                <input
                  type="text"
                  required
                  value={form.site_name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, site_name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Tagline Singkat
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, tagline: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Nomor WhatsApp (Format 62...)
                </label>
                <input
                  type="text"
                  required
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                  }
                  placeholder="6285179986415"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Format Tampil WhatsApp
                </label>
                <input
                  type="text"
                  value={form.whatsapp_display}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      whatsapp_display: e.target.value,
                    }))
                  }
                  placeholder="+62 851-7998-6415"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Email Resmi
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Alamat / Domisili
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              SEO Global Default
            </h2>

            <div className="space-y-5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Default Meta Title
                </label>
                <input
                  type="text"
                  value={form.seo_title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, seo_title: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Default Meta Description
                </label>
                <textarea
                  rows={3}
                  value={form.seo_description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      seo_description: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-emerald-700 px-8 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
