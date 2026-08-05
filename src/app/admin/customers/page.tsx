"use client";

import { useEffect, useState } from "react";
import { Search, Users, AlertCircle, Mail, Phone, Calendar } from "lucide-react";

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers(query = "") {
    try {
      setLoading(true);
      setError(null);

      const url = query
        ? `/api/admin/customers?q=${encodeURIComponent(query)}&limit=50`
        : `/api/admin/customers?limit=50`;

      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to fetch customers");
      }

      const data = await res.json();
      setCustomers(data.customers || []);
      setTotal(data.pagination?.total ?? (data.customers?.length ?? 0));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading customers");
    } finally {
      setLoading(false);
    }
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setSearch(value);
    // Debounce: trigger search after user stops typing for 400ms
    clearTimeout((window as any)._customerSearchTimeout);
    (window as any)._customerSearchTimeout = setTimeout(() => {
      loadCustomers(value);
    }, 400);
  }

  function formatDate(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-12 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Customers</h1>
          <p className="text-gray-400 text-sm mt-1">
            {loading ? "Loading..." : `${total} registered customer${total !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 relative w-full sm:max-w-md">
        <Search className="absolute left-4 top-3.5 text-gray-500" size={18} />
        <input
          id="customer-search"
          type="text"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={handleSearchChange}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-white text-white"
        />
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-3">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full">
          <thead className="bg-zinc-900">
            <tr className="text-left text-gray-400 font-medium">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4 hidden sm:table-cell">Phone</th>
              <th className="p-4 hidden md:table-cell">Joined</th>
              <th className="p-4">Role</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-20 text-gray-400">
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-20">
                  <Users className="mx-auto mb-4 text-gray-600" size={50} />
                  <p className="text-gray-400">
                    {search ? "No customers match your search" : "No customers registered yet"}
                  </p>
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr
                  key={customer._id}
                  className="border-t border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                >
                  <td className="p-4 font-medium">{customer.name}</td>

                  <td className="p-4 text-gray-400">
                    <a
                      href={`mailto:${customer.email}`}
                      className="flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <Mail size={14} className="shrink-0" />
                      <span className="truncate max-w-[200px]">{customer.email}</span>
                    </a>
                  </td>

                  <td className="p-4 text-gray-400 hidden sm:table-cell">
                    {customer.phone ? (
                      <span className="flex items-center gap-2">
                        <Phone size={14} className="shrink-0" />
                        {customer.phone}
                      </span>
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </td>

                  <td className="p-4 text-gray-400 hidden md:table-cell">
                    <span className="flex items-center gap-2">
                      <Calendar size={14} className="shrink-0" />
                      {formatDate(customer.createdAt)}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">
                      {customer.role || "customer"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && customers.length > 0 && (
        <p className="mt-4 text-xs text-gray-600 text-right">
          Showing {customers.length} of {total} customers
        </p>
      )}
    </div>
  );
}
