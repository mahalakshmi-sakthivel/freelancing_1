import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateOrderBalance, fromPaise } from "@/lib/formatting/money";
import type { orderSchema } from "@/lib/validation/schemas";
import type { z } from "zod";
import type {
  ActivityLogRow,
  CustomerRow,
  MeasurementSetRow,
  OrderRow,
  PaymentRow,
  RefundRow,
} from "@/types/database";

export interface EnrichedOrderItem extends OrderRow {
  customerName: string;
  customerCode: string;
  customerPhone: string;
  netPaidRupees: number;
  refundedRupees: number;
  outstandingRupees: number;
  isOverpaid: boolean;
}

export async function listOrders(params: {
  query?: string;
  status?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: EnrichedOrderItem[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const supabase = await createSupabaseServerClient();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 15));

  if (!supabase) {
    return { items: [], total: 0, page, pageSize };
  }

  let orderQuery = supabase
    .from("orders")
    .select("*", { count: "exact" })
    .is("archived_at", null);

  if (params.status && params.status !== "all") {
    orderQuery = orderQuery.eq("status", params.status);
  }
  if (params.category && params.category !== "all") {
    orderQuery = orderQuery.eq("garment_category", params.category);
  }
  if (params.query?.trim()) {
    const clean = params.query.trim().replace(/[%_,]/g, "");
    orderQuery = orderQuery.or(
      `order_code.ilike.%${clean}%,garment_type.ilike.%${clean}%,garment_category.ilike.%${clean}%`
    );
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: orders, count, error } = await orderQuery
    .order("order_date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error || !orders || orders.length === 0) {
    return { items: [], total: count ?? 0, page, pageSize };
  }

  const orderList = orders as OrderRow[];
  const customerIds = Array.from(new Set(orderList.map((o) => o.customer_id)));
  const orderIds = orderList.map((o) => o.id);

  const [customersRes, paymentsRes, refundsRes] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name, customer_code, phone")
      .in("id", customerIds),
    supabase.from("payments").select("order_id, amount").in("order_id", orderIds),
    supabase.from("refunds").select("order_id, amount").in("order_id", orderIds),
  ]);

  const customerMap = new Map<
    string,
    Pick<CustomerRow, "id" | "full_name" | "customer_code" | "phone">
  >();
  ((customersRes.data ?? []) as Array<
    Pick<CustomerRow, "id" | "full_name" | "customer_code" | "phone">
  >).forEach((c) => customerMap.set(c.id, c));

  const payments = (paymentsRes.data ?? []) as Array<
    Pick<PaymentRow, "order_id" | "amount">
  >;
  const refunds = (refundsRes.data ?? []) as Array<
    Pick<RefundRow, "order_id" | "amount">
  >;

  const items: EnrichedOrderItem[] = orderList.map((o) => {
    const cust = customerMap.get(o.customer_id);
    const bal = calculateOrderBalance({
      orderTotal: o.status === "cancelled" ? 0 : o.total_amount,
      payments: payments.filter((p) => p.order_id === o.id).map((p) => p.amount),
      refunds: refunds.filter((r) => r.order_id === o.id).map((r) => r.amount),
    });

    return {
      ...o,
      customerName: cust?.full_name ?? "Customer",
      customerCode: cust?.customer_code ?? "",
      customerPhone: cust?.phone ?? "",
      netPaidRupees: fromPaise(bal.netPaidPaise),
      refundedRupees: fromPaise(bal.totalRefundsPaise),
      outstandingRupees: fromPaise(bal.outstandingPaise),
      isOverpaid: bal.isOverpaid,
    };
  });

  return {
    items,
    total: count ?? items.length,
    page,
    pageSize,
  };
}

