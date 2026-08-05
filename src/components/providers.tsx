"use client";

import { CartProvider } from "@/hooks/use-cart";
import { WishlistProvider } from "@/hooks/use-wishlist";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <WishlistProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#181818",
              color: "#ffffff",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "4px",
              fontFamily: "var(--font-sans)",
              fontSize: "13px",
              letterSpacing: "0.03em",
              padding: "14px 18px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
            },
            success: {
              iconTheme: { primary: "#D4AF37", secondary: "#000" },
              style: {
                background: "#181818",
                color: "#ffffff",
                border: "1px solid #D4AF37",
              },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#000" },
              style: {
                background: "#1a0a0a",
                color: "#fca5a5",
                border: "1px solid rgba(239,68,68,0.4)",
              },
            },
          }}
        />
      </WishlistProvider>
    </CartProvider>
  );
}
