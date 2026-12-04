'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronUp, ChevronDown, FolderOpen } from 'lucide-react';

export interface SidebarCategory {
  _id: string;
  name: string;
  slug: string;
}

export default function BlogCategoriesSidebar({
  categories,
  activeCategorySlug,
}: {
  categories: SidebarCategory[];
  activeCategorySlug?: string;
}) {
  const [isOpen, setIsOpen] = useState(true);

  if (!categories || categories.length === 0) return null;

  return (
    <aside className="sticky top-24 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm overflow-hidden">
      <div className="h-1.5 -mx-6 -mt-6 mb-5 bg-btn-gradient" />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FolderOpen size={17} />
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
            Blog Categories
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle categories"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 shadow-2xs transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary"
        >
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-2.5 max-h-[calc(100vh-12rem)] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isActive =
              activeCategorySlug &&
              cat.slug.toLowerCase() === activeCategorySlug.toLowerCase();

            return (
              <Link
                key={cat._id}
                href={`/blogs/category/${encodeURIComponent(cat.slug)}`}
                className={`group relative overflow-hidden rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-300 block cursor-pointer before:content-[''] before:absolute before:top-0 before:-left-full before:w-1/2 before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent before:skew-x-[-25deg] before:transition-all before:duration-700 hover:before:left-full ${
                  isActive
                    ? 'border-primary bg-btn-gradient text-primary-foreground shadow-sm shadow-primary/25'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-primary hover:bg-primary/5 hover:text-primary'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      )}
    </aside>
  );
}