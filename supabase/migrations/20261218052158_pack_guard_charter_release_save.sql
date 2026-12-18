-- Older clients normalize unknown Charter cards and colony plots away.
-- Reject old full-state writes only while this account owns that content.
create or replace function pack_beta_private.guard_charter_release_save()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.state->'charterReleaseOwned' = 'true'::jsonb
    and new.state->'charterReleaseVersion' is distinct from '1'::jsonb then
    raise exception using errcode='P0001',
      message='Use the current version of PACK to save your new Charter collection.',
      detail='PACK_CHARTER_CLIENT_OUTDATED';
  end if;
  return new;
end
$$;
revoke all on function pack_beta_private.guard_charter_release_save() from public,anon,authenticated;
create trigger pack_guard_charter_release_save
before update of state on pack_beta_private.saves
for each row when (old.state is distinct from new.state)
execute function pack_beta_private.guard_charter_release_save();
