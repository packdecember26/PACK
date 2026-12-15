-- Public leaderboard portraits are local God Fate art slugs, never arbitrary URLs.
alter table pack_ladder_private.commanders add column portrait text;
alter table pack_ladder_private.commanders add constraint pack_ladder_portrait_catalog
  check (portrait is null or (portrait collate "C") in ('sister', 'mercenary', 'crimson', 'greyblade', 'eclipse', 'chapel', 'faith', 'rosary', 'ivory', 'silence', 'nocturne', 'staroath', 'prayer', 'lightspider', 'prophetess', 'higher', 'norsword', 'protection', 'dagger', 'testament', 'song', 'deuces', 'sanctuary', 'sender', 'castle', 'angel', 'timer', 'heartfelt', 'fortress', 'organ', 'holyreaper', 'dancer', 'vesper', 'parallax', 'everwake'));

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
 return pg_catalog.jsonb_build_object('name',c.commander_name,'elo',c.elo,'wins',c.wins,'losses',c.losses,'portrait',c.portrait);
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
   'elo',q.elo,'wins',q.wins,'losses',q.losses,'you',q.user_id=u,'portrait',q.portrait) order by q.place),'[]'::jsonb)
 into found_rows from (
  select c.*,row_number() over(order by elo desc,wins desc,created_at,user_id) as place
   from pack_ladder_private.commanders c order by elo desc,wins desc,created_at,user_id
   limit 20 offset n*20
 ) q;
 return pg_catalog.jsonb_build_object('page',n,'total',total,'rows',found_rows);
end $function$;

create function pack_ladder_private.set_portrait(p_portrait text) returns jsonb
language plpgsql security definer set search_path='' as $$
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
    'wins',c.wins,'losses',c.losses,'portrait',c.portrait);
end;
$$;

create function public.pack_ladder_set_portrait(p_portrait text) returns jsonb
language sql security invoker set search_path='' as $$
  select pack_ladder_private.set_portrait(p_portrait);
$$;

revoke all on function pack_ladder_private.set_portrait(text) from public, anon, authenticated, service_role;
revoke all on function public.pack_ladder_set_portrait(text) from public, anon, authenticated, service_role;
grant execute on function pack_ladder_private.set_portrait(text) to authenticated;
grant execute on function public.pack_ladder_set_portrait(text) to authenticated;
notify pgrst, 'reload schema';
