import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { measurementSetSchema } from "@/lib/validation/schemas";
import type { z } from "zod";
import type { MeasurementSetRow } from "@/types/database";
export {
  GARMENT_MEASUREMENT_TEMPLATES,
  type MeasurementFieldDef,
} from "./templates";

export async function listMeasurementVersions(params: {
  customerId?: string;
  orderId?: string;
}): Promise<MeasurementSetRow[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("measurement_sets")
    .select("*")
    .order("recorded_at", { ascending: false })
    .order("version_number", { ascending: false });

  if (params.customerId) {
    query = query.eq("customer_id", params.customerId);
  }
  if (params.orderId) {
    query = query.eq("order_id", params.orderId);
  }

  const { data } = await query.limit(100);
  return (data ?? []) as MeasurementSetRow[];
}

export async function createMeasurementVersion(
  input: z.infer<typeof measurementSetSchema>,
  actorUserId: string
): Promise<{ measurement: MeasurementSetRow | null; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { measurement: null, error: "Database not configured." };

  const { data: order } = await supabase
    .from("orders")
    .select("id, customer_id, order_code")
    .eq("id", input.order_id)
    .maybeSingle();

  if (!order) {
    return { measurement: null, error: "Linked order not found." };
  }
  if (order.customer_id !== input.customer_id) {
    return {
      measurement: null,
      error: "Selected order does not belong to the selected customer.",
    };
  }

  const { data: latestRow } = await supabase
    .from("measurement_sets")
    .select("version_number")
    .eq("order_id", input.order_id)
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextVersion = (latestRow?.version_number ?? 0) + 1;

  const { data, error } = await supabase
    .from("measurement_sets")
    .insert({
      customer_id: input.customer_id,
      order_id: input.order_id,
      version_number: nextVersion,
      garment_type: input.garment_type.trim(),
      unit: input.unit,
      measurements: input.measurements,
      notes: input.notes?.trim() || null,
      created_by: actorUserId,
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      measurement: null,
      error: error?.message ?? "Failed to save measurement version.",
    };
  }

  const created = data as MeasurementSetRow;
  await supabase.from("activity_logs").insert({
    actor_user_id: actorUserId,
    entity_type: "measurement_set",
    entity_id: created.id,
    action: "measurement_recorded",
    summary: `Recorded measurement v${created.version_number} (${created.garment_type}, ${created.unit}) for ${order.order_code}`,
    metadata: {
      order_id: order.id,
      order_code: order.order_code,
      customer_id: input.customer_id,
      version_number: created.version_number,
    },
  });

  return { measurement: created };
}
