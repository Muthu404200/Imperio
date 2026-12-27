"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function BrandStory() {
  return (
    <section className="py-32 bg-black overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative aspect-[4/5] lg:aspect-square w-full rounded-sm overflow-hidden"
          >
            <Image
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop"
              alt="Imperio Collection"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 border border-white/10 m-4 rounded-sm pointer-events-none" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col"
          >
            <span className="text-accent uppercase tracking-[0.2em] font-semibold text-sm mb-4">Our Heritage</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold uppercase tracking-wider mb-8 leading-tight">
              Crafting <br className="hidden md:block" /> Timeless <br className="hidden md:block" /> Elegance
            </h2>
            <div className="space-y-6 text-gray-400 font-light leading-relaxed mb-10">
              <p>
                Discover quality products that match your style. From stylish T-shirts and elegant watches to everyday essentials, Imperio brings you quality, comfort and great value — all in one place.
              </p>
              <p>
                Every item in our collection is selected with care—combining comfortable fabrics, versatile designs, and dependable quality for your everyday wardrobe and lifestyle.
              </p>
            </div>
            <div>
              <Link href="/about">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8">
                  Discover Our Story
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
