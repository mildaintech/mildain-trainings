"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Mail,
  Calendar,
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  Trash2,
  Eye,
  EyeOff,
  Filter,
} from "lucide-react";

type AdminUser = {
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  createdAt?: string;
};

function formatDateTime(value?: string) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function isLikelyTestUser(user: AdminUser) {
  const email = (user.email || "").toLowerCase();
  const name = (user.name || "").toLowerCase();
  return (
    email.includes("test") ||
    email.includes("dummy") ||
    email.includes("example.com") ||
    name.includes("test") ||
    name.includes("tessd")
  );
}

function escapeCsv(val: string) {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [includeAdmins, setIncludeAdmins] = useState(false);
  const [hideTestUsers, setHideTestUsers] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : data?.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const fromTs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTs = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return users.filter((user) => {
      const role = (user.role || "student").toLowerCase();
      if (!includeAdmins && role === "admin") return false;
      if (hideTestUsers && isLikelyTestUser(user)) return false;

      if (query) {
        const match =
          user.name?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          role.includes(query);
        if (!match) return false;
      }

      if (fromTs !== null || toTs !== null) {
        const createdTs = user.createdAt ? new Date(user.createdAt).getTime() : NaN;
        if (Number.isNaN(createdTs)) return false;
        if (fromTs !== null && createdTs < fromTs) return false;
        if (toTs !== null && createdTs > toTs) return false;
      }

      return true;
    });
  }, [users, searchQuery, fromDate, toDate, includeAdmins, hideTestUsers]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, fromDate, toDate, includeAdmins, hideTestUsers, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + rowsPerPage);
  const showingFrom = filteredUsers.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + rowsPerPage, filteredUsers.length);

  const handleDeleteUser = async (user: AdminUser) => {
    if (!user._id) return;
    const confirmed = window.confirm(`Delete ${user.email || user.name || "this user"} from database?`);
    if (!confirmed) return;

    setDeletingId(user._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/users?id=${encodeURIComponent(user._id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete user");
      }
      setUsers((prev) => prev.filter((item) => item._id !== user._id));
      setFeedback({ type: "ok", text: `Deleted ${user.email || user.name}.` });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Delete failed." });
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportExcel = async () => {
    const rows = filteredUsers.map((user, idx) => ({
      "Sr No.": idx + 1,
      Name: user.name || "-",
      Email: user.email || "-",
      Role: (user.role || "student").toUpperCase(),
      "Registration Date & Time": formatDateTime(user.createdAt),
    }));

    const stamp = new Date().toISOString().slice(0, 10);
    const rangeTag = fromDate || toDate ? `_${fromDate || "start"}_to_${toDate || "end"}` : "";

    try {
      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Registered Students");
      XLSX.writeFile(workbook, `registered-students${rangeTag}_${stamp}.xlsx`);
    } catch {
      const headers = ["Sr No.", "Name", "Email", "Role", "Registration Date & Time"];
      const csvLines = [
        headers.map(escapeCsv).join(","),
        ...rows.map((r) => headers.map((h) => escapeCsv(String((r as any)[h] ?? ""))).join(",")),
      ];
      const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `registered-students${rangeTag}_${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="p-6 w-full h-full flex flex-col gap-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Registered Students</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Showing {filteredUsers.length} {filteredUsers.length === 1 ? "account" : "accounts"} (Admin hidden by default)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIncludeAdmins((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {includeAdmins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {includeAdmins ? "Hide Admin" : "Show Admin"}
          </button>

          <button
            type="button"
            onClick={() => setHideTestUsers((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              hideTestUsers
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {hideTestUsers ? "Test Hidden" : "Hide Test Users"}
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredUsers.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-xs font-semibold text-white shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs font-medium ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5 relative">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Search
          </label>
          <Search className="h-4 w-4 text-slate-400 absolute left-3 bottom-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
          />
        </div>

        <div className="md:col-span-1">
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFromDate("");
              setToDate("");
            }}
            className="w-full py-2 px-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span>
              Showing <span className="font-semibold text-slate-900">{showingFrom}</span> to{" "}
              <span className="font-semibold text-slate-900">{showingTo}</span> of{" "}
              <span className="font-semibold text-slate-900">{filteredUsers.length}</span> entries
            </span>
            <div className="flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="border border-slate-300 rounded-md px-2 py-1 bg-white text-xs text-slate-800 focus:outline-none focus:border-slate-900"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-1 text-xs font-medium text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              <tr>
                <th className="px-4 py-3 text-left whitespace-nowrap w-20">Sr No.</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Name</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Email</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Role</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Registration Date &amp; Time</th>
                <th className="px-4 py-3 text-right whitespace-nowrap w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading registered students...
                  </td>
                </tr>
              ) : paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No students found.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user, index) => {
                  const roleLabel = (user.role || "student").toString();
                  const isAdmin = roleLabel.toLowerCase() === "admin";
                  return (
                    <tr key={user._id || user.email || index} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 align-middle text-slate-600 font-medium whitespace-nowrap">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-900 font-medium whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{user.name || "-"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-700 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{user.email || "-"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${
                            isAdmin
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-blue-50 text-blue-700 border-blue-200"
                          }`}
                        >
                          {roleLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-700 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{formatDateTime(user.createdAt)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user)}
                          disabled={!user._id || deletingId === user._id || isAdmin}
                          title={isAdmin ? "Admin account cannot be deleted here" : "Delete user"}
                          className="inline-flex items-center justify-center p-1.5 rounded-md border border-red-200 bg-red-50/60 text-red-600 hover:bg-red-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
