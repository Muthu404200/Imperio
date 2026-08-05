import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import cloudinary from "@/lib/cloudinary";
import { getAdminFromRequest } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const id = resolvedParams?.id;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Product identifier is required" },
        { status: 400 }
      );
    }

    let product = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id).lean();
    }
    if (!product) {
      product = await Product.findOne({ slug: id }).lean();
    }

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error: any) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
        { success: false, message: "Product identifier is required" },
        { status: 400 }
      );
    }

    let existingProduct = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      existingProduct = await Product.findById(id);
    }
    if (!existingProduct) {
      existingProduct = await Product.findOne({ slug: id });
    }

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const {
      name,
      description,
      category,
      brand,
      price,
      originalPrice,
      discountPrice,
      stock,
      images,
      sizes,
      colors,
      features,
      tags,
      featured,
      isTrending,
      isNew,
      status,
    } = body;

    // Destroy Cloudinary images that were removed in this update
    if (Array.isArray(images) && existingProduct.images) {
      const newPublicIds = new Set(
        images
          .map((img: any) => (typeof img === "object" && img ? img.public_id : null))
          .filter(Boolean)
      );

      for (const oldImg of existingProduct.images) {
        if (oldImg && typeof oldImg === "object" && oldImg.public_id && !newPublicIds.has(oldImg.public_id)) {
          try {
            await cloudinary.uploader.destroy(oldImg.public_id);
          } catch (destroyErr) {
            console.error(`Failed to destroy Cloudinary image ${oldImg.public_id}:`, destroyErr);
          }
        }
      }
    }

    if (name && name.trim() !== existingProduct.name) {
      existingProduct.name = name.trim();
    }
    if (description !== undefined) existingProduct.description = description.trim();
    if (category !== undefined) existingProduct.category = category;
    if (brand !== undefined) existingProduct.brand = brand.trim();
    if (price !== undefined) existingProduct.price = Number(price);
    if (originalPrice !== undefined) existingProduct.originalPrice = originalPrice ? Number(originalPrice) : undefined;
    if (discountPrice !== undefined) existingProduct.discountPrice = discountPrice ? Number(discountPrice) : undefined;
    if (stock !== undefined) {
      const numStock = Number(stock);
      existingProduct.stock = numStock;
      existingProduct.soldOut = numStock === 0;
      existingProduct.status = numStock === 0 ? "Sold Out" : (status || "Available");
    }
    if (images !== undefined) existingProduct.images = images;
    if (sizes !== undefined) existingProduct.sizes = sizes;
    if (colors !== undefined) existingProduct.colors = colors;
    if (features !== undefined) existingProduct.features = features;
    if (tags !== undefined) existingProduct.tags = tags;
    if (featured !== undefined) existingProduct.featured = Boolean(featured);
    if (isTrending !== undefined) existingProduct.isTrending = Boolean(isTrending);
    if (isNew !== undefined) existingProduct.isNew = Boolean(isNew);

    await existingProduct.save();

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product: existingProduct,
    });
  } catch (error: any) {
    console.error("PUT /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update product" },
      { status: 500 }
    );
  }
}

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
        { success: false, message: "Product identifier is required" },
        { status: 400 }
      );
    }

    let product = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        const publicId = typeof image === "object" && image ? image.public_id : null;
        if (publicId) {
          try {
            await cloudinary.uploader.destroy(publicId);
          } catch (cloudErr) {
            console.error(`Failed to delete Cloudinary image ${publicId}:`, cloudErr);
          }
        }
      }
    }

    await Product.findByIdAndDelete(product._id);

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete product" },
      { status: 500 }
    );
  }
}
