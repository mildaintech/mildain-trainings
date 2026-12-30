import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const users = await User.find({ role: { $ne: "admin" } })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { message: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
import mongoose from 'mongoose';
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Valid user id is required" }, { status: 400 });
    }
    await connectToDatabase();
    const target = await User.findById(id).select("role").lean();
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (String((target as any).role || "").toLowerCase() === "admin") {
      return NextResponse.json({ error: "Cannot delete admin account" }, { status: 403 });
    }
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, deletedId: id }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to delete user" }, { status: 500 });
  }
}
