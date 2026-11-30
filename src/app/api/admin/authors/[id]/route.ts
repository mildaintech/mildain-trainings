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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const author = await Author.findById(id).lean();
    if (!author) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }
    return NextResponse.json({ author }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch author" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const duplicate = await Author.findOne({ slug: finalSlug, _id: { $ne: id } });
    if (duplicate) {
      return NextResponse.json({ error: "Author slug already exists" }, { status: 400 });
    }

    const updated = await Author.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        slug: finalSlug,
        image: image || "",
        imageTitle: imageTitle || "",
        imageAlt: imageAlt || "",
        designation: designation || "",
        description: description || "",
        isActive: isActive !== false,
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }

    return NextResponse.json({ author: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update author" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const assignedBlogs = await Blog.countDocuments({ author: id });
    if (assignedBlogs > 0) {
      return NextResponse.json(
        { error: `Cannot delete author assigned to ${assignedBlogs} blog(s). Reassign those blogs first.` },
        { status: 400 }
      );
    }

    const deleted = await Author.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Author deleted successfully" }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete author" }, { status: 500 });
  }
}