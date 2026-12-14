import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { paymentSchema } from "@/lib/validation/schemas";
import {
  getFinancialWorkspaceData,
  recordPaymentTransaction,
} from "@/features/payments/service";

export async function GET() {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const data = await getFinancialWorkspaceData();
  return NextResponse.json(data);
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

  const parsed = paymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the payment details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await recordPaymentTransaction(parsed.data);
  if (!result.payment) {
    return NextResponse.json(
      { error: result.error ?? "Unable to record payment." },
      { status: 400 }
    );
  }

  return NextResponse.json({ payment: result.payment }, { status: 201 });
}
