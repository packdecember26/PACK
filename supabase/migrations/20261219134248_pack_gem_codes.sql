-- Promotional credits never write a Stripe receipt or enable instant construction.
CREATE TABLE pack_beta_private.gem_promo_codes (
 code_digest bytea PRIMARY KEY CHECK (octet_length(code_digest) = 32),
 gems integer NOT NULL CHECK (gems BETWEEN 1 AND 20000),
 starts_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz,
 max_claims integer CHECK (max_claims > 0),
 claim_count integer NOT NULL DEFAULT 0 CHECK (claim_count >= 0),
 enabled boolean NOT NULL DEFAULT true,
 CHECK (expires_at IS NULL OR expires_at > starts_at),
 CHECK (max_claims IS NULL OR claim_count <= max_claims)
);
CREATE TABLE pack_beta_private.gem_promo_claims (
 code_digest bytea REFERENCES pack_beta_private.gem_promo_codes(code_digest),
 uid uuid REFERENCES auth.users(id) ON DELETE CASCADE,
 gems integer NOT NULL CHECK (gems > 0),
 claimed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (code_digest, uid)
);
CREATE INDEX pack_gem_promo_claims_uid_idx ON pack_beta_private.gem_promo_claims(uid);
ALTER TABLE pack_beta_private.gem_promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_beta_private.gem_promo_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pack_beta_private.gem_promo_codes, pack_beta_private.gem_promo_claims FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.pack_redeem_gem_code(p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
 who uuid := auth.uid();
 normalized text;
 digest bytea;
 promo pack_beta_private.gem_promo_codes%ROWTYPE;
 wallet_balance integer;
BEGIN
 IF who IS NULL OR coalesce(auth.jwt()->>'is_anonymous','false') <> 'false'
 OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = who AND email_confirmed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Sign in to redeem a Gem Code' USING ERRCODE = '42501'; END IF;
 IF p_code IS NULL OR octet_length(p_code) > 128 THEN RETURN jsonb_build_object('status','unavailable'); END IF;
 normalized := upper(btrim(p_code) COLLATE "C");
 IF normalized !~ '^[A-Z0-9-]{8,48}$' THEN RETURN jsonb_build_object('status','unavailable'); END IF;

 digest := sha256(convert_to(normalized,'UTF8'));
 SELECT * INTO promo FROM pack_beta_private.gem_promo_codes WHERE code_digest = digest FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','unavailable'); END IF;
 IF EXISTS (SELECT 1 FROM pack_beta_private.gem_promo_claims WHERE code_digest = digest AND uid = who)
 THEN
  SELECT balance INTO wallet_balance FROM pack_beta_private.gem_wallet WHERE uid = who;
  RETURN jsonb_build_object('status','already_redeemed','balance',coalesce(wallet_balance,0));
 END IF;
 IF NOT promo.enabled OR promo.starts_at > clock_timestamp() OR promo.expires_at <= clock_timestamp()
 OR promo.claim_count >= promo.max_claims
 THEN RETURN jsonb_build_object('status','unavailable'); END IF;

 INSERT INTO pack_beta_private.gem_promo_claims(code_digest,uid,gems) VALUES (digest,who,promo.gems);
 UPDATE pack_beta_private.gem_promo_codes SET claim_count = claim_count + 1 WHERE code_digest = digest;
 INSERT INTO pack_beta_private.gem_wallet AS w(uid,balance) VALUES (who,promo.gems)
 ON CONFLICT (uid) DO UPDATE SET balance = w.balance + excluded.balance
 RETURNING balance INTO wallet_balance;
 RETURN jsonb_build_object('status','redeemed','gems',promo.gems,'balance',wallet_balance);
END $$;
REVOKE ALL ON FUNCTION public.pack_redeem_gem_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pack_redeem_gem_code(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
