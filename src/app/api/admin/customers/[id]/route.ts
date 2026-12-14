import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { customerSchema } from "@/lib/validation/schemas";
import {
  getCustomerProfile,
  updateCustomerRecord,
} from "@/features/customers/service";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const profile = await getCustomerProfile(id);
  if (!profile) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }
  return NextResponse.json(profile);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (typeof body.archived === "boolean") {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }
    const archivedAt = body.archived ? new Date().toISOString() : null;
    const { data, error } = await supabase
      .from("customers")
      .update({ archived_at: archivedAt })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to update archive state." },
        { status: 500 }
      );
    }

    await supabase.from("activity_logs").insert({
      actor_user_id: auth.owner.userId,
      entity_type: "customer",
      entity_id: id,
      action: body.archived ? "customer_archived" : "customer_restored",
      summary: `${body.archived ? "Archived" : "Restored"} customer ${data.full_name} (${data.customer_code})`,
      metadata: { customer_code: data.customer_code },
    });

    return NextResponse.json({ customer: data });
  }

  const parsed = customerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the customer fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const updated = await updateCustomerRecord(id, parsed.data, auth.owner.userId);
  if (!updated.customer) {
    return NextResponse.json(
      { error: updated.error ?? "Failed to update customer." },
      { status: 500 }
    );
  }

  return NextResponse.json({ customer: updated.customer });
}
