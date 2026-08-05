"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const COLLECTIONS = [
  {
    title: "Signature Timepieces",
    image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=Watches",
    span: "col-span-1 md:col-span-2 row-span-2",
  },
  {
    title: "Essential Apparel",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=T-Shirts",
    span: "col-span-1 row-span-1",
  },
  {
    title: "Premium Footwear",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&auto=format&fit=crop",
    href: "/shop?category=Shoes",
    span: "col-span-1 row-span-1",
  },
];

export function FeaturedCollection() {
  return (
    <section className="py-24 bg-black">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold uppercase tracking-wider mb-4">
              Curated <span className="text-accent">Collections</span>
            </h2>
            <p className="text-gray-400 max-w-lg">
              Explore our handpicked selections designed for the modern connoisseur of style.
            </p>
          </div>
          <Link href="/shop" className="hidden md:block">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 mt-6 md:mt-0">
              View All Collections
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 grid-rows-2 gap-4 h-[800px] md:h-[600px]">
          {COLLECTIONS.map((collection, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative overflow-hidden group rounded-sm ${collection.span}`}
            >
              <Image
                src={collection.image}
                alt={collection.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 group-hover:opacity-90" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <h3 className="text-2xl md:text-3xl font-serif font-bold text-white uppercase tracking-wider mb-4 translate-y-4 transition-transform duration-300 group-hover:translate-y-0">
                  {collection.title}
                </h3>
                <div className="overflow-hidden">
                  <Link href={collection.href}>
                    <Button 
                      variant="link" 
                      className="text-accent p-0 h-auto translate-y-full opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                    >
                      Shop Now
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-8 text-center md:hidden">
          <Link href="/shop">
            <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
              View All Collections
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
