"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, ArrowRight } from "lucide-react";
import type { EnrichedOrderItem } from "@/features/orders/service";
import type { CustomerRow, OrderStatus } from "@/types/database";
import { formatDisplayDate, formatINR, cn } from "@/lib/utils";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { PaginationBar } from "./PaginationBar";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/components/ui/States";

const GARMENT_CATEGORIES = [
  "Designer Blouse",
  "Bridal Blouse",
  "Churidar / Salwar",
  "Kurti",
  "Pavadai Dhavani / Half Saree",
  "Girls' Wear",
  "Kids' Girls' Wear",
  "Saree Services",
  "Alterations",
];

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All Statuses" },
  { value: "draft", label: "Draft" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in_progress", label: "In Progress" },
  { value: "ready", label: "Ready for Trial" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrdersClient({
  customers,
}: {
  customers: Array<Pick<CustomerRow, "id" | "customer_code" | "full_name" | "phone">>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const openCreateOnLoad = searchParams.get("new") === "1";
  const preselectedCustomerId = searchParams.get("customerId") ?? "";

  const [items, setItems] = React.useState<EnrichedOrderItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const pageSize = 15;
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  // Create order modal state
  const [createOpen, setCreateOpen] = React.useState(openCreateOnLoad);
  const [customerId, setCustomerId] = React.useState(preselectedCustomerId);
  const [garmentCategory, setGarmentCategory] = React.useState("Designer Blouse");
  const [garmentType, setGarmentType] = React.useState("");
  const [designDescription, setDesignDescription] = React.useState("");
  const [orderDate, setOrderDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [deliveryDate, setDeliveryDate] = React.useState("");
  const [orderStatus, setOrderStatus] = React.useState<OrderStatus>("confirmed");
  const [totalAmount, setTotalAmount] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  const fetchOrders = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        q: query,
        status: statusFilter,
        page: String(page),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      if (!res.ok) throw new Error("Unable to fetch orders.");
      const data = (await res.json()) as {
        items: EnrichedOrderItem[];
        total: number;
      };
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, page]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchOrders();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (deliveryDate && deliveryDate < orderDate) {
      setFormError("Delivery date cannot be earlier than the order date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          garment_category: garmentCategory,
          garment_type: garmentType,
          design_description: designDescription,
          order_date: orderDate,
          delivery_date: deliveryDate,
          status: orderStatus,
          total_amount: Number(totalAmount || 0),
          notes,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        order?: { id: string };
      };
      if (!res.ok || !data.order) {
        setFormError(data.error ?? "Unable to create order.");
        return;
      }

      setCreateOpen(false);
      router.push(`/admin/orders/${data.order.id}`);
      router.refresh();
    } catch {
      setFormError("Network error while creating order. Your form inputs are preserved.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
            Orders Management
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Track bespoke commissions, delivery dates, statuses, and order balances.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Order</span>
        </Button>
      </div>

      {/* Filters */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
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
              placeholder="Search by Order ID or garment type..."
              className="w-full pl-10 pr-4 py-2.5 bg-cream-surface border border-light-sand rounded-lg font-body-md text-body-md text-deep-brown placeholder:text-warm-grey focus:outline-none focus:border-primary-container"
            />
          </div>
          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-cream-surface border border-light-sand rounded-lg px-3.5 py-2.5 font-body-md text-body-md text-deep-brown focus:outline-none focus:border-primary-container"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={fetchOrders} />}

      {/* Orders Table */}
      <section className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-12 w-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching orders"
              description="Create an order for an existing customer or adjust your filters."
              action={
                <Button onClick={() => setCreateOpen(true)}>+ Create Order</Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand font-label-sm text-label-sm text-warm-grey">
                    <th className="py-3.5 px-4">Order ID</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Garment</th>
                    <th className="py-3.5 px-4">Order Date</th>
                    <th className="py-3.5 px-4">Delivery Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-4 text-right">Paid</th>
                    <th className="py-3.5 px-4 text-right">Balance</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand font-body-md text-body-md">
                  {items.map((ord) => (
                    <tr key={ord.id} className="hover:bg-soft-beige/50 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-primary tabular-nums whitespace-nowrap">
                        <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                          {ord.order_code}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/customers/${ord.customer_id}`}
                          className="font-medium text-deep-brown hover:underline"
                        >
                          {ord.customerName}
                        </Link>
                        <div className="font-caption text-caption text-warm-grey tabular-nums">
                          {ord.customerCode}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-deep-brown">{ord.garment_type}</div>
                        <div className="font-caption text-caption text-warm-grey">
                          {ord.garment_category}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap text-on-surface-variant">
                        {formatDisplayDate(ord.order_date)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap text-on-surface-variant">
                        {formatDisplayDate(ord.delivery_date)}
                      </td>
                      <td className="py-3.5 px-4">
                        <OrderStatusBadge status={ord.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                        {formatINR(Number(ord.total_amount))}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                        {formatINR(ord.netPaidRupees)}
                      </td>
                      <td
                        className={cn(
                          "py-3.5 px-4 text-right tabular-nums whitespace-nowrap font-medium",
                          ord.outstandingRupees > 0
                            ? "text-secondary"
                            : "text-warm-grey"
                        )}
                      >
                        {ord.isOverpaid
                          ? `Credit ${formatINR(Math.abs(ord.outstandingRupees))}`
                          : formatINR(ord.outstandingRupees)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-sm text-label-sm hover:bg-soft-beige"
                        >
                          <span>Open</span>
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

      {/* Create Order Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Bespoke Order"
        description="Link this order to an existing customer profile."
        maxWidthClass="max-w-2xl"
      >
        {customers.length === 0 ? (
          <div className="space-y-4">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Create a customer profile first before adding an order.
            </p>
            <Link
              href="/admin/customers/new"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg"
            >
              + Add Customer First
            </Link>
          </div>
        ) : (
          <form onSubmit={handleCreateOrder} className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-lg bg-error-container border border-error/40 p-3 text-on-error-container font-body-md text-body-md"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Select
                  label="Customer"
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">Select a customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.customer_code} • {c.phone})
                    </option>
                  ))}
                </Select>
              </div>
              <Link
                href="/admin/customers/new"
                className="px-3.5 py-2.5 rounded-lg bg-soft-beige border border-light-sand text-deep-brown font-label-sm text-label-sm hover:bg-light-sand whitespace-nowrap text-center"
              >
                + New Customer
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Garment Category"
                required
                value={garmentCategory}
                onChange={(e) => setGarmentCategory(e.target.value)}
              >
                {GARMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
              <Input
                label="Specific Garment Type"
                placeholder="e.g. Bridal Maggam Blouse, Pattu Pavadai"
                required
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Order Date"
                type="date"
                required
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
              />
              <Input
                label="Delivery Date"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
              <Select
                label="Initial Status"
                required
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
              >
                <option value="draft">Draft</option>
                <option value="confirmed">Confirmed</option>
                <option value="in_progress">In Progress</option>
                <option value="ready">Ready for Trial</option>
                <option value="delivered">Delivered</option>
              </Select>
            </div>

            <Input
              label="Agreed Order Total (₹ INR)"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
            />

            <Textarea
              label="Design Description & Tailoring Notes"
              rows={3}
              placeholder="Neckline depth, sleeve pattern, lining, zari border placement, or pre-pleating instructions..."
              value={designDescription}
              onChange={(e) => setDesignDescription(e.target.value)}
            />

            <Textarea
              label="Internal Order Notes (Optional)"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex justify-end gap-3 pt-2 border-t border-light-sand">
              <Button
                variant="secondary"
                onClick={() => setCreateOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Create Order
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
