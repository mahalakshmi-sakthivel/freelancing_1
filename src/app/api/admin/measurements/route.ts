import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { measurementSetSchema } from "@/lib/validation/schemas";
import {
  createMeasurementVersion,
  listMeasurementVersions,
} from "@/features/measurements/service";

export async function GET(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get("customerId") ?? undefined;
  const orderId = searchParams.get("orderId") ?? undefined;

  const versions = await listMeasurementVersions({ customerId, orderId });
  return NextResponse.json({ versions });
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

  const parsed = measurementSetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check measurement fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await createMeasurementVersion(parsed.data, auth.owner.userId);
  if (!result.measurement) {
    return NextResponse.json(
      { error: result.error ?? "Failed to save measurement version." },
      { status: 500 }
    );
  }

  return NextResponse.json({ measurement: result.measurement }, { status: 201 });
}
