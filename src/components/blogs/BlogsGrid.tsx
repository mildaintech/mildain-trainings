import React from 'react';
import Link from 'next/link';
import { Calendar, Eye } from 'lucide-react';

export default function BlogsGrid({ blogs }: { blogs: any[] }) {
  if (!blogs || blogs.length === 0) {
    return (
      <div className="text-center py-16 bg-card border border-border rounded-xl">
        <h3 className="text-lg font-semibold mb-1">No blogs found</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Try clearing your search filter or explore another category.
        </p>
        <Link
          href="/blogs"
          className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
        >
          View All Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {blogs.map((blog: any) => (
        <article
          key={String(blog._id)}
          className="bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
        >
          <Link
            href={`/blogs/${encodeURIComponent(blog.slug)}`}
            className="block aspect-[16/9] bg-muted overflow-hidden"
          >
            {blog.coverImage ? (
              <img
                src={blog.coverImage}
                alt={blog.coverImageAlt || blog.title}
                title={blog.coverImageTitle || blog.title}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                Mildain Trainings
              </div>
            )}
          </Link>

          <div className="p-5 flex-1 flex flex-col">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {Array.isArray(blog.categories) &&
                blog.categories.map((cat: any) => (
                  <Link
                    key={String(cat._id)}
                    href={`/blogs/${encodeURIComponent(cat.slug)}`}
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
            </div>

            <h3 className="text-lg font-bold text-foreground line-clamp-2 mb-2">
              <Link
                href={`/blogs/${encodeURIComponent(blog.slug)}`}
                className="hover:text-primary transition-colors"
              >
                {blog.title}
              </Link>
            </h3>

            {blog.excerpt && (
              <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                {blog.excerpt}
              </p>
            )}

            <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              {blog.author ? (
                <Link
                  href={`/author/${encodeURIComponent(blog.author.slug)}`}
                  className="flex items-center gap-2 font-medium text-foreground hover:text-primary truncate max-w-[150px]"
                >
                  {blog.author.image && (
                    <img
                      src={blog.author.image}
                      alt={blog.author.imageAlt || blog.author.name}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                  )}
                  <span className="truncate">{blog.author.name}</span>
                </Link>
              ) : (
                <span>Mildain Team</span>
              )}

              <div className="flex items-center gap-3 shrink-0">
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} />
                  {new Date(blog.publishedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye size={13} />
                  {blog.views || 0}
                </span>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}