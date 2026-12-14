import { NextResponse } from "next/server";
import { publicEnquirySchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry requests. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = publicEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please review the highlighted fields and try again.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Enquiry storage is not connected yet because Supabase credentials have not been configured by the owner.",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("enquiries").insert({
    full_name: parsed.data.full_name,
    phone: parsed.data.phone,
    garment_service: parsed.data.garment_service,
    preferred_contact_method: parsed.data.preferred_contact_method,
    message: parsed.data.message,
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to record your enquiry right now. Please try again shortly." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message: `Thank you, ${parsed.data.full_name}. Your enquiry for ${parsed.data.garment_service} has been received, and the studio will respond via ${parsed.data.preferred_contact_method}.`,
    },
    { status: 201 }
  );
}
