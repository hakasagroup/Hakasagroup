"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ServiceItem = {
  id: string;
  slug: string;
  title: string;
  category: "merek" | "cipta" | "ecommerce" | string;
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

type ServiceFormState = {
  title: string;
  slug: string;
  category: "merek" | "cipta" | "ecommerce";
  price: string;
  priceLabel: string;
  shortDesc: string;
  sortOrder: string;
  isPublished: boolean;
  featuresText: string;
  requirementsText: string;
  processText: string;
  contentHtml: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  merek: "HKI Merek",
  cipta: "HKI Hak Cipta",
  ecommerce: "E-Commerce",
};

const EMPTY_FORM: ServiceFormState = {
  title: "",
  slug: "",
  category: "merek",
  price: "",
  priceLabel: "",
  shortDesc: "",
  sortOrder: "0",
  isPublished: true,
  featuresText: "",
  requirementsText: "",
  processText: "",
  contentHtml: "",
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export default function AdminLayananPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/services?all=1");
      const data = (await res.json()) as ServiceItem[] & { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memuat layanan.");
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat layanan.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAndLoad = async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        const me = (await meRes.json()) as { user?: { role?: string } };
        const allowed =
          meRes.ok &&
          (me.user?.role === "SUPER_ADMIN" || me.user?.role === "ADMIN");
        setIsAuthorized(allowed);
        if (allowed) {
          await fetchServices();
        } else {
          setIsLoading(false);
        }
      } catch {
        setIsAuthorized(false);
        setIsLoading(false);
      }
    };
    void checkAndLoad();
  }, [fetchServices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      if (activeCategory !== "all" && svc.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        svc.title.toLowerCase().includes(q) ||
        svc.slug.toLowerCase().includes(q) ||
        svc.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [services, activeCategory, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: String(services.length + 1),
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setForm({
      title: svc.title,
      slug: svc.slug,
      category:
        svc.category === "cipta" || svc.category === "ecommerce"
          ? svc.category
          : "merek",
      price: svc.price !== null ? String(svc.price) : "",
      priceLabel: svc.priceLabel ?? "",
      shortDesc: svc.shortDesc,
      sortOrder: String(svc.sortOrder ?? 0),
      isPublished: svc.isPublished,
      featuresText: svc.features.join("\n"),
      requirementsText: svc.requirements.join("\n"),
      processText: svc.process.join("\n"),
      contentHtml: svc.contentHtml ?? "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError("");
    setSuccessMsg("");

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || toSlug(form.title),
      category: form.category,
      price: form.price.trim() === "" ? null : Number(form.price),
      priceLabel: form.priceLabel.trim(),
      shortDesc: form.shortDesc.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: form.isPublished,
      features: form.featuresText,
      requirements: form.requirementsText,
      process: form.processText,
      contentHtml: form.contentHtml.trim() || null,
    };

    try {
      const url = editingId ? `/api/services/${editingId}` : "/api/services";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan layanan.");
      }

      setIsModalOpen(false);
      setSuccessMsg(
        editingId
          ? "Perubahan layanan & harga berhasil disimpan ke database."
          : "Layanan baru berhasil ditambahkan & langsung tampil di web.",
      );
      await fetchServices();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan layanan.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (svc: ServiceItem) => {
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/services/${svc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !svc.isPublished }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal mengubah status.");
      setSuccessMsg(
        `Layanan "${svc.title}" diubah menjadi ${!svc.isPublished ? "Live" : "Draft"}.`,
      );
      await fetchServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status.");
    }
  };

  const handleDelete = async (svc: ServiceItem) => {
    if (!window.confirm(`Hapus layanan "${svc.title}" secara permanen?`)) {
      return;
    }
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/services/${svc.id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus layanan.");
      setSuccessMsg(`Layanan "${svc.title}" berhasil dihapus.`);
      await fetchServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus layanan.");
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
            yang dapat mengelola layanan dan harga.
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
    <div className="w-full px-6 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Manajemen Layanan &amp; Harga
          </h1>
          <p className="mt-1 font-medium text-slate-500">
            Perubahan di sini otomatis tersimpan di Cloudflare D1 dan langsung
            tampil di website publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-colors hover:bg-emerald-800"
        >
          + Tambah Layanan
        </button>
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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/60 px-6 py-4 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Semua" },
              { id: "merek", label: "HKI Merek" },
              { id: "cipta", label: "HKI Hak Cipta" },
              { id: "ecommerce", label: "E-Commerce" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  activeCategory === tab.id
                    ? "bg-emerald-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 sm:w-56"
            />
            <span className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">
              {filtered.length} Layanan
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-white text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Urut</th>
                <th className="px-6 py-4">Layanan</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Harga Tampil</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Memuat data layanan dari Cloudflare D1...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Tidak ada layanan yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((svc) => (
                  <tr key={svc.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {svc.sortOrder}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{svc.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        /layanan/{svc.slug}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                        {CATEGORY_LABELS[svc.category] || svc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                        {svc.priceLabel ||
                          (svc.price !== null
                            ? formatRupiah(svc.price)
                            : "Hubungi Kami")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => void handleTogglePublish(svc)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                          svc.isPublished
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                        title="Klik untuk ubah status Live/Draft"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            svc.isPublished ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                          aria-hidden="true"
                        />
                        {svc.isPublished ? "Live" : "Draft"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/layanan/${svc.slug}`}
                          target="_blank"
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Lihat
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(svc)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(svc)}
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Layanan */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Layanan & Harga" : "Tambah Layanan Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="max-h-[80vh] space-y-5 overflow-y-auto p-6">
              {formError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Judul Layanan *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: editingId ? prev.slug : toSlug(title),
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Slug URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        slug: toSlug(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ServiceFormState["category"],
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    <option value="merek">HKI Merek</option>
                    <option value="cipta">HKI Hak Cipta</option>
                    <option value="ecommerce">E-Commerce</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Harga (Angka Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={form.price}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        price: val,
                        priceLabel:
                          val.trim() !== "" && Number.isFinite(Number(val))
                            ? formatRupiah(Number(val))
                            : prev.priceLabel,
                      }));
                    }}
                    placeholder="3800000"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Label Harga Tampil
                  </label>
                  <input
                    type="text"
                    value={form.priceLabel}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, priceLabel: e.target.value }))
                    }
                    placeholder="Rp 3.800.000 / Hubungi Kami"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Deskripsi Singkat *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDesc: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Fitur (1 per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        featuresText: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Persyaratan (1 per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={form.requirementsText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        requirementsText: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Proses (1 per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={form.processText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        processText: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isPublished: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded text-emerald-700"
                    />
                    Tampilkan di Website (Live)
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Konten HTML Kustom (Opsional)
                </label>
                <textarea
                  rows={4}
                  value={form.contentHtml}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, contentHtml: e.target.value }))
                  }
                  placeholder="Kosongkan agar memakai tampilan otomatis dari Fitur, Persyaratan, & Proses."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Label harga utama di atas halaman layanan selalu mengikuti{" "}
                  <strong>Label Harga Tampil</strong> di form ini.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Layanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
