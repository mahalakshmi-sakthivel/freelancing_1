import { Suspense } from "react";
import { getFinancialWorkspaceData } from "@/features/payments/service";
import { FinancialLedgerClient } from "@/components/admin/FinancialLedgerClient";
import { LoadingSkeleton } from "@/components/ui/States";

export default async function PaymentsPage() {
  const data = await getFinancialWorkspaceData();

  return (
    <Suspense fallback={<LoadingSkeleton className="h-96 w-full" />}>
      <FinancialLedgerClient
        defaultMode="payment"
        customers={data.customers}
        orders={data.orders}
        transactions={data.transactions}
        totals={data.totals}
      />
    </Suspense>
  );
}
