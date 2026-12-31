-- PACK global item market: only aggregate item counts are publicly readable.
CREATE TABLE pack_beta_private.item_market_catalog (item_key text PRIMARY KEY);
INSERT INTO pack_beta_private.item_market_catalog(item_key) VALUES
 ('charter:black-orrery'),
 ('charter:cargo-cradle'),
 ('charter:cargo-deck'),
 ('charter:deep-scope'),
 ('charter:drift-crucible'),
 ('charter:eventide-engine'),
 ('charter:ghost-aerial'),
 ('charter:hourglass-foundry'),
 ('charter:jump-astrolabe'),
 ('charter:last-light-casket'),
 ('charter:lockbox-spine'),
 ('charter:medkit'),
 ('charter:mirage-fins'),
 ('charter:miser-vault'),
 ('charter:needle-drive'),
 ('charter:observatory'),
 ('charter:oracle-spindle'),
 ('charter:parallax-engine'),
 ('charter:parallax-spool'),
 ('charter:peregrine-loom'),
 ('charter:phase-drive'),
 ('charter:planet-anchorwake-bastion'),
 ('charter:planet-archive'),
 ('charter:planet-array'),
 ('charter:planet-cathedral'),
 ('charter:planet-cinder-crown'),
 ('charter:planet-citadel'),
 ('charter:planet-clinic'),
 ('charter:planet-dome'),
 ('charter:planet-foundry'),
 ('charter:planet-great-archive'),
 ('charter:planet-lab'),
 ('charter:planet-merchant-nation'),
 ('charter:planet-pale-meridian'),
 ('charter:planet-port'),
 ('charter:planet-range'),
 ('charter:planet-reclamation'),
 ('charter:planet-refinery'),
 ('charter:planet-relay'),
 ('charter:planet-scrapyard'),
 ('charter:planet-vesperglass-gardens'),
 ('charter:refinery'),
 ('charter:relic-handgun'),
 ('charter:rescue-flare'),
 ('charter:salvage-kit'),
 ('charter:shield-spike'),
 ('charter:signal-journal'),
 ('charter:silver-wake-ledger'),
 ('charter:siren-array'),
 ('charter:sliprail-spurs'),
 ('charter:softseal-harness'),
 ('charter:starship-dock'),
 ('charter:supply-backpack'),
 ('charter:survey-array'),
 ('charter:survey-drones'),
 ('charter:vector-chapel'),
 ('charter:vesper-gyroscope'),
 ('charter:wakeglass-sextant'),
 ('charter:widowglass-lattice'),
 ('charter:wreckglass-array'),
 ('consumable:black-flag'),
 ('consumable:bounty-poster'),
 ('consumable:decommissioned-starship-parts'),
 ('consumable:gun-parts'),
 ('consumable:maraca'),
 ('consumable:nightclub-stamp'),
 ('consumable:stardust'),
 ('consumable:starship-coupon'),
 ('consumable:supernova-six-pack'),
 ('consumable:treasure'),
 ('god:amber-hour-key'),
 ('god:ashen-blindfold'),
 ('god:aureole-spindle'),
 ('god:barbed-silver-jewelry'),
 ('god:bastion-lens'),
 ('god:black-glass-eyes'),
 ('god:black-rose-vessel'),
 ('god:black-sun-reliquary'),
 ('god:blood-vow'),
 ('god:bloodied-iron-mask'),
 ('god:carrion-astrolabe'),
 ('god:chalice-of-noon'),
 ('god:chalice-of-orbit'),
 ('god:choir-needle'),
 ('god:coffin-latch'),
 ('god:crown-of-ash'),
 ('god:deadstar-balance'),
 ('god:deathless-bell'),
 ('god:decorated-muleta'),
 ('god:earthnectar'),
 ('god:eclipse-tripod'),
 ('god:eclipsing-orrery'),
 ('god:faithpiece'),
 ('god:fracture-stone'),
 ('god:gilded-aegis'),
 ('god:godsteel-arrowhead'),
 ('god:grave-candles'),
 ('god:hush-nail'),
 ('god:iron-psalm'),
 ('god:ivory-eclipse'),
 ('god:kept-promise-ring'),
 ('god:last-hourglass'),
 ('god:last-oath'),
 ('god:magic-twin-chalice'),
 ('god:mirror-of-marrow'),
 ('god:moon-of-glass'),
 ('god:mothglass-brooch'),
 ('god:mourning-bell'),
 ('god:mourning-lantern'),
 ('god:necromancy-skull'),
 ('god:northstar-compass'),
 ('god:pearl-crescent'),
 ('god:quiet-orbit'),
 ('god:red-lancet'),
 ('god:ritual-shield-scroll'),
 ('god:sacrilege-whip'),
 ('god:saintbreaker-seal'),
 ('god:saints-thread'),
 ('god:scarlet-meridian'),
 ('god:scarlet-rosary'),
 ('god:second-heart'),
 ('god:severance-chisel'),
 ('god:shadow-powder'),
 ('god:silence-fork'),
 ('god:sky-sextant'),
 ('god:starwake-lantern'),
 ('god:subclassing-textbook'),
 ('god:sun-wax'),
 ('god:tattered-black-cloak'),
 ('god:teardrop-of-dawn'),
 ('god:templar-crossbow'),
 ('god:thorns-of-absence'),
 ('god:tongueless-knell'),
 ('god:twin-lunar-spindle'),
 ('god:ungiven-universe'),
 ('god:unwritten-reliquary'),
 ('god:void-circuit'),
 ('god:votive-salt'),
 ('god:white-war-banner'),
 ('god:widowed-hourglass'),
 ('god:widows-scepter'),
 ('god:yellow-funeral-flowers');
