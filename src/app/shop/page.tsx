"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionTitle } from "@/components/common/section-title";
import { Breadcrumb } from "@/components/common/breadcrumb";
import productsData from "@/data/products.json";
import { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { Filter, Search } from "lucide-react";
import { cn } from "@/utils/cn";

const CATEGORIES = ["All", "T-Shirts", "Shoes", "Watches","Pants"];
const SORTS = ["Recommended", "Price: Low to High", "Price: High to Low", "Newest"];

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const queryParam = searchParams.get("q") || "";

  const [activeCategory, setActiveCategory] = React.useState(
    categoryParam && CATEGORIES.includes(categoryParam) ? categoryParam : "All"
  );
  const [activeSort, setActiveSort] = React.useState("Recommended");
  const [searchQuery, setSearchQuery] = React.useState(queryParam);
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);
  const [liveProducts, setLiveProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (categoryParam && CATEGORIES.includes(categoryParam)) {
      setActiveCategory(categoryParam);
    }
  }, [categoryParam]);

  React.useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const res = await fetch("/api/products?limit=100", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.products) && data.products.length > 0) {
            const mapped: Product[] = data.products.map((p: any) => ({
              ...p,
              id: p._id || p.id || p.slug,
            }));
            setLiveProducts(mapped);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch live products, falling back to static data:", err);
      }
      setLiveProducts(productsData as Product[]);
      setLoading(false);
    }

    fetchProducts();
  }, []);

  const filteredProducts = React.useMemo(() => {
    let result = [...liveProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (typeof p.category === "string" && p.category.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== "All") {
      result = result.filter(
        (p) =>
          (typeof p.category === "string" && p.category.toLowerCase() === activeCategory.toLowerCase()) ||
          ((p.category as any)?.name && (p.category as any).name.toLowerCase() === activeCategory.toLowerCase())
      );
    }

    switch (activeSort) {
      case "Price: Low to High":
        result.sort((a, b) => a.price - b.price);
        break;
      case "Price: High to Low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "Newest":
        result.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
        break;
      default:
        break;
    }

    return result;
  }, [liveProducts, activeCategory, activeSort, searchQuery]);

  return (
    <div className="container mx-auto px-4 lg:px-8 py-32">
      <Breadcrumb items={[{ label: "Shop" }]} />

      <SectionTitle
        title="The Collection"
        subtitle="Explore our full range of premium fashion and accessories."
        align="left"
      />

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mt-12">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden flex items-center justify-between mb-4">
          <Button
            variant="outline"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 border-white/20 text-white"
          >
            <Filter className="w-4 h-4" /> Filters
          </Button>
          <span className="text-sm text-gray-400">{filteredProducts.length} Products</span>
        </div>

        {/* Sidebar */}
        <aside
          className={cn(
            "lg:w-64 shrink-0 space-y-10",
            isFilterOpen ? "block" : "hidden lg:block"
          )}
        >
          {/* Search */}
          <div>
            <h3 className="font-serif font-semibold text-lg uppercase tracking-wider mb-4">
              Search
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-dark-gray border border-white/10 rounded-sm py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-serif font-semibold text-lg uppercase tracking-wider mb-6">
              Categories
            </h3>
            <ul className="space-y-3">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "text-sm tracking-wide uppercase transition-colors hover:text-accent",
                      activeCategory === category ? "text-accent font-semibold" : "text-gray-400"
                    )}
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sort */}
          <div>
            <h3 className="font-serif font-semibold text-lg uppercase tracking-wider mb-6">
              Sort By
            </h3>
            <ul className="space-y-3">
              {SORTS.map((sort) => (
                <li key={sort}>
                  <button
                    onClick={() => setActiveSort(sort)}
                    className={cn(
                      "text-sm tracking-wide transition-colors hover:text-accent text-left",
                      activeSort === sort ? "text-accent font-semibold" : "text-gray-400"
                    )}
                  >
                    {sort}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="hidden lg:flex items-center justify-between mb-8 pb-4 border-b border-white/10">
            <h3 className="font-serif text-xl">{activeCategory} Collection</h3>
            <span className="text-sm text-gray-400">{filteredProducts.length} Products</span>
          </div>

          {loading ? (
            <div className="text-center py-24 text-gray-400">Loading products...</div>
          ) : filteredProducts.length > 0 ? (
            <ProductGrid products={filteredProducts} />
          ) : (
            <div className="text-center py-24">
              <h3 className="text-2xl font-serif mb-4">No products found</h3>
              <p className="text-gray-400 mb-8">Try adjusting your filters or search terms.</p>
              <Button
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <React.Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
      <ShopContent />
    </React.Suspense>
  );
}
