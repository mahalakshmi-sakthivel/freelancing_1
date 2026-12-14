import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import {
  generatePrivateExport,
  type ExportType,
} from "@/features/backups/service";

const VALID_EXPORT_TYPES: ExportType[] = [
  "customers_csv",
  "orders_csv",
  "measurements_csv",
  "payments_csv",
  "refunds_csv",
  "full_json",
];

export async function GET(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get("type") ?? "full_json";
  if (!VALID_EXPORT_TYPES.includes(typeParam as ExportType)) {
    return NextResponse.json({ error: "Invalid export type." }, { status: 400 });
  }

  const exported = await generatePrivateExport(
    typeParam as ExportType,
    auth.owner.userId
  );

  if (!exported) {
    return NextResponse.json(
      { error: "Unable to generate export. Verify database connection." },
      { status: 500 }
    );
  }

  return new NextResponse(exported.content, {
    status: 200,
    headers: {
      "Content-Type": exported.mimeType,
      "Content-Disposition": `attachment; filename="${exported.filename}"`,
      "X-Content-SHA256": exported.checksum,
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
