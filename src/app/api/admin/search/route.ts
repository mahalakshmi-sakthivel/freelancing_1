import { NextResponse } from "next/server";
import { requireOwnerApiSession } from "@/lib/auth/owner";
import { runUniversalSearch, type SearchFilterType } from "@/features/search/service";

const VALID_FILTERS: SearchFilterType[] = [
  "All",
  "Customers",
  "Orders",
  "Outstanding Balance",
  "Active Orders",
];

export async function GET(request: Request) {
  const auth = await requireOwnerApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const rawFilter = searchParams.get("filter") ?? "All";
  const filter: SearchFilterType = VALID_FILTERS.includes(
    rawFilter as SearchFilterType
  )
    ? (rawFilter as SearchFilterType)
    : "All";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const pageSize = Number(searchParams.get("pageSize") ?? "20") || 20;

  const results = await runUniversalSearch({ query, filter, page, pageSize });
  return NextResponse.json(results);
}
