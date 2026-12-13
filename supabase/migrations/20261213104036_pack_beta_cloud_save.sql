-- PACK new-account beta only. This is player-owned, untrusted game state, not a
-- source of truth for ranking, purchases, or entitlements.
create schema pack_beta_private;
revoke all on schema pack_beta_private from public, anon, authenticated;

create table pack_beta_private.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision integer not null check (revision > 0),
  state jsonb not null check (
    pg_catalog.jsonb_typeof(state) = 'object' and state <> '{}'::jsonb
    and pg_catalog.octet_length(state::text) <= 262144
  ),
  updated_at timestamptz not null default pg_catalog.now()
);

alter table pack_beta_private.saves enable row level security;
revoke all on table pack_beta_private.saves from public, anon, authenticated;

-- Keep the privileged implementations outside Data API's exposed schemas;
-- public RPC wrappers run as the caller, and helpers always bind to auth.uid().
create function pack_beta_private.read_save()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_revision integer;
  v_state jsonb;
begin
  if v_uid is null then
    raise exception 'Sign in to read your PACK save' using errcode = '42501';
  end if;

  select s.revision, s.state into v_revision, v_state
    from pack_beta_private.saves as s where s.user_id = v_uid;
  return pg_catalog.jsonb_build_object(
    'found', found, 'revision', coalesce(v_revision, 0), 'state', v_state
  );
end;
$$;

create function pack_beta_private.write_save(p_expected_revision integer, p_state jsonb)
returns jsonb
language plpgsql volatile security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_revision integer;
begin
  if v_uid is null then
    raise exception 'Sign in to write your PACK save' using errcode = '42501';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid PACK save revision' using errcode = '22023';
  end if;
  if p_state is null or pg_catalog.jsonb_typeof(p_state) <> 'object' or p_state = '{}'::jsonb then
    raise exception 'PACK save must be a nonempty JSON object' using errcode = '22023';
  end if;
  if pg_catalog.octet_length(p_state::text) > 262144 then
    raise exception 'PACK save exceeds 256 KiB' using errcode = '22023';
  end if;

  if p_expected_revision = 0 then
    insert into pack_beta_private.saves as s (user_id, revision, state)
      values (v_uid, 1, p_state)
      on conflict (user_id) do nothing
      returning s.revision into v_revision;
  else
    -- The checked revision and write are one statement. A concurrent UPDATE
    -- that wins the row lock causes this UPDATE to recheck the revision.
    update pack_beta_private.saves as s
      set revision = s.revision + 1, state = p_state, updated_at = pg_catalog.now()
      where s.user_id = v_uid and s.revision = p_expected_revision
      returning s.revision into v_revision;
  end if;

  if found then
    return pg_catalog.jsonb_build_object('ok', true, 'revision', v_revision);
  end if;

  -- A lost acknowledgement may be replayed if the canonical state still
  -- matches. Never mutate or acknowledge a conflicting stale snapshot.
  select s.revision into v_revision
    from pack_beta_private.saves as s
    where s.user_id = v_uid and s.state = p_state;
  if found and v_revision = p_expected_revision + 1::bigint then
    return pg_catalog.jsonb_build_object('ok', true, 'revision', v_revision);
  end if;
  select s.revision into v_revision
    from pack_beta_private.saves as s where s.user_id = v_uid;
  return pg_catalog.jsonb_build_object('ok', false, 'revision', coalesce(v_revision, 0));
end;
$$;

create function public.pack_read_save()
returns jsonb language sql stable security invoker
set search_path = ''
as $$ select pack_beta_private.read_save(); $$;

create function public.pack_write_save(p_expected_revision integer, p_state jsonb)
returns jsonb language sql volatile security invoker
set search_path = ''
as $$ select pack_beta_private.write_save(p_expected_revision, p_state); $$;

revoke all on function
  pack_beta_private.read_save(), pack_beta_private.write_save(integer, jsonb),
  public.pack_read_save(), public.pack_write_save(integer, jsonb)
  from public, anon, authenticated, service_role;

grant usage on schema pack_beta_private to authenticated;
grant execute on function
  pack_beta_private.read_save(), pack_beta_private.write_save(integer, jsonb),
  public.pack_read_save(), public.pack_write_save(integer, jsonb)
  to authenticated;
