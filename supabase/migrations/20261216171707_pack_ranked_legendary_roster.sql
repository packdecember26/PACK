set local lock_timeout='4s';
-- Permit V14 Legendary roster snapshots without changing or deleting older matches.
alter table pack_ladder_private.matches drop constraint matches_lineup_shape;
alter table pack_ladder_private.matches add constraint matches_lineup_shape check (
  (loadout_version is null or loadout_version between 0 and 14) and
  ((lineup is null and (loadout_version is null or loadout_version<4)) or (
    loadout_version is not null and loadout_version between 4 and 14 and
    lineup is not null and pg_catalog.jsonb_typeof(lineup)='array' and
    pg_catalog.jsonb_array_length(lineup)=cardinality(gods) and
    pg_catalog.octet_length(lineup::text)<=1024
  ))
);

-- Every current portrait is a real PACK asset. Keep previously accepted slugs valid for older clients.
alter table pack_ladder_private.commanders
  drop constraint pack_ladder_portrait_catalog,
  add constraint pack_ladder_portrait_catalog
  check (portrait is null or (portrait collate "C") = any (array['afterlight', 'angel', 'aphelion', 'asterion', 'blackregent', 'bloodcarver', 'castle', 'chapel', 'crimson', 'dagger', 'dancer', 'darksilver', 'darktitan', 'deathless', 'deuces', 'divinity-celestial', 'eclipse', 'endsong', 'ephemeris', 'everwake', 'fade-celestial', 'faith', 'final-dawn', 'first-breath', 'fortress', 'frontline-celestial', 'gilded', 'greyblade', 'heartfelt', 'hex-celestial', 'higher', 'holyreaper', 'homeward', 'horizon-celestial', 'hushwire', 'ivory', 'keystone', 'lagrange', 'last-silence', 'lightspider', 'litany', 'locksmith', 'mercenary', 'mercyveil', 'meridian', 'moonlife-celestial', 'nevernight', 'nocturne', 'norsword', 'oathbreaker', 'organ', 'parallax', 'perihelion', 'prayer', 'prophetess', 'protection', 'rime', 'ring', 'rosary', 'ruin', 'sanctuary', 'sender', 'shatter', 'silence', 'silk', 'sister', 'solstice', 'song', 'soulsword-celestial', 'splitter-celestial', 'starbeast', 'starghost', 'staroath', 'stillhour', 'string', 'testament', 'thornmass', 'timer', 'tome-celestial', 'triumph', 'umbra', 'undead', 'vampire', 'vesper', 'voidhunter', 'whisper','sunder-infinite','reality-infinite','parallel-infinite','endline-infinite','atmost-infinite','player-infinite','seer-infinite','ender-infinite','every-infinite','lifethread','moonhook','revelation','exalt','aura','bell','omen','solarshield','warguard','sunqueen','royal','guilt','harrow']::text[]));


-- Public projection: one strongest collection Fate on the board; only deployed Fates on the profile.
CREATE OR REPLACE FUNCTION pack_ladder_private.public_god_fates(p_state jsonb,p_deployed boolean)
 RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path TO ''
