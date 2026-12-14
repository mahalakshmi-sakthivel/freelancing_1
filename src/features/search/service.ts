import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateOrderBalance, fromPaise } from "@/lib/formatting/money";
import { normalizePhone } from "@/lib/validation/schemas";
import type { CustomerRow, OrderRow, PaymentRow, RefundRow } from "@/types/database";

export type SearchFilterType =
  | "All"
  | "Customers"
  | "Orders"
  | "Outstanding Balance"
  | "Active Orders";

export interface UniversalSearchResultItem {
  kind: "customer" | "order";
  customerId: string;
  customerCode: string;
  customerName: string;
  phone: string;
  address: string | null;
  orderId: string | null;
  orderCode: string | null;
  garmentType: string | null;
  garmentCategory: string | null;
  orderStatus: string | null;
  balanceRupees: number;
  isOverpaid: boolean;
  updatedAt: string;
}

export async function runUniversalSearch(params: {
  query: string;
  filter: SearchFilterType;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: UniversalSearchResultItem[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const supabase = await createSupabaseServerClient();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 20));

  if (!supabase) {
    return { items: [], total: 0, page, pageSize };
  }

  const rawQuery = params.query.trim();
  const clean = rawQuery.replace(/[%_,]/g, "");
  const digits = normalizePhone(rawQuery);

  // Query matching customers and orders on the server
  let customerQuery = supabase.from("customers").select("*").is("archived_at", null);
  let orderQuery = supabase.from("orders").select("*").is("archived_at", null);

  if (clean) {
    const custParts = [
      `full_name.ilike.%${clean}%`,
      `customer_code.ilike.%${clean}%`,
      `address.ilike.%${clean}%`,
      `phone.ilike.%${clean}%`,
    ];
    if (digits.length >= 2) {
      custParts.push(`phone_normalized.ilike.%${digits}%`);
      custParts.push(`alternate_phone_normalized.ilike.%${digits}%`);
    }
    customerQuery = customerQuery.or(custParts.join(","));

    orderQuery = orderQuery.or(
      [
        `order_code.ilike.%${clean}%`,
        `garment_type.ilike.%${clean}%`,
        `garment_category.ilike.%${clean}%`,
      ].join(",")
    );
  }

  const [custRes, ordRes] = await Promise.all([
    customerQuery.order("updated_at", { ascending: false }).limit(200),
    orderQuery.order("updated_at", { ascending: false }).limit(200),
  ]);

  const matchedCustomers = (custRes.data ?? []) as CustomerRow[];
  const matchedOrders = (ordRes.data ?? []) as OrderRow[];

  const allCustomerIds = Array.from(
    new Set([
      ...matchedCustomers.map((c) => c.id),
      ...matchedOrders.map((o) => o.customer_id),
    ])
  );

  if (allCustomerIds.length === 0) {
    return { items: [], total: 0, page, pageSize };
  }

  const [fullCustomersRes, relatedOrdersRes, paymentsRes, refundsRes] =
    await Promise.all([
      supabase.from("customers").select("*").in("id", allCustomerIds),
      supabase
        .from("orders")
        .select("*")
        .in("customer_id", allCustomerIds)
        .is("archived_at", null)
        .order("order_date", { ascending: false }),
      supabase.from("payments").select("order_id, customer_id, amount").in("customer_id", allCustomerIds),
      supabase.from("refunds").select("order_id, customer_id, amount").in("customer_id", allCustomerIds),
    ]);

  const customerMap = new Map<string, CustomerRow>();
  ((fullCustomersRes.data ?? []) as CustomerRow[]).forEach((c) =>
    customerMap.set(c.id, c)
  );

  const allOrders = (relatedOrdersRes.data ?? []) as OrderRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const refunds = (refundsRes.data ?? []) as RefundRow[];

  const combined: UniversalSearchResultItem[] = [];

  if (params.filter !== "Orders") {
    for (const c of matchedCustomers) {
      const custOrders = allOrders.filter((o) => o.customer_id === c.id);
      const latestOrder = custOrders[0] ?? null;
      const nonCancelledTotal = custOrders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + Number(o.total_amount), 0);

      const bal = calculateOrderBalance({
        orderTotal: nonCancelledTotal,
        payments: payments.filter((p) => p.customer_id === c.id).map((p) => p.amount),
        refunds: refunds.filter((r) => r.customer_id === c.id).map((r) => r.amount),
      });

      combined.push({
        kind: "customer",
        customerId: c.id,
        customerCode: c.customer_code,
        customerName: c.full_name,
        phone: c.phone,
        address: c.address,
        orderId: latestOrder?.id ?? null,
        orderCode: latestOrder?.order_code ?? null,
        garmentType: latestOrder?.garment_type ?? null,
        garmentCategory: latestOrder?.garment_category ?? null,
        orderStatus: latestOrder?.status ?? null,
        balanceRupees: fromPaise(bal.outstandingPaise),
        isOverpaid: bal.isOverpaid,
        updatedAt: c.updated_at,
      });
    }
  }

  if (params.filter === "Orders" || params.filter === "All" || params.filter === "Active Orders" || params.filter === "Outstanding Balance") {
    for (const o of matchedOrders) {
      const cust = customerMap.get(o.customer_id);
      if (!cust) continue;

      // Avoid duplicating if already added via customer match with same latest order in "All"
      const alreadyHasOrder =
        params.filter !== "Orders" &&
        combined.some((item) => item.kind === "customer" && item.orderId === o.id);
      if (alreadyHasOrder) continue;

      const bal = calculateOrderBalance({
        orderTotal: o.status === "cancelled" ? 0 : o.total_amount,
        payments: payments.filter((p) => p.order_id === o.id).map((p) => p.amount),
        refunds: refunds.filter((r) => r.order_id === o.id).map((r) => r.amount),
      });

      combined.push({
        kind: "order",
        customerId: cust.id,
        customerCode: cust.customer_code,
        customerName: cust.full_name,
        phone: cust.phone,
        address: cust.address,
        orderId: o.id,
        orderCode: o.order_code,
        garmentType: o.garment_type,
        garmentCategory: o.garment_category,
        orderStatus: o.status,
        balanceRupees: fromPaise(bal.outstandingPaise),
        isOverpaid: bal.isOverpaid,
        updatedAt: o.updated_at,
      });
    }
  }

  const filtered = combined.filter((item) => {
    if (params.filter === "Outstanding Balance") {
      return item.balanceRupees > 0;
    }
    if (params.filter === "Active Orders") {
      return (
        item.orderStatus !== null &&
        !["delivered", "cancelled"].includes(item.orderStatus)
      );
    }
    return true;
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return { items, total, page, pageSize };
}
