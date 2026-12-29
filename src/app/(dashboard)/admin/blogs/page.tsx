"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Users,
  Eye,
  X,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";

interface BlogCategory {
  _id: string;
  name: string;
}

interface BlogItem {
  _id: string;
  title: string;
  slug?: string;
  coverImage?: string;
  createdAt?: string;
  views?: number;
  author?: { _id: string; name: string };
  categories?: BlogCategory[];
  showOnHome: boolean;
  homeOrder: number;
  status: "draft" | "published";
}

interface PendingBlogDelete {
  blog: BlogItem;
  index: number;
}

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [authorFilter, setAuthorFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [deleteTarget, setDeleteTarget] = useState<BlogItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingBlogDelete | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function loadBlogs() {
      try {
        const res = await fetch("/api/admin/blogs");
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data?.blogs || data?.data || [];
        if (active) setBlogs(list);
      } catch (err) {
        console.error("Failed to fetch blogs:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBlogs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const commitDelete = async (id: string) => {
    try {
      await fetch(`/api/admin/blogs/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete blog:", err);
    }
  };

  const toggleField = async (
    id: string,
    patch: Partial<Pick<BlogItem, "showOnHome" | "status">>
  ) => {
    const prevList = blogs;
    setBlogs((prev) =>
      prev.map((b) => (b._id === id ? { ...b, ...patch } : b))
    );

    try {
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) setBlogs(prevList);
    } catch {
      setBlogs(prevList);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await commitDelete(pendingDelete.blog._id);
    }

    const index = blogs.findIndex((b) => b._id === deleteTarget._id);
    const target = deleteTarget;
    setBlogs((prev) => prev.filter((b) => b._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ blog: target, index: index >= 0 ? index : 0 });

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
    setBlogs((prev) => {
      if (prev.some((b) => b._id === pendingDelete.blog._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.blog);
      return next;
    });
    setPendingDelete(null);
  };

  const authorOptions = useMemo(() => {
    const map = new Map<string, string>();
    blogs.forEach((b) => {
      if (b.author?._id && b.author?.name) {
        map.set(b.author._id, b.author.name);
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [blogs]);

  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    blogs.forEach((b) => {
      (b.categories || []).forEach((c) => {
        if (c?._id && c?.name) map.set(c._id, c.name);
      });
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (authorFilter !== "all" && b.author?._id !== authorFilter) return false;
      if (
        categoryFilter !== "all" &&
        !(b.categories || []).some((c) => c._id === categoryFilter)
      ) {
        return false;
      }
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (b.title || "").toLowerCase().includes(q) ||
        (b.author?.name || "").toLowerCase().includes(q)
      );
    });
  }, [blogs, search, authorFilter, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columns: AdminTableColumn<BlogItem>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-20",
      render: (_b, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "blog",
      label: "BLOG",
      render: (b) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          {b.coverImage && (
            <img
              src={b.coverImage}
              alt={b.title}
              className="h-9 w-14 rounded object-cover border border-slate-200 shrink-0"
            />
          )}
          <div className="leading-tight">
            <span className="font-semibold text-slate-900 block line-clamp-1">
              {b.title}
            </span>
            {b.createdAt && (
              <span className="text-[11px] text-slate-500">
                {new Date(b.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "author",
      label: "AUTHOR",
      render: (b) => (
        <span className="text-slate-900 font-medium whitespace-nowrap">
          {b.author?.name || "Unassigned"}
        </span>
      ),
    },
    {
      key: "categories",
      label: "CATEGORIES",
      render: (b) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {b.categories && b.categories.length > 0 ? (
            b.categories.map((c) => (
              <span
                key={c._id}
                className="inline-flex items-center rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-900 whitespace-nowrap"
              >
                {c.name}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-500">-</span>
          )}
        </div>
      ),
    },
    {
      key: "views",
      label: "VIEWS",
      widthClass: "w-24",
      render: (b) => (
        <span className="inline-flex items-center gap-1 text-slate-900 font-medium tabular-nums whitespace-nowrap">
          <Eye size={13} className="text-slate-500" />
          {b.views ?? 0}
        </span>
      ),
    },
    {
      key: "homePage",
      label: "HOME PAGE",
      widthClass: "w-36",
      render: (b) => (
        <button
          type="button"
          onClick={() => toggleField(b._id, { showOnHome: !b.showOnHome })}
          className="inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
              b.showOnHome ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform ${
                b.showOnHome ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </span>
          <span
            className={`text-[11px] font-bold uppercase tracking-wider ${
              b.showOnHome ? "text-blue-700" : "text-slate-600"
            }`}
          >
            {b.showOnHome ? `ON (#${b.homeOrder ?? 0})` : "OFF"}
          </span>
        </button>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      widthClass: "w-28",
      render: (b) => {
        const isPub = b.status === "published";
        return (
          <button
            type="button"
            onClick={() =>
              toggleField(b._id, { status: isPub ? "draft" : "published" })
            }
            className="inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                isPub ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform ${
                  isPub ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isPub ? "text-blue-700" : "text-slate-600"
              }`}
            >
              {isPub ? "ON" : "OFF"}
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
      render: (b) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {b.slug && (
            <Link
              href={`/blogs/${b.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${b.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
            >
              <ExternalLink size={14} />
            </Link>
          )}
          <Link
            href={`/admin/blogs/${b._id}`}
            aria-label={`Edit ${b.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(b)}
            aria-label={`Delete ${b.title}`}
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
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Manage Blogs
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Control blog articles, category assignments, home page visibility, and authors.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/admin/authors"
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <Users size={16} />
            <span>Authors</span>
          </Link>
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors"
          >
            <Plus size={16} />
            <span>Add New Blog</span>
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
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
              placeholder="Search blog title..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={authorFilter}
            onChange={(e) => {
              setAuthorFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Authors</option>
            {authorOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categoryOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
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
        getRowKey={(b) => b._id}
        loading={loading}
        emptyTitle="No blogs found"
        emptyDescription="Try changing the author, category, or status filter."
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
                <h3 className="text-xl font-semibold text-slate-900">Delete Blog</h3>
                <p className="text-sm text-slate-700 font-sans">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-slate-900">{deleteTarget.title}</span>?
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
        label={pendingDelete ? pendingDelete.blog.title : null}
        onUndo={handleUndoDelete}
      />
    </div>
  );
}
