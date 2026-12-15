lock table pack_ladder_private.commanders in access exclusive mode;
lock table pack_ladder_private.matches in access exclusive mode;

create table pack_ladder_private.season_one_standings_archive (
 user_id uuid primary key references auth.users(id) on delete cascade,
 elo integer not null, wins bigint not null, losses bigint not null, place bigint not null,
 last_match_at timestamptz, archived_at timestamptz not null default now()
);
alter table pack_ladder_private.season_one_standings_archive enable row level security;
revoke all on pack_ladder_private.season_one_standings_archive from public, anon, authenticated;
insert into pack_ladder_private.season_one_standings_archive(user_id,elo,wins,losses,place,last_match_at)
select user_id,elo,wins,losses,row_number() over(order by elo desc,wins desc,created_at,user_id),last_match_at
from pack_ladder_private.commanders;

alter table pack_ladder_private.matches add column season smallint not null default 1 check (season in (1,2));
alter table pack_ladder_private.matches alter column season set default 2;

alter table pack_ladder_private.commanders
 add column placement_wins smallint not null default 0,
 add column placement_losses smallint not null default 0,
 add constraint valid_placements check (placement_wins>=0 and placement_losses>=0 and placement_wins+placement_losses<=10),
 alter column elo set default 1100;
update pack_ladder_private.commanders set elo=1100,wins=0,losses=0,last_match_at=null;

create function pack_ladder_private.placement_floor(w integer,l integer) returns integer
 language sql immutable set search_path to '' as $$
 select (array[0,500,800,1100,1400,1700,2000,2400,2800,3200,3800])[greatest(0,least(10,3+w-l))+1]
 $$;
create function pack_ladder_private.placement_status(w integer,l integer) returns jsonb
 language sql immutable set search_path to '' as $$
 select pg_catalog.jsonb_build_object(
   'played',w+l,'required',10,'wins',w,'losses',l,'projected',
   (array['Iron','Bronze','Silver','Gold','Platinum','Diamond','Ascendant','Immortal','Divine','Eternal','Pandemonium'])[greatest(0,least(10,3+w-l))+1],
   'complete',w+l=10)
 $$;
revoke execute on function pack_ladder_private.placement_floor(integer,integer),
 pack_ladder_private.placement_status(integer,integer) from public,anon,authenticated;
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
    values(u,p_name) on conflict(user_id) do update set commander_name=excluded.commander_name returning p.* into c;
 else
   select * into c from pack_ladder_private.commanders p where p.user_id=u;
   if not found then return null; end if;
 end if;
 return pg_catalog.jsonb_build_object('name',c.commander_name,'elo',c.elo,'wins',c.wins,'losses',c.losses,'portrait',c.portrait,'placement',pack_ladder_private.placement_status(c.placement_wins,c.placement_losses));
end $function$;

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
   'elo',q.elo,'wins',q.wins,'losses',q.losses,'you',q.user_id=u,'portrait',q.portrait,'placement',pack_ladder_private.placement_status(q.placement_wins,q.placement_losses)) order by q.sort_place),'[]'::jsonb)
 into found_rows from (
  select c.*,
   (case when c.placement_wins+c.placement_losses=10 then row_number() over (order by sort_spec) else 0 end) as place,
   row_number() over (order by sort_spec) as sort_place
   from pack_ladder_private.commanders c
   cross join lateral (select row(c.placement_wins+c.placement_losses<10,-c.elo,-c.wins,c.created_at,c.user_id) sort_spec) s
   order by sort_spec
   limit 20 offset n*20
 ) q;
 return pg_catalog.jsonb_build_object('page',n,'total',total,'rows',found_rows);
end $function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.begin_match(p_user uuid, p_request uuid, p_seed bigint, p_gods text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c pack_ladder_private.commanders; m pack_ladder_private.matches;
begin
 select * into c from pack_ladder_private.commanders p where p.user_id=p_user for update;
 if not found then raise exception using errcode='42501',message='Create a commander profile to play Online Ranked'; end if;
 select * into m from pack_ladder_private.matches x where x.user_id=p_user and x.request_id=p_request;
 if found and m.season<>2 then return pg_catalog.jsonb_build_object('result',pg_catalog.jsonb_build_object('stale',true)); end if;
 if not found then
  if c.last_match_at>clock_timestamp()-interval '8 seconds' then return pg_catalog.jsonb_build_object('wait',true); end if;
  update pack_ladder_private.commanders set last_match_at=clock_timestamp() where user_id=p_user;
  insert into pack_ladder_private.matches(user_id,request_id,seed,start_elo,start_wins,start_losses,gods)
  values(p_user,p_request,p_seed,c.elo,c.wins,c.losses,p_gods) returning * into m;
 end if;
 return pg_catalog.jsonb_build_object('seed',m.seed,'gods',m.gods,'elo',m.start_elo,'wins',m.start_wins,'losses',m.start_losses,'result',m.result);
end $function$;

CREATE OR REPLACE FUNCTION pack_ladder_private.finish_match(p_user uuid, p_request uuid, p_result jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c pack_ladder_private.commanders; m pack_ladder_private.matches; rating integer; pw integer; pl integer; won boolean; placement jsonb;
begin
 select * into c from pack_ladder_private.commanders p where p.user_id=p_user for update;
 if not found then raise exception using errcode='42501',message='No commander'; end if;
 select * into m from pack_ladder_private.matches x where x.user_id=p_user and x.request_id=p_request for update;
 if not found then raise exception using errcode='22023',message='No queued match'; end if;
 if m.season<>2 then return pg_catalog.jsonb_build_object('stale',true); end if;
 if m.result is not null then return m.result; end if;
 if (c.elo,c.wins,c.losses)<>(m.start_elo,m.start_wins,m.start_losses) then
  return pg_catalog.jsonb_build_object('stale',true);
 end if;
 rating:=(p_result->'record'->>'elo')::integer;
 if rating is null or abs(rating-c.elo)>48 or jsonb_typeof(p_result->'won') is distinct from 'boolean' then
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
       'before',c.elo,'after',rating,'delta',rating-c.elo,'rankBefore','Unranked',
       'rankAfter',case when pw+pl=10 then placement->>'projected' else 'Unranked' end));
 else
  placement:=pack_ladder_private.placement_status(pw,pl);
 end if;
 p_result:=p_result || pg_catalog.jsonb_build_object('placement',placement);
 update pack_ladder_private.commanders set elo=rating,wins=wins+won::integer,
 losses=losses+(not won)::integer,placement_wins=pw,placement_losses=pl where user_id=p_user;
 update pack_ladder_private.matches set result=p_result where user_id=p_user and request_id=p_request;
 return p_result;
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
  return pg_catalog.jsonb_build_object('name',c.commander_name,'elo',c.elo,
    'wins',c.wins,'losses',c.losses,'portrait',c.portrait,'placement',pack_ladder_private.placement_status(c.placement_wins,c.placement_losses));
end;
$function$;
