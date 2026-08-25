"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowLeft, AlertCircle } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import Link from "next/link";
import { getImageUrl } from "@/types";
import { formatPrice } from "@/utils/format";
import toast from "react-hot-toast";

// ─────────────────────────────────────────────────────────────────────────────
// Razorpay global type augmentation
// The Razorpay checkout.js script is loaded dynamically; this keeps TypeScript
// happy without installing a separate @types package.
// ─────────────────────────────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
  // Official Razorpay display config — controls payment method ordering.
  // On mobile, placing the UPI block first causes the SDK to surface
  // UPI Intent (Google Pay / PhonePe / Paytm etc.) as the primary option.
  // On desktop the SDK ignores intent and shows the QR automatically.
  config?: {
    display?: {
      blocks?: Record<
        string,
        {
          name: string;
          instruments: Array<{ method: string }>;
        }
      >;
      sequence?: string[];
      preferences?: { show_default_blocks?: boolean };
    };
  };
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: string, callback: () => void): void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook – load Razorpay checkout.js once on mount
// ─────────────────────────────────────────────────────────────────────────────
function useRazorpayScript(): boolean {
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    // Already loaded by a previous render
    if (typeof window !== "undefined" && window.Razorpay) {
      setLoaded(true);
      return;
    }

    const existingScript = document.getElementById("razorpay-checkout-js");
    if (existingScript) {
      existingScript.addEventListener("load", () => setLoaded(true));
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setLoaded(true);
    script.onerror = () =>
      console.error("Failed to load Razorpay checkout script");
    document.body.appendChild(script);
  }, []);

  return loaded;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const razorpayReady = useRazorpayScript();


  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Form State
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("Tamil Nadu");
  const [zipCode, setZipCode] = React.useState("");
  const [country, setCountry] = React.useState("India");

  // Shipping: ₹70 inside Tamil Nadu, ₹110 outside Tamil Nadu.
  // Recalculates on every render as state changes.
  const shipping = state.trim().toLowerCase() === "tamil nadu" ? 70 : 110;

  // Coupon States
  const [couponCode, setCouponCode] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<any | null>(null);
  const [discount, setDiscount] = React.useState(0);
  const [couponError, setCouponError] = React.useState<string | null>(null);
  const [loadingCoupon, setLoadingCoupon] = React.useState(false);

  // Recalculate discount dynamically when subtotal or appliedCoupon details change
  React.useEffect(() => {
    if (appliedCoupon) {
      let newDiscount = 0;
      if (appliedCoupon.discountType === "fixed") {
        newDiscount = appliedCoupon.discountValue;
      } else if (appliedCoupon.discountType === "percentage") {
        newDiscount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      }
      newDiscount = Math.min(newDiscount, subtotal);
      setDiscount(newDiscount);
    } else {
      setDiscount(0);
    }
  }, [subtotal, appliedCoupon]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setLoadingCoupon(true);
    setCouponError(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim(), subtotal }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid or expired coupon code");
      }

      setAppliedCoupon(data.coupon);
      setDiscount(data.discountAmount);
      setCouponError(null);
      toast.success("Coupon applied successfully!");
    } catch (err: any) {
      console.error("Apply coupon error:", err);
      setCouponError(err.message || "Invalid coupon code");
      toast.error(err.message || "Invalid coupon code");
      setAppliedCoupon(null);
      setDiscount(0);
    } finally {
      setLoadingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponCode("");
    setCouponError(null);
    toast.success("Coupon removed");
  };

  const total = Math.max(0, subtotal + shipping - discount);

  React.useEffect(() => {
    if (items.length === 0 && !isSubmitting) {
      router.push("/cart");
    }
  }, [items, router, isSubmitting]);

  /** Show both an inline banner and a toast for each validation error */
  const showValidationError = (message: string) => {
    setError(message);
    toast.error(message, { id: "checkout-validation" });
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Field validation (shared between handleSubmit and the Razorpay flow)
  // ─────────────────────────────────────────────────────────────────────────
  const validateForm = (): boolean => {
    if (!name.trim()) {
      showValidationError("Please enter your full name.");
      return false;
    }

    if (!email.trim()) {
      showValidationError("Please enter a valid email address.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showValidationError("Please enter a valid email address.");
      return false;
    }

    if (!phone.trim()) {
      showValidationError("Please enter your mobile number.");
      return false;
    }

    const phoneClean = phone.trim().replace(/[\s\-()]/g, "");
    if (!/^\+?[0-9]{7,15}$/.test(phoneClean)) {
      showValidationError("Please enter a valid mobile number (7–15 digits).");
      return false;
    }

    if (!street.trim()) {
      showValidationError("Please enter your delivery address.");
      return false;
    }

    if (!city.trim()) {
      showValidationError("Please enter your city.");
      return false;
    }

    if (!state.trim()) {
      showValidationError("Please select your state.");
      return false;
    }

    if (!zipCode.trim()) {
      showValidationError("Please enter your PIN code.");
      return false;
    }

    if (!/^\d{4,10}$/.test(zipCode.trim())) {
      showValidationError("Please enter a valid PIN code.");
      return false;
    }

    return true;
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Build the order payload from current form state
  // ─────────────────────────────────────────────────────────────────────────
  const buildOrderPayload = () => ({
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    shippingAddress: {
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      country: country.trim(),
    },
    items: items.map((item) => ({
      product: item._id || item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      selectedSize: item.selectedSize || "Standard",
      selectedColor: item.selectedColor || "Default",
      images: item.images,
    })),
    subtotal,
    shippingFee: shipping,
    discount,
    couponApplied: appliedCoupon?.code || "",
    total,
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Step 1 – Create a Razorpay order on the server
  // ─────────────────────────────────────────────────────────────────────────
  const createRazorpayOrder = async (): Promise<{
    order_id: string;
    amount: number;
    currency: string;
  } | null> => {
    const res = await fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          product: item._id || item.id,
          quantity: item.quantity,
        })),
        state,
        couponCode: appliedCoupon?.code || undefined,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Failed to initiate payment");
    }

    return { order_id: data.order_id, amount: data.amount, currency: data.currency };
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Step 2 – Open Razorpay modal
  // ─────────────────────────────────────────────────────────────────────────
  const openRazorpayModal = (
    razorpayOrderId: string,
    amount: number,
    currency: string,
    orderPayload: ReturnType<typeof buildOrderPayload>
  ) => {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!keyId) {
      throw new Error("Razorpay key is not configured");
    }

    // Normalize phone: strip spaces, dashes, parentheses so that Razorpay's
    // UPI intent eligibility check receives a clean number (e.g. +919876543210).
    // A blank or malformed contact causes the SDK to skip intent and show QR.
    const normalizedPhone = orderPayload.phone
      .trim()
      .replace(/[\s\-().]/g, ""); // keep digits and leading +

    const options: RazorpayOptions = {
      key: keyId,
      amount,
      currency,
      name: "Imperio",
      description: "Secure Checkout",
      order_id: razorpayOrderId,
      prefill: {
        name: orderPayload.name,
        email: orderPayload.email,
        // Normalized phone ensures Razorpay's UPI intent eligibility passes
        contact: normalizedPhone,
      },
      theme: { color: "#C9A96E" }, // matches --accent in globals.css
      // ── Mobile UPI optimization ──────────────────────────────────────────
      // Razorpay Standard Checkout is fully responsive:
      //   • Desktop → UPI QR code (unchanged, automatic)
      //   • Mobile  → UPI Intent: Google Pay / PhonePe / Paytm / etc.
      //
      // config.display places the UPI block first in the payment method
      // sequence so intent apps are the primary option on mobile without
      // hiding any other payment methods (show_default_blocks: false means
      // only our declared blocks are shown — all methods are still listed
      // within those blocks).
      config: {
        display: {
          blocks: {
            upi: {
              name: "Pay via UPI",
              instruments: [{ method: "upi" }],
            },
            other: {
              name: "Other Payment Methods",
              instruments: [
                { method: "card" },
                { method: "netbanking" },
                { method: "wallet" },
                { method: "emi" },
              ],
            },
          },
          // UPI block is displayed first; other methods follow
          sequence: ["block.upi", "block.other"],
          // false → our two blocks are the only ones shown (no duplicates)
          preferences: { show_default_blocks: false },
        },
      },
      handler: async (response: RazorpaySuccessResponse) => {
        // Step 3 – Verify payment & persist order
        await handlePaymentSuccess(response, orderPayload);
      },
      modal: {
        ondismiss: () => {
          setIsSubmitting(false);
          toast("Payment cancelled. You can try again.", { icon: "ℹ️" });
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", () => {
      setIsSubmitting(false);
      toast.error("Payment failed. Please try again.");
    });
    rzp.open();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Step 3 – Verify signature & create order in DB
  // ─────────────────────────────────────────────────────────────────────────
  const handlePaymentSuccess = async (
    response: RazorpaySuccessResponse,
    orderPayload: ReturnType<typeof buildOrderPayload>
  ) => {
    try {
      const res = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
          orderPayload,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Payment verification failed");
      }

      const generatedOrderNumber =
        data.orderNumber || data.order?.orderNumber || "#150979";

      clearCart();
      router.push(
        `/checkout/success?orderNumber=${encodeURIComponent(generatedOrderNumber)}`
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      console.error("Payment verification error:", err);
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Form submit handler
  // ─────────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    if (!razorpayReady) {
      toast.error("Payment gateway is loading, please try again in a moment.");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = buildOrderPayload();
      const razorpayOrder = await createRazorpayOrder();

      if (!razorpayOrder) return;

      openRazorpayModal(
        razorpayOrder.order_id,
        razorpayOrder.amount,
        razorpayOrder.currency,
        orderPayload
      );
      // NOTE: isSubmitting stays true while the Razorpay modal is open.
      // It is reset inside ondismiss / payment.failed / handlePaymentSuccess.
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during checkout.";
      console.error("Checkout submission error:", err);
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !isSubmitting) return null;

  const inputClass =
    "w-full bg-dark-gray border border-white/10 rounded-sm px-4 py-3 focus:outline-none focus:border-accent text-sm tracking-wide transition-colors placeholder:text-gray-600 text-white";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2";

  return (
    <div className="container mx-auto px-4 lg:px-8 py-24 lg:py-32">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-accent mb-8 uppercase tracking-wider transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
        {/* Checkout Form */}
        <div className="lg:col-span-7">
          <h1 className="text-3xl md:text-4xl font-serif font-bold uppercase tracking-wider mb-10 pb-4 border-b border-white/10">
            Secure Checkout
          </h1>

          {error && (
            <div className="mb-8 p-4 bg-red-950/60 border border-red-500/50 rounded-sm text-red-300 flex items-center gap-3">
              <AlertCircle size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Contact Info */}
            <section>
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">
                1. Customer Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Full Name <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Email Address <span className="text-accent">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Phone Number <span className="text-accent">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </section>

            {/* Shipping Info */}
            <section>
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">
                2. Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Street Address <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className={inputClass}
                    placeholder="House no., street, locality (e.g. Anna Salai)"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    City <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Chennai"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    State / Province <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className={inputClass}
                    placeholder="Tamil Nadu"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    PIN Code <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className={inputClass}
                    placeholder="600006"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Country <span className="text-accent">*</span>
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={cn(inputClass, "appearance-none bg-dark-gray text-white")}
                  >
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section>
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">
                3. Payment Method
              </h2>

              <div className="space-y-4 mb-6">
                <label className="flex items-center gap-4 p-4 border border-accent bg-accent/10 rounded-sm cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="razorpay"
                    checked={true}
                    readOnly
                    className="accent-accent w-4 h-4"
                  />
                  <div className="flex flex-col">
                    <span className="uppercase tracking-wider text-sm font-semibold text-white">
                      Pay via Razorpay (UPI / Cards / NetBanking / Wallets)
                    </span>
                    <span className="text-xs text-gray-400 mt-0.5">
                      Fast, secure & instant payment via Razorpay
                    </span>
                  </div>
                </label>
              </div>

              <div className="p-6 border border-white/10 rounded-sm bg-dark-gray/30 space-y-3">
                <p className="text-xs text-gray-400">
                  After clicking &quot;Place Order&quot;, you will be redirected to
                  Razorpay&apos;s secure payment page where you can pay via UPI, Debit
                  / Credit Card, Net Banking, or Wallets.
                </p>
              </div>
            </section>

            <div className="flex items-center gap-3 text-sm text-gray-400 bg-dark-gray/50 p-4 border border-white/10 rounded-sm">
              <ShieldCheck className="w-5 h-5 text-accent shrink-0" />
              <p>
                Your transaction is encrypted end-to-end. We protect your privacy
                and purchase details.
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-lg shadow-xl shadow-accent/20"
              isLoading={isSubmitting}
              disabled={!razorpayReady || isSubmitting}
            >
              {isSubmitting
                ? "Processing..."
                : `Place Order • ${formatPrice(total)}`}
            </Button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-dark-gray/30 border border-white/10 rounded-sm p-8 sticky top-32">
            <h3 className="font-serif font-semibold text-xl uppercase tracking-wider mb-6 pb-4 border-b border-white/10">
              In Your Bag
            </h3>

            <div className="max-h-[400px] overflow-y-auto pr-4 mb-6 space-y-6">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex gap-4">
                  <div className="relative w-20 h-24 bg-dark-gray rounded-sm overflow-hidden shrink-0">
                    <Image
                      src={getImageUrl(item.images[0])}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="flex flex-col justify-center flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-semibold text-sm uppercase tracking-wide line-clamp-1 pr-2">
                        {item.name}
                      </h4>
                      <span className="font-serif text-accent">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-1">
                      Color: {item.selectedColor}
                    </p>
                    <p className="text-xs text-gray-400 mb-2">
                      Size: {item.selectedSize}
                    </p>
                    <p className="text-xs text-gray-500 uppercase">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex justify-between text-sm text-gray-300">
                <span className="uppercase tracking-wider">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-400">
                  <span className="uppercase tracking-wider">Coupon Discount ({appliedCoupon?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-300">
                <span className="uppercase tracking-wider">Shipping</span>
                <span>{formatPrice(shipping)}</span>
              </div>
            </div>

            {/* Apply Coupon Form */}
            <div className="pt-6 border-t border-white/10 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  disabled={loadingCoupon || !!appliedCoupon}
                  className="flex-1 bg-dark-gray border border-white/10 rounded-sm px-3 py-2 text-sm uppercase placeholder:normal-case focus:outline-none focus:border-accent text-white disabled:opacity-50 font-mono tracking-wider"
                />
                {appliedCoupon ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRemoveCoupon}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs px-4 h-10 shrink-0"
                  >
                    Remove
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyCoupon}
                    disabled={loadingCoupon || !couponCode.trim()}
                    className="border-white/20 text-white hover:bg-white/10 text-xs px-4 h-10 shrink-0"
                  >
                    {loadingCoupon ? "..." : "Apply"}
                  </Button>
                )}
              </div>
              {couponError && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {couponError}
                </p>
              )}
              {appliedCoupon && (
                <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                  Coupon applied successfully!
                </p>
              )}
            </div>

            <div className="flex justify-between items-end border-t border-white/10 pt-6 mt-6">
              <span className="text-lg font-semibold uppercase tracking-wider">
                Total
              </span>
              <span className="font-serif font-bold text-3xl text-accent">
                {formatPrice(total)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
