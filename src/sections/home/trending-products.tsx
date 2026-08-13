"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { SectionTitle } from "@/components/common/section-title";
import { Button } from "@/components/ui/button";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import productsData from "@/data/products.json";
import { Product, getProductImageUrls } from "@/types";

export function TrendingProducts() {
  // Get one product from each category
  const trendingProducts = React.useMemo(() => {
    const products = productsData as Product[];

    const trending = products.filter((product) => product.isTrending);

    const categories = ["Shoes", "T-Shirts", "Watches"];

    return categories
      .map((category) =>
        trending.find(
          (product) =>
            typeof product.category === "string" &&
            product.category.toLowerCase() === category.toLowerCase()
        )
      )
      .filter(Boolean) as Product[];
  }, []);

  return (
    <section className="py-24 bg-rich-black overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionTitle
            title="Trending Now"
            subtitle="Explore our most popular collections."
          />

          <Link href="/shop" className="hidden md:block">
            <Button
              variant="outline"
              className="border-accent text-accent hover:bg-accent hover:text-primary"
            >
              Discover More
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Category Carousel */}
        {trendingProducts.length > 0 ? (
          <div className="relative mt-14 md:mt-16">
            <Carousel
              opts={{
                align: "start",
                loop: trendingProducts.length > 3,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-3 md:-ml-4">
                {trendingProducts.map((product) => {
                  const imageUrls = getProductImageUrls(product);

                  const category =
                    typeof product.category === "string"
                      ? product.category
                      : "Catalog";

                  return (
                    <CarouselItem
                      key={product._id || product.id}
                      className="
                        pl-3
                        basis-[82%]
                        sm:basis-[55%]
                        md:basis-1/3
                        md:pl-4
                      "
                    >
                      <Link
                        href={`/shop?category=${encodeURIComponent(category)}`}
                        className="group block"
                      >
                        {/* Image Card */}
                        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-dark-gray">
                          {imageUrls[0] && (
                            <Image
                              src={imageUrls[0]}
                              alt={category}
                              fill
                              className="
                                object-cover
                                transition-transform
                                duration-700
                                ease-in-out
                                group-hover:scale-105
                              "
                              sizes="
                                (max-width: 640px) 82vw,
                                (max-width: 768px) 55vw,
                                33vw
                              "
                            />
                          )}

                          {/* Overlay */}
                          <div
                            className="
                              absolute
                              inset-0
                              bg-gradient-to-t
                              from-black/70
                              via-black/10
                              to-transparent
                              opacity-70
                              transition-opacity
                              duration-500
                              group-hover:opacity-90
                            "
                          />

                          {/* Category Name */}
                          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                              <h3
                                className="
                                  font-serif
                                  text-xl
                                  font-semibold
                                  uppercase
                                  tracking-wider
                                  text-white
                                  transition-colors
                                  duration-300
                                  group-hover:text-accent
                                  sm:text-2xl
                                "
                              >
                                {category}
                              </h3>

                              <span
                                className="
                                  flex
                                  h-9
                                  w-9
                                  items-center
                                  justify-center
                                  rounded-full
                                  border
                                  border-white/30
                                  text-white
                                  opacity-0
                                  transition-all
                                  duration-300
                                  group-hover:border-accent
                                  group-hover:bg-accent
                                  group-hover:text-primary
                                  group-hover:opacity-100
                                "
                              >
                                →
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>

              {/* Desktop Navigation */}
              {trendingProducts.length > 3 && (
                <div className="hidden md:flex">
                  <CarouselPrevious
                    className="
                      -left-5
                      border-white/20
                      bg-rich-black
                      text-white
                      hover:bg-accent
                      hover:text-primary
                    "
                  />

                  <CarouselNext
                    className="
                      -right-5
                      border-white/20
                      bg-rich-black
                      text-white
                      hover:bg-accent
                      hover:text-primary
                    "
                  />
                </div>
              )}
            </Carousel>
          </div>
        ) : (
          <div className="mt-16 py-16 text-center">
            <p className="text-gray-500">
              No trending categories available.
            </p>
          </div>
        )}

        {/* Mobile Discover More */}
        <div className="mt-10 md:hidden">
          <Link href="/shop">
            <Button
              variant="outline"
              className="
                w-full
                border-accent
                text-accent
                hover:bg-accent
                hover:text-primary
              "
            >
              Discover More
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}