import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { refundSchema } from "@/lib/validation/schemas";
import { recordRefundTransaction } from "@/features/payments/service";

export async function POST(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = refundSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the refund details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await recordRefundTransaction(parsed.data);
  if (!result.refund) {
    return NextResponse.json(
      { error: result.error ?? "Unable to record refund." },
      { status: 400 }
    );
  }

  return NextResponse.json({ refund: result.refund }, { status: 201 });
}
