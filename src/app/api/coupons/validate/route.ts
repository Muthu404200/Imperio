import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Coupon } from "@/models";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { code, subtotal } = body;

    if (!code || typeof code !== "string" || !code.trim()) {
      return NextResponse.json(
        { success: false, message: "Coupon code is required" },
        { status: 400 }
      );
    }

    if (subtotal === undefined || subtotal === null || isNaN(Number(subtotal))) {
      return NextResponse.json(
        { success: false, message: "Subtotal is required and must be a number" },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();

    const coupon = await Coupon.findOne({ code: cleanCode });

    if (!coupon) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired coupon code" },
        { status: 400 }
      );
    }

    if (!coupon.isActive) {
      return NextResponse.json(
        { success: false, message: "This coupon is inactive" },
        { status: 400 }
      );
    }

    const now = new Date();
    if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
      return NextResponse.json(
        { success: false, message: "This coupon has expired" },
        { status: 400 }
      );
    }

    if (Number(subtotal) < coupon.minCartAmount) {
      return NextResponse.json(
        {
          success: false,
          message: `Minimum order amount to use this coupon is ₹${coupon.minCartAmount}`,
        },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "fixed") {
      discountAmount = coupon.discountValue;
    } else if (coupon.discountType === "percentage") {
      discountAmount = Math.round((Number(subtotal) * coupon.discountValue) / 100);
    }

    // Ensure discount doesn't exceed subtotal
    discountAmount = Math.min(discountAmount, Number(subtotal));

    if (discountAmount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid discount amount" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      coupon: {
        id: coupon._id.toString(),
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minCartAmount: coupon.minCartAmount,
      },
      discountAmount,
    });
  } catch (error: any) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to validate coupon" },
      { status: 500 }
    );
  }
}
