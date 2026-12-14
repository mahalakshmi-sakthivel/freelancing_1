import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface OwnerSessionContext {
  userId: string;
  email: string;
  displayName: string;
}

/**
 * Verifies both an authenticated Supabase session AND an active row in `owner_access`.
 * Returns null if unauthenticated, unauthorized, or Supabase is not yet configured.
 */
export async function getAuthenticatedOwner(): Promise<OwnerSessionContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: ownerRow, error: ownerError } = await supabase
    .from("owner_access")
    .select("user_id, is_active, display_name")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (ownerError || !ownerRow) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "owner",
    displayName: ownerRow.display_name ?? "Boutique Owner",
  };
}

/**
 * Page-level server guard for all /admin/* routes except /admin/login.
 */
export async function requireOwnerPageSession(): Promise<OwnerSessionContext> {
  if (!isSupabaseConfigured()) {
    redirect("/admin/login?reason=not-configured");
  }

  const owner = await getAuthenticatedOwner();
  if (!owner) {
    redirect("/admin/login?reason=unauthorized");
  }

  return owner;
}

/**
 * Route-handler / API guard enforcing single-owner authorization before returning data.
 */
export async function requireOwnerApiSession(): Promise<
  | { ok: true; owner: OwnerSessionContext }
  | { ok: false; response: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        },
        { status: 503 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  const { data: ownerRow } = await supabase
    .from("owner_access")
    .select("user_id, is_active, display_name")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!ownerRow) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: owner access required" },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    owner: {
      userId: user.id,
      email: user.email ?? "owner",
      displayName: ownerRow.display_name ?? "Boutique Owner",
    },
  };
}
