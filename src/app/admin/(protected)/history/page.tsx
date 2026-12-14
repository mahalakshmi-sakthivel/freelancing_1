import Link from "next/link";
import { History, MessageSquare } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDisplayDate } from "@/lib/utils";
import type { ActivityLogRow, EnquiryRow } from "@/types/database";
import { Badge } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";

export default async function HistoryPage() {
  const supabase = await createSupabaseServerClient();
  let logs: ActivityLogRow[] = [];
  let enquiries: EnquiryRow[] = [];

  if (supabase) {
    const [logsRes, enqRes] = await Promise.all([
      supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    logs = (logsRes.data ?? []) as ActivityLogRow[];
    enquiries = (enqRes.data ?? []) as EnquiryRow[];
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
          Customer &amp; Order Activity History
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Chronological audit log of customer profiles, orders, measurement revisions, payments, refunds, and public enquiries.
        </p>
      </div>

      {/* Enquiries Section */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-secondary" aria-hidden="true" />
          <h2 className="font-headline-sm text-headline-sm text-deep-brown">
            Website Enquiries ({enquiries.length})
          </h2>
        </div>

        {enquiries.length === 0 ? (
          <p className="font-body-md text-body-md text-warm-grey">
            No public enquiries submitted yet.
          </p>
        ) : (
          <div className="divide-y divide-light-sand">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label-lg text-label-lg text-deep-brown font-medium">
                      {enq.full_name}
                    </span>
                    <Badge tone="gold">{enq.garment_service}</Badge>
                    <span className="font-caption text-caption text-warm-grey tabular-nums">
                      {enq.phone} • Prefers {enq.preferred_contact_method}
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {enq.message}
                  </p>
                </div>
                <span className="font-caption text-caption text-warm-grey tabular-nums shrink-0">
                  {formatDisplayDate(enq.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Audit Timeline */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-headline-sm text-headline-sm text-deep-brown">
            Audit Timeline
          </h2>
        </div>

        {logs.length === 0 ? (
          <EmptyState
            title="No audit activity recorded yet"
            description="Creates, edits, measurement versions, payments, and refunds are logged here automatically."
          />
        ) : (
          <ul className="divide-y divide-light-sand">
            {logs.map((log) => {
              const targetHref =
                log.entity_type === "customer"
                  ? `/admin/customers/${log.entity_id}`
                  : log.entity_type === "order"
                  ? `/admin/orders/${log.entity_id}`
                  : null;

              return (
                <li
                  key={log.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-body-md text-body-md text-deep-brown">
                      {log.summary}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5 font-caption text-caption text-warm-grey">
                      <span>Type: {log.entity_type}</span>
                      <span>Action: {log.action}</span>
                      {targetHref && (
                        <Link
                          href={targetHref}
                          className="text-primary hover:underline font-medium"
                        >
                          Open Record →
                        </Link>
                      )}
                    </div>
                  </div>
                  <span className="font-caption text-caption text-warm-grey tabular-nums shrink-0">
                    {formatDisplayDate(log.created_at)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
