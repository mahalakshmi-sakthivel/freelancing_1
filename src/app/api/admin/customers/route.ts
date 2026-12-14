import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { customerSchema } from "@/lib/validation/schemas";
import {
  createCustomerRecord,
  findDuplicateCustomers,
  listCustomers,
} from "@/features/customers/service";

export async function GET(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const filter = (searchParams.get("filter") ?? "all") as
    | "all"
    | "active_orders"
    | "outstanding"
    | "archived";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const pageSize = Number(searchParams.get("pageSize") ?? "15") || 15;
  const sortBy = (searchParams.get("sortBy") ?? "updated_at") as
    | "updated_at"
    | "full_name"
    | "customer_code";
  const sortDir = (searchParams.get("sortDir") ?? "desc") as "asc" | "desc";

  const result = await listCustomers({
    query,
    filter,
    page,
    pageSize,
    sortBy,
    sortDir,
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request JSON." }, { status: 400 });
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

  const confirmDuplicate = Boolean(body.confirmDuplicate);
  if (!confirmDuplicate) {
    const duplicates = await findDuplicateCustomers({
      fullName: parsed.data.full_name,
      phone: parsed.data.phone,
      alternatePhone: parsed.data.alternate_phone,
    });
    if (duplicates.length > 0) {
      return NextResponse.json(
        {
          error: "Potential duplicate customer found.",
          duplicates,
        },
        { status: 409 }
      );
    }
  }

  const created = await createCustomerRecord(parsed.data, auth.owner.userId);
  if (!created.customer) {
    return NextResponse.json(
      { error: created.error ?? "Failed to create customer." },
      { status: 500 }
    );
  }

  return NextResponse.json({ customer: created.customer }, { status: 201 });
}
