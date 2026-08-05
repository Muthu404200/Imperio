import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://imperio.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    template: "%s | Imperio",
    default: "Imperio | Premium Fashion, Shoes & Watches | Tamil Nadu, India",
  },
  description:
    "Discover the finest luxury apparel, designer shoes & hand-crafted timepieces in Tamil Nadu, India. Shop premium T-Shirts, Shoes, and Watches with express delivery across India.",
  keywords: [
    "premium fashion India",
    "luxury t-shirts Chennai",
    "designer shoes Tamil Nadu",
    "luxury watches India",
    "modern luxury fashion",
    "online luxury shopping India",
  ],
  authors: [{ name: "Imperio" }],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/logo.jpeg",
    apple: "/logo.jpeg",
    shortcut: "/logo.jpeg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    title: "Imperio | Premium Fashion, Shoes & Watches | Tamil Nadu, India",
    description:
      "Discover the finest luxury apparel, designer shoes & hand-crafted timepieces in Tamil Nadu, India. Shop high-end T-Shirts, Shoes, and Watches.",
    siteName: "Imperio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Imperio | Premium Fashion, Shoes & Watches | Tamil Nadu, India",
    description:
      "Discover the finest luxury apparel, designer shoes & hand-crafted timepieces in Tamil Nadu, India.",
  },
};


import { headers } from "next/headers";
import { AdminHeader } from "@/components/layout/admin-header";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${playfair.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>
          {isAdmin ? <AdminHeader /> : <Navbar />}
          <main className="flex-1">
            {children}
          </main>
          {!isAdmin && <Footer />}
          {!isAdmin && <CartDrawer />}
        </Providers>
      </body>
    </html>
  );
}
