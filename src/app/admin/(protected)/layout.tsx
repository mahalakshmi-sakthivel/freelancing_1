import { requireOwnerPageSession } from "@/lib/auth/owner";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const owner = await requireOwnerPageSession();

  return <AdminShell ownerEmail={owner.email}>{children}</AdminShell>;
}