export async function createOrderRecord(
  input: z.infer<typeof orderSchema>,
  actorUserId: string
): Promise<{ order: OrderRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { order: null, error: "Database not configured." };

  const { data: customer } = await supabase
    .from("customers")
    .select("id, full_name, customer_code")
    .eq("id", input.customer_id)
    .maybeSingle();

  if (!customer) {
    return { order: null, error: "Selected customer not found." };
  }

  const { data, error } = await supabase
    .from("orders")
    .insert({
      customer_id: input.customer_id,
      garment_category: input.garment_category.trim(),
      garment_type: input.garment_type.trim(),
      design_description: input.design_description?.trim() || null,
      order_date: input.order_date,
      delivery_date: input.delivery_date || null,
      status: input.status,
      total_amount: input.total_amount,
      currency: "INR",
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { order: null, error: error?.message ?? "Failed to create order." };
  }

  const created = data as OrderRow;
  await supabase.from("activity_logs").insert({
    actor_user_id: actorUserId,
    entity_type: "order",
    entity_id: created.id,
    action: "order_created",
    summary: `Created order ${created.order_code} (${created.garment_type}) for ${customer.full_name}`,
    metadata: {
      order_code: created.order_code,
      customer_id: customer.id,
      total_amount: created.total_amount,
    },
  });

  return { order: created };
}

export async function updateOrderRecord(
  id: string,
  input: Partial<z.infer<typeof orderSchema>> & { archived?: boolean },
  actorUserId: string
): Promise<{ order: OrderRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { order: null, error: "Database not configured." };

  const updatePayload: Record<string, unknown> = {};
  if (input.garment_category !== undefined)
    updatePayload.garment_category = input.garment_category.trim();
  if (input.garment_type !== undefined)
    updatePayload.garment_type = input.garment_type.trim();
  if (input.design_description !== undefined)
    updatePayload.design_description = input.design_description.trim() || null;
  if (input.order_date !== undefined) updatePayload.order_date = input.order_date;
  if (input.delivery_date !== undefined)
    updatePayload.delivery_date = input.delivery_date || null;
  if (input.status !== undefined) updatePayload.status = input.status;
  if (input.total_amount !== undefined)
    updatePayload.total_amount = input.total_amount;
  if (input.notes !== undefined) updatePayload.notes = input.notes.trim() || null;
  if (typeof input.archived === "boolean") {
    updatePayload.archived_at = input.archived ? new Date().toISOString() : null;
  }

  const { data, error } = await supabase
    .from("orders")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return { order: null, error: error?.message ?? "Failed to update order." };
  }

  const updated = data as OrderRow;
  await supabase.from("activity_logs").insert({
    actor_user_id: actorUserId,
    entity_type: "order",
    entity_id: updated.id,
    action: input.status === "cancelled" ? "order_cancelled" : "order_updated",
    summary: `Updated order ${updated.order_code} (status: ${updated.status})`,
    metadata: { order_code: updated.order_code, status: updated.status },
  });

  return { order: updated };
}

export async function getOrderDetail(id: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!order) return null;

  const orderRow = order as OrderRow;

  const [customerRes, measurementsRes, paymentsRes, refundsRes, logsRes] =
    await Promise.all([
      supabase
        .from("customers")
        .select("*")
        .eq("id", orderRow.customer_id)
        .single(),
      supabase
        .from("measurement_sets")
        .select("*")
        .eq("order_id", id)
        .order("version_number", { ascending: false }),
      supabase
        .from("payments")
        .select("*")
        .eq("order_id", id)
        .order("payment_date", { ascending: false }),
      supabase
        .from("refunds")
        .select("*")
        .eq("order_id", id)
        .order("refund_date", { ascending: false }),
      supabase
        .from("activity_logs")
        .select("*")
        .eq("entity_id", id)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const refunds = (refundsRes.data ?? []) as RefundRow[];
  const measurements = (measurementsRes.data ?? []) as MeasurementSetRow[];
  const activityLogs = (logsRes.data ?? []) as ActivityLogRow[];

  const financialSummary = calculateOrderBalance({
    orderTotal: orderRow.status === "cancelled" ? 0 : orderRow.total_amount,
    payments: payments.map((p) => p.amount),
    refunds: refunds.map((r) => r.amount),
  });

  return {
    order: orderRow,
    customer: customerRes.data as CustomerRow,
    measurements,
    payments,
    refunds,
    activityLogs,
    financialSummary,
  };
}
