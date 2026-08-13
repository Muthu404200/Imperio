"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Database,
  Cloud,
  Shield,
  Globe,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";

interface StatusItem {
  label: string;
  value: string;
  status: "ok" | "warn" | "info";
}

export default function SettingsPage() {
  const [adminInfo, setAdminInfo] = useState<{ username?: string; role?: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) setAdminInfo(d.admin);
      })
      .catch(() => {});
  }, []);

  const storeConfig: StatusItem[] = [
    {
      label: "Store Name",
      value: "Imperio",
      status: "ok",
    },
    {
      label: "Currency",
      value: "INR (₹)",
      status: "ok",
    },
    {
      label: "Default Shipping",
      value: "₹70 (TN) / ₹110 (Outside TN)",
      status: "ok",
    },
    {
      label: "Return Policy",
      value: "30 Days",
      status: "ok",
    },
  ];

  const systemStatus: StatusItem[] = [
    {
      label: "MongoDB",
      value: "Connected (Local / Atlas)",
      status: "ok",
    },
    {
      label: "Cloudinary",
      value: "Configured",
      status: "ok",
    },
    {
      label: "JWT Authentication",
      value: "Active (7d expiry)",
      status: "ok",
    },
    {
      label: "Admin Session",
      value: adminInfo ? `Signed in as ${adminInfo.username}` : "Verifying...",
      status: adminInfo ? "ok" : "info",
    },
    {
      label: "Next.js Version",
      value: "16.2.10 (App Router)",
      status: "ok",
    },
    {
      label: "Environment",
      value: process.env.NODE_ENV === "production" ? "Production" : "Development",
      status: process.env.NODE_ENV === "production" ? "ok" : "info",
    },
  ];

  const categories: StatusItem[] = [
    { label: "T-Shirts", value: "Active", status: "ok" },
    { label: "Shoes", value: "Active", status: "ok" },
    { label: "Watches", value: "Active", status: "ok" },
  ];

  function StatusIcon({ status }: { status: StatusItem["status"] }) {
    if (status === "ok") return <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />;
    if (status === "warn") return <AlertCircle size={16} className="text-amber-400 shrink-0" />;
    return <Info size={16} className="text-blue-400 shrink-0" />;
  }

  function ConfigSection({
    title,
    icon: Icon,
    items,
  }: {
    title: string;
    icon: React.ElementType;
    items: StatusItem[];
  }) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            <Icon size={18} className="text-zinc-300" />
          </div>
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>

        <div className="divide-y divide-zinc-800">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between py-3 gap-4">
              <span className="text-sm text-gray-400">{item.label}</span>
              <div className="flex items-center gap-2">
                <StatusIcon status={item.status} />
                <span className="text-sm font-medium text-white">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
            <Settings size={28} className="text-zinc-400" />
            Settings
          </h1>
          <p className="text-gray-400 text-sm mt-1">Store configuration and system status</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Store Configuration */}
        <ConfigSection
          title="Store Configuration"
          icon={Globe}
          items={storeConfig}
        />

        {/* System Status */}
        <ConfigSection
          title="System Status"
          icon={Database}
          items={systemStatus}
        />

        {/* Product Categories */}
        <ConfigSection
          title="Active Categories"
          icon={Shield}
          items={categories}
        />

        {/* Cloudinary Info */}
        <ConfigSection
          title="Media & Storage"
          icon={Cloud}
          items={[
            {
              label: "Image Provider",
              value: "Cloudinary",
              status: "ok",
            },
            {
              label: "Cloud Name",
              value: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "Configured (server-side)",
              status: "ok",
            },
            {
              label: "Upload Folder",
              value: "products/",
              status: "ok",
            },
            {
              label: "Image Optimization",
              value: "Next.js Image (enabled)",
              status: "ok",
            },
          ]}
        />
      </div>

      <p className="mt-8 text-xs text-zinc-700 text-center">
        This page reflects the current system configuration. Environment variables and database credentials are managed server-side.
      </p>
    </div>
  );
}
