import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import "@/models/Author";
import "@/models/Category";
import "@/models/SubCategory";

function slugify(text: string): string {
  return (text || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const author = searchParams.get("author");
    const status = searchParams.get("status");

    const filter: Record<string, any> = {};
    if (category) filter.categories = category;
    if (author) filter.author = author;
    if (status) filter.status = status;

    const blogs = await Blog.find(filter)
      .populate("author", "name slug image designation")
      .populate("categories", "name slug")
      .populate("subcategories", "name slug")
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ blogs }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      coverImageTitle,
      coverImageAlt,
      author,
      categories,
      subcategories,
      publishedAt,
      views,
      readTime,
      tags,
      showOnHome,
      homeOrder,
      isFeatured,
      status,
      metaTitle,
      metaDescription,
      focusKeywords,
      ogImage,
      ogImageTitle,
      ogImageAlt,
      customSchema,
      faqs,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 });
    }
    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Blog content is required" }, { status: 400 });
    }
    if (!author) {
      return NextResponse.json({ error: "Author is required" }, { status: 400 });
    }

    await connectToDatabase();

    let finalSlug = slugify(slug || title);
    if (!finalSlug) {
      finalSlug = `blog-${Date.now()}`;
    }

    const existing = await Blog.findOne({ slug: finalSlug });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const normalizedTags = Array.isArray(tags)
      ? tags.map((t: string) => t.trim()).filter(Boolean)
      : typeof tags === "string"
        ? tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];

    const normalizedFaqs = Array.isArray(faqs)
      ? faqs.filter((f: any) => f?.question?.trim() && f?.answer?.trim())
      : [];

    const blog = await Blog.create({
      title: title.trim(),
      slug: finalSlug,
      excerpt: excerpt || "",
      content,
      coverImage: coverImage || "",
      coverImageTitle: coverImageTitle || "",
      coverImageAlt: coverImageAlt || "",
      author,
      categories: Array.isArray(categories) ? categories : [],
      subcategories: Array.isArray(subcategories) ? subcategories : [],
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
      views: Number(views) || 0,
      readTime: readTime || "5 min read",
      tags: normalizedTags,
      showOnHome: Boolean(showOnHome),
      homeOrder: Number(homeOrder) || 0,
      isFeatured: Boolean(isFeatured),
      status: status === "draft" ? "draft" : "published",
      metaTitle: metaTitle || "",
      metaDescription: metaDescription || "",
      focusKeywords: focusKeywords || "",
      ogImage: ogImage || "",
      ogImageTitle: ogImageTitle || "",
      ogImageAlt: ogImageAlt || "",
      customSchema: customSchema || "",
      faqs: normalizedFaqs,
    });

    return NextResponse.json({ blog }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create blog" }, { status: 500 });
  }
}