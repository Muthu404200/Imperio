"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  AlertCircle,
} from "lucide-react";
import { getImageUrl } from "@/types";
import { formatPrice } from "@/utils/format";

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  soldOut: boolean;
  status: string;
  category?: string | { name: string };
  images: (string | { secure_url: string; public_id?: string })[];
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/products?limit=100", {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await res.json();
      setProducts(data.products || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading products");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTargetId) return;
    const targetId = deleteTargetId;
    const previousProducts = [...products];

    // Optimistic UI Update
    setProducts((prev) => prev.filter((p) => p._id !== targetId));
    setDeleteTargetId(null);
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/products/${targetId}`, {
        method: "DELETE",
      });

      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error(`Failed to delete product (Status ${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete product");
      }
    } catch (err: any) {
      console.error(err);
      // Revert optimistic update on failure
      setProducts(previousProducts);
      alert(err.message || "Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  }

  const filteredProducts = products.filter((product) => {
    const catName = typeof product.category === "string" ? product.category : product.category?.name || "";
    return (
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      catName.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Products</h1>
          <p className="text-gray-400 text-sm mt-1">Manage all store products</p>
        </div>

        <Link
          href="/admin/add-product"
          className="flex items-center gap-2 bg-white text-black px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6 relative w-full sm:max-w-md">
        <Search
          className="absolute left-4 top-3.5 text-gray-500"
          size={18}
        />
        <input
          type="text"
          placeholder="Search products by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-white text-white"
        />
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-3">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full">
          <thead className="bg-zinc-900">
            <tr className="text-left text-gray-400 font-medium">
              <th className="p-4">Image</th>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-20 text-gray-400">
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-20">
                  <Package className="mx-auto mb-4 text-gray-600" size={50} />
                  <p className="text-gray-400">No products found</p>
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const categoryDisplay = typeof product.category === "string" ? product.category : product.category?.name || "-";
                const imageUrl = getImageUrl(product.images[0]);

                return (
                  <tr
                    key={product._id}
                    className="border-t border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-zinc-800">
                        <Image
                          src={imageUrl}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="60px"
                        />
                      </div>
                    </td>

                    <td className="p-4 font-medium">{product.name}</td>

                    <td className="p-4 text-gray-400">{categoryDisplay}</td>

                    <td className="p-4 text-emerald-400 font-medium">
                      {formatPrice(product.price)}
                    </td>

                    <td className="p-4">{product.stock}</td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          product.soldOut || product.status === "Sold Out"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {product.status || (product.soldOut ? "Sold Out" : "Available")}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center gap-3">
                        <Link
                          href={`/admin/products/${product._id}/edit`}
                          className="p-2 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10 rounded-lg transition"
                          title="Edit product"
                        >
                          <Pencil size={18} />
                        </Link>

                        <button
                          onClick={() => setDeleteTargetId(product._id)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition"
                          title="Delete product"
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

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-xl font-bold mb-2">Delete Product</h2>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this product? This action will also delete all associated Cloudinary images and cannot be undone.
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
  );
}