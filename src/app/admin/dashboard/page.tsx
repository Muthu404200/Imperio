"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, ShoppingBag, ShoppingCart, Users, Settings, LogOut, Ticket } from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Fetch logged-in admin data
    const fetchAdmin = async () => {
      try {
        const res = await fetch("/api/admin/me");
        if (res.ok) {
          const data = await res.json();
          setAdmin(data.admin);
        } else {
          router.push("/admin/login");
        }
      } catch (err) {
        console.error("Failed to load admin context", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdmin();
  }, [router]);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/admin/logout", {
        method: "POST",
      });
      if (res.ok) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-accent uppercase tracking-widest animate-pulse">
          Verifying session...
        </div>
      </div>
    );
  }

  const sections = [
    {
      title: "Products Management",
      description: "Create, view, update, and manage Imperio product inventory, stock levels, and category groupings.",
      href: "/admin/products",
      icon: ShoppingBag,
    },
    {
      title: "Orders Tracking",
      description: "Monitor purchase transactions, update shipping stages (Pending, Confirmed, Shipped, Delivered), and process order cancellations.",
      href: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      title: "Customer Database",
      description: "Browse registered customer details, order histories, contact information, and account details.",
      href: "/admin/customers",
      icon: Users,
    },
    {
      title: "Coupons Management",
      description: "Create, view, and delete/deactivate promo coupons and customer discounts.",
      href: "/admin/coupons",
      icon: Ticket,
    },
    {
      title: "Store Settings",
      description: "Manage shop variables, coupon promotions, review items, and general system properties.",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 sm:pb-8 border-b border-white/10 mb-8 sm:mb-12 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-6 h-6 text-accent" />
              <h1 className="font-serif text-2xl sm:text-3xl uppercase tracking-widest text-white">
                Dashboard
              </h1>
            </div>
            <p className="text-gray-400 text-sm mt-2">
              Welcome back, <span className="text-accent font-semibold">{admin?.username || admin?.name || "Administrator"}</span>
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="flex items-center gap-2 border-white/10 hover:border-red-500 hover:text-red-500 hover:bg-red-500/5 text-xs tracking-wider"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="bg-dark-gray/30 border border-white/5 p-8 rounded-sm hover:border-accent/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-sm bg-accent/10 border border-accent/20 flex items-center justify-center mb-6 group-hover:bg-accent group-hover:text-black transition-all duration-300">
                    <Icon className="w-6 h-6 text-accent group-hover:text-black" />
                  </div>
                  <h3 className="font-serif text-xl text-white uppercase tracking-wider mb-3">
                    {section.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-8">
                    {section.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(section.href)}
                  className="w-fit border-white/10 hover:border-accent hover:text-accent"
                >
                  Manage
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
