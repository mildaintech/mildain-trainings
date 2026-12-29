"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  RotateCcw,
ExternalLink,
  } from "lucide-react";
import AdminDataTable, { AdminTableColumn } from "@/components/admin/AdminDataTable";

interface Course {
  _id: string;
  title: string;
  slug?: string;
  category?: string;
  duration?: string;
  isActive?: boolean;
}

type StatusFilter = "all" | "live" | "hidden";

interface PendingDelete {
  course: Course;
  index: number;
}

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200] as const;

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [itemsPerPage, setItemsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  const clearNavCache = () => {
    try {
      sessionStorage.removeItem("nav_courses_cache");
      sessionStorage.removeItem("nav_courses_cache_v2");
    } catch {}
  };

  const commitDelete = async (courseId: string) => {
    try {
      await fetch(`/api/admin/courses/${courseId}`, {
        method: "DELETE",
      });
      clearNavCache();
    } catch (error) {
      console.error("Failed to delete course:", error);
    }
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

    if (deleteTimerRef.current && pendingDelete) {
      clearTimeout(deleteTimerRef.current);
      await commitDelete(pendingDelete.course._id);
    }

    const index = courses.findIndex((c) => c._id === deleteTarget._id);
    const courseToRemove = deleteTarget;

    setCourses((prev) => prev.filter((c) => c._id !== courseToRemove._id));
    setDeleteTarget(null);
    setPendingDelete({ course: courseToRemove, index: index >= 0 ? index : 0 });

    deleteTimerRef.current = setTimeout(async () => {
      await commitDelete(courseToRemove._id);
      setPendingDelete(null);
      deleteTimerRef.current = null;
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!pendingDelete) return;
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }

    setCourses((prev) => {
      if (prev.some((c) => c._id === pendingDelete.course._id)) return prev;
      const next = [...prev];
      next.splice(Math.min(pendingDelete.index, next.length), 0, pendingDelete.course);
      return next;
    });
    setPendingDelete(null);
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c) => {
      if (c.category && c.category.trim()) {
        set.add(c.category.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [courses]);

  const totalCourses = courses.length;
  const liveCourses = courses.filter((c) => c.isActive !== false).length;
  const hiddenCourses = courses.filter((c) => c.isActive === false).length;

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const isLive = course.isActive !== false;
      if (statusFilter === "live" && !isLive) return false;
      if (statusFilter === "hidden" && isLive) return false;
      if (categoryFilter !== "all" && (course.category || "").trim() !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (course.title || "").toLowerCase().includes(q) ||
        (course.category || "").toLowerCase().includes(q) ||
        (course.slug || "").toLowerCase().includes(q)
      );
    });
  }, [courses, searchQuery, statusFilter, categoryFilter]);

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
      widthClass: "w-20",
      render: (_course, index) => (
        <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
          {(safePage - 1) * itemsPerPage + index + 1}
        </span>
      ),
    },
    {
      key: "visibility",
      label: "STATUS",
      widthClass: "w-32",
      render: (course) => {
        const isLive = course.isActive !== false;
        return (
          <button
            type="button"
            onClick={() => handleToggleStatus(course._id, isLive)}
            className="inline-flex items-center gap-2 cursor-pointer"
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
      key: "title",
      label: "COURSE TITLE",
      render: (course) => (
        <div className="min-w-[220px] leading-tight">
          <span className="font-semibold text-slate-900 block">{course.title}</span>
          {course.slug && (
            <span className="text-[11px] text-slate-600 font-mono">/{course.slug}</span>
          )}
        </div>
      ),
    },
    {
      key: "category",
      label: "CATEGORY",
      render: (course) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-900 whitespace-nowrap">
          {course.category || "-"}
        </span>
      ),
    },
    {
      key: "duration",
      label: "DURATION",
      render: (course) => (
        <span className="text-slate-900 font-medium tabular-nums whitespace-nowrap">
          {course.duration || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "ACTIONS",
      align: "right",
      widthClass: "w-36",
      render: (course) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {course.slug && (
            <Link
              href={`/courses/${course.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${course.title}`}
              title="Open live course URL"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
            >
              <ExternalLink size={14} />
            </Link>
          )}
          <Link
            href={`/admin/courses/${course._id}`}
            aria-label={`Edit ${course.title}`}
            title="Edit course"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            aria-label={`Delete ${course.title}`}
            title="Delete course"
            onClick={() => setDeleteTarget(course)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  const renderPaginationBar = () => {
    if (loading || filteredCourses.length === 0) return null;

    const startEntry = (safePage - 1) * itemsPerPage + 1;
    const endEntry = Math.min(safePage * itemsPerPage, filteredCourses.length);

    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-slate-900 font-medium tabular-nums">
            Showing {startEntry} to {endEntry} of {filteredCourses.length} entries
          </span>
          <div className="inline-flex items-center gap-2">
            <label className="text-slate-700 font-medium">Rows:</label>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft size={15} />
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`h-7 min-w-[28px] px-2 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  safePage === pageNum
                    ? "bg-blue-600 text-white"
                    : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Manage Courses
          </h1>
          <span className="block text-sm text-primary-foreground/90">
            Control visibility, pricing, durations, and landing pages across all programs.
          </span>
        </div>

        <Link
          href="/admin/courses/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-100 transition-colors shrink-0"
        >
          <Plus size={16} />
          <span>Add New Course</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Total Courses
            </p>
            <h2 className="text-2xl font-bold text-slate-900 font-sans tabular-nums">
              {totalCourses}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center">
            <BookOpen size={18} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Live Courses
            </p>
            <h2 className="text-2xl font-bold text-blue-700 font-sans tabular-nums">
              {liveCourses}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <Eye size={18} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-0.5">
              Hidden Courses
            </p>
            <h2 className="text-2xl font-bold text-slate-700 font-sans tabular-nums">
              {hiddenCourses}
            </h2>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <EyeOff size={18} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search courses by title, category, or slug..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 w-fit">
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
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-700 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {renderPaginationBar()}

      <AdminDataTable
        columns={courseColumns}
        rows={paginatedCourses}
        getRowKey={(course) => course._id}
        loading={loading}
        emptyTitle="No courses found"
        emptyDescription="Try adjusting your search query, category, or status filter."
      />

      {renderPaginationBar()}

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
                <h3 className="text-xl font-semibold text-slate-900">Delete Course</h3>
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
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed bottom-5 right-5 z-[110] flex items-center gap-4 rounded-xl bg-slate-900 text-white px-4 py-3 shadow-xl border border-slate-700">
          <span className="text-sm font-medium">
            Deleted <span className="font-semibold">{pendingDelete.course.title}</span>
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Undo</span>
          </button>
        </div>
      )}
    </div>
  );
}
