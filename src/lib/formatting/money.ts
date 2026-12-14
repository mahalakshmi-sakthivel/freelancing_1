/**
 * Authoritative money calculation helpers using integer paise (1 INR = 100 paise)
 * to avoid IEEE-754 floating-point drift.
 */

export function toPaise(amount: number | string | null | undefined): number {
  if (amount === null || amount === undefined || amount === "") return 0;
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(num)) {
    throw new Error("Invalid monetary amount");
  }
  return Math.round(num * 100);
}

export function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

export interface OrderFinancialSummary {
  orderTotalPaise: number;
  totalPaymentsPaise: number;
  totalRefundsPaise: number;
  netPaidPaise: number;
  outstandingPaise: number;
  isOverpaid: boolean;
  creditAmountPaise: number;
}

export function calculateOrderBalance(params: {
  orderTotal: number | string;
  payments: Array<number | string>;
  refunds: Array<number | string>;
}): OrderFinancialSummary {
  const orderTotalPaise = toPaise(params.orderTotal);
  const totalPaymentsPaise = params.payments.reduce<number>(
    (acc, p) => acc + toPaise(p),
    0
  );
  const totalRefundsPaise = params.refunds.reduce<number>(
    (acc, r) => acc + toPaise(r),
    0
  );

  // Business rule: net_paid = total_payments - total_refunds; outstanding = order_total - net_paid
  const netPaidPaise = totalPaymentsPaise - totalRefundsPaise;
  const outstandingPaise = orderTotalPaise - netPaidPaise;
  const isOverpaid = outstandingPaise < 0;

  return {
    orderTotalPaise,
    totalPaymentsPaise,
    totalRefundsPaise,
    netPaidPaise,
    outstandingPaise,
    isOverpaid,
    creditAmountPaise: isOverpaid ? Math.abs(outstandingPaise) : 0,
  };
}

export function formatPaiseINR(paise: number): string {
  const rupees = fromPaise(paise);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}