AS $function$
 with catalog(input_name,name,role,boost,rarity_offset) as (
    values
      ('Sunder','Sunder','Support',1,0),
      ('Reality','Reality','Support',1,0),
      ('Parallel','Parallel','Damage',1,0),
      ('Endline','Endline','Damage',1,0),
      ('Atmost','Atmost','Tank',1,0),
      ('Player','Player','Support',1,0),
      ('Seer','Seer','Tank',1,0),
      ('Ender','Ender','Damage',1,0),
      ('Every','Every','Tank',1,0),
      ('Sister', 'Sister', 'Support', 1, 0),
      ('Mercenary', 'Mercenary', 'Damage', 1, 0),
      ('Crimson', 'Crimson', 'Support', 1, 0),
      ('Greyblade', 'Greyblade', 'Damage', 1, 0),
      ('Eclipse', 'Eclipse', 'Damage', 1, 0),
      ('Chapel', 'Chapel', 'Tank', 1, 0),
      ('Faith', 'Faith', 'Tank', 1, 0),
      ('Rosary', 'Rosary', 'Tank', 1, 0),
      ('Ivory', 'Ivory', 'Support', 1, 0),
      ('Silence', 'Silence', 'Damage', 1, 0),
      ('Nocturne', 'Nocturne', 'Damage', 1, 0),
      ('Staroath', 'Staroath', 'Tank', 1, 0),
      ('Prayer', 'Prayer', 'Support', 1, 0),
      ('Lightspider', 'Lightspider', 'Support', 1, 0),
      ('Prophetess', 'Prophetess', 'Support', 1, 0),
      ('Higher', 'Higher', 'Tank', 1, 0),
      ('Norsword', 'Norsword', 'Damage', 1, 0),
      ('Protection', 'Protection', 'Tank', 1, 0),
      ('Dagger', 'Dagger', 'Damage', 1, 0),
      ('Testament', 'Testament', 'Tank', 1, 0),
      ('Song', 'Song', 'Support', 1, 0),
      ('Deuces', 'Deuces', 'Damage', 1, 0),
      ('Sanctuary', 'Sanctuary', 'Tank', 1, 0),
      ('Lifethread', 'Lifethread', 'Support', 1, 0),
      ('Moonhook', 'Moonhook', 'Damage', 1, 0),
      ('Revelation', 'Revelation', 'Support', 1, 0),
      ('Exalt', 'Exalt', 'Tank', 1, 0),
      ('Aura', 'Aura', 'Support', 1, 0),
      ('Bell', 'Bell', 'Support', 1, 0),
      ('Omen', 'Omen', 'Support', 1, 0),
      ('Solarshield', 'Solarshield', 'Tank', 1, 0),
      ('Warguard', 'Warguard', 'Tank', 1, 0),
      ('Sunqueen', 'Sunqueen', 'Tank', 1, 0),
      ('Royal', 'Royal', 'Damage', 1, 0),
      ('Guilt', 'Guilt', 'Damage', 1, 0),
      ('Harrow', 'Harrow', 'Damage', 1, 0),
      ('Sender', 'Sender', 'Damage', 1, 0),
      ('Castle', 'Castle', 'Damage', 1, 0),
      ('Angel', 'Angel', 'Tank', 1, 0),
      ('Timer', 'Timer', 'Support', 1, 0),
      ('Heartfelt', 'Heartfelt', 'Support', 1, 0),
      ('Fortress', 'Fortress', 'Tank', 1, 0),
      ('Organ', 'Organ', 'Support', 1, 0),
      ('Holyreaper', 'Holyreaper', 'Tank', 1, 0),
      ('Dancer', 'Dancer', 'Damage', 1, 0),
      ('Whisper', 'Whisper', 'Support', 1, 0),
      ('Splitter', 'Splitter', 'Support', 1, 0),
      ('Everwake', 'Everwake', 'Tank', 1, 0),
      ('String', 'String', 'Damage', 1, 0),
      ('Ring', 'Ring', 'Support', 1, 0),
      ('Shatter', 'Shatter', 'Damage', 1, 0),
      ('Undead', 'Undead', 'Damage', 1, 0),
      ('Locksmith', 'Locksmith', 'Tank', 1, 0),
      ('Rime', 'Rime', 'Tank', 1, 0),
      ('Homeward', 'Homeward', 'Tank', 1, 0),
      ('Silk', 'Silk', 'Support', 1, 0),
      ('Tome', 'Tome', 'Support', 1, 0),
      ('Fade', 'Fade', 'Damage', 1, 0),
      ('Soulsword', 'Soulsword', 'Damage', 1, 0),
      ('Hex', 'Hex', 'Damage', 1, 0),
      ('Divinity', 'Divinity', 'Tank', 1, 0),
      ('Frontline', 'Frontline', 'Tank', 1, 0),
      ('Horizon', 'Horizon', 'Tank', 1, 0),
      ('Moonlife', 'Moonlife', 'Support', 1, 0),
      ('Afterlight', 'Afterlight', 'Support', 1, 0),
      ('Last Silence', 'Last Silence', 'Damage', 1, 0),
      ('Stillhour', 'Stillhour', 'Support', 1, 0),
      ('Final Dawn', 'Final Dawn', 'Damage', 1, 0),
      ('Nevernight', 'Nevernight', 'Damage', 1, 0),
      ('Deathless', 'Deathless', 'Tank', 1, 0),
      ('Endsong', 'Endsong', 'Tank', 1, 0),
      ('First Breath', 'First Breath', 'Support', 1, 0),
      ('Darksilver', 'Darksilver', 'Damage', 10, 0),
      ('Voidhunter', 'Voidhunter', 'Damage', 10, 0),
      ('Bloodcarver', 'Bloodcarver', 'Damage', 10, 0),
      ('Darktitan', 'Darktitan', 'Damage', 10, 0),
      ('Blackregent', 'Blackregent', 'Damage', 10, 0),
      ('Starbeast', 'Starbeast', 'Damage', 10, 1),
      ('Starghost', 'Starghost', 'Damage', 10, 0),
      ('Triumph', 'Triumph', 'Damage', 10, 0),
      ('Vampire', 'Vampire', 'Damage', 10, 0),
      ('Vesper', 'Whisper', 'Support', 1, 0),
      ('Hushwire', 'String', 'Damage', 1, 0),
      ('Litany', 'Ring', 'Support', 1, 0),
      ('Ruin', 'Shatter', 'Damage', 1, 0),
      ('Oathbreaker', 'Undead', 'Damage', 1, 0),
      ('Keystone', 'Locksmith', 'Tank', 1, 0),
      ('Gilded', 'Rime', 'Tank', 1, 0),
      ('Thornmass', 'Homeward', 'Tank', 1, 0),
      ('Mercyveil', 'Silk', 'Support', 1, 0),
      ('Parallax', 'Splitter', 'Support', 1, 0),
      ('Ephemeris', 'Tome', 'Support', 1, 0),
      ('Aphelion', 'Fade', 'Damage', 1, 0),
      ('Perihelion', 'Soulsword', 'Damage', 1, 0),
      ('Umbra', 'Hex', 'Damage', 1, 0),
      ('Meridian', 'Divinity', 'Tank', 1, 0),
      ('Solstice', 'Frontline', 'Tank', 1, 0),
      ('Asterion', 'Horizon', 'Tank', 1, 0),
      ('Lagrange', 'Moonlife', 'Support', 1, 0)
 ), team as (
    select id,min(ord) as ord
    from pg_catalog.jsonb_array_elements(
      case when pg_catalog.jsonb_typeof(p_state->'team')='array' then p_state->'team' else '[]'::jsonb end
    ) with ordinality t(id,ord)
    where pg_catalog.jsonb_typeof(id)='number' and id::text ~ '^[1-9][0-9]{0,15}$'
    group by id
 ), candidates as (
    select distinct on (f.card->'id') coalesce(t.ord,f.ord) as ord, c.name, c.role, c.boost, c.rarity_offset,
      (f.card->>'r')::int as r,
      case when pg_catalog.jsonb_typeof(f.card->'lv')='number' and (f.card->>'lv') ~ '^[1-9][0-9]?$'
        then (f.card->>'lv')::int else 1 end as lv,
      (f.card->'ascended'='true'::jsonb) as ascended
    from pg_catalog.jsonb_array_elements(
      case when pg_catalog.jsonb_typeof(p_state->'owned')='array' then p_state->'owned' else '[]'::jsonb end
    ) with ordinality f(card,ord)
    left join team t on p_deployed and t.id=f.card->'id'
    join catalog c on c.input_name=(f.card->>'name')
    where (not p_deployed or t.id is not null)
      and pg_catalog.jsonb_typeof(f.card->'id')='number' and (f.card->>'id') ~ '^[1-9][0-9]{0,15}$'
      and pg_catalog.jsonb_typeof(f.card->'r')='number' and (f.card->>'r') ~ '^[0-8]$'
    order by f.card->'id',f.ord
 ), eligible as (
    select * from candidates order by ord limit case when p_deployed then 3 else null end
 ), scaled as (
    select *, (array[1,1.5,2.4,4,7,11,18,30,50]::numeric[])[least(9,r+rarity_offset+1)] *
      (1+.24*(lv-1)) * (case when r>0 and lv=99 and ascended then 1.10 else 1 end) as mult
    from eligible
 ), scored as (
    select *,boost*(round(mult*(case when role='Tank' then 180 else 100 end))+
    4*round(mult*(case when role='Damage' then 40 else 20 end))+
    (case when role='Support' then 4*round(mult*25) else 0 end)) as power
    from scaled
 ), visible as (
    select * from scored order by power desc,r desc,lv desc,ord limit case when p_deployed then 3 else 1 end
 )
 select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',name,'rarity',(array['Common','Uncommon','Rare','Epic','Legendary','Mythic','Celestial','Eternal','Infinite'])[r+1],
    'level',lv) order by power desc,r desc,lv desc,ord),'[]'::jsonb)
 from visible
$function$;
REVOKE ALL ON FUNCTION pack_ladder_private.public_god_fates(jsonb,boolean) FROM public, anon, authenticated, service_role;
