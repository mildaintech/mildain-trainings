"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Ticket,
  Percent,
  Type,
  AlignLeft,
  LayoutTemplate,
  Search,
  Tag,
  CheckCircle2,
  X,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";

interface CouponItem {
  _id: string;
  code: string;
  discountPercent: number;
  bannerTitle?: string;
  bannerSubtitle?: string;
  themeType?: string;
  isActive?: boolean;
}

interface PendingCouponDelete {
  coupon: CouponItem;
  index: number;
}

const EMPTY_FORM = {
  code: "",
  discountPercent: "",
  bannerTitle: "",
  bannerSubtitle: "",
  themeType: "default",
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [themeFilter, setThemeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [deleteTarget, setDeleteTarget] = useState<CouponItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingCouponDelete | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadCoupons = async () => {
    try {
      const res = await fetch("/api/admin/coupons");
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data?.coupons || data?.data || [];
      setCoupons(list);
    } catch (err) {
      console.error("Failed to fetch coupons:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      setError("Coupon code is required.");
      return;
    }
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: formData.code.trim().toUpperCase(),
          discountPercent: Number(formData.discountPercent),
          bannerTitle: formData.bannerTitle.trim(),
          bannerSubtitle: formData.bannerSubtitle.trim(),
          themeType: formData.themeType,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to create coupon.");
        return;
      }
      setFormData(EMPTY_FORM);
      setModalOpen(false);
      await loadCoupons();
    } catch {
      setError("Failed to create coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    const prevList = coupons;
    setCoupons((prev) =>
      prev.map((c) => (c._id === id ? { ...c, isActive: nextStatus } : c))
    );

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: nextStatus }),
      });
      if (!res.ok) setCoupons(prevList);
    } catch {
      setCoupons(prevList);
    }
  };

  const commitDelete = async (id: string) => {
    try {
      await fetch("/api/admin/coupons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error("Failed to delete coupon:", err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await commitDelete(pendingDelete.coupon._id);
    }

    const index = coupons.findIndex((c) => c._id === deleteTarget._id);
    const target = deleteTarget;
    setCoupons((prev) => prev.filter((c) => c._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ coupon: target, index: index >= 0 ? index : 0 });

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
    setCoupons((prev) => {
      if (prev.some((c) => c._id === pendingDelete.coupon._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.coupon);
      return next;
    });
    setPendingDelete(null);
  };

  const totalCount = coupons.length;
  const liveCount = coupons.filter((c) => c.isActive !== false).length;
  const pausedCount = coupons.filter((c) => c.isActive === false).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      const isLive = c.isActive !== false;
      if (statusFilter === "active" && !isLive) return false;
      if (statusFilter === "inactive" && isLive) return false;
      if (themeFilter !== "all" && (c.themeType || "default") !== themeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (c.code || "").toLowerCase().includes(q) ||
        (c.bannerTitle || "").toLowerCase().includes(q) ||
        (c.bannerSubtitle || "").toLowerCase().includes(q)
      );
    });
  }, [coupons, search, themeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columns: AdminTableColumn<CouponItem>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-20",
      render: (_c, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      widthClass: "w-28",
      render: (c) => {
        const isLive = c.isActive !== false;
        return (
          <button
            type="button"
            onClick={() => handleToggleStatus(c._id, isLive)}
            className="inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                isLive ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform ${
                  isLive ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isLive ? "text-blue-700" : "text-slate-600"
              }`}
            >
              {isLive ? "ON" : "OFF"}
            </span>
          </button>
        );
      },
    },
    {
      key: "code",
      label: "COUPON CODE",
      render: (c) => (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-bold text-blue-800 whitespace-nowrap">
          <Ticket size={13} />
          {c.code}
        </span>
      ),
    },
    {
      key: "discount",
      label: "DISCOUNT",
      widthClass: "w-28",
      render: (c) => (
        <span className="font-bold text-slate-900 tabular-nums whitespace-nowrap">
          {c.discountPercent}% OFF
        </span>
      ),
    },
    {
      key: "banner",
      label: "BANNER DETAILS",
      render: (c) => (
        <div className="min-w-[200px] leading-tight">
          <span className="font-semibold text-slate-900 block">
            {c.bannerTitle || "-"}
          </span>
          {c.bannerSubtitle && (
            <span className="text-xs text-slate-600 block line-clamp-1">
              {c.bannerSubtitle}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "theme",
      label: "THEME",
      widthClass: "w-32",
      render: (c) => (
        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold capitalize text-slate-900 whitespace-nowrap">
          {c.themeType || "default"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-24",
      render: (c) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setDeleteTarget(c)}
            aria-label={`Delete ${c.code}`}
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
            Coupons & Offers
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Create discount codes, configure promo banners, and toggle active offers.
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setError("");
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Total Coupons
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {totalCount}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <Tag size={18} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Active Offers
            </p>
            <h2 className="text-2xl font-bold text-blue-700 font-sans tabular-nums">
              {liveCount}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Inactive Offers
            </p>
            <h2 className="text-2xl font-bold text-slate-700 font-sans tabular-nums">
              {pausedCount}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Percent size={18} />
          </div>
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
              placeholder="Search coupon code or banner..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={themeFilter}
            onChange={(e) => {
              setThemeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Themes</option>
            <option value="default">Default</option>
            <option value="diwali">Diwali</option>
            <option value="newyear">New Year</option>
            <option value="xmas">Xmas</option>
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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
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
        getRowKey={(c) => c._id}
        loading={loading}
        emptyTitle="No coupons found"
        emptyDescription="Create a coupon or adjust your search and filters."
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
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-xl font-semibold text-slate-900">Create Coupon</h3>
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
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700 mb-1">
                  <Ticket size={13} />
                  <span>Coupon Code</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value.toUpperCase() })
                  }
                  placeholder="MILDAIN20"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700 mb-1">
                  <Percent size={13} />
                  <span>Discount %</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={formData.discountPercent}
                  onChange={(e) =>
                    setFormData({ ...formData, discountPercent: e.target.value })
                  }
                  placeholder="20"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700 mb-1">
                <Type size={13} />
                <span>Banner Title</span>
              </label>
              <input
                type="text"
                value={formData.bannerTitle}
                onChange={(e) =>
                  setFormData({ ...formData, bannerTitle: e.target.value })
                }
                placeholder="Flat 20% Off All Certification Courses"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700 mb-1">
                <AlignLeft size={13} />
                <span>Banner Subtitle</span>
              </label>
              <input
                type="text"
                value={formData.bannerSubtitle}
                onChange={(e) =>
                  setFormData({ ...formData, bannerSubtitle: e.target.value })
                }
                placeholder="Limited-time cohort enrollment offer"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700 mb-1">
                <LayoutTemplate size={13} />
                <span>Promo Theme</span>
              </label>
              <select
                value={formData.themeType}
                onChange={(e) =>
                  setFormData({ ...formData, themeType: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="default">Default</option>
                <option value="diwali">Diwali</option>
                <option value="newyear">New Year</option>
                <option value="xmas">Xmas</option>
              </select>
            </div>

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
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Creating..." : "Create Coupon"}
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
                <h3 className="text-xl font-semibold text-slate-900">Delete Coupon</h3>
                <p className="text-sm text-slate-700 font-sans">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold font-mono text-slate-900">
                    {deleteTarget.code}
                  </span>
                  ?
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
        label={pendingDelete ? pendingDelete.coupon.code : null}
        onUndo={handleUndoDelete}
      />
    </div>
  );
}
