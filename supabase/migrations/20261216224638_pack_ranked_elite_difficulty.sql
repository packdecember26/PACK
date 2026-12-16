set local lock_timeout='4s';
-- Accept the new opponent curve without rewriting V14 or older match snapshots.
alter table pack_ladder_private.matches drop constraint matches_lineup_shape;
alter table pack_ladder_private.matches add constraint matches_lineup_shape check (
  (loadout_version is null or loadout_version between 0 and 15) and
  ((lineup is null and (loadout_version is null or loadout_version<4)) or (
    loadout_version is not null and loadout_version between 4 and 15 and
    lineup is not null and pg_catalog.jsonb_typeof(lineup)='array' and
    pg_catalog.jsonb_array_length(lineup)=cardinality(gods) and
    pg_catalog.octet_length(lineup::text)<=1024
  ))
);
