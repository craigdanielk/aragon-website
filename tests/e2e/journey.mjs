// Import, edit, approve, publish, correct, unpublish, in a real browser against
// a throwaway database; then once more with no database at all.
//   POSTGREST_BIN=... PLAYWRIGHT=/path/to/playwright-core npm run test:e2e
// CHROMIUM=/path/to/browser uses that browser instead of the one Playwright expects.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { promisify } from "node:util";
import { ROOT } from "../support/local-db.mjs";
import { PORTS, assertPortsFree } from "../support/ports.mjs";
import { deriveVerifier, verifierHash } from "../../src/lib/aragon/password.ts";
import { startStack } from "./stack.mjs";
import { STUDIO, studioChecks } from "./studio.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright-core");
const PORT = PORTS.site;
await assertPortsFree();
const SITE = `http://localhost:${PORT}`;
const SECRET = "local-import-secret-that-is-32-characters-long";
const PASSWORD = "correct-horse-battery";
const SHOTS = process.env.SHOTS_DIR;
// Not a tag, but a "<" that must still be escaped in the page data.
const RETITLED = "How an agent learned patience, or why 2 < 3";
const EXISTING = "gitops-rag-supabase-pattern"; // A published MDX file.
const EXISTING_TOO = "why-our-ai-agents-kept-lying-about-completing-tasks";

const step = async (name, fn) => {
  const started = Date.now();
  await fn();
  console.log(`ok  ${name} (${Date.now() - started} ms)`);
};
const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !/SUPABASE|ANTHROPIC|OPENROUTER|ARAGON_IMPORT/.test(k))
);
const next = (args, env) => ({ file: `${ROOT}/node_modules/.bin/next`, args, options: { cwd: ROOT, env: { ...cleanEnv, ...env } } });

