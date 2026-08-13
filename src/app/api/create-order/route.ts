import { NextRequest, NextResponse } from "next/server";
import razorpay from "@/lib/razorpay";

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
    const { amount, currency = "INR", receipt } = body as {
      amount: unknown;
      currency?: string;
      receipt?: string;
    };

    // ── Validate amount ──────────────────────────────────────
    if (amount === undefined || amount === null) {
      return NextResponse.json(
        { success: false, message: "amount is required" },
        { status: 400 }
      );
    }

    const amountPaise = Number(amount);
    if (isNaN(amountPaise) || amountPaise < MIN_AMOUNT_PAISE) {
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
