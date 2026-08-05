import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import {
  sendCustomerOrderConfirmation,
  sendAdminOrderNotification,
} from "@/services/email.service";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      name,
      customerName,
      email,
      phone,
      shippingAddress,
      paymentMethod = "UPI",
      items,
      subtotal,
      tax = 0,
      shippingFee = 0,
      discount = 0,
      total,
    } = body;

    const finalCustomerName = (customerName || name || "").trim();
    if (!finalCustomerName) {
      return NextResponse.json(
        { success: false, message: "Customer name is required" },
        { status: 400 }
      );
    }

    if (!email || !email.trim()) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 }
      );
    }

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, message: "Phone number is required" },
        { status: 400 }
      );
    }

    // Basic phone format validation: must be 7–15 digits (allows leading +, spaces, hyphens)
    const phoneClean = phone.trim().replace(/[\s\-()]/g, "");
    if (!/^\+?[0-9]{7,15}$/.test(phoneClean)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number" },
        { status: 400 }
      );
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode) {
      return NextResponse.json(
        { success: false, message: "Complete shipping address is required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    if (total === undefined || total === null || isNaN(Number(total)) || Number(total) < 0) {
      return NextResponse.json(
        { success: false, message: "Valid order total is required" },
        { status: 400 }
      );
    }

    // Generate unique order number (e.g. #150979)
    let orderNumber = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      attempts++;
      const randomDigits = Math.floor(100000 + Math.random() * 900000).toString();
      orderNumber = `#${randomDigits}`;

      const existing = await Order.findOne({
        $or: [{ orderNumber }, { orderId: orderNumber }, { orderNumber: randomDigits }],
      }).lean();

      if (!existing) {
        isUnique = true;
      }
    }

    if (!isUnique) {
      orderNumber = `#${Date.now().toString().slice(-6)}`;
    }

    const formattedItems = items.map((item: any) => ({
      product: item.product || item._id || item.id,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity) || 1,
      selectedSize: item.selectedSize || "Standard",
      selectedColor: item.selectedColor || "Default",
      image: item.image || (Array.isArray(item.images) ? (typeof item.images[0] === "string" ? item.images[0] : item.images[0]?.secure_url) : undefined),
    }));

    const order = await Order.create({
      orderNumber,
      orderId: orderNumber,
      customerName: finalCustomerName,
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      shippingAddress: {
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        zipCode: shippingAddress.zipCode.trim(),
        country: shippingAddress.country ? shippingAddress.country.trim() : "India",
      },
      items: formattedItems,
      subtotal: Number(subtotal) || Number(total),
      tax: Number(tax) || 0,
      shippingFee: Number(shippingFee) || 0,
      discount: Number(discount) || 0,
      total: Number(total),
      paymentMethod: paymentMethod === "UPI" ? "UPI" : paymentMethod,
      paymentStatus: "Pending",
      orderStatus: "Pending",
    });

    // ── Send emails (non-blocking — never prevents order creation) ──
    const emailPayload = {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
      items: order.items,
      subtotal: order.subtotal,
      tax: order.tax ?? 0,
      shippingFee: order.shippingFee ?? 0,
      discount: order.discount ?? 0,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      shippingAddress: order.shippingAddress,
      createdAt: order.createdAt,
    };

    // Fire-and-forget — await inside a void wrapper so the response is
    // returned immediately while emails are delivered in the background.
    void Promise.allSettled([
      sendCustomerOrderConfirmation(emailPayload),
      sendAdminOrderNotification(emailPayload),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        orderNumber: order.orderNumber,
        status: order.orderStatus,
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          email: order.email,
          total: order.total,
          orderStatus: order.orderStatus,
          createdAt: order.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to create order",
      },
      { status: 500 }
    );
  }
}
