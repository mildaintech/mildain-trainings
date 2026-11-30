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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const blog = await Blog.findById(id)
      .populate("author", "name slug image designation")
      .populate("categories", "name slug")
      .populate("subcategories", "name slug")
      .lean();

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ blog }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch blog" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 });
    }
    if (!body.content || !body.content.trim()) {
      return NextResponse.json({ error: "Blog content is required" }, { status: 400 });
    }
    if (!body.author) {
      return NextResponse.json({ error: "Author is required" }, { status: 400 });
    }

    await connectToDatabase();

    let finalSlug = slugify(body.slug || body.title);
    if (!finalSlug) {
      finalSlug = `blog-${Date.now()}`;
    }

    const duplicate = await Blog.findOne({ slug: finalSlug, _id: { $ne: id } });
    if (duplicate) {
      return NextResponse.json({ error: "Blog slug already exists" }, { status: 400 });
    }

    const normalizedTags = Array.isArray(body.tags)
      ? body.tags.map((t: string) => t.trim()).filter(Boolean)
      : typeof body.tags === "string"
        ? body.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [];

    const normalizedFaqs = Array.isArray(body.faqs)
      ? body.faqs.filter((f: any) => f?.question?.trim() && f?.answer?.trim())
      : [];

    const updated = await Blog.findByIdAndUpdate(
      id,
      {
        title: body.title.trim(),
        slug: finalSlug,
        excerpt: body.excerpt || "",
        content: body.content,
        coverImage: body.coverImage || "",
        coverImageTitle: body.coverImageTitle || "",
        coverImageAlt: body.coverImageAlt || "",
        author: body.author,
        categories: Array.isArray(body.categories) ? body.categories : [],
        subcategories: Array.isArray(body.subcategories) ? body.subcategories : [],
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
        views: Number(body.views) || 0,
        readTime: body.readTime || "5 min read",
        tags: normalizedTags,
        showOnHome: Boolean(body.showOnHome),
        homeOrder: Number(body.homeOrder) || 0,
        isFeatured: Boolean(body.isFeatured),
        status: body.status === "draft" ? "draft" : "published",
        metaTitle: body.metaTitle || "",
        metaDescription: body.metaDescription || "",
        focusKeywords: body.focusKeywords || "",
        ogImage: body.ogImage || "",
        ogImageTitle: body.ogImageTitle || "",
        ogImageAlt: body.ogImageAlt || "",
        customSchema: body.customSchema || "",
        faqs: normalizedFaqs,
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ blog: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update blog" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    await connectToDatabase();

    const allowedUpdates: Record<string, any> = {};
    if (typeof body.showOnHome === "boolean") allowedUpdates.showOnHome = body.showOnHome;
    if (typeof body.isFeatured === "boolean") allowedUpdates.isFeatured = body.isFeatured;
    if (typeof body.homeOrder === "number") allowedUpdates.homeOrder = body.homeOrder;
    if (body.status === "draft" || body.status === "published") allowedUpdates.status = body.status;

    const updated = await Blog.findByIdAndUpdate(id, allowedUpdates, { new: true });
    if (!updated) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ blog: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update blog status" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Blog deleted successfully" }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete blog" }, { status: 500 });
  }
}