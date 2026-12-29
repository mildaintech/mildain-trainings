"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Trash2,
  Download,
  Mail,
  Calendar,
  X,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";
import {
  downloadExcelXml,
  isWithinDateRange,
  toIsoDateInput,
} from "@/lib/adminExcelExport";

interface InquiryItem {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  courseTitle?: string;
  courseSlug?: string;
  message?: string;
  source?: string;
  status?: string;
  createdAt?: string;
}

interface PendingDelete {
  item: InquiryItem;
  index: number;
}

function normalizeList(data: unknown): InquiryItem[] {
  if (Array.isArray(data)) return data as InquiryItem[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["inquiries", "data", "items", "leads"]) {
      if (Array.isArray(obj[key])) return obj[key] as InquiryItem[];
    }
  }
  return [];
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [deleteTarget, setDeleteTarget] = useState<InquiryItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/inquiries");
        if (!res.ok) {
          const fallback = await fetch("/api/inquiries");
          if (fallback.ok) {
            const fData = await fallback.json();
            if (active) setItems(normalizeList(fData));
          }
          return;
        }
        const data = await res.json();
        if (active) setItems(normalizeList(data));
      } catch (err) {
        console.error("Failed to fetch inquiries:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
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
      await fetch(`/api/admin/inquiries?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.error("Failed to delete inquiry:", err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (timerRef.current && pendingDelete) {
      clearTimeout(timerRef.current);
      await commitDelete(pendingDelete.item._id);
    }
    const index = items.findIndex((i) => i._id === deleteTarget._id);
    const target = deleteTarget;
    setItems((prev) => prev.filter((i) => i._id !== target._id));
    setDeleteTarget(null);
    setPendingDelete({ item: target, index: index >= 0 ? index : 0 });

    timerRef.current = setTimeout(async () => {
      await commitDelete(target._id);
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
      if (prev.some((i) => i._id === pendingDelete.item._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.item);
      return next;
    });
    setPendingDelete(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (!isWithinDateRange(item.createdAt, fromDate, toDate)) return false;
      if (!q) return true;
      return (
        (item.name || "").toLowerCase().includes(q) ||
        (item.email || "").toLowerCase().includes(q) ||
        (item.phone || "").toLowerCase().includes(q) ||
        (item.courseTitle || "").toLowerCase().includes(q) ||
        (item.message || "").toLowerCase().includes(q)
      );
    });
  }, [items, search, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExport = () => {
    const suffix =
      fromDate || toDate ? `${fromDate || "start"}_to_${toDate || "end"}` : "all";
    downloadExcelXml(
      `course-inquiries-${suffix}.xls`,
      "Course Inquiries",
      filtered,
      [
        { header: "Name", value: (r) => r.name || "" },
        { header: "Email", value: (r) => r.email || "" },
        { header: "Phone", value: (r) => r.phone || "" },
        { header: "Course", value: (r) => r.courseTitle || r.courseSlug || "" },
        { header: "Source", value: (r) => r.source || "course-inquiry" },
        { header: "Message", value: (r) => r.message || "" },
        {
          header: "Date",
          value: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleString("en-IN") : ""),
        },
      ]
    );
  };

  const columns: AdminTableColumn<InquiryItem>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-20",
      render: (_item, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "date",
      label: "DATE",
      widthClass: "w-36",
      render: (item) => (
        <span className="text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
          {item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-"}
        </span>
      ),
    },
    {
      key: "lead",
      label: "LEAD",
      render: (item) => (
        <div className="min-w-[180px] leading-tight">
          <span className="font-semibold text-slate-900 block">{item.name || "-"}</span>
          <span className="text-xs text-slate-600 block">{item.email || "-"}</span>
          {item.phone && (
            <span className="text-xs text-blue-700 font-medium block">{item.phone}</span>
          )}
        </div>
      ),
    },
    {
      key: "course",
      label: "COURSE",
      render: (item) => (
        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900">
          {item.courseTitle || item.courseSlug || "-"}
        </span>
      ),
    },
    {
      key: "message",
      label: "MESSAGE",
      render: (item) => (
        <span className="text-xs text-slate-700 line-clamp-2 max-w-[280px] block">
          {item.message || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-24",
      render: (item) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(item)}
          aria-label={`Delete inquiry from ${item.name || "lead"}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Course Inquiries
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Filter leads by date range and export Excel sheets for sales follow-up.
          </span>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Download size={16} />
          <span>Export Excel ({filtered.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Total Leads
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {items.length}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <Mail size={18} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Filtered Range Leads
            </p>
            <h2 className="text-2xl font-bold text-blue-700 font-sans tabular-nums">
              {filtered.length}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <Calendar size={18} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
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
              placeholder="Search name, email, phone, or course..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold text-slate-700">From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
            <label className="text-xs font-semibold text-slate-700">To:</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const today = toIsoDateInput(0);
              setFromDate(today);
              setToDate(today);
              setPage(1);
            }}
            className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              setFromDate(toIsoDateInput(-7));
              setToDate(toIsoDateInput(0));
              setPage(1);
            }}
            className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => {
              setFromDate(toIsoDateInput(-30));
              setToDate(toIsoDateInput(0));
              setPage(1);
            }}
            className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            Last 30 Days
          </button>
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
                setPage(1);
              }}
              className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              Clear Dates
            </button>
          )}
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
        getRowKey={(i) => i._id}
        loading={loading}
        emptyTitle="No course inquiries found"
        emptyDescription="Try a wider date range or clear your search."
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
                <h3 className="text-xl font-semibold text-slate-900">Delete Inquiry</h3>
                <p className="text-sm text-slate-700 font-sans">
                  Delete lead from{" "}
                  <span className="font-semibold text-slate-900">
                    {deleteTarget.name || deleteTarget.email || "this lead"}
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
        label={pendingDelete ? pendingDelete.item.name || pendingDelete.item.email || "Lead" : null}
        onUndo={handleUndo}
      />
    </div>
  );
}
