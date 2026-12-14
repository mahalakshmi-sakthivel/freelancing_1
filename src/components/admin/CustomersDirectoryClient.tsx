"use client";

import * as React from "react";
import Link from "next/link";
import { Search, UserPlus, ArrowRight, ArrowUpDown } from "lucide-react";
import type { CustomerListItem } from "@/features/customers/service";
import { formatDisplayDate, formatINR, cn } from "@/lib/utils";
import { PaginationBar } from "./PaginationBar";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/components/ui/States";
import { Badge } from "@/components/ui/Card";

type CustomerFilter = "all" | "active_orders" | "outstanding" | "archived";

export function CustomersDirectoryClient({
  initialItems,
  initialTotal,
}: {
  initialItems: CustomerListItem[];
  initialTotal: number;
}) {
  const [items, setItems] = React.useState<CustomerListItem[]>(initialItems);
  const [total, setTotal] = React.useState<number>(initialTotal);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<CustomerFilter>("all");
  const [sortBy, setSortBy] = React.useState<"updated_at" | "full_name" | "customer_code">("updated_at");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");
  const [page, setPage] = React.useState(1);
  const pageSize = 15;
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const fetchList = React.useCallback(
    async (nextPage: number, nextQuery: string, nextFilter: CustomerFilter, nextSortBy: typeof sortBy, nextSortDir: typeof sortDir) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          q: nextQuery,
          filter: nextFilter,
          page: String(nextPage),
          pageSize: String(pageSize),
          sortBy: nextSortBy,
          sortDir: nextSortDir,
        });
        const res = await fetch(`/api/admin/customers?${params.toString()}`);
        if (!res.ok) {
          throw new Error("Unable to load customers.");
        }
        const data = (await res.json()) as {
          items: CustomerListItem[];
          total: number;
        };
        setItems(data.items);
        setTotal(data.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load customers.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchList(page, query, filter, sortBy, sortDir);
    }, 220);
    return () => clearTimeout(timer);
  }, [page, query, filter, sortBy, sortDir, fetchList]);

  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
            Customers Directory
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Long-term client records with linked orders, preserved measurements, and financial balances.
          </p>
        </div>
        <Link
          href="/admin/customers/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-container text-cream-surface rounded-lg font-label-lg text-label-lg hover:bg-primary transition-colors shrink-0"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>+ Add Customer</span>
        </Link>
      </div>

      {/* Search & Filters */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search
            className="h-4 w-4 text-warm-grey absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by customer name, phone number, Customer ID, or address..."
            aria-label="Search customers"
            className="w-full pl-10 pr-4 py-2.5 bg-cream-surface border border-light-sand rounded-lg font-body-md text-body-md text-deep-brown placeholder:text-warm-grey focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: "all", label: "All Active" },
              { value: "active_orders", label: "Active Orders" },
              { value: "outstanding", label: "Outstanding Balance" },
              { value: "archived", label: "Archived" },
            ] as const
          ).map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setFilter(f.value);
                setPage(1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg font-label-lg text-label-lg transition-colors",
                filter === f.value
                  ? "bg-primary-container text-cream-surface"
                  : "bg-surface-container-low text-deep-brown border border-light-sand hover:bg-soft-beige"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void fetchList(page, query, filter, sortBy, sortDir)}
        />
      )}

      {/* Customers Table */}
      <section className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-12 w-full" />
            <LoadingSkeleton className="h-12 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={query ? "No matching customers found" : "No customers yet"}
              description={
                query
                  ? "Try clearing your search or switching the active filter."
                  : "Add your first customer to start recording orders, measurements, and payments."
              }
              action={
                query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                      setPage(1);
                    }}
                    className="px-4 py-2 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg hover:bg-soft-beige"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <Link
                    href="/admin/customers/new"
                    className="px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary"
                  >
                    + Add Customer
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand">
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      <button
                        type="button"
                        onClick={() => toggleSort("customer_code")}
                        className="inline-flex items-center gap-1 hover:text-deep-brown"
                      >
                        <span>Customer ID</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      <button
                        type="button"
                        onClick={() => toggleSort("full_name")}
                        className="inline-flex items-center gap-1 hover:text-deep-brown"
                      >
                        <span>Name &amp; Address</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Phone
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Latest Order
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                      Outstanding
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      <button
                        type="button"
                        onClick={() => toggleSort("updated_at")}
                        className="inline-flex items-center gap-1 hover:text-deep-brown"
                      >
                        <span>Last Updated</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand">
                  {items.map((c) => (
                    <tr key={c.id} className="hover:bg-soft-beige/50 transition-colors">
                      <td className="py-3.5 px-4 font-label-lg text-label-lg text-deep-brown tabular-nums whitespace-nowrap">
                        {c.customer_code}
                        {c.archived_at && (
                          <span className="ml-2">
                            <Badge tone="muted">Archived</Badge>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-label-lg text-label-lg text-deep-brown">
                          {c.full_name}
                        </div>
                        {c.address && (
                          <div className="font-caption text-caption text-on-surface-variant mt-0.5">
                            {c.address}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-deep-brown tabular-nums whitespace-nowrap">
                        {c.phone}
                      </td>
                      <td className="py-3.5 px-4">
                        {c.latestOrderCode ? (
                          <div>
                            <span className="font-label-sm text-label-sm text-primary tabular-nums">
                              {c.latestOrderCode}
                            </span>
                            <div className="font-body-md text-body-md text-on-surface-variant">
                              {c.latestGarment}
                            </div>
                          </div>
                        ) : (
                          <span className="font-caption text-caption text-warm-grey">
                            No orders yet
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {c.outstandingRupees > 0 ? (
                          <Badge tone="gold" className="tabular-nums">
                            {formatINR(c.outstandingRupees)}
                          </Badge>
                        ) : c.outstandingRupees < 0 ? (
                          <Badge tone="amber" className="tabular-nums">
                            Credit {formatINR(Math.abs(c.outstandingRupees))}
                          </Badge>
                        ) : (
                          <span className="font-body-md text-body-md text-warm-grey tabular-nums">
                            Settled
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-on-surface-variant whitespace-nowrap tabular-nums">
                        {formatDisplayDate(c.updated_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/customers/${c.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-cream-surface border border-light-sand text-deep-brown rounded-lg font-label-sm text-label-sm hover:bg-soft-beige transition-colors"
                        >
                          <span>View Profile</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
