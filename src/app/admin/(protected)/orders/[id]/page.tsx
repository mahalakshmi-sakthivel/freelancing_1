import { notFound } from "next/navigation";
import { getOrderDetail } from "@/features/orders/service";
import { OrderDetailClient } from "@/components/admin/OrderDetailClient";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getOrderDetail(id);

  if (!detail) {
    notFound();
  }

  return (
    <OrderDetailClient
      order={detail.order}
      customer={detail.customer}
      measurements={detail.measurements}
      payments={detail.payments}
      refunds={detail.refunds}
      activityLogs={detail.activityLogs}
      financialSummary={detail.financialSummary}
    />
  );
}
