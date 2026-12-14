"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import type { BusinessSettingsRow, MeasurementUnit } from "@/types/database";
import { SERVICES_CATALOG } from "@/data/catalogue";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";

export function SettingsClient({
  initialSettings,
  ownerEmail,
}: {
  initialSettings: BusinessSettingsRow | null;
  ownerEmail: string;
}) {
  const [businessName, setBusinessName] = React.useState(
    initialSettings?.business_name ?? "Mithila Designers"
  );
  const [tagline, setTagline] = React.useState(
    initialSettings?.tagline ??
      "Handcrafted South Indian bespoke tailoring, bridal maggam blouses, and saree pre-pleating."
  );
  const [address, setAddress] = React.useState(
    initialSettings?.address ?? "[Boutique Address — To Be Confirmed]"
  );
  const [phone, setPhone] = React.useState(
    initialSettings?.phone ?? "[Phone / WhatsApp — To Be Confirmed]"
  );
  const [email, setEmail] = React.useState(
    initialSettings?.email ?? "[Email — To Be Confirmed]"
  );
  const [openingHours, setOpeningHours] = React.useState(
    initialSettings?.opening_hours ?? "[Opening Hours — To Be Confirmed]"
  );
  const [isAddressConfirmed, setIsAddressConfirmed] = React.useState(
    initialSettings?.is_address_confirmed ?? false
  );
  const [isPhoneConfirmed, setIsPhoneConfirmed] = React.useState(
    initialSettings?.is_phone_confirmed ?? false
  );
  const [isEmailConfirmed, setIsEmailConfirmed] = React.useState(
    initialSettings?.is_email_confirmed ?? false
  );
  const [isHoursConfirmed, setIsHoursConfirmed] = React.useState(
    initialSettings?.is_hours_confirmed ?? false
  );
  const [defaultUnit, setDefaultUnit] = React.useState<MeasurementUnit>(
    initialSettings?.default_measurement_unit ?? "in"
  );
  const [confirmedServices, setConfirmedServices] = React.useState<string[]>(
    initialSettings?.confirmed_services ?? []
  );

  const [saving, setSaving] = React.useState(false);
  const [status, setStatus] = React.useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  function toggleService(id: string) {
    setConfirmedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          tagline,
          address,
          phone,
          email,
          opening_hours: openingHours,
          is_address_confirmed: isAddressConfirmed,
          is_phone_confirmed: isPhoneConfirmed,
          is_email_confirmed: isEmailConfirmed,
          is_hours_confirmed: isHoursConfirmed,
          default_measurement_unit: defaultUnit,
          confirmed_services: confirmedServices,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({
          tone: "error",
          text: data.error ?? "Unable to save settings.",
        });
        return;
      }
      setStatus({
        tone: "success",
        text: "Business settings and preferences updated.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Network error while saving settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-headline-md text-headline-md text-deep-brown">
          Owner &amp; Boutique Settings
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Manage confirmed public contact details, default measurement units, and active service confirmations.
        </p>
      </div>

      <section className="bg-cream-surface border border-light-sand rounded-xl p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-soft-beige flex items-center justify-center text-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-label-lg text-label-lg text-deep-brown">
              Single Owner Account
            </p>
            <p className="font-caption text-caption text-warm-grey">
              Signed in as {ownerEmail} • No customer or employee logins enabled
            </p>
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Business Display Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
          <Select
            label="Default Measurement Unit"
            value={defaultUnit}
            onChange={(e) => setDefaultUnit(e.target.value as MeasurementUnit)}
          >
            <option value="in">Inches (in)</option>
            <option value="cm">Centimetres (cm)</option>
          </Select>
        </div>

        <Textarea
          label="Boutique Tagline"
          rows={2}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          required
        />

        <div className="space-y-4 pt-2 border-t border-light-sand">
          <h2 className="font-title-md text-title-md text-deep-brown">
            Public Contact Details (Only publish once confirmed)
          </h2>

          <div className="space-y-3">
            <Input
              label="Boutique Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
            <label className="inline-flex items-center gap-2 font-caption text-caption text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={isAddressConfirmed}
                onChange={(e) => setIsAddressConfirmed(e.target.checked)}
                className="rounded border-warm-grey text-primary-container"
              />
              <span>Address is confirmed for public display</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Input
                label="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <label className="inline-flex items-center gap-2 font-caption text-caption text-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPhoneConfirmed}
                  onChange={(e) => setIsPhoneConfirmed(e.target.checked)}
                  className="rounded border-warm-grey text-primary-container"
                />
                <span>Phone is confirmed</span>
              </label>
            </div>

            <div className="space-y-2">
              <Input
                label="Public Contact Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label className="inline-flex items-center gap-2 font-caption text-caption text-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEmailConfirmed}
                  onChange={(e) => setIsEmailConfirmed(e.target.checked)}
                  className="rounded border-warm-grey text-primary-container"
                />
                <span>Email is confirmed</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Input
              label="Opening Hours"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              required
            />
            <label className="inline-flex items-center gap-2 font-caption text-caption text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={isHoursConfirmed}
                onChange={(e) => setIsHoursConfirmed(e.target.checked)}
                className="rounded border-warm-grey text-primary-container"
              />
              <span>Opening hours are confirmed</span>
            </label>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-light-sand">
          <h2 className="font-title-md text-title-md text-deep-brown">
            Confirmed Tailoring Services
          </h2>
          <p className="font-caption text-caption text-warm-grey">
            Toggle which services are officially offered by Mithila Designers.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SERVICES_CATALOG.map((svc) => (
              <label
                key={svc.id}
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-low border border-light-sand cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={confirmedServices.includes(svc.id)}
                  onChange={() => toggleService(svc.id)}
                  className="rounded border-warm-grey text-primary-container"
                />
                <span className="font-body-md text-body-md text-deep-brown">
                  {svc.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        {status && (
          <div
            role="status"
            className={
              status.tone === "success"
                ? "rounded-lg p-3.5 bg-tertiary-fixed border border-tertiary-container text-on-tertiary-fixed flex items-center gap-2 font-body-md text-body-md"
                : "rounded-lg p-3.5 bg-error-container border border-error text-on-error-container flex items-center gap-2 font-body-md text-body-md"
            }
          >
            {status.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-light-sand">
          <Button type="submit" loading={saving}>
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
