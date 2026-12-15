CREATE TABLE pack_beta_private.gem_wallet (
 uid uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 balance integer NOT NULL DEFAULT 0 CHECK(balance>=0)
);
CREATE TABLE pack_beta_private.gem_credit (
 session_id text PRIMARY KEY, uid uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 bundle integer NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE pack_beta_private.gem_spend (
 uid uuid REFERENCES auth.users(id) ON DELETE CASCADE, request_id uuid,
 revision integer NOT NULL, cost integer NOT NULL, fingerprint bytea NOT NULL,
 PRIMARY KEY(uid,request_id)
);
ALTER TABLE pack_beta_private.gem_wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_beta_private.gem_credit ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_beta_private.gem_spend ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pack_beta_private.gem_wallet,pack_beta_private.gem_credit,pack_beta_private.gem_spend FROM public,anon,authenticated;

CREATE FUNCTION public.pack_gem_balance() RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce((SELECT balance FROM pack_beta_private.gem_wallet WHERE uid=auth.uid()),0)
$$;

CREATE FUNCTION public.pack_gem_credit(p_uid uuid,p_session_id text,p_bundle integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer;
BEGIN
 IF p_uid IS NULL OR p_session_id IS NULL OR length(p_session_id)>255 OR
    p_session_id !~ '^cs_live_[A-Za-z0-9]+$' OR p_bundle IS NULL OR p_bundle NOT IN (100,600,1300,3750,8500,20000)
 THEN RAISE EXCEPTION 'Invalid PACK checkout' USING ERRCODE='22023'; END IF;
 INSERT INTO pack_beta_private.gem_credit(session_id,uid,bundle) VALUES(p_session_id,p_uid,p_bundle)
 ON CONFLICT(session_id) DO NOTHING;
 IF FOUND THEN
  INSERT INTO pack_beta_private.gem_wallet AS w(uid,balance) VALUES(p_uid,p_bundle)
  ON CONFLICT(uid) DO UPDATE SET balance=w.balance+excluded.balance RETURNING balance INTO n;
 ELSE
  IF NOT EXISTS(SELECT FROM pack_beta_private.gem_credit WHERE session_id=p_session_id AND uid=p_uid AND bundle=p_bundle)
  THEN RAISE EXCEPTION 'PACK checkout receipt mismatch' USING ERRCODE='22023'; END IF;
  SELECT balance INTO n FROM pack_beta_private.gem_wallet WHERE uid=p_uid;
 END IF;
 RETURN coalesce(n,0);
END $$;

CREATE FUNCTION public.pack_gem_write_save(p_expected_revision integer,p_state jsonb,p_request_id text,p_cost integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE who uuid:=auth.uid(); req uuid:=p_request_id::uuid; cash integer; rev integer; proof bytea; prior pack_beta_private.gem_spend%rowtype;
BEGIN
 IF who IS NULL OR NOT EXISTS(SELECT FROM auth.users WHERE id=who AND email_confirmed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Sign in to use paid Gems' USING ERRCODE='42501'; END IF;
 IF p_expected_revision IS NULL OR p_expected_revision<0 OR p_state IS NULL OR jsonb_typeof(p_state)<>'object' OR
    p_state='{}'::jsonb OR octet_length(p_state::text)>262144 OR req IS NULL OR p_cost IS NULL OR p_cost NOT BETWEEN 1 AND 1000
 THEN RAISE EXCEPTION 'Invalid PACK purchase' USING ERRCODE='22023'; END IF;
 proof:=sha256(convert_to(p_state::text,'UTF8'));
 SELECT balance INTO cash FROM pack_beta_private.gem_wallet WHERE uid=who FOR UPDATE;
 cash:=coalesce(cash,0);
 SELECT * INTO prior FROM pack_beta_private.gem_spend WHERE uid=who AND request_id=req;
 IF FOUND THEN
   IF prior.revision<>p_expected_revision+1 OR prior.fingerprint<>proof OR prior.cost<>p_cost
   THEN RAISE EXCEPTION 'PACK request ID already used' USING ERRCODE='22023'; END IF;
   RETURN jsonb_build_object('ok',true,'revision',prior.revision,'balance',cash);
 END IF;
 IF cash<p_cost THEN RETURN jsonb_build_object('ok',false,'reason','insufficient','revision',p_expected_revision,'balance',cash); END IF;
 IF p_expected_revision=0 THEN
   INSERT INTO pack_beta_private.saves(user_id,revision,state) VALUES(who,1,p_state)
   ON CONFLICT(user_id) DO NOTHING RETURNING revision INTO rev;
 ELSE
   UPDATE pack_beta_private.saves SET revision=revision+1,state=p_state,updated_at=now()
   WHERE user_id=who AND revision=p_expected_revision RETURNING revision INTO rev;
 END IF;
 IF rev IS NULL THEN
   SELECT revision INTO rev FROM pack_beta_private.saves WHERE user_id=who;
   RETURN jsonb_build_object('ok',false,'reason','conflict','revision',coalesce(rev,0),'balance',cash);
 END IF;
 UPDATE pack_beta_private.gem_wallet SET balance=balance-p_cost WHERE uid=who RETURNING balance INTO cash;
 INSERT INTO pack_beta_private.gem_spend VALUES(who,req,rev,p_cost,proof);
 RETURN jsonb_build_object('ok',true,'revision',rev,'balance',cash);
END $$;
REVOKE ALL ON FUNCTION public.pack_gem_balance(),public.pack_gem_credit(uuid,text,integer),public.pack_gem_write_save(integer,jsonb,text,integer) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.pack_gem_balance(),public.pack_gem_write_save(integer,jsonb,text,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pack_gem_credit(uuid,text,integer) TO service_role;
NOTIFY pgrst,'reload schema';
