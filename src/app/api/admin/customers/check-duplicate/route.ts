import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { findDuplicateCustomers } from "@/features/customers/service";

export async function POST(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  let body: { full_name?: string; phone?: string; alternate_phone?: string; exclude_id?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const duplicates = await findDuplicateCustomers({
    fullName: body.full_name ?? "",
    phone: body.phone ?? "",
    alternatePhone: body.alternate_phone,
    excludeId: body.exclude_id,
  });

  return NextResponse.json({ duplicates });
}
