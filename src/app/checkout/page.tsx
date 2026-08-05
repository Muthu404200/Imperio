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

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  
  const tax = Math.round(subtotal * 0.18); // 18% GST
  const shipping = subtotal > 2000 ? 0 : 150;
  const total = subtotal + tax + shipping;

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
  const [upiId, setUpiId] = React.useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // ── Field-by-field validation with individual toast messages ──
    if (!name.trim()) {
      showValidationError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      showValidationError("Please enter a valid email address.");
      return;
    }

    // Email format validation (client-side)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showValidationError("Please enter a valid email address.");
      return;
    }

    if (!phone.trim()) {
      showValidationError("Please enter your mobile number.");
      return;
    }

    // Phone format: 7–15 digits, allows leading +, spaces, hyphens
    const phoneClean = phone.trim().replace(/[\s\-()]/g, "");
    if (!/^\+?[0-9]{7,15}$/.test(phoneClean)) {
      showValidationError("Please enter a valid mobile number (7–15 digits).");
      return;
    }

    if (!street.trim()) {
      showValidationError("Please enter your delivery address.");
      return;
    }

    if (!city.trim()) {
      showValidationError("Please enter your city.");
      return;
    }

    if (!state.trim()) {
      showValidationError("Please select your state.");
      return;
    }

    if (!zipCode.trim()) {
      showValidationError("Please enter your PIN code.");
      return;
    }

    // Basic PIN code length check
    if (!/^\d{4,10}$/.test(zipCode.trim())) {
      showValidationError("Please enter a valid PIN code.");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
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
        paymentMethod: "UPI",
        upiId: upiId.trim(),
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
        tax,
        shippingFee: shipping,
        total,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error("Server returned invalid response format");
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to place order");
      }

      const generatedOrderNumber = data.orderNumber || data.order?.orderNumber || "#150979";
      clearCart();
      router.push(`/checkout/success?orderNumber=${encodeURIComponent(generatedOrderNumber)}`);
    } catch (err: any) {
      console.error("Checkout submission error:", err);
      setError(err.message || "An unexpected error occurred during checkout.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !isSubmitting) return null;

  const inputClass = "w-full bg-dark-gray border border-white/10 rounded-sm px-4 py-3 focus:outline-none focus:border-accent text-sm tracking-wide transition-colors placeholder:text-gray-600 text-white";
  const labelClass = "block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2";

  return (
    <div className="container mx-auto px-4 lg:px-8 py-24 lg:py-32">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-accent mb-8 uppercase tracking-wider transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
        {/* Checkout Form */}
        <div className="lg:col-span-7">
          <h1 className="text-3xl md:text-4xl font-serif font-bold uppercase tracking-wider mb-10 pb-4 border-b border-white/10">Secure Checkout</h1>
          
          {error && (
            <div className="mb-8 p-4 bg-red-950/60 border border-red-500/50 rounded-sm text-red-300 flex items-center gap-3">
              <AlertCircle size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Contact Info */}
            <section>
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">1. Customer Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className={labelClass}>Full Name <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>Email Address <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>Phone Number <span className="text-accent">*</span></label>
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
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">2. Shipping Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className={labelClass}>Street Address <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>City <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>State / Province <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>PIN Code <span className="text-accent">*</span></label>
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
                  <label className={labelClass}>Country <span className="text-accent">*</span></label>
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

            {/* Payment Method - UPI ONLY */}
            <section>
              <h2 className="text-xl font-serif mb-6 uppercase tracking-wider text-white">3. Payment Method</h2>
              
              <div className="space-y-4 mb-6">
                <label className="flex items-center gap-4 p-4 border border-accent bg-accent/10 rounded-sm cursor-pointer">
                  <input 
                    type="radio" 
                    name="payment" 
                    value="upi"
                    checked={true}
                    readOnly
                    className="accent-accent w-4 h-4"
                  />
                  <div className="flex flex-col">
                    <span className="uppercase tracking-wider text-sm font-semibold text-white">
                      UPI Payment (GPay, PhonePe, Paytm, BHIM)
                    </span>
                    <span className="text-xs text-gray-400 mt-0.5">
                      Fast, instant & safe UPI payment authorization
                    </span>
                  </div>
                </label>
              </div>

              <div className="p-6 border border-white/10 rounded-sm bg-dark-gray/30 space-y-3">
                <label className={labelClass}>VPA / UPI ID (Optional)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. mobile-number@upi or username@okaxis"
                  className={inputClass}
                />
                <p className="text-xs text-gray-400">
                  Enter your VPA / UPI ID or select your preferred UPI app at payment prompt.
                </p>
              </div>
            </section>
            
            <div className="flex items-center gap-3 text-sm text-gray-400 bg-dark-gray/50 p-4 border border-white/10 rounded-sm">
              <ShieldCheck className="w-5 h-5 text-accent shrink-0" />
              <p>Your transaction is encrypted end-to-end. We protect your privacy and purchase details.</p>
            </div>

            <Button type="submit" size="lg" className="w-full text-lg shadow-xl shadow-accent/20" isLoading={isSubmitting}>
              {isSubmitting ? "Processing Order..." : `Place Order • ${formatPrice(total)}`}
            </Button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-dark-gray/30 border border-white/10 rounded-sm p-8 sticky top-32">
            <h3 className="font-serif font-semibold text-xl uppercase tracking-wider mb-6 pb-4 border-b border-white/10">In Your Bag</h3>
            
            <div className="max-h-[400px] overflow-y-auto pr-4 mb-6 space-y-6">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex gap-4">
                  <div className="relative w-20 h-24 bg-dark-gray rounded-sm overflow-hidden shrink-0">
                    <Image src={getImageUrl(item.images[0])} alt={item.name} fill className="object-cover" sizes="80px" />
                  </div>
                  <div className="flex flex-col justify-center flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-semibold text-sm uppercase tracking-wide line-clamp-1 pr-2">{item.name}</h4>
                      <span className="font-serif text-accent">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-1">Color: {item.selectedColor}</p>
                    <p className="text-xs text-gray-400 mb-2">Size: {item.selectedSize}</p>
                    <p className="text-xs text-gray-500 uppercase">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex justify-between text-sm text-gray-300">
                <span className="uppercase tracking-wider">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-300">
                <span className="uppercase tracking-wider">Estimated GST (18%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-300">
                <span className="uppercase tracking-wider">Shipping</span>
                <span>{shipping === 0 ? "Complimentary" : formatPrice(shipping)}</span>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/10 pt-6 mt-6">
              <span className="text-lg font-semibold uppercase tracking-wider">Total</span>
              <span className="font-serif font-bold text-3xl text-accent">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
