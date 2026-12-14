"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Ruler,
  IndianRupee,
  RotateCcw,
  Edit,
  Ban,
} from "lucide-react";
import type {
  ActivityLogRow,
  CustomerRow,
  MeasurementSetRow,
  OrderRow,
  OrderStatus,
  PaymentRow,
  RefundRow,
} from "@/types/database";
import type { OrderFinancialSummary } from "@/lib/formatting/money";
import { formatDisplayDate, formatINR } from "@/lib/utils";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { FinancialSummaryStrip } from "./FinancialSummaryStrip";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Input, Select, Textarea } from "@/components/ui/FormFields";

export function OrderDetailClient({
  order,
  customer,
  measurements,
  payments,
  refunds,
  activityLogs,
  financialSummary,
}: {
  order: OrderRow;
  customer: CustomerRow;
  measurements: MeasurementSetRow[];
  payments: PaymentRow[];
  refunds: RefundRow[];
  activityLogs: ActivityLogRow[];
  financialSummary: OrderFinancialSummary;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = React.useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  const [status, setStatus] = React.useState<OrderStatus>(order.status);
  const [deliveryDate, setDeliveryDate] = React.useState(order.delivery_date ?? "");
  const [totalAmount, setTotalAmount] = React.useState(String(order.total_amount));
  const [designDescription, setDesignDescription] = React.useState(
    order.design_description ?? ""
  );
  const [notes, setNotes] = React.useState(order.notes ?? "");

  async function handleSaveOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (status === "cancelled" && order.status !== "cancelled") {
      setEditOpen(false);
      setCancelConfirmOpen(true);
      return;
    }

    await persistUpdate({
      status,
      delivery_date: deliveryDate,
      total_amount: Number(totalAmount),
      design_description: designDescription,
      notes,
    });
  }

  async function persistUpdate(payload: Record<string, unknown>) {
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to update order.");
        return;
      }
      setEditOpen(false);
      setCancelConfirmOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-label-sm text-label-sm text-warm-grey"
      >
        <Link href="/admin/orders" className="hover:text-primary">
          Orders
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="text-deep-brown font-medium">{order.order_code}</span>
      </nav>

      {/* Order Header */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline-md text-headline-md text-deep-brown tabular-nums">
                {order.order_code} — {order.garment_type}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-body-md text-body-md text-on-surface-variant">
              <span>
                Customer:{" "}
                <Link
                  href={`/admin/customers/${customer.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {customer.full_name} ({customer.customer_code})
                </Link>
              </span>
              <span>Category: {order.garment_category}</span>
              <span className="tabular-nums">
                Order Date: {formatDisplayDate(order.order_date)}
              </span>
              <span className="tabular-nums">
                Delivery Date: {formatDisplayDate(order.delivery_date)}
              </span>
            </div>

            {order.design_description && (
              <p className="font-body-md text-body-md text-deep-brown bg-surface-container-low border border-light-sand rounded-lg p-3.5 max-w-3xl">
                {order.design_description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Edit className="h-4 w-4" aria-hidden="true" />
              <span>Edit Order</span>
            </Button>
            <Link
              href={`/admin/measurements?customerId=${customer.id}&orderId=${order.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg hover:bg-soft-beige"
            >
              <Ruler className="h-4 w-4" aria-hidden="true" />
              <span>+ Add Measurement</span>
            </Link>
            <Link
              href={`/admin/payments?customerId=${customer.id}&orderId=${order.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary"
            >
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
              <span>Record Payment</span>
            </Link>
            {order.status !== "cancelled" && (
              <Button
                variant="ghost"
                onClick={() => setCancelConfirmOpen(true)}
                className="text-error hover:bg-error-container/60"
              >
                <Ban className="h-4 w-4" aria-hidden="true" />
                <span>Cancel Order</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      <FinancialSummaryStrip
        orderTotalPaise={financialSummary.orderTotalPaise}
        totalPaymentsPaise={financialSummary.totalPaymentsPaise}
        totalRefundsPaise={financialSummary.totalRefundsPaise}
        outstandingPaise={financialSummary.outstandingPaise}
      />

      {/* Measurement Revisions + Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title-md text-title-md text-deep-brown">
                Order Measurement Revisions
              </h2>
              <p className="font-caption text-caption text-warm-grey">
                Preserved historically—new entries create a new version.
              </p>
            </div>
            <Link
              href={`/admin/measurements?customerId=${customer.id}&orderId=${order.id}`}
              className="font-label-sm text-label-sm text-primary hover:text-secondary"
            >
              Manage →
            </Link>
          </div>

          {measurements.length === 0 ? (
            <p className="font-body-md text-body-md text-warm-grey">
              No measurement versions attached to this order yet.
            </p>
          ) : (
            <div className="space-y-3">
              {measurements.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-lg bg-surface-container-low border border-light-sand space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label-lg text-label-lg font-semibold text-deep-brown">
                      Version v{m.version_number} ({m.unit})
                    </span>
                    <span className="font-caption text-caption text-warm-grey tabular-nums">
                      {formatDisplayDate(m.recorded_at)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-caption text-caption tabular-nums">
                    {Object.entries(m.measurements).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-warm-grey">{k}:</span>{" "}
                        <strong className="text-deep-brown">{String(v ?? "—")}</strong>
                      </div>
                    ))}
                  </div>
                  {m.notes && (
                    <p className="font-caption text-caption text-on-surface-variant">
                      Note: {m.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title-md text-title-md text-deep-brown">
              Payments &amp; Refunds Ledger
            </h2>
            <Link
              href={`/admin/refunds?customerId=${customer.id}&orderId=${order.id}`}
              className="inline-flex items-center gap-1 font-label-sm text-label-sm text-secondary hover:text-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Issue Refund</span>
            </Link>
          </div>

          {payments.length === 0 && refunds.length === 0 ? (
            <p className="font-body-md text-body-md text-warm-grey">
              No payment or refund transactions recorded for this order yet.
            </p>
          ) : (
            <ul className="divide-y divide-light-sand">
              {payments.map((p) => (
                <li key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label-lg text-label-lg text-deep-brown">
                      Payment • {p.method}
                    </p>
                    <p className="font-caption text-caption text-warm-grey tabular-nums">
                      {formatDisplayDate(p.payment_date)}
                      {p.reference ? ` • Ref: ${p.reference}` : ""}
                      {p.notes ? ` • ${p.notes}` : ""}
                    </p>
                  </div>
                  <span className="font-label-lg text-label-lg font-semibold text-primary tabular-nums">
                    +{formatINR(Number(p.amount))}
                  </span>
                </li>
              ))}
              {refunds.map((r) => (
                <li key={r.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label-lg text-label-lg text-secondary">
                      Refund • {r.method}
                    </p>
                    <p className="font-caption text-caption text-warm-grey tabular-nums">
                      {formatDisplayDate(r.refund_date)} • {r.reason}
                      {r.reference ? ` • Ref: ${r.reference}` : ""}
                    </p>
                  </div>
                  <span className="font-label-lg text-label-lg font-semibold text-secondary tabular-nums">
                    -{formatINR(Number(r.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {activityLogs.length > 0 && (
            <div className="pt-4 border-t border-light-sand space-y-2">
              <h3 className="font-label-sm text-label-sm text-warm-grey uppercase tracking-wider">
                Order Activity Trail
              </h3>
              <ul className="space-y-1.5 font-caption text-caption text-on-surface-variant">
                {activityLogs.slice(0, 6).map((log) => (
                  <li key={log.id} className="flex justify-between gap-3">
                    <span>{log.summary}</span>
                    <span className="text-warm-grey tabular-nums shrink-0">
                      {formatDisplayDate(log.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Edit Order Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit Order — ${order.order_code}`}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveOrder} className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-error-container border border-error/40 p-3 text-on-error-container font-body-md text-body-md"
            >
              {errorMsg}
            </div>
          )}

          <Select
            label="Order Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
          >
            <option value="draft">Draft</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="ready">Ready for Trial</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Delivery Date"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
            <Input
              label="Order Total (₹ INR)"
              type="number"
              min="0"
              step="1"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
            />
          </div>

          <Textarea
            label="Design Description"
            rows={3}
            value={designDescription}
            onChange={(e) => setDesignDescription(e.target.value)}
          />

          <Textarea
            label="Internal Notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2 border-t border-light-sand">
            <Button
              variant="secondary"
              onClick={() => setEditOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        onConfirm={() => persistUpdate({ status: "cancelled" })}
        title={`Cancel Order ${order.order_code}?`}
        message="Cancelling preserves the order record, measurement history, and any recorded payments/refunds for auditability."
        confirmLabel="Confirm Cancellation"
        danger
        loading={saving}
      />
    </div>
  );
}
