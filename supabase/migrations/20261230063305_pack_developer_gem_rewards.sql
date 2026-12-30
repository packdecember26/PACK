-- Developer-issued bonus Gems are independent of paid checkout receipts.
CREATE TABLE pack_beta_private.developer_gem_grants (
 grant_key text NOT NULL,
 uid uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 gems integer NOT NULL CHECK (gems BETWEEN 1 AND 20000),
 granted_at timestamptz NOT NULL DEFAULT now(),
 shown_at timestamptz,
 PRIMARY KEY (grant_key, uid)
);
ALTER TABLE pack_beta_private.developer_gem_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pack_beta_private.developer_gem_grants FROM PUBLIC, anon, authenticated;
CREATE INDEX developer_gem_grants_pending_uid ON pack_beta_private.developer_gem_grants(uid,granted_at) WHERE shown_at IS NULL;
CREATE FUNCTION public.pack_take_developer_gem_reward() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE who uuid:=auth.uid(); reward pack_beta_private.developer_gem_grants%rowtype; balance integer;
BEGIN
 IF who IS NULL OR coalesce(auth.jwt()->>'is_anonymous','false') <> 'false'
 OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id=who AND email_confirmed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Sign in to receive a developer reward' USING ERRCODE='42501'; END IF;
 SELECT * INTO reward FROM pack_beta_private.developer_gem_grants
 WHERE uid=who AND shown_at IS NULL ORDER BY granted_at,grant_key LIMIT 1 FOR UPDATE SKIP LOCKED;
 IF NOT FOUND THEN RETURN NULL; END IF;
 UPDATE pack_beta_private.developer_gem_grants SET shown_at=clock_timestamp()
 WHERE uid=who AND grant_key=reward.grant_key AND shown_at IS NULL;
 IF NOT FOUND THEN RETURN NULL; END IF;
 SELECT w.balance INTO balance FROM pack_beta_private.gem_wallet w WHERE w.uid=who;
 RETURN jsonb_build_object('gems',reward.gems,'balance',coalesce(balance,0));
END $$;
REVOKE ALL ON FUNCTION public.pack_take_developer_gem_reward() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.pack_take_developer_gem_reward() TO authenticated;
NOTIFY pgrst,'reload schema';
