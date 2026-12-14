"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";

export const enquiryFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number.")
    .max(25, "Phone number is too long."),
  garment_service: z
    .string()
    .trim()
    .min(1, "Please select a garment or service."),
  preferred_contact_method: z.enum(["Phone", "WhatsApp", "Email"], {
    required_error: "Please choose how you would like us to contact you.",
  }),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details (at least 10 characters).")
    .max(2000, "Message must be under 2,000 characters."),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

const SERVICE_OPTIONS = [
  "Bridal Blouse",
  "Designer Blouse",
  "Churidar / Salwar",
  "Kurti",
  "Pavadai Dhavani / Half Saree",
  "Girls' Wear",
  "Kids' Girls' Wear",
  "Saree Pre-Pleating",
  "Saree Fall Stitching / Edging",
  "Other",
];

export function EnquiryForm({
  defaultService = "",
  onSuccess,
}: {
  defaultService?: string;
  onSuccess?: () => void;
}) {
  const [serverState, setServerState] = React.useState<{
    status: "idle" | "success" | "error";
    title?: string;
    message?: string;
  }>({ status: "idle" });

  const normalizedDefault = React.useMemo(() => {
    if (!defaultService) return "";
    if (SERVICE_OPTIONS.includes(defaultService)) return defaultService;
    return "Other";
  }, [defaultService]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      garment_service: normalizedDefault,
      preferred_contact_method: "Phone",
      message:
        defaultService && !SERVICE_OPTIONS.includes(defaultService)
          ? `Enquiry regarding: ${defaultService}. `
          : "",
    },
  });

  async function onSubmit(values: EnquiryFormValues) {
    setServerState({ status: "idle" });
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setServerState({
          status: "error",
          title: "Unable to send enquiry",
          message:
            data.error ??
            "We could not submit your enquiry right now. Please try again shortly.",
        });
        return;
      }

      setServerState({
        status: "success",
        title: "Enquiry received",
        message:
          data.message ??
          `Thank you, ${values.full_name}. Your enquiry for ${values.garment_service} has been noted, and the boutique will reach out via ${values.preferred_contact_method}.`,
      });
      reset({
        full_name: "",
        phone: "",
        garment_service: "",
        preferred_contact_method: "Phone",
        message: "",
      });
      onSuccess?.();
    } catch {
      setServerState({
        status: "error",
        title: "Network error",
        message:
          "Please check your connection and try submitting your enquiry again. Your entered details have been kept.",
      });
    }
  }

  return (
    <div className="space-y-6">
      {serverState.status !== "idle" && (
        <div
          role="status"
          aria-live="polite"
          className={
            serverState.status === "success"
              ? "rounded-lg p-4 border bg-tertiary-fixed border-tertiary-container text-on-tertiary-fixed"
              : "rounded-lg p-4 border bg-error-container border-error text-on-error-container"
          }
        >
          <div className="flex items-start gap-3">
            {serverState.status === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <p className="font-label-lg text-label-lg font-medium">
                {serverState.title}
              </p>
              <p className="font-body-md text-body-md mt-0.5">
                {serverState.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            required
            error={errors.full_name?.message}
            {...register("full_name")}
          />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="Enter your phone or WhatsApp number"
            required
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        <Select
          label="Garment / Service"
          required
          error={errors.garment_service?.message}
          {...register("garment_service")}
        >
          <option value="">Select a garment or service</option>
          {SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Select>

        <fieldset>
          <legend className="block font-label-lg text-label-lg text-deep-brown mb-2">
            Preferred Contact Method <span className="text-secondary">*</span>
          </legend>
          <div className="grid grid-cols-3 gap-3">
            {(["Phone", "WhatsApp", "Email"] as const).map((method) => (
              <label
                key={method}
                className="flex items-center gap-2.5 bg-surface-container-low border border-light-sand rounded-lg px-3.5 py-2.5 cursor-pointer hover:border-primary-container transition-colors"
              >
                <input
                  type="radio"
                  value={method}
                  className="text-primary-container border-warm-grey focus:ring-primary-container"
                  {...register("preferred_contact_method")}
                />
                <span className="font-body-md text-body-md text-deep-brown">
                  {method}
                </span>
              </label>
            ))}
          </div>
          {errors.preferred_contact_method && (
            <p role="alert" className="font-caption text-caption text-error mt-1">
              {errors.preferred_contact_method.message}
            </p>
          )}
        </fieldset>

        <Textarea
          label="Message"
          rows={4}
          required
          placeholder="Share your occasion date, fabric details, or design preferences..."
          error={errors.message?.message}
          {...register("message")}
        />

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Button type="submit" size="lg" loading={isSubmitting}>
            <span>{isSubmitting ? "Sending..." : "Send Enquiry"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <p className="font-caption text-caption text-warm-grey">
            Fields marked with * are required.
          </p>
        </div>
      </form>
    </div>
  );
}
