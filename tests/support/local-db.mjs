// A throwaway Postgres for tests: its own data directory, reachable only through
// a socket in that directory. Never touches a Postgres that is already running.
// Needs initdb, pg_ctl and psql on PATH (Postgres 15 or later).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Supabase's API roles, and its habit of granting everything on new objects.
const SUPABASE_LIKE = `
  create role anon nologin; create role authenticated nologin;
  create role service_role nologin bypassrls;
  create role authenticator login noinherit; grant anon, authenticated, service_role to authenticator;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`;

export function startLocalDb() {
  // A socket path has to stay under about 100 characters.
  const dir = mkdtempSync(path.join(process.env.ARAGON_TEST_TMP ?? tmpdir(), "adb-"));
  const data = path.join(dir, "d");
  const quiet = { stdio: ["ignore", "ignore", "inherit"] };
  execFileSync("initdb", ["-D", data, "-U", "postgres", "-A", "trust", "--no-sync", "-E", "UTF8", "--locale=C"], quiet);
  execFileSync("pg_ctl", ["-D", data, "-w", "-l", path.join(dir, "log"), "-o",
    `-c listen_addresses='' -c unix_socket_directories='${dir}' -c fsync=off -c shared_buffers=16MB`, "start"], quiet);

  const psql = (sql) =>
    spawnSync("psql", ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-h", dir, "-U", "postgres", "-d", "postgres"],
      { input: sql, encoding: "utf8" });
  const run = (sql) => {
    const r = psql(sql);
    if (r.status !== 0) throw new Error(r.stderr.trim());
    return r.stdout.trim();
  };
  const files = (folder) =>
    readdirSync(path.join(ROOT, "supabase", folder)).filter((f) => f.includes("_aragon_")).sort()
      .map((f) => path.join(ROOT, "supabase", folder, f));

  return {
    dir,
    run,
    prepare: () => run(SUPABASE_LIKE),
    migrate: () => files("migrations").forEach((f) => run(`\\i '${f}'`)),
    rollback: () => files("rollbacks").reverse().forEach((f) => run(`\\i '${f}'`)),
    stop: () => {
      spawnSync("pg_ctl", ["-D", data, "-m", "immediate", "stop"], { stdio: "ignore" });
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
