import { listCustomers } from "@/features/customers/service";
import { CustomersDirectoryClient } from "@/components/admin/CustomersDirectoryClient";

export default async function CustomersPage() {
  const initial = await listCustomers({ page: 1, pageSize: 15 });
  return (
    <CustomersDirectoryClient
      initialItems={initial.items}
      initialTotal={initial.total}
    />
  );
}
