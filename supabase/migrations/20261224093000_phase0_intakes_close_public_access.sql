-- Only the site's server uses this table, with the service role. This names that
-- role in the rule from 20260318_create_phase0_intakes.sql and takes the table
-- rights away from the two public roles.
--
-- It changes one rule by name and nothing else, so other rules and other roles'
-- rights stay as they are. Where both are already right, it changes nothing.
begin;

do $$
begin
  if exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'phase0_intakes' and policyname = 'Service role full access'
  ) then
    alter policy "Service role full access" on public.phase0_intakes to service_role;
  end if;
end $$;

revoke all on table public.phase0_intakes from public, anon, authenticated;

commit;
