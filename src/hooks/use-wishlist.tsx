"use client";

import * as React from "react";
import { Product } from "@/types";

interface WishlistContextType {
  items: Product[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = React.createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Product[]>([]);
  const [initialized, setInitialized] = React.useState(false);

  // Load from localStorage on mount
  React.useEffect(() => {
    try {
      const savedWishlist = localStorage.getItem("imperio_wishlist");
      if (savedWishlist) {
        setItems(JSON.parse(savedWishlist));
      }
    } catch (e) {
      console.error("Failed to load wishlist from localStorage", e);
    } finally {
      setInitialized(true);
    }
  }, []);

  // Save to localStorage when items change
  React.useEffect(() => {
    if (initialized) {
      try {
        localStorage.setItem("imperio_wishlist", JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save wishlist to localStorage", e);
      }
    }
  }, [items, initialized]);

  const addItem = (product: Product) => {
    const pid = product._id || product.id;
    setItems((current) => {
      if (current.some((item) => (item._id || item.id) === pid)) return current;
      return [...current, { ...product, id: pid }];
    });
  };

  const removeItem = (productId: string) => {
    setItems((current) => current.filter((item) => (item._id || item.id) !== productId));
  };

  const isInWishlist = (productId: string) => {
    return items.some((item) => (item._id || item.id) === productId);
  };

  return (
    <WishlistContext.Provider value={{ items, addItem, removeItem, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = React.useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
