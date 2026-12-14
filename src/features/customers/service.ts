import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateOrderBalance, fromPaise } from "@/lib/formatting/money";
import { normalizePhone, type customerSchema } from "@/lib/validation/schemas";
import type { z } from "zod";
import type {
  ActivityLogRow,
  CustomerRow,
  MeasurementSetRow,
  OrderRow,
  PaymentRow,
  RefundRow,
} from "@/types/database";

export interface CustomerListItem extends CustomerRow {
  latestOrderCode: string | null;
  latestGarment: string | null;
  latestOrderStatus: string | null;
  activeOrderCount: number;
  totalOrdersCount: number;
  outstandingRupees: number;
}

export async function findDuplicateCustomers(params: {
  fullName: string;
  phone: string;
  alternatePhone?: string;
  excludeId?: string;
}): Promise<CustomerRow[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const normPhone = normalizePhone(params.phone);
  const normAlt = params.alternatePhone ? normalizePhone(params.alternatePhone) : "";
  const safeName = params.fullName.trim().replace(/[%_,]/g, "");

  const conditions: string[] = [];
  if (normPhone.length >= 7) {
    conditions.push(`phone_normalized.eq.${normPhone}`);
    conditions.push(`alternate_phone_normalized.eq.${normPhone}`);
  }
  if (normAlt.length >= 7) {
    conditions.push(`phone_normalized.eq.${normAlt}`);
    conditions.push(`alternate_phone_normalized.eq.${normAlt}`);
  }
  if (safeName.length >= 3) {
    conditions.push(`full_name.ilike.%${safeName}%`);
  }

  if (conditions.length === 0) return [];

  let query = supabase
    .from("customers")
    .select("*")
    .or(conditions.join(","))
    .limit(10);

  if (params.excludeId) {
    query = query.neq("id", params.excludeId);
  }

  const { data } = await query;
  return (data ?? []) as CustomerRow[];
}

export async function listCustomers(params: {
  query?: string;
  filter?: "all" | "active_orders" | "outstanding" | "archived";
  page?: number;
  pageSize?: number;
  sortBy?: "updated_at" | "full_name" | "customer_code";
  sortDir?: "asc" | "desc";
}): Promise<{
  items: CustomerListItem[];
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

  const q = params.query?.trim() ?? "";
  const filter = params.filter ?? "all";
  const sortBy = params.sortBy ?? "updated_at";
  const sortDir = params.sortDir ?? "desc";

  let customerQuery = supabase
    .from("customers")
    .select("*", { count: "exact" });

  if (filter === "archived") {
    customerQuery = customerQuery.not("archived_at", "is", null);
  } else {
    customerQuery = customerQuery.is("archived_at", null);
  }

  if (q) {
    const clean = q.replace(/[%_,]/g, "");
    const digits = normalizePhone(q);
    const orParts = [
      `full_name.ilike.%${clean}%`,
      `customer_code.ilike.%${clean}%`,
      `address.ilike.%${clean}%`,
      `phone.ilike.%${clean}%`,
    ];
    if (digits.length >= 3) {
      orParts.push(`phone_normalized.ilike.%${digits}%`);
      orParts.push(`alternate_phone_normalized.ilike.%${digits}%`);
    }
    customerQuery = customerQuery.or(orParts.join(","));
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: customers, count, error } = await customerQuery
    .order(sortBy, { ascending: sortDir === "asc" })
    .range(from, to);

  if (error || !customers || customers.length === 0) {
    return { items: [], total: count ?? 0, page, pageSize };
  }

  const customerIds = customers.map((c) => c.id);

  const [ordersRes, paymentsRes, refundsRes] = await Promise.all([
    supabase
      .from("orders")
      .select("id, customer_id, order_code, garment_type, status, total_amount, order_date, archived_at")
      .in("customer_id", customerIds)
      .order("order_date", { ascending: false }),
    supabase
      .from("payments")
      .select("customer_id, order_id, amount")
      .in("customer_id", customerIds),
    supabase
      .from("refunds")
      .select("customer_id, order_id, amount")
      .in("customer_id", customerIds),
  ]);

  const orders = (ordersRes.data ?? []) as OrderRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const refunds = (refundsRes.data ?? []) as RefundRow[];

  const enriched: CustomerListItem[] = (customers as CustomerRow[]).map((c) => {
    const custOrders = orders.filter((o) => o.customer_id === c.id && !o.archived_at);
    const activeOrders = custOrders.filter(
      (o) => !["delivered", "cancelled"].includes(o.status)
    );
    const latest = custOrders[0] ?? null;

    const custTotal = custOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total_amount), 0);
    const custPayments = payments
      .filter((p) => p.customer_id === c.id)
      .map((p) => p.amount);
    const custRefunds = refunds
      .filter((r) => r.customer_id === c.id)
      .map((r) => r.amount);

    const balance = calculateOrderBalance({
      orderTotal: custTotal,
      payments: custPayments,
      refunds: custRefunds,
    });

    return {
      ...c,
      latestOrderCode: latest?.order_code ?? null,
      latestGarment: latest?.garment_type ?? null,
      latestOrderStatus: latest?.status ?? null,
      activeOrderCount: activeOrders.length,
      totalOrdersCount: custOrders.length,
      outstandingRupees: fromPaise(balance.outstandingPaise),
    };
  });

  const filteredItems =
    filter === "active_orders"
      ? enriched.filter((c) => c.activeOrderCount > 0)
      : filter === "outstanding"
      ? enriched.filter((c) => c.outstandingRupees > 0)
      : enriched;

  return {
    items: filteredItems,
    total: count ?? filteredItems.length,
    page,
    pageSize,
  };
}

