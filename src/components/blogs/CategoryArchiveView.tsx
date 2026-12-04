import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronRight, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BlogCategoriesSidebar, { type SidebarCategory } from './BlogCategoriesSidebar';

interface CategoryArchiveViewProps {
  category: { _id: string; name: string; slug: string; description?: string };
  blogs: any[];
  allCategories: SidebarCategory[];
}

export default function CategoryArchiveView({
  category,
  blogs,
  allCategories,
}: CategoryArchiveViewProps) {
  return (
    <div className="w-full bg-slate-50/70">
      <div className="w-full border-b border-slate-200/90 bg-gradient-to-r from-white via-slate-50 to-emerald-50/40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 mb-2">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight size={14} className="text-slate-400" />
              <Link href="/blogs" className="hover:text-primary transition-colors">
                Blog
              </Link>
              <ChevronRight size={14} className="text-slate-400" />
              <span className="text-slate-900 font-semibold">{category.name}</span>
            </nav>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {category.name}
              </h1>
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs sm:text-sm font-semibold text-primary">
                {blogs.length} {blogs.length === 1 ? 'Blog' : 'Blogs'}
              </span>
            </div>

            {category.description && (
              <p className="text-sm text-slate-600 mt-2 max-w-2xl line-clamp-2">
                {category.description}
              </p>
            )}
          </div>

          <Button asChild size="default" className="text-sm sm:text-base self-start md:self-auto shrink-0">
            <Link href="/courses">
              <span>Become a Certified Professional</span>
              <ArrowRight size={17} />
            </Link>
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            {blogs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 mb-2">
                  No blogs published in {category.name} yet
                </h2>
                <p className="text-sm text-slate-600 mb-6">
                  Explore articles from other categories or return to all blogs.
                </p>
                <Button asChild size="sm">
                  <Link href="/blogs">Explore All Blogs</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {blogs.map((blog: any) => (
                  <Link
                    key={String(blog._id)}
                    href={`/blogs/${encodeURIComponent(blog.slug)}`}
                    className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg cursor-pointer"
                  >
                    <div className="block aspect-[16/9] bg-slate-100 overflow-hidden">
                      {blog.coverImage ? (
                        <img
                          src={blog.coverImage}
                          alt={blog.coverImageAlt || blog.title}
                          title={blog.coverImageTitle || blog.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                          Mildain Trainings
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h2 className="text-lg font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                        {blog.title}
                      </h2>

                      {blog.excerpt && (
                        <p className="text-sm font-normal text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                          {blog.excerpt}
                        </p>
                      )}

                      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        {blog.author ? (
                          <div className="flex items-center gap-2 font-semibold text-slate-800 truncate max-w-[150px]">
                            {blog.author.image && (
                              <img
                                src={blog.author.image}
                                alt={blog.author.imageAlt || blog.author.name}
                                className="w-6 h-6 rounded-full object-cover shrink-0"
                              />
                            )}
                            <span className="truncate">{blog.author.name}</span>
                          </div>
                        ) : (
                          <span className="font-medium text-slate-700">Mildain Team</span>
                        )}

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={13} className="text-primary" />
                            {new Date(blog.publishedAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye size={13} className="text-primary" />
                            {blog.views || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <BlogCategoriesSidebar
              categories={allCategories}
              activeCategorySlug={category.slug}
            />
          </div>
        </div>
      </div>
    </div>
  );
}