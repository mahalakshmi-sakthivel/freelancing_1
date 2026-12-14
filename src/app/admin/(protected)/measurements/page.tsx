import { Suspense } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MeasurementsClient } from "@/components/admin/MeasurementsClient";
import type {
  CustomerRow,
  MeasurementSetRow,
  MeasurementUnit,
  OrderRow,
} from "@/types/database";
import { LoadingSkeleton } from "@/components/ui/States";

export default async function MeasurementsPage() {
  const supabase = await createSupabaseServerClient();

  let customers: Array<Pick<CustomerRow, "id" | "customer_code" | "full_name">> = [];
  let orders: Array<
    Pick<OrderRow, "id" | "customer_id" | "order_code" | "garment_type" | "status">
  > = [];
  let versions: MeasurementSetRow[] = [];
  let defaultUnit: MeasurementUnit = "in";

  if (supabase) {
    const [custRes, ordRes, verRes, settingsRes] = await Promise.all([
      supabase
        .from("customers")
        .select("id, customer_code, full_name")
        .is("archived_at", null)
        .order("full_name", { ascending: true })
        .limit(500),
      supabase
        .from("orders")
        .select("id, customer_id, order_code, garment_type, status")
        .is("archived_at", null)
        .order("order_date", { ascending: false })
        .limit(500),
      supabase
        .from("measurement_sets")
        .select("*")
        .order("recorded_at", { ascending: false })
        .limit(50),
      supabase
        .from("business_settings")
        .select("default_measurement_unit")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    customers = (custRes.data ?? []) as typeof customers;
    orders = (ordRes.data ?? []) as typeof orders;
    versions = (verRes.data ?? []) as MeasurementSetRow[];
    if (settingsRes.data?.default_measurement_unit === "cm") {
      defaultUnit = "cm";
    }
  }

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <LoadingSkeleton className="h-12 w-72" />
          <LoadingSkeleton className="h-72 w-full" />
        </div>
      }
    >
      <MeasurementsClient
        customers={customers}
        orders={orders}
        initialVersions={versions}
        defaultUnit={defaultUnit}
      />
    </Suspense>
  );
}
