import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Course from "@/models/Course";

const CARD_FIELDS =
  "title slug category provider duration cohortStarts badge image bannerImage logoImage isMostPopular popularOrder displayOrder";

const toLightweightImageUrl = (id: string, field: string, value?: string) => {
  if (!value || typeof value !== "string") return value;
  if (value.startsWith("data:image/")) {
    return `/api/course-image/${id}/${field}?v=${value.length}`;
  }
  return value;
};

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const view = new URL(request.url).searchParams.get("view");

    if (view === "cards") {
      const cardsRaw = await Course.find(
        { isActive: { $ne: false }, isLocationPage: { $ne: true } },
        CARD_FIELDS
      )
        .sort({ createdAt: -1 })
        .lean();

      const cards = (cardsRaw as any[]).map((c) => {
        const id = String(c._id);
        return {
          ...c,
          _id: id,
          image: toLightweightImageUrl(id, "image", c.image),
          bannerImage: toLightweightImageUrl(id, "bannerImage", c.bannerImage),
          logoImage: toLightweightImageUrl(id, "logoImage", c.logoImage),
        };
      });

      return NextResponse.json(cards, {
        status: 200,
        headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
      });
    }

    const courses = await Course.find({}).sort({ createdAt: -1 });
    return NextResponse.json(courses, { status: 200 });
  } catch (error) {
    console.error("DB Connection Error: ", error);
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const newCourse = await Course.create(body);
    return NextResponse.json(newCourse, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}