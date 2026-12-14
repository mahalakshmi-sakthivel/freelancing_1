import { requireOwnerPageSession } from "@/lib/auth/owner";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SettingsClient } from "@/components/admin/SettingsClient";
import type { BusinessSettingsRow } from "@/types/database";

export default async function SettingsPage() {
  const owner = await requireOwnerPageSession();
  const supabase = await createSupabaseServerClient();

  let settings: BusinessSettingsRow | null = null;
  if (supabase) {
    const { data } = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    settings = (data as BusinessSettingsRow | null) ?? null;
  }

  return <SettingsClient initialSettings={settings} ownerEmail={owner.email} />;
}
