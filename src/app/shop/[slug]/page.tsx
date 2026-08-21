"use client";

import * as React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Heart, Minus, Plus, ShoppingBag, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionTitle } from "@/components/common/section-title";
import productsData from "@/data/products.json";
import { Product, getProductImageUrls } from "@/types";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";

export default function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = React.use(params);
  const slug = resolvedParams.slug;

  const [product, setProduct] = React.useState<Product | null>(null);
  const [loading, setLoading] = React.useState(true);

  const { addItem } = useCart();
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = React.useState<string>("");
  const [selectedColor, setSelectedColor] = React.useState<string>("");
  const [selectedImage, setSelectedImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);

  React.useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const res = await fetch(`/api/products/${slug}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.product) {
            const p = data.product;
            const mapped: Product = {
              ...p,
              id: p._id || p.id || p.slug,
            };
            setProduct(mapped);
            if (mapped.sizes && mapped.sizes.length > 0) setSelectedSize(mapped.sizes[0]);
            if (mapped.colors && mapped.colors.length > 0) setSelectedColor(mapped.colors[0]);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch product from API, checking static data:", err);
      }

      const found = (productsData as Product[]).find((p) => p.slug === slug);
      if (found) {
        setProduct(found);
        if (found.sizes && found.sizes.length > 0) setSelectedSize(found.sizes[0]);
        if (found.colors && found.colors.length > 0) setSelectedColor(found.colors[0]);
      }
      setLoading(false);
    }

    fetchProduct();
  }, [slug]);

  if (loading) {
    return <div className="container mx-auto px-4 py-32 text-center text-gray-400">Loading product...</div>;
  }

  if (!product) {
    notFound();
  }

  const productId = product._id || product.id;
  const imageUrls = getProductImageUrls(product);
  const isWishlisted = wishlistItems.some((item) => (item._id || item.id) === productId);

  const handleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = () => {
    addItem(product, quantity, selectedSize || "Standard", selectedColor || "Default");
  };

  const categoryName = typeof product.category === "string" ? product.category : (product.category as any)?.name || "Shop";

  // Related products
  const relatedProducts = (productsData as Product[])
    .filter((p) => p.category === categoryName && p.id !== product.id)
    .slice(0, 4);

  // Determine out-of-stock status using the backend stock field as source of truth
  const isOutOfStock =
    product.stock === 0 ||
    product.soldOut === true ||
    product.status === "Sold Out";

  // Schema.org JSON-LD structured data for SEO
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://imperio.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: imageUrls,
    description: product.description,
    sku: product.slug,
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/shop/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability: isOutOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  return (
    <div className="container mx-auto px-4 lg:px-8 py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumb
        items={[
          { label: "Shop", href: "/shop" },
          { label: categoryName, href: `/shop?category=${categoryName}` },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-32">
        {/* Product Images */}
        <div className="flex flex-col-reverse md:flex-row gap-4 lg:gap-6">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-visible no-scrollbar shrink-0">
            {imageUrls.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={cn(
                  "relative w-20 h-24 sm:w-24 sm:h-32 bg-dark-gray rounded-sm overflow-hidden shrink-0 transition-all",
                  selectedImage === index ? "ring-2 ring-accent" : "opacity-60 hover:opacity-100"
                )}
              >
                <Image src={image} alt={`Thumbnail ${index + 1}`} fill className="object-cover" sizes="(max-width: 640px) 80px, 96px" />
              </button>
            ))}
          </div>

          {/* Main Image */}
          <div className="relative w-full aspect-[4/5] bg-dark-gray rounded-sm overflow-hidden group">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <Image
                  src={imageUrls[selectedImage] || imageUrls[0]}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col pt-4">
          <h1 className="text-3xl md:text-4xl font-serif font-bold uppercase tracking-wider mb-4">
            {product.name}
          </h1>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-semibold text-accent">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-lg text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-gray-400 font-light leading-relaxed">{product.description}</p>
          </div>

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold uppercase tracking-wider text-gray-300">
                  Color
                </span>
                <span className="text-sm text-gray-500">{selectedColor}</span>
              </div>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      "px-4 py-2 border rounded-sm text-sm uppercase tracking-wider transition-colors",
                      selectedColor === color
                        ? "border-accent text-accent"
                        : "border-white/20 text-gray-400 hover:border-white/50"
                    )}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold uppercase tracking-wider text-gray-300">
                  Size
                </span>
                <button className="text-xs text-gray-500 underline underline-offset-4 hover:text-accent">
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "px-4 py-2 border rounded-sm text-sm uppercase tracking-wider transition-colors min-w-[3rem]",
                      selectedSize === size
                        ? "border-accent text-accent bg-accent/10"
                        : "border-white/20 text-gray-400 hover:border-white/50 hover:bg-white/5"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            {isOutOfStock ? (
              <div className="flex-1 flex items-center justify-center gap-3 py-4 border border-red-500/50 rounded-sm bg-red-950/20">
                <span className="text-red-400 font-semibold uppercase tracking-widest text-sm">Out of Stock</span>
              </div>
            ) : (
              <>
                <div className="flex items-center border border-white/20 rounded-sm w-fit shrink-0">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-gray-400 hover:text-white transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 text-gray-400 hover:text-white transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                <Button onClick={handleAddToCart} className="flex-1 shadow-xl shadow-accent/20">
                  <ShoppingBag className="w-5 h-5 mr-3" />
                  Add to Cart
                </Button>
              </>
            )}

            <button
              onClick={handleWishlist}
              className="p-4 border border-white/20 rounded-sm hover:border-accent hover:bg-accent/5 transition-colors group flex items-center justify-center shrink-0"
              aria-label="Toggle Wishlist"
            >
              <Heart
                className={cn(
                  "w-6 h-6 transition-colors",
                  isWishlisted ? "fill-accent text-accent" : "text-gray-400 group-hover:text-accent"
                )}
              />
            </button>
          </div>

          {/* Features / Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-white/10">
            <div className="flex items-center gap-3 text-gray-400">
              <Truck className="w-5 h-5 text-accent" />
              <span className="text-sm tracking-wide">Complimentary Shipping</span>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <RotateCcw className="w-5 h-5 text-accent" />
              <span className="text-sm tracking-wide">7-Day Returns</span>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <ShieldCheck className="w-5 h-5 text-accent" />
              <span className="text-sm tracking-wide">Authenticity Guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {/* {relatedProducts.length > 0 && (
        <div className="border-t border-white/10 pt-24">
          <SectionTitle
            title="Complete The Look"
            subtitle="Curated pieces to complement your style."
            align="left"
          />
          <ProductGrid products={relatedProducts} className="mt-12" />
        </div>
      )} */}
    </div>
  );
}
