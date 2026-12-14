import crypto from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BackupRunRow } from "@/types/database";

export type ExportType =
  | "customers_csv"
  | "orders_csv"
  | "measurements_csv"
  | "payments_csv"
  | "refunds_csv"
  | "full_json";

/**
 * Escapes CSV cell values per RFC 4180 and neutralizes spreadsheet formula injection.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(
  headers: string[],
  rows: Array<Record<string, unknown>>
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(row[h])).join(",")
  );
  return [headerLine, ...bodyLines].join("\r\n");
}

export function sha256Hex(content: string | Buffer): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export function encryptBackupPayload(
  plaintextJson: string,
  passphrase: string
): Buffer {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(passphrase, salt, 32);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintextJson, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  // Format: MAGIC(4) | SALT(16) | IV(12) | TAG(16) | CIPHERTEXT
  return Buffer.concat([
    Buffer.from("MDB1", "ascii"),
    salt,
    iv,
    authTag,
    encrypted,
  ]);
}

export async function listBackupRuns(): Promise<BackupRunRow[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("backup_runs")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(25);

  return (data ?? []) as BackupRunRow[];
}

export async function generatePrivateExport(
  exportType: ExportType,
  actorUserId: string
): Promise<{
  filename: string;
  mimeType: string;
  content: string;
  checksum: string;
  recordCounts: Record<string, number>;
} | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const dateTag = new Date().toISOString().slice(0, 10);

  if (exportType === "full_json") {
    const [
      customersRes,
      ordersRes,
      measurementsRes,
      paymentsRes,
      refundsRes,
      logsRes,
      settingsRes,
      enquiriesRes,
    ] = await Promise.all([
      supabase.from("customers").select("*").order("created_at", { ascending: true }),
      supabase.from("orders").select("*").order("created_at", { ascending: true }),
      supabase
        .from("measurement_sets")
        .select("*")
        .order("recorded_at", { ascending: true }),
      supabase.from("payments").select("*").order("created_at", { ascending: true }),
      supabase.from("refunds").select("*").order("created_at", { ascending: true }),
      supabase.from("activity_logs").select("*").order("created_at", { ascending: true }),
      supabase.from("business_settings").select("*"),
      supabase.from("enquiries").select("*").order("created_at", { ascending: true }),
    ]);

    const bundle = {
      schemaVersion: "1.0",
      exportedAt: new Date().toISOString(),
      business: "Mithila Designers",
      data: {
        customers: customersRes.data ?? [],
        orders: ordersRes.data ?? [],
        measurement_sets: measurementsRes.data ?? [],
        payments: paymentsRes.data ?? [],
        refunds: refundsRes.data ?? [],
        activity_logs: logsRes.data ?? [],
        business_settings: settingsRes.data ?? [],
        enquiries: enquiriesRes.data ?? [],
      },
    };

    const content = JSON.stringify(bundle, null, 2);
    const checksum = sha256Hex(content);
    const recordCounts = {
      customers: bundle.data.customers.length,
      orders: bundle.data.orders.length,
      measurement_sets: bundle.data.measurement_sets.length,
      payments: bundle.data.payments.length,
      refunds: bundle.data.refunds.length,
      activity_logs: bundle.data.activity_logs.length,
      enquiries: bundle.data.enquiries.length,
    };

    await supabase.from("backup_runs").insert({
      backup_type: "manual_export",
      format: "json",
      status: "completed",
      storage_target: "authenticated-owner-download",
      checksum_sha256: checksum,
      record_counts: recordCounts,
      completed_at: new Date().toISOString(),
      created_by: actorUserId,
    });

    return {
      filename: `mithila-designers-full-backup-${dateTag}.json`,
      mimeType: "application/json; charset=utf-8",
      content,
      checksum,
      recordCounts,
    };
  }

  const tableMap: Record<
    Exclude<ExportType, "full_json">,
    { table: string; filename: string; headers: string[] }
  > = {
    customers_csv: {
      table: "customers",
      filename: `mithila-customers-${dateTag}.csv`,
      headers: [
        "id",
        "customer_code",
        "full_name",
        "phone",
        "alternate_phone",
        "date_of_birth",
        "address",
        "notes",
        "archived_at",
        "created_at",
        "updated_at",
      ],
    },
    orders_csv: {
      table: "orders",
      filename: `mithila-orders-${dateTag}.csv`,
      headers: [
        "id",
        "order_code",
        "customer_id",
        "garment_category",
        "garment_type",
        "design_description",
        "order_date",
        "delivery_date",
        "status",
        "total_amount",
        "currency",
        "notes",
        "archived_at",
        "created_at",
        "updated_at",
      ],
    },
    measurements_csv: {
      table: "measurement_sets",
      filename: `mithila-measurements-${dateTag}.csv`,
      headers: [
        "id",
        "customer_id",
        "order_id",
        "version_number",
        "garment_type",
        "unit",
        "measurements",
        "notes",
        "recorded_at",
        "created_at",
      ],
    },
    payments_csv: {
      table: "payments",
      filename: `mithila-payments-${dateTag}.csv`,
      headers: [
        "id",
        "customer_id",
        "order_id",
        "amount",
        "payment_date",
        "method",
        "reference",
        "notes",
        "created_at",
      ],
    },
    refunds_csv: {
      table: "refunds",
      filename: `mithila-refunds-${dateTag}.csv`,
      headers: [
        "id",
        "customer_id",
        "order_id",
        "payment_id",
        "amount",
        "refund_date",
        "method",
        "reason",
        "reference",
        "notes",
        "created_at",
      ],
    },
  };

  const cfg = tableMap[exportType];
  const { data, error } = await supabase
    .from(cfg.table)
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    await supabase.from("backup_runs").insert({
      backup_type: "manual_export",
      format: "csv",
      status: "failed",
      storage_target: cfg.table,
      error_message: error.message,
      completed_at: new Date().toISOString(),
      created_by: actorUserId,
    });
    return null;
  }

  const rows = (data ?? []) as Array<Record<string, unknown>>;
  const content = rowsToCsv(cfg.headers, rows);
  const checksum = sha256Hex(content);
  const recordCounts = { [cfg.table]: rows.length };

  await supabase.from("backup_runs").insert({
    backup_type: "manual_export",
    format: "csv",
    status: "completed",
    storage_target: "authenticated-owner-download",
    checksum_sha256: checksum,
    record_counts: recordCounts,
    completed_at: new Date().toISOString(),
    created_by: actorUserId,
  });

  return {
    filename: cfg.filename,
    mimeType: "text/csv; charset=utf-8",
    content,
    checksum,
    recordCounts,
  };
}
