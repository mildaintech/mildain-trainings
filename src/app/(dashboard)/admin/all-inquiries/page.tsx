"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  Layers,
  Calendar,
} from "lucide-react";
import AdminDataTable, {
  AdminTableColumn,
  AdminPaginationBar,
} from "@/components/admin/AdminDataTable";
import {
  downloadExcelXml,
  isWithinDateRange,
  toIsoDateInput,
} from "@/lib/adminExcelExport";

type LeadSource = "Course" | "Corporate" | "Contact";

interface UnifiedLead {
  id: string;
  source: LeadSource;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt?: string;
}

function extractArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["inquiries", "data", "items", "leads"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

export default function AdminAllInquiriesPage() {
  const [leads, setLeads] = useState<UnifiedLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourceFilter, setSourceFilter] = useState<"all" | LeadSource>("all");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      try {
        const [courseRes, corpRes, contactRes] = await Promise.all([
          fetch("/api/admin/inquiries").catch(() => fetch("/api/inquiries")),
          fetch("/api/admin/corporate-inquiries").catch(() =>
            fetch("/api/corporate-inquiries")
          ),
          fetch("/api/contact-inquiries"),
        ]);

        const [courseJson, corpJson, contactJson] = await Promise.all([
          courseRes.ok ? courseRes.json() : [],
          corpRes.ok ? corpRes.json() : [],
          contactRes.ok ? contactRes.json() : [],
        ]);

        const mappedCourse: UnifiedLead[] = extractArray(courseJson).map((r, i) => ({
          id: `course-${String(r._id || i)}`,
          source: "Course",
          name: String(r.name || "-"),
          email: String(r.email || "-"),
          phone: String(r.phone || "-"),
          topic: String(r.courseTitle || r.courseSlug || "Course Inquiry"),
          message: String(r.message || "-"),
          createdAt: r.createdAt ? String(r.createdAt) : undefined,
        }));

        const mappedCorp: UnifiedLead[] = extractArray(corpJson).map((r, i) => ({
          id: `corp-${String(r._id || i)}`,
          source: "Corporate",
          name: String(r.name || "-"),
          email: String(r.email || "-"),
          phone: String(r.phone || "-"),
          topic: String(r.company || r.trainingTopic || "Corporate Inquiry"),
          message: String(r.message || r.trainingTopic || "-"),
          createdAt: r.createdAt ? String(r.createdAt) : undefined,
        }));

        const mappedContact: UnifiedLead[] = extractArray(contactJson).map((r, i) => ({
          id: `contact-${String(r._id || i)}`,
          source: "Contact",
          name: String(r.name || "-"),
          email: String(r.email || "-"),
          phone: String(r.phone || "-"),
          topic: String(r.subject || "Contact Form"),
          message: String(r.message || "-"),
          createdAt: r.createdAt ? String(r.createdAt) : undefined,
        }));

        const merged = [...mappedCourse, ...mappedCorp, ...mappedContact].sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta;
        });

        if (active) setLeads(merged);
      } catch (err) {
        console.error("Failed to load combined inquiries:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (sourceFilter !== "all" && l.source !== sourceFilter) return false;
      if (!isWithinDateRange(l.createdAt, fromDate, toDate)) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q)
      );
    });
  }, [leads, sourceFilter, search, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const courseCount = leads.filter((l) => l.source === "Course").length;
  const corpCount = leads.filter((l) => l.source === "Corporate").length;
  const contactCount = leads.filter((l) => l.source === "Contact").length;

  const handleExport = () => {
    const suffix =
      fromDate || toDate ? `${fromDate || "start"}_to_${toDate || "end"}` : "all";
    downloadExcelXml(
      `all-inquiries-${suffix}.xls`,
      "All Inquiries",
      filtered,
      [
        { header: "Source", value: (r) => r.source },
        { header: "Name", value: (r) => r.name },
        { header: "Email", value: (r) => r.email },
        { header: "Phone", value: (r) => r.phone },
        { header: "Course / Company / Subject", value: (r) => r.topic },
        { header: "Message", value: (r) => r.message },
        {
          header: "Date",
          value: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleString("en-IN") : ""),
        },
      ]
    );
  };

  const columns: AdminTableColumn<UnifiedLead>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-20",
      render: (_l, idx) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      key: "date",
      label: "DATE",
      widthClass: "w-32",
      render: (l) => (
        <span className="text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
          {l.createdAt
            ? new Date(l.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-"}
        </span>
      ),
    },
    {
      key: "source",
      label: "SOURCE",
      widthClass: "w-32",
      render: (l) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap ${
            l.source === "Corporate"
              ? "border-blue-200 bg-blue-50 text-blue-800"
              : l.source === "Contact"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {l.source}
        </span>
      ),
    },
    {
      key: "lead",
      label: "LEAD",
      render: (l) => (
        <div className="min-w-[180px] leading-tight">
          <span className="font-semibold text-slate-900 block">{l.name}</span>
          <span className="text-xs text-slate-600 block">{l.email}</span>
          {l.phone !== "-" && (
            <span className="text-xs text-blue-700 font-medium block">{l.phone}</span>
          )}
        </div>
      ),
    },
    {
      key: "topic",
      label: "COURSE / COMPANY / SUBJECT",
      render: (l) => (
        <span className="font-medium text-slate-900 text-xs">{l.topic}</span>
      ),
    },
    {
      key: "message",
      label: "MESSAGE",
      render: (l) => (
        <span className="text-xs text-slate-700 line-clamp-2 max-w-[260px] block">
          {l.message}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            All Inquiries (Sales Export)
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-600">Filtered Total</p>
          <h2 className="text-2xl font-bold text-blue-700 tabular-nums mt-0.5">
            {filtered.length}
          </h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-600">Course Leads</p>
          <h2 className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
            {courseCount}
          </h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-600">Corporate Leads</p>
          <h2 className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
            {corpCount}
          </h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-600">Contact Leads</p>
          <h2 className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
            {contactCount}
          </h2>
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
              setSourceFilter(e.target.value as "all" | LeadSource);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Sources</option>
            <option value="Course">Course Inquiries</option>
            <option value="Corporate">Corporate Inquiries</option>
            <option value="Contact">Contact Inquiries</option>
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
          {(fromDate || toDate || sourceFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
                setSourceFilter("all");
                setPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              <Layers size={12} />
              <span>Reset Filters</span>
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
        getRowKey={(l) => l.id}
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
    </div>
  );
}
