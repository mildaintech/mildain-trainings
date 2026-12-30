import Link from "next/link";
import mongoose from "mongoose";
import { Calendar, Eye, ArrowRight } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import AutoScrollBlogsSection from "@/components/courses/AutoScrollBlogsSection";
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

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toCategorySlug(value?: string): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
  let resolvedCategorySlug = toCategorySlug(categorySlug);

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
        ...(categorySlug ? [{ slug: toCategorySlug(categorySlug) || categorySlug.toLowerCase() }] : []),
        ...(categoryName
          ? [{ name: new RegExp(`^${escapeRegex(categoryName.trim())}$`, "i") }]
          : []),
      ],
    }).lean();

    if (!catDoc) return null;
    resolvedCategorySlug = toCategorySlug((catDoc as any).slug || categorySlug || categoryName);
    filter.categories = (catDoc as any)._id;
  } else {
    return null;
  }

  const sortRule: Record<string, 1 | -1> = homeOnly
    ? { homeOrder: 1, publishedAt: -1 }
    : { publishedAt: -1 };

  const blogs = await Blog.find(filter)
    .select(
      "title slug excerpt coverImage coverImageAlt coverImageTitle author categories publishedAt views readTime"
    )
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

  const normalizedCatSlug = resolvedCategorySlug || toCategorySlug(categoryName);
  const viewAllHref = normalizedCatSlug
    ? `/blogs/blogs/category/${encodeURIComponent(normalizedCatSlug)}`
    : "/blogs";

  return (
    <section className="py-14 bg-slate-50/70 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {heading}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                {subtitle}
              </p>
            )}
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <span>Explore All Blogs</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <AutoScrollBlogsSection>
          {blogs.map((blog: any) => {
            const dateValue = blog.publishedAt || blog.createdAt;
            const formattedDate = dateValue
              ? new Date(dateValue).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "";

            return (
              <Link
                key={blog._id.toString()}
                href={`/blogs/${encodeURIComponent(blog.slug)}`}
                className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg cursor-pointer"
              >
                <div className="block overflow-hidden aspect-[16/9] bg-slate-100">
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
                  {Array.isArray(blog.categories) && blog.categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {blog.categories.slice(0, 2).map((cat: any) => (
                        <span
                          key={cat._id.toString()}
                          className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary"
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                    {blog.title}
                  </h3>

                  {blog.excerpt && (
                    <p className="text-sm font-normal text-slate-600 line-clamp-2 mb-4">
                      {blog.excerpt}
                    </p>
                  )}

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    {blog.author ? (
                      <span className="font-semibold text-slate-800 truncate max-w-[140px]">
                        {blog.author.name}
                      </span>
                    ) : (
                      <span>Mildain Team</span>
                    )}

                    <div className="flex items-center gap-3 shrink-0">
                      {formattedDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-primary" />
                          {formattedDate}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Eye size={13} className="text-primary" />
                        {blog.views || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </AutoScrollBlogsSection>
      </div>
    </section>
  );
}
