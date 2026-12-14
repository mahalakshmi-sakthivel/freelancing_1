import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateOrderBalance, fromPaise } from "@/lib/formatting/money";
import type { CustomerRow, OrderRow, PaymentRow, RefundRow } from "@/types/database";

export async function getDashboardOverview() {
  const supabase = await createSupabaseServerClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const todayStr = now.toISOString().slice(0, 10);
  const next7DaysDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const next7DaysStr = next7DaysDate.toISOString().slice(0, 10);

  const monthRangeLabel = `${new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "2-digit",
  }).format(new Date(now.getFullYear(), now.getMonth(), 1))} – ${new Intl.DateTimeFormat(
    "en-IN",
    { month: "short", day: "2-digit", year: "numeric" }
  ).format(now)}`;

  if (!supabase) {
    return {
      totalCustomers: 0,
      activeOrdersCount: 0,
      upcomingDeliveriesCount: 0,
      completedOrdersCount: 0,
      outstandingBalanceRupees: 0,
      paymentsReceivedThisMonthRupees: 0,
      monthRangeLabel,
      recentOrders: [],
      upcomingDeliveries: [],
      newEnquiriesCount: 0,
    };
  }

  const [
    custCountRes,
    ordersRes,
    paymentsRes,
    refundsRes,
    enquiriesCountRes,
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .is("archived_at", null),
    supabase
      .from("orders")
      .select("*")
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("payments").select("order_id, amount, payment_date"),
    supabase.from("refunds").select("order_id, amount"),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  const orders = (ordersRes.data ?? []) as OrderRow[];
  const payments = (paymentsRes.data ?? []) as Array<
    Pick<PaymentRow, "order_id" | "amount" | "payment_date">
  >;
  const refunds = (refundsRes.data ?? []) as Array<
    Pick<RefundRow, "order_id" | "amount">
  >;

  const customerIds = Array.from(new Set(orders.map((o) => o.customer_id)));
  const customersRes =
    customerIds.length > 0
      ? await supabase
          .from("customers")
          .select("id, full_name, customer_code")
          .in("id", customerIds)
      : { data: [] };

  const customerMap = new Map<string, Pick<CustomerRow, "id" | "full_name" | "customer_code">>();
  ((customersRes.data ?? []) as Array<Pick<CustomerRow, "id" | "full_name" | "customer_code">>).forEach(
    (c) => customerMap.set(c.id, c)
  );

  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );
  const completedOrders = orders.filter((o) => o.status === "delivered");
  const upcomingDeliveriesRaw = activeOrders
    .filter(
      (o) =>
        o.delivery_date !== null &&
        o.delivery_date >= todayStr &&
        o.delivery_date <= next7DaysStr
    )
    .sort((a, b) => (a.delivery_date ?? "").localeCompare(b.delivery_date ?? ""));

  let totalOutstandingPaise = 0;
  const orderWithMeta = orders.map((order) => {
    const orderPayments = payments.filter((p) => p.order_id === order.id);
    const orderRefunds = refunds.filter((r) => r.order_id === order.id);
    const bal = calculateOrderBalance({
      orderTotal: order.status === "cancelled" ? 0 : order.total_amount,
      payments: orderPayments.map((p) => p.amount),
      refunds: orderRefunds.map((r) => r.amount),
    });

    if (order.status !== "cancelled" && bal.outstandingPaise > 0) {
      totalOutstandingPaise += bal.outstandingPaise;
    }

    const cust = customerMap.get(order.customer_id);
    return {
      ...order,
      customerName: cust?.full_name ?? "Customer",
      customerCode: cust?.customer_code ?? "",
      balanceRupees: fromPaise(bal.outstandingPaise),
      isOverpaid: bal.isOverpaid,
    };
  });

  const paymentsThisMonth = payments
    .filter((p) => p.payment_date >= monthStart && p.payment_date <= todayStr)
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return {
    totalCustomers: custCountRes.count ?? 0,
    activeOrdersCount: activeOrders.length,
    upcomingDeliveriesCount: upcomingDeliveriesRaw.length,
    completedOrdersCount: completedOrders.length,
    outstandingBalanceRupees: fromPaise(totalOutstandingPaise),
    paymentsReceivedThisMonthRupees: paymentsThisMonth,
    monthRangeLabel,
    recentOrders: orderWithMeta.slice(0, 6),
    upcomingDeliveries: upcomingDeliveriesRaw.slice(0, 5).map((o) => {
      const enriched = orderWithMeta.find((item) => item.id === o.id);
      return enriched!;
    }),
    newEnquiriesCount: enquiriesCountRes.count ?? 0,
  };
}
