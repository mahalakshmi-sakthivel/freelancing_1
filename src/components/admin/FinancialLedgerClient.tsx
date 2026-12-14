"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type {
  LedgerOrderOption,
  LedgerTransactionRow,
} from "@/features/payments/service";
import type { CustomerRow, PaymentMethod } from "@/types/database";
import { formatDisplayDate, formatINR, cn } from "@/lib/utils";
import { formatPaiseINR } from "@/lib/formatting/money";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Input, Select } from "@/components/ui/FormFields";
import { EmptyState } from "@/components/ui/States";

export function FinancialLedgerClient({
  defaultMode = "payment",
  customers,
  orders,
  transactions,
  totals,
}: {
  defaultMode?: "payment" | "refund";
  customers: Array<Pick<CustomerRow, "id" | "customer_code" | "full_name">>;
  orders: LedgerOrderOption[];
  transactions: LedgerTransactionRow[];
  totals: {
    receivedPaise: number;
    refundedPaise: number;
    netCollectedPaise: number;
    pendingPaise: number;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preCustomer = searchParams.get("customerId") || customers[0]?.id || "";
  const preOrder = searchParams.get("orderId") || "";

  const [mode, setMode] = React.useState<"payment" | "refund">(defaultMode);
  const [ledgerFilter, setLedgerFilter] = React.useState<"all" | "Payment" | "Refund">("all");

  const [customerId, setCustomerId] = React.useState(preCustomer);
  const customerOrders = React.useMemo(
    () => orders.filter((o) => o.customerId === customerId && o.status !== "cancelled"),
    [orders, customerId]
  );

  const [orderId, setOrderId] = React.useState(
    preOrder || customerOrders[0]?.id || ""
  );

  React.useEffect(() => {
    if (
      customerOrders.length > 0 &&
      !customerOrders.some((o) => o.id === orderId)
    ) {
      setOrderId(customerOrders[0]!.id);
    } else if (customerOrders.length === 0) {
      setOrderId("");
    }
  }, [customerOrders, orderId]);

  const selectedOrder = customerOrders.find((o) => o.id === orderId) ?? null;

  const [amount, setAmount] = React.useState("");
  const [date, setDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [method, setMethod] = React.useState<PaymentMethod>("UPI");
  const [reference, setReference] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [allowOverpayment, setAllowOverpayment] = React.useState(false);

  const [idempotencyKey, setIdempotencyKey] = React.useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `key-${Date.now()}-${Math.random()}`
  );

  const [submitting, setSubmitting] = React.useState(false);
  const [refundConfirmOpen, setRefundConfirmOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const numericAmount = Number(amount || 0);
  const validationError = React.useMemo(() => {
    if (!selectedOrder || !amount) return "";
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return "Amount must be greater than zero.";
    }
    if (
      mode === "payment" &&
      !allowOverpayment &&
      numericAmount > Math.max(0, selectedOrder.outstandingRupees)
    ) {
      return `Amount exceeds remaining balance (${formatINR(
        Math.max(0, selectedOrder.outstandingRupees)
      )}). Enable credit policy checkbox to record overpayment.`;
    }
    if (mode === "refund" && numericAmount > selectedOrder.netPaidRupees) {
      return `Refund exceeds net payments received (${formatINR(
        selectedOrder.netPaidRupees
      )}).`;
    }
    return "";
  }, [selectedOrder, amount, numericAmount, mode, allowOverpayment]);

  async function executeSubmit() {
    if (!selectedOrder || validationError) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const endpoint =
        mode === "payment" ? "/api/admin/payments" : "/api/admin/refunds";

      const payload =
        mode === "payment"
          ? {
              order_id: selectedOrder.id,
              amount: numericAmount,
              payment_date: date,
              method,
              reference,
              notes,
              idempotency_key: idempotencyKey,
              allow_overpayment: allowOverpayment,
            }
          : {
              order_id: selectedOrder.id,
              amount: numericAmount,
              refund_date: date,
              method,
              reason,
              reference,
              notes,
              idempotency_key: idempotencyKey,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error ?? "Unable to record transaction.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: `${
          mode === "payment" ? "Payment" : "Refund"
        } of ${formatINR(numericAmount)} recorded for ${selectedOrder.orderCode}.`,
      });
      setAmount("");
      setReference("");
      setReason("");
      setNotes("");
      setAllowOverpayment(false);
      setIdempotencyKey(
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `key-${Date.now()}-${Math.random()}`
      );
      setRefundConfirmOpen(false);
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Your form inputs were kept safe.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validationError || !selectedOrder) return;
    if (mode === "refund") {
      if (reason.trim().length < 3) {
        setFeedback({
          type: "error",
          message: "Please provide a clear refund reason (at least 3 characters).",
        });
        return;
      }
      setRefundConfirmOpen(true);
      return;
    }
    void executeSubmit();
  }

  const visibleTransactions = transactions.filter(
    (t) => ledgerFilter === "all" || t.kind === ledgerFilter
  );

  return (
    <div className="space-y-6">
      {/* Page Title & Financial KPI Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-1">
            Financial Ledger
          </div>
          <h1 className="font-headline-md text-headline-md text-deep-brown">
            {mode === "payment" ? "Payments & Ledger" : "Refunds & Ledger"}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Record client installments, issue validated refunds, and audit order balances.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="bg-cream-surface border border-light-sand rounded-lg px-4 py-2.5">
            <div className="font-caption text-caption text-warm-grey">
              Payments Received
            </div>
            <div className="font-title-md text-title-md text-deep-brown tabular-nums mt-0.5">
              {formatPaiseINR(totals.receivedPaise)}
            </div>
          </div>
          <div className="bg-cream-surface border border-light-sand rounded-lg px-4 py-2.5">
            <div className="font-caption text-caption text-warm-grey">
              Refunds Issued
            </div>
            <div className="font-title-md text-title-md text-secondary tabular-nums mt-0.5">
              {formatPaiseINR(totals.refundedPaise)}
            </div>
          </div>
          <div className="bg-cream-surface border border-light-sand rounded-lg px-4 py-2.5">
            <div className="font-caption text-caption text-warm-grey">
              Net Collected
            </div>
            <div className="font-title-md text-title-md text-primary tabular-nums mt-0.5">
              {formatPaiseINR(totals.netCollectedPaise)}
            </div>
          </div>
          <div className="bg-cream-surface border border-light-sand rounded-lg px-4 py-2.5">
            <div className="font-caption text-caption text-warm-grey">
              Pending Balance
            </div>
            <div className="font-title-md text-title-md text-deep-brown tabular-nums mt-0.5">
              {formatPaiseINR(totals.pendingPaise)}
            </div>
          </div>
        </div>
      </div>

      {/* Record Payment / Issue Refund Form */}
      <section className="bg-cream-surface border border-light-sand rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-light-sand">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-deep-brown">
              Record Payment / Issue Refund
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Append-only financial records recalculated on the server against order totals.
            </p>
          </div>
          <div
            role="tablist"
            className="inline-flex p-1 bg-soft-beige rounded-lg border border-light-sand self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "payment"}
              onClick={() => setMode("payment")}
              className={cn(
                "px-4 py-1.5 rounded font-label-lg text-label-lg transition-all",
                mode === "payment"
                  ? "bg-primary-container text-cream-surface"
                  : "text-on-surface-variant hover:text-deep-brown"
              )}
            >
              Record Payment
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "refund"}
              onClick={() => setMode("refund")}
              className={cn(
                "px-4 py-1.5 rounded font-label-lg text-label-lg transition-all",
                mode === "refund"
                  ? "bg-secondary text-on-secondary"
                  : "text-on-surface-variant hover:text-deep-brown"
              )}
            >
              Issue Refund
            </button>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Select
              label="Customer"
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              {customers.length === 0 && <option value="">No customers</option>}
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.customer_code})
                </option>
              ))}
            </Select>

            <div>
              <Select
                label="Order ID"
                required
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              >
                {customerOrders.length === 0 ? (
                  <option value="">No active orders</option>
                ) : (
                  customerOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderCode} — {o.garmentType}
                    </option>
                  ))
                )}
              </Select>
              {selectedOrder && (
                <p className="font-caption text-caption text-warm-grey mt-1 tabular-nums">
                  Total: {formatINR(selectedOrder.totalRupees)} • Net Paid:{" "}
                  {formatINR(selectedOrder.netPaidRupees)} •{" "}
                  {selectedOrder.isOverpaid
                    ? `Credit: ${formatINR(Math.abs(selectedOrder.outstandingRupees))}`
                    : `Remaining: ${formatINR(selectedOrder.outstandingRupees)}`}
                </p>
              )}
            </div>

            <Input
              label="Amount (₹)"
              type="number"
              min="1"
              step="0.01"
              required
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={validationError || undefined}
            />

            <Input
              label="Date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <Select
              label="Method"
              required
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
              <option value="Other">Other</option>
            </Select>

            <Input
              label="Reference (UTR / Receipt #)"
              placeholder="e.g. UPI Ref #402918"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>

          {mode === "refund" && (
            <Input
              label="Refund Reason"
              required
              placeholder="e.g. Order modification, fabric adjustment, or excess deposit returned"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <Input
              label="Notes (Optional)"
              placeholder="Installment or adjustment notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            {mode === "payment" && (
              <label className="flex items-center gap-2.5 pt-5 font-body-md text-body-md text-deep-brown cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowOverpayment}
                  onChange={(e) => setAllowOverpayment(e.target.checked)}
                  className="rounded border-warm-grey text-primary-container focus:ring-primary-container"
                />
                <span>Allow advance overpayment (records as Customer Credit)</span>
              </label>
            )}
          </div>

          {feedback && (
            <div
              role="status"
              className={cn(
                "rounded-lg p-3.5 border flex items-start gap-2.5 font-body-md text-body-md",
                feedback.type === "success"
                  ? "bg-tertiary-fixed border-tertiary-container text-on-tertiary-fixed"
                  : "bg-error-container border-error text-on-error-container"
              )}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-1" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-1" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-light-sand">
            <Button
              variant="secondary"
              onClick={() => {
                setAmount("");
                setReference("");
                setReason("");
                setNotes("");
                setFeedback(null);
              }}
              disabled={submitting}
            >
              Clear
            </Button>
            <Button
              type="submit"
              variant={mode === "refund" ? "amber" : "primary"}
              loading={submitting}
              disabled={!selectedOrder || Boolean(validationError)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{mode === "payment" ? "Record Payment" : "Issue Refund"}</span>
            </Button>
          </div>
        </form>
      </section>

      {/* Auditable Transaction History Table */}
      <section className="bg-cream-surface border border-light-sand rounded-lg overflow-hidden">
        <div className="p-6 pb-4 border-b border-light-sand flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-deep-brown">
              Auditable Transaction History
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Immutable ledger showing order totals, payments received, refunds issued, and remaining balances.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(["all", "Payment", "Refund"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLedgerFilter(f)}
                className={cn(
                  "px-3 py-1 rounded-lg font-label-sm text-label-sm transition-colors",
                  ledgerFilter === f
                    ? "bg-primary-container text-cream-surface"
                    : "bg-soft-beige text-deep-brown hover:bg-light-sand"
                )}
              >
                {f === "all" ? "All" : `${f}s`}
              </button>
            ))}
          </div>
        </div>

        {visibleTransactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No transactions recorded yet"
              description="Recorded payments and refunds appear here permanently with full order balance breakdowns."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-soft-beige/60 border-b border-light-sand font-label-sm text-label-sm text-on-surface-variant">
                  <th className="py-3 px-4">Date &amp; Reference</th>
                  <th className="py-3 px-4">Customer &amp; Order ID</th>
                  <th className="py-3 px-4">Type &amp; Method</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Order Total</th>
                  <th className="py-3 px-4 text-right">Total Paid</th>
                  <th className="py-3 px-4 text-right">Refunded</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-sand font-body-md text-body-md">
                {visibleTransactions.map((t) => (
                  <tr key={`${t.kind}-${t.id}`} className="hover:bg-soft-beige/40">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-deep-brown font-medium tabular-nums">
                        {formatDisplayDate(t.date)}
                      </div>
                      <div className="font-caption text-caption text-warm-grey">
                        {t.reference ?? "No ref"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/admin/customers/${t.customerId}`}
                        className="text-deep-brown font-medium hover:underline"
                      >
                        {t.customerName}
                      </Link>
                      <div className="font-caption text-caption text-warm-grey">
                        <Link href={`/admin/orders/${t.orderId}`} className="hover:underline">
                          {t.orderCode}
                        </Link>
                        {t.notes ? ` • ${t.notes}` : ""}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block px-2 py-0.5 rounded font-label-sm text-label-sm",
                          t.kind === "Payment"
                            ? "bg-primary-fixed text-on-primary-fixed"
                            : "bg-secondary-fixed text-on-secondary-fixed"
                        )}
                      >
                        {t.kind}
                      </span>
                      <span className="ml-1.5 font-caption text-caption text-on-surface-variant">
                        {t.method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium">
                      {t.kind === "Payment" ? "+" : "-"}
                      {formatINR(t.amountRupees)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-deep-brown">
                      {formatINR(t.orderTotalRupees)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-primary">
                      {formatINR(t.orderReceivedRupees)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-secondary">
                      {formatINR(t.orderRefundedRupees)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-deep-brown">
                      {t.orderRemainingRupees < 0
                        ? `Credit ${formatINR(Math.abs(t.orderRemainingRupees))}`
                        : formatINR(t.orderRemainingRupees)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={refundConfirmOpen}
        onClose={() => setRefundConfirmOpen(false)}
        onConfirm={executeSubmit}
        title="Confirm Refund Transaction"
        message={`Issue a separate auditable refund of ${formatINR(
          numericAmount
        )} for order ${selectedOrder?.orderCode ?? ""}? Existing payment history will remain intact.`}
        confirmLabel="Confirm & Issue Refund"
        danger
        loading={submitting}
      />
    </div>
  );
}
