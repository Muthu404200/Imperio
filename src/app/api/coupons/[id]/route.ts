import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Coupon } from "@/models";
import { getAdminFromRequest } from "@/lib/auth";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Admin access required" },
        { status: 401 }
      );
    }

    await dbConnect();
    const resolvedParams = await params;
    const id = resolvedParams?.id;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Coupon identifier is required" },
        { status: 400 }
      );
    }

    let coupon = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      coupon = await Coupon.findById(id);
    }

    if (!coupon) {
      return NextResponse.json(
        { success: false, message: "Coupon not found" },
        { status: 404 }
      );
    }

    await Coupon.findByIdAndDelete(coupon._id);

    return NextResponse.json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/coupons/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
