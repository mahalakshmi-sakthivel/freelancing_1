import { describe, it, expect } from "vitest";
import {
  escapeCsvCell,
  rowsToCsv,
  encryptBackupPayload,
  sha256Hex,
} from "@/features/backups/service";
import { decryptBackupPayload } from "../../scripts/verify-backup";

describe("Backup export and encryption reliability", () => {
  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    expect(escapeCsvCell("=CMD('calc')")).toBe("'=CMD('calc')");
    expect(escapeCsvCell("+1234567890")).toBe("'+1234567890");
    expect(escapeCsvCell("-100")).toBe("'-100");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell('Silk, "Kanjivaram"')).toBe('"Silk, ""Kanjivaram"""');
  });

  it("serializes CSV rows with consistent headers", () => {
    const csv = rowsToCsv(["code", "name"], [
      { code: "MD-CUST-1001", name: "Meenakshi Sundaram" },
    ]);
    expect(csv).toBe("code,name\r\nMD-CUST-1001,Meenakshi Sundaram");
  });

  it("encrypts and decrypts backup payloads with integrity verification", () => {
    const sample = JSON.stringify({
      schemaVersion: "1.0",
      data: { customers: [{ id: "1", full_name: "Ananya" }] },
    });
    const passphrase = "test-strong-passphrase-32-bytes!!";
    const encrypted = encryptBackupPayload(sample, passphrase);
    const decrypted = decryptBackupPayload(encrypted, passphrase);

    expect(decrypted).toBe(sample);
    expect(sha256Hex(encrypted)).toHaveLength(64);
    expect(() => decryptBackupPayload(encrypted, "wrong-passphrase")).toThrow();
  });
});
