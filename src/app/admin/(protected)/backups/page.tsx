import { listBackupRuns } from "@/features/backups/service";
import { BackupsClient } from "@/components/admin/BackupsClient";

export default async function BackupsPage() {
  const runs = await listBackupRuns();
  return <BackupsClient runs={runs} />;
}
