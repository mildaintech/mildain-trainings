import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import Author from "@/models/Author";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const home = searchParams.get("home");
    const categoryParam = searchParams.get("category");
    const subcategoryParam = searchParams.get("subcategory");
    const authorParam = searchParams.get("author");
    const search = searchParams.get("search");
    const limitParam = searchParams.get("limit");

    const filter: Record<string, any> = { status: "published" };

    if (home === "true") {
      filter.showOnHome = true;
    }

    if (categoryParam) {
      if (mongoose.Types.ObjectId.isValid(categoryParam)) {
        filter.categories = categoryParam;
      } else {
        const cat = await Category.findOne({
          $or: [
            { slug: categoryParam.toLowerCase() },
            { name: new RegExp(`^${categoryParam}$`, "i") },
          ],
        }).lean();
        if (cat) {
          filter.categories = (cat as any)._id;
        } else {
          return NextResponse.json({ blogs: [] }, { status: 200 });
        }
      }
    }

    if (subcategoryParam) {
      if (mongoose.Types.ObjectId.isValid(subcategoryParam)) {
        filter.subcategories = subcategoryParam;
      } else {
        const sub = await SubCategory.findOne({
          $or: [
            { slug: subcategoryParam.toLowerCase() },
            { name: new RegExp(`^${subcategoryParam}$`, "i") },
          ],
        }).lean();
        if (sub) {
          filter.subcategories = (sub as any)._id;
        } else {
          return NextResponse.json({ blogs: [] }, { status: 200 });
        }
      }
    }

    if (authorParam) {
      if (mongoose.Types.ObjectId.isValid(authorParam)) {
        filter.author = authorParam;
      } else {
        const authDoc = await Author.findOne({ slug: authorParam.toLowerCase() }).lean();
        if (authDoc) {
          filter.author = (authDoc as any)._id;
        } else {
          return NextResponse.json({ blogs: [] }, { status: 200 });
        }
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
    }

    const sortRule: Record<string, 1 | -1> =
      home === "true" ? { homeOrder: 1, publishedAt: -1 } : { publishedAt: -1 };

    let query = Blog.find(filter)
      .select("-content -customSchema")
      .populate("author", "name slug image imageTitle imageAlt designation")
      .populate("categories", "name slug")
      .populate("subcategories", "name slug")
      .sort(sortRule);

    if (limitParam) {
      const parsedLimit = Number(limitParam);
      if (parsedLimit > 0) {
        query = query.limit(parsedLimit);
      }
    }

    const blogs = await query.lean();
    return NextResponse.json({ blogs }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 });
  }
}