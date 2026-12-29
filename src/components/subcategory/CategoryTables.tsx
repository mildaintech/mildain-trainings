"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  GitBranch,
  ArrowLeft,
  Search,
  X,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";

interface CategoryItem {
  _id: string;
  name: string;
  slug?: string;
  order?: number;
}

interface CategoryTableProps {
  categories: CategoryItem[];
  loading?: boolean;
  onAdd: () => void;
  onEdit: (cat: CategoryItem) => void;
  onDelete: (id: string, isSub: boolean) => void | Promise<void>;
  onManageSub: (cat: CategoryItem) => void;
}

interface SubcategoryTableProps {
  parentCategory: CategoryItem | null;
  subcategories: CategoryItem[];
  loading?: boolean;
  onAdd: () => void;
  onEdit: (sub: CategoryItem) => void;
  onDelete: (id: string, isSub: boolean) => void | Promise<void>;
  onBack: () => void;
}

interface PendingItem {
  item: CategoryItem;
  index: number;
}

export function CategoryTable({
  categories,
  loading = false,
  onAdd,
  onEdit,
  onDelete,
  onManageSub,
}: CategoryTableProps) {
  const [items, setItems] = useState<CategoryItem[]>(categories);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingItem | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setItems(categories);
  }, [categories]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.slug || "").toLowerCase().includes(q)
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await onDelete(pendingDelete.item._id, false);
    }

    const index = items.findIndex((c) => c._id === deleteTarget._id);
    const target = deleteTarget;
    setItems((prev) => prev.filter((c) => c._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ item: target, index: index >= 0 ? index : 0 });

    timerRef.current = setTimeout(async () => {
      await onDelete(target._id, false);
      setPendingDelete(null);
      timerRef.current = null;
    }, 6000);
  };

  const handleUndo = () => {
    if (!pendingDelete) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setItems((prev) => {
      if (prev.some((c) => c._id === pendingDelete.item._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.item);
      return next;
    });
    setPendingDelete(null);
  };

  const columns: AdminTableColumn<CategoryItem>[] = [
    {
      key: "order",
      label: "ORDER",
      widthClass: "w-24",
      render: (cat) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {cat.order ?? 999}
        </span>
      ),
    },
    {
      key: "name",
      label: "CATEGORY NAME",
      render: (cat) => (
        <span className="font-semibold text-slate-900 whitespace-nowrap">{cat.name}</span>
      ),
    },
    {
      key: "slug",
      label: "URL SLUG",
      render: (cat) => (
        <span className="text-slate-600 font-mono text-xs whitespace-nowrap">
          {cat.slug || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-48",
      render: (cat) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onManageSub(cat)}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitBranch size={13} />
            <span>Subcategories</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(cat)}
            aria-label={`Edit ${cat.name}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(cat)}
            aria-label={`Delete ${cat.name}`}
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
            Manage Categories
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Create and organize course categories and subcategories.
          </span>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex items-center justify-between gap-3">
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
            placeholder="Search categories or slugs..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <span className="text-xs font-semibold text-slate-700 tabular-nums">
          Total: {filtered.length}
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
        getRowKey={(cat) => cat._id}
        loading={loading}
        emptyTitle="No categories found"
        emptyDescription="Add a new category or clear your search filter."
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
                <h3 className="text-xl font-semibold text-slate-900">Delete Category</h3>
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
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminDeleteUndoToast
        label={pendingDelete ? pendingDelete.item.name : null}
        onUndo={handleUndo}
      />
    </div>
  );
}

export function SubcategoryTable({
  parentCategory,
  subcategories,
  loading = false,
  onAdd,
  onEdit,
  onDelete,
  onBack,
}: SubcategoryTableProps) {
  const [items, setItems] = useState<CategoryItem[]>(subcategories);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingItem | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setItems(subcategories);
  }, [subcategories]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = items.slice((safePage - 1) * pageSize, safePage * pageSize);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await onDelete(pendingDelete.item._id, true);
    }

    const index = items.findIndex((c) => c._id === deleteTarget._id);
    const target = deleteTarget;
    setItems((prev) => prev.filter((c) => c._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ item: target, index: index >= 0 ? index : 0 });

    timerRef.current = setTimeout(async () => {
      await onDelete(target._id, true);
      setPendingDelete(null);
      timerRef.current = null;
    }, 6000);
  };

  const handleUndo = () => {
    if (!pendingDelete) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setItems((prev) => {
      if (prev.some((c) => c._id === pendingDelete.item._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.item);
      return next;
    });
    setPendingDelete(null);
  };

  const columns: AdminTableColumn<CategoryItem>[] = [
    {
      key: "order",
      label: "ORDER",
      widthClass: "w-24",
      render: (sub) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {sub.order ?? 999}
        </span>
      ),
    },
    {
      key: "name",
      label: "SUBCATEGORY NAME",
      render: (sub) => (
        <span className="font-semibold text-slate-900 whitespace-nowrap">{sub.name}</span>
      ),
    },
    {
      key: "slug",
      label: "URL SLUG",
      render: (sub) => (
        <span className="text-slate-600 font-mono text-xs whitespace-nowrap">
          {sub.slug || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-28",
      render: (sub) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(sub)}
            aria-label={`Edit ${sub.name}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(sub)}
            aria-label={`Delete ${sub.name}`}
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
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-foreground/90 hover:text-white mb-1 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Categories</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            {parentCategory?.name || "Subcategories"}
          </h1>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Add Subcategory</span>
        </button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={paginated}
        getRowKey={(sub) => sub._id}
        loading={loading}
        emptyTitle="No subcategories found"
        emptyDescription="Add a subcategory under this parent category."
      />

      {!loading && (
        <AdminPaginationBar
          page={safePage}
          totalPages={totalPages}
          totalEntries={items.length}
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
                <h3 className="text-xl font-semibold text-slate-900">Delete Subcategory</h3>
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
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminDeleteUndoToast
        label={pendingDelete ? pendingDelete.item.name : null}
        onUndo={handleUndo}
      />
    </div>
  );
}