export async function createCustomerRecord(
  input: z.infer<typeof customerSchema>,
  actorUserId: string
): Promise<{ customer: CustomerRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { customer: null, error: "Database not configured." };

  const phoneNorm = normalizePhone(input.phone);
  const altNorm = input.alternate_phone ? normalizePhone(input.alternate_phone) : null;

  const { data, error } = await supabase
    .from("customers")
    .insert({
      full_name: input.full_name.trim(),
      phone: input.phone.trim(),
      phone_normalized: phoneNorm,
      alternate_phone: input.alternate_phone?.trim() || null,
      alternate_phone_normalized: altNorm || null,
      date_of_birth: input.date_of_birth || null,
      address: input.address?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { customer: null, error: error?.message ?? "Failed to create customer." };
  }

  const created = data as CustomerRow;
  await supabase.from("activity_logs").insert({
    actor_user_id: actorUserId,
    entity_type: "customer",
    entity_id: created.id,
    action: "customer_created",
    summary: `Created customer ${created.full_name} (${created.customer_code})`,
    metadata: { customer_code: created.customer_code },
  });

  return { customer: created };
}

export async function updateCustomerRecord(
  id: string,
  input: z.infer<typeof customerSchema>,
  actorUserId: string
): Promise<{ customer: CustomerRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { customer: null, error: "Database not configured." };

  const phoneNorm = normalizePhone(input.phone);
  const altNorm = input.alternate_phone ? normalizePhone(input.alternate_phone) : null;

  const { data, error } = await supabase
    .from("customers")
    .update({
      full_name: input.full_name.trim(),
      phone: input.phone.trim(),
      phone_normalized: phoneNorm,
      alternate_phone: input.alternate_phone?.trim() || null,
      alternate_phone_normalized: altNorm || null,
      date_of_birth: input.date_of_birth || null,
      address: input.address?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return { customer: null, error: error?.message ?? "Failed to update customer." };
  }

  const updated = data as CustomerRow;
  await supabase.from("activity_logs").insert({
    actor_user_id: actorUserId,
    entity_type: "customer",
    entity_id: updated.id,
    action: "customer_updated",
    summary: `Updated profile for ${updated.full_name} (${updated.customer_code})`,
    metadata: { customer_code: updated.customer_code },
  });

  return { customer: updated };
}

export async function getCustomerProfile(id: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!customer) return null;

  const [ordersRes, measurementsRes, paymentsRes, refundsRes, logsRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .eq("customer_id", id)
        .order("order_date", { ascending: false }),
      supabase
        .from("measurement_sets")
        .select("*")
        .eq("customer_id", id)
        .order("recorded_at", { ascending: false }),
      supabase
        .from("payments")
        .select("*")
        .eq("customer_id", id)
        .order("payment_date", { ascending: false }),
      supabase
        .from("refunds")
        .select("*")
        .eq("customer_id", id)
        .order("refund_date", { ascending: false }),
      supabase
        .from("activity_logs")
        .select("*")
        .eq("entity_id", id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  const orders = (ordersRes.data ?? []) as OrderRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const refunds = (refundsRes.data ?? []) as RefundRow[];
  const measurements = (measurementsRes.data ?? []) as MeasurementSetRow[];
  const activityLogs = (logsRes.data ?? []) as ActivityLogRow[];

  const activeOrderTotal = orders
    .filter((o) => o.status !== "cancelled" && !o.archived_at)
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  const financialSummary = calculateOrderBalance({
    orderTotal: activeOrderTotal,
    payments: payments.map((p) => p.amount),
    refunds: refunds.map((r) => r.amount),
  });

  const ordersWithBalances = orders.map((order) => {
    const orderPayments = payments.filter((p) => p.order_id === order.id);
    const orderRefunds = refunds.filter((r) => r.order_id === order.id);
    const balance = calculateOrderBalance({
      orderTotal: order.total_amount,
      payments: orderPayments.map((p) => p.amount),
      refunds: orderRefunds.map((r) => r.amount),
    });

    return {
      ...order,
      paidRupees: fromPaise(balance.netPaidPaise),
      outstandingRupees: fromPaise(balance.outstandingPaise),
      isOverpaid: balance.isOverpaid,
    };
  });

  return {
    customer: customer as CustomerRow,
    orders: ordersWithBalances,
    measurements,
    payments,
    refunds,
    activityLogs,
    financialSummary,
  };
}
