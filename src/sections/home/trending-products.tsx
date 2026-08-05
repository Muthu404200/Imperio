"use client";

import * as React from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionTitle } from "@/components/common/section-title";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import productsData from "@/data/products.json";
import { Product } from "@/types";

export function TrendingProducts() {
  // Use mock data, filter by trending, and take top 4
  const trendingProducts = (productsData as Product[])
    .filter(p => p.isTrending)
    .slice(0, 4);

  return (
    <section className="py-24 bg-rich-black">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle 
          title="Trending Now" 
          subtitle="Discover the pieces everyone is talking about this season."
        />
        
        <ProductGrid products={trendingProducts} />

        <div className="mt-16 text-center">
          <Link href="/shop">
            <Button size="lg" variant="outline" className="border-accent text-accent hover:bg-accent hover:text-primary">
              Discover More
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
