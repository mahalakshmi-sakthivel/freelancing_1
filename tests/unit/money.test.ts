import { describe, it, expect } from "vitest";
import {
  toPaise,
  fromPaise,
  calculateOrderBalance,
  formatPaiseINR,
} from "@/lib/formatting/money";

describe("Financial logic (integer paise precision)", () => {
  it("converts decimal rupees to exact integer paise without floating-point drift", () => {
    expect(toPaise(100.1)).toBe(10010);
    expect(toPaise("250.75")).toBe(25075);
    expect(toPaise(0)).toBe(0);
    expect(fromPaise(10010)).toBe(100.1);
  });

  it("handles partial payment and multiple partial payments", () => {
    const partial = calculateOrderBalance({
      orderTotal: 45000,
      payments: [15000],
      refunds: [],
    });
    expect(partial.netPaidPaise).toBe(1500000);
    expect(partial.outstandingPaise).toBe(3000000);
    expect(partial.isOverpaid).toBe(false);

    const multi = calculateOrderBalance({
      orderTotal: 45000,
      payments: [15000, 10000, 5000],
      refunds: [],
    });
    expect(multi.totalPaymentsPaise).toBe(3000000);
    expect(multi.outstandingPaise).toBe(1500000);
  });

  it("handles full payment", () => {
    const settled = calculateOrderBalance({
      orderTotal: 18500,
      payments: [10000, 8500],
      refunds: [],
    });
    expect(settled.outstandingPaise).toBe(0);
    expect(settled.isOverpaid).toBe(false);
    expect(settled.creditAmountPaise).toBe(0);
  });

  it("handles partial and full refunds within net paid amount", () => {
    const partialRefund = calculateOrderBalance({
      orderTotal: 22000,
      payments: [15000],
      refunds: [2000],
    });
    expect(partialRefund.totalPaymentsPaise).toBe(1500000);
    expect(partialRefund.totalRefundsPaise).toBe(200000);
    expect(partialRefund.netPaidPaise).toBe(1300000);
    expect(partialRefund.outstandingPaise).toBe(900000);

    const fullRefund = calculateOrderBalance({
      orderTotal: 22000,
      payments: [15000],
      refunds: [15000],
    });
    expect(fullRefund.netPaidPaise).toBe(0);
    expect(fullRefund.outstandingPaise).toBe(2200000);
  });

  it("flags negative outstanding balance as customer credit / overpayment", () => {
    const overpaid = calculateOrderBalance({
      orderTotal: 42000,
      payments: [45000],
      refunds: [],
    });
    expect(overpaid.outstandingPaise).toBe(-300000);
    expect(overpaid.isOverpaid).toBe(true);
    expect(overpaid.creditAmountPaise).toBe(300000);

    const afterCreditRefund = calculateOrderBalance({
      orderTotal: 42000,
      payments: [45000],
      refunds: [3000],
    });
    expect(afterCreditRefund.outstandingPaise).toBe(0);
    expect(afterCreditRefund.isOverpaid).toBe(false);
  });

  it("formats INR consistently", () => {
    expect(formatPaiseINR(650000)).toContain("6,500");
  });
});
