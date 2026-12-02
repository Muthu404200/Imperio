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
    default: "Imperio | T-Shirts, Watches, Clothing & Everyday Essentials",
  },
  description:
    "Discover quality products that match your style. From stylish T-shirts and elegant watches to everyday essentials, Imperio brings you quality, comfort and great value — all in one place.",
  keywords: [
    "Imperio",
    "stylish t-shirts India",
    "watches online India",
    "clothing and accessories",
    "everyday essentials India",
    "online shopping Chennai",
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
    title: "Imperio | T-Shirts, Watches, Clothing & Everyday Essentials",
    description:
      "Discover quality products that match your style. From stylish T-shirts and elegant watches to everyday essentials, Imperio brings you quality, comfort and great value — all in one place.",
    siteName: "Imperio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Imperio | T-Shirts, Watches, Clothing & Everyday Essentials",
    description:
      "Discover quality products that match your style. From stylish T-shirts and elegant watches to everyday essentials, Imperio brings you quality, comfort and great value — all in one place.",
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
