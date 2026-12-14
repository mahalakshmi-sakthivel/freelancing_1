-- 002_rls_policies.sql
-- Strict owner-only Row Level Security across every private table and storage bucket.

-- Hardened SECURITY DEFINER helper checking active owner membership
CREATE OR REPLACE FUNCTION public.is_active_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.owner_access oa
    WHERE oa.user_id = auth.uid()
      AND oa.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_owner() TO authenticated;

-- Enable and force RLS on every table
ALTER TABLE public.owner_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_access FORCE ROW LEVEL SECURITY;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers FORCE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;

ALTER TABLE public.measurement_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.measurement_sets FORCE ROW LEVEL SECURITY;

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments FORCE ROW LEVEL SECURITY;

ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds FORCE ROW LEVEL SECURITY;

ALTER TABLE public.order_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_attachments FORCE ROW LEVEL SECURITY;

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs FORCE ROW LEVEL SECURITY;

ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings FORCE ROW LEVEL SECURITY;

ALTER TABLE public.backup_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_runs FORCE ROW LEVEL SECURITY;

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries FORCE ROW LEVEL SECURITY;

-- Owner-only policies
CREATE POLICY "owner_access_select_own"
  ON public.owner_access FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND is_active = true);

CREATE POLICY "owner_only_customers"
  ON public.customers FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

CREATE POLICY "owner_only_orders"
  ON public.orders FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

CREATE POLICY "owner_only_measurement_sets_select"
  ON public.measurement_sets FOR SELECT TO authenticated
  USING (public.is_active_owner());

CREATE POLICY "owner_only_measurement_sets_insert"
  ON public.measurement_sets FOR INSERT TO authenticated
  WITH CHECK (public.is_active_owner() AND created_by = auth.uid());

CREATE POLICY "owner_only_payments_select"
  ON public.payments FOR SELECT TO authenticated
  USING (public.is_active_owner());

CREATE POLICY "owner_only_payments_insert"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (public.is_active_owner() AND created_by = auth.uid());

CREATE POLICY "owner_only_refunds_select"
  ON public.refunds FOR SELECT TO authenticated
  USING (public.is_active_owner());

CREATE POLICY "owner_only_refunds_insert"
  ON public.refunds FOR INSERT TO authenticated
  WITH CHECK (public.is_active_owner() AND created_by = auth.uid());

CREATE POLICY "owner_only_order_attachments"
  ON public.order_attachments FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

CREATE POLICY "owner_only_activity_logs_select"
  ON public.activity_logs FOR SELECT TO authenticated
  USING (public.is_active_owner());

CREATE POLICY "owner_only_activity_logs_insert"
  ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_active_owner() AND actor_user_id = auth.uid());

CREATE POLICY "owner_only_business_settings"
  ON public.business_settings FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

CREATE POLICY "owner_only_backup_runs"
  ON public.backup_runs FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

-- Enquiries: owner can read/update; public submits ONLY through validated server API using service role
CREATE POLICY "owner_only_enquiries"
  ON public.enquiries FOR ALL TO authenticated
  USING (public.is_active_owner())
  WITH CHECK (public.is_active_owner());

-- Private storage bucket for customer/order attachments
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'order-attachments',
  'order-attachments',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "owner_only_storage_objects"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'order-attachments' AND public.is_active_owner())
  WITH CHECK (bucket_id = 'order-attachments' AND public.is_active_owner());
