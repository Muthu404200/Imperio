import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import { getAdminFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q") || searchParams.get("search") || "";
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const sort = searchParams.get("sort") || "recommended";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "12", 10)));
    const featured = searchParams.get("featured");
    const trending = searchParams.get("trending");

    const query: Record<string, any> = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    if (featured === "true") {
      query.featured = true;
    }

    if (trending === "true") {
      query.isTrending = true;
    }

    // Sort mapping
    let sortOption: Record<string, any> = { createdAt: -1 };
    switch (sort) {
      case "price-asc":
      case "Price: Low to High":
        sortOption = { price: 1 };
        break;
      case "price-desc":
      case "Price: High to Low":
        sortOption = { price: -1 };
        break;
      case "newest":
      case "Newest":
        sortOption = { createdAt: -1 };
        break;
      case "recommended":
      default:
        sortOption = { isTrending: -1, createdAt: -1 };
        break;
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortOption).skip(skip).limit(limit).lean(),
      Product.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error: any) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to fetch products",
      },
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
    } = body;

    // Validation
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Product name is required" },
        { status: 400 }
      );
    }

    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json(
        { success: false, message: "Product description is required" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Product category is required" },
        { status: 400 }
      );
    }

    if (price === undefined || price === null || isNaN(Number(price)) || Number(price) < 0) {
      return NextResponse.json(
        { success: false, message: "Valid positive price is required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one product image is required" },
        { status: 400 }
      );
    }

    // Slug generation
    let baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!baseSlug) baseSlug = "product";

    let slug = baseSlug;
    let count = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${count}`;
      count++;
    }

    const numStock = Number(stock) || 0;
    const soldOut = numStock === 0;

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      category,
      brand: brand ? brand.trim() : undefined,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      stock: numStock,
      soldOut,
      status: soldOut ? "Sold Out" : "Available",
      images,
      sizes: Array.isArray(sizes) ? sizes : [],
      colors: Array.isArray(colors) ? colors : [],
      features: Array.isArray(features) ? features : [],
      tags: Array.isArray(tags) ? tags : [],
      featured: Boolean(featured),
      isTrending: Boolean(isTrending),
      isNew: Boolean(isNew),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to create product",
      },
      { status: 500 }
    );
  }
}