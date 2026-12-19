CREATE OR REPLACE FUNCTION public.submit_deposit_request(
  p_session_token text,
  p_plan_id integer,
  p_method text,
  p_reference text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_member uuid;
  v_plan record;
  v_inv uuid;
  v_dep uuid;
  v_ref text;
BEGIN
  SELECT a.id INTO v_member
  FROM public.member_sessions s
  JOIN public.member_accounts a ON a.id = s.member_id
  WHERE s.token_hash = encode(extensions.digest(p_session_token, 'sha256'), 'hex')
    AND s.expires_at > now()
    AND a.is_active = true;

  IF v_member IS NULL THEN
    RAISE EXCEPTION 'Please sign in again';
  END IF;

  SELECT * INTO v_plan
  FROM public.investment_plans
  WHERE id = p_plan_id AND status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This plan is not available';
  END IF;

  IF lower(btrim(coalesce(p_method, ''))) <> 'jazzcash' THEN
    RAISE EXCEPTION 'Only JazzCash Business is currently accepted for deposits';
  END IF;

  v_ref := btrim(coalesce(p_reference, ''));
  IF length(v_ref) < 6 THEN
    RAISE EXCEPTION 'Enter the transaction ID from your payment receipt';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.deposit_requests
    WHERE lower(reference_text) = lower(left(v_ref, 100))
      AND status <> 'rejected'
  ) THEN
    RAISE EXCEPTION 'This transaction ID has already been submitted';
  END IF;

  IF (
    SELECT count(*) FROM public.deposit_requests
    WHERE member_id = v_member AND status = 'pending_review'
  ) >= 5 THEN
    RAISE EXCEPTION 'You already have 5 requests waiting for review';
  END IF;

  INSERT INTO public.investment_cycles(member_id, principal_pkr, status, plan_id)
  VALUES (v_member, v_plan.amount_pkr, 'pending_review', v_plan.id)
  RETURNING id INTO v_inv;

  INSERT INTO public.deposit_requests(member_id, investment_id, amount_pkr, payment_method, reference_text, status)
  VALUES (v_member, v_inv, v_plan.amount_pkr, 'jazzcash', left(v_ref, 100), 'pending_review')
  RETURNING id INTO v_dep;

  RETURN jsonb_build_object(
    'request_id', v_dep,
    'investment_id', v_inv,
    'amount_pkr', v_plan.amount_pkr,
    'status', 'pending_review'
  );
END
$function$;
