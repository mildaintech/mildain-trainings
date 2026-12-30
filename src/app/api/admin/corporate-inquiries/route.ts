import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from '@/lib/db';
import CorporateInquiry from "@/models/CorporateInquiry";

export async function GET() {
  try {
    await connectToDatabase();
    const inquiries = await CorporateInquiry.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: inquiries }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/corporate-inquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Valid inquiry id is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const deleted = await CorporateInquiry.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Inquiry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deletedId: id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/corporate-inquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}
