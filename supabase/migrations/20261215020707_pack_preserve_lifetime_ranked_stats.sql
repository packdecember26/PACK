LOCK TABLE pack_ladder_private.commanders IN SHARE ROW EXCLUSIVE MODE;
WITH season_two AS (
 SELECT user_id,
 count(*) FILTER(WHERE result->>'won' = 'true') AS wins,
 count(*) FILTER(WHERE result->>'won' = 'false') AS losses
 FROM pack_ladder_private.matches
 WHERE season=2 AND jsonb_typeof(result->'won')='boolean'
 GROUP BY user_id
)
UPDATE pack_ladder_private.commanders c SET
 wins=greatest(c.wins,least(2147483647,a.wins+coalesce(n.wins,0)))::int,
 losses=greatest(c.losses,least(2147483647,a.losses+coalesce(n.losses,0)))::int,
 last_match_at=greatest(c.last_match_at,a.last_match_at)
FROM pack_ladder_private.season_one_standings_archive a
LEFT JOIN season_two n ON n.user_id=a.user_id
WHERE c.user_id=a.user_id;
