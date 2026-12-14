import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { getOrderDetail, updateOrderRecord } from "@/features/orders/service";
import { ORDER_STATUS_VALUES } from "@/lib/validation/schemas";
import { z } from "zod";

const patchOrderSchema = z
  .object({
    garment_category: z.string().trim().min(2).max(80).optional(),
    garment_type: z.string().trim().min(2).max(120).optional(),
    design_description: z.string().trim().max(2000).optional(),
    order_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    delivery_date: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid delivery date."),
    status: z.enum(ORDER_STATUS_VALUES).optional(),
    total_amount: z.coerce.number().finite().min(0).max(10_000_000).optional(),
    notes: z.string().trim().max(2000).optional(),
    archived: z.boolean().optional(),
  })
  .refine(
    (d) =>
      !d.order_date || !d.delivery_date || d.delivery_date >= d.order_date,
    {
      message: "Delivery date cannot be earlier than order date.",
      path: ["delivery_date"],
    }
  );

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const detail = await getOrderDetail(id);
  if (!detail) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid order update values.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const updated = await updateOrderRecord(id, parsed.data, auth.owner.userId);
  if (!updated.order) {
    return NextResponse.json(
      { error: updated.error ?? "Failed to update order." },
      { status: 500 }
    );
  }

  return NextResponse.json({ order: updated.order });
}
