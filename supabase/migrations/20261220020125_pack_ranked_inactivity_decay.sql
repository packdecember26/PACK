-- Compute standings at read time, and settle matches from that same rating.
-- This applies while offline without a periodic job or a client-controlled clock.
set local lock_timeout = '4s';
alter table pack_ladder_private.commanders add column rank_activity_at timestamptz;
-- Existing placed players start with a full grace day. Placements have no rank yet.
update pack_ladder_private.commanders set rank_activity_at = pg_catalog.statement_timestamp()
 where placement_wins + placement_losses = 10;

create function pack_ladder_private.inactivity_elo(p_elo integer,p_activity timestamptz,p_as_of timestamptz)
returns integer language sql immutable set search_path to '' as $$
 select case when p_activity is null or p_as_of < p_activity + interval '24 hours'
   then p_elo
   else (array[0,500,800,1100,1400,1700,2000,2400,2800,3200,3800])[greatest(1,
    (select count(*)::int from pg_catalog.unnest(array[0,500,800,1100,1400,1700,2000,2400,2800,3200,3800]) as threshold(elo)
       where threshold.elo <= p_elo)
     - least(10,floor(extract(epoch from p_as_of-p_activity)/86400))::int)]
   end
$$;
revoke all on function pack_ladder_private.inactivity_elo(integer,timestamptz,timestamptz)
 from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION pack_ladder_private.profile(p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); c pack_ladder_private.commanders;
begin
 if u is null or not exists(select 1 from auth.users x where x.id=u and x.email_confirmed_at is not null) then
   raise exception using errcode='42501',message='Verify your email before joining the PACK ladder';
 end if;
 if p_name is not null then
   p_name:=pg_catalog.btrim(p_name);
   if p_name collate "C" !~ '^[A-Za-z][A-Za-z0-9_-]{2,19}$'
      or pg_catalog.lower(p_name) in ('admin','pack','moderator','anonymous') then
    raise exception using errcode='22023',message='Choose a different commander name';
   end if;
   insert into pack_ladder_private.commanders as p(user_id,commander_name)
    values(u,p_name) on conflict(user_id) do nothing returning p.* into c;
   if not found then
     select * into c from pack_ladder_private.commanders p where p.user_id=u;
     if c.commander_name is distinct from p_name then
       raise exception using errcode='22023',message='Commander renames cost 200 Gems. Update PACK to change your name.';
     end if;
   end if;
 else
   select * into c from pack_ladder_private.commanders p where p.user_id=u;
   if not found then return null; end if;
 end if;
 return pg_catalog.jsonb_build_object('name',c.commander_name,'elo',pack_ladder_private.inactivity_elo(c.elo,c.rank_activity_at,pg_catalog.statement_timestamp()),'wins',c.wins,'losses',c.losses,'portrait',c.portrait,'placement',pack_ladder_private.placement_status(c.placement_wins,c.placement_losses));
end $function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.set_portrait(p_portrait text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  u uuid := auth.uid();
  c pack_ladder_private.commanders;
begin
  if u is null or not exists (
    select 1 from auth.users x
    where x.id=u and x.email_confirmed_at is not null
      and not x.is_anonymous
  ) then
    raise exception using errcode='42501', message='Verify your email before setting a PACK portrait';
  end if;
  update pack_ladder_private.commanders
    set portrait=p_portrait
    where user_id=u
    returning * into c;
  if not found then
    raise exception using errcode='42501', message='Create a commander before setting a PACK portrait';
  end if;
  return pg_catalog.jsonb_build_object('name',c.commander_name,'elo',pack_ladder_private.inactivity_elo(c.elo,c.rank_activity_at,pg_catalog.statement_timestamp()),
    'wins',c.wins,'losses',c.losses,'portrait',c.portrait,'placement',pack_ladder_private.placement_status(c.placement_wins,c.placement_losses));
end;
$function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.board(p_page integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); n integer:=greatest(0,least(coalesce(p_page,0),1000000));
 total bigint; found_rows jsonb;
begin
 if u is null or not exists(select 1 from pack_ladder_private.commanders c where c.user_id=u) then
  raise exception using errcode='42501',message='Sign in to view the PACK leaderboard';
 end if;
 select count(*) into total from pack_ladder_private.commanders;
 n:=least(n,greatest(0,(total-1)/20));
 select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('place',q.place,'name',q.commander_name,
   'elo',q.effective_elo,'wins',q.wins,'losses',q.losses,'you',q.user_id=u,'portrait',q.portrait,'strongest_fate',strongest.card->>'name',
   'strongest_rarity',pg_catalog.array_position(array['Common','Uncommon','Rare','Epic','Legendary','Mythic','Celestial','Eternal','Infinite'],strongest.card->>'rarity')-1,
   'placement',pack_ladder_private.placement_status(q.placement_wins,q.placement_losses)) order by q.sort_place),'[]'::jsonb)
 into found_rows from (
  select c.*, r.effective_elo,
   (case when c.placement_wins+c.placement_losses=10 then row_number() over (order by sort_spec) else 0 end) as place,
   row_number() over (order by sort_spec) as sort_place
   from pack_ladder_private.commanders c
   cross join lateral (select pack_ladder_private.inactivity_elo(c.elo,c.rank_activity_at,pg_catalog.statement_timestamp()) as effective_elo offset 0) r
   cross join lateral (select row(c.placement_wins+c.placement_losses<10,-r.effective_elo,-c.wins,c.created_at,c.user_id) sort_spec) s
   order by sort_spec
   limit 20 offset n*20
 ) q left join pack_beta_private.saves saved on saved.user_id=q.user_id
 left join lateral (select pack_ladder_private.public_god_fates(saved.state,false)->0 as card offset 0) strongest on true;
 return pg_catalog.jsonb_build_object('page',n,'total',total,'rows',found_rows);
