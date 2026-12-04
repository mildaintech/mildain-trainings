import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronRight, Eye, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BlogCategoriesSidebar, { type SidebarCategory } from './BlogCategoriesSidebar';
import BlogShareBar from './BlogShareBar';

interface BlogDetailViewProps {
  blog: any;
  primaryCategory: { _id: string; name: string; slug: string } | null;
  categoryBlogCount: number;
  allCategories: SidebarCategory[];
  relatedBlogs: any[];
}

export default function BlogDetailView({
  blog,
  primaryCategory,
  categoryBlogCount,
  allCategories,
  relatedBlogs,
}: BlogDetailViewProps) {
  const formattedDate = new Date(blog.updatedAt || blog.publishedAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const formattedViews =
    typeof blog.views === 'number' && blog.views >= 1000
      ? `${(blog.views / 1000).toFixed(1)}K`
      : String(blog.views || 0);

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
              {primaryCategory && (
                <>
                  <ChevronRight size={14} />
                  <Link
                    href={`/blogs/${encodeURIComponent(primaryCategory.slug)}`}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    {primaryCategory.name}
                  </Link>
                </>
              )}
            </nav>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                {primaryCategory ? primaryCategory.name : 'Mildain Blog'}
              </h2>
              {categoryBlogCount > 0 && (
                <span className="text-sm font-medium text-muted-foreground">
                  ({categoryBlogCount} {categoryBlogCount === 1 ? 'Blog' : 'Blogs'})
                </span>
              )}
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
          <div className="lg:col-span-8 space-y-8">
            <article className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground leading-tight mb-4">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm mb-3">
                <div className="flex items-center gap-1 text-primary">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={16} className="fill-primary text-primary" />
                  ))}
                </div>
                <span className="font-semibold text-foreground">4.9 out of 5</span>
                {blog.readTime && (
                  <span className="text-muted-foreground">• {blog.readTime}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground mb-6">
                <span>Last updated on {formattedDate}</span>
                <span className="italic font-medium text-foreground">{formattedViews} Views</span>
              </div>

              {blog.author && (
                <div className="flex flex-col sm:flex-row items-start gap-4 pt-2">
                  {blog.author.image ? (
                    <img
                      src={blog.author.image}
                      alt={blog.author.imageAlt || blog.author.name}
                      title={blog.author.imageTitle || blog.author.name}
                      className="h-16 w-16 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-lg font-bold">
                      {blog.author.name?.charAt(0) || 'M'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/author/${encodeURIComponent(blog.author.slug)}`}
                      className="text-base sm:text-lg font-bold text-foreground hover:text-primary transition-colors"
                    >
                      {blog.author.name}
                    </Link>

                    {blog.author.designation && (
                      <p className="text-xs font-medium text-primary mt-0.5">
                        {blog.author.designation}
                      </p>
                    )}

                    {blog.author.description && (
                      <p className="text-sm text-muted-foreground mt-1.5 line-clamp-3 leading-relaxed">
                        {blog.author.description}
                      </p>
                    )}

                    <div className="mt-4">
                      <Button asChild size="sm" className="text-sm">
                        <Link
                          href={
                            primaryCategory
                              ? `/blogs/${encodeURIComponent(primaryCategory.slug)}`
                              : '/blogs'
                          }
                        >
                          See More Blogs
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <BlogShareBar title={blog.title} slug={blog.slug} />
            </article>

            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
              {blog.excerpt && (
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                  {blog.excerpt}
                </p>
              )}

              {blog.coverImage && (
                <div className="overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={blog.coverImage}
                    alt={blog.coverImageAlt || blog.title}
                    title={blog.coverImageTitle || blog.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              <div
                className="text-foreground text-base leading-relaxed space-y-4 break-words [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_p]:text-foreground/90 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:marker:text-primary [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_li]:mb-2 [&_a]:text-primary [&_a]:font-medium [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:bg-primary/5 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:rounded-r-lg [&_img]:rounded-xl [&_img]:my-6 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:p-3 [&_td]:border [&_td]:border-border [&_td]:p-3"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
                    Tags:
                  </span>
                  {blog.tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {relatedBlogs.length > 0 && (
              <section className="pt-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Related Blogs
                  </h2>
                  {primaryCategory && (
                    <Link
                      href={`/blogs/${encodeURIComponent(primaryCategory.slug)}`}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      View All
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {relatedBlogs.map((item: any) => (
                    <article
                      key={String(item._id)}
                      className="bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                    >
                      <Link
                        href={`/blogs/${encodeURIComponent(item.slug)}`}
                        className="block aspect-[16/9] bg-muted overflow-hidden"
                      >
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt={item.coverImageAlt || item.title}
                            title={item.coverImageTitle || item.title}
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
                        <h3 className="text-base sm:text-lg font-bold text-foreground line-clamp-2 mb-2">
                          <Link
                            href={`/blogs/${encodeURIComponent(item.slug)}`}
                            className="hover:text-primary transition-colors"
                          >
                            {item.title}
                          </Link>
                        </h3>

                        {item.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {item.excerpt}
                          </p>
                        )}

                        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={13} />
                            {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye size={13} />
                            {item.views || 0}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-4">
            <BlogCategoriesSidebar
              categories={allCategories}
              activeCategorySlug={primaryCategory?.slug}
            />
          </div>
        </div>
      </div>
    </div>
  );
}