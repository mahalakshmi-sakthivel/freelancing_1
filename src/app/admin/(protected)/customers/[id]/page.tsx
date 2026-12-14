import { notFound } from "next/navigation";
import { getCustomerProfile } from "@/features/customers/service";
import { CustomerProfileClient } from "@/components/admin/CustomerProfileClient";

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCustomerProfile(id);

  if (!profile) {
    notFound();
  }

  return (
    <CustomerProfileClient
      customer={profile.customer}
      orders={profile.orders}
      measurements={profile.measurements}
      payments={profile.payments}
      refunds={profile.refunds}
      activityLogs={profile.activityLogs}
      financialSummary={profile.financialSummary}
    />
  );
}
