import React from 'react';
import Link from 'next/link';
import { Calendar, Eye, Sparkles } from 'lucide-react';

export default function FeaturedBlogCard({ blog }: { blog: any }) {
  if (!blog) return null;

  return (
    <section className="bg-card border border-border rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm">
      <Link
        href={`/blogs/${encodeURIComponent(blog.slug)}`}
        className="block aspect-[16/10] lg:aspect-auto bg-muted overflow-hidden"
      >
        {blog.coverImage ? (
          <img
            src={blog.coverImage}
            alt={blog.coverImageAlt || blog.title}
            title={blog.coverImageTitle || blog.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full min-h-[260px] flex items-center justify-center text-muted-foreground">
            Featured Article
          </div>
        )}
      </Link>

      <div className="p-6 sm:p-10 flex flex-col justify-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
          <Sparkles size={14} />
          <span>Featured Article</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
          <Link href={`/blogs/${encodeURIComponent(blog.slug)}`} className="hover:text-primary">
            {blog.title}
          </Link>
        </h2>

        {blog.excerpt && (
          <p className="text-muted-foreground text-sm sm:text-base mb-6 line-clamp-3">
            {blog.excerpt}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border text-xs text-muted-foreground">
          {blog.author && (
            <Link
              href={`/author/${encodeURIComponent(blog.author.slug)}`}
              className="flex items-center gap-2.5 text-foreground font-semibold hover:text-primary"
            >
              {blog.author.image && (
                <img
                  src={blog.author.image}
                  alt={blog.author.imageAlt || blog.author.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <span>{blog.author.name}</span>
            </Link>
          )}

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Calendar size={14} />
              {new Date(blog.publishedAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye size={14} />
              {blog.views || 0} views
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}