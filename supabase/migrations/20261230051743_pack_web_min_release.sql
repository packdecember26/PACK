-- Require a current web release before committing any account progress or pack purchase.
-- Native clients, service calls, and user identities remain unchanged. Existing grants are preserved.
CREATE OR REPLACE FUNCTION public.pack_write_save(p_expected_revision integer, p_state jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if (case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'origin' = 'https://packdecember26.github.io' then case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' ~ '^pack-web/[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$' then string_to_array(substring(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' from 10),'.')::integer[] < array[0,1,217] else true end else false end) then raise exception 'PACK update required. Refresh PACK to continue.' using errcode='P0001',detail='PACK_WEB_CLIENT_OUTDATED'; end if;
 return pack_beta_private.write_save(p_expected_revision,p_state);
end;
$function$;

CREATE OR REPLACE FUNCTION public.pack_gem_write_save(p_expected_revision integer, p_state jsonb, p_request_id text, p_cost integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE who uuid:=auth.uid(); req uuid:=p_request_id::uuid; cash integer; rev integer; proof bytea; prior pack_beta_private.gem_spend%rowtype;
BEGIN
 IF (case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'origin' = 'https://packdecember26.github.io' then case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' ~ '^pack-web/[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$' then string_to_array(substring(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' from 10),'.')::integer[] < array[0,1,217] else true end else false end) THEN RETURN jsonb_build_object('ok',false,'reason','conflict','message','PACK update required. Refresh PACK to continue.'); END IF;
 IF who IS NULL OR NOT EXISTS(SELECT FROM auth.users WHERE id=who AND email_confirmed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Sign in to use paid Gems' USING ERRCODE='42501'; END IF;
 IF p_expected_revision IS NULL OR p_expected_revision<0 OR p_state IS NULL OR jsonb_typeof(p_state)<>'object' OR
    p_state='{}'::jsonb OR octet_length(p_state::text)>2097152 OR req IS NULL OR p_cost IS NULL OR p_cost NOT BETWEEN 1 AND 49995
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
END $function$;

CREATE OR REPLACE FUNCTION public.pack_charter_test_open(p_expected_revision integer, p_state jsonb, p_request_id text, p_cost integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  who uuid := auth.uid();
  grant_row pack_beta_private.charter_test_grants%rowtype;
  prior pack_beta_private.saves%rowtype;
  req uuid;
  proof bytea;
  old_opened bigint;
  old_seq bigint;
  pack_count bigint;
  first_pos integer;
  item_pos bigint;
  old_cards jsonb;
  new_cards jsonb;
  card_row jsonb;
  is_bonus boolean;
  outcome jsonb;
begin
  if (case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'origin' = 'https://packdecember26.github.io' then case when coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' ~ '^pack-web/[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$' then string_to_array(substring(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info' from 10),'.')::integer[] < array[0,1,217] else true end else false end) then return jsonb_build_object('ok',false,'reason','conflict','message','PACK update required. Refresh PACK to continue.'); end if;
  if who is null then raise exception 'Sign in to PACK' using errcode = '42501'; end if;
  select * into grant_row from pack_beta_private.charter_test_grants where user_id = who for update;
  if not found then return jsonb_build_object('ok',false,'reason','not_pending'); end if;
  if p_expected_revision is null or p_expected_revision < 1
    or p_request_id is null or p_cost is null or p_cost not between 0 and 49995
    or jsonb_typeof(p_state) is distinct from 'object' or octet_length(p_state::text)>2097152
  then raise exception 'Invalid Charter opening' using errcode = '22023'; end if;
  req := p_request_id::uuid;
  proof := sha256(convert_to(p_state::text,'UTF8'));
  select * into prior from pack_beta_private.saves where user_id = who;
  if grant_row.request_id is not null then
    if grant_row.request_id = req and grant_row.draft_hash = proof
      and grant_row.paid_cost = p_cost and grant_row.committed_revision = p_expected_revision + 1
      and prior.revision = grant_row.committed_revision
    then return jsonb_build_object('ok',true,'revision',grant_row.committed_revision,
      'card',grant_row.granted_card,'bonus',grant_row.was_bonus,'balance',public.pack_gem_balance()); end if;
    return jsonb_build_object('ok',false,'reason','not_pending');
  end if;
  if prior.revision is distinct from p_expected_revision then
    return jsonb_build_object('ok',false,'reason','conflict','revision',coalesce(prior.revision,0));
  end if;
  old_opened := coalesce((prior.state#>>'{fleet,opened}')::bigint,0);
  old_seq := coalesce((prior.state#>>'{fleet,seq}')::bigint,0);
  old_cards := coalesce(prior.state#>'{fleet,items}','[]'::jsonb);
  new_cards := p_state#>'{fleet,items}';
  pack_count := (p_state#>>'{fleet,opened}')::bigint - old_opened;
  if pack_count is null or pack_count not between 1 and 9999 or p_cost > 5*pack_count
    or old_seq not between 0 and 9007199254740990-2*pack_count
    or (p_state#>>'{fleet,seq}')::bigint is distinct from old_seq+2*pack_count
    or jsonb_typeof(new_cards) is distinct from 'array'
    or jsonb_typeof(old_cards) is distinct from 'array'
    or jsonb_array_length(new_cards) <> jsonb_array_length(old_cards)+2*pack_count
    or exists(select from jsonb_array_elements(old_cards) with ordinality as r(val,n)
      where r.val is distinct from new_cards->((r.n-1)::integer))
    or exists(select from jsonb_array_elements(new_cards) with ordinality as r(val,n)
      where r.n>jsonb_array_length(old_cards)
        and (r.val->>'id')::bigint is distinct from old_seq+r.n-jsonb_array_length(old_cards))
  then raise exception 'Invalid Charter pack progression' using errcode='22023'; end if;
  is_bonus := old_opened = 0;
  first_pos := jsonb_array_length(old_cards);
  item_pos := first_pos+1;
  card_row := jsonb_build_object('key','railvow','id',old_seq+2*pack_count+1);
  if is_bonus then
    p_state := jsonb_set(jsonb_set(p_state,'{fleet,items}',new_cards||jsonb_build_array(card_row)),
                        '{fleet,seq}',to_jsonb(old_seq+2*pack_count+1));
  else
    -- Preserve a natural Vowrail and, for any natural crew pull, its normal bonuses.
    if (new_cards->first_pos->>'key')='railvow' then item_pos:=first_pos; end if;
    card_row := (new_cards->(item_pos::integer)) || jsonb_build_object('key','railvow');
    p_state := jsonb_set(p_state,array['fleet','items',item_pos::text],card_row);
  end if;
  if p_cost > 0 then
    outcome := public.pack_gem_write_save(p_expected_revision,p_state,p_request_id,p_cost);
  else
    outcome := public.pack_write_save(p_expected_revision,p_state);
  end if;
  if outcome->>'ok' is distinct from 'true' then
    return outcome || jsonb_build_object('reason',coalesce(outcome->>'reason','conflict'));
  end if;
  update pack_beta_private.charter_test_grants set
    request_id=req,draft_hash=proof,committed_revision=(outcome->>'revision')::integer,
    paid_cost=p_cost,granted_card=card_row,was_bonus=is_bonus where user_id=who;
  return outcome || jsonb_build_object('card',card_row,'bonus',is_bonus);
end;
$function$;
