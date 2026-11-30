import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Author from "@/models/Author";
import Blog from "@/models/Blog";

function slugify(text: string): string {
  return (text || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  try {
    await connectToDatabase();
    const authors = await Author.find().sort({ createdAt: -1 }).lean();

    const blogCounts = await Blog.aggregate([
      { $group: { _id: "$author", count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>();
    for (const item of blogCounts) {
      if (item._id) {
        countMap.set(item._id.toString(), item.count);
      }
    }

    const enriched = authors.map((author: any) => ({
      ...author,
      blogCount: countMap.get(author._id.toString()) || 0,
    }));

    return NextResponse.json({ authors: enriched }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch authors" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      image,
      imageTitle,
      imageAlt,
      designation,
      description,
      isActive,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Author name is required" }, { status: 400 });
    }

    await connectToDatabase();

    let finalSlug = slugify(slug || name);
    if (!finalSlug) {
      finalSlug = `author-${Date.now()}`;
    }

    const existing = await Author.findOne({ slug: finalSlug });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const author = await Author.create({
      name: name.trim(),
      slug: finalSlug,
      image: image || "",
      imageTitle: imageTitle || "",
      imageAlt: imageAlt || "",
      designation: designation || "",
      description: description || "",
      isActive: isActive !== false,
    });

    return NextResponse.json({ author }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create author" }, { status: 500 });
  }
}