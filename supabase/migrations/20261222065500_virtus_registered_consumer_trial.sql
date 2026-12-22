-- Opt-in migration. Apply only after separate review to the intended environment.
-- Existing profiles and billing rows are not backfilled or rewritten.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS registered_trial_activated_at timestamptz;
CREATE TABLE IF NOT EXISTS public.virtus_registered_trial_guest_claims (
  guest_id uuid PRIMARY KEY,
  account_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  claimed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.virtus_registered_trial_guest_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.virtus_registered_trial_guest_claims FROM public, anon, authenticated, service_role;
GRANT SELECT ON public.virtus_registered_trial_guest_claims TO service_role;

CREATE OR REPLACE FUNCTION public.virtus_activate_registered_trial(
  p_user_id uuid, p_guest_id uuid, p_rollout_cutoff timestamptz
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user record;
  v_profile public.profiles%ROWTYPE;
  v_guest public.guest_access%ROWTYPE;
  v_now timestamptz := now();
  v_start timestamptz;
  v_end timestamptz;
  v_claim_account uuid;
BEGIN
  IF p_user_id IS NULL OR p_rollout_cutoff IS NULL OR p_rollout_cutoff > v_now THEN
    RETURN 'ineligible';
  END IF;
  SELECT id, created_at, email_confirmed_at INTO v_user FROM auth.users WHERE id = p_user_id;
  IF NOT FOUND OR v_user.email_confirmed_at IS NULL OR v_user.created_at IS NULL
     OR v_user.created_at < p_rollout_cutoff THEN
    RETURN 'ineligible';
  END IF;
  INSERT INTO public.profiles(id, plan, plan_status)
  VALUES (p_user_id, 'free', 'active')
  ON CONFLICT (id) DO NOTHING;
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF v_profile.plan IS DISTINCT FROM 'free' OR v_profile.plan_status IS DISTINCT FROM 'active'
     OR v_profile.billing_managed
     OR EXISTS (SELECT 1 FROM public.virtus_billing_entitlements WHERE user_id = p_user_id)
     OR v_profile.trial_started_at IS NOT NULL OR v_profile.trial_ends_at IS NOT NULL THEN
    RETURN 'unchanged';
  END IF;

  v_start := v_now;
  v_end := v_now + interval '72 hours';
  IF p_guest_id IS NOT NULL THEN
    -- A browser guest trial may belong to only one registered account.
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_guest_id::text, 0));
    SELECT account_id INTO v_claim_account FROM public.virtus_registered_trial_guest_claims
      WHERE guest_id = p_guest_id;
    SELECT * INTO v_guest FROM public.guest_access
      WHERE guest_id::text = p_guest_id::text FOR UPDATE;
    IF v_claim_account IS NOT NULL OR NOT FOUND OR v_guest.plan IS DISTINCT FROM 'trial_guest'
       OR v_guest.trial_started_at IS NULL OR v_guest.trial_ends_at IS NULL THEN
      -- A previously claimed or missing legacy guest record is not a second trial.
      v_end := v_now;
    ELSE
      v_start := LEAST(v_guest.trial_started_at, v_now);
      v_end := LEAST(v_guest.trial_ends_at, v_start + interval '72 hours');
      IF v_guest.plan_status = 'expired' THEN
        v_end := LEAST(v_end, v_now);
      END IF;
      INSERT INTO public.virtus_registered_trial_guest_claims(guest_id, account_id)
      VALUES (p_guest_id, p_user_id);
      -- Keep the device marker and original dates; the anonymous tab cannot reuse it.
      UPDATE public.guest_access SET plan_status = 'expired'
        WHERE guest_id::text = p_guest_id::text;
    END IF;
  END IF;

  UPDATE public.profiles SET trial_started_at = v_start, trial_ends_at = v_end,
    registered_trial_activated_at = v_now WHERE id = p_user_id;
  RETURN CASE WHEN v_end > v_now THEN 'active' ELSE 'expired' END;
END
$$;
REVOKE ALL ON FUNCTION public.virtus_activate_registered_trial(uuid,uuid,timestamptz) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.virtus_activate_registered_trial(uuid,uuid,timestamptz) TO service_role;
