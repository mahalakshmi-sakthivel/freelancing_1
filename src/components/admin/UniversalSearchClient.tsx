"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, UserPlus, ArrowRight, SearchX } from "lucide-react";
import type {
  SearchFilterType,
  UniversalSearchResultItem,
} from "@/features/search/service";
import { formatDisplayDate, formatINR, cn } from "@/lib/utils";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { PaginationBar } from "./PaginationBar";
import { Badge } from "@/components/ui/Card";
import { ErrorBanner, LoadingSkeleton } from "@/components/ui/States";

const SEARCH_FILTERS: SearchFilterType[] = [
  "All",
  "Customers",
  "Orders",
  "Outstanding Balance",
  "Active Orders",
];

function HighlightedText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark key={index} className="search-highlight">
            {part}
          </mark>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function UniversalSearchClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = React.useState(initialQuery);
  const [filter, setFilter] = React.useState<SearchFilterType>("All");
  const [page, setPage] = React.useState(1);
  const pageSize = 20;

  const [items, setItems] = React.useState<UniversalSearchResultItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const fetchResults = React.useCallback(
    async (q: string, f: SearchFilterType, p: number) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          q,
          filter: f,
          page: String(p),
          pageSize: String(pageSize),
        });
        const res = await fetch(`/api/admin/search?${params.toString()}`);
        if (!res.ok) {
          throw new Error("Search request failed.");
        }
        const data = (await res.json()) as {
          items: UniversalSearchResultItem[];
          total: number;
        };
        setItems(data.items);
        setTotal(data.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to run search.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchResults(query, filter, page);
    }, 240);
    return () => clearTimeout(timer);
  }, [query, filter, page, fetchResults]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
            Universal Search &amp; Customers
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Search across partial customer names, phone numbers, Customer IDs, Order IDs, addresses, and garment types.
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

      {/* Search Bar & Filter Chips */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-5 space-y-4">
        <div className="relative">
          <Search
            className="h-5 w-5 text-warm-grey absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by partial name, phone number, Customer ID, Order ID, address, or garment..."
            aria-label="Universal search input"
            className="w-full pl-12 pr-20 py-3.5 bg-cream-surface border border-light-sand rounded-lg font-body-lg text-body-lg text-deep-brown placeholder:text-warm-grey focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 text-warm-grey hover:text-deep-brown hover:bg-soft-beige rounded font-label-sm text-label-sm transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Search Filters" className="flex flex-wrap items-center gap-2">
            {SEARCH_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg font-label-lg text-label-lg transition-colors",
                  filter === f
                    ? "bg-primary-container text-cream-surface"
                    : "bg-surface-container-low text-deep-brown border border-light-sand hover:bg-soft-beige"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
            Showing <span className="font-semibold text-deep-brown">{total}</span> matching records
          </div>
        </div>
      </section>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void fetchResults(query, filter, page)}
        />
      )}

      {/* Results Table */}
      <section className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-12 w-full" />
            <LoadingSkeleton className="h-12 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <SearchX className="h-10 w-10 text-warm-grey mx-auto" aria-hidden="true" />
            <h2 className="font-headline-sm text-headline-sm text-deep-brown mt-2">
              No matching records found
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Try adjusting your search query or switching filter chips.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand">
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Customer ID
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Name &amp; Address
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Phone
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Order &amp; Garment
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                      Outstanding Balance
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant">
                      Last Updated
                    </th>
                    <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand">
                  {items.map((rec, idx) => (
                    <tr
                      key={`${rec.kind}-${rec.customerId}-${rec.orderId ?? idx}`}
                      className="hover:bg-soft-beige/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-label-lg text-label-lg text-deep-brown tabular-nums whitespace-nowrap">
                        <HighlightedText text={rec.customerCode} query={query} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-label-lg text-label-lg text-deep-brown">
                          <HighlightedText text={rec.customerName} query={query} />
                        </div>
                        {rec.address && (
                          <div className="font-caption text-caption text-on-surface-variant mt-0.5">
                            <HighlightedText text={rec.address} query={query} />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-deep-brown tabular-nums whitespace-nowrap">
                        <HighlightedText text={rec.phone} query={query} />
                      </td>
                      <td className="py-3.5 px-4">
                        {rec.orderCode ? (
                          <div>
                            <div className="flex items-center flex-wrap gap-1.5">
                              <span className="font-label-sm text-label-sm text-primary tabular-nums">
                                <HighlightedText text={rec.orderCode} query={query} />
                              </span>
                              {rec.orderStatus && (
                                <OrderStatusBadge status={rec.orderStatus} />
                              )}
                            </div>
                            {rec.garmentType && (
                              <div className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                                <HighlightedText text={rec.garmentType} query={query} />
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="font-caption text-caption text-warm-grey">
                            No orders yet
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {rec.balanceRupees > 0 ? (
                          <Badge tone="gold" className="tabular-nums">
                            {formatINR(rec.balanceRupees)}
                          </Badge>
                        ) : rec.isOverpaid ? (
                          <Badge tone="amber" className="tabular-nums">
                            Credit {formatINR(Math.abs(rec.balanceRupees))}
                          </Badge>
                        ) : (
                          <span className="font-body-md text-body-md text-warm-grey tabular-nums">
                            Settled
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-body-md text-body-md text-on-surface-variant whitespace-nowrap tabular-nums">
                        {formatDisplayDate(rec.updatedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={
                            rec.kind === "order" && rec.orderId
                              ? `/admin/orders/${rec.orderId}`
                              : `/admin/customers/${rec.customerId}`
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-cream-surface border border-light-sand text-deep-brown rounded-lg font-label-sm text-label-sm hover:bg-soft-beige transition-colors"
                        >
                          <span>
                            {rec.kind === "order" ? "View Order" : "View Profile"}
                          </span>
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
