import { Hero } from "@/sections/home/hero";
import { FeaturedCollection } from "@/sections/home/featured-collection";
import { TrendingProducts } from "@/sections/home/trending-products";
import { BrandStory } from "@/sections/home/brand-story";
import { Testimonials } from "@/sections/home/testimonials";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <FeaturedCollection />
      <TrendingProducts />
      <BrandStory />
      <Testimonials />
    </div>
  );
}
