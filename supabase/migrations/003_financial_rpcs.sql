-- 003_financial_rpcs.sql
-- Atomic financial RPCs and server-side balance calculations.

CREATE OR REPLACE FUNCTION public.record_payment_atomic(
  p_order_id uuid,
  p_amount numeric(12,2),
  p_payment_date date,
  p_method text,
  p_reference text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_idempotency_key text DEFAULT NULL,
  p_allow_overpayment boolean DEFAULT false
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_order public.orders;
  v_existing public.payments;
  v_paid numeric(12,2);
  v_refunded numeric(12,2);
  v_net_paid numeric(12,2);
  v_remaining numeric(12,2);
  v_created public.payments;
BEGIN
  IF NOT public.is_active_owner() THEN
    RAISE EXCEPTION 'Unauthorized: owner access required' USING ERRCODE = '42501';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be positive' USING ERRCODE = '22023';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing
    FROM public.payments
    WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_order.archived_at IS NOT NULL OR v_order.status = 'cancelled' THEN
    RAISE EXCEPTION 'Cannot record payment for cancelled or archived order' USING ERRCODE = '22023';
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_paid
  FROM public.payments WHERE order_id = p_order_id;

  SELECT COALESCE(SUM(amount), 0) INTO v_refunded
  FROM public.refunds WHERE order_id = p_order_id;

  v_net_paid := v_paid - v_refunded;
  v_remaining := v_order.total_amount - v_net_paid;

  IF NOT p_allow_overpayment AND p_amount > v_remaining THEN
    RAISE EXCEPTION 'Payment exceeds remaining balance (%). Confirm credit policy to allow overpayment.', v_remaining
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.payments (
    customer_id, order_id, amount, payment_date, method, reference, notes, idempotency_key, created_by
  )
  VALUES (
    v_order.customer_id, p_order_id, p_amount, COALESCE(p_payment_date, CURRENT_DATE),
    p_method, p_reference, p_notes, p_idempotency_key, v_actor
  )
  RETURNING * INTO v_created;

  INSERT INTO public.activity_logs (
    actor_user_id, entity_type, entity_id, action, summary, metadata
  )
  VALUES (
    v_actor,
    'payment',
    v_created.id,
    'payment_recorded',
    format('Recorded payment of ₹%s for %s via %s', p_amount, v_order.order_code, p_method),
    jsonb_build_object(
      'order_id', v_order.id,
      'order_code', v_order.order_code,
      'customer_id', v_order.customer_id,
      'amount', p_amount,
      'method', p_method
    )
  );

  RETURN v_created;
END;
$$;

REVOKE ALL ON FUNCTION public.record_payment_atomic(uuid, numeric, date, text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_payment_atomic(uuid, numeric, date, text, text, text, text, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.record_refund_atomic(
  p_order_id uuid,
  p_amount numeric(12,2),
  p_refund_date date,
  p_method text,
  p_reason text,
  p_payment_id uuid DEFAULT NULL,
  p_reference text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_idempotency_key text DEFAULT NULL
)
RETURNS public.refunds
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_order public.orders;
  v_existing public.refunds;
  v_paid numeric(12,2);
  v_refunded numeric(12,2);
  v_net_paid numeric(12,2);
  v_created public.refunds;
BEGIN
  IF NOT public.is_active_owner() THEN
    RAISE EXCEPTION 'Unauthorized: owner access required' USING ERRCODE = '42501';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Refund amount must be positive' USING ERRCODE = '22023';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing
    FROM public.refunds
    WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_paid
  FROM public.payments WHERE order_id = p_order_id;

  SELECT COALESCE(SUM(amount), 0) INTO v_refunded
  FROM public.refunds WHERE order_id = p_order_id;

  v_net_paid := v_paid - v_refunded;

  IF p_amount > v_net_paid THEN
    RAISE EXCEPTION 'Refund amount (₹%) exceeds eligible net paid amount (₹%)', p_amount, v_net_paid
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.refunds (
    customer_id, order_id, payment_id, amount, refund_date, method, reason, reference, notes, idempotency_key, created_by
  )
  VALUES (
    v_order.customer_id, p_order_id, p_payment_id, p_amount, COALESCE(p_refund_date, CURRENT_DATE),
    p_method, p_reason, p_reference, p_notes, p_idempotency_key, v_actor
  )
  RETURNING * INTO v_created;

  INSERT INTO public.activity_logs (
    actor_user_id, entity_type, entity_id, action, summary, metadata
  )
  VALUES (
    v_actor,
    'refund',
    v_created.id,
    'refund_issued',
    format('Issued refund of ₹%s for %s (%s)', p_amount, v_order.order_code, p_reason),
    jsonb_build_object(
      'order_id', v_order.id,
      'order_code', v_order.order_code,
      'customer_id', v_order.customer_id,
      'amount', p_amount,
      'reason', p_reason
    )
  );

  RETURN v_created;
END;
$$;

REVOKE ALL ON FUNCTION public.record_refund_atomic(uuid, numeric, date, text, text, uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_refund_atomic(uuid, numeric, date, text, text, uuid, text, text, text) TO authenticated;
