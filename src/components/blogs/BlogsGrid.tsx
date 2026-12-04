import React from 'react';
import Link from 'next/link';
import { Calendar, Eye } from 'lucide-react';

export default function BlogsGrid({ blogs }: { blogs: any[] }) {
  if (!blogs || blogs.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-xs">
        <h3 className="text-lg font-bold text-slate-900 mb-1">No blogs found</h3>
        <p className="text-sm text-slate-600 mb-4">
          Try clearing your search filter or explore another category.
        </p>
        <Link
          href="/blogs"
          className="inline-block px-5 py-2.5 bg-btn-gradient text-primary-foreground rounded-lg text-sm font-semibold shadow-sm"
        >
          View All Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {Array.isArray(blog.categories) &&
                blog.categories.map((cat: any) => (
                  <span
                    key={String(cat._id)}
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary"
                  >
                    {cat.name}
                  </span>
                ))}
            </div>

            <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-primary transition-colors">
              {blog.title}
            </h3>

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
  );
}