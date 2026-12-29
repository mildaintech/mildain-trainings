"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Upload,
  X,
  ArrowLeft,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";

interface AuthorItem {
  _id: string;
  name: string;
  slug: string;
  image: string;
  imageTitle?: string;
  imageAlt?: string;
  designation?: string;
  description?: string;
  isActive?: boolean;
}

interface PendingAuthorDelete {
  author: AuthorItem;
  index: number;
}

export default function AdminAuthorsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [designation, setDesignation] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<AuthorItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingAuthorDelete | null>(null);

  const fetchAuthors = async () => {
    try {
      const res = await fetch("/api/admin/authors");
      if (!res.ok) return;
      const data = await res.json();
      setAuthors(Array.isArray(data) ? data : data?.authors || data?.data || []);
    } catch (err) {
      console.error("Failed to fetch authors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setImage("");
    setImageTitle("");
    setImageAlt("");
    setDesignation("");
    setDescription("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const handleEdit = (author: AuthorItem) => {
    setEditingId(author._id);
    setName(author.name || "");
    setImage(author.image || "");
    setImageTitle(author.imageTitle || "");
    setImageAlt(author.imageAlt || "");
    setDesignation(author.designation || "");
    setDescription(author.description || "");
    setIsActive(author.isActive !== false);
    setError("");
    setModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: "POST",
        body: file,
      });
      const data = await res.json();
      const uploadedUrl = data?.url || data?.pathname;
      if (res.ok && uploadedUrl) {
        setImage(uploadedUrl);
      } else {
        setError(data?.error || "Image upload failed.");
      }
    } catch {
      setError("Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Author name is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        image: image.trim(),
        imageTitle: imageTitle.trim(),
        imageAlt: imageAlt.trim(),
        designation: designation.trim(),
        description: description.trim(),
        isActive,
      };
      const url = editingId ? `/api/admin/authors/${editingId}` : "/api/admin/authors";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to save author.");
        return;
      }
      setModalOpen(false);
      await fetchAuthors();
    } catch {
      setError("Failed to save author.");
    } finally {
      setSaving(false);
    }
  };

  const commitDelete = async (id: string) => {
    try {
      await fetch(`/api/admin/authors/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete author:", err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await commitDelete(pendingDelete.author._id);
    }
    const index = authors.findIndex((a) => a._id === deleteTarget._id);
    const target = deleteTarget;
    setAuthors((prev) => prev.filter((a) => a._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ author: target, index: index >= 0 ? index : 0 });

    timerRef.current = setTimeout(async () => {
      await commitDelete(target._id);
      setPendingDelete(null);
      timerRef.current = null;
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!pendingDelete) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setAuthors((prev) => {
      if (prev.some((a) => a._id === pendingDelete.author._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.author);
      return next;
    });
    setPendingDelete(null);
  };

  const toggleActive = async (author: AuthorItem) => {
    const nextState = author.isActive === false;
    setAuthors((prev) =>
      prev.map((a) => (a._id === author._id ? { ...a, isActive: nextState } : a))
    );
    try {
      const res = await fetch(`/api/admin/authors/${author._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!res.ok) await fetchAuthors();
    } catch {
      await fetchAuthors();
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return authors;
    return authors.filter(
      (a) =>
        (a.name || "").toLowerCase().includes(q) ||
        (a.designation || "").toLowerCase().includes(q) ||
        (a.slug || "").toLowerCase().includes(q)
    );
  }, [authors, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columns: AdminTableColumn<AuthorItem>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-20",
      render: (_a, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "author",
      label: "AUTHOR",
      render: (a) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={a.image || "/images/placeholder-avatar.png"}
            alt={a.imageAlt || a.name}
            title={a.imageTitle || a.name}
            className="h-9 w-9 rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100"
          />
          <div className="leading-tight">
            <span className="font-semibold text-slate-900 block">{a.name}</span>
            <span className="text-[11px] text-slate-500 font-mono">/{a.slug}</span>
          </div>
        </div>
      ),
    },
    {
      key: "designation",
      label: "DESIGNATION",
      render: (a) => (
        <span className="text-slate-900 font-medium whitespace-nowrap">
          {a.designation || "-"}
        </span>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      widthClass: "w-28",
      render: (a) => {
        const activeState = a.isActive !== false;
        return (
          <button
            type="button"
            onClick={() => toggleActive(a)}
            className="inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                activeState ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform ${
                  activeState ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                activeState ? "text-blue-700" : "text-slate-600"
              }`}
            >
              {activeState ? "ON" : "OFF"}
            </span>
          </button>
        );
      },
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-36",
      render: (a) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {a.slug && (
            <Link
              href={`/author/${a.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${a.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
            >
              <ExternalLink size={14} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => handleEdit(a)}
            aria-label={`Edit ${a.name}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(a)}
            aria-label={`Delete ${a.name}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-foreground/90 hover:text-white mb-1"
          >
            <ArrowLeft size={14} />
            <span>Back to Blogs</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Blog Authors
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Manage author profiles, avatars, designations, and public author pages.
          </span>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Add Author</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search author name, designation, or slug..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <span className="text-xs font-semibold text-slate-700 tabular-nums">
          Total Authors: {filtered.length}
        </span>
      </div>

      {!loading && (
        <AdminPaginationBar
          page={safePage}
          totalPages={totalPages}
          totalEntries={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size: number) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      )}

      <AdminDataTable
        columns={columns}
        rows={paginated}
        getRowKey={(a) => a._id}
        loading={loading}
        emptyTitle="No authors found"
        emptyDescription="Click Add Author to create a new author profile."
      />

      {!loading && (
        <AdminPaginationBar
          page={safePage}
          totalPages={totalPages}
          totalEntries={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size: number) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-xl font-semibold text-slate-900">
                {editingId ? "Edit Author" : "Add Author"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                Avatar Image
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or upload"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <Upload size={14} />
                  <span>{uploading ? "Uploading..." : "Upload"}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Image Title
                </label>
                <input
                  type="text"
                  value={imageTitle}
                  onChange={(e) => setImageTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Image Alt
                </label>
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                Bio / Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Active Author</span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Author"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-slate-900">Delete Author</h3>
                <p className="text-sm text-slate-700 font-sans">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-slate-900">{deleteTarget.name}</span>?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminDeleteUndoToast
        label={pendingDelete ? pendingDelete.author.name : null}
        onUndo={handleUndoDelete}
      />
    </div>
  );
}
