"use client";

import React from "react";
import { RotateCcw } from "lucide-react";

export interface AdminTableColumn<T> {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  widthClass?: string;
  render: (row: T, index: number) => React.ReactNode;
}

interface AdminDataTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T, index: number) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  stickyHeader?: boolean;
}

interface AdminDeleteUndoToastProps {
  label: string | null;
  onUndo: () => void;
}

function alignClass(align?: "left" | "center" | "right"): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}


export interface AdminPaginationBarProps {
  page: number;
  totalPages: number;
  totalEntries: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function AdminPaginationBar({
  page,
  totalPages,
  totalEntries,
  pageSize,
  pageSizeOptions = [25, 50, 100, 200],
  onPageChange,
  onPageSizeChange,
}: AdminPaginationBarProps) {
  if (totalEntries === 0) return null;

  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const startEntry = (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalEntries);

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs sm:text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-slate-900 font-medium tabular-nums">
          Showing {startEntry} to {endEntry} of {totalEntries} entries
        </span>
        <div className="inline-flex items-center gap-2">
          <label className="text-slate-700 font-medium">Rows:</label>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            {pageSizeOptions.map((size) => (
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
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          aria-label="Previous page"
        >
          &lsaquo;
        </button>
        {Array.from({ length: Math.max(1, totalPages) }).map((_, idx) => {
          const pageNum = idx + 1;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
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
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          aria-label="Next page"
        >
          &rsaquo;
        </button>
      </div>
    </div>
  );
}

export function AdminDeleteUndoToast({ label, onUndo }: AdminDeleteUndoToastProps) {
  if (!label) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[110] flex items-center gap-4 rounded-xl bg-slate-900 text-white px-4 py-3 shadow-xl border border-slate-700">
      <span className="text-sm font-medium">
        Deleted <span className="font-semibold">{label}</span>
      </span>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
      >
        <RotateCcw size={13} />
        <span>Undo</span>
      </button>
    </div>
  );
}

export default function AdminDataTable<T>({
  columns,
  rows,
  getRowKey,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
  stickyHeader = false,
}: AdminDataTableProps<T>) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead
            className={`border-b border-slate-200 bg-slate-100 ${
              stickyHeader ? "sticky top-0 z-10" : ""
            }`}
          >
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap ${alignClass(
                    col.align
                  )} ${col.widthClass || ""}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {loading ? (
              Array.from({ length: 8 }).map((_, rIdx) => (
                <tr key={rIdx} className="bg-white">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2.5">
                      <div className="h-3.5 w-full max-w-[160px] rounded bg-slate-200 animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <div className="mx-auto max-w-sm space-y-1">
                    <p className="text-base font-semibold text-slate-900 font-sans">
                      {emptyTitle}
                    </p>
                    <p className="text-sm text-slate-600 font-sans">
                      {emptyDescription}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row, rowIndex)}
                  className="bg-white transition-colors hover:bg-slate-50"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 py-2 align-middle text-slate-900 ${alignClass(
                        col.align
                      )} ${col.widthClass || ""}`}
                    >
                      {col.render(row, rowIndex)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
