import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, Eye, ChevronRight } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import "@/models/Author";
import "@/models/Category";
import "@/models/SubCategory";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();

  const blog: any = await Blog.findOne({ slug, status: "published" })
    .populate("author", "name")
    .lean();

  if (!blog) {
    return { title: "Blog Not Found | Mildain Trainings" };
  }

  const pageTitle = blog.metaTitle || `${blog.title} | Mildain Trainings`;
  const pageDescription =
    blog.metaDescription ||
    blog.excerpt ||
    `Read ${blog.title} on Mildain Trainings.`;
  const ogImg = blog.ogImage || blog.coverImage || "";
  const canonicalUrl = `https://mildaintrainings.com/blogs/${blog.slug}`;

  return {
    title: pageTitle,
    description: pageDescription,
    keywords: blog.focusKeywords || undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: canonicalUrl,
      type: "article",
      publishedTime: blog.publishedAt ? new Date(blog.publishedAt).toISOString() : undefined,
      authors: blog.author?.name ? [blog.author.name] : undefined,
      images: ogImg
        ? [
            {
              url: ogImg,
              alt: blog.ogImageAlt || blog.coverImageAlt || blog.title,
            },
          ]
        : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectToDatabase();

  const blog: any = await Blog.findOne({ slug, status: "published" })
    .populate("author", "name slug image imageTitle imageAlt designation description")
    .populate("categories", "name slug")
    .populate("subcategories", "name slug")
    .lean();

  if (!blog) {
    notFound();
  }

  const categoryIds = Array.isArray(blog.categories)
    ? blog.categories.map((c: any) => c._id)
    : [];

  const relatedBlogs =
    categoryIds.length > 0
      ? await Blog.find({
          _id: { $ne: blog._id },
          status: "published",
          categories: { $in: categoryIds },
        })
          .select("title slug coverImage coverImageAlt publishedAt views")
          .sort({ publishedAt: -1 })
          .limit(3)
          .lean()
      : [];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.excerpt || blog.title,
    image: blog.ogImage || blog.coverImage || undefined,
    datePublished: new Date(blog.publishedAt).toISOString(),
    dateModified: new Date(blog.updatedAt || blog.publishedAt).toISOString(),
    author: blog.author
      ? {
          "@type": "Person",
          name: blog.author.name,
          url: `https://mildaintrainings.com/blogs/author/${blog.author.slug}`,
        }
      : {
          "@type": "Organization",
          name: "Mildain Trainings",
        },
    publisher: {
      "@type": "Organization",
      name: "Mildain Trainings",
      url: "https://mildaintrainings.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://mildaintrainings.com/blogs/${blog.slug}`,
    },
  };

  const faqSchema =
    Array.isArray(blog.faqs) && blog.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: blog.faqs.map((f: any) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  let parsedCustomSchema: any = null;
  if (blog.customSchema && blog.customSchema.trim()) {
    try {
      parsedCustomSchema = JSON.parse(blog.customSchema);
    } catch {
      parsedCustomSchema = null;
    }
  }

  return (
    <main className="min-h-screen bg-background pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {parsedCustomSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(parsedCustomSchema) }}
        />
      )}

      <div className="bg-secondary/10 border-b border-border py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <ChevronRight size={14} />
            <Link href="/blogs" className="hover:text-primary">
              Blogs
            </Link>
            {blog.categories?.[0] && (
              <>
                <ChevronRight size={14} />
                <Link
                  href={`/blogs?category=${blog.categories[0].slug}`}
                  className="hover:text-primary"
                >
                  {blog.categories[0].name}
                </Link>
              </>
            )}
          </nav>

          <div className="flex flex-wrap gap-2 mb-4">
            {Array.isArray(blog.categories) &&
              blog.categories.map((cat: any) => (
                <Link
                  key={cat._id.toString()}
                  href={`/blogs?category=${cat.slug}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary"
                >
                  {cat.name}
                </Link>
              ))}
            {Array.isArray(blog.subcategories) &&
              blog.subcategories.map((sub: any) => (
                <span
                  key={sub._id.toString()}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-card border border-border text-muted-foreground"
                >
                  {sub.name}
                </span>
              ))}
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-foreground leading-tight mb-5">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            {blog.author && (
              <Link
                href={`/blogs/author/${blog.author.slug}`}
                className="flex items-center gap-3 group"
              >
                {blog.author.image ? (
                  <img
                    src={blog.author.image}
                    alt={blog.author.imageAlt || blog.author.name}
                    title={blog.author.imageTitle || blog.author.name}
                    className="w-11 h-11 rounded-full object-cover border border-border"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">
                    {blog.author.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-foreground group-hover:text-primary">
                    {blog.author.name}
                  </p>
                  {blog.author.designation && (
                    <p className="text-xs text-muted-foreground">{blog.author.designation}</p>
                  )}
                </div>
              </Link>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={15} />
                {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {blog.readTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} />
                  {blog.readTime}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Eye size={15} />
                {blog.views || 0} views
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {blog.coverImage && (
          <figure className="mb-8 rounded-2xl overflow-hidden border border-border bg-muted">
            <img
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              title={blog.coverImageTitle || blog.title}
              className="w-full max-h-[480px] object-cover"
            />
          </figure>
        )}

        <article
          className="prose prose-slate max-w-none text-foreground leading-relaxed text-[16px] [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_a]:text-primary [&_a]:font-medium [&_a]:underline [&_img]:rounded-xl [&_img]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:p-2.5 [&_td]:border [&_td]:border-border [&_td]:p-2.5"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-10 pt-6 border-t border-border">
            <span className="text-xs font-semibold text-muted-foreground">Tags:</span>
            {blog.tags.map((tag: string, index: number) => (
              <span
                key={index}
                className="px-3 py-1 rounded-full bg-muted text-xs font-medium text-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {Array.isArray(blog.faqs) && blog.faqs.length > 0 && (
          <section className="mt-12 pt-8 border-t border-border">
            <h2 className="text-2xl font-bold mb-5">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {blog.faqs.map((faq: any, idx: number) => (
                <div key={idx} className="p-5 rounded-xl bg-card border border-border">
                  <h3 className="font-bold text-base text-foreground mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {blog.author && (
          <section className="mt-12 p-6 rounded-2xl bg-card border border-border flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {blog.author.image ? (
              <img
                src={blog.author.image}
                alt={blog.author.imageAlt || blog.author.name}
                title={blog.author.imageTitle || blog.author.name}
                className="w-20 h-20 rounded-full object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary/10 text-primary text-2xl font-bold flex items-center justify-center shrink-0">
                {blog.author.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                About the Author
              </p>
              <Link
                href={`/blogs/author/${blog.author.slug}`}
                className="text-xl font-bold text-foreground hover:text-primary"
              >
                {blog.author.name}
              </Link>
              {blog.author.designation && (
                <p className="text-xs text-muted-foreground mb-2">{blog.author.designation}</p>
              )}
              {blog.author.description && (
                <p className="text-sm text-muted-foreground mb-3">{blog.author.description}</p>
              )}
              <Link
                href={`/blogs/author/${blog.author.slug}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all articles by {blog.author.name} →
              </Link>
            </div>
          </section>
        )}

        {relatedBlogs.length > 0 && (
          <section className="mt-14 pt-8 border-t border-border">
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((rel: any) => (
                <Link
                  key={rel._id.toString()}
                  href={`/blogs/${rel.slug}`}
                  className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                >
                  {rel.coverImage && (
                    <img
                      src={rel.coverImage}
                      alt={rel.coverImageAlt || rel.title}
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-sm line-clamp-2 mb-2">{rel.title}</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {new Date(rel.publishedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye size={12} />
                        {rel.views || 0}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}