-- Existing credit receipts are written only after verified live fulfillment,
-- once per Stripe session. Use that first timestamp without changing payments.
CREATE INDEX IF NOT EXISTS pack_gem_credit_owner_recorded_at_idx
 ON pack_beta_private.gem_credit (uid, recorded_at DESC);

CREATE OR REPLACE FUNCTION public.pack_instant_construction_status()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path=''
AS $$
 SELECT jsonb_build_object(
  'server_now_ms', floor(extract(epoch FROM statement_timestamp()) * 1000)::bigint,
  'latest_paid_ms', (
   SELECT floor(extract(epoch FROM receipt.recorded_at) * 1000)::bigint
   FROM pack_beta_private.gem_credit AS receipt
   WHERE receipt.uid = (SELECT auth.uid())
     AND receipt.session_id LIKE 'cs\_live\_%'
   ORDER BY receipt.recorded_at DESC
   LIMIT 1
  )
 )
$$;
REVOKE ALL ON FUNCTION public.pack_instant_construction_status() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pack_instant_construction_status() TO authenticated;
NOTIFY pgrst, 'reload schema';
