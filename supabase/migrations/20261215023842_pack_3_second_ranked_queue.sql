-- Allow faster rematches only after the prior request settled.
CREATE OR REPLACE FUNCTION pack_ladder_private.begin_match(p_user uuid, p_request uuid, p_seed bigint, p_gods text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c pack_ladder_private.commanders; m pack_ladder_private.matches; latest_settled boolean; begun_at timestamptz;
begin
 select * into c from pack_ladder_private.commanders p where p.user_id=p_user for update;
 if not found then raise exception using errcode='42501',message='Create a commander profile to play Online Ranked'; end if;
 select * into m from pack_ladder_private.matches x where x.user_id=p_user and x.request_id=p_request;
 if found and m.season<>2 then return pg_catalog.jsonb_build_object('result',pg_catalog.jsonb_build_object('stale',true)); end if;
 if not found then
  begun_at:=clock_timestamp();
  if c.last_match_at>begun_at-interval '3 seconds' then return pg_catalog.jsonb_build_object('wait',true); end if;
  if c.last_match_at>begun_at-interval '8 seconds' then
   select x.result is not null and x.season=2 into latest_settled from pack_ladder_private.matches x
   where x.user_id=p_user order by x.created_at desc, x.request_id desc limit 1;
   if latest_settled is distinct from true then return pg_catalog.jsonb_build_object('wait',true); end if;
  end if;
  update pack_ladder_private.commanders set last_match_at=begun_at where user_id=p_user;
  insert into pack_ladder_private.matches(user_id,request_id,seed,start_elo,start_wins,start_losses,gods,created_at)
  values(p_user,p_request,p_seed,c.elo,c.wins,c.losses,p_gods,begun_at) returning * into m;
 end if;
 return pg_catalog.jsonb_build_object('seed',m.seed,'gods',m.gods,'elo',m.start_elo,'wins',m.start_wins,'losses',m.start_losses,'result',m.result);
end $function$;
