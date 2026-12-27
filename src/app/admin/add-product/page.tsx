"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  UploadCloud,
  X,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface UploadedImage {
  secure_url: string;
  public_id: string;
}

const CATEGORIES = ["T-Shirts", "Shoes", "Watches","Pants","Other"];
const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "7", "8", "9", "10", "11", "One Size"];
const PRESET_COLORS = ["Black", "White", "Silver", "Gold", "Navy", "Brown", "Grey"];

export default function AddProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("T-Shirts");
  const [brand, setBrand] = useState("LUXE");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [stock, setStock] = useState("10");

  const [selectedSizes, setSelectedSizes] = useState<string[]>(["M", "L"]);
  const [selectedColors, setSelectedColors] = useState<string[]>(["Black"]);
  const [featuresInput, setFeaturesInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  const [featured, setFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isNew, setIsNew] = useState(true);

  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("file", files[i]);
    }

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to upload image");
      }

      if (data.images && Array.isArray(data.images)) {
        setImages((prev) => [...prev, ...data.images]);
      } else if (data.image) {
        setImages((prev) => [...prev, data.image]);
      } else if (data.secure_url && data.public_id) {
        setImages((prev) => [
          ...prev,
          { secure_url: data.secure_url, public_id: data.public_id },
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error uploading images to Cloudinary");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (index: number) => {
    const targetImage = images[index];
    setImages((prev) => prev.filter((_, i) => i !== index));

    if (targetImage?.public_id) {
      try {
        await fetch("/api/upload/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: targetImage.public_id }),
        });
      } catch (err) {
        console.error("Failed to delete draft image from Cloudinary:", err);
      }
    }
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) return setError("Product name is required.");
    if (!description.trim()) return setError("Product description is required.");
    if (!price || Number(price) <= 0) return setError("Please enter a valid price.");
    if (images.length === 0) return setError("Please upload at least one image.");

    setSubmitting(true);

    try {
      const features = featuresInput
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean);
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        name: name.trim(),
        description: description.trim(),
        category,
        brand: brand.trim(),
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        stock: Number(stock) || 0,
        images,
        sizes: selectedSizes,
        colors: selectedColors,
        features,
        tags,
        featured,
        isTrending,
        isNew,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create product");
      }

      setSuccess("Product created successfully! Redirecting...");
      setTimeout(() => {
        router.push("/admin/products");
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while creating product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 md:p-12 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Top Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/admin/products"
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-gray-300 hover:text-white transition"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Add New Product</h1>
            <p className="text-gray-400 text-sm mt-1">
              Upload images to Cloudinary and define details for your store catalog.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/40 border border-red-500/50 rounded-xl text-red-300 flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-900/40 border border-emerald-500/50 rounded-xl text-emerald-300 flex items-center gap-3">
            <CheckCircle2 size={20} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Image Upload */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-2">Product Images</h2>
            <p className="text-gray-400 text-sm mb-4">
              Upload high-quality images. The first image will be used as the primary display.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              {images.map((img, index) => (
                <div
                  key={index}
                  className="relative aspect-square rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800 group"
                >
                  <Image
                    src={img.secure_url}
                    alt={`Product preview ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-white transition opacity-90 group-hover:opacity-100"
                    title="Remove image"
                  >
                    <X size={14} />
                  </button>
                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500 text-black">
                      Cover
                    </span>
                  )}
                </div>
              ))}

              <label className="relative aspect-square rounded-lg border-2 border-dashed border-zinc-700 hover:border-white bg-zinc-800/50 hover:bg-zinc-800 flex flex-col items-center justify-center cursor-pointer transition p-4 text-center">
                {uploading ? (
                  <Loader2 className="animate-spin text-gray-400 mb-2" size={24} />
                ) : (
                  <UploadCloud className="text-gray-400 mb-2" size={24} />
                )}
                <span className="text-xs text-gray-300 font-medium">
                  {uploading ? "Uploading..." : "Upload Image"}
                </span>
                <span className="text-[10px] text-gray-500 mt-1">PNG, JPG up to 5MB</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Section 2: General Information */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-semibold mb-4">Basic Details</h2>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Product Title <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Classic Oversized Cotton T-Shirt"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Description <span className="text-amber-400">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Describe product materials, fit, and craftsmanship..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Brand</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Inventory */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-semibold mb-4">Pricing & Stock</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Price (₹) <span className="text-amber-400">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="99.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Original Price (₹) (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="129.00"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Stock Level <span className="text-amber-400">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 4: Variants & Badges */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h2 className="text-xl font-semibold">Variants & Options</h2>

            {/* Sizes */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Available Sizes</label>
              <div className="flex flex-wrap gap-2">
                {PRESET_SIZES.map((size) => {
                  const isSelected = selectedSizes.includes(size);
                  return (
                    <button
                      type="button"
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase border transition ${
                        isSelected
                          ? "bg-white text-black border-white"
                          : "bg-black text-gray-400 border-zinc-800 hover:border-zinc-600"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colors */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Available Colors</label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((col) => {
                  const isSelected = selectedColors.includes(col);
                  return (
                    <button
                      type="button"
                      key={col}
                      onClick={() => toggleColor(col)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase border transition ${
                        isSelected
                          ? "bg-white text-black border-white"
                          : "bg-black text-gray-400 border-zinc-800 hover:border-zinc-600"
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Features list */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Features (One per line)
              </label>
              <textarea
                rows={3}
                placeholder="100% Organic Heavyweight Cotton&#10;Pre-shrunk finish&#10;Tailored relaxed fit"
                value={featuresInput}
                onChange={(e) => setFeaturesInput(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                placeholder="summer, luxury, streetwear, signature"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 outline-none focus:border-white text-white"
              />
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-700 bg-black text-amber-500 focus:ring-0"
                />
                <span className="text-sm font-medium">Featured Collection</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-700 bg-black text-amber-500 focus:ring-0"
                />
                <span className="text-sm font-medium">Trending Now</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-700 bg-black text-amber-500 focus:ring-0"
                />
                <span className="text-sm font-medium">New Arrival Badge</span>
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-4">
            <Link
              href="/admin/products"
              className="px-6 py-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white font-medium transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex items-center gap-2 px-8 py-3 rounded-lg bg-white text-black font-semibold hover:bg-gray-200 transition disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Saving Product...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Publish Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
