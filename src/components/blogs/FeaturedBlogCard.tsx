import React from 'react';
import Link from 'next/link';
import { Calendar, Eye, Sparkles, ArrowRight } from 'lucide-react';

export default function FeaturedBlogCard({ blog }: { blog: any }) {
  if (!blog) return null;

  return (
    <Link
      href={`/blogs/${encodeURIComponent(blog.slug)}`}
      className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl cursor-pointer"
    >
      <div className="block aspect-[16/10] lg:aspect-auto bg-slate-100 overflow-hidden">
        {blog.coverImage ? (
          <img
            src={blog.coverImage}
            alt={blog.coverImageAlt || blog.title}
            title={blog.coverImageTitle || blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full min-h-[260px] flex items-center justify-center text-slate-400">
            Featured Article
          </div>
        )}
      </div>

      <div className="p-6 sm:p-10 flex flex-col justify-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
          <Sparkles size={14} />
          <span>Featured Article</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 group-hover:text-primary transition-colors">
          {blog.title}
        </h2>

        {blog.excerpt && (
          <p className="text-slate-600 text-sm sm:text-base font-normal mb-6 line-clamp-3 leading-relaxed">
            {blog.excerpt}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
          {blog.author && (
            <div className="flex items-center gap-2.5 text-slate-800 font-semibold">
              {blog.author.image && (
                <img
                  src={blog.author.image}
                  alt={blog.author.imageAlt || blog.author.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <span>{blog.author.name}</span>
            </div>
          )}

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Calendar size={14} className="text-primary" />
              {new Date(blog.publishedAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye size={14} className="text-primary" />
              {blog.views || 0} views
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-primary">
              Read <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}