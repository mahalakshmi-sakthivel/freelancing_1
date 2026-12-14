-- 004_search_indexes.sql
-- Indexes for fast server-side partial/fuzzy search and long-term query performance.

CREATE INDEX IF NOT EXISTS idx_customers_phone_norm
  ON public.customers (phone_normalized);

CREATE INDEX IF NOT EXISTS idx_customers_alt_phone_norm
  ON public.customers (alternate_phone_normalized)
  WHERE alternate_phone_normalized IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_customers_archived_at
  ON public.customers (archived_at);

CREATE INDEX IF NOT EXISTS idx_customers_full_name_trgm
  ON public.customers USING gin (full_name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_customers_address_trgm
  ON public.customers USING gin (address gin_trgm_ops)
  WHERE address IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_orders_customer_id
  ON public.orders (customer_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
  ON public.orders (status);

CREATE INDEX IF NOT EXISTS idx_orders_delivery_date
  ON public.orders (delivery_date)
  WHERE delivery_date IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_orders_garment_type_trgm
  ON public.orders USING gin (garment_type gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_orders_garment_category_trgm
  ON public.orders USING gin (garment_category gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_measurement_sets_order_version
  ON public.measurement_sets (order_id, version_number DESC);

CREATE INDEX IF NOT EXISTS idx_measurement_sets_customer_recorded
  ON public.measurement_sets (customer_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_payments_order_date
  ON public.payments (order_id, payment_date DESC);

CREATE INDEX IF NOT EXISTS idx_payments_customer_date
  ON public.payments (customer_id, payment_date DESC);

CREATE INDEX IF NOT EXISTS idx_refunds_order_date
  ON public.refunds (order_id, refund_date DESC);

CREATE INDEX IF NOT EXISTS idx_refunds_customer_date
  ON public.refunds (customer_id, refund_date DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at
  ON public.activity_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_entity
  ON public.activity_logs (entity_type, entity_id);
