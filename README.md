# Mithila Designers — Boutique Website & Private Owner Management System

Built with Next.js (App Router, TypeScript strict), Tailwind CSS, Framer Motion, Supabase PostgreSQL, Supabase Auth, and Row Level Security.

## Project Structure
- `src/app/(public)/` — Public boutique storefront (`/`, `/about`, `/collections/women`, `/collections/girls`, `/collections/kids`, `/bridal`, `/services`, `/gallery`, `/contact`)
- `src/app/admin/` — Private single-owner dashboard (`/admin/login`, `/admin/dashboard`, `/admin/customers`, `/admin/search`, `/admin/orders`, `/admin/measurements`, `/admin/payments`, `/admin/refunds`, `/admin/history`, `/admin/backups`, `/admin/settings`)
- `supabase/migrations/` — Version-controlled PostgreSQL schema, RLS policies, atomic financial RPCs, and search indexes
- `scripts/` — Encrypted offsite backup and verification utilities
- `docs/BACKUP_AND_RESTORE_GUIDE.md` — 20-year operational backup and restore drill guide
- `stitch_ui_ux_frontend_design/` — Original Stitch UI/UX reference export (preserved untouched)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and supply your Supabase project URL, anon key, and server-only service-role key:
   ```bash
   cp .env.example .env.local
   ```
3. Apply SQL migrations in `supabase/migrations/` (`001`–`004`) to your Supabase PostgreSQL project, then run `supabase/seed.sql`.
4. Provision the single owner account in Supabase Auth (disable public user signups in Supabase Auth settings) and insert its `user_id` into `public.owner_access`.
5. Run locally:
   ```bash
   npm run dev
   ```

## Quality Checks
- `npm run typecheck`
- `npm run lint`
- `npm test` (Vitest unit tests)
- `npm run test:e2e` (Playwright E2E tests)
- `npm run build`
