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
    <div className="w-full bg-background">
      <div className="w-full border-b border-border bg-card shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground mb-2">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight size={14} />
              <Link href="/blogs" className="hover:text-primary transition-colors">
                Blog
              </Link>
              <ChevronRight size={14} />
              <span className="text-foreground">{category.name}</span>
            </nav>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {category.name}
              </h1>
              <span className="text-sm font-medium text-muted-foreground">
                ({blogs.length} {blogs.length === 1 ? 'Blog' : 'Blogs'})
              </span>
            </div>
          </div>

          <Button asChild size="default" className="text-sm sm:text-base self-start md:self-auto">
            <Link href="/courses">
              <span>Become a Certified Professional</span>
              <ArrowRight size={17} />
            </Link>
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            {blogs.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center">
                <h2 className="text-lg font-bold text-foreground mb-2">
                  No blogs published in {category.name} yet
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Explore articles from other categories or return to all blogs.
                </p>
                <Button asChild size="sm">
                  <Link href="/blogs">Explore All Blogs</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                      <h2 className="text-lg font-bold text-foreground line-clamp-2 mb-2">
                        <Link
                          href={`/blogs/${encodeURIComponent(blog.slug)}`}
                          className="hover:text-primary transition-colors"
                        >
                          {blog.title}
                        </Link>
                      </h2>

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