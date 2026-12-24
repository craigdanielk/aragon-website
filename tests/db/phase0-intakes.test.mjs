// Visitors and signed-in users have no rights on the table of website requests and consultations.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, startLocalDb } from "../support/local-db.mjs";

const migration = (name) => readFileSync(path.join(ROOT, "supabase/migrations", name), "utf8");
const CREATE = migration("20260318_create_phase0_intakes.sql");
const CLOSE = migration("20261224093000_phase0_intakes_close_public_access.sql");
const PUBLIC_ROLES = ["anon", "authenticated"];

let db;
const as = (role, sql) => db.run(`set role ${role}; ${sql}`);
const count = (role) => as(role, "select count(*) from public.phase0_intakes");
const access = () => db.run(`
  select relacl::text from pg_class where oid = 'public.phase0_intakes'::regclass;
  select policyname, permissive, roles, cmd, qual, with_check from pg_policies where tablename = 'phase0_intakes' order by 1;`);
const freshTable = () => {
  db.run("drop table if exists public.phase0_intakes");
  db.run(CREATE);
  as("service_role", "insert into public.phase0_intakes (contact_email) values ('visitor@example.com')");
};

before(() => {
  db = startLocalDb();
  db.prepare();
});
after(() => db?.stop());

test("the public roles can do nothing with it, and the site still works", () => {
  freshTable();
  db.run(CLOSE);
  for (const role of PUBLIC_ROLES)
    for (const sql of [
      "select contact_email from public.phase0_intakes",
      "insert into public.phase0_intakes (contact_email) values ('x@example.com')",
      "update public.phase0_intakes set contact_email = 'x@example.com'",
      "delete from public.phase0_intakes",
    ]) assert.throws(() => as(role, sql), /permission denied/, `${role}: ${sql}`);
  as("service_role", "insert into public.phase0_intakes (contact_email) values ('second@example.com')");
  assert.equal(count("service_role"), "2");
});

test("all rules and other roles' rights stay as they are, and a second run changes nothing", () => {
  freshTable();
  // tenant_app has no rule of its own: it sees rows only through the rule for every role.
  db.run(`
    create role tenant_app nologin; grant usage on schema public to tenant_app;
    grant select, insert, update, delete on public.phase0_intakes to tenant_app;
    create role other_app nologin; grant usage on schema public to other_app;
    grant select on public.phase0_intakes to other_app;
    create policy other_app_access on public.phase0_intakes to other_app using (true);
    create policy other_guard on public.phase0_intakes as restrictive for select to authenticated using (false);`);
  const others = () => db.run(`
    select policyname, permissive, roles, cmd, qual, with_check from pg_policies where tablename = 'phase0_intakes' order by 1;
    select r, p, has_table_privilege(r, 'public.phase0_intakes', p)
    from unnest(array['service_role', 'tenant_app', 'other_app']) r,
      unnest(array['select', 'insert', 'update', 'delete', 'truncate', 'references', 'trigger']) p order by 1, 2;`);
  const before = others();
  db.run(CLOSE);
  assert.equal(others(), before);
  for (const role of ["tenant_app", "other_app"]) assert.equal(count(role), "1", role);
  as("tenant_app", "update public.phase0_intakes set contact_email = 'changed@example.com'");
  assert.equal(as("service_role", "select contact_email from public.phase0_intakes"), "changed@example.com");
  const once = access();
  db.run(CLOSE);
  assert.equal(access(), once);
});
