import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Eye, ArrowLeft } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Author from "@/models/Author";
import Blog from "@/models/Blog";
import "@/models/Category";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();

  const author: any = await Author.findOne({ slug }).lean();
  if (!author) {
    return { title: "Author Not Found | Mildain Trainings" };
  }

  return {
    title: `${author.name} - Author Profile & Articles | Mildain Trainings`,
    description:
      author.description ||
      `Read all articles and certification guides published by ${author.name} on Mildain Trainings.`,
    alternates: {
      canonical: `https://mildaintrainings.com/blogs/author/${author.slug}`,
    },
  };
}

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectToDatabase();

  const author: any = await Author.findOne({ slug }).lean();
  if (!author) {
    notFound();
  }

  const blogs = await Blog.find({ author: author._id, status: "published" })
    .select("title slug excerpt coverImage coverImageAlt coverImageTitle categories publishedAt views")
    .populate("categories", "name slug")
    .sort({ publishedAt: -1 })
    .lean();

  return (
    <main className="min-h-screen bg-background pb-16">
      <section className="bg-secondary/10 border-b border-border py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary mb-6"
          >
            <ArrowLeft size={16} />
            <span>Back to All Blogs</span>
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 bg-card border border-border rounded-2xl p-6 sm:p-8">
            {author.image ? (
              <img
                src={author.image}
                alt={author.imageAlt || author.name}
                title={author.imageTitle || author.name}
                className="w-24 h-24 rounded-full object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary/10 text-primary text-3xl font-bold flex items-center justify-center shrink-0">
                {author.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{author.name}</h1>
              {author.designation && (
                <p className="text-sm font-semibold text-primary mt-1">{author.designation}</p>
              )}
              {author.description && (
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed max-w-2xl">
                  {author.description}
                </p>
              )}
              <p className="text-xs font-semibold text-muted-foreground mt-3">
                Total Published Articles: {blogs.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">
          Published Articles by {author.name}
        </h2>

        {blogs.length === 0 ? (
          <div className="p-10 text-center bg-card border border-border rounded-xl text-muted-foreground">
            No published articles by this author yet.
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
                      className="w-full h-full object-cover"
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
                    <Link href={`/blogs/${blog.slug}`} className="hover:text-primary">
                      {blog.title}
                    </Link>
                  </h3>

                  {blog.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {blog.excerpt}
                    </p>
                  )}

                  <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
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
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}