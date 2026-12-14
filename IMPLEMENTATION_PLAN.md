# Mithila Designers — Master Implementation & Database Plan

## 1. Existing Repository Audit
- **Current state:** Clean workspace containing `stitch_ui_ux_frontend_design.zip` and extracted `stitch_ui_ux_frontend_design/` reference folder.
- **Runtime environment:** Node.js `v24.18.1`, npm `11.16.0`, Git `2.55.0`.
- **Preservation rule:** `stitch_ui_ux_frontend_design/` and `stitch_ui_ux_frontend_design.zip` remain untouched as design references.

## 2. Technology Stack
- **Framework:** Next.js (App Router), React, TypeScript (`strict: true`), Tailwind CSS.
- **UI & Motion:** `lucide-react` icons, `framer-motion` (restrained transitions with `prefers-reduced-motion` support), `react-hook-form`, `zod`, `@hookform/resolvers`.
- **Backend & Data:** `@supabase/supabase-js` + `@supabase/ssr` for Supabase PostgreSQL, Supabase Auth (single owner account, public sign-up disabled), Row Level Security (RLS), and private Storage bucket (`order-attachments`).
- **Testing & Quality:** `vitest` + `@testing-library/react` for unit/domain/security tests; `@playwright/test` for E2E responsive, auth, and workflow tests; ESLint + `tsc --noEmit`.

## 3. Database Plan (`supabase/migrations/`)

### 3.1 Core Tables & Constraints
1. **`owner_access`**
   - `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `is_active boolean NOT NULL DEFAULT true`
   - `created_at`, `updated_at`
   - Helper function `public.is_active_owner()` (`SECURITY DEFINER`, `SET search_path = public, auth`, `REVOKE ALL FROM PUBLIC`, `GRANT EXECUTE TO authenticated`) used by all RLS policies.
2. **`customers`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `customer_code text UNIQUE NOT NULL` (e.g., `MD-CUST-1001`, server-generated via sequence)
   - `full_name text NOT NULL`, `phone text NOT NULL`, `phone_normalized text NOT NULL` (digits-only for duplicate/partial search)
   - `alternate_phone text`, `alternate_phone_normalized text`
   - `date_of_birth date`, `address text`, `notes text`
   - `archived_at timestamptz`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`
   - Indexes: `pg_trgm` GIN index on `full_name` & `address`; B-tree indexes on `phone_normalized`, `alternate_phone_normalized`, `customer_code`, `archived_at`.
3. **`orders`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `order_code text UNIQUE NOT NULL` (e.g., `MD-ORD-2501`, server-generated via sequence)
   - `customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT`
   - `garment_category text NOT NULL`, `garment_type text NOT NULL`, `design_description text`
   - `order_date date NOT NULL`, `delivery_date date` (CHECK `delivery_date IS NULL OR delivery_date >= order_date`)
   - `status text NOT NULL DEFAULT 'draft'` (validated against allowed statuses)
   - `total_amount numeric(12,2) NOT NULL CHECK (total_amount >= 0)`
   - `currency text NOT NULL DEFAULT 'INR'`
   - `notes text`, `archived_at timestamptz`, `created_at`, `updated_at`
   - Indexes: `customer_id`, `status`, `delivery_date`, `order_code`, `pg_trgm` on `garment_type` / `garment_category`.
4. **`measurement_sets`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT`
   - `order_id uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT`
   - `version_number integer NOT NULL CHECK (version_number > 0)` (UNIQUE `(order_id, version_number)`)
   - `garment_type text NOT NULL`, `unit text NOT NULL CHECK (unit IN ('in', 'cm'))`
   - `measurements jsonb NOT NULL` (validated via Zod on server)
   - `notes text`, `recorded_at timestamptz NOT NULL DEFAULT now()`, `created_at timestamptz NOT NULL DEFAULT now()`
   - `created_by uuid NOT NULL REFERENCES auth.users(id)`
   - Immutable: RLS / trigger prevents `UPDATE` and `DELETE` of historical measurement values; corrections create a new version.
5. **`payments`** (Append-only)
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT`
   - `order_id uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT`
   - `amount numeric(12,2) NOT NULL CHECK (amount > 0)`
   - `payment_date date NOT NULL`, `method text NOT NULL`, `reference text`, `notes text`
   - `idempotency_key text UNIQUE` (prevents duplicate submissions)
   - `created_at timestamptz NOT NULL DEFAULT now()`, `created_by uuid NOT NULL REFERENCES auth.users(id)`
6. **`refunds`** (Append-only)
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT`
   - `order_id uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT`
   - `payment_id uuid REFERENCES payments(id) ON DELETE RESTRICT`
   - `amount numeric(12,2) NOT NULL CHECK (amount > 0)`
   - `refund_date date NOT NULL`, `method text NOT NULL`, `reason text NOT NULL`, `reference text`, `notes text`
   - `idempotency_key text UNIQUE`
   - `created_at timestamptz NOT NULL DEFAULT now()`, `created_by uuid NOT NULL REFERENCES auth.users(id)`
7. **`order_attachments`** (Private Storage references)
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT`
   - `order_id uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT`
   - `storage_path text NOT NULL UNIQUE`, `file_name text NOT NULL`, `mime_type text NOT NULL`, `file_size integer NOT NULL CHECK (file_size > 0)`
   - `created_at timestamptz NOT NULL DEFAULT now()`, `created_by uuid NOT NULL REFERENCES auth.users(id)`
8. **`activity_logs`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `actor_user_id uuid NOT NULL REFERENCES auth.users(id)`
   - `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `action text NOT NULL`, `summary text NOT NULL`
   - `metadata jsonb NOT NULL DEFAULT '{}'::jsonb`, `created_at timestamptz NOT NULL DEFAULT now()`
9. **`business_settings`**
   - Singleton row (`id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1)`)
   - Editable boutique name, address placeholder, phone/WhatsApp placeholder, email placeholder, hours placeholder, social links JSONB, confirmed services JSONB, configurable status labels JSONB, currency (`INR`), default measurement unit (`in`).
10. **`backup_runs`**
    - Tracks automated/manual backup & export executions (`status`, `backup_type`, `storage_target`, `checksum_sha256`, `record_counts`, `error_message`, `started_at`, `completed_at`, `created_by`).
11. **`enquiries`**
    - Stores public contact form submissions with rate-limiting metadata (`id`, `full_name`, `phone`, `garment_service`, `preferred_contact_method`, `message`, `status`, `created_at`). Insert allowed via validated server API route only; read/update restricted to authenticated owner via RLS.

### 3.2 Financial Calculation Rules (Integer Paise Precision)
- All monetary arithmetic in TypeScript converts numeric INR strings/values to integer paise (`BigInt` / safe integer `Math.round(val * 100)`) before computing:
  - `net_paid_paise = total_payments_paise - total_refunds_paise`
  - `outstanding_paise = order_total_paise - net_paid_paise`
- Negative `outstanding_paise` is explicitly labeled **Customer Credit / Overpayment** in the UI.
- Database RPCs (`record_payment_atomic`, `record_refund_atomic`) execute inside a PostgreSQL transaction with row-level locking (`SELECT ... FOR UPDATE` on the order) to prevent race conditions, enforce idempotency keys, validate refund eligibility (`refund <= net_paid`), and write `activity_logs` atomically.

## 4. Phased Build Sequence
- **Phase 0:** Audit repository & Stitch folder; produce `IMPLEMENTATION_PLAN.md` and `DESIGN_ROUTE_MAP.md`. *(Current)*
- **Phase 1:** Initialize Next.js (App Router, TypeScript strict, Tailwind CSS), configure `EB Garamond` & `Inter`, design tokens from `DESIGN.md`, shared UI primitives, and public/admin layouts.
- **Phase 2:** Build all 9 public pages, prepare individual garment images (zero boys / zero boys' clothing), interactive category filters, gallery lightbox, contact form + rate-limited `/api/enquiries` endpoint, smooth Framer Motion transitions with reduced-motion support.
- **Phase 3:** Write versioned Supabase SQL migrations (`001_initial_schema.sql`, `002_rls_policies.sql`, `003_financial_rpcs.sql`, `004_search_indexes.sql`), Supabase SSR/server/admin clients, Zod validation schemas, security headers/CSP, and `.env.example`.
- **Phase 4:** Build `/admin/login`, `/admin/dashboard`, `/admin/customers`, `/admin/customers/new`, `/admin/customers/[id]`, and `/admin/search` with partial/fuzzy search and pagination.
- **Phase 5:** Build `/admin/orders`, `/admin/orders/[id]`, create/edit order flows, and `/admin/measurements` with immutable version timeline & comparison modal.
- **Phase 6 & 7:** Build `/admin/payments`, `/admin/refunds`, `/admin/history`, `/admin/backups` (CSV/JSON private exports, backup run verification, offsite S3/R2/encrypted script + restore guide), and `/admin/settings`.
- **Phase 8:** Unit tests (Vitest), E2E tests (Playwright), security/RLS verification, responsive checks, accessibility & Core Web Vitals checks.
- **Phase 9:** Deployment & handover instructions (blocked on owner Supabase/Vercel/domain credentials).
