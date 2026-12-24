// The consultation chat in a real browser, with a stand-in for OpenRouter and no database.
//   PLAYWRIGHT=/path/to/playwright-core npm run test:chat   (needs a build first: npm run build)
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PORTS, assertPortsFree } from "../support/ports.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright-core");
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = `http://localhost:${PORTS.site}`;
await assertPortsFree();

const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/SUPABASE|ANTHROPIC|OPENROUTER|ARAGON_IMPORT|PHASE0/.test(k)));
const server = spawn(`${ROOT}/node_modules/.bin/next`, ["start", "-p", String(PORTS.site)], {
  cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
  env: { ...clean, OPENROUTER_API_KEY: "none", NODE_OPTIONS: `--import ${ROOT}/tests/support/openrouter.mjs` },
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  for (let i = 0; !(await fetch(`${SITE}/robots.txt`).then((r) => r.ok, () => false)); i++) {
    assert.ok(i < 100 && server.exitCode === null, "the site did not start");
    await new Promise((r) => setTimeout(r, 200));
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(10_000);
  const box = page.getByLabel("Your reply");
  const lines = page.getByRole("list", { name: "Conversation" }).getByRole("listitem");
  const alert = page.getByRole("main").getByRole("alert");
  const send = async (text) => {
    await box.fill(text);
    await page.getByRole("button", { name: "Send" }).click();
  };

  await page.goto(`${SITE}/consultation`);
  await page.getByRole("button", { name: "Skip this step" }).click();
  await send("Hello");
  await page.getByText("A whole reply.").waitFor();
  assert.equal(await lines.count(), 3);
  assert.equal(await alert.count(), 0);
  console.log("ok  a whole reply shows without an error");

  for (const kind of ["refuse", "cut off", "too long", "just stops", "says nothing"]) {
    await send(kind);
    await alert.waitFor();
    assert.match(await alert.innerText(), /could not finish its reply/, kind);
    assert.match(await alert.getByRole("link").getAttribute("href"), /^mailto:.+@/, kind);
    assert.equal(await box.inputValue(), kind, "the visitor's text is back in the box");
    assert.equal(await lines.count(), 3, `${kind}: the broken exchange does not stay in the conversation`);
    assert.equal(await page.getByText("Your assessment is ready").count(), 0, kind);
    if (process.env.SHOTS_DIR && kind === "cut off") await page.screenshot({ path: path.join(process.env.SHOTS_DIR, "chat-failed.png") });
    console.log(`ok  "${kind}" is shown as a failure and loses nothing`);
  }

  await send("Hello again");
  await lines.nth(4).getByText("A whole reply.").waitFor();
  assert.equal(await alert.count(), 0);
  console.log("ok  the conversation carries on after a failure");

  const sending = page.waitForRequest("**/api/phase0/chat");
  await page.route("**/api/phase0/chat", (route) => route.abort());
  await send("No line");
  await sending;
  await alert.waitFor();
  assert.equal(await box.inputValue(), "No line");
  assert.doesNotMatch(await alert.innerText(), /fetch/i);
  console.log("ok  a lost connection is shown the same way");
} finally {
  await browser.close();
  server.kill();
}
