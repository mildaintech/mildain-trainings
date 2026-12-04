import React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

interface BlogsHeroFilterProps {
  categories: any[];
  visibleSubcategories: any[];
  activeCategorySlug: string;
  activeSubcategorySlug: string;
  searchQuery: string;
}

export default function BlogsHeroFilter({
  categories,
  visibleSubcategories,
  activeCategorySlug,
  activeSubcategorySlug,
  searchQuery,
}: BlogsHeroFilterProps) {
  return (
    <section className="bg-secondary/10 border-b border-border py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Mildain Trainings Knowledge Hub & Blogs
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            Practical certification guides, career roadmaps, and expert insights across every technology domain.
          </p>
        </div>

        <form action="/blogs" method="GET" className="max-w-xl flex gap-2">
          {activeCategorySlug && (
            <input type="hidden" name="category" value={activeCategorySlug} />
          )}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search articles, topics, certifications..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-6">
          <Link
            href="/blogs"
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              !activeCategorySlug
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-foreground hover:bg-muted'
            }`}
          >
            All Categories
          </Link>
          {categories.map((cat: any) => {
            const isSelected = (cat.slug || '').toLowerCase() === activeCategorySlug;
            return (
              <Link
                key={String(cat._id)}
                href={`/blogs?category=${encodeURIComponent(cat.slug)}`}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border text-foreground hover:bg-muted'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>

        {visibleSubcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-border/60">
            <span className="text-xs font-semibold text-muted-foreground mr-1">
              Subcategories:
            </span>
            <Link
              href={`/blogs?category=${encodeURIComponent(activeCategorySlug)}`}
              className={`px-3 py-1 rounded-md text-xs font-medium ${
                !activeSubcategorySlug
                  ? 'bg-foreground text-background'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </Link>
            {visibleSubcategories.map((sub: any) => {
              const isSubSelected = (sub.slug || '').toLowerCase() === activeSubcategorySlug;
              return (
                <Link
                  key={String(sub._id)}
                  href={`/blogs?category=${encodeURIComponent(activeCategorySlug)}&subcategory=${encodeURIComponent(sub.slug)}`}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    isSubSelected
                      ? 'bg-foreground text-background'
                      : 'bg-card border border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}