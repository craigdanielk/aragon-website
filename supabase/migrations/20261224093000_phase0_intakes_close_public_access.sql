-- The two public roles need no rights on this table: the site reads and writes it
-- on the server, with the service role.
--
-- Nothing else changes. All rules, and the rights of every other role, stay as
-- they are. Running it again, or where the rights are already gone, does nothing.
revoke all on table public.phase0_intakes from public, anon, authenticated;
