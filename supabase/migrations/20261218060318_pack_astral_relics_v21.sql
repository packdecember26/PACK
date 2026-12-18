set local lock_timeout='4s';
alter table pack_ladder_private.matches drop constraint matches_lineup_shape;
alter table pack_ladder_private.matches add constraint matches_lineup_shape check (
 case when loadout_version>=17 and result is not null
  then loadout_version<=21 and lineup is null and gear is null and seed=0
 else (loadout_version is null or loadout_version between 0 and 21) and (
  (lineup is null and (loadout_version is null or loadout_version<4)) or
  (loadout_version between 4 and 21 and lineup is not null and
   jsonb_typeof(lineup)='array' and jsonb_array_length(lineup)=cardinality(gods) and octet_length(lineup::text)<=1024)
 )
 end
);
create or replace function pack_beta_private.guard_astral_relic_save()
returns trigger language plpgsql set search_path='' as $$
begin
 if new.state->'astralRelicSaveVersion' is distinct from '1'::jsonb and
   (old.state->'astralRelicOwned' = 'true'::jsonb or exists(
    select 1 from pg_catalog.jsonb_array_elements(
     case when pg_catalog.jsonb_typeof(old.state->'itemInventory')='array' then old.state->'itemInventory' else '[]'::jsonb end
    ) as e(copy) where e.copy->>'slug' in (
     'northstar-compass','moon-of-glass','eclipse-tripod','chalice-of-orbit','sky-sextant','twin-lunar-spindle','starwake-lantern','deadstar-balance','pearl-crescent','last-hourglass','ivory-eclipse','fracture-stone','ungiven-universe','thorns-of-absence','deathless-bell','void-circuit','teardrop-of-dawn','unwritten-reliquary'
    )
   )) then
  raise exception using errcode='P0001',message='Use the current version of PACK to save Celestial and Eternal God Items.',detail='PACK_ASTRAL_RELIC_CLIENT_OUTDATED';
 end if;
 return new;
end
$$;
revoke all on function pack_beta_private.guard_astral_relic_save() from public,anon,authenticated;
create trigger pack_guard_astral_relic_save before update of state on pack_beta_private.saves
 for each row when (old.state is distinct from new.state) execute function pack_beta_private.guard_astral_relic_save();
