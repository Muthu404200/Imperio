import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { getAdminFromRequest } from "@/lib/auth";

const ALLOWED_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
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
    let orderNum = resolvedParams?.orderNumber;

    if (!orderNum) {
      return NextResponse.json(
        { success: false, message: "Order identifier is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { orderStatus, status } = body;
    const targetStatus = orderStatus || status;

    if (!targetStatus || !ALLOWED_STATUSES.includes(targetStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid status. Must be one of: ${ALLOWED_STATUSES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    orderNum = orderNum.trim();
    const rawNumber = orderNum.startsWith("#") ? orderNum.slice(1) : orderNum;
    const prefixedNumber = `#${rawNumber}`;

    let query: Record<string, any> = {
      $or: [
        { orderNumber: orderNum },
        { orderNumber: prefixedNumber },
        { orderNumber: rawNumber },
        { orderId: orderNum },
        { orderId: prefixedNumber },
        { orderId: rawNumber },
      ],
    };

    if (orderNum.match(/^[0-9a-fA-F]{24}$/)) {
      query = { $or: [{ _id: orderNum }, ...query.$or] };
    }

    const order = await Order.findOne(query);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    order.orderStatus = targetStatus;
    if (targetStatus === "Delivered") {
      order.paymentStatus = "Paid";
    }

    await order.save();

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${targetStatus}`,
      order,
    });
  } catch (error: any) {
    console.error("PATCH /api/admin/orders/[orderNumber] error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to update order status",
      },
      { status: 500 }
    );
  }
}
