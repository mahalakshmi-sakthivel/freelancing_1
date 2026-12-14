import { formatPaiseINR } from "@/lib/formatting/money";

export function FinancialSummaryStrip({
  orderTotalPaise,
  totalPaymentsPaise,
  totalRefundsPaise,
  outstandingPaise,
  orderCountLabel,
}: {
  orderTotalPaise: number;
  totalPaymentsPaise: number;
  totalRefundsPaise: number;
  outstandingPaise: number;
  orderCountLabel?: string;
}) {
  const isCredit = outstandingPaise < 0;
  const displayOutstanding = isCredit
    ? formatPaiseINR(Math.abs(outstandingPaise))
    : formatPaiseINR(outstandingPaise);

  return (
    <section
      aria-label="Financial Summary"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div className="bg-cream-surface border border-light-sand rounded-lg p-4">
        <div className="font-label-sm text-label-sm text-warm-grey">Order Total</div>
        <div className="mt-1 font-headline-sm text-headline-sm text-deep-brown tabular-nums">
          {formatPaiseINR(orderTotalPaise)}
        </div>
        {orderCountLabel && (
          <div className="mt-1 font-caption text-caption text-warm-grey">
            {orderCountLabel}
          </div>
        )}
      </div>

      <div className="bg-cream-surface border border-light-sand rounded-lg p-4">
        <div className="font-label-sm text-label-sm text-warm-grey">
          Payments Received
        </div>
        <div className="mt-1 font-headline-sm text-headline-sm text-deep-brown tabular-nums">
          {formatPaiseINR(totalPaymentsPaise)}
        </div>
        <div className="mt-1 font-caption text-caption text-warm-grey">
          Cash, UPI, Card &amp; Bank
        </div>
      </div>

      <div className="bg-cream-surface border border-light-sand rounded-lg p-4">
        <div className="font-label-sm text-label-sm text-warm-grey">
          Refunds Issued
        </div>
        <div className="mt-1 font-headline-sm text-headline-sm text-deep-brown tabular-nums">
          {formatPaiseINR(totalRefundsPaise)}
        </div>
        <div className="mt-1 font-caption text-caption text-warm-grey">
          Separately recorded refunds
        </div>
      </div>

      <div className="bg-soft-beige border border-light-sand rounded-lg p-4">
        <div className="font-label-sm text-label-sm text-on-secondary-fixed-variant">
          {isCredit ? "Customer Credit / Overpayment" : "Current Outstanding Balance"}
        </div>
        <div className="mt-1 font-headline-sm text-headline-sm text-secondary tabular-nums">
          {displayOutstanding}
        </div>
        <div className="mt-1 font-caption text-caption text-on-surface-variant">
          {isCredit
            ? "Overpaid credit eligible for refund or adjustment"
            : outstandingPaise === 0
            ? "Settled in full"
            : "Amount still due"}
        </div>
      </div>
    </section>
  );
}
