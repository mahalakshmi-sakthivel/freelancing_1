import { describe, it, expect } from "vitest";
import {
  customerSchema,
  orderSchema,
  paymentSchema,
  refundSchema,
  normalizePhone,
  publicEnquirySchema,
} from "@/lib/validation/schemas";

describe("Validation schemas", () => {
  it("normalizes formatted Indian phone numbers cleanly", () => {
    expect(normalizePhone("+91 98401-42819")).toBe("919840142819");
    expect(normalizePhone("044 2498 1122")).toBe("04424981122");
  });

  it("validates customer creation and rejects missing required fields", () => {
    expect(
      customerSchema.safeParse({
        full_name: "Meenakshi Sundaram",
        phone: "+91 98401 42819",
      }).success
    ).toBe(true);

    expect(
      customerSchema.safeParse({
        full_name: "M",
        phone: "123",
      }).success
    ).toBe(false);
  });

  it("rejects delivery dates earlier than order dates", () => {
    const invalidOrder = orderSchema.safeParse({
      customer_id: "550e8400-e29b-41d4-a716-446655440000",
      garment_category: "Bridal",
      garment_type: "Bridal Maggam Blouse",
      order_date: "2026-05-10",
      delivery_date: "2026-05-05",
      status: "confirmed",
      total_amount: 18500,
    });
    expect(invalidOrder.success).toBe(false);

    const validOrder = orderSchema.safeParse({
      customer_id: "550e8400-e29b-41d4-a716-446655440000",
      garment_category: "Bridal",
      garment_type: "Bridal Maggam Blouse",
      order_date: "2026-05-10",
      delivery_date: "2026-05-20",
      status: "confirmed",
      total_amount: 18500,
    });
    expect(validOrder.success).toBe(true);
  });

  it("rejects non-positive payments and refunds without reason", () => {
    expect(
      paymentSchema.safeParse({
        order_id: "550e8400-e29b-41d4-a716-446655440000",
        amount: 0,
        payment_date: "2026-05-10",
        method: "UPI",
      }).success
    ).toBe(false);

    expect(
      refundSchema.safeParse({
        order_id: "550e8400-e29b-41d4-a716-446655440000",
        amount: 1000,
        refund_date: "2026-05-10",
        method: "Cash",
        reason: "",
      }).success
    ).toBe(false);
  });

  it("validates public enquiry form inputs", () => {
    expect(
      publicEnquirySchema.safeParse({
        full_name: "Ananya Krishnan",
        phone: "9840122345",
        garment_service: "Bridal Blouse",
        preferred_contact_method: "WhatsApp",
        message: "Looking for maggam work bridal blouse consultation next month.",
      }).success
    ).toBe(true);
  });
});
