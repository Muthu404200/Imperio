"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  AlertCircle,
  Clock,
  CheckCircle2,
  Truck,
  Home,
  ChevronDown,
  Loader2,
  User,
  Phone,
  MapPin,
  CreditCard,
  Calendar,
  X,
  Eye,
} from "lucide-react";
import { formatPrice } from "@/utils/format";

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  image?: string;
}

interface OrderAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: OrderAddress;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  tax?: number;
  shippingFee?: number;
  discount?: number;
  couponApplied?: string;
  total: number;
  items: OrderItem[];
  orderStatus: "Pending" | "Confirmed" | "Shipped" | "Delivered";
  createdAt: string;
}

const STATUS_OPTIONS: ("Pending" | "Confirmed" | "Shipped" | "Delivered")[] = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      
      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error(`Failed to fetch orders (Status ${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data.orders || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading orders");
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (orderNumber: string, newStatus: string) => {
    setUpdatingId(orderNumber);

    try {
      const cleanParam = encodeURIComponent(orderNumber);
      const res = await fetch(`/api/admin/orders/${cleanParam}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error(`Failed to update status (Status ${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update order status");
      }

      // Update local state immediately
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === orderNumber || o._id === orderNumber
            ? { ...o, orderStatus: newStatus as any }
            : o
        )
      );

      if (selectedOrder && (selectedOrder.orderNumber === orderNumber || selectedOrder._id === orderNumber)) {
        setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: newStatus as any } : null));
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      (order.orderNumber && order.orderNumber.toLowerCase().includes(search.toLowerCase())) ||
      (order.customerName && order.customerName.toLowerCase().includes(search.toLowerCase())) ||
      (order.phone && order.phone.toLowerCase().includes(search.toLowerCase())) ||
      (order.email && order.email.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === "All" || order.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "Confirmed":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "Shipped":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "Delivered":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-zinc-800 text-zinc-400 border-zinc-700";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
              <ShoppingCart className="text-amber-400" /> Orders Management
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              View customer purchases, shipping addresses, and update fulfillment stages.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-3.5 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search by Order Number (#150979), customer name, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-white text-white text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold shrink-0">
              Filter Status:
            </span>
            <div className="flex flex-wrap gap-1">
              {["All", ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition border ${
                    statusFilter === st
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/50"
                      : "bg-zinc-900 text-gray-400 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Orders Table */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-zinc-900 border-b border-zinc-800 text-gray-400 font-medium">
              <tr>
                <th className="p-4">Order Number</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Shipping Address</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-20 text-gray-400">
                    <Loader2 className="animate-spin inline-block mr-2" size={20} />
                    Loading customer orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-20">
                    <ShoppingCart className="mx-auto mb-4 text-gray-600" size={48} />
                    <p className="text-gray-400">No matching customer orders found</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="p-4 font-mono font-bold text-amber-400">
                      {order.orderNumber}
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-white">{order.customerName}</div>
                      <div className="text-xs text-gray-400">{order.phone}</div>
                      <div className="text-xs text-gray-500">{order.email}</div>
                    </td>

                    <td className="p-4 text-xs text-gray-300 max-w-[200px] truncate">
                      {order.shippingAddress ? (
                        <>
                          {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                          {order.shippingAddress.state} - {order.shippingAddress.zipCode}
                        </>
                      ) : (
                        "N/A"
                      )}
                    </td>

                    <td className="p-4 text-xs font-semibold">
                      <span className="px-2.5 py-1 bg-zinc-800 border border-zinc-700 rounded text-amber-400">
                        {order.paymentMethod || "UPI"}
                      </span>
                    </td>

                    <td className="p-4 font-semibold text-emerald-400">
                      {formatPrice(order.total)}
                    </td>

                    <td className="p-4">
                      <div className="relative inline-block">
                        <select
                          value={order.orderStatus}
                          disabled={updatingId === order.orderNumber || updatingId === order._id}
                          onChange={(e) =>
                            handleStatusChange(order.orderNumber || order._id, e.target.value)
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase outline-none border transition appearance-none pr-8 cursor-pointer ${getStatusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-zinc-900 text-white">
                              {st}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={14}
                          className="absolute right-2 top-2.5 pointer-events-none text-current opacity-70"
                        />
                      </div>
                    </td>

                    <td className="p-4 text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="p-4 text-center">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"
                        title="View order details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-6">
                <div>
                  <h2 className="text-xl font-bold font-mono text-amber-400">
                    Order {selectedOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-lg bg-zinc-800 text-gray-400 hover:text-white hover:bg-zinc-700 transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Status Updater in Modal */}
              <div className="mb-6 p-4 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">Order Fulfillment Status:</span>
                <select
                  value={selectedOrder.orderStatus}
                  onChange={(e) => handleStatusChange(selectedOrder.orderNumber, e.target.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase outline-none border ${getStatusBadgeClass(
                    selectedOrder.orderStatus
                  )}`}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st} className="bg-zinc-900 text-white">
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer & Shipping info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-2">
                    <User size={14} /> Customer Info
                  </h3>
                  <p className="text-sm font-semibold">{selectedOrder.customerName}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1.5">
                    <Phone size={12} /> {selectedOrder.phone}
                  </p>
                  <p className="text-xs text-gray-400">{selectedOrder.email}</p>
                </div>

                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-2">
                    <MapPin size={14} /> Shipping Address
                  </h3>
                  {selectedOrder.shippingAddress && (
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {selectedOrder.shippingAddress.street}<br />
                      {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}<br />
                      {selectedOrder.shippingAddress.country}
                    </p>
                  )}
                </div>
              </div>

              {/* Ordered Products */}
              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                  Purchased Items
                </h3>
                <div className="divide-y divide-zinc-800 bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden">
                  {selectedOrder.items &&
                    selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-3.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-white">{item.name}</p>
                          <p className="text-gray-400 mt-0.5">
                            Size: {item.selectedSize || "Standard"} | Color: {item.selectedColor || "Default"} | Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold text-amber-400">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-gray-400">
                  <span>Subtotal:</span>
                  <span className="text-white font-medium">
                    {formatPrice(selectedOrder.subtotal || (selectedOrder.total - (selectedOrder.shippingFee || 0)))}
                  </span>
                </div>
                {selectedOrder.discount !== undefined && selectedOrder.discount > 0 && (
                  <div className="flex justify-between items-center text-emerald-400">
                    <span>Discount {selectedOrder.couponApplied ? `(${selectedOrder.couponApplied})` : ""}:</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                {selectedOrder.shippingFee !== undefined && (
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Shipping Fee:</span>
                    <span className="text-white font-medium">{formatPrice(selectedOrder.shippingFee)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center border-t border-zinc-800 pt-2 text-sm font-semibold mt-1">
                  <div className="flex items-center gap-2">
                    <CreditCard size={16} className="text-amber-400" />
                    <span className="text-gray-400">Payment Method:</span>
                    <span className="font-semibold text-white">{selectedOrder.paymentMethod || "UPI"}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 mr-2">Total Amount:</span>
                    <span className="font-bold text-emerald-400 text-lg">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
