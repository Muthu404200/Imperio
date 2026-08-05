import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { getAdminFromRequest } from "@/lib/auth";

export const maxDuration = 30; // Max execution timeout for upload route

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg", "image/gif", "image/avif"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Admin access required" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("file") as File[];

    if (!files || files.length === 0) {
      const singleFile = formData.get("file") as File | null;
      if (!singleFile) {
        return NextResponse.json(
          { success: false, message: "No file uploaded" },
          { status: 400 }
        );
      }
      files.push(singleFile);
    }

    const uploadedImages: { secure_url: string; public_id: string }[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid file type: ${file.name}. Allowed formats: JPEG, PNG, WebP, GIF, AVIF.`,
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: `File ${file.name} exceeds 5MB maximum size limit.`,
          },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const result: any = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: "products",
              resource_type: "image",
            },
            (error, res) => {
              if (error) reject(error);
              else resolve(res);
            }
          )
          .end(buffer);
      });

      uploadedImages.push({
        secure_url: result.secure_url,
        public_id: result.public_id,
      });
    }

    if (files.length === 1) {
      return NextResponse.json({
        success: true,
        url: uploadedImages[0].secure_url,
        secure_url: uploadedImages[0].secure_url,
        public_id: uploadedImages[0].public_id,
        image: uploadedImages[0],
      });
    }

    return NextResponse.json({
      success: true,
      images: uploadedImages,
    });
  } catch (error: any) {
    console.error("POST /api/upload error:", error);
    let message = error.message || "Failed to upload image to Cloudinary";
    if (error.code === "ENOTFOUND" || message.includes("ENOTFOUND")) {
      message = "Network connection error: Unable to reach Cloudinary (api.cloudinary.com). Please check internet connection or Cloudinary API configuration.";
    }
    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}
