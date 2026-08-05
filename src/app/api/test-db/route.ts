import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Category, Product, Admin, Customer, Cart, Wishlist, Address, Review, Coupon, Order } from "@/models";

export async function GET() {
  try {
    await dbConnect();

    // Verify all models can be queried (even if empty)
    const counts = {
      admin: await Admin.countDocuments(),
      customer: await Customer.countDocuments(),
      category: await Category.countDocuments(),
      product: await Product.countDocuments(),
      cart: await Cart.countDocuments(),
      wishlist: await Wishlist.countDocuments(),
      address: await Address.countDocuments(),
      review: await Review.countDocuments(),
      coupon: await Coupon.countDocuments(),
      order: await Order.countDocuments(),
    };

    return NextResponse.json({
      status: "success",
      message: "Database connected and all models initialized successfully",
      counts,
    });
  } catch (error: any) {
    console.error("Database connection test error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to connect to database or initialize models",
        error: error.message || error,
      },
      { status: 500 }
    );
  }
}
