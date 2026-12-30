"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Trash2, Download, Mail, Calendar, X } from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
  AdminDeleteUndoToast,
} from "@/components/admin/AdminDataTable";
import {
  downloadExcelXml,
  isWithinDateRange,
  toIsoDateInput,
  formatDateTime,
  extractRecords,
} from "@/lib/adminExcelExport";

interface InquiryRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  company: string;
  message: string;
  sourcePage: string;
  createdAt?: string;
}

interface PendingDelete {
  item: InquiryRecord;
  index: number;
}

function buildName(r: Record<string, unknown>): string {
  const direct = String(
    r.name || r.fullName || r.studentName || r.userName || r.contactName || ""
  ).trim();
  if (direct) return direct;
  const first = String(r.firstName || r.fname || "").trim();
  const last = String(r.lastName || r.lname || "").trim();
  return [first, last].filter(Boolean).join(" ").trim();
}

const GENERIC_LABELS = new Set([
  "website",
  "course inquiry",
  "inquiry",
  "general inquiry",
  "contact inquiry",
  "corporate inquiry",
  "unknown",
  "n/a",
]);

function isGenericLabel(val: string): boolean {
  return !val || GENERIC_LABELS.has(val.trim().toLowerCase());
}

function formatSlugToTitle(raw: string): string {
  const cleaned = raw
    .trim()
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "");
  if (!cleaned || isGenericLabel(cleaned)) return "";
  const lastSegment = cleaned.includes("/")
    ? cleaned.substring(cleaned.lastIndexOf("/") + 1)
    : cleaned;
  if (!lastSegment || isGenericLabel(lastSegment)) return "";
  return lastSegment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function buildCourse(r: Record<string, unknown>): string {
  const courseObj =
    r.course && typeof r.course === "object"
      ? (r.course as Record<string, unknown>)
      : null;
  const direct = String(
    r.courseTitle ||
      r.courseName ||
      courseObj?.title ||
      courseObj?.name ||
      (typeof r.course === "string" ? r.course : "") ||
      r.courseSlug ||
      r.program ||
      r.training ||
      r.pageName ||
      ""
  ).trim();
  if (!isGenericLabel(direct)) return direct;

  const urlSource = String(
    r.pageUrl || r.sourcePage || r.sourceUrl || r.referrer || r.url || r.page || ""
  ).trim();
  const fromUrl = formatSlugToTitle(urlSource);
  if (!isGenericLabel(fromUrl)) return fromUrl;

  const fallbackType = String(r.inquiryType || r.subject || "").trim();
  return !isGenericLabel(fallbackType) ? fallbackType : "";
}

function mapInquiry(r: Record<string, unknown>, idx: number): InquiryRecord {
  return {
    _id: String(r._id || r.id || `inq-${idx}`),
    name: buildName(r),
    email: String(r.email || r.userEmail || "").trim(),
    phone: String(
      r.phone || r.mobile || r.phoneNumber || r.contactNumber || ""
    ).trim(),
    course: buildCourse(r),
    company: String(r.company || r.companyName || r.organization || "").trim(),
    message: String(r.message || r.comments || r.notes || r.query || "").trim(),
    sourcePage: String(
      r.sourcePage || r.pageUrl || r.pageName || r.source || r.referrer || ""
    ).trim(),
    createdAt: String(r.createdAt || r.submittedAt || r.date || ""),
  };
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [viewMessage, setViewMessage] = useState<InquiryRecord | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/inquiries", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (active) setItems(extractRecords(json).map(mapInquiry));
        }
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
      const res = await fetch(`/api/inquiries?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error("Delete failed:", res.status, errText);
      }
    } catch (err) {
      console.error("Delete failed:", err);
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
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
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
        {
          header: "Date & Time",
          value: (r) => {
            const dt = formatDateTime(r.createdAt);
            return dt.time ? `${dt.date} ${dt.time}` : dt.date;
          },
        },
        { header: "Name", value: (r) => r.name },
        { header: "Email", value: (r) => r.email },
        { header: "Phone", value: (r) => r.phone },
        { header: "Course", value: (r) => r.course || "" },
        { header: "Company", value: (r) => r.company },
        { header: "Message", value: (r) => r.message },
      ]
    );
  };

  const columns: AdminTableColumn<InquiryRecord>[] = [
    {
      key: "srNo",
      label: "SR",
      widthClass: "w-14",
      render: (_item, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "dateTime",
      label: "DATE & TIME",
      widthClass: "w-40",
      render: (item) => {
        const dt = formatDateTime(item.createdAt);
        return (
          <div className="leading-tight whitespace-nowrap">
            <span className="text-xs font-semibold text-slate-900 block">{dt.date}</span>
            {dt.time && (
              <span className="text-[11px] text-slate-500 tabular-nums">{dt.time}</span>
            )}
          </div>
        );
      },
    },
    {
      key: "lead",
      label: "LEAD",
      render: (item) => (
        <div className="min-w-[190px] leading-tight">
          <span className="font-semibold text-slate-900 block">
            {item.name || item.company || "-"}
          </span>
          {item.email && (
            <span className="text-xs text-slate-600 block break-all">{item.email}</span>
          )}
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
        <div className="min-w-[150px] leading-tight">
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900">
            {item.course || "-"}
          </span>
        </div>
      ),
    },
    {
      key: "message",
      label: "MESSAGE",
      render: (item) => (
        <button
          type="button"
          onClick={() => setViewMessage(item)}
          title={item.message || "No message"}
          className="w-[240px] truncate block text-left text-xs text-slate-700 hover:text-blue-700 cursor-pointer"
        >
          {item.message || "-"}
        </button>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-20",
      render: (item) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(item)}
          aria-label={`Delete ${item.name || item.email || "inquiry"}`}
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
            Filter leads by date range and export Excel sheets.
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
              Selected Date Range Leads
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
              placeholder="Search name, email, phone, course, or message..."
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
              const t = toIsoDateInput(0);
              setFromDate(t);
              setToDate(t);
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

      {viewMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setViewMessage(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {viewMessage.name || viewMessage.email || "Inquiry Details"}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewMessage.course || viewMessage.sourcePage || ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMessage(null)}
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-900 whitespace-pre-wrap max-h-[60vh] overflow-y-auto">
              {viewMessage.message || "-"}
            </div>
          </div>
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
