"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type InvoiceStatus = "DRAFT" | "UNPAID" | "PAID" | "CANCELLED";

type InvoiceSummary = {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientCompany: string | null;
  clientEmail: string | null;
  clientPhone: string | null;
  clientAddress: string | null;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string | null;
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes: string | null;
  createdAt: string;
};

type ServiceOption = {
  id: string;
  title: string;
  price: number | null;
};

type DraftItem = {
  serviceId: string;
  description: string;
  qty: string;
  unitPrice: string;
};

const STATUS_META: Record<InvoiceStatus, { label: string; className: string }> = {
  DRAFT: {
    label: "Draft",
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
  UNPAID: {
    label: "Belum Lunas",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  PAID: {
    label: "Lunas",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function formatRp(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_ITEM: DraftItem = {
  serviceId: "",
  description: "",
  qty: "1",
  unitPrice: "0",
};

export default function InvoicesClient() {
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const [form, setForm] = useState({
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    status: "UNPAID" as InvoiceStatus,
    issueDate: todayISO(),
    dueDate: "",
    discount: "0",
    taxRate: "0",
    notes: "",
  });
  const [items, setItems] = useState<DraftItem[]>([{ ...EMPTY_ITEM }]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [invRes, svcRes] = await Promise.all([
        fetch("/api/invoices"),
        fetch("/api/services?all=1"),
      ]);
      const invData = (await invRes.json()) as InvoiceSummary[] & {
        error?: string;
      };
      if (!invRes.ok) throw new Error(invData.error || "Gagal memuat invoice.");
      setInvoices(invData);

      if (svcRes.ok) {
        const svcData = (await svcRes.json()) as ServiceOption[];
        setServices(svcData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat invoice.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const unpaid = invoices.filter((i) => i.status === "UNPAID");
    const paid = invoices.filter((i) => i.status === "PAID");
    const draft = invoices.filter((i) => i.status === "DRAFT");
    return {
      totalCount: invoices.length,
      unpaidCount: unpaid.length,
      unpaidSum: unpaid.reduce((s, i) => s + i.total, 0),
      paidCount: paid.length,
      paidSum: paid.reduce((s, i) => s + i.total, 0),
      draftCount: draft.length,
    };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        (inv.clientCompany ?? "").toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, search]);

  const previewTotals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => {
      const qty = Math.max(0, Math.floor(Number(item.qty) || 0));
      const price = Math.max(0, Math.round(Number(item.unitPrice) || 0));
      return sum + qty * price;
    }, 0);
    const discount = Math.min(
      subtotal,
      Math.max(0, Math.round(Number(form.discount) || 0)),
    );
    const taxRate = Math.min(
      100,
      Math.max(0, Math.round(Number(form.taxRate) || 0)),
    );
    const taxable = Math.max(0, subtotal - discount);
    const taxAmount = Math.round((taxable * taxRate) / 100);
    const total = taxable + taxAmount;
    return { subtotal, discount, taxRate, taxAmount, total };
  }, [items, form.discount, form.taxRate]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      clientName: "",
      clientCompany: "",
      clientEmail: "",
      clientPhone: "",
      clientAddress: "",
      status: "UNPAID",
      issueDate: todayISO(),
      dueDate: "",
      discount: "0",
      taxRate: "0",
      notes: "Pembayaran dapat ditransfer ke rekening resmi HAKASA Group.",
    });
    setItems([{ ...EMPTY_ITEM }]);
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = async (inv: InvoiceSummary) => {
    setModalError("");
    setError("");
    try {
      const res = await fetch(`/api/invoices/${inv.id}`);
      const detail = (await res.json()) as InvoiceSummary & {
        items?: {
          serviceId: string | null;
          description: string;
          qty: number;
          unitPrice: number;
        }[];
        error?: string;
      };
      if (!res.ok) throw new Error(detail.error || "Gagal memuat detail.");

      setEditingId(inv.id);
      setForm({
        clientName: detail.clientName,
        clientCompany: detail.clientCompany ?? "",
        clientEmail: detail.clientEmail ?? "",
        clientPhone: detail.clientPhone ?? "",
        clientAddress: detail.clientAddress ?? "",
        status: detail.status,
        issueDate: detail.issueDate,
        dueDate: detail.dueDate ?? "",
        discount: String(detail.discount ?? 0),
        taxRate: String(detail.taxRate ?? 0),
        notes: detail.notes ?? "",
      });
      setItems(
        detail.items && detail.items.length > 0
          ? detail.items.map((item) => ({
              serviceId: item.serviceId ?? "",
              description: item.description,
              qty: String(item.qty),
              unitPrice: String(item.unitPrice),
            }))
          : [{ ...EMPTY_ITEM }],
      );
      setIsModalOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail.");
    }
  };

  const handleSelectService = (idx: number, serviceId: string) => {
    const selected = services.find((s) => s.id === serviceId);
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (!selected) return { ...item, serviceId: "" };
        return {
          ...item,
          serviceId: selected.id,
          description: selected.title,
          unitPrice: selected.price !== null ? String(selected.price) : "0",
        };
      }),
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setModalError("");
    setSuccessMsg("");

    const payload = {
      ...form,
      discount: Number(form.discount) || 0,
      taxRate: Number(form.taxRate) || 0,
      items: items.map((item) => ({
        serviceId: item.serviceId || null,
        description: item.description.trim(),
        qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
        unitPrice: Math.max(0, Math.round(Number(item.unitPrice) || 0)),
      })),
    };

    try {
      const url = editingId ? `/api/invoices/${editingId}` : "/api/invoices";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        invoiceNumber?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan invoice.");

      setIsModalOpen(false);
      setSuccessMsg(
        editingId
          ? `Invoice ${data.invoiceNumber ?? ""} berhasil diperbarui.`
          : `Invoice ${data.invoiceNumber ?? ""} berhasil dibuat!`,
      );
      await loadData();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal menyimpan invoice.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkPaid = async (inv: InvoiceSummary) => {
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/invoices/${inv.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui status.");
      setSuccessMsg(`Invoice ${inv.invoiceNumber} ditandai Lunas.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status.");
    }
  };

  const handleDelete = async (inv: InvoiceSummary) => {
    if (!window.confirm(`Hapus invoice ${inv.invoiceNumber}?`)) return;
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/invoices/${inv.id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus invoice.");
      setSuccessMsg(`Invoice ${inv.invoiceNumber} berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus invoice.");
    }
  };

  return (
    <div className="w-full px-6 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Invoice Generator
          </h1>
          <p className="mt-1 font-medium text-slate-500">
            Buat invoice otomatis, tarik harga dari daftar layanan, dan cetak
            PDF profesional.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 hover:bg-emerald-800"
        >
          + Buat Invoice Baru
        </button>
      </div>

      {/* KPI Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">
            Total Invoice
          </p>
          <p className="mt-1 text-3xl font-black text-slate-800">
            {stats.totalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-amber-700">
            Belum Lunas ({stats.unpaidCount})
          </p>
          <p className="mt-1 text-2xl font-black text-amber-800">
            {formatRp(stats.unpaidSum)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-emerald-700">
            Lunas ({stats.paidCount})
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-800">
            {formatRp(stats.paidSum)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Draft</p>
          <p className="mt-1 text-3xl font-black text-slate-600">
            {stats.draftCount}
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/60 px-6 py-4 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: "Semua" },
              { id: "DRAFT", label: "Draft" },
              { id: "UNPAID", label: "Belum Lunas" },
              { id: "PAID", label: "Lunas" },
              { id: "CANCELLED", label: "Dibatalkan" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  statusFilter === tab.id
                    ? "bg-emerald-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. invoice / klien..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-white text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">No. Invoice</th>
                <th className="px-6 py-4">Klien</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Memuat data invoice...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Belum ada invoice. Klik &ldquo;+ Buat Invoice Baru&rdquo;
                    untuk membuat invoice pertama.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => {
                  const meta = STATUS_META[inv.status] ?? STATUS_META.DRAFT;
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-800">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">
                          {inv.clientName}
                        </p>
                        {inv.clientCompany && (
                          <p className="text-xs text-slate-500">
                            {inv.clientCompany}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {inv.issueDate}
                        {inv.dueDate && (
                          <span className="block text-[11px] text-slate-400">
                            Jatuh tempo: {inv.dueDate}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {formatRp(inv.total)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.className}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {inv.status === "UNPAID" && (
                            <button
                              type="button"
                              onClick={() => void handleMarkPaid(inv)}
                              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              Tandai Lunas
                            </button>
                          )}
                          <Link
                            href={`/admin/invoices/${inv.id}/print`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Cetak / PDF
                          </Link>
                          <button
                            type="button"
                            onClick={() => void openEditModal(inv)}
                            className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(inv)}
                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Buat / Edit Invoice */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-6 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Invoice" : "Buat Invoice Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="max-h-[82vh] space-y-5 overflow-y-auto p-6"
            >
              {modalError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {modalError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Nama Klien *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Perusahaan / Brand
                  </label>
                  <input
                    type="text"
                    value={form.clientCompany}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientCompany: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Email Klien
                  </label>
                  <input
                    type="email"
                    value={form.clientEmail}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientEmail: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    No. WA / Telepon
                  </label>
                  <input
                    type="text"
                    value={form.clientPhone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientPhone: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Alamat Klien
                </label>
                <input
                  type="text"
                  value={form.clientAddress}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, clientAddress: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Tanggal Invoice *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.issueDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, issueDate: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Jatuh Tempo
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dueDate: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        status: e.target.value as InvoiceStatus,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="UNPAID">Belum Lunas</option>
                    <option value="PAID">Lunas</option>
                    <option value="CANCELLED">Dibatalkan</option>
                  </select>
                </div>
              </div>

              {/* Line Items */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">
                    Item Layanan
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => [...prev, { ...EMPTY_ITEM }])
                    }
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    + Tambah Baris
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <select
                          value={item.serviceId}
                          onChange={(e) =>
                            handleSelectService(idx, e.target.value)
                          }
                          className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium"
                        >
                          <option value="">
                            -- Pilih dari Layanan HAKASA (Opsional) --
                          </option>
                          {services.map((svc) => (
                            <option key={svc.id} value={svc.id}>
                              {svc.title}
                              {svc.price !== null
                                ? ` (${formatRp(svc.price)})`
                                : ""}
                            </option>
                          ))}
                        </select>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setItems((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            className="rounded px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          required
                          placeholder="Deskripsi layanan / item"
                          value={item.description}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, description: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          className="rounded border border-slate-300 px-2.5 py-1.5 text-sm sm:col-span-6"
                        />
                        <input
                          type="number"
                          min="1"
                          required
                          placeholder="Qty"
                          value={item.qty}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, qty: e.target.value } : row,
                              ),
                            )
                          }
                          className="rounded border border-slate-300 px-2.5 py-1.5 text-sm sm:col-span-2"
                        />
                        <input
                          type="number"
                          min="0"
                          required
                          placeholder="Harga satuan"
                          value={item.unitPrice}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, unitPrice: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          className="rounded border border-slate-300 px-2.5 py-1.5 text-sm sm:col-span-4"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                        Diskon (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.discount}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, discount: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                        Pajak / PPN (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.taxRate}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, taxRate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                      Catatan / Info Pembayaran
                    </label>
                    <textarea
                      rows={2}
                      value={form.notes}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, notes: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatRp(previewTotals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Diskon</span>
                      <span>- {formatRp(previewTotals.discount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Pajak ({previewTotals.taxRate}%)</span>
                      <span>{formatRp(previewTotals.taxAmount)}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-emerald-200 pt-3 text-base font-black text-emerald-900">
                    <span>TOTAL</span>
                    <span>{formatRp(previewTotals.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
