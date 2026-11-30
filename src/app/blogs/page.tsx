import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Eye, Search, Sparkles } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import "@/models/Author";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blogs & Industry Insights | Mildain Trainings",
  description:
    "Explore expert articles, certification guides, career roadmaps, and industry insights across Cyber Security, AI, Cloud Computing, Data Science, and Enterprise Technologies.",
  alternates: {
    canonical: "https://mildaintrainings.com/blogs",
  },
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; subcategory?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const activeCategorySlug = (sp.category || "").trim().toLowerCase();
  const activeSubcategorySlug = (sp.subcategory || "").trim().toLowerCase();
  const searchQuery = (sp.q || "").trim();

  await connectToDatabase();

  const [categories, subcategories] = await Promise.all([
    Category.find({ isActive: { $ne: false } }).select("name slug").sort({ name: 1 }).lean(),
    SubCategory.find({ isActive: { $ne: false } }).select("name slug category").sort({ name: 1 }).lean(),
  ]);

  const filter: Record<string, any> = { status: "published" };

  let matchedCategory: any = null;
  if (activeCategorySlug) {
    matchedCategory = categories.find(
      (c: any) => (c.slug || "").toLowerCase() === activeCategorySlug
    );
    if (matchedCategory) {
      filter.categories = matchedCategory._id;
    }
  }

  let matchedSubcategory: any = null;
  if (activeSubcategorySlug) {
    matchedSubcategory = subcategories.find(
      (s: any) => (s.slug || "").toLowerCase() === activeSubcategorySlug
    );
    if (matchedSubcategory) {
      filter.subcategories = matchedSubcategory._id;
    }
  }

  if (searchQuery) {
    const regex = new RegExp(searchQuery, "i");
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  const blogs = await Blog.find(filter)
    .select(
      "title slug excerpt coverImage coverImageAlt coverImageTitle author categories subcategories publishedAt views readTime isFeatured"
    )
    .populate("author", "name slug image imageAlt designation")
    .populate("categories", "name slug")
    .populate("subcategories", "name slug")
    .sort({ publishedAt: -1 })
    .lean();

  const featuredBlog =
    !activeCategorySlug && !activeSubcategorySlug && !searchQuery
      ? blogs.find((b: any) => b.isFeatured) || blogs[0]
      : null;

  const visibleSubcategories = matchedCategory
    ? subcategories.filter((sub: any) => {
        const subCatId =
          typeof sub.category === "object"
            ? sub.category?._id?.toString()
            : sub.category?.toString();
        return subCatId === matchedCategory._id.toString();
      })
    : [];

  return (
    <main className="min-h-screen bg-background">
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
              className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 mt-6">
            <Link
              href="/blogs"
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                !activeCategorySlug
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-foreground hover:bg-muted"
              }`}
            >
              All Categories
            </Link>
            {categories.map((cat: any) => {
              const isSelected = (cat.slug || "").toLowerCase() === activeCategorySlug;
              return (
                <Link
                  key={cat._id.toString()}
                  href={`/blogs?category=${encodeURIComponent(cat.slug)}`}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-foreground hover:bg-muted"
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
                    ? "bg-foreground text-background"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                All
              </Link>
              {visibleSubcategories.map((sub: any) => {
                const isSubSelected = (sub.slug || "").toLowerCase() === activeSubcategorySlug;
                return (
                  <Link
                    key={sub._id.toString()}
                    href={`/blogs?category=${encodeURIComponent(activeCategorySlug)}&subcategory=${encodeURIComponent(sub.slug)}`}
                    className={`px-3 py-1 rounded-md text-xs font-medium ${
                      isSubSelected
                        ? "bg-foreground text-background"
                        : "bg-card border border-border text-muted-foreground hover:text-foreground"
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {featuredBlog && (
          <section className="bg-card border border-border rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm">
            <Link
              href={`/blogs/${featuredBlog.slug}`}
              className="block aspect-[16/10] lg:aspect-auto bg-muted overflow-hidden"
            >
              {featuredBlog.coverImage ? (
                <img
                  src={featuredBlog.coverImage}
                  alt={featuredBlog.coverImageAlt || featuredBlog.title}
                  title={featuredBlog.coverImageTitle || featuredBlog.title}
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
                <Link href={`/blogs/${featuredBlog.slug}`} className="hover:text-primary">
                  {featuredBlog.title}
                </Link>
              </h2>

              {featuredBlog.excerpt && (
                <p className="text-muted-foreground text-sm sm:text-base mb-6 line-clamp-3">
                  {featuredBlog.excerpt}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border text-xs text-muted-foreground">
                {featuredBlog.author && (
                  <Link
                    href={`/blogs/author/${featuredBlog.author.slug}`}
                    className="flex items-center gap-2.5 text-foreground font-semibold hover:text-primary"
                  >
                    {featuredBlog.author.image && (
                      <img
                        src={featuredBlog.author.image}
                        alt={featuredBlog.author.imageAlt || featuredBlog.author.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    )}
                    <span>{featuredBlog.author.name}</span>
                  </Link>
                )}

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(featuredBlog.publishedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye size={14} />
                    {featuredBlog.views || 0} views
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {blogs.length === 0 ? (
          <div className="text-center py-16 bg-card border border-border rounded-xl">
            <h3 className="text-lg font-semibold mb-1">No blogs found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try selecting a different category or clearing your search filter.
            </p>
            <Link
              href="/blogs"
              className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
            >
              View All Blogs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog: any) => (
              <article
                key={blog._id.toString()}
                className="bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <Link
                  href={`/blogs/${blog.slug}`}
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
                          key={cat._id.toString()}
                          href={`/blogs?category=${cat.slug}`}
                          className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary"
                        >
                          {cat.name}
                        </Link>
                      ))}
                  </div>

                  <h3 className="text-lg font-bold text-foreground line-clamp-2 mb-2">
                    <Link
                      href={`/blogs/${blog.slug}`}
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
                        href={`/blogs/author/${blog.author.slug}`}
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
                        {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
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
    </main>
  );
}