// A local stand-in for Supabase's REST API: throwaway Postgres, PostgREST, and
// a proxy that adds the /rest/v1 prefix. Needs PostgREST (POSTGREST_BIN).
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { ROOT, startLocalDb } from "../support/local-db.mjs";
import { PORTS } from "../support/ports.mjs";

const JWT_SECRET = "local-test-only-secret-that-is-long-enough";
const { api: API_PORT, postgrest: PGRST_PORT } = PORTS;
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const key = (role) => {
  const unsigned = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, exp: 4102444800 })}`;
  return `${unsigned}.${createHmac("sha256", JWT_SECRET).update(unsigned).digest("base64url")}`;
};

export async function startStack() {
  const db = startLocalDb();
  db.prepare();
  for (const name of ["20260318_create_phase0_intakes", "20261224093000_phase0_intakes_close_public_access"])
    db.run(readFileSync(path.join(ROOT, `supabase/migrations/${name}.sql`), "utf8"));
  db.migrate();

  const rest = spawn(process.env.POSTGREST_BIN ?? "postgrest", {
    stdio: ["ignore", "ignore", "inherit"],
    env: {
      ...process.env, PGRST_DB_URI: `postgres://authenticator@/postgres?host=${db.dir}`, PGRST_DB_SCHEMAS: "public",
      PGRST_DB_ANON_ROLE: "anon", PGRST_JWT_SECRET: JWT_SECRET, PGRST_SERVER_PORT: String(PGRST_PORT),
      PGRST_SERVER_HOST: "127.0.0.1", PGRST_LOG_LEVEL: "crit",
    },
  });
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    rest.kill();
    proxy.closeAllConnections();
    proxy.close();
    db.stop();
  };
  process.on("exit", stop); // A crash must not leave a database for the next run to find.
  const proxy = http.createServer((req, res) => {
    const up = http.request(
      { host: "127.0.0.1", port: PGRST_PORT, method: req.method, path: req.url.replace(/^\/rest\/v1/, "") || "/", headers: req.headers },
      (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); }
    );
    up.on("error", () => { res.writeHead(502); res.end(); });
    req.pipe(up);
  });
  await new Promise((resolve, reject) => proxy.once("error", reject).listen(API_PORT, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${API_PORT}`;
  for (let i = 0; ; i++) {
    if (rest.exitCode !== null) throw new Error(`PostgREST stopped. Is another run using port ${PGRST_PORT}?`);
    const ready = await fetch(`${url}/rest/v1/aragon_published_posts?limit=1`).then((r) => r.ok, () => false);
    if (ready) break;
    if (i > 100) throw new Error("PostgREST did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  return {
    db,
    env: {
      SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key("service_role"),
      NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key("anon"),
    },
    stop,
  };
}