CREATE TABLE pack_beta_private.item_market_counters (
 uid uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 item_key text NOT NULL REFERENCES pack_beta_private.item_market_catalog(item_key),
 total bigint NOT NULL CHECK(total BETWEEN 1 AND 1000000000),
 PRIMARY KEY(uid,item_key)
);
CREATE TABLE pack_beta_private.item_market_daily (
 sale_day date NOT NULL,
 item_key text NOT NULL REFERENCES pack_beta_private.item_market_catalog(item_key),
 sales bigint NOT NULL CHECK(sales>0),
 PRIMARY KEY(sale_day,item_key)
);
ALTER TABLE pack_beta_private.item_market_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_beta_private.item_market_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE pack_beta_private.item_market_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pack_beta_private.item_market_catalog,pack_beta_private.item_market_counters,pack_beta_private.item_market_daily FROM PUBLIC,anon,authenticated;

-- Keep counters when an older installed client saves an otherwise valid state.
-- This trigger only changes the new marketSales field, never inventory or currency.
CREATE FUNCTION pack_beta_private.preserve_market_counters() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE counters jsonb;
BEGIN
 SELECT jsonb_object_agg(k, greatest(old_value,new_value)) INTO counters
 FROM (
  SELECT c.item_key k,
   CASE WHEN (OLD.state->'marketSales'->>c.item_key) ~ '^[1-9][0-9]{0,9}$' THEN least((OLD.state->'marketSales'->>c.item_key)::bigint,1000000000) ELSE 0 END old_value,
   CASE WHEN jsonb_typeof(NEW.state->'marketSales'->c.item_key)='number' AND (NEW.state->'marketSales'->>c.item_key) ~ '^[1-9][0-9]{0,9}$' THEN least((NEW.state->'marketSales'->>c.item_key)::bigint,1000000000) ELSE 0 END new_value
  FROM pack_beta_private.item_market_catalog c
 ) q WHERE greatest(old_value,new_value)>0;
 IF counters IS NOT NULL THEN NEW.state:=jsonb_set(NEW.state,'{marketSales}',counters,true);
 ELSIF NEW.state ? 'marketSales' THEN NEW.state:=NEW.state-'marketSales'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION pack_beta_private.preserve_market_counters() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER pack_market_preserve BEFORE UPDATE OF state ON pack_beta_private.saves
FOR EACH ROW EXECUTE FUNCTION pack_beta_private.preserve_market_counters();

-- Count only committed saves, including Gem and regular save transactions.
-- The primary key + row lock make retries and overlapping saves idempotent.
CREATE FUNCTION pack_beta_private.record_global_market_sales() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE sale record; prior bigint; delta bigint; current_day date:=(clock_timestamp() AT TIME ZONE 'UTC')::date;
BEGIN
 IF jsonb_typeof(NEW.state->'marketSales') IS DISTINCT FROM 'object' THEN RETURN NEW; END IF;
 FOR sale IN
  SELECT e.key k,(e.value #>> '{}')::bigint total
  FROM jsonb_each(NEW.state->'marketSales') e
  JOIN pack_beta_private.item_market_catalog c ON c.item_key=e.key
  WHERE jsonb_typeof(e.value)='number' AND (e.value #>> '{}') ~ '^[1-9][0-9]{0,9}$'
  ORDER BY e.key
 LOOP
  sale.total:=least(sale.total,1000000000);
  SELECT total INTO prior FROM pack_beta_private.item_market_counters
  WHERE uid=NEW.user_id AND item_key=sale.k FOR UPDATE;
  prior:=coalesce(prior,0);
  delta:=sale.total-prior;
  IF delta<=0 THEN CONTINUE; END IF;
  INSERT INTO pack_beta_private.item_market_counters(uid,item_key,total) VALUES(NEW.user_id,sale.k,sale.total)
  ON CONFLICT(uid,item_key) DO UPDATE SET total=greatest(pack_beta_private.item_market_counters.total,excluded.total);
  INSERT INTO pack_beta_private.item_market_daily(sale_day,item_key,sales) VALUES(current_day,sale.k,delta)
  ON CONFLICT(sale_day,item_key) DO UPDATE SET sales=pack_beta_private.item_market_daily.sales+excluded.sales;
 END LOOP;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION pack_beta_private.record_global_market_sales() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER pack_market_record AFTER INSERT OR UPDATE OF state ON pack_beta_private.saves
FOR EACH ROW EXECUTE FUNCTION pack_beta_private.record_global_market_sales();

-- Anonymous readers can see aggregate prices only; signed-in readers can
-- also see their own acknowledged counters for immediate local quoting.
CREATE FUNCTION public.pack_global_item_market() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('version',1,
 'counts',coalesce((SELECT jsonb_object_agg(item_key,n) FROM (
  SELECT item_key,least(sum(sales),1000000000)::bigint n
  FROM pack_beta_private.item_market_daily
  WHERE sale_day >= (statement_timestamp() AT TIME ZONE 'UTC')::date-6
  GROUP BY item_key) totals),'{}'::jsonb),
 'mine',coalesce((SELECT jsonb_object_agg(item_key,total) FROM pack_beta_private.item_market_counters
  WHERE uid=auth.uid()),'{}'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.pack_global_item_market() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.pack_global_item_market() TO anon,authenticated;
NOTIFY pgrst,'reload schema';
