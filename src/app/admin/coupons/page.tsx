"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Tag,
  AlertCircle,
  ArrowLeft,
  X,
  Calendar,
  Percent,
  CircleDollarSign,
  Ticket
} from "lucide-react";
import toast from "react-hot-toast";

interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minCartAmount: number;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminCouponsPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  // Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"fixed" | "percentage">("fixed");
  const [discountValue, setDiscountValue] = useState("");
  const [minCartAmount, setMinCartAmount] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    // Authenticate Admin
    fetch("/api/admin/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) {
          setAdmin(d.admin);
          loadCoupons();
        } else {
          router.push("/admin/login");
        }
      })
      .catch(() => router.push("/admin/login"))
      .finally(() => setLoadingAdmin(false));
  }, [router]);

  async function loadCoupons() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/coupons", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load coupons");
      }

      setCoupons(data.coupons || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading coupons");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    if (!code.trim()) {
      toast.error("Coupon code is required");
      setIsSubmitting(false);
      return;
    }

    if (!discountValue || Number(discountValue) <= 0) {
      toast.error("Discount value must be greater than 0");
      setIsSubmitting(false);
      return;
    }

    if (discountType === "percentage" && Number(discountValue) > 100) {
      toast.error("Percentage discount cannot exceed 100%");
      setIsSubmitting(false);
      return;
    }

    if (!expiryDate) {
      toast.error("Expiry date is required");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          discountType,
          discountValue: Number(discountValue),
          minCartAmount: minCartAmount ? Number(minCartAmount) : 0,
          expiryDate,
          isActive,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create coupon");
      }

      toast.success("Coupon created successfully");
      setIsModalOpen(false);
      // Reset form
      setCode("");
      setDiscountType("fixed");
      setDiscountValue("");
      setMinCartAmount("");
      setExpiryDate("");
      setIsActive(true);
      
      // Refresh list
      loadCoupons();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create coupon");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTargetId) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/coupons/${deleteTargetId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete coupon");
      }

      toast.success("Coupon deleted successfully");
      setCoupons((prev) => prev.filter((c) => c._id !== deleteTargetId));
      setDeleteTargetId(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete coupon");
    } finally {
      setIsDeleting(false);
    }
  }

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(search.toLowerCase())
  );

  if (loadingAdmin || !admin) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-accent uppercase tracking-widest animate-pulse">
          Verifying session...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/admin/dashboard"
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-gray-300 hover:text-white transition"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
              <Ticket className="text-accent w-8 h-8" />
              Coupons Management
            </h1>
            <p className="text-gray-400 text-sm mt-1">Manage active promo discounts and coupon codes</p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-white text-black px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
          >
            <Plus size={18} />
            Create Coupon
          </button>
        </div>

        {/* Search */}
        <div className="mb-6 relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-3.5 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search coupons by code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-white text-white"
          />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-905/30 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Coupons Table */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full">
            <thead className="bg-zinc-900">
              <tr className="text-left text-gray-400 font-medium">
                <th className="p-4">Coupon Code</th>
                <th className="p-4">Discount Type</th>
                <th className="p-4">Value</th>
                <th className="p-4">Min Order</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-20 text-gray-400">
                    Loading coupons...
                  </td>
                </tr>
              ) : filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-20 text-gray-400">
                    <Tag className="mx-auto mb-4 text-gray-600 w-12 h-12" />
                    No coupons found
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => {
                  const hasExpired = new Date(coupon.expiryDate) < new Date();

                  return (
                    <tr
                      key={coupon._id}
                      className="border-t border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="p-4 font-mono font-bold text-accent tracking-wider uppercase">
                        {coupon.code}
                      </td>

                      <td className="p-4 text-gray-300 capitalize">
                        {coupon.discountType === "fixed" ? "Fixed Amount" : "Percentage"}
                      </td>

                      <td className="p-4 font-semibold text-emerald-400">
                        {coupon.discountType === "fixed"
                          ? `₹${coupon.discountValue}`
                          : `${coupon.discountValue}%`}
                      </td>

                      <td className="p-4 text-gray-400">
                        {coupon.minCartAmount > 0 ? `₹${coupon.minCartAmount}` : "None"}
                      </td>

                      <td className="p-4 text-gray-300 text-sm">
                        {new Date(coupon.expiryDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {hasExpired && (
                          <span className="text-red-400 text-xs ml-2 font-semibold uppercase">
                            Expired
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                            coupon.isActive && !hasExpired
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {coupon.isActive && !hasExpired ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => setDeleteTargetId(coupon._id)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition"
                            title="Delete coupon"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Create Coupon Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 sm:p-8 max-w-lg w-full shadow-2xl overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                  <Ticket className="text-accent w-5 h-5" />
                  Create Promo Coupon
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-lg bg-zinc-800 text-gray-400 hover:text-white hover:bg-zinc-700 transition"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateCoupon} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-450 mb-2">
                    Coupon Code (Unique, e.g. IMPERIO100) <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="IMPERIO100"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-white focus:ring-1 focus:ring-white transition uppercase font-mono tracking-wider"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-450 mb-2">
                      Discount Type <span className="text-accent">*</span>
                    </label>
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as "fixed" | "percentage")}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-white transition"
                    >
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="percentage">Percentage (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-450 mb-2">
                      {discountType === "fixed" ? "Discount (₹)" : "Discount (%)"} <span className="text-accent">*</span>
                    </label>
                    <div className="relative">
                      {discountType === "fixed" ? (
                        <CircleDollarSign className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
                      ) : (
                        <Percent className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
                      )}
                      <input
                        type="number"
                        required
                        min="1"
                        max={discountType === "percentage" ? "100" : undefined}
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder={discountType === "fixed" ? "100" : "10"}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 pl-11 text-white outline-none focus:border-white transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-450 mb-2">
                      Min. Cart Amount (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={minCartAmount}
                      onChange={(e) => setMinCartAmount(e.target.value)}
                      placeholder="0"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-white transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-450 mb-2">
                      Expiry Date <span className="text-accent">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 text-gray-500 w-5 h-5 pointer-events-none" />
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 pl-11 text-white outline-none focus:border-white transition cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-450 mb-2">
                    Status
                  </label>
                  <select
                    value={isActive ? "active" : "inactive"}
                    onChange={(e) => setIsActive(e.target.value === "active")}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white outline-none focus:border-white transition"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-white hover:bg-gray-200 text-black font-semibold transition disabled:opacity-50"
                  >
                    {isSubmitting ? "Creating..." : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTargetId && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
              <h2 className="text-xl font-bold mb-2">Delete Coupon</h2>
              <p className="text-gray-400 mb-6">
                Are you sure you want to delete this promo coupon? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteTargetId(null)}
                  className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium transition disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
