/**
 * Automated daily encrypted backup script for Mithila Designers.
 * Reads all private business tables via Supabase Service Role key,
 * writes a SHA-256 verified JSON snapshot, encrypts with AES-256-GCM,
 * and logs the run status to `backup_runs`.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { encryptBackupPayload, sha256Hex } from "../src/features/backups/service";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const passphrase = process.env.BACKUP_ENCRYPTION_PASSPHRASE;
  const outDir = process.env.BACKUP_OUTPUT_DIR ?? "./backups";

  if (!url || !serviceKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  }
  if (!passphrase || passphrase.length < 16) {
    throw new Error("BACKUP_ENCRYPTION_PASSPHRASE (16+ chars) is required.");
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: runRow } = await supabase
    .from("backup_runs")
    .insert({
      backup_type: "automated_snapshot",
      format: "sql_encrypted",
      status: "running",
      storage_target: outDir,
    })
    .select("id")
    .single();

  try {
    const tables = [
      "customers",
      "orders",
      "measurement_sets",
      "payments",
      "refunds",
      "order_attachments",
      "activity_logs",
      "business_settings",
      "enquiries",
    ] as const;

    const dump: Record<string, unknown[]> = {};
    const recordCounts: Record<string, number> = {};

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select("*");
      if (error) throw new Error(`Failed reading ${table}: ${error.message}`);
      dump[table] = data ?? [];
      recordCounts[table] = dump[table].length;
    }

    const payload = JSON.stringify(
      {
        schemaVersion: "1.0",
        exportedAt: new Date().toISOString(),
        business: "Mithila Designers",
        data: dump,
      },
      null,
      2
    );

    const encrypted = encryptBackupPayload(payload, passphrase);
    const checksum = sha256Hex(encrypted);

    fs.mkdirSync(outDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filePath = path.join(outDir, `mithila-backup-${stamp}.enc`);
    fs.writeFileSync(filePath, encrypted);
    fs.writeFileSync(`${filePath}.sha256`, `${checksum}  ${path.basename(filePath)}\n`);

    if (runRow?.id) {
      await supabase
        .from("backup_runs")
        .update({
          status: "completed",
          checksum_sha256: checksum,
          record_counts: recordCounts,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runRow.id);
    }

    console.log(`Encrypted backup written: ${filePath}`);
    console.log(`SHA-256: ${checksum}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (runRow?.id) {
      await supabase
        .from("backup_runs")
        .update({
          status: "failed",
          error_message: message,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runRow.id);
    }
    console.error("Backup failed:", message);
    process.exit(1);
  }
}

main();
