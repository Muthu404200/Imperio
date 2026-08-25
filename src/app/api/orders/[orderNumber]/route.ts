import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    let orderNum = resolvedParams?.orderNumber;

    if (!orderNum) {
      return NextResponse.json(
        { success: false, message: "Order number is required" },
        { status: 400 }
      );
    }

    orderNum = orderNum.trim();
    // Normalize: create search pattern for with or without '#'
    const rawNumber = orderNum.startsWith("#") ? orderNum.slice(1) : orderNum;
    const prefixedNumber = `#${rawNumber}`;

    const order = await Order.findOne({
      $or: [
        { orderNumber: orderNum },
        { orderNumber: prefixedNumber },
        { orderNumber: rawNumber },
        { orderId: orderNum },
        { orderId: prefixedNumber },
        { orderId: rawNumber },
      ],
    }).lean();

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found. Please check your order number." },
        { status: 404 }
      );
    }

    // Sanitize output for public customer tracking
    const safeOrder = {
      orderNumber: order.orderNumber || `#${order.orderId || rawNumber}`,
      orderStatus: order.orderStatus || "Pending",
      paymentStatus: order.paymentStatus || "Pending",
      paymentMethod: order.paymentMethod || "UPI",
      total: order.total,
      subtotal: order.subtotal,
      tax: order.tax,
      shippingFee: order.shippingFee,
      discount: order.discount || 0,
      couponApplied: order.couponApplied || "",
      items: Array.isArray(order.items)
        ? order.items.map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
            image: item.image,
          }))
        : [],
      shippingCity: order.shippingAddress?.city || "",
      shippingState: order.shippingAddress?.state || "",
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    return NextResponse.json({
      success: true,
      order: safeOrder,
    });
  } catch (error: any) {
    console.error("GET /api/orders/[orderNumber] error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to fetch order details",
      },
      { status: 500 }
    );
  }
}
