import { NextRequest, NextResponse } from "next/server";
import razorpay from "@/lib/razorpay";
import dbConnect from "@/lib/mongodb";
import { Product, Coupon } from "@/models";

/** Minimum transaction amount enforced by Razorpay: ₹1 = 100 paise */
const MIN_AMOUNT_PAISE = 100;

// ─────────────────────────────────────────────────────────────────────────────
// Razorpay SDK throws a plain object, not an Error, when the API request fails:
//   { statusCode: number, error: { code, description, source, step, reason } }
// This type guard lets us extract those details safely.
// ─────────────────────────────────────────────────────────────────────────────
interface RazorpayApiError {
  statusCode: number;
  error: {
    code: string;
    description: string;
    source?: string;
    step?: string;
    reason?: string;
  };
}

function isRazorpayApiError(e: unknown): e is RazorpayApiError {
  return (
    typeof e === "object" &&
    e !== null &&
    "statusCode" in e &&
    "error" in e &&
    typeof (e as RazorpayApiError).error === "object"
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, state = "Tamil Nadu", couponCode, currency = "INR", receipt } = body as {
      items: Array<{ product: string; quantity: number }>;
      state?: string;
      couponCode?: string;
      currency?: string;
      receipt?: string;
    };

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Cart items are required to create an order" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Recalculate subtotal using prices directly from the database
    let subtotal = 0;
    for (const item of items) {
      const productId = item.product;
      if (!productId) {
        return NextResponse.json(
          { success: false, message: "Product ID is required for each cart item" },
          { status: 400 }
        );
      }
      
      const dbProduct = await Product.findById(productId).select("price stock soldOut status").lean();
      if (!dbProduct) {
        return NextResponse.json(
          { success: false, message: "One of the products in your cart was not found" },
          { status: 404 }
        );
      }

      if (dbProduct.stock <= 0 || dbProduct.soldOut || dbProduct.status === "Sold Out") {
        return NextResponse.json(
          { success: false, message: `Product is out of stock` },
          { status: 409 }
        );
      }

      const qty = Number(item.quantity) || 1;
      subtotal += Number(dbProduct.price) * qty;
    }

    // Recalculate shipping fee based on state
    const shippingFee = state.trim().toLowerCase() === "tamil nadu" ? 70 : 110;

    // Recalculate discount
    let discount = 0;
    if (couponCode && couponCode.trim()) {
      const cleanCode = couponCode.trim().toUpperCase();
      const coupon = await Coupon.findOne({ code: cleanCode });

      if (!coupon) {
        return NextResponse.json(
          { success: false, message: "Invalid or expired coupon code" },
          { status: 400 }
        );
      }

      if (!coupon.isActive) {
        return NextResponse.json(
          { success: false, message: "This coupon is inactive" },
          { status: 400 }
        );
      }

      const now = new Date();
      if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
        return NextResponse.json(
          { success: false, message: "This coupon has expired" },
          { status: 400 }
        );
      }

      if (subtotal < coupon.minCartAmount) {
        return NextResponse.json(
          { success: false, message: `Minimum order amount to use this coupon is ₹${coupon.minCartAmount}` },
          { status: 400 }
        );
      }

      if (coupon.discountType === "fixed") {
        discount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        discount = Math.round((subtotal * coupon.discountValue) / 100);
      }

      discount = Math.min(discount, subtotal);
    }

    const total = subtotal + shippingFee - discount;
    const amountPaise = Math.round(total * 100);

    if (amountPaise < MIN_AMOUNT_PAISE) {
      return NextResponse.json(
        {
          success: false,
          message: `amount must be a number >= ${MIN_AMOUNT_PAISE} paise (₹1)`,
        },
        { status: 400 }
      );
    }

    // ── Diagnostic: confirm which key is being used ──────────
    console.log(
      `[create-order] key_id="${process.env.RAZORPAY_KEY_ID}" | ` +
        `key_secret present=${Boolean(process.env.RAZORPAY_KEY_SECRET)} | ` +
        `key_secret length=${process.env.RAZORPAY_KEY_SECRET?.length ?? 0} | ` +
        `amount=${amountPaise} paise | currency=${currency}`
    );

    // ── Create Razorpay order ────────────────────────────────
    const order = await razorpay.orders.create({
      amount: Math.round(amountPaise), // must be integer
      currency,
      receipt: receipt ?? `receipt_${Date.now()}`,
    });

    console.log(`[create-order] Razorpay order created: id=${order.id}`);

    return NextResponse.json(
      {
        success: true,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        subtotal,
        shippingFee,
        discount,
        total,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    // ── Razorpay API error (401, 400, etc.) ──────────────────
    if (isRazorpayApiError(error)) {
      const { statusCode, error: rzpError } = error;

      console.error(
        "[create-order] Razorpay API error:",
        JSON.stringify({
          statusCode,
          code: rzpError.code,
          description: rzpError.description,
          source: rzpError.source,
          step: rzpError.step,
          reason: rzpError.reason,
          key_id: process.env.RAZORPAY_KEY_ID,
          key_secret_present: Boolean(process.env.RAZORPAY_KEY_SECRET),
          key_secret_length: process.env.RAZORPAY_KEY_SECRET?.length ?? 0,
        })
      );

      // Return a clear, actionable error message for each HTTP status
      if (statusCode === 401) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Razorpay authentication failed. " +
              "Verify that RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local " +
              "are both from the same Test or Live key pair in your Razorpay dashboard.",
            razorpay: {
              statusCode,
              code: rzpError.code,
              description: rzpError.description,
            },
          },
          { status: 401 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: rzpError.description ?? "Razorpay order creation failed",
          razorpay: {
            statusCode,
            code: rzpError.code,
            description: rzpError.description,
          },
        },
        { status: statusCode >= 400 && statusCode < 600 ? statusCode : 500 }
      );
    }

    // ── Unexpected / non-Razorpay error ──────────────────────
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create Razorpay order";
    console.error("[create-order] Unexpected error:", error);
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
