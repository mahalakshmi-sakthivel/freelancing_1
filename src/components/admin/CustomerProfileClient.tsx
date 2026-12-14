"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Phone,
  PhoneCall,
  MapPin,
  Edit,
  IndianRupee,
  Archive,
  RotateCcw,
  Ruler,
  Plus,
} from "lucide-react";
import type {
  ActivityLogRow,
  CustomerRow,
  MeasurementSetRow,
  OrderRow,
  PaymentRow,
  RefundRow,
} from "@/types/database";
import type { OrderFinancialSummary } from "@/lib/formatting/money";
import { formatDisplayDate, formatINR, cn } from "@/lib/utils";
import { FinancialSummaryStrip } from "./FinancialSummaryStrip";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { CustomerFormClient } from "./CustomerFormClient";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Badge } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";

type ProfileTab =
  | "overview"
  | "orders"
  | "measurements"
  | "payments"
  | "refunds"
  | "history";

interface ProfileOrder extends OrderRow {
  paidRupees: number;
  outstandingRupees: number;
  isOverpaid: boolean;
}

export function CustomerProfileClient({
  customer,
  orders,
  measurements,
  payments,
  refunds,
  activityLogs,
  financialSummary,
}: {
  customer: CustomerRow;
  orders: ProfileOrder[];
  measurements: MeasurementSetRow[];
  payments: PaymentRow[];
  refunds: RefundRow[];
  activityLogs: ActivityLogRow[];
  financialSummary: OrderFinancialSummary;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<ProfileTab>("orders");
  const [editOpen, setEditOpen] = React.useState(false);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = React.useState(false);
  const [archiving, setArchiving] = React.useState(false);

  const isArchived = Boolean(customer.archived_at);

  async function handleToggleArchive() {
    setArchiving(true);
    try {
      const res = await fetch(`/api/admin/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !isArchived }),
      });
      if (res.ok) {
        setArchiveConfirmOpen(false);
        router.refresh();
      }
    } finally {
      setArchiving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-label-sm text-label-sm text-warm-grey"
      >
        <Link href="/admin/customers" className="hover:text-primary transition-colors">
          Customers
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="text-deep-brown font-medium">{customer.customer_code}</span>
      </nav>

      {/* Customer Header Card */}
      <section className="bg-cream-surface border border-light-sand rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline-md text-headline-md text-deep-brown">
                {customer.full_name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-soft-beige border border-light-sand font-label-sm text-label-sm text-deep-brown tabular-nums">
                {customer.customer_code}
              </span>
              {isArchived && <Badge tone="muted">Archived</Badge>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3 pt-1">
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-warm-grey mt-1" aria-hidden="true" />
                <div>
                  <div className="font-label-sm text-label-sm text-warm-grey">Phone</div>
                  <div className="font-body-md text-body-md text-deep-brown tabular-nums">
                    {customer.phone}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <PhoneCall className="h-4 w-4 text-warm-grey mt-1" aria-hidden="true" />
                <div>
                  <div className="font-label-sm text-label-sm text-warm-grey">
                    Alternative Phone
                  </div>
                  <div className="font-body-md text-body-md text-deep-brown tabular-nums">
                    {customer.alternate_phone ?? "—"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2 xl:col-span-1">
                <MapPin className="h-4 w-4 text-warm-grey mt-1" aria-hidden="true" />
                <div>
                  <div className="font-label-sm text-label-sm text-warm-grey">Address</div>
                  <div className="font-body-md text-body-md text-deep-brown">
                    {customer.address ?? "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-light-sand font-label-sm text-label-sm text-warm-grey">
              <span>
                Created Date:{" "}
                <strong className="text-deep-brown font-medium">
                  {formatDisplayDate(customer.created_at)}
                </strong>
              </span>
              <span>
                Last Updated:{" "}
                <strong className="text-deep-brown font-medium">
                  {formatDisplayDate(customer.updated_at)}
                </strong>
              </span>
              {customer.date_of_birth && (
                <span>
                  Date of Birth:{" "}
                  <strong className="text-deep-brown font-medium">
                    {formatDisplayDate(customer.date_of_birth)}
                  </strong>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cream-surface border border-light-sand rounded-lg font-label-lg text-label-lg text-deep-brown hover:bg-soft-beige transition-colors"
            >
              <Edit className="h-4 w-4" aria-hidden="true" />
              <span>Edit Customer</span>
            </button>

            <Link
              href={`/admin/payments?customerId=${customer.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cream-surface border border-light-sand rounded-lg font-label-lg text-label-lg text-deep-brown hover:bg-soft-beige transition-colors"
            >
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
              <span>Record Payment</span>
            </Link>

            <button
              type="button"
              onClick={() => setArchiveConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cream-surface border border-light-sand rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-soft-beige transition-colors"
            >
              {isArchived ? (
                <>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Restore</span>
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span>Archive</span>
                </>
              )}
            </button>

            <Link
              href={`/admin/orders?new=1&customerId=${customer.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container text-cream-surface rounded-lg font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Order</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <div className="border-b border-light-sand">
        <nav
          aria-label="Customer Profile Tabs"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "orders", label: `Orders (${orders.length})` },
              { id: "measurements", label: `Measurements (${measurements.length})` },
              { id: "payments", label: `Payments (${payments.length})` },
              { id: "refunds", label: `Refunds (${refunds.length})` },
              { id: "history", label: "Notes / History" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "py-3 font-label-lg text-label-lg whitespace-nowrap transition-colors",
                  active
                    ? "text-primary font-semibold border-b-2 border-primary"
                    : "text-on-surface-variant hover:text-deep-brown"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Financial Summary Strip */}
      <FinancialSummaryStrip
        orderTotalPaise={financialSummary.orderTotalPaise}
        totalPaymentsPaise={financialSummary.totalPaymentsPaise}
        totalRefundsPaise={financialSummary.totalRefundsPaise}
        outstandingPaise={financialSummary.outstandingPaise}
        orderCountLabel={`Across ${orders.filter((o) => o.status !== "cancelled").length} active/completed orders`}
      />

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-cream-surface border border-light-sand rounded-lg p-6 space-y-3">
            <h2 className="font-title-md text-title-md text-deep-brown">
              Customer Notes
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-wrap">
              {customer.notes || "No special fit or preference notes recorded."}
            </p>
          </div>
          <div className="bg-cream-surface border border-light-sand rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title-md text-title-md text-deep-brown">
                Latest Measurement Revision
              </h2>
              <Link
                href={`/admin/measurements?customerId=${customer.id}`}
                className="font-label-sm text-label-sm text-primary hover:text-secondary"
              >
                Open Measurements →
              </Link>
            </div>
            {measurements[0] ? (
              <div className="space-y-2">
                <p className="font-caption text-caption text-warm-grey">
                  Version v{measurements[0].version_number} •{" "}
                  {formatDisplayDate(measurements[0].recorded_at)} •{" "}
                  {measurements[0].garment_type} ({measurements[0].unit})
                </p>
                <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-surface-container-low border border-light-sand font-caption text-caption tabular-nums">
                  {Object.entries(measurements[0].measurements)
                    .slice(0, 6)
                    .map(([k, v]) => (
                      <div key={k}>
                        <span className="text-warm-grey">{k}:</span>{" "}
                        <strong className="text-deep-brown">{String(v ?? "—")}</strong>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <p className="font-body-md text-body-md text-warm-grey">
                No measurement revisions recorded yet.
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-low border border-light-sand rounded-lg px-4 py-3">
            <div className="flex items-center gap-3">
              <Ruler className="h-5 w-5 text-primary-container shrink-0" aria-hidden="true" />
              <p className="font-body-md text-body-md text-deep-brown">
                Measurements are preserved per order and never overwritten.
              </p>
            </div>
            <Link
              href={`/admin/measurements?customerId=${customer.id}`}
              className="font-label-lg text-label-lg text-primary hover:text-secondary whitespace-nowrap"
            >
              View Measurement History →
            </Link>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Create an order for this customer to link measurements, delivery dates, and payments."
              action={
                <Link
                  href={`/admin/orders?new=1&customerId=${customer.id}`}
                  className="px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary"
                >
                  + Create Order
                </Link>
              }
            />
          ) : (
            <section className="bg-cream-surface border border-light-sand rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-light-sand flex items-center justify-between">
                <div>
                  <h2 className="font-title-md text-title-md text-deep-brown">
                    Historical Orders
                  </h2>
                  <p className="font-caption text-caption text-warm-grey">
                    All current and past tailoring orders for {customer.full_name}
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-warm-grey">
                  Showing {orders.length} orders
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-light-sand font-label-sm text-label-sm text-warm-grey">
                      <th className="py-3 px-6">Order ID</th>
                      <th className="py-3 px-4">Garment</th>
                      <th className="py-3 px-4">Order Date</th>
                      <th className="py-3 px-4">Delivery Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4 text-right">Net Paid</th>
                      <th className="py-3 px-6 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-sand font-body-md text-body-md">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-soft-beige/60 transition-colors">
                        <td className="py-3.5 px-6 font-medium text-primary tabular-nums whitespace-nowrap">
                          <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                            {ord.order_code}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-deep-brown">
                          {ord.garment_type}
                        </td>
                        <td className="py-3.5 px-4 text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDisplayDate(ord.order_date)}
                        </td>
                        <td className="py-3.5 px-4 text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDisplayDate(ord.delivery_date)}
                        </td>
                        <td className="py-3.5 px-4">
                          <OrderStatusBadge status={ord.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right text-deep-brown tabular-nums whitespace-nowrap">
                          {formatINR(Number(ord.total_amount))}
                        </td>
                        <td className="py-3.5 px-4 text-right text-deep-brown tabular-nums whitespace-nowrap">
                          {formatINR(ord.paidRupees)}
                        </td>
                        <td className="py-3.5 px-6 text-right font-medium text-secondary tabular-nums whitespace-nowrap">
                          {ord.isOverpaid
                            ? `Credit ${formatINR(Math.abs(ord.outstandingRupees))}`
                            : formatINR(ord.outstandingRupees)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === "measurements" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-title-md text-title-md text-deep-brown">
              Preserved Measurement Revisions
            </h2>
            <Link
              href={`/admin/measurements?customerId=${customer.id}`}
              className="px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary"
            >
              + Add Measurement Revision
            </Link>
          </div>
          {measurements.length === 0 ? (
            <EmptyState
              title="No measurements recorded"
              description="Record measurements against an order to keep an immutable history."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {measurements.map((m) => (
                <div
                  key={m.id}
                  className="bg-cream-surface border border-light-sand rounded-lg p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label-lg text-label-lg font-semibold text-deep-brown">
                      Version v{m.version_number} ({m.unit})
                    </span>
                    <span className="font-caption text-caption text-warm-grey tabular-nums">
                      {formatDisplayDate(m.recorded_at)}
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {m.garment_type}
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-sand font-caption text-caption tabular-nums">
                    {Object.entries(m.measurements).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-warm-grey">{k}:</span>{" "}
                        <strong className="text-deep-brown">{String(v ?? "—")}</strong>
                      </div>
                    ))}
                  </div>
                  {m.notes && (
                    <p className="font-caption text-caption text-on-surface-variant bg-surface-container-low p-2.5 rounded">
                      {m.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <section className="bg-cream-surface border border-light-sand rounded-lg overflow-hidden">
          {payments.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No payments recorded"
                description="Record partial or full payments for this customer's orders."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand font-label-sm text-label-sm text-warm-grey">
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand font-body-md text-body-md">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-6 tabular-nums">
                        {formatDisplayDate(p.payment_date)}
                      </td>
                      <td className="py-3 px-4">{p.method}</td>
                      <td className="py-3 px-4 text-warm-grey">{p.reference ?? "—"}</td>
                      <td className="py-3 px-4 text-on-surface-variant">{p.notes ?? "—"}</td>
                      <td className="py-3 px-6 text-right font-medium text-deep-brown tabular-nums">
                        {formatINR(Number(p.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "refunds" && (
        <section className="bg-cream-surface border border-light-sand rounded-lg overflow-hidden">
          {refunds.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No refunds issued"
                description="Issued refunds appear here as separate auditable transaction records."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-light-sand font-label-sm text-label-sm text-warm-grey">
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-sand font-body-md text-body-md">
                  {refunds.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-6 tabular-nums">
                        {formatDisplayDate(r.refund_date)}
                      </td>
                      <td className="py-3 px-4">{r.method}</td>
                      <td className="py-3 px-4">{r.reason}</td>
                      <td className="py-3 px-4 text-warm-grey">{r.reference ?? "—"}</td>
                      <td className="py-3 px-6 text-right font-medium text-secondary tabular-nums">
                        {formatINR(Number(r.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "history" && (
        <div className="bg-cream-surface border border-light-sand rounded-lg p-6 space-y-4">
          <h2 className="font-title-md text-title-md text-deep-brown">
            Customer Activity Timeline
          </h2>
          {activityLogs.length === 0 ? (
            <p className="font-body-md text-body-md text-warm-grey">
              No activity entries recorded directly on this profile yet.
            </p>
          ) : (
            <ul className="divide-y divide-light-sand">
              {activityLogs.map((log) => (
                <li key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-body-md text-body-md text-deep-brown">
                      {log.summary}
                    </p>
                    <p className="font-caption text-caption text-warm-grey">
                      Action: {log.action}
                    </p>
                  </div>
                  <span className="font-caption text-caption text-warm-grey tabular-nums shrink-0">
                    {formatDisplayDate(log.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit Customer — ${customer.customer_code}`}
        maxWidthClass="max-w-2xl"
      >
        <CustomerFormClient
          mode="edit"
          initialCustomer={customer}
          onCancel={() => setEditOpen(false)}
          onSuccess={() => {
            setEditOpen(false);
            router.refresh();
          }}
        />
      </Dialog>

      {/* Archive Confirmation */}
      <ConfirmDialog
        open={archiveConfirmOpen}
        onClose={() => setArchiveConfirmOpen(false)}
        onConfirm={handleToggleArchive}
        title={isArchived ? "Restore Customer Profile?" : "Archive Customer Profile?"}
        message={
          isArchived
            ? "Restoring this profile returns it to active search and directory listings. All historical orders and payments remain intact."
            : "Archiving hides this customer from active lists while preserving all orders, measurement versions, and payment history safely."
        }
        confirmLabel={isArchived ? "Restore Profile" : "Archive Profile"}
        danger={!isArchived}
        loading={archiving}
      />
    </div>
  );
}
