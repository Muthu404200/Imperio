import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import {
  sendCustomerOrderConfirmation,
  sendAdminOrderNotification,
} from "@/services/email.service";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface VerifyPaymentBody {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  /** Full order payload collected from the checkout form */
  orderPayload: {
    name: string;
    email: string;
    phone: string;
    shippingAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    items: Array<{
      product?: string;
      _id?: string;
      id?: string;
      name: string;
      price: number;
      quantity: number;
      selectedSize?: string;
      selectedColor?: string;
      image?: string;
      images?: Array<string | { secure_url: string }>;
    }>;
    subtotal: number;
    tax?: number;
    shippingFee: number;
    discount?: number;
    couponApplied?: string;
    total: number;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Generate a unique 6-digit order number, retrying up to 10 times. */
async function generateOrderNumber(): Promise<string> {
  let attempts = 0;

  while (attempts < 10) {
    attempts++;
    const digits = Math.floor(100000 + Math.random() * 900000).toString();
    const candidate = `#${digits}`;

    const existing = await Order.findOne({
      $or: [
        { orderNumber: candidate },
        { orderId: candidate },
        { orderNumber: digits },
      ],
    }).lean();

    if (!existing) return candidate;
  }

  // Fallback: timestamp-based order number
  return `#${Date.now().toString().slice(-6)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Route handler
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as VerifyPaymentBody;
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderPayload,
    } = body;

    // ── 1. Validate required fields ──────────────────────────
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, message: "Missing Razorpay payment fields" },
        { status: 400 }
      );
    }

    if (!orderPayload) {
      return NextResponse.json(
        { success: false, message: "Missing order payload" },
        { status: 400 }
      );
    }

    // ── 2. Verify HMAC-SHA256 signature ──────────────────────
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error("RAZORPAY_KEY_SECRET is not set");
      return NextResponse.json(
        { success: false, message: "Payment verification unavailable" },
        { status: 500 }
      );
    }

    const body_string = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body_string)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.warn("Razorpay signature mismatch — possible tampering attempt");
      return NextResponse.json(
        { success: false, message: "Payment verification failed: invalid signature" },
        { status: 400 }
      );
    }

    // ── 3. Signature verified — persist the order ─────────────
    await dbConnect();

    const {
      name,
      email,
      phone,
      shippingAddress,
      items,
      tax = 0,
      couponApplied,
    } = orderPayload;

    let serverSubtotal = 0;

    // ── 4. Stock validation — reject if any item is out of stock ──────────────
    for (const item of items) {
      const productId = item.product ?? item._id ?? item.id;
      if (!productId) continue;

      let dbProduct = null;
      // Try MongoDB ObjectId lookup first, then slug
      if (/^[0-9a-fA-F]{24}$/.test(String(productId))) {
        dbProduct = await Product.findById(productId).select("name price stock soldOut status").lean();
      }

      const priceToUse = dbProduct ? Number(dbProduct.price) : Number(item.price);
      serverSubtotal += priceToUse * (Number(item.quantity) || 1);

      if (!dbProduct) {
        // No product found by ID — skip stock check for this item
        // (allows guest/static-data products to proceed)
        continue;
      }

      const dbStock = (dbProduct as any).stock ?? 1;
      const dbSoldOut = (dbProduct as any).soldOut ?? false;
      const dbStatus = (dbProduct as any).status ?? "Available";
      const productName = (dbProduct as any).name ?? item.name;

      if (dbStock === 0 || dbSoldOut || dbStatus === "Sold Out") {
        console.warn(
          `[verify-payment] Stock validation failed: "${productName}" is out of stock. Rejecting order.`
        );
        return NextResponse.json(
          {
            success: false,
            message: `"${productName}" is currently out of stock. Please remove it from your cart and try again.`,
          },
          { status: 409 }
        );
      }

      if (dbStock < item.quantity) {
        console.warn(
          `[verify-payment] Insufficient stock for "${productName}": requested ${item.quantity}, available ${dbStock}.`
        );
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for "${productName}". Only ${dbStock} unit(s) available.`,
          },
          { status: 409 }
        );
      }
    }

    // Server-side shipping fee calculation
    const stateClean = shippingAddress.state?.trim().toLowerCase() || "";
    const serverShippingFee = stateClean === "tamil nadu" ? 70 : 110;

    // Server-side coupon discount validation & calculation
    let serverDiscount = 0;
    let validCouponCode = undefined;

    if (couponApplied && couponApplied.trim()) {
      const cleanCode = couponApplied.trim().toUpperCase();
      const coupon = await Coupon.findOne({ code: cleanCode });

      if (!coupon) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid or expired coupon code "${cleanCode}" used. Payment cannot be verified.`,
          },
          { status: 400 }
        );
      }

      if (!coupon.isActive) {
        return NextResponse.json(
          {
            success: false,
            message: `Coupon "${cleanCode}" is inactive. Payment cannot be verified.`,
          },
          { status: 400 }
        );
      }

      const now = new Date();
      if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
        return NextResponse.json(
          {
            success: false,
            message: `Coupon "${cleanCode}" has expired. Payment cannot be verified.`,
          },
          { status: 400 }
        );
      }

      if (serverSubtotal < coupon.minCartAmount) {
        return NextResponse.json(
          {
            success: false,
            message: `Order amount is below the minimum required amount (₹${coupon.minCartAmount}) for coupon "${cleanCode}".`,
          },
          { status: 400 }
        );
      }

      if (coupon.discountType === "fixed") {
        serverDiscount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        serverDiscount = Math.round((serverSubtotal * coupon.discountValue) / 100);
      }

      serverDiscount = Math.min(serverDiscount, serverSubtotal);
      validCouponCode = cleanCode;
    }

    const serverTotal = serverSubtotal + serverShippingFee - serverDiscount;

    const orderNumber = await generateOrderNumber();

    const formattedItems = items.map((item) => ({
      product: item.product ?? item._id ?? item.id,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity) || 1,
      selectedSize: item.selectedSize ?? "Standard",
      selectedColor: item.selectedColor ?? "Default",
      image:
        item.image ??
        (Array.isArray(item.images)
          ? typeof item.images[0] === "string"
            ? item.images[0]
            : (item.images[0] as { secure_url: string })?.secure_url
          : undefined),
    }));

    const order = await Order.create({
      orderNumber,
      orderId: orderNumber,
      customerName: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      shippingAddress: {
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        zipCode: shippingAddress.zipCode.trim(),
        country: shippingAddress.country?.trim() ?? "India",
      },
      items: formattedItems,
      subtotal: serverSubtotal,
      tax: Number(tax),
      shippingFee: serverShippingFee,
      discount: serverDiscount,
      couponApplied: validCouponCode,
      total: serverTotal,
      paymentMethod: "Razorpay",
      paymentStatus: "Paid",        // ← confirmed by signature verification
      orderStatus: "Confirmed",      // ← payment received, move straight to Confirmed
    });

    // ── 5. Send email notifications ────────────────────────
    // IMPORTANT: We AWAIT here (not void/fire-and-forget) because Vercel
    // serverless functions freeze execution the moment a response is returned.
    // Using void caused email promises to be killed before completion — emails
    // were never delivered. The order is already saved above, so an email
    // failure here cannot affect the order record.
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

    console.log(`[verify-payment] Admin order email: sending (${order.orderNumber})`);

    const emailResults = await Promise.allSettled([
      sendCustomerOrderConfirmation(emailPayload),
      sendAdminOrderNotification(emailPayload),
    ]);

    const [customerResult, adminResult] = emailResults;
    if (customerResult.status === "rejected") {
      console.error(`[verify-payment] Customer email failed (${order.orderNumber}):`, customerResult.reason);
    } else {
      console.log(`[verify-payment] Customer email: sent (${order.orderNumber})`);
    }
    if (adminResult.status === "rejected") {
      console.error(`[verify-payment] Admin order email: failed (${order.orderNumber}):`, adminResult.reason);
    } else {
      console.log(`[verify-payment] Admin order email: sent successfully (${order.orderNumber})`);
    }


    return NextResponse.json(
      {
        success: true,
        message: "Payment verified and order placed successfully",
        orderNumber: order.orderNumber,
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          email: order.email,
          total: order.total,
          orderStatus: order.orderStatus,
          paymentStatus: order.paymentStatus,
          createdAt: order.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to verify payment";
    console.error("POST /api/verify-payment error:", error);
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
