-- Preserve the empty JSON object on new clients for exact CAS replay.
CREATE OR REPLACE FUNCTION pack_beta_private.preserve_market_counters() RETURNS trigger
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
 ELSIF NEW.state ? 'marketSales' THEN NEW.state:=jsonb_set(NEW.state,'{marketSales}','{}'::jsonb,true); END IF;
 RETURN NEW;
END $$;
