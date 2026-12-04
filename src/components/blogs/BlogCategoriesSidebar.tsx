'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronUp, ChevronDown } from 'lucide-react';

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
    <aside className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-foreground tracking-tight">
          Blog Categories
        </h3>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle categories"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-colors hover:border-primary hover:text-primary"
        >
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isOpen && (
        <div className="flex flex-col gap-3">
          {categories.map((cat) => {
            const isActive =
              activeCategorySlug &&
              cat.slug.toLowerCase() === activeCategorySlug.toLowerCase();

            return (
              <Link
                key={cat._id}
                href={`/blogs/${encodeURIComponent(cat.slug)}`}
                className={`group relative overflow-hidden rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-300 before:content-[''] before:absolute before:top-0 before:-left-full before:w-1/2 before:h-full before:bg-gradient-to-r before:from-transparent before:via-primary/15 before:to-transparent before:skew-x-[-25deg] before:transition-all before:duration-700 hover:before:left-full ${
                  isActive
                    ? 'border-primary bg-btn-gradient text-primary-foreground font-semibold shadow-sm'
                    : 'border-primary/40 bg-background text-foreground hover:border-primary hover:bg-primary/5 hover:text-primary'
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