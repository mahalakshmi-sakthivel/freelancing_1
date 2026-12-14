"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/FormFields";
import type { CustomerRow } from "@/types/database";

export function CustomerFormClient({
  mode = "create",
  initialCustomer,
  onSuccess,
  onCancel,
}: {
  mode?: "create" | "edit";
  initialCustomer?: CustomerRow;
  onSuccess?: (customer: CustomerRow) => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState(initialCustomer?.full_name ?? "");
  const [phone, setPhone] = React.useState(initialCustomer?.phone ?? "");
  const [alternatePhone, setAlternatePhone] = React.useState(
    initialCustomer?.alternate_phone ?? ""
  );
  const [dateOfBirth, setDateOfBirth] = React.useState(
    initialCustomer?.date_of_birth ?? ""
  );
  const [address, setAddress] = React.useState(initialCustomer?.address ?? "");
  const [notes, setNotes] = React.useState(initialCustomer?.notes ?? "");

  const [duplicates, setDuplicates] = React.useState<CustomerRow[]>([]);
  const [allowDuplicate, setAllowDuplicate] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [successMessage, setSuccessMessage] = React.useState("");

  async function submitCustomer(confirmDup: boolean) {
    setErrorMessage("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const endpoint =
        mode === "edit" && initialCustomer
          ? `/api/admin/customers/${initialCustomer.id}`
          : "/api/admin/customers";

      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          alternate_phone: alternatePhone,
          date_of_birth: dateOfBirth,
          address,
          notes,
          confirmDuplicate: confirmDup,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        duplicates?: CustomerRow[];
        customer?: CustomerRow;
      };

      if (res.status === 409 && data.duplicates) {
        setDuplicates(data.duplicates);
        return;
      }

      if (!res.ok || !data.customer) {
        setErrorMessage(data.error ?? "Unable to save customer record.");
        return;
      }

      setDuplicates([]);
      setSuccessMessage(
        `${data.customer.full_name} (${data.customer.customer_code}) saved successfully.`
      );

      if (onSuccess) {
        onSuccess(data.customer);
      } else {
        router.push(`/admin/customers/${data.customer.id}`);
        router.refresh();
      }
    } catch {
      setErrorMessage("Network error while saving customer. Your entries were preserved.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitCustomer(allowDuplicate);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg bg-error-container border border-error/40 p-3.5 text-on-error-container font-body-md text-body-md"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg bg-tertiary-fixed border border-tertiary-container p-3.5 text-on-tertiary-fixed font-body-md text-body-md flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {duplicates.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-secondary-fixed/70 border border-secondary p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-label-lg text-label-lg font-semibold text-deep-brown">
                Possible Duplicate Customer Detected
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Existing records match this phone number or name. Review before creating a separate profile:
              </p>
            </div>
          </div>

          <ul className="space-y-2">
            {duplicates.map((dup) => (
              <li
                key={dup.id}
                className="bg-cream-surface border border-light-sand rounded-lg px-3 py-2 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-label-lg text-label-lg text-deep-brown">
                    {dup.full_name}{" "}
                    <span className="font-caption text-caption text-warm-grey">
                      ({dup.customer_code})
                    </span>
                  </p>
                  <p className="font-caption text-caption text-warm-grey tabular-nums">
                    {dup.phone} {dup.address ? `• ${dup.address}` : ""}
                  </p>
                </div>
                <Link
                  href={`/admin/customers/${dup.id}`}
                  className="font-label-sm text-label-sm text-primary hover:text-secondary whitespace-nowrap"
                >
                  Open Profile →
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-end gap-3 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDuplicates([])}
            >
              Edit Details
            </Button>
            <Button
              variant="amber"
              size="sm"
              loading={submitting}
              onClick={() => {
                setAllowDuplicate(true);
                void submitCustomer(true);
              }}
            >
              Create New Profile Anyway
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Customer Full Name"
          placeholder="e.g. Meenakshi Sundaram"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+91 98401 42819"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Alternative Phone (Optional)"
          type="tel"
          placeholder="+91 94442 19034"
          value={alternatePhone}
          onChange={(e) => setAlternatePhone(e.target.value)}
        />
        <Input
          label="Date of Birth (Optional)"
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />
      </div>

      <Input
        label="Address (Optional)"
        placeholder="Street address, area, city, PIN"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <Textarea
        label="Customer Notes (Optional)"
        rows={3}
        placeholder="Fit preferences, fabric allergies, or family profile notes..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="flex justify-end gap-3 pt-2 border-t border-light-sand">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : (
          <Link
            href="/admin/customers"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg hover:bg-soft-beige transition-colors"
          >
            Cancel
          </Link>
        )}
        <Button type="submit" loading={submitting}>
          {mode === "edit" ? "Save Changes" : "Save Customer"}
        </Button>
      </div>
    </form>
  );
}
