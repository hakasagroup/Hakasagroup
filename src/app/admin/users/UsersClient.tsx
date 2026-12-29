"use client";

import { useCallback, useEffect, useState } from "react";

type UserRole = "SUPER_ADMIN" | "ADMIN" | "EDITOR";

type TeamUser = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
};

const ROLE_BADGE: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-purple-50 text-purple-700 border-purple-200",
  ADMIN: "bg-emerald-50 text-emerald-700 border-emerald-200",
  EDITOR: "bg-blue-50 text-blue-700 border-blue-200",
};

const ROLE_DESC: Record<UserRole, string> = {
  SUPER_ADMIN: "Akses penuh + kelola akun tim",
  ADMIN: "Kelola layanan, harga, artikel, leads & pengaturan",
  EDITOR: "Kelola artikel & kategori saja",
};

export default function UsersClient({
  currentUserId,
}: {
  currentUserId: string;
}) {
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "EDITOR" as UserRole,
  });

  const [editingUser, setEditingUser] = useState<TeamUser | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    role: "EDITOR" as UserRole,
    isActive: true,
    newPassword: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/users");
      const data = (await res.json()) as TeamUser[] & { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memuat daftar tim.");
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar tim.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setModalError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menambah akun.");
      setIsCreateOpen(false);
      setCreateForm({ name: "", email: "", password: "", role: "EDITOR" });
      setSuccessMsg("Akun tim baru berhasil ditambahkan.");
      await fetchUsers();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Gagal menambah akun.");
    } finally {
      setIsSaving(false);
    }
  };

  const openEdit = (user: TeamUser) => {
    setEditingUser(user);
    setEditForm({
      name: user.name ?? "",
      role: user.role,
      isActive: user.isActive,
      newPassword: "",
    });
    setModalError("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSaving(true);
    setModalError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui akun.");
      setEditingUser(null);
      setSuccessMsg(`Akun "${editingUser.email}" berhasil diperbarui.`);
      await fetchUsers();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal memperbarui akun.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (user: TeamUser) => {
    if (user.id === currentUserId) return;
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal mengubah status.");
      setSuccessMsg(
        `Akun "${user.email}" kini ${!user.isActive ? "Aktif" : "Nonaktif"}.`,
      );
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status.");
    }
  };

  const handleDelete = async (user: TeamUser) => {
    if (user.id === currentUserId) return;
    if (!window.confirm(`Hapus akun "${user.email}" secara permanen?`)) return;
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Gagal menghapus akun.");
      setSuccessMsg(`Akun "${user.email}" berhasil dihapus.`);
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus akun.");
    }
  };

  return (
    <div className="w-full px-6 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Manajemen Tim &amp; Super Akun
          </h1>
          <p className="mt-1 font-medium text-slate-500">
            Atur akun admin/editor dan hak akses dashboard HAKASA Group.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModalError("");
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 hover:bg-emerald-800"
        >
          + Tambah Akun Tim
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {(["SUPER_ADMIN", "ADMIN", "EDITOR"] as UserRole[]).map((role) => (
          <div
            key={role}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${ROLE_BADGE[role]}`}
            >
              {role}
            </span>
            <p className="mt-2 text-xs text-slate-600">{ROLE_DESC[role]}</p>
          </div>
        ))}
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
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Pengguna</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Dibuat</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                    Memuat daftar akun tim...
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelf = user.id === currentUserId;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">
                          {user.name || "Tanpa Nama"}{" "}
                          {isSelf && (
                            <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                              Anda
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                            ROLE_BADGE[user.role]
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => void handleToggleActive(user)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                            user.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-slate-100 text-slate-500"
                          } ${isSelf ? "cursor-not-allowed opacity-70" : "hover:opacity-80"}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              user.isActive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {user.isActive ? "Aktif" : "Nonaktif"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            Edit / Reset
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(user)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              Hapus
                            </button>
                          )}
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

      {/* Modal Tambah Akun */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-800">
                Tambah Akun Tim
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4 p-6">
              {modalError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {modalError}
                </p>
              )}
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Password Awal (min. 8 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Role / Hak Akses
                </label>
                <select
                  value={createForm.role}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      role: e.target.value as UserRole,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="EDITOR">EDITOR (Artikel &amp; Kategori)</option>
                  <option value="ADMIN">ADMIN (Layanan, Harga, Leads, Artikel)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Akses Penuh)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isSaving ? "Menyimpan..." : "Buat Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit / Reset Password */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-800">
                Edit Akun Tim
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4 p-6">
              {modalError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {modalError}
                </p>
              )}
              <p className="text-xs font-medium text-slate-500">
                {editingUser.email}
              </p>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Role
                </label>
                <select
                  disabled={editingUser.id === currentUserId}
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      role: e.target.value as UserRole,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                >
                  <option value="EDITOR">EDITOR</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Reset Password Baru (Opsional)
                </label>
                <input
                  type="password"
                  minLength={8}
                  placeholder="Kosongkan jika tidak ingin mengubah"
                  value={editForm.newPassword}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
