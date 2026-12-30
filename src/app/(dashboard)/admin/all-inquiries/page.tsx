"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  Calendar,
  Layers,
  GraduationCap,
  Building2,
  MessageSquare,
  X,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
} from "@/components/admin/AdminDataTable";
import {
  downloadExcelXml,
  isWithinDateRange,
  toIsoDateInput,
  formatDateTime,
  extractRecords,
} from "@/lib/adminExcelExport";

type LeadSource = "ALL" | "COURSE" | "CORPORATE" | "CONTACT";

interface UnifiedLead {
  _id: string;
  source: Exclude<LeadSource, "ALL">;
  name: string;
  email: string;
  phone: string;
  detail: string;
  message: string;
  createdAt?: string;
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

function buildName(r: Record<string, unknown>): string {
  const direct = String(
    r.fullName || r.name || r.studentName || r.contactName || r.userName || ""
  ).trim();
  if (direct) return direct;
  const first = String(r.firstName || r.fname || "").trim();
  const last = String(r.lastName || r.lname || "").trim();
  return [first, last].filter(Boolean).join(" ").trim();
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

function mapCourseLead(r: Record<string, unknown>, idx: number): UnifiedLead {
  return {
    _id: `course-${String(r._id || r.id || idx)}`,
    source: "COURSE",
    name: buildName(r),
    email: String(r.email || r.userEmail || "").trim(),
    phone: String(r.phone || r.mobile || r.phoneNumber || r.contactNumber || "").trim(),
    detail: buildCourse(r),
    message: String(r.message || r.comments || r.notes || r.query || "").trim(),
    createdAt: String(r.createdAt || r.submittedAt || r.date || ""),
  };
}

function mapCorporateLead(r: Record<string, unknown>, idx: number): UnifiedLead {
  const company = String(r.company || r.companyName || r.organization || r.orgName || "").trim();
  const name = buildName(r);
  return {
    _id: `corp-${String(r._id || r.id || idx)}`,
    source: "CORPORATE",
    name: name || company,
    email: String(r.email || r.workEmail || r.userEmail || "").trim(),
    phone: String(r.phone || r.mobile || r.phoneNumber || r.contactNumber || "").trim(),
    detail: company || String(r.trainingTopic || r.subject || "").trim(),
    message: String(r.message || r.requirements || r.notes || r.comments || r.query || "").trim(),
    createdAt: String(r.createdAt || r.submittedAt || r.date || ""),
  };
}

function mapContactLead(r: Record<string, unknown>, idx: number): UnifiedLead {
  return {
    _id: `contact-${String(r._id || r.id || idx)}`,
    source: "CONTACT",
    name: buildName(r),
    email: String(r.email || r.userEmail || "").trim(),
    phone: String(r.phone || r.mobile || r.phoneNumber || r.contactNumber || "").trim(),
    detail: String(r.subject || r.topic || r.inquiryType || "").trim(),
    message: String(r.message || r.query || r.comments || r.description || "").trim(),
    createdAt: String(r.createdAt || r.submittedAt || r.date || ""),
  };
}

const SOURCE_BADGE: Record<Exclude<LeadSource, "ALL">, string> = {
  COURSE: "border-blue-200 bg-blue-50 text-blue-700",
  CORPORATE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CONTACT: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function AdminAllInquiriesPage() {
  const [items, setItems] = useState<UnifiedLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<LeadSource>("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [viewMessage, setViewMessage] = useState<UnifiedLead | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [courseRes, corpRes, contactRes] = await Promise.all([
          fetch("/api/inquiries", { cache: "no-store" }),
          fetch("/api/admin/corporate-inquiries", { cache: "no-store" }),
          fetch("/api/contact-inquiries", { cache: "no-store" }),
        ]);

        const [courseJson, corpJson, contactJson] = await Promise.all([
          courseRes.ok ? courseRes.json() : [],
          corpRes.ok ? corpRes.json() : [],
          contactRes.ok ? contactRes.json() : [],
        ]);

        const merged: UnifiedLead[] = [
          ...extractRecords(courseJson).map(mapCourseLead),
          ...extractRecords(corpJson).map(mapCorporateLead),
          ...extractRecords(contactJson).map(mapContactLead),
        ].sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta;
        });

