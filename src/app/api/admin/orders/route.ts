import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { orderSchema } from "@/lib/validation/schemas";
import { createOrderRecord, listOrders } from "@/features/orders/service";

export async function GET(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "all";
  const category = searchParams.get("category") ?? "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const pageSize = Number(searchParams.get("pageSize") ?? "15") || 15;

  const result = await listOrders({ query, status, category, page, pageSize });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please review the order details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await createOrderRecord(parsed.data, auth.owner.userId);
  if (!result.order) {
    return NextResponse.json(
      { error: result.error ?? "Failed to create order." },
      { status: 500 }
    );
  }

  return NextResponse.json({ order: result.order }, { status: 201 });
}
