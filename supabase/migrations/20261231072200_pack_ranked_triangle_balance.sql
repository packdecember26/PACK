-- Preserve all archived Ranked match snapshots and permit the new combat triangle version.
SET LOCAL lock_timeout='4s';
ALTER TABLE pack_ladder_private.matches DROP CONSTRAINT matches_lineup_shape;
ALTER TABLE pack_ladder_private.matches ADD CONSTRAINT matches_lineup_shape CHECK (
 CASE WHEN loadout_version>=17 AND result IS NOT NULL
 THEN loadout_version<=27 AND lineup IS NULL AND gear IS NULL AND seed=0
 ELSE (loadout_version IS NULL OR loadout_version BETWEEN 0 AND 27) AND (
  (lineup IS NULL AND (loadout_version IS NULL OR loadout_version<4)) OR
  (loadout_version BETWEEN 4 AND 27 AND lineup IS NOT NULL AND
   jsonb_typeof(lineup)='array' AND jsonb_array_length(lineup)=cardinality(gods) AND octet_length(lineup::text)<=1024)
 )
 END
);
