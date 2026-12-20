begin;
create table pack_beta_private.charter_test_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  request_id uuid,
  draft_hash bytea,
  committed_revision integer,
  paid_cost integer,
  granted_card jsonb,
  was_bonus boolean
);
alter table pack_beta_private.charter_test_grants enable row level security;
revoke all on pack_beta_private.charter_test_grants from public, anon, authenticated;

create function public.pack_charter_test_pending() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists(select from pack_beta_private.charter_test_grants
    where user_id = auth.uid() and request_id is null);
$$;

create function public.pack_charter_test_open(
  p_expected_revision integer, p_state jsonb, p_request_id text, p_cost integer
) returns jsonb language plpgsql security definer set search_path = ''
as $$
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
$$;
revoke all on function public.pack_charter_test_pending() from public, anon;
revoke all on function public.pack_charter_test_open(integer,jsonb,text,integer) from public, anon;
grant execute on function public.pack_charter_test_pending() to authenticated;
grant execute on function public.pack_charter_test_open(integer,jsonb,text,integer) to authenticated;
commit;
