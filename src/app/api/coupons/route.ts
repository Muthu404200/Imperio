import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Coupon } from "@/models";
import { getAdminFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Admin access required" },
        { status: 401 }
      );
    }

    await dbConnect();
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      coupons,
    });
  } catch (error: any) {
    console.error("GET /api/coupons error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Admin access required" },
        { status: 401 }
      );
    }

    await dbConnect();
    const body = await req.json();
    const { code, discountType, discountValue, minCartAmount = 0, expiryDate, isActive = true } = body;

    // Validate inputs
    if (!code || typeof code !== "string" || !code.trim()) {
      return NextResponse.json(
        { success: false, message: "Coupon code is required" },
        { status: 400 }
      );
    }

    if (!discountType || !["fixed", "percentage"].includes(discountType)) {
      return NextResponse.json(
        { success: false, message: "Discount type must be 'fixed' or 'percentage'" },
        { status: 400 }
      );
    }

    if (discountValue === undefined || discountValue === null || isNaN(Number(discountValue)) || Number(discountValue) <= 0) {
      return NextResponse.json(
        { success: false, message: "Discount value must be greater than 0" },
        { status: 400 }
      );
    }

    if (discountType === "percentage" && Number(discountValue) > 100) {
      return NextResponse.json(
        { success: false, message: "Percentage discount cannot exceed 100%" },
        { status: 400 }
      );
    }

    if (minCartAmount !== undefined && (isNaN(Number(minCartAmount)) || Number(minCartAmount) < 0)) {
      return NextResponse.json(
        { success: false, message: "Minimum cart amount cannot be negative" },
        { status: 400 }
      );
    }

    if (!expiryDate) {
      return NextResponse.json(
        { success: false, message: "Expiry date is required" },
        { status: 400 }
      );
    }

    const expiry = new Date(expiryDate);
    if (isNaN(expiry.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid expiry date" },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();

    // Check uniqueness
    const existing = await Coupon.findOne({ code: cleanCode });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    const newCoupon = await Coupon.create({
      code: cleanCode,
      discountType,
      discountValue: Number(discountValue),
      minCartAmount: Number(minCartAmount),
      expiryDate: expiry,
      isActive: Boolean(isActive),
    });

    return NextResponse.json({
      success: true,
      message: "Coupon created successfully",
      coupon: newCoupon,
    }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/coupons error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create coupon" },
      { status: 500 }
    );
  }
}