end $function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.begin_match(p_user uuid, p_request uuid, p_seed bigint, p_gods text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c pack_ladder_private.commanders; m pack_ladder_private.matches; latest_settled boolean; begun_at timestamptz; effective_elo integer;
begin
 select * into c from pack_ladder_private.commanders p where p.user_id=p_user for update;
 if not found then raise exception using errcode='42501',message='Create a commander profile to play Online Ranked'; end if;
 select * into m from pack_ladder_private.matches x where x.user_id=p_user and x.request_id=p_request;
 if found and m.season<>2 then return pg_catalog.jsonb_build_object('result',pg_catalog.jsonb_build_object('stale',true)); end if;
 if not found then
  begun_at:=clock_timestamp();
  if c.last_match_at>begun_at-interval '3 seconds' then return pg_catalog.jsonb_build_object('wait',true); end if;
  if c.last_match_at>begun_at-interval '8 seconds' then
   select x.result is not null and x.season=2 into latest_settled from pack_ladder_private.matches x
   where x.user_id=p_user order by x.created_at desc, x.request_id desc limit 1;
   if latest_settled is distinct from true then return pg_catalog.jsonb_build_object('wait',true); end if;
  end if;
  effective_elo:=pack_ladder_private.inactivity_elo(c.elo,c.rank_activity_at,begun_at);
  update pack_ladder_private.commanders set last_match_at=begun_at where user_id=p_user;
  insert into pack_ladder_private.matches(user_id,request_id,seed,start_elo,start_wins,start_losses,gods,created_at)
  values(p_user,p_request,p_seed,effective_elo,c.wins,c.losses,p_gods,begun_at) returning * into m;
 end if;
 return pg_catalog.jsonb_build_object('seed',m.seed,'gods',m.gods,'elo',m.start_elo,'wins',m.start_wins,'losses',m.start_losses,'result',m.result);
end $function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.finish_match(p_user uuid, p_request uuid, p_result jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c pack_ladder_private.commanders; m pack_ladder_private.matches; rating integer; pw integer; pl integer; won boolean; placement jsonb; effective_elo integer; finished_at timestamptz;
begin
 select * into c from pack_ladder_private.commanders p where p.user_id=p_user for update;
 if not found then raise exception using errcode='42501',message='No commander'; end if;
 select * into m from pack_ladder_private.matches x where x.user_id=p_user and x.request_id=p_request for update;
 if not found then raise exception using errcode='22023',message='No queued match'; end if;
 if m.season<>2 then return pg_catalog.jsonb_build_object('stale',true); end if;
 if m.result is not null then return m.result; end if;
 -- Receipts above never touch the activity clock. A match started across
 -- a decay boundary is stale and must be recalculated from the new rating.
 finished_at:=pg_catalog.clock_timestamp();
 effective_elo:=pack_ladder_private.inactivity_elo(c.elo,c.rank_activity_at,finished_at);
 if (effective_elo,c.wins,c.losses)<>(m.start_elo,m.start_wins,m.start_losses) then
  return pg_catalog.jsonb_build_object('stale',true);
 end if;
 rating:=(p_result->'record'->>'elo')::integer;
 if rating is null or abs(rating-effective_elo)>48 or jsonb_typeof(p_result->'won') is distinct from 'boolean' then
  raise exception using errcode='22023',message='Invalid ranked result';
 end if;
 won:=(p_result->>'won')::boolean;
 pw:=c.placement_wins; pl:=c.placement_losses;
 if pw+pl<10 then
  if won then pw:=pw+1; else pl:=pl+1; end if;
  rating:=pack_ladder_private.placement_floor(pw,pl);
  placement:=pack_ladder_private.placement_status(pw,pl);
  p_result:=p_result || pg_catalog.jsonb_build_object(
   'record',pg_catalog.jsonb_build_object('elo',rating,
       'wins',c.wins+won::integer,'losses',c.losses+(not won)::integer),
   'ranked',(p_result->'ranked') || pg_catalog.jsonb_build_object(
       'before',effective_elo,'after',rating,'delta',rating-effective_elo,'rankBefore','Unranked',
       'rankAfter',case when pw+pl=10 then placement->>'projected' else 'Unranked' end));
 else
  placement:=pack_ladder_private.placement_status(pw,pl);
 end if;
 p_result:=p_result || pg_catalog.jsonb_build_object('placement',placement);
 update pack_ladder_private.commanders set elo=rating,wins=wins+won::integer,
 losses=losses+(not won)::integer,placement_wins=pw,placement_losses=pl,
 rank_activity_at=case when pw+pl=10 then finished_at end
 where user_id=p_user;
 update pack_ladder_private.matches set result=p_result where user_id=p_user and request_id=p_request;
 return p_result;
end $function$;
