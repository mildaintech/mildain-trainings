import Link from "next/link";
import mongoose from "mongoose";
import { Calendar, Eye, ArrowRight } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import "@/models/Author";

interface CategoryBlogsSectionProps {
  categoryId?: string;
  categorySlug?: string;
  categoryName?: string;
  subcategoryId?: string;
  subcategorySlug?: string;
  homeOnly?: boolean;
  limit?: number;
  title?: string;
  subtitle?: string;
}

export default async function CategoryBlogsSection({
  categoryId,
  categorySlug,
  categoryName,
  subcategoryId,
  subcategorySlug,
  homeOnly = false,
  limit = 6,
  title,
  subtitle,
}: CategoryBlogsSectionProps) {
  await connectToDatabase();

  const filter: Record<string, any> = { status: "published" };

  if (homeOnly) {
    filter.showOnHome = true;
  } else if (subcategoryId || subcategorySlug) {
    let subDoc: any = null;
    if (subcategoryId && mongoose.Types.ObjectId.isValid(subcategoryId)) {
      subDoc = await SubCategory.findById(subcategoryId).lean();
    } else if (subcategorySlug) {
      subDoc = await SubCategory.findOne({ slug: subcategorySlug.toLowerCase() }).lean();
    }
    if (!subDoc) return null;
    filter.$or = [
      { subcategories: subDoc._id },
      ...(subDoc.parentCategory ? [{ categories: subDoc.parentCategory }] : []),
    ];
  } else if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
    filter.categories = categoryId;
  } else if (categorySlug || categoryName) {
    const catDoc = await Category.findOne({
      $or: [
        ...(categorySlug ? [{ slug: categorySlug.toLowerCase() }] : []),
        ...(categoryName ? [{ name: new RegExp(`^${categoryName}$`, "i") }] : []),
      ],
    }).lean();

    if (!catDoc) return null;
    filter.categories = (catDoc as any)._id;
  } else {
    return null;
  }

  const sortRule: Record<string, 1 | -1> = homeOnly
    ? { homeOrder: 1, publishedAt: -1 }
    : { publishedAt: -1 };

  const blogs = await Blog.find(filter)
    .select("title slug excerpt coverImage coverImageAlt coverImageTitle author categories publishedAt views readTime")
    .populate("author", "name slug image imageAlt")
    .populate("categories", "name slug")
    .sort(sortRule)
    .limit(limit)
    .lean();

  if (!blogs || blogs.length === 0) {
    return null;
  }

  const heading =
    title ||
    (homeOnly
      ? "Latest Insights & Articles"
      : categoryName
        ? `${categoryName} Insights & Guides`
        : "Related Articles & Guides");

  const viewAllHref = categorySlug
    ? `/blogs?category=${encodeURIComponent(categorySlug)}`
    : "/blogs";

  return (
    <section className="py-14 bg-secondary/5 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{heading}</h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>Explore All Blogs</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog: any) => (
            <article
              key={blog._id.toString()}
              className="bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <Link href={`/blogs/${blog.slug}`} className="block overflow-hidden aspect-[16/9] bg-muted">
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
                {Array.isArray(blog.categories) && blog.categories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {blog.categories.slice(0, 2).map((cat: any) => (
                      <Link
                        key={cat._id.toString()}
                        href={`/blogs?category=${cat.slug}`}
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}

                <h3 className="text-lg font-bold text-foreground line-clamp-2 mb-2">
                  <Link href={`/blogs/${blog.slug}`} className="hover:text-primary transition-colors">
                    {blog.title}
                  </Link>
                </h3>

                {blog.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {blog.excerpt}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  {blog.author ? (
                    <Link
                      href={`/blogs/author/${blog.author.slug}`}
                      className="font-medium text-foreground hover:text-primary truncate max-w-[140px]"
                    >
                      {blog.author.name}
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
      </div>
    </section>
  );
}