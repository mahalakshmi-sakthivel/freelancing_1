-- 001_initial_schema.sql
-- Mithila Designers: Reliable long-term customer, order, measurement, and financial schema.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Stable human-readable code sequences
CREATE SEQUENCE IF NOT EXISTS public.customer_code_seq START WITH 1001 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.order_code_seq START WITH 2501 INCREMENT BY 1;

-- Helper trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Helper trigger function to enforce append-only immutability on financial/measurement/audit tables
CREATE OR REPLACE FUNCTION public.prevent_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Records in % are immutable and cannot be modified or deleted.', TG_TABLE_NAME
    USING ERRCODE = '42501';
END;
$$;

-- 1. Single Owner Access Control Table
CREATE TABLE IF NOT EXISTS public.owner_access (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  display_name text NOT NULL DEFAULT 'Boutique Owner',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_owner_access_updated_at
  BEFORE UPDATE ON public.owner_access
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code text UNIQUE NOT NULL DEFAULT ('MD-CUST-' || nextval('public.customer_code_seq')::text),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 7),
  phone_normalized text NOT NULL CHECK (char_length(phone_normalized) >= 7),
  alternate_phone text,
  alternate_phone_normalized text,
  date_of_birth date,
  address text,
  notes text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text UNIQUE NOT NULL DEFAULT ('MD-ORD-' || nextval('public.order_code_seq')::text),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  garment_category text NOT NULL CHECK (char_length(trim(garment_category)) > 0),
  garment_type text NOT NULL CHECK (char_length(trim(garment_type)) > 0),
  design_description text,
  order_date date NOT NULL DEFAULT CURRENT_DATE,
  delivery_date date,
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'confirmed', 'in_progress', 'ready', 'delivered', 'cancelled')
  ),
  total_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (char_length(currency) = 3),
  notes text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_delivery_after_order CHECK (delivery_date IS NULL OR delivery_date >= order_date)
);

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Historical Measurement Sets (Immutable Versions)
CREATE TABLE IF NOT EXISTS public.measurement_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  version_number integer NOT NULL CHECK (version_number > 0),
  garment_type text NOT NULL CHECK (char_length(trim(garment_type)) > 0),
  unit text NOT NULL DEFAULT 'in' CHECK (unit IN ('in', 'cm')),
  measurements jsonb NOT NULL,
  notes text,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  CONSTRAINT uq_measurement_order_version UNIQUE (order_id, version_number)
);

CREATE TRIGGER trg_measurement_sets_immutable
  BEFORE UPDATE OR DELETE ON public.measurement_sets
  FOR EACH ROW EXECUTE FUNCTION public.prevent_mutation();

-- 5. Payments (Append-Only Ledger)
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL CHECK (method IN ('Cash', 'UPI', 'Bank Transfer', 'Card', 'Other')),
  reference text,
  notes text,
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL REFERENCES auth.users(id)
);

CREATE TRIGGER trg_payments_immutable
  BEFORE UPDATE OR DELETE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.prevent_mutation();

-- 6. Refunds (Append-Only Ledger)
CREATE TABLE IF NOT EXISTS public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  payment_id uuid REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  refund_date date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL CHECK (method IN ('Cash', 'UPI', 'Bank Transfer', 'Card', 'Other')),
  reason text NOT NULL CHECK (char_length(trim(reason)) >= 3),
  reference text,
  notes text,
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL REFERENCES auth.users(id)
);

CREATE TRIGGER trg_refunds_immutable
  BEFORE UPDATE OR DELETE ON public.refunds
  FOR EACH ROW EXECUTE FUNCTION public.prevent_mutation();

-- 7. Private Order Attachments
CREATE TABLE IF NOT EXISTS public.order_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  storage_path text NOT NULL UNIQUE,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size integer NOT NULL CHECK (file_size > 0 AND file_size <= 10485760),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL REFERENCES auth.users(id)
);

-- 8. Activity Logs (Append-Only Audit Trail)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid NOT NULL REFERENCES auth.users(id),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  action text NOT NULL,
  summary text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_activity_logs_immutable
  BEFORE UPDATE OR DELETE ON public.activity_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_mutation();

-- 9. Business Settings (Singleton Owner-Managed Record)
CREATE TABLE IF NOT EXISTS public.business_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name text NOT NULL DEFAULT 'Mithila Designers',
  tagline text NOT NULL DEFAULT 'Handcrafted South Indian bespoke tailoring, bridal maggam blouses, and saree pre-pleating.',
  address text NOT NULL DEFAULT '[Boutique Address — To Be Confirmed]',
  phone text NOT NULL DEFAULT '[Phone / WhatsApp — To Be Confirmed]',
  email text NOT NULL DEFAULT '[Email — To Be Confirmed]',
  opening_hours text NOT NULL DEFAULT '[Opening Hours — To Be Confirmed]',
  is_address_confirmed boolean NOT NULL DEFAULT false,
  is_phone_confirmed boolean NOT NULL DEFAULT false,
  is_email_confirmed boolean NOT NULL DEFAULT false,
  is_hours_confirmed boolean NOT NULL DEFAULT false,
  default_currency text NOT NULL DEFAULT 'INR',
  default_measurement_unit text NOT NULL DEFAULT 'in' CHECK (default_measurement_unit IN ('in', 'cm')),
  confirmed_services jsonb NOT NULL DEFAULT '[]'::jsonb,
  order_status_labels jsonb NOT NULL DEFAULT '{
    "draft": "Draft",
    "confirmed": "Confirmed",
    "in_progress": "In Progress",
    "ready": "Ready",
    "delivered": "Delivered",
    "cancelled": "Cancelled"
  }'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.business_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER trg_business_settings_updated_at
  BEFORE UPDATE ON public.business_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Backup & Export Audit History
CREATE TABLE IF NOT EXISTS public.backup_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type text NOT NULL CHECK (backup_type IN ('manual_export', 'automated_snapshot', 'offsite_sync')),
  format text NOT NULL CHECK (format IN ('csv', 'json', 'sql_encrypted')),
  status text NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  storage_target text,
  checksum_sha256 text,
  record_counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_by uuid REFERENCES auth.users(id)
);

-- 11. Public Enquiries (Private once submitted; only owner can view)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 7),
  garment_service text NOT NULL,
  preferred_contact_method text NOT NULL CHECK (preferred_contact_method IN ('Phone', 'WhatsApp', 'Email')),
  message text NOT NULL CHECK (char_length(trim(message)) >= 10),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
