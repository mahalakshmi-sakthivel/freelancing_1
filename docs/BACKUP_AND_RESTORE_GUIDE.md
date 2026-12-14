# Mithila Designers — Backup, Long-Term Retention & Restore Guide

> **Important Operational Clarification:** A 20-year data retrieval target is an **operational retention objective** managed by the business owner—not a guarantee from Vercel, Supabase, GitHub, or this application alone.

## 1. Multi-Layer Backup Strategy
1. **Primary Database (Supabase PostgreSQL):** Enable Supabase automated daily backups / Point-in-Time Recovery (PITR) on the owner-controlled Supabase project.
2. **Independent Encrypted Offsite Backup:** Run `.github/workflows/nightly-backup.yml` (or a private cron job) executing `scripts/backup-offsite.ts`, which reads all tables, encrypts them with **AES-256-GCM** (`BACKUP_ENCRYPTION_PASSPHRASE`), and records SHA-256 checksums in `backup_runs`.
3. **Periodic Owner Downloads:** From `/admin/backups`, download CSV/JSON archives regularly and copy them onto encrypted owner-owned storage (e.g., encrypted external SSD + separate cloud bucket).
4. **Private Storage Attachments:** Mirror the private `order-attachments` bucket separately using `supabase` CLI or S3-compatible sync into the owner's offsite storage.

## 2. Verifying a Backup File
```bash
BACKUP_ENCRYPTION_PASSPHRASE="your-passphrase" npx tsx scripts/verify-backup.ts ./backups/mithila-backup-YYYY-MM-DD.enc
```
Confirm the SHA-256 checksum matches `.sha256` and row counts match expectations.

## 3. Non-Production Restore Drill Procedure (Run Quarterly)
1. Provision a clean staging Supabase project (or local PostgreSQL instance).
2. Apply all migrations in `supabase/migrations/` in order (`001` through `004`).
3. Decrypt the `.enc` backup file in a secure temporary environment using `decryptBackupPayload`.
4. Import tables in foreign-key dependency order:
   1. `customers`
   2. `orders`
   3. `measurement_sets`
   4. `payments`
   5. `refunds`
   6. `order_attachments`
   7. `activity_logs`
   8. `business_settings`
   9. `enquiries`
5. Reset sequences (`customer_code_seq`, `order_code_seq`) to `MAX(numeric_suffix) + 1`.
6. Create the single owner account in Supabase Auth and insert its `user_id` into `owner_access`.
7. Verify customer profiles, historical measurement versions, and order balances in `/admin/dashboard`.

## 4. Account Ownership & Recovery
The shop owner must directly hold the root credentials and recovery codes for:
- Domain registrar & DNS
- GitHub repository
- Supabase project
- Vercel project (if used)
- Offsite backup storage & `BACKUP_ENCRYPTION_PASSPHRASE` (stored in a physical safe / password manager)
