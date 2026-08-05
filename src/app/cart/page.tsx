"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { SectionTitle } from "@/components/common/section-title";

import { getImageUrl } from "@/types";
import { formatPrice } from "@/utils/format";

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCart();
  const [couponCode, setCouponCode] = React.useState("");

  const tax = Math.round(subtotal * 0.18); // 18% GST – rounded to whole rupees (matches checkout page)
  const shipping = subtotal > 2000 ? 0 : 150;
  const total = subtotal + tax + shipping;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 lg:px-8 py-32 text-center flex flex-col items-center">
        <div className="w-24 h-24 bg-dark-gray rounded-full flex items-center justify-center mb-8">
          <ShoppingBag className="w-10 h-10 text-gray-500" />
        </div>
        <h1 className="text-3xl md:text-5xl font-serif font-bold uppercase tracking-wider mb-6">Your Cart is Empty</h1>
        <p className="text-gray-400 mb-10 max-w-md mx-auto">
          Explore our collection of premium apparel, footwear, and timepieces to find something you'll love.
        </p>
        <Link href="/shop">
          <Button size="lg" className="px-12">Discover Collections</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-32">
      <Breadcrumb items={[{ label: "Shopping Cart" }]} />
      <SectionTitle title="Your Cart" align="left" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-white/10 text-sm font-semibold text-gray-400 uppercase tracking-wider">
            <div className="col-span-6">Product</div>
            <div className="col-span-3 text-center">Quantity</div>
            <div className="col-span-3 text-right">Total</div>
          </div>

          {items.map((item) => (
            <div key={item.cartItemId} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-6 border-b border-white/5">
              {/* Product Info */}
              <div className="col-span-1 md:col-span-6 flex gap-6">
                <div className="relative w-24 h-32 md:w-32 md:h-40 bg-dark-gray rounded-sm overflow-hidden shrink-0">
                  <Image src={getImageUrl(item.images[0])} alt={item.name} fill className="object-cover" sizes="(max-width: 768px) 96px, 128px" />
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="font-serif font-semibold text-lg md:text-xl uppercase tracking-wide mb-2">{item.name}</h3>
                  <p className="text-sm text-gray-400 mb-1">Color: <span className="text-white">{item.selectedColor}</span></p>
                  <p className="text-sm text-gray-400 mb-4">Size: <span className="text-white">{item.selectedSize}</span></p>
                  <button
                    onClick={() => removeItem(item.cartItemId)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-500 transition-colors w-fit"
                  >
                    <Trash2 className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div className="col-span-1 md:col-span-3 flex md:justify-center">
                <div className="flex items-center border border-white/20 rounded-sm">
                  <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} className="p-3 text-gray-400 hover:text-white transition-colors">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-semibold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} className="p-3 text-gray-400 hover:text-white transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="col-span-1 md:col-span-3 flex md:justify-end">
                <span className="font-serif font-semibold text-xl text-accent">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            </div>
          ))}

          {/* Coupon */}
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <input 
              type="text" 
              placeholder="Enter coupon code" 
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="bg-transparent border border-white/20 rounded-sm px-4 py-3 flex-1 focus:outline-none focus:border-accent text-sm uppercase tracking-wider"
            />
            <Button variant="outline" className="shrink-0 border-white/20 text-white hover:bg-white/10">Apply Coupon</Button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-dark-gray/30 border border-white/10 rounded-sm p-8 sticky top-32">
            <h3 className="font-serif font-semibold text-xl uppercase tracking-wider mb-6 pb-4 border-b border-white/10">Order Summary</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Estimated GST (18%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Complimentary" : formatPrice(shipping)}</span>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/10 pt-6 mb-8">
              <span className="text-lg font-semibold uppercase tracking-wider">Total</span>
              <span className="font-serif font-bold text-3xl text-accent">{formatPrice(total)}</span>
            </div>

            <Link href="/checkout" className="block w-full">
              <Button size="lg" className="w-full flex items-center justify-center gap-2">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <p className="text-center text-xs text-gray-500 mt-6">
              Taxes and shipping calculated at checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
