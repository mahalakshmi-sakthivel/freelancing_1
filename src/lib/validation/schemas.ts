import { z } from "zod";

export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

export const customerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters.")
    .max(120, "Customer name is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must have at least 7 characters.")
    .max(25, "Phone number is too long.")
    .refine(
      (val) => normalizePhone(val).length >= 7,
      "Phone number must contain at least 7 digits."
    ),
  alternate_phone: z
    .string()
    .trim()
    .max(25, "Alternate phone is too long.")
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || normalizePhone(val).length >= 7,
      "Alternate phone must contain at least 7 digits if provided."
    ),
  date_of_birth: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Date of birth must be a valid YYYY-MM-DD date."
    ),
  address: z.string().trim().max(500, "Address is too long.").optional().or(z.literal("")),
  notes: z.string().trim().max(2000, "Notes are too long.").optional().or(z.literal("")),
});

export const ORDER_STATUS_VALUES = [
  "draft",
  "confirmed",
  "in_progress",
  "ready",
  "delivered",
  "cancelled",
] as const;

export const orderSchema = z
  .object({
    customer_id: z.string().uuid("Please select a valid customer."),
    garment_category: z
      .string()
      .trim()
      .min(2, "Garment category is required.")
      .max(80),
    garment_type: z
      .string()
      .trim()
      .min(2, "Garment type is required.")
      .max(120),
    design_description: z.string().trim().max(2000).optional().or(z.literal("")),
    order_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Order date must be YYYY-MM-DD."),
    delivery_date: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
        "Delivery date must be YYYY-MM-DD."
      ),
    status: z.enum(ORDER_STATUS_VALUES),
    total_amount: z.coerce
      .number()
      .finite()
      .min(0, "Order total cannot be negative.")
      .max(10_000_000, "Order total exceeds maximum allowed."),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .refine(
    (data) => !data.delivery_date || data.delivery_date >= data.order_date,
    {
      message: "Delivery date cannot be earlier than the order date.",
      path: ["delivery_date"],
    }
  );

const positiveMeasurement = z.coerce
  .number()
  .finite()
  .min(0, "Measurement cannot be negative.")
  .max(250, "Measurement value seems unrealistic.")
  .optional();

export const measurementSetSchema = z.object({
  customer_id: z.string().uuid("Valid customer is required."),
  order_id: z.string().uuid("Valid linked order is required."),
  garment_type: z.string().trim().min(2, "Garment type is required.").max(120),
  unit: z.enum(["in", "cm"]),
  measurements: z.record(z.string(), z.union([positiveMeasurement, z.string().max(100), z.null()])),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const PAYMENT_METHOD_VALUES = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
  "Other",
] as const;

export const paymentSchema = z.object({
  order_id: z.string().uuid("Please select a valid order."),
  amount: z.coerce
    .number()
    .finite()
    .positive("Payment amount must be greater than zero.")
    .max(10_000_000),
  payment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Payment date must be YYYY-MM-DD."),
  method: z.enum(PAYMENT_METHOD_VALUES),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  idempotency_key: z.string().trim().min(8).max(128).optional(),
  allow_overpayment: z.boolean().optional().default(false),
});

export const refundSchema = z.object({
  order_id: z.string().uuid("Please select a valid order."),
  payment_id: z.string().uuid().optional().or(z.literal("")),
  amount: z.coerce
    .number()
    .finite()
    .positive("Refund amount must be greater than zero.")
    .max(10_000_000),
  refund_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Refund date must be YYYY-MM-DD."),
  method: z.enum(PAYMENT_METHOD_VALUES),
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a reason for issuing this refund.")
    .max(500),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  idempotency_key: z.string().trim().min(8).max(128).optional(),
});

export const publicEnquirySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(25)
    .refine((v) => normalizePhone(v).length >= 7, "Invalid phone number"),
  garment_service: z.string().trim().min(1).max(120),
  preferred_contact_method: z.enum(["Phone", "WhatsApp", "Email"]),
  message: z.string().trim().min(10).max(2000),
});

export const businessSettingsSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(5).max(300),
  address: z.string().trim().min(3).max(500),
  phone: z.string().trim().min(5).max(60),
  email: z.string().trim().min(5).max(120),
  opening_hours: z.string().trim().min(3).max(150),
  is_address_confirmed: z.boolean(),
  is_phone_confirmed: z.boolean(),
  is_email_confirmed: z.boolean(),
  is_hours_confirmed: z.boolean(),
  default_measurement_unit: z.enum(["in", "cm"]),
  confirmed_services: z.array(z.string()).default([]),
});
