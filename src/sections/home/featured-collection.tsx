"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const COLLECTIONS = [
  {
    title: "Signature Timepieces",
    image:
      "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=Watches",
    span: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Essential Apparel",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=T-Shirts",
    span: "md:col-span-1 md:row-span-1",
  },
  {
    title: "Premium Footwear",
    image:
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=Shoes",
    span: "md:col-span-1 md:row-span-1",
  },
];

export function FeaturedCollection() {
  return (
    <section className="bg-black py-16 sm:py-20 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:mb-12 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="mb-4 text-3xl font-serif font-bold uppercase tracking-wider sm:text-4xl md:text-5xl">
              Curated <span className="text-accent">Collections</span>
            </h2>

            <p className="max-w-lg text-sm leading-relaxed text-gray-400 sm:text-base">
              Explore our handpicked selections designed for the modern
              connoisseur of style.
            </p>
          </div>

          {/* Desktop View All */}
          <Link href="/shop" className="hidden md:block">
            <Button
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              View All Collections
            </Button>
          </Link>
        </div>

        {/* Collections Grid */}
        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            md:grid-cols-3
            md:grid-rows-2
            md:h-[600px]
          "
        >
          {COLLECTIONS.map((collection, index) => (
            <motion.div
              key={collection.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.6,
                delay: index * 0.1,
              }}
              className={`
                group
                relative
                h-[380px]
                overflow-hidden
                rounded-sm
                sm:h-[400px]
                md:h-auto
                ${collection.span}
              `}
            >
              {/* Image */}
              <Image
                src={collection.image}
                alt={collection.title}
                fill
                priority={index === 0}
                className="
                  object-cover
                  transition-transform
                  duration-700
                  group-hover:scale-105
                "
                sizes="
                  (max-width: 640px) 100vw,
                  (max-width: 1024px) 50vw,
                  66vw
                "
              />

              {/* Gradient Overlay */}
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-t
                  from-black/80
                  via-black/20
                  to-transparent
                  transition-opacity
                  duration-300
                  group-hover:opacity-90
                "
              />

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6 md:p-8">
                <h3
                  className="
                    mb-3
                    translate-y-4
                    text-xl
                    font-serif
                    font-bold
                    uppercase
                    tracking-wider
                    text-white
                    transition-transform
                    duration-300
                    group-hover:translate-y-0
                    sm:text-2xl
                    md:mb-4
                    md:text-3xl
                  "
                >
                  {collection.title}
                </h3>

                {/* Shop Now */}
                <div className="overflow-hidden">
                  <Link href={collection.href}>
                    <Button
                      variant="link"
                      className="
                        h-auto
                        translate-y-full
                        p-0
                        text-accent
                        opacity-0
                        transition-all
                        duration-300
                        group-hover:translate-y-0
                        group-hover:opacity-100
                      "
                    >
                      Shop Now
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile View All */}
        <div className="mt-6 text-center sm:mt-8 md:hidden">
          <Link href="/shop">
            <Button
              variant="outline"
              className="w-full border-white/20 text-white hover:bg-white/10"
            >
              View All Collections
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}