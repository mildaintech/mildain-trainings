import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronRight, Eye, Star, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BlogCategoriesSidebar, { type SidebarCategory } from './BlogCategoriesSidebar';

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
    <div className="w-full bg-slate-50/70">
      <div className="w-full border-b border-slate-200/90 bg-gradient-to-r from-white via-slate-50 to-emerald-50/40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 mb-2">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight size={14} className="text-slate-400" />
              <Link href="/blogs" className="hover:text-primary transition-colors">
                Blog
              </Link>
              {primaryCategory && (
                <>
                  <ChevronRight size={14} className="text-slate-400" />
                  <Link
                    href={`/blogs/category/${encodeURIComponent(primaryCategory.slug)}`}
                    className="text-slate-800 font-semibold hover:text-primary transition-colors"
                  >
                    {primaryCategory.name}
                  </Link>
                </>
              )}
            </nav>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {primaryCategory ? primaryCategory.name : 'Mildain Blog'}
              </h2>
              {categoryBlogCount > 0 && (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {categoryBlogCount} {categoryBlogCount === 1 ? 'Blog' : 'Blogs'}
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <header className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm">
              <div className="h-1.5 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-6 bg-btn-gradient" />

              {primaryCategory && (
                <Link
                  href={`/blogs/category/${encodeURIComponent(primaryCategory.slug)}`}
                  className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors mb-4"
                >
                  {primaryCategory.name}
                </Link>
              )}

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight mb-4">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={15} className="fill-amber-400 text-amber-500" />
                    ))}
                  </div>
                  <span className="font-bold text-slate-900">4.9</span>
                  <span className="text-slate-500">out of 5</span>
                </div>

                <span className="text-slate-300">|</span>

                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-600">
                  <Calendar size={14} className="text-primary" />
                  Updated {formattedDate}
                </span>

                <span className="text-slate-300">|</span>

                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-800">
                  <Eye size={14} className="text-primary" />
                  {formattedViews} Views
                </span>

                {blog.readTime && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-600">
                      <Clock size={14} className="text-primary" />
                      {blog.readTime}
                    </span>
                  </>
                )}
              </div>
            </header>

            <article className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-9 shadow-sm space-y-6">
              {blog.excerpt && (
                <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed border-l-4 border-primary/60 bg-slate-50/90 px-4 py-3 rounded-r-lg">
                  {blog.excerpt}
                </p>
              )}

              {blog.coverImage && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={blog.coverImage}
                    alt={blog.coverImageAlt || blog.title}
                    title={blog.coverImageTitle || blog.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              <div
                className="blog-rich-content text-slate-700 break-words [&_h1]:!text-2xl sm:[&_h1]:!text-3xl [&_h1]:!font-extrabold [&_h1]:!text-slate-900 [&_h1]:!mt-9 [&_h1]:!mb-4 [&_h1]:!leading-snug [&_h2]:!text-xl sm:[&_h2]:!text-[25px] [&_h2]:!font-extrabold [&_h2]:!text-slate-900 [&_h2]:!mt-9 [&_h2]:!mb-3.5 [&_h2]:!leading-snug [&_h3]:!text-lg sm:[&_h3]:!text-[20px] [&_h3]:!font-bold [&_h3]:!text-slate-900 [&_h3]:!mt-7 [&_h3]:!mb-2.5 [&_h3]:!leading-snug [&_h4]:!text-base sm:[&_h4]:!text-[18px] [&_h4]:!font-bold [&_h4]:!text-slate-800 [&_h4]:!mt-6 [&_h4]:!mb-2 [&_p]:!text-[15.5px] sm:[&_p]:!text-[16.5px] [&_p]:!font-normal [&_p]:!leading-[1.8] [&_p]:!text-slate-700 [&_p]:!mb-4 [&_p_span]:!text-[15.5px] sm:[&_p_span]:!text-[16.5px] [&_p_span]:!font-normal [&_strong]:!font-bold [&_strong]:!text-slate-900 [&_ul]:!list-disc [&_ul]:!pl-6 [&_ul]:!mb-5 [&_ul]:!space-y-2 [&_ul]:marker:!text-primary [&_ol]:!list-decimal [&_ol]:!pl-6 [&_ol]:!mb-5 [&_ol]:!space-y-2 [&_ol]:marker:!font-semibold [&_ol]:marker:!text-primary [&_li]:!text-[15.5px] sm:[&_li]:!text-[16.5px] [&_li]:!font-normal [&_li]:!leading-[1.75] [&_li]:!text-slate-700 [&_a]:!text-primary [&_a]:!font-semibold [&_a]:!underline [&_blockquote]:!border-l-4 [&_blockquote]:!border-primary [&_blockquote]:!bg-primary/5 [&_blockquote]:!px-5 [&_blockquote]:!py-3.5 [&_blockquote]:!my-6 [&_blockquote]:!rounded-r-xl [&_blockquote]:!italic [&_img]:!rounded-xl [&_img]:!my-6 [&_img]:!border [&_img]:!border-slate-200 [&_table]:!w-full [&_table]:!border-collapse [&_table]:!my-6 [&_th]:!border [&_th]:!border-slate-200 [&_th]:!bg-slate-100 [&_th]:!p-3 [&_th]:!text-left [&_th]:!font-bold [&_th]:!text-slate-900 [&_td]:!border [&_td]:!border-slate-200 [&_td]:!p-3 [&_td]:!text-slate-700"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                    Tags:
                  </span>
                  {blog.tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>

            {blog.author && (
              <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-white to-slate-50 p-6 sm:p-8 shadow-sm">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-primary mb-4">
                  About The Author
                </span>

                <div className="flex flex-col sm:flex-row items-start gap-5">
                  {blog.author.image ? (
                    <img
                      src={blog.author.image}
                      alt={blog.author.imageAlt || blog.author.name}
                      title={blog.author.imageTitle || blog.author.name}
                      className="h-20 w-20 rounded-full object-cover border-2 border-primary/20 shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-btn-gradient text-primary-foreground text-2xl font-bold shadow-xs">
                      {blog.author.name?.charAt(0) || 'M'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/author/${encodeURIComponent(blog.author.slug)}`}
                      className="text-lg sm:text-xl font-extrabold text-slate-900 hover:text-primary transition-colors"
                    >
                      {blog.author.name}
                    </Link>

                    {blog.author.designation && (
                      <p className="text-xs sm:text-sm font-semibold text-primary mt-0.5">
                        {blog.author.designation}
                      </p>
                    )}

                    {blog.author.description && (
                      <p className="text-sm sm:text-[15px] font-normal text-slate-600 mt-2 leading-relaxed">
                        {blog.author.description}
                      </p>
                    )}

                    <div className="mt-5">
                      <Button asChild size="sm" className="text-sm">
                        <Link
                          href={
                            primaryCategory
                              ? `/blogs/category/${encodeURIComponent(primaryCategory.slug)}`
                              : '/blogs'
                          }
                        >
                          See More Blogs
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {relatedBlogs.length > 0 && (
              <section className="pt-2">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Related Blogs
                  </h2>
                  {primaryCategory && (
                    <Link
                      href={`/blogs/category/${encodeURIComponent(primaryCategory.slug)}`}
                      className="text-sm font-bold text-primary hover:underline"
                    >
                      View All
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {relatedBlogs.map((item: any) => (
                    <Link
                      key={String(item._id)}
                      href={`/blogs/${encodeURIComponent(item.slug)}`}
                      className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg cursor-pointer"
                    >
                      <div className="block aspect-[16/9] bg-slate-100 overflow-hidden">
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt={item.coverImageAlt || item.title}
                            title={item.coverImageTitle || item.title}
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
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>

                        {item.excerpt && (
                          <p className="text-sm font-normal text-slate-600 line-clamp-2 mb-4">
                            {item.excerpt}
                          </p>
                        )}

                        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={13} className="text-primary" />
                            {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye size={13} className="text-primary" />
                            {item.views || 0}
                          </span>
                        </div>
                      </div>
                    </Link>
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