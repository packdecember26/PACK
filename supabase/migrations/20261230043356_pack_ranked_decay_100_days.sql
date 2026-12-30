-- Slow inactivity decay to one full rank per 100 days (99% slower).
-- Preserve all existing Elo, placement state, activity timestamps and ACLs.
set local lock_timeout = '4s';
create or replace function pack_ladder_private.inactivity_elo(p_elo integer,p_activity timestamptz,p_as_of timestamptz)
returns integer language sql immutable set search_path to '' as $$
 select case when p_activity is null or p_as_of < p_activity + interval '2400 hours'
   then p_elo
   else (array[0,500,800,1100,1400,1700,2000,2400,2800,3200,3800])[greatest(1,
    (select count(*)::int from pg_catalog.unnest(array[0,500,800,1100,1400,1700,2000,2400,2800,3200,3800]) as threshold(elo)
       where threshold.elo <= p_elo)
     - least(10,floor(extract(epoch from p_as_of-p_activity)/8640000))::int)]
   end
$$;
revoke all on function pack_ladder_private.inactivity_elo(integer,timestamptz,timestamptz)
 from public, anon, authenticated, service_role;
