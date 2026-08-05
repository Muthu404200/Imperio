"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Home,
  AlertCircle,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { formatPrice } from "@/utils/format";
import { getImageUrl } from "@/types";

interface OrderTrackingData {
  orderNumber: string;
  orderStatus: "Pending" | "Confirmed" | "Shipped" | "Delivered";
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  subtotal?: number;
  tax?: number;
  shippingFee?: number;
  items: {
    name: string;
    quantity: number;
    price: number;
    selectedSize?: string;
    selectedColor?: string;
    image?: string;
  }[];
  shippingCity?: string;
  shippingState?: string;
  createdAt: string;
  updatedAt?: string;
}

const STAGES = [
  { id: "Pending", label: "Pending", desc: "Order received & pending verification", icon: Clock },
  { id: "Confirmed", label: "Confirmed", desc: "Order confirmed & being packed", icon: CheckCircle2 },
  { id: "Shipped", label: "Shipped", desc: "Handed to courier for delivery", icon: Truck },
  { id: "Delivered", label: "Delivered", desc: "Successfully delivered to recipient", icon: Home },
];

export function OrderTrackingContent() {
  const searchParams = useSearchParams();
  const initialOrderNum = searchParams.get("orderNumber") || "";

  const [inputOrderNumber, setInputOrderNumber] = React.useState(initialOrderNum);
  const [order, setOrder] = React.useState<OrderTrackingData | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [searched, setSearched] = React.useState(false);

  React.useEffect(() => {
    if (initialOrderNum) {
      handleTrackOrder(initialOrderNum);
    }
  }, [initialOrderNum]);

  const handleTrackOrder = async (queryNum?: string) => {
    const numToSearch = (queryNum !== undefined ? queryNum : inputOrderNumber).trim();
    if (!numToSearch) {
      setError("Please enter your Order Number");
      return;
    }

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const cleanParam = encodeURIComponent(numToSearch);
      const res = await fetch(`/api/orders/${cleanParam}`, { cache: "no-store" });
      
      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error("Server returned invalid response format");
      }

      if (!res.ok || !data.success || !data.order) {
        throw new Error(data.message || "Order not found. Please check your order number.");
      }

      setOrder(data.order);
    } catch (err: any) {
      console.error(err);
      setOrder(null);
      setError(err.message || "Order not found");
    } finally {
      setLoading(false);
    }
  };

  const getStageIndex = (status: string) => {
    switch (status) {
      case "Pending":
        return 0;
      case "Confirmed":
        return 1;
      case "Shipped":
        return 2;
      case "Delivered":
        return 3;
      default:
        return 0;
    }
  };

  const currentStageIdx = order ? getStageIndex(order.orderStatus) : -1;

  return (
    <div className="container mx-auto px-4 lg:px-8 py-24 lg:py-32 min-h-[85vh]">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: "Order Tracking" },
        ]}
      />

      <div className="max-w-4xl mx-auto mt-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-serif font-bold uppercase tracking-wider mb-4 text-white">
            Track Your Order
          </h1>
          <p className="text-gray-400 text-sm md:text-base max-w-lg mx-auto">
            Enter your customer Order Number (e.g. <span className="text-accent font-mono font-semibold">#150979</span>) to check current shipment & order progress.
          </p>
        </div>

        {/* Tracking Input Card */}
        <div className="bg-dark-gray/40 border border-white/10 p-6 md:p-8 rounded-sm mb-12 shadow-2xl backdrop-blur-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTrackOrder();
            }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 text-gray-500 w-5 h-5" />
              <input
                type="text"
                placeholder="Enter Order Number (e.g. #150979)"
                value={inputOrderNumber}
                onChange={(e) => setInputOrderNumber(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-sm py-3.5 pl-12 pr-4 outline-none focus:border-accent text-white text-sm font-mono tracking-wider transition-colors placeholder:text-gray-600"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 shadow-lg shadow-accent/20 shrink-0 font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" /> Searching...
                </>
              ) : (
                <>
                  Track Order <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </form>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-red-950/60 border border-red-500/40 rounded-sm text-red-300 flex items-center gap-3 text-sm"
            >
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </div>

        {/* Order Details & Progress */}
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            {/* Header info bar */}
            <div className="bg-dark-gray/30 border border-white/10 p-6 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-widest block mb-1">
                  Order Number
                </span>
                <span className="text-2xl md:text-3xl font-serif font-bold text-accent">
                  {order.orderNumber}
                </span>
              </div>

              <div className="flex flex-wrap gap-4 text-left md:text-right">
                <div>
                  <span className="text-xs text-gray-500 uppercase tracking-widest block mb-1">
                    Order Date
                  </span>
                  <span className="text-sm font-mono text-gray-300">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 uppercase tracking-widest block mb-1">
                    Current Status
                  </span>
                  <span className="inline-block px-3 py-1 bg-accent/20 text-accent border border-accent/40 rounded-full text-xs font-bold uppercase tracking-wider">
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Order Progress Stepper */}
            <div className="bg-dark-gray/30 border border-white/10 p-6 md:p-10 rounded-sm">
              <h3 className="font-serif text-xl uppercase tracking-wider mb-8 text-white">
                Delivery Timeline
              </h3>

              <div className="relative">
                {/* Connecting Line */}
                <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-white/10 -translate-y-1/2 z-0" />
                <div
                  className="hidden md:block absolute top-1/2 left-0 h-1 bg-accent -translate-y-1/2 z-0 transition-all duration-500"
                  style={{
                    width: `${(currentStageIdx / (STAGES.length - 1)) * 100}%`,
                  }}
                />

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                  {STAGES.map((stage, idx) => {
                    const Icon = stage.icon;
                    const isCompleted = idx <= currentStageIdx;
                    const isCurrent = idx === currentStageIdx;

                    return (
                      <div
                        key={stage.id}
                        className="flex md:flex-col items-center gap-4 md:text-center"
                      >
                        <div
                          className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-300 shrink-0 ${
                            isCurrent
                              ? "bg-accent text-black border-accent ring-4 ring-accent/30 shadow-lg shadow-accent/50 scale-110"
                              : isCompleted
                              ? "bg-accent/20 text-accent border-accent"
                              : "bg-dark-gray text-gray-600 border-white/10"
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>

                        <div>
                          <p
                            className={`font-serif text-base uppercase tracking-wider font-semibold ${
                              isCompleted ? "text-white" : "text-gray-500"
                            }`}
                          >
                            {stage.label}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 max-w-[180px]">
                            {stage.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Items & Summary */}
            <div className="bg-dark-gray/30 border border-white/10 p-6 md:p-8 rounded-sm">
              <h3 className="font-serif text-xl uppercase tracking-wider mb-6 pb-4 border-b border-white/10 text-white">
                Ordered Items
              </h3>

              <div className="divide-y divide-white/10 mb-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="py-4 flex items-center gap-4">
                    <div className="relative w-16 h-20 bg-dark-gray rounded-sm overflow-hidden shrink-0">
                      {item.image ? (
                        <Image
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <Package className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <h4 className="font-semibold text-sm uppercase tracking-wide text-white mb-1">
                        {item.name}
                      </h4>
                      <p className="text-xs text-gray-400">
                        Size: {item.selectedSize || "Standard"} | Color:{" "}
                        {item.selectedColor || "Default"}
                      </p>
                      <p className="text-xs text-gray-500 uppercase mt-1">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-serif font-semibold text-accent">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm text-gray-300">
                <div>
                  <span className="uppercase tracking-wider text-xs text-gray-500 block">
                    Payment Method
                  </span>
                  <span className="font-semibold text-white">
                    {order.paymentMethod || "UPI"}
                  </span>
                </div>

                <div className="text-left sm:text-right">
                  <span className="uppercase tracking-wider text-xs text-gray-500 block">
                    Total Amount
                  </span>
                  <span className="font-serif text-2xl font-bold text-accent">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container mx-auto px-4 lg:px-8 py-32 text-center min-h-[85vh] flex items-center justify-center">
          <div className="text-gray-400 animate-pulse">Loading...</div>
        </div>
      }
    >
      <OrderTrackingContent />
    </React.Suspense>
  );
}
