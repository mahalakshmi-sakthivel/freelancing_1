import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateOrderBalance, fromPaise } from "@/lib/formatting/money";
import type { paymentSchema, refundSchema } from "@/lib/validation/schemas";
import type { z } from "zod";
import type { CustomerRow, OrderRow, PaymentRow, RefundRow } from "@/types/database";

export interface LedgerOrderOption {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  garmentType: string;
  status: string;
  totalRupees: number;
  receivedRupees: number;
  refundedRupees: number;
  netPaidRupees: number;
  outstandingRupees: number;
  isOverpaid: boolean;
}

export interface LedgerTransactionRow {
  id: string;
  kind: "Payment" | "Refund";
  date: string;
  reference: string | null;
  customerId: string;
  customerName: string;
  orderId: string;
  orderCode: string;
  method: string;
  notes: string | null;
  amountRupees: number;
  orderTotalRupees: number;
  orderReceivedRupees: number;
  orderRefundedRupees: number;
  orderRemainingRupees: number;
  createdAt: string;
}

export async function getFinancialWorkspaceData() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      customers: [] as Array<Pick<CustomerRow, "id" | "customer_code" | "full_name">>,
      orders: [] as LedgerOrderOption[],
      transactions: [] as LedgerTransactionRow[],
      totals: {
        receivedPaise: 0,
        refundedPaise: 0,
        netCollectedPaise: 0,
        pendingPaise: 0,
      },
    };
  }

  const [custRes, ordRes, payRes, refRes] = await Promise.all([
    supabase
      .from("customers")
      .select("id, customer_code, full_name")
      .is("archived_at", null)
      .order("full_name", { ascending: true }),
    supabase
      .from("orders")
      .select("*")
      .is("archived_at", null)
      .order("order_date", { ascending: false }),
    supabase
      .from("payments")
      .select("*")
      .order("payment_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("refunds")
      .select("*")
      .order("refund_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const customers = (custRes.data ?? []) as Array<
    Pick<CustomerRow, "id" | "customer_code" | "full_name">
  >;
  const orders = (ordRes.data ?? []) as OrderRow[];
  const payments = (payRes.data ?? []) as PaymentRow[];
  const refunds = (refRes.data ?? []) as RefundRow[];

  const customerMap = new Map<string, string>();
  customers.forEach((c) => customerMap.set(c.id, c.full_name));

  const orderSummaryMap = new Map<string, LedgerOrderOption>();
  let totalReceivedPaise = 0;
  let totalRefundedPaise = 0;
  let totalPendingPaise = 0;

  const orderOptions: LedgerOrderOption[] = orders.map((o) => {
    const orderPays = payments.filter((p) => p.order_id === o.id);
    const orderRefs = refunds.filter((r) => r.order_id === o.id);
    const bal = calculateOrderBalance({
      orderTotal: o.status === "cancelled" ? 0 : o.total_amount,
      payments: orderPays.map((p) => p.amount),
      refunds: orderRefs.map((r) => r.amount),
    });

    totalReceivedPaise += bal.totalPaymentsPaise;
    totalRefundedPaise += bal.totalRefundsPaise;
    if (o.status !== "cancelled" && bal.outstandingPaise > 0) {
      totalPendingPaise += bal.outstandingPaise;
    }

    const opt: LedgerOrderOption = {
      id: o.id,
      orderCode: o.order_code,
      customerId: o.customer_id,
      customerName: customerMap.get(o.customer_id) ?? "Customer",
      garmentType: o.garment_type,
      status: o.status,
      totalRupees: fromPaise(bal.orderTotalPaise),
      receivedRupees: fromPaise(bal.totalPaymentsPaise),
      refundedRupees: fromPaise(bal.totalRefundsPaise),
      netPaidRupees: fromPaise(bal.netPaidPaise),
      outstandingRupees: fromPaise(bal.outstandingPaise),
      isOverpaid: bal.isOverpaid,
    };
    orderSummaryMap.set(o.id, opt);
    return opt;
  });

  const transactions: LedgerTransactionRow[] = [
    ...payments.map((p) => {
      const ord = orderSummaryMap.get(p.order_id);
      return {
        id: p.id,
        kind: "Payment" as const,
        date: p.payment_date,
        reference: p.reference,
        customerId: p.customer_id,
        customerName: ord?.customerName ?? customerMap.get(p.customer_id) ?? "Customer",
        orderId: p.order_id,
        orderCode: ord?.orderCode ?? "",
        method: p.method,
        notes: p.notes,
        amountRupees: Number(p.amount),
        orderTotalRupees: ord?.totalRupees ?? 0,
        orderReceivedRupees: ord?.receivedRupees ?? 0,
        orderRefundedRupees: ord?.refundedRupees ?? 0,
        orderRemainingRupees: ord?.outstandingRupees ?? 0,
        createdAt: p.created_at,
      };
    }),
    ...refunds.map((r) => {
      const ord = orderSummaryMap.get(r.order_id);
      return {
        id: r.id,
        kind: "Refund" as const,
        date: r.refund_date,
        reference: r.reference,
        customerId: r.customer_id,
        customerName: ord?.customerName ?? customerMap.get(r.customer_id) ?? "Customer",
        orderId: r.order_id,
        orderCode: ord?.orderCode ?? "",
        method: r.method,
        notes: `${r.reason}${r.notes ? ` — ${r.notes}` : ""}`,
        amountRupees: Number(r.amount),
        orderTotalRupees: ord?.totalRupees ?? 0,
        orderReceivedRupees: ord?.receivedRupees ?? 0,
        orderRefundedRupees: ord?.refundedRupees ?? 0,
        orderRemainingRupees: ord?.outstandingRupees ?? 0,
        createdAt: r.created_at,
      };
    }),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    customers,
    orders: orderOptions,
    transactions,
    totals: {
      receivedPaise: totalReceivedPaise,
      refundedPaise: totalRefundedPaise,
      netCollectedPaise: totalReceivedPaise - totalRefundedPaise,
      pendingPaise: totalPendingPaise,
    },
  };
}

export async function recordPaymentTransaction(
  input: z.infer<typeof paymentSchema>
): Promise<{ payment: PaymentRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { payment: null, error: "Database not configured." };

  const { data, error } = await supabase.rpc("record_payment_atomic", {
    p_order_id: input.order_id,
    p_amount: input.amount,
    p_payment_date: input.payment_date,
    p_method: input.method,
    p_reference: input.reference || null,
    p_notes: input.notes || null,
    p_idempotency_key: input.idempotency_key || null,
    p_allow_overpayment: input.allow_overpayment ?? false,
  });

  if (error) {
    return { payment: null, error: error.message };
  }

  return { payment: data as PaymentRow };
}

export async function recordRefundTransaction(
  input: z.infer<typeof refundSchema>
): Promise<{ refund: RefundRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { refund: null, error: "Database not configured." };

  const { data, error } = await supabase.rpc("record_refund_atomic", {
    p_order_id: input.order_id,
    p_amount: input.amount,
    p_refund_date: input.refund_date,
    p_method: input.method,
    p_reason: input.reason,
    p_payment_id: input.payment_id || null,
    p_reference: input.reference || null,
    p_notes: input.notes || null,
    p_idempotency_key: input.idempotency_key || null,
  });

  if (error) {
    return { refund: null, error: error.message };
  }

  return { refund: data as RefundRow };
}
