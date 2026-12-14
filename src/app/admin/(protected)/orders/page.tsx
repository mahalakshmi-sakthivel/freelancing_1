import { Suspense } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { OrdersClient } from "@/components/admin/OrdersClient";
import type { CustomerRow } from "@/types/database";
import { LoadingSkeleton } from "@/components/ui/States";

export default async function OrdersPage() {
  const supabase = await createSupabaseServerClient();
  let customers: Array<
    Pick<CustomerRow, "id" | "customer_code" | "full_name" | "phone">
  > = [];

  if (supabase) {
    const { data } = await supabase
      .from("customers")
      .select("id, customer_code, full_name, phone")
      .is("archived_at", null)
      .order("full_name", { ascending: true })
      .limit(500);
    customers = (data ?? []) as typeof customers;
  }

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <LoadingSkeleton className="h-12 w-64" />
          <LoadingSkeleton className="h-64 w-full" />
        </div>
      }
    >
      <OrdersClient customers={customers} />
    </Suspense>
  );
}
