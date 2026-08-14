"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Product, getProductImageUrls } from "@/types";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";
import { Button } from "@/components/ui/button";

export function ProductCard({ product }: { product: Product }) {
  const [isHovered, setIsHovered] = React.useState(false);

  const { addItem } = useCart();

  const {
    items: wishlistItems,
    addItem: addToWishlist,
    removeItem: removeFromWishlist,
  } = useWishlist();

  const productId = product._id || product.id;

  const imageUrls = getProductImageUrls(product);

  const isWishlisted = wishlistItems.some(
    (item) => (item._id || item.id) === productId
  );

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isWishlisted) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const defaultSize =
      product.sizes && product.sizes.length > 0
        ? product.sizes[0]
        : "Standard";

    const defaultColor =
      product.colors && product.colors.length > 0
        ? product.colors[0]
        : "Default";

    addItem(product, 1, defaultSize, defaultColor);
  };

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) /
          product.originalPrice) *
          100
      )
    : null;

  // Determine out-of-stock using backend stock as the single source of truth
  const isOutOfStock =
    product.stock === 0 ||
    product.soldOut === true ||
    product.status === "Sold Out";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group relative flex flex-col bg-transparent"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/shop/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden bg-dark-gray rounded-sm mb-4"
      >
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {isOutOfStock && <Badge variant="destructive">Sold Out</Badge>}
          {!isOutOfStock && product.isNew && <Badge>New</Badge>}

          {!isOutOfStock && discount && discount > 0 && (
            <Badge variant="destructive">-{discount}%</Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-rich-black/50 backdrop-blur-md text-white hover:text-accent hover:bg-rich-black transition-colors"
          aria-label="Toggle Wishlist"
        >
          <Heart
            className={cn(
              "w-4 h-4",
              isWishlisted && "fill-accent text-accent"
            )}
          />
        </button>

        {/* Images with Swap Effect */}
        <Image
          src={imageUrls[0]}
          alt={product.name}
          fill
          className={cn(
            "object-cover transition-opacity duration-500",
            isHovered && imageUrls.length > 1
              ? "opacity-0"
              : "opacity-100"
          )}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {imageUrls.length > 1 && (
          <Image
            src={imageUrls[1]}
            alt={`${product.name} alternate view`}
            fill
            className={cn(
              "object-cover transition-opacity duration-500",
              isHovered ? "opacity-100" : "opacity-0"
            )}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        )}

        {/* Quick Actions */}
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 p-4 flex gap-2 transition-transform duration-300 transform",
            isHovered ? "translate-y-0" : "translate-y-full"
          )}
        >
          {isOutOfStock ? (
            <div className="flex-1 flex items-center justify-center py-2 rounded-sm bg-rich-black/90 border border-red-500/50">
              <span className="text-red-400 text-xs font-semibold uppercase tracking-widest">Sold Out</span>
            </div>
          ) : (
            <Button
              className="flex-1 shadow-lg bg-rich-black/90 backdrop-blur hover:bg-accent text-white hover:text-primary border border-white/10"
              size="sm"
              onClick={handleAddToCart}
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              Add
            </Button>
          )}

          <Button
            className="w-10 px-0 shadow-lg bg-rich-black/90 backdrop-blur hover:bg-white/20 text-white border border-white/10"
            size="sm"
          >
            <Eye className="w-4 h-4" />
          </Button>
        </div>
      </Link>

      {/* Product Information */}
      <div className="flex flex-col flex-1">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">
          {typeof product.category === "string"
            ? product.category
            : "Catalog"}
        </p>

        <Link
          href={`/shop/${product.slug}`}
          className="hover:text-accent transition-colors"
        >
          <h3 className="font-serif font-semibold text-lg line-clamp-1 mb-1">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-3 mt-auto">
          <span className="font-sans font-semibold text-accent">
            {formatPrice(product.price)}
          </span>

          {product.originalPrice &&
            product.originalPrice > product.price && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
        </div>
      </div>
    </motion.div>
  );
}