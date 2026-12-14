"use client";

import * as React from "react";
import {
  DatabaseBackup,
  Download,
  FileJson,
  Lock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { BackupRunRow } from "@/types/database";
import { formatDisplayDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";

const EXPORT_BUTTONS = [
  { type: "customers_csv", label: "Customers CSV" },
  { type: "orders_csv", label: "Orders CSV" },
  { type: "measurements_csv", label: "Measurements CSV" },
  { type: "payments_csv", label: "Payments CSV" },
  { type: "refunds_csv", label: "Refunds CSV" },
] as const;

export function BackupsClient({ runs }: { runs: BackupRunRow[] }) {
  const [downloading, setDownloading] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const lastCompleted = runs.find((r) => r.status === "completed");
  const lastFailed = runs.find((r) => r.status === "failed");

  async function handleExport(type: string, label: string) {
    setDownloading(type);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/backups/export?type=${encodeURIComponent(type)}`);
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? `Failed to export ${label}.`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] ?? `mithila-${type}`;
      const sha = res.headers.get("X-Content-SHA256");

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setStatusMessage({
        tone: "success",
        text: `Exported ${filename} securely.${
          sha ? ` SHA-256: ${sha.slice(0, 16)}…` : ""
        }`,
      });
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Export failed.",
      });
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-1">
          Data Governance &amp; Long-Term Retention
        </div>
        <h1 className="font-headline-md text-headline-md text-deep-brown">
          Backups &amp; Private Data Exports
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Export owner-only CSV/JSON archives and inspect verified backup history.
        </p>
      </div>

      {/* Main Export & Status Panel */}
      <section className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <DatabaseBackup className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="font-headline-sm text-headline-sm text-deep-brown">
                Owner-Only Exports
              </h2>
              <Badge tone="gold">Private Access</Badge>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Last Verified Export/Backup:{" "}
              <strong className="text-deep-brown font-medium">
                {lastCompleted
                  ? `${formatDisplayDate(lastCompleted.completed_at ?? lastCompleted.started_at)} (${lastCompleted.format.toUpperCase()})`
                  : "No verified backup recorded yet"}
              </strong>
            </p>
            {lastFailed && (
              <p className="font-caption text-caption text-error">
                Recent failed job ({formatDisplayDate(lastFailed.started_at)}):{" "}
                {lastFailed.error_message ?? "Unknown error"}
              </p>
            )}
          </div>

          <Button
            onClick={() => handleExport("full_json", "Full Business JSON Bundle")}
            loading={downloading === "full_json"}
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>Export Full Business Bundle (JSON)</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-light-sand">
          {EXPORT_BUTTONS.map((btn) => (
            <Button
              key={btn.type}
              variant="secondary"
              size="sm"
              loading={downloading === btn.type}
              onClick={() => handleExport(btn.type, btn.label)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{btn.label}</span>
            </Button>
          ))}
        </div>

        {statusMessage && (
          <div
            role="status"
            className={
              statusMessage.tone === "success"
                ? "rounded-lg p-3.5 bg-tertiary-fixed border border-tertiary-container text-on-tertiary-fixed flex items-center gap-2 font-body-md text-body-md"
                : "rounded-lg p-3.5 bg-error-container border border-error text-on-error-container flex items-center gap-2 font-body-md text-body-md"
            }
          >
            {statusMessage.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="flex items-start gap-2.5 p-4 rounded-lg bg-surface-container-low border border-light-sand text-on-surface-variant font-caption text-caption">
          <Lock className="h-4 w-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p>
              <strong>Security &amp; 20-Year Retention Notice:</strong> All exported CSV and JSON bundles contain private customer names, phone numbers, measurements, and payment records. Store downloaded archives on encrypted owner-controlled drives or offsite encrypted object storage—never on public links.
            </p>
            <p>
              Long-term 20-year retrieval is an operational process (automated daily snapshots + encrypted offsite sync + periodic restore verification documented in <code>docs/BACKUP_AND_RESTORE_GUIDE.md</code>), not a guarantee from any hosting provider alone.
            </p>
          </div>
        </div>
      </section>

      {/* Backup Audit History */}
      <section className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-light-sand">
          <h2 className="font-title-md text-title-md text-deep-brown">
            Backup &amp; Export Run History
          </h2>
        </div>

        {runs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No backup runs logged yet"
              description="Run an export above or execute the automated offsite backup script to verify checksums and record counts."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-body-md text-body-md">
              <thead>
                <tr className="bg-surface-container-low border-b border-light-sand font-label-sm text-label-sm text-warm-grey">
                  <th className="py-3 px-6">Timestamp</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">SHA-256 Checksum</th>
                  <th className="py-3 px-6">Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-sand">
                {runs.map((run) => (
                  <tr key={run.id}>
                    <td className="py-3 px-6 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(run.completed_at ?? run.started_at)}
                    </td>
                    <td className="py-3 px-4">{run.backup_type}</td>
                    <td className="py-3 px-4 uppercase font-caption text-caption">
                      {run.format}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        tone={
                          run.status === "completed"
                            ? "gold"
                            : run.status === "failed"
                            ? "error"
                            : "beige"
                        }
                      >
                        {run.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-caption text-caption text-warm-grey tabular-nums">
                      {run.checksum_sha256 ? `${run.checksum_sha256.slice(0, 16)}…` : "—"}
                    </td>
                    <td className="py-3 px-6 font-caption text-caption text-on-surface-variant">
                      {Object.entries(run.record_counts ?? {})
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
