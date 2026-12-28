"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  BookOpen,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import AdminDataTable, { AdminTableColumn } from "@/components/admin/AdminDataTable";

interface Course {
  _id: string;
  title: string;
  slug?: string;
  category?: string;
  provider?: string;
  duration?: string;
  isActive?: boolean;
}

type StatusFilter = "all" | "live" | "hidden";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const itemsPerPage = 20;

  useEffect(() => {
    let active = true;

    async function fetchCourses() {
      try {
        const res = await fetch("/api/admin/courses");
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data?.data || data?.courses || [];
        if (active) {
          setCourses(list);
        }
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchCourses();
    return () => {
      active = false;
    };
  }, []);

  const clearNavCache = () => {
    try {
      sessionStorage.removeItem("nav_courses_cache");
      sessionStorage.removeItem("nav_courses_cache_v2");
    } catch {}
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    setCourses((prev) =>
      prev.map((course) =>
        course._id === id ? { ...course, isActive: nextStatus } : course
      )
    );
    clearNavCache();

    try {
      const res = await fetch(`/api/admin/courses/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextStatus }),
      });

      if (!res.ok) {
        setCourses((prev) =>
          prev.map((course) =>
            course._id === id ? { ...course, isActive: currentStatus } : course
          )
        );
      }
    } catch {
      setCourses((prev) =>
        prev.map((course) =>
          course._id === id ? { ...course, isActive: currentStatus } : course
        )
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/courses/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCourses((prev) => prev.filter((course) => course._id !== deleteTarget._id));
        clearNavCache();
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const totalCourses = courses.length;
  const liveCourses = courses.filter((c) => c.isActive !== false).length;
  const hiddenCourses = courses.filter((c) => c.isActive === false).length;

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const isLive = course.isActive !== false;
      if (statusFilter === "live" && !isLive) return false;
      if (statusFilter === "hidden" && isLive) return false;
      if (!q) return true;
      return (
        (course.title || "").toLowerCase().includes(q) ||
        (course.category || "").toLowerCase().includes(q) ||
        (course.provider || "").toLowerCase().includes(q)
      );
    });
  }, [courses, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCourses = filteredCourses.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const courseColumns: AdminTableColumn<Course>[] = [
    {
      key: "srNo",
      label: "SR NO.",
      widthClass: "w-24",
      render: (_course, index) => (
        <span className="font-medium text-muted-foreground tabular-nums whitespace-nowrap">
          {(safePage - 1) * itemsPerPage + index + 1}
        </span>
      ),
    },
    {
      key: "visibility",
      label: "VISIBILITY",
      widthClass: "w-36",
      render: (course) => {
        const isLive = course.isActive !== false;
        return (
          <button
            type="button"
            onClick={() => handleToggleStatus(course._id, isLive)}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                isLive ? "bg-emerald-600" : "bg-muted-foreground/30"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-background transition-transform ${
                  isLive ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isLive ? "text-emerald-700" : "text-muted-foreground"
              }`}
            >
              {isLive ? "SHOW" : "HIDE"}
            </span>
          </button>
        );
      },
    },
    {
      key: "title",
      label: "COURSE TITLE",
      render: (course) => (
        <div className="min-w-[220px]">
          <span className="font-semibold text-foreground block">{course.title}</span>
          {course.slug && (
            <span className="text-xs text-muted-foreground font-mono">/{course.slug}</span>
          )}
        </div>
      ),
    },
    {
      key: "category",
      label: "CATEGORY",
      render: (course) => (
        <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground whitespace-nowrap">
          {course.category || "-"}
        </span>
      ),
    },
    {
      key: "provider",
      label: "PROVIDER",
      render: (course) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {course.provider || "-"}
        </span>
      ),
    },
    {
      key: "duration",
      label: "DURATION",
      render: (course) => (
        <span className="text-muted-foreground tabular-nums whitespace-nowrap">
          {course.duration || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-28",
      render: (course) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Link
            href={`/admin/courses/${course._id}`}
            aria-label={`Edit ${course.title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Pencil size={15} />
          </Link>
          <button
            type="button"
            aria-label={`Delete ${course.title}`}
            onClick={() => setDeleteTarget(course)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Manage Courses
          </h1>
          <span className="block text-sm text-primary-foreground/80">
            Control visibility, pricing, durations, and landing pages across all programs.
          </span>
        </div>

        <Link
          href="/admin/courses/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-background text-primary px-4 py-2.5 text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus size={16} />
          <span>Add New Course</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-background p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Total Courses
            </p>
            <h2 className="text-2xl font-bold text-foreground font-sans tabular-nums">
              {totalCourses}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-lg bg-muted text-primary flex items-center justify-center">
            <BookOpen size={20} />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Live Courses
            </p>
            <h2 className="text-2xl font-bold text-emerald-700 font-sans tabular-nums">
              {liveCourses}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Eye size={20} />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Hidden Courses
            </p>
            <h2 className="text-2xl font-bold text-muted-foreground font-sans tabular-nums">
              {hiddenCourses}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
            <EyeOff size={20} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search courses by title, category, or provider..."
            className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="inline-flex items-center rounded-lg border border-border bg-muted p-1 w-fit">
          {(
            [
              { id: "all", label: `All (${totalCourses})` },
              { id: "live", label: `Live (${liveCourses})` },
              { id: "hidden", label: `Hidden (${hiddenCourses})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AdminDataTable
        columns={courseColumns}
        rows={paginatedCourses}
        getRowKey={(course) => course._id}
        loading={loading}
        emptyTitle="No courses found"
        emptyDescription="Try adjusting your search query or status filter."
      />

      {!loading && filteredCourses.length > 0 && (
        <div className="rounded-xl border border-border bg-background px-4 py-3 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
          <span className="text-muted-foreground tabular-nums">
            Showing {(safePage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(safePage * itemsPerPage, filteredCourses.length)} of{" "}
            {filteredCourses.length} entries
          </span>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`h-8 min-w-[32px] px-2.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    safePage === pageNum
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-foreground">Delete Course</h3>
                <p className="text-sm text-muted-foreground font-sans">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">{deleteTarget.title}</span>?
                </p>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="p-1 rounded-md text-muted-foreground hover:bg-muted cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-semibold hover:bg-destructive/90 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
