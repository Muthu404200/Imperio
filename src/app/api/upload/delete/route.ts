import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { getAdminFromRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Admin access required" },
        { status: 401 }
      );
    }

    const { public_id } = await req.json();

    if (!public_id) {
      return NextResponse.json(
        { success: false, message: "public_id is required" },
        { status: 400 }
      );
    }

    const result = await cloudinary.uploader.destroy(public_id);

    return NextResponse.json({
      success: true,
      message: "Image deleted from Cloudinary",
      result,
    });
  } catch (error: any) {
    console.error("POST /api/upload/delete error:", error);
    let message = error.message || "Failed to delete Cloudinary image";
    if (error.code === "ENOTFOUND" || message.includes("ENOTFOUND")) {
      message = "Network connection error: Unable to reach Cloudinary (api.cloudinary.com). Please check internet connection or Cloudinary API configuration.";
    }
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
