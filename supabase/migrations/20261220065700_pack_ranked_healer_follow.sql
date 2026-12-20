-- Keep existing Ranked receipts while admitting versioned healer positioning.
set local lock_timeout='4s';
alter table pack_ladder_private.matches drop constraint matches_lineup_shape;
alter table pack_ladder_private.matches add constraint matches_lineup_shape check (
 case when loadout_version>=17 and result is not null
  then loadout_version<=25 and lineup is null and gear is null and seed=0
 else (loadout_version is null or loadout_version between 0 and 25) and (
  (lineup is null and (loadout_version is null or loadout_version<4)) or
  (loadout_version between 4 and 25 and lineup is not null and
   jsonb_typeof(lineup)='array' and jsonb_array_length(lineup)=cardinality(gods) and octet_length(lineup::text)<=1025)
 )
 end
);