async function serve(env) {
  const build = next(["build"], { ...env, NODE_ENV: "production" });
  // Not the synchronous kind: the stand-in API runs in this process.
  await promisify(execFile)(build.file, build.args, build.options).catch((error) => {
    throw new Error(`Build failed:\n${error.stdout}\n${error.stderr}`);
  });
  const start = next(["start", "-p", String(PORT)], env);
  const server = spawn(start.file, start.args, { ...start.options, stdio: ["ignore", "ignore", "pipe"] });
  const kill = () => server.kill();
  process.on("exit", kill);
  let log = "";
  server.stderr.on("data", (d) => (log += d));
  const ours = () => {
    if (server.exitCode !== null) throw new Error(`The site stopped:\n${log}`);
  };
  for (let i = 0; !(await fetch(`${SITE}/robots.txt`).then((r) => r.ok, () => false)); i++) {
    ours();
    if (i > 100) throw new Error(`The site did not start:\n${log}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  await new Promise((r) => setTimeout(r, 300));
  ours(); // Someone else may have answered while ours failed to get the port.
  return { log: () => log, stop: () => new Promise((r) => { server.on("close", r); server.kill(); }) };
}

const status = async (path, init) => (await fetch(SITE + path, { redirect: "manual", ...init })).status;
// React puts empty comments between strings on the server and leaves them out when it redraws.
const markup = async (locator) => (await locator.first().innerHTML()).replaceAll("<!-- -->", "");
const page$ = async (path) => (await fetch(SITE + path)).text();
const post = async (path, body, headers = {}) => {
  const r = await fetch(SITE + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
};
const story = (slug, extra = {}) => ({
  slug, title: "How an agent learned to wait", excerpt: "A short account of patience in a queue.", pillar: "build-log",
  tags: ["agents", "queues"], author_type: "agent", agent: "sage", stream: "agents_journey",
  body: `The first paragraph of the story.\n\n## What happened\n\n${"It waited, then it worked. ".repeat(20)}\n\n\`\`\`html\n<script>window.pwned = "code block"</script>\n\`\`\``,
  evidence: [`sha256:${"a".repeat(64)}`],
  redaction_report: { gate_version: "1", passed: true, residual_matches: 0, removed: { email: 2 } }, status: "published", ...extra,
});

async function withDatabase(browser) {
  const stack = await startStack();
  let server;
  try {
    for (const [email, name, role] of [["craig@example.com", "Craig", "owner"], ["editor@example.com", "Edith", "editor"]])
      stack.db.run(`select public.aragon_set_admin_user('${email}', '${name}', '${role}', '${verifierHash(await deriveVerifier(email, PASSWORD))}')`);
    await step("build and start with a database", async () => { server = await serve({ ...stack.env, ARAGON_IMPORT_SECRET: SECRET, AURELIX_LOCAL_STUDIO: STUDIO }); });

    const auth = { Authorization: `Bearer ${SECRET}` };
    const slug = "how-an-agent-learned-to-wait";
    const url = `/blog/${slug}`;

    await step("imports: secret, size, content and replay", async () => {
      const path = "/api/import/stories";
      assert.equal((await post(path, story(slug))).status, 401);
      assert.equal((await post(path, story(slug), { Authorization: `Bearer ${SECRET}x` })).status, 401);
      assert.equal((await post(path, `"${"x".repeat(600 * 1024)}"`, auth)).status, 413);
      assert.equal((await post(path, "{", auth)).status, 400);
      assert.equal((await post(path, story(slug, { body: `<script>alert(1)</script>${"x".repeat(400)}` }), auth)).status, 422);
      assert.equal((await post(path, story(slug, { redaction_report: { gate_version: "1", passed: false, residual_matches: 1, removed: {} } }), auth)).status, 422);
      assert.equal((await post(path, story(slug, { agent: "nobody" }), auth)).status, 422);
      assert.deepEqual(await post(path, story(slug), auth), { status: 201, body: { result: "created", slug, status: "draft" } });
      const again = await post(path, story(slug), auth);
      const { message, ...facts } = again.body;
      assert.deepEqual([again.status, facts], [200, { result: "unchanged", slug, status: "draft", version: 1, current_version: 1, evidence_saved: true }]);
      assert.match(message, /Nothing was saved\. Version 1 .* is the current version/);
    });

    await step("a draft is not public anywhere, and the desk is shut to strangers", async () => {
      assert.equal(await status(url), 404);
      for (const p of ["/", "/blog", "/agents/sage", "/brand", "/sitemap.xml", "/api/blog", "/api/aurelix/contract"]) assert.ok(!(await page$(p)).includes(slug), p);
      const r = await fetch(`${SITE}/admin`, { redirect: "manual" });
      assert.equal(r.status, 307);
      assert.match(r.headers.get("x-robots-tag"), /noindex/);
      assert.equal(await status("/admin/posts/new"), 307);
    });

    const context = await browser.newContext({ baseURL: SITE, viewport: { width: 1280, height: 900 } });
    const p = await context.newPage();
    const shot = (name, target = p) => SHOTS && target.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
    const signIn = async (target, email, password = PASSWORD) => {
      await target.goto("/admin/login");
      await target.getByLabel("Email").fill(email);
      await target.getByLabel("Password").fill(password);
      await target.getByRole("button", { name: "Sign in" }).click();
    };
    const press = (name) => p.getByRole("button", { name, exact: true }).click();
    const says = (text, target = p) => target.getByText(text).first().waitFor({ timeout: 10_000 });

    await step("sign in", async () => {
      await signIn(p, "craig@example.com", "not-the-password");
      await says("do not match");
      await shot("login");
      await signIn(p, "craig@example.com");
      await p.waitForURL("**/admin");
      const cookie = (await context.cookies()).find((c) => c.name === "__Host-aragon_admin");
      assert.ok(cookie.httpOnly && cookie.secure && cookie.sameSite === "Lax");
      await shot("queue");
    });

    let preview;
    await step("edit, with an injection attempt, and preview", async () => {
      await p.getByRole("link", { name: "How an agent learned to wait" }).click();
      const body = p.getByLabel("Body");
      await says("The sender reports that its redaction check passed; not checked here");
      assert.equal(await p.getByText("Redaction check passed", { exact: true }).count(), 0);
      assert.equal(await p.getByText("at this address").count(), 0, "nothing stands there yet");
      await body.fill(`${await body.inputValue()}\n\n<script>window.pwned = 1</script>\n\n<img src=x onerror="window.pwned = 2">\n\n[click me](javascript:window.pwned=3)\n\nEdited by Craig.`);
      await press("Save new version");
      await says("New version saved.");
      await says("Version 1 to version 2");
      assert.equal(await p.getByLabel("with version").inputValue(), "2");
      await shot("post");
      const editUrl = p.url().split("?")[0];
      await p.goto(`${editUrl}/preview`);
      const frame = p.frameLocator("iframe");
      await frame.getByText("Edited by Craig.").waitFor();
      preview = await markup(frame.locator("article"));
      const inner = p.frames().find((f) => f.url().includes("/blog/"));
      assert.equal(await inner.evaluate(() => window.pwned), undefined);
      assert.equal(await inner.evaluate(() => document.documentElement.dataset.framed), undefined, "the preview is not the Studio");
      await shot("preview");

      // The preview cookies mean nothing without the session.
      const thief = await browser.newContext({ baseURL: SITE });
      await thief.addCookies((await context.cookies()).filter((c) => !c.name.startsWith("__Host-")));
      assert.equal((await thief.request.get(url)).status(), 404);
      await thief.close();
      await p.getByRole("link", { name: "Close preview" }).click();
      await p.waitForURL(editUrl);
    });

    await step("approve, then publish; public only after publishing", async () => {
      await press("Send to review");
      await says("Sent to review.");
      await press("Approve this version");
      await says("Approved. It is not public");
      assert.equal(await status(url), 404);
      await press("Publish");
      await says("Published. It is now public.");
    });

    const visitor = await (await browser.newContext({ baseURL: SITE })).newPage();
    await step("visible publicly, identical to the preview, and nothing ran", async () => {
      const response = await visitor.goto(url);
      assert.equal(response.status(), 200);
      assert.equal(await markup(visitor.locator("article")), preview);
      assert.equal(await visitor.evaluate(() => window.pwned), undefined);
      assert.equal(await visitor.locator('article script:not([type="application/ld+json"]), article img[onerror], article img[src="x"], article a[href^="javascript"]').count(), 0);
      assert.match(await visitor.title(), /How an agent learned to wait/);
      for (const path of ["/", "/blog", "/blog?pillar=build-log", "/agents/sage", "/brand", "/sitemap.xml", "/api/blog", "/api/aurelix/contract"]) assert.ok((await page$(path)).includes(slug), path);
      assert.ok(!(await page$("/blog?pillar=operations")).includes(slug));
      for (const path of ["/api/search", "/search?q=learned+to+wait", "/collections/all"]) assert.ok((await page$(path)).includes(slug), path);
      await shot("public", visitor);
    });

    await step("correcting a live post keeps the approved version up", async () => {
      await p.getByLabel("Title").fill(RETITLED);
      await press("Save new version");
      await says("New version saved.");
      await says("In review");
      assert.match(await page$(url), /learned to wait/);
      await press("Approve this version");
      await says("Approved. It is not public");
      await press("Publish");
      await says("Published. It is now public.");
      await visitor.goto(url);
      const data = await visitor.locator('script[type="application/ld+json"]').allTextContents();
      assert.ok(data.every((d) => !d.includes("<")));
      assert.ok(data.map((d) => JSON.parse(d)).some((d) => d.headline === RETITLED));
    });

    await studioChecks({ browser, site: SITE, step, shots: SHOTS, published: url });

    const postUrl = p.url().split("?")[0];
    await step("a changed story from the engine waits for review; the earlier version is one click away", async () => {
      const changed = story(slug, { title: "The engine's second thoughts" });
      assert.deepEqual(await post("/api/import/stories", changed, auth), { status: 200, body: { result: "updated", slug, status: "in_review" } });
      assert.match(await page$(url), /learned patience/);
      await p.goto(postUrl);
      await says("Nothing was lost");
      await says(/Public page shows version \d+\. Publishing version \d+ replaces it/);
      await p.getByRole("link", { name: /^go back to version/ }).click();
      await says("The form holds the text of version");
      assert.equal(await p.getByLabel("Title").inputValue(), RETITLED);
      assert.equal(await p.getByRole("button", { name: "Approve this version" }).count(), 0);
      await shot("engine-update");
      await press("Save new version");
      await says("New version saved.");
      await press("Approve this version");
      await says("Approved. It is not public");
      await press("Publish");
      await says("Published. It is now public.");
      assert.match(await page$(url), /learned patience/);
    });

    await step("an old story sent again: the sender learns what is current and what was not saved", async () => {
      const { body } = await post("/api/import/stories", story(slug, { evidence: [`sha256:${"b".repeat(64)}`] }), auth);
      const current = Number(stack.db.run(`select max(r.revision_no) from public.aragon_post_revisions r join public.aragon_posts p on p.current_revision_id = r.id where p.slug = '${slug}'`));
      assert.ok(current > 1);
      assert.deepEqual([body.result, body.version, body.current_version, body.evidence_saved], ["unchanged", 1, current, false]);
      assert.match(body.message, new RegExp(`version ${current} is the current one.*evidence`));
      assert.doesNotMatch(stack.db.run(`select evidence::text from public.aragon_posts where slug = '${slug}'`), /bbbb/);
    });

    await step("the desk says when a file already stands at the address", async () => {
      assert.equal((await post("/api/import/stories", story(EXISTING_TOO), auth)).status, 201);
      const tab = await context.newPage();
      await tab.goto(`/admin/posts/${stack.db.run(`select id from public.aragon_posts where slug = '${EXISTING_TOO}'`)}`);
      await says("A story is already public", tab);
      await says("Publishing this one replaces it.", tab);
      await shot("address-taken", tab);
      await tab.getByRole("button", { name: "Archive", exact: true }).click(); // Never published, so the file stays public.
      await says("Archived.", tab);
      assert.equal(await tab.getByText("A story is already public").count(), 0);
      assert.equal(await status(`/blog/${EXISTING_TOO}`), 200);
      await tab.close();
    });

    await step("forged, stolen and out-of-role requests are refused", async () => {
      await p.evaluate(() => { document.querySelector('button[value="unpublish"]').form.elements.form_token.value = "forged"; });
      await press("Unpublish");
      await says("did not come from this page");
      assert.equal(await status(url), 200);

      // Hold back a genuine request, then send it with one thing wrong at a time.
      await p.goto(postUrl);
      const held = new Promise((resolve) => p.route("**/admin/posts/**", (route) => {
        if (route.request().method() !== "POST") return route.continue();
        resolve(route.request());
        return route.abort();
      }));
      await press("Unpublish");
      const genuine = await held;
      await p.unroute("**/admin/posts/**");
      const { "next-action": action, "content-type": type } = genuine.headers();
      const cookie = (await context.cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
      const send = (headers) => fetch(postUrl, { method: "POST", redirect: "manual", body: genuine.postDataBuffer(), headers: { "next-action": action, "content-type": type, ...headers } });
      await send({ origin: SITE });
      assert.equal(await status(url), 200, "no session");
      await send({ origin: "https://evil.example", cookie });
      assert.equal(await status(url), 200, "another site");
      await send({ cookie });
      assert.equal(await status(url), 200, "no origin");
      await send({ origin: SITE, cookie });
      assert.equal(await status(url), 404, "the genuine request works, so the refusals above mean something");

      await p.goto(postUrl);
      for (const [button, message] of [["Restore to draft", "Restored to draft."], ["Send to review", "Sent to review."],
        ["Approve this version", "Approved. It is not public"], ["Publish", "Published. It is now public."]]) {
        await press(button);
        await says(message);
      }
      assert.equal(await status(url), 200);

      const editor = await (await browser.newContext({ baseURL: SITE })).newPage();
      await signIn(editor, "editor@example.com");
      await editor.waitForURL("**/admin");
      await editor.goto(postUrl);
      assert.equal(await editor.getByRole("button", { name: "Unpublish" }).count(), 0);
      await editor.goto("/admin/posts/new");
      await editor.getByRole("textbox", { name: "Address" }).fill("written-by-the-editor");
      await editor.getByLabel("Title").fill("Written by the editor");
      await editor.getByLabel("Body").fill("Some words.");
      await editor.getByRole("button", { name: "Create draft" }).click();
      await says("Draft created.", editor);
      await editor.evaluate(() => { document.querySelector('button[value="submit"]').value = "archive"; });
      await editor.getByRole("button", { name: "Send to review" }).click();
      await says("Only an owner can do that.", editor);
      await editor.goto("/admin/agents/sage");
      await says("Only an owner can do that.", editor);
    });

    await step("unpublish, and it is gone", async () => {
      await p.goto(postUrl);
      await press("Unpublish");
      await says("Unpublished. The public page is gone.");
      assert.equal(await status(url), 404);
      for (const path of ["/", "/blog", "/agents/sage", "/brand", "/sitemap.xml", "/api/blog", "/api/aurelix/contract", "/api/search", "/search?q=learned", "/collections/all"]) assert.ok(!(await page$(path)).includes(slug), path);
    });

    await step("existing files: import, retire and restore", async () => {
      assert.equal(await status(`/blog/${EXISTING}`), 200);
      const run = (...args) => new Promise((resolve) => {
        const child = spawn("node", ["scripts/import-mdx.mjs", ...args], { cwd: ROOT, env: { ...cleanEnv, ...stack.env } });
        let out = "";
        child.stdout.on("data", (d) => (out += d));
        child.on("close", () => resolve(out));
      });
      assert.match(await run(), /Nothing was changed/);
      assert.match(await run("--apply"), /27 files, 0 failed/);
      // An import credits the agents the files name, and brings no cut-off excerpts.
      assert.ok(Number(stack.db.run("select count(distinct agent_slug) from public.aragon_post_revisions")) > 3);
      assert.equal(await status(`/blog/${EXISTING}`), 200);
      const id = stack.db.run(`select id from public.aragon_posts where slug = '${EXISTING}'`);
      await p.goto(`/admin/posts/${id}`);
      await press("Archive");
      await says("Archived.");
      assert.equal(await status(`/blog/${EXISTING}`), 404);
      await press("Restore to draft");
      await says("Restored to draft.");
      assert.equal(await status(`/blog/${EXISTING}`), 200);
    });

    await step("agent personas, images and activity", async () => {
      await p.goto("/admin/agents/sage");
      await p.getByLabel("Persona").fill("Curious and exact.");
      await press("Save");
      await says("Saved.");
      assert.equal(stack.db.run("select persona from public.aragon_agents where slug = 'sage'"), "Curious and exact.");
      await p.goto("/admin/media");
      await p.getByLabel("Address").fill("javascript:alert(1)");
      await p.getByLabel("Description").fill("Bad");
      await press("Add image");
      await says("not valid");
      await p.goto("/admin/activity");
      await says("Craig unpublished a post");
    });

    await step("consultation accepts any address", async () => {
      for (const address of [stack.env.SUPABASE_URL, "nothing-here.invalid"]) {
        await visitor.goto("/consultation");
        await visitor.getByLabel("Website address").fill(address);
        const read = visitor.waitForResponse("**/api/phase0/extract");
        await visitor.getByRole("button", { name: "Read my website" }).click();
        assert.equal((await read).status(), 200, address);
        await visitor.getByText("Reading your website").waitFor({ state: "detached" });
        await visitor.getByRole("textbox").first().waitFor();
        assert.equal(await visitor.getByLabel("Website address").count(), 0);
      }
    });

    await step("pages with fixed addresses survive a publish", async () => {
      for (const path of ["/tools/gsap", "/products/thuris", "/agents/sage", "/workflows/content-generation"]) assert.equal(await status(path), 200, path);
    });

    await step("the store: filters, search, the panel, and no JavaScript", async () => {
      const shopper = await browser.newContext({ baseURL: SITE, colorScheme: "dark", viewport: { width: 1280, height: 900 } });
      const s = await shopper.newPage();
      const errors = [];
      s.on("pageerror", (e) => errors.push(e.message));
      await s.goto("/collections/all");
      assert.equal(await s.evaluate(() => document.documentElement.classList.contains("dark")), false, "paper is the default");
      const cards = s.locator("main article");
      const all = await cards.count();
      await s.getByLabel("Tool", { exact: true }).selectOption("supabase");
      await s.waitForURL("**/collections/all?tool=supabase");
      await s.waitForFunction((n) => document.querySelectorAll("main article").length < n, all);
      await s.getByRole("button", { name: "Clear" }).click();
      await s.waitForURL("**/collections/all");

      await s.getByRole("link", { name: "Thuris" }).first().click();
      const panel = s.getByRole("dialog");
      await panel.getByRole("heading", { name: "Thuris" }).waitFor();
      assert.match(s.url(), /\/products\/thuris$/);
      await s.keyboard.press("Escape");
      await s.waitForURL("**/collections/all");
      await panel.waitFor({ state: "detached" });
      // Following a link inside the panel must not leave it open over the next page.
      await s.getByRole("link", { name: "Thuris" }).first().click();
      await panel.getByRole("link", { name: "GSAP" }).click();
      await s.waitForURL("**/tools/gsap");
      await panel.waitFor({ state: "detached" });
      assert.notEqual(await s.evaluate(() => document.documentElement.style.overflow), "hidden");

      await s.getByRole("link", { name: "Search", exact: true }).click();
      await panel.getByRole("searchbox").fill("fragrance");
      await panel.getByRole("link", { name: /Thuris/ }).waitFor();
      await s.keyboard.press("Enter");
      await s.waitForURL("**/search?q=fragrance");
      assert.equal(await cards.count(), 1);
      assert.deepEqual(errors, []);
      await shopper.close();

      const plain = await (await browser.newContext({ baseURL: SITE, javaScriptEnabled: false })).newPage();
      await plain.goto("/collections/all");
      await plain.getByLabel("Tool", { exact: true }).selectOption("gsap");
      await plain.getByRole("button", { name: "Apply" }).click();
      assert.match(plain.url(), /tool=gsap/);
      assert.ok((await plain.locator("main article").count()) < all);
      await plain.goto("/products/thuris");
      assert.equal(await plain.getByRole("link", { name: "Open live site" }).count(), 1);
      await plain.close();

      for (const [from, to] of [["/collections/writing", "/blog"], ["/collections/agents", "/agents"], ["/collections/tools", "/tools"]])
        assert.equal((await fetch(SITE + from, { redirect: "manual" })).headers.get("location"), to);
      for (const path of ["/collections/nope", "/products/nope", "/tools/nope"]) assert.equal(await status(path), 404, path);
      for (const path of ["/collections/all?tool=nope&sort=1&type=__proto__", "/search?q=%00%25&q=2"]) assert.equal(await status(path), 200, path);
    });

    if (SHOTS) await step("every page, three widths, both themes: no sideways scroll, no errors", async () => {
      await p.goto(postUrl);
      for (const [button, message] of [["Restore to draft", "Restored to draft."], ["Send to review", "Sent to review."],
        ["Approve this version", "Approved. It is not public"], ["Publish", "Published. It is now public."]]) {
        if (button === "Restore to draft" && !(await p.getByRole("button", { name: button }).count())) continue;
        await press(button);
        await says(message);
      }
      await p.goto("/admin/media");
      await p.getByLabel("Address").fill("/images/blog/ai-agent-orchestration-patterns-hero.png");
      await p.getByLabel("Description").fill("A placeholder");
      await press("Add image");
      const tour = {
        home: "/", collections: "/collections", collection: "/collections/clients", wall: "/collections/all", product: "/products/thuris", tools: "/tools", tool: "/tools/react", search: "/search?q=agent", about: "/about", blog: "/blog", agent: "/agents/sage", post: url, consultation: "/consultation", login: "/admin/login",
        "admin-posts": "/admin", "admin-new": "/admin/posts/new", "admin-post": postUrl, "admin-preview": `${postUrl}/preview`,
        "admin-agents": "/admin/agents", "admin-agent": "/admin/agents/sage", "admin-media": "/admin/media", "admin-activity": "/admin/activity",
      };
      const problems = [];
      for (const colorScheme of ["light", "dark"]) for (const width of [1440, 1024, 390]) {
        // The visitor's own choice, against the opposite system setting: only the choice counts.
        const seen = await browser.newContext({ baseURL: SITE, colorScheme: colorScheme === "dark" ? "light" : "dark", reducedMotion: "reduce", viewport: { width, height: 900 } });
        await seen.addInitScript((t) => localStorage.setItem("theme", t), colorScheme);
        const tab = await seen.newPage();
        let at;
        tab.on("console", (m) => m.type() === "error" && problems.push(`${at}: ${m.text()}`));
        tab.on("pageerror", (e) => problems.push(`${at}: ${e.message}`));
        for (const [name, path] of Object.entries(tour)) {
          at = `${name} ${width} ${colorScheme}`;
          if (name === "admin-posts") await seen.addCookies(await context.cookies());
          // Not "networkidle": link prefetches sometimes never count as finished.
          await tab.goto(path, { waitUntil: "load" });
          await tab.waitForTimeout(400);
          if (name === "admin-preview") await tab.frameLocator("iframe").getByText("Edited by Craig.").waitFor();
          const dark = await tab.evaluate(() => document.documentElement.classList.contains("dark"));
          if (dark !== (colorScheme === "dark")) problems.push(`${at}: wrong theme`);
          const wide = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (wide > 0) problems.push(`${at}: ${wide}px too wide`);
          await shot(`${name}-${width}-${colorScheme}`, tab);
        }
        await seen.close();
      }
      assert.deepEqual(problems, []);
    });

    await step("the public forms still work, and keep no login details", async () => {
      const form = { target_url: "https://example.com", client_name: "Test", client_email: "a@example.com", api_key: "sk-secret", admin_login: "root:hunter2" };
      const sent = await post("/api/aurelix/submit", form);
      assert.equal(sent.status, 200);
      assert.doesNotMatch(stack.db.run("select proposal::text from public.phase0_intakes"), /secret|hunter2/);
      const progress = await (await fetch(`${SITE}/api/aurelix/status?id=${sent.body.brief_id}`)).json();
      assert.equal(progress.status, "QUEUED");
      assert.equal(await status("/api/aurelix/status?id=1"), 404);
      assert.equal((await post("/api/aurelix/submit", form, { Origin: "https://evil.example" })).status, 403);
      const saved = () => stack.db.run("select count(*) from public.phase0_intakes");
      const before = saved();
      const closed = await post("/api/consultation", { name: "T", email: "a@example.com", projectType: "Other", description: "A thing" });
      assert.equal(closed.status, 410);
      assert.deepEqual(Object.keys(closed.body), ["error"]);
      assert.match(closed.body.error, /no longer available; please email \S+@\S+ instead\.$/);
      assert.equal(saved(), before);
      assert.equal((await post("/api/phase0/save", { contactEmail: "a@example.com", conversationHistory: [{ role: "user", content: "hi" }] })).body.saved, true);
      const inside = await post("/api/phase0/extract", { url: stack.env.SUPABASE_URL });
      assert.equal(inside.body.intelligence.seo.title, "127.0.0.1");
      assert.equal(await status("/api/briefs"), 404);
    });

    await step("signing out ends the session itself, not only the cookie", async () => {
      const old = await context.cookies();
      await press("Sign out");
      await p.waitForURL("**/admin/login");
      await context.addCookies(old);
      await p.goto("/admin");
      assert.match(p.url(), /\/admin\/login/);
    });

    await step("the database disappears while the site is running", async () => {
      stack.stop();
      for (const path of ["/", "/blog", `/blog/${EXISTING}`, "/agents/sage", "/architecture", "/sitemap.xml", "/collections/all", "/products/north-star", "/search?q=agent", "/tools"]) assert.equal(await status(path), 200, path);
      await p.goto("/admin");
      await says("The review desk is closed.");
      assert.equal((await post("/api/import/stories", story("while-down"), auth)).status, 503);
    });
    await context.close();
  } finally {
    await server?.stop();
    stack.stop();
  }
}

async function withoutDatabase() {
  let server;
  try {
    await step("build and start with no database", async () => {
      server = await serve({ NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:9", NEXT_PUBLIC_SUPABASE_ANON_KEY: "none" });
    });
    await step("the public site renders from files and the desk is closed", async () => {
      for (const path of ["/", "/blog", `/blog/${EXISTING}`, "/sitemap.xml", "/about", "/agents", "/agents/sage", "/brand", "/architecture"]) assert.equal(await status(path), 200, path);
      assert.ok((await page$("/sitemap.xml")).includes(EXISTING));
      assert.ok(!(await page$("/sitemap.xml")).includes("we-built-a-ci-gate-then-deleted-it"));
      assert.match(await page$("/admin/login"), /The review desk is closed.*SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY/s);
      assert.equal(await status("/admin"), 307);
      assert.equal((await post("/api/import/stories", {})).status, 503);
    });
  } finally {
    await server?.stop();
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  await withDatabase(browser);
  await withoutDatabase();
  console.log("The whole journey passed.");
} finally {
  await browser.close();
}