        if (active) setItems(merged);
      } catch (err) {
        console.error("Failed to fetch all inquiries:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    let course = 0;
    let corporate = 0;
    let contact = 0;
    for (const item of items) {
      if (item.source === "COURSE") course++;
      else if (item.source === "CORPORATE") corporate++;
      else contact++;
    }
    return { course, corporate, contact };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (sourceFilter !== "ALL" && item.source !== sourceFilter) return false;
      if (!isWithinDateRange(item.createdAt, fromDate, toDate)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [items, sourceFilter, search, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExport = () => {
    const suffix =
      fromDate || toDate ? `${fromDate || "start"}_to_${toDate || "end"}` : "all";
    downloadExcelXml(
      `all-inquiries-${suffix}.xls`,
      "All Inquiries",
      filtered,
      [
        {
          header: "Date & Time",
          value: (r) => {
            const dt = formatDateTime(r.createdAt);
            return dt.time ? `${dt.date} ${dt.time}` : dt.date;
          },
        },
        { header: "Source", value: (r) => r.source },
        { header: "Name", value: (r) => r.name },
        { header: "Email", value: (r) => r.email },
        { header: "Phone", value: (r) => r.phone },
        { header: "Course / Company / Subject", value: (r) => r.detail },
        { header: "Message", value: (r) => r.message },
      ]
    );
  };

  const columns: AdminTableColumn<UnifiedLead>[] = [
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
      key: "source",
      label: "SOURCE",
      widthClass: "w-28",
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${SOURCE_BADGE[item.source]}`}
        >
          {item.source}
        </span>
      ),
    },
    {
      key: "lead",
      label: "LEAD",
      render: (item) => (
        <div className="min-w-[190px] leading-tight">
          <span className="font-semibold text-slate-900 block">{item.name || "-"}</span>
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
      key: "detail",
      label: "COURSE / COMPANY / SUBJECT",
      render: (item) => (
        <span className="text-xs font-medium text-slate-900 block max-w-[200px] truncate" title={item.detail || ""}>
          {item.detail || "-"}
        </span>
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
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            All Inquiries
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Combined Course, Corporate, and Contact leads with date filtering and Excel export.
          </span>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Download size={16} />
          <span>Download Excel ({filtered.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Filtered Total
            </p>
            <h2 className="text-2xl font-bold text-blue-700 font-sans tabular-nums">
              {filtered.length}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <Layers size={18} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Course Leads
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {counts.course}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <GraduationCap size={18} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Corporate Leads
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {counts.corporate}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <Building2 size={18} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Contact Leads
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {counts.contact}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <MessageSquare size={18} />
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
              placeholder="Search any lead, email, phone, company, or topic..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as LeadSource);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            <option value="ALL">All Sources</option>
            <option value="COURSE">Course Inquiries</option>
            <option value="CORPORATE">Corporate Inquiries</option>
            <option value="CONTACT">Contact Inquiries</option>
          </select>

          <div className="flex flex-wrap items-center gap-2">
            <Calendar size={15} className="text-slate-500" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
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
          {(fromDate || toDate || sourceFilter !== "ALL" || search) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
                setSourceFilter("ALL");
                setSearch("");
                setPage(1);
              }}
              className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              Reset Filters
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
        emptyTitle="No leads found for selected filters"
        emptyDescription="Adjust the date range or source filter to export leads."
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
                  {viewMessage.name || viewMessage.email || "Inquiry Message"}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewMessage.source} {viewMessage.detail ? `• ${viewMessage.detail}` : ""}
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
    </div>
  );
}
