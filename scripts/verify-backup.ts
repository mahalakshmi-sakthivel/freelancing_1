/**
 * Verifies integrity and decryptability of a Mithila Designers `.enc` backup file.
 * Usage: npx tsx scripts/verify-backup.ts <path-to-backup.enc>
 */
import fs from "node:fs";
import crypto from "node:crypto";

export function decryptBackupPayload(
  encryptedBuffer: Buffer,
  passphrase: string
): string {
  const magic = encryptedBuffer.subarray(0, 4).toString("ascii");
  if (magic !== "MDB1") {
    throw new Error("Invalid backup file header (expected MDB1).");
  }
  const salt = encryptedBuffer.subarray(4, 20);
  const iv = encryptedBuffer.subarray(20, 32);
  const authTag = encryptedBuffer.subarray(32, 48);
  const ciphertext = encryptedBuffer.subarray(48);

  const key = crypto.scryptSync(passphrase, salt, 32);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plain.toString("utf8");
}

if (require.main === module) {
  const filePath = process.argv[2];
  const passphrase = process.env.BACKUP_ENCRYPTION_PASSPHRASE;
  if (!filePath || !passphrase) {
    console.error(
      "Usage: BACKUP_ENCRYPTION_PASSPHRASE=... npx tsx scripts/verify-backup.ts <backup.enc>"
    );
    process.exit(1);
  }
  const buf = fs.readFileSync(filePath);
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  const jsonText = decryptBackupPayload(buf, passphrase);
  const parsed = JSON.parse(jsonText) as {
    schemaVersion: string;
    exportedAt: string;
    data: Record<string, unknown[]>;
  };

  console.log("Backup verified successfully.");
  console.log("SHA-256:", sha);
  console.log("Exported At:", parsed.exportedAt);
  for (const [table, rows] of Object.entries(parsed.data)) {
    console.log(`  ${table}: ${rows.length} rows`);
  }
}
