"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Ruler, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { GARMENT_MEASUREMENT_TEMPLATES } from "@/features/measurements/templates";
import type {
  CustomerRow,
  MeasurementSetRow,
  MeasurementUnit,
  OrderRow,
} from "@/types/database";
import { formatDisplayDate, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/FormFields";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/States";

export function MeasurementsClient({
  customers,
  orders,
  initialVersions,
  defaultUnit = "in",
}: {
  customers: Array<Pick<CustomerRow, "id" | "customer_code" | "full_name">>;
  orders: Array<Pick<OrderRow, "id" | "customer_id" | "order_code" | "garment_type" | "status">>;
  initialVersions: MeasurementSetRow[];
  defaultUnit?: MeasurementUnit;
}) {
  const searchParams = useSearchParams();
  const initialCust = searchParams.get("customerId") || customers[0]?.id || "";
  const initialOrd = searchParams.get("orderId") || "";

  const [selectedCustomerId, setSelectedCustomerId] = React.useState(initialCust);
  const customerOrders = React.useMemo(
    () => orders.filter((o) => o.customer_id === selectedCustomerId),
    [orders, selectedCustomerId]
  );

  const [selectedOrderId, setSelectedOrderId] = React.useState(
    initialOrd || customerOrders[0]?.id || ""
  );

  React.useEffect(() => {
    if (
      customerOrders.length > 0 &&
      !customerOrders.some((o) => o.id === selectedOrderId)
    ) {
      setSelectedOrderId(customerOrders[0]!.id);
    } else if (customerOrders.length === 0) {
      setSelectedOrderId("");
    }
  }, [customerOrders, selectedOrderId]);

  const templateKeys = Object.keys(GARMENT_MEASUREMENT_TEMPLATES);
  const [templateName, setTemplateName] = React.useState(
    templateKeys[0] ?? "Bridal / Designer Blouse"
  );
  const [unit, setUnit] = React.useState<MeasurementUnit>(defaultUnit);
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [notes, setNotes] = React.useState("");

  const [versions, setVersions] = React.useState<MeasurementSetRow[]>(
    initialVersions.filter(
      (v) => !selectedCustomerId || v.customer_id === selectedCustomerId
    )
  );
  const [loadingVersions, setLoadingVersions] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalMode, setModalMode] = React.useState<{
    kind: "view" | "compare";
    version: MeasurementSetRow;
  } | null>(null);

  const loadVersions = React.useCallback(async (custId: string) => {
    if (!custId) {
      setVersions([]);
      return;
    }
    setLoadingVersions(true);
    try {
      const res = await fetch(
        `/api/admin/measurements?customerId=${encodeURIComponent(custId)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { versions: MeasurementSetRow[] };
        setVersions(data.versions);
      }
    } finally {
      setLoadingVersions(false);
    }
  }, []);

  React.useEffect(() => {
    void loadVersions(selectedCustomerId);
  }, [selectedCustomerId, loadVersions]);

  const activeFields = GARMENT_MEASUREMENT_TEMPLATES[templateName] ?? [];
  const nextOrderVersion = React.useMemo(() => {
    const orderVersions = versions.filter((v) => v.order_id === selectedOrderId);
    const maxV = orderVersions.reduce(
      (m, v) => Math.max(m, v.version_number),
      0
    );
    return maxV + 1;
  }, [versions, selectedOrderId]);

  async function handleSaveVersion(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!selectedCustomerId || !selectedOrderId) {
      setFeedback({
        type: "error",
        text: "Please select a customer and a linked order before saving measurements.",
      });
      return;
    }

    const numericMap: Record<string, number> = {};
    for (const field of activeFields) {
      const raw = values[field.key]?.trim();
      if (raw) {
        const parsed = Number(raw);
        if (!Number.isFinite(parsed) || parsed < 0) {
          setFeedback({
            type: "error",
            text: `Invalid value for ${field.label}.`,
          });
          return;
        }
        numericMap[field.key] = parsed;
      }
    }

    if (Object.keys(numericMap).length === 0) {
      setFeedback({
        type: "error",
        text: "Enter at least one measurement value before saving.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: selectedCustomerId,
          order_id: selectedOrderId,
          garment_type: templateName,
          unit,
          measurements: numericMap,
          notes,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        measurement?: MeasurementSetRow;
      };
      if (!res.ok || !data.measurement) {
        setFeedback({
          type: "error",
          text: data.error ?? "Unable to save measurement version.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Saved Version v${data.measurement.version_number} (${unit}) to the immutable measurement archive.`,
      });
      await loadVersions(selectedCustomerId);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving measurement version.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-light-sand">
        <div>
          <h1 className="font-headline-md text-headline-md text-deep-brown">
            Customer Measurements — Historical &amp; Order-Linked
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Every saved entry creates an immutable measurement revision linked to a specific order.
          </p>
        </div>

        {/* Unit Selector */}
        <div className="flex items-center gap-2 bg-tertiary-fixed/60 border border-light-sand px-3 py-1.5 rounded-lg self-start sm:self-auto">
          <Ruler className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="font-label-sm text-label-sm text-deep-brown">Unit:</span>
          <div className="inline-flex rounded bg-cream-surface border border-light-sand p-0.5">
            {(["in", "cm"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "px-2.5 py-0.5 rounded font-label-sm text-label-sm transition-colors",
                  unit === u
                    ? "bg-primary-container text-cream-surface"
                    : "text-deep-brown hover:bg-soft-beige"
                )}
              >
                {u === "in" ? "Inches" : "cm"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Measurement Entry Form */}
        <section className="xl:col-span-7 bg-cream-surface border border-light-sand rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-light-sand mb-6">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-deep-brown">
                New Measurement Version
              </h2>
              <p className="font-body-md text-body-md text-warm-grey mt-0.5">
                Linked to customer profile &amp; order. Saving creates a new version.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-soft-beige text-deep-brown font-label-sm text-label-sm rounded-lg border border-light-sand tabular-nums">
              {selectedOrderId ? `Version v${nextOrderVersion} (Draft)` : "Select Order"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-surface-container-low border border-light-sand rounded-lg mb-6">
            <Select
              label="Customer"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
            >
              {customers.length === 0 && <option value="">No customers</option>}
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.customer_code})
                </option>
              ))}
            </Select>

            <Select
              label="Linked Order ID"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
            >
              {customerOrders.length === 0 ? (
                <option value="">No orders for customer</option>
              ) : (
                customerOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.order_code} ({o.garment_type})
                  </option>
                ))
              )}
            </Select>

            <Select
              label="Garment Template"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
            >
              {templateKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </div>

          <form onSubmit={handleSaveVersion} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {activeFields.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`m-${field.key}`}
                    className="block font-label-sm text-label-sm text-deep-brown mb-1.5"
                  >
                    {field.label} ({unit})
                  </label>
                  <input
                    id={`m-${field.key}`}
                    type="number"
                    step="0.25"
                    min="0"
                    placeholder="0.0"
                    value={values[field.key] ?? ""}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full bg-cream-surface border border-light-sand rounded-lg px-3 py-2 font-body-md text-body-md text-deep-brown tabular-nums focus:outline-none focus:border-primary-container"
                  />
                </div>
              ))}
            </div>

            <Textarea
              label="Measurement Notes"
              rows={3}
              placeholder="Add seam allowances, posture notes, or embroidery margin details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            {feedback && (
              <div
                role="status"
                className={cn(
                  "rounded-lg p-3.5 border flex items-start gap-2.5 font-body-md text-body-md",
                  feedback.type === "success"
                    ? "bg-tertiary-fixed border-tertiary-container text-on-tertiary-fixed"
                    : "bg-error-container border-error text-on-error-container"
                )}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-1" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-1" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-light-sand">
              <Button
                type="submit"
                loading={submitting}
                disabled={!selectedCustomerId || !selectedOrderId}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save New Measurement Version</span>
              </Button>
            </div>
          </form>
        </section>

        {/* Right: Historical Timeline */}
        <section className="xl:col-span-5 bg-cream-surface border border-light-sand rounded-xl p-6">
          <div className="flex items-center justify-between pb-5 border-b border-light-sand mb-6">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-deep-brown">
                Historical Measurement Versions
              </h2>
              <p className="font-body-md text-body-md text-warm-grey mt-0.5">
                Immutable archive — older records are never overwritten.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-surface-container-low border border-light-sand rounded-lg font-label-sm text-label-sm text-deep-brown tabular-nums">
              {versions.length} Versions
            </span>
          </div>

          {loadingVersions ? (
            <p className="font-body-md text-body-md text-warm-grey">
              Loading measurement history...
            </p>
          ) : versions.length === 0 ? (
            <EmptyState
              title="No measurement history yet"
              description="Save a measurement version on the left to start tracking historical fit revisions."
            />
          ) : (
            <div className="relative space-y-5 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-light-sand">
              {versions.map((ver, idx) => {
                const linkedOrder = orders.find((o) => o.id === ver.order_id);
                const entries = Object.entries(ver.measurements);
                return (
                  <div key={ver.id} className="relative pl-9">
                    <span
                      className={cn(
                        "absolute left-1.5 top-1.5 w-3 h-3 rounded-full border-2 border-cream-surface",
                        idx === 0 ? "bg-secondary" : "bg-primary-container"
                      )}
                    />
                    <div className="p-4 bg-surface-container-low border border-light-sand rounded-lg space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-label-lg text-label-lg font-semibold text-deep-brown">
                              Version v{ver.version_number}
                            </span>
                            {idx === 0 && (
                              <span className="px-2 py-0.5 bg-tertiary-fixed text-deep-brown font-caption text-caption rounded">
                                Latest
                              </span>
                            )}
                          </div>
                          <div className="font-caption text-caption text-warm-grey mt-0.5 tabular-nums">
                            {formatDisplayDate(ver.recorded_at)} •{" "}
                            {linkedOrder?.order_code ?? "Order"} ({ver.unit})
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setModalMode({ kind: "compare", version: ver })
                            }
                            className="px-2.5 py-1 bg-cream-surface border border-light-sand hover:bg-soft-beige text-deep-brown font-label-sm text-label-sm rounded"
                          >
                            Compare
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setModalMode({ kind: "view", version: ver })
                            }
                            className="px-2.5 py-1 bg-cream-surface border border-light-sand hover:bg-soft-beige text-deep-brown font-label-sm text-label-sm rounded"
                          >
                            View
                          </button>
                        </div>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {ver.garment_type}
                      </p>
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-sand/70 font-caption text-caption text-deep-brown tabular-nums">
                        {entries.slice(0, 3).map(([k, v]) => (
                          <div key={k}>
                            {k}: <strong>{String(v ?? "—")}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* View / Compare Modal */}
      <Dialog
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        title={
          modalMode
            ? modalMode.kind === "view"
              ? `Version v${modalMode.version.version_number} (${modalMode.version.unit})`
              : `Compare Current Draft vs Version v${modalMode.version.version_number}`
            : ""
        }
        maxWidthClass="max-w-lg"
      >
        {modalMode?.kind === "view" && (
          <div className="space-y-4">
            <p className="font-caption text-caption text-warm-grey">
              {formatDisplayDate(modalMode.version.recorded_at)} •{" "}
              {modalMode.version.garment_type}
            </p>
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-surface-container-low border border-light-sand rounded-lg tabular-nums font-body-md text-body-md">
              {Object.entries(modalMode.version.measurements).map(([k, v]) => (
                <div key={k}>
                  <span className="text-warm-grey">{k}:</span>{" "}
                  <strong className="text-deep-brown">
                    {String(v ?? "—")} {modalMode.version.unit}
                  </strong>
                </div>
              ))}
            </div>
            {modalMode.version.notes && (
              <div className="p-3 bg-soft-beige/50 border border-light-sand rounded-lg font-body-md text-body-md">
                {modalMode.version.notes}
              </div>
            )}
          </div>
        )}

        {modalMode?.kind === "compare" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums font-body-md text-body-md">
              <thead>
                <tr className="border-b border-light-sand text-warm-grey font-label-sm text-label-sm">
                  <th className="py-2">Field</th>
                  <th className="py-2">v{modalMode.version.version_number}</th>
                  <th className="py-2">Current Draft</th>
                  <th className="py-2">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-sand">
                {Object.entries(modalMode.version.measurements).map(([k, prevVal]) => {
                  const prevNum = Number(prevVal);
                  const currRaw = values[k];
                  const currNum = currRaw ? Number(currRaw) : NaN;
                  const delta =
                    Number.isFinite(prevNum) && Number.isFinite(currNum)
                      ? (currNum - prevNum).toFixed(2)
                      : "—";
                  return (
                    <tr key={k}>
                      <td className="py-2">{k}</td>
                      <td className="py-2">
                        {String(prevVal ?? "—")} {modalMode.version.unit}
                      </td>
                      <td className="py-2 font-medium">
                        {currRaw ? `${currRaw} ${unit}` : "—"}
                      </td>
                      <td className="py-2 text-secondary font-medium">
                        {delta !== "—" && Number(delta) > 0 ? `+${delta}` : delta}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Dialog>
    </div>
  );
}
