"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Product, getProductImageUrls } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/utils/format";

export function ProductCard({ product }: { product: Product }) {
  const [isHovered, setIsHovered] = React.useState(false);

  const imageUrls = getProductImageUrls(product);

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) /
          product.originalPrice) *
          100
      )
    : null;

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
      {/* Product Image */}
      <div className="relative block aspect-[4/5] overflow-hidden bg-dark-gray rounded-sm mb-4">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {product.isNew && <Badge>New</Badge>}

          {discount && discount > 0 && (
            <Badge variant="destructive">-{discount}%</Badge>
          )}
        </div>

        {/* Main Image */}
        <Image
          src={imageUrls[0]}
          alt={product.name}
          fill
          className={`object-cover transition-opacity duration-500 ${
            isHovered && imageUrls.length > 1
              ? "opacity-0"
              : "opacity-100"
          }`}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Alternate Image */}
        {imageUrls.length > 1 && (
          <Image
            src={imageUrls[1]}
            alt={`${product.name} alternate view`}
            fill
            className={`object-cover transition-opacity duration-500 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        )}
      </div>

      {/* Product Information */}
      <div className="flex flex-col flex-1">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">
          {typeof product.category === "string"
            ? product.category
            : "Catalog"}
        </p>


      </div>
    </motion.div>
  );
}