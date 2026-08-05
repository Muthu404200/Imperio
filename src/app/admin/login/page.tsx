"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Redirect to dashboard
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-dark-gray/50 border border-white/10 rounded-sm px-4 py-3 focus:outline-none focus:border-accent text-sm tracking-wide transition-colors placeholder:text-gray-600 text-white";

  const labelClass =
    "block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2";

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand Logo Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 border border-accent/20 mb-4">
            <Shield className="w-6 h-6 text-accent" />
          </div>

          <h1 className="font-serif text-3xl font-bold uppercase tracking-widest text-white">
            Imperio
          </h1>

          <p className="text-sm uppercase tracking-widest text-accent mt-2">
            Admin Console
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-dark-gray/30 border border-white/5 backdrop-blur-md rounded-sm p-6 sm:p-8 shadow-2xl">
          <h2 className="font-serif text-xl text-white uppercase tracking-wider mb-6 text-center">
            Administrator Login
          </h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className={labelClass}>
                Username
              </label>

              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
                placeholder="admin"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
                disabled={isSubmitting}
              />
            </div>

            <Button
              type="submit"
              variant="default"
              className="w-full mt-2"
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-gray-600 uppercase tracking-widest">
            Secure Administrator Session
          </p>
        </div>
      </div>
    </div>
  );
}