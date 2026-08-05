"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const rawOrderNumber = searchParams.get("orderNumber");
  const orderNumber = rawOrderNumber || "#150979";

  return (
    <div className="container mx-auto px-4 lg:px-8 py-32 text-center min-h-[70vh] flex flex-col justify-center items-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 200, delay: 0.2 }}
        className="w-24 h-24 bg-accent/20 text-accent rounded-full flex items-center justify-center mb-8 mx-auto"
      >
        <CheckCircle2 className="w-12 h-12" />
      </motion.div>
      
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-4xl md:text-5xl font-serif font-bold uppercase tracking-wider mb-4 text-white"
      >
        Order Confirmed
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-gray-400 mb-8 max-w-lg mx-auto"
      >
        Thank you for your purchase! Your order has been placed successfully and is currently being processed.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-dark-gray/30 border border-white/10 p-6 rounded-sm mb-10 max-w-md mx-auto w-full space-y-4"
      >
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Your Order Number</p>
          <p className="text-3xl font-serif font-bold text-accent">{orderNumber}</p>
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-sm px-4">
          <span className="text-gray-400 uppercase tracking-wider">Current Status</span>
          <span className="px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-xs font-semibold uppercase tracking-wider">
            Pending
          </span>
        </div>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <Link href={`/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`}>
          <Button size="lg" className="px-8 flex items-center gap-2 shadow-xl shadow-accent/20">
            <Truck className="w-5 h-5" /> Track Order Status
          </Button>
        </Link>

        <Link href="/shop">
          <Button size="lg" variant="outline" className="px-8 flex items-center gap-2 border-white/20 hover:border-white">
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 lg:px-8 py-32 text-center min-h-[70vh] flex flex-col justify-center items-center">
          <div className="text-gray-400 animate-pulse">Loading...</div>
        </div>
      }
    >
      <CheckoutSuccessContent />
    </React.Suspense>
  );
}
