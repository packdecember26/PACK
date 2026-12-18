set local lock_timeout='4s';
alter table pack_ladder_private.matches drop constraint matches_lineup_shape, drop constraint matches_gods_check;
alter table pack_ladder_private.matches
 add constraint matches_gods_check check (
   case when loadout_version>=17 and result is not null then cardinality(gods)=0
        else cardinality(gods) between 1 and 3 end
 ),
 add constraint matches_lineup_shape check (
   case when loadout_version>=17 and result is not null then
     loadout_version<=17 and lineup is null and gear is null and seed=0
   else
     (loadout_version is null or loadout_version between 0 and 17) and
     ((lineup is null and (loadout_version is null or loadout_version<4)) or
      (loadout_version between 4 and 17 and lineup is not null and jsonb_typeof(lineup)='array'
       and jsonb_array_length(lineup)=cardinality(gods) and octet_length(lineup::text)<=1024))
   end
 );

create function pack_ladder_private.discard_settled_ranked_snapshot()
returns trigger language plpgsql set search_path to '' as $$
begin
 if new.loadout_version>=17 and new.result is not null then
   new.seed:=0; new.gods:='{}'::text[]; new.gear:=null; new.lineup:=null;
 end if;
 return new;
end $$;
revoke all on function pack_ladder_private.discard_settled_ranked_snapshot() from public, anon, authenticated;
create trigger discard_settled_ranked_snapshot before insert or update
 on pack_ladder_private.matches for each row execute function pack_ladder_private.discard_settled_ranked_snapshot();

CREATE OR REPLACE FUNCTION public.pack_ladder_begin_snapshot_match(p_user uuid, p_request uuid, p_seed bigint, p_gods text[], p_gear jsonb, p_lineup jsonb, p_version smallint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare prior pack_ladder_private.matches; result jsonb;
begin
  perform 1 from pack_ladder_private.commanders as c where c.user_id=p_user for update;
  select * into prior from pack_ladder_private.matches as m where m.user_id=p_user and m.request_id=p_request;
  if not found and p_version<7 then
    return pg_catalog.jsonb_build_object('upgradeRequired',true);
  end if;
  if found and prior.loadout_version>=17 and prior.result is not null then
    return case when prior.loadout_version=p_version
      then pg_catalog.jsonb_build_object('result',prior.result,'receiptOnly',true)
      else pg_catalog.jsonb_build_object('incompatible',true) end;
  end if;
  if found and ((prior.loadout_version is not null and prior.loadout_version<>p_version)
       or ((prior.lineup is not null) is distinct from (p_version>=4))) then
    return pg_catalog.jsonb_build_object('incompatible',true);
  end if;
  result:=pack_ladder_private.begin_match(p_user,p_request,p_seed,p_gods);
  if not(result ? 'gods') then return result; end if;
  if prior.request_id is null then
    update pack_ladder_private.matches as m set gear=p_gear,lineup=p_lineup,loadout_version=p_version
       where m.user_id=p_user and m.request_id=p_request;
  else
    p_gear:=prior.gear;
    p_lineup:=prior.lineup;
  end if;
  return result || pg_catalog.jsonb_build_object('gear',p_gear,'lineup',p_lineup);
end $function$;

-- Return a one-time presentation flag atomically with the existing receipt.
create function public.pack_ladder_finish_match_once(p_user uuid,p_request uuid,p_result jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare was_settled boolean; result jsonb;
begin
 perform 1 from pack_ladder_private.commanders where user_id=p_user for update;
 select m.result is not null into was_settled from pack_ladder_private.matches m
  where m.user_id=p_user and m.request_id=p_request for update;
 result:=pack_ladder_private.finish_match(p_user,p_request,p_result);
 return jsonb_build_object('result',result,'receiptOnly',coalesce(was_settled,false));
end $$;
revoke all on function public.pack_ladder_finish_match_once(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.pack_ladder_finish_match_once(uuid,uuid,jsonb) to service_role;

