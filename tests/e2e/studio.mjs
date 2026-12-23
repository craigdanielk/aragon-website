// The site inside a stand-in Aurelix Studio, and inside a page that is not it.
import assert from "node:assert/strict";
import http from "node:http";
import { PORTS } from "../support/ports.mjs";

const { studio: STUDIO_PORT, other: OTHER_PORT } = PORTS;
export const STUDIO = `http://localhost:${STUDIO_PORT}`;
const OTHER = `http://localhost:${OTHER_PORT}`;

/** Frames ?url=, keeps every message with its origin, and sizes the frame as the Studio does. */
const HOST = `<!doctype html><body style="margin:0"><script>
  window.got = [];
  const q = new URLSearchParams(location.search);
  const f = document.createElement("iframe");
  addEventListener("message", (e) => {
    if (e.source !== f.contentWindow) return;
    got.push({ origin: e.origin, ...e.data });
    if (e.data.type === "AURELIX_GEOMETRY") f.style.height = Math.round(e.data.height) + "px";
  });
  f.onload = () => { window.loaded = true; };
  f.style.cssText = "border:0;display:block;height:2400px;width:" + (q.get("w") || 1440) + "px";
  f.src = q.get("url");
  document.body.append(f);
  window.tell = (message) => f.contentWindow.postMessage(message, "*");
</script>`;

const listen = (port) => new Promise((resolve, reject) => {
  const server = http.createServer((_, res) => res.writeHead(200, { "Content-Type": "text/html" }).end(HOST));
  server.once("error", reject).listen(port, () => resolve(server));
});
const last = (page) => page.evaluate(() => got.filter((m) => m.type === "AURELIX_GEOMETRY").at(-1));

export async function studioChecks({ browser, site, step, shots, published }) {
  const servers = await Promise.all([STUDIO_PORT, OTHER_PORT].map(listen));
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light", reducedMotion: "reduce" });
  const open = async (host, path, width = 1440, onError = () => {}) => {
    const page = await context.newPage();
    page.on("pageerror", onError);
    await page.goto(`${host}/?w=${width}&url=${encodeURIComponent(site + path)}`);
    await page.waitForFunction(() => window.loaded);
    return page;
  };
  const frameOf = (page) => page.frames().find((f) => f.parentFrame() === page.mainFrame());
  try {
    const contract = await (await fetch(`${site}/api/aurelix/contract`)).json();

    await step("the contract lists what the sitemap lists, and nothing private", async () => {
      const routes = contract.pages.map((p) => p.route);
      const sitemap = [...(await (await fetch(`${site}/sitemap.xml`)).text()).matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
      assert.ok(sitemap.length > 40);
      assert.deepEqual(sitemap.filter((r) => !routes.includes(r)), []);
      assert.ok(routes.includes(published));
      assert.ok(!routes.some((r) => /^\/(admin|api|ip-portfolio)/.test(r)));
    });

    await step(`all ${contract.pages.length} pages in the Studio, two widths: full height, sections as listed, no errors`, async () => {
      const problems = [];
      const jobs = contract.pages.flatMap((p) => [1440, 390].map((width) => ({ ...p, width })));
      const work = async () => {
        for (let job; (job = jobs.shift()); ) {
          const at = `${job.route} ${job.width}`;
          const page = await open(STUDIO, job.route, job.width, (e) => problems.push(`${at}: ${e.message}`));
          // Settled: the size has stopped changing.
          let geometry;
          for (let i = 0, same = 0; i < 40 && same < 3; i++) {
            await page.waitForTimeout(150);
            const now = await last(page);
            same = now && now.height === geometry?.height ? same + 1 : 0;
            geometry = now;
          }
          if (!geometry) problems.push(`${at}: no geometry`);
          else {
            const inside = await frameOf(page).evaluate(() => ({
              full: document.documentElement.scrollHeight, view: innerHeight, end: Math.ceil(document.querySelector("body > footer").getBoundingClientRect().bottom + scrollY),
              tagged: document.querySelectorAll("[data-src]").length,
            }));
            if (inside.full > inside.view + 1 || Math.abs(inside.end - inside.view) > 1) problems.push(`${at}: content ${inside.end}/${inside.full}, frame ${inside.view}`);
            if (inside.tagged) problems.push(`${at}: source tags in a production build`);
            const [listed, drawn] = [job.sections.map((s) => s.key), geometry.sections.map((s) => s.sectionKey)];
            if (JSON.stringify(listed) !== JSON.stringify(drawn)) problems.push(`${at}: listed ${listed}, drawn ${drawn}`);
            for (const s of geometry.sections) if (!(s.width > 0 && s.height > 0 && s.y + s.height <= geometry.height + 1)) problems.push(`${at}: ${s.sectionKey} has a bad box`);
          }
          if (shots && job.width === 1440 && ["home", "agents--sage", "blog", "consultation"].includes(job.slug)) await page.screenshot({ path: `${shots}/studio-${job.slug}.png`, fullPage: true });
          await page.close();
        }
      };
      await Promise.all(Array.from({ length: 6 }, work));
      assert.deepEqual(problems, []);
    });

    await step("the Studio can pick an element; a stranger's messages change nothing", async () => {
      const page = await open(STUDIO, "/about");
      const frame = frameOf(page);
      const cursor = () => frame.evaluate(() => document.documentElement.style.cursor);
      await page.waitForFunction(() => got.length);
      // Right window with the wrong origin, right origin with the wrong window, and a real sibling frame.
      await frame.evaluate((studio) => {
        const data = { type: "AURELIX_PICK_MODE", on: true };
        dispatchEvent(new MessageEvent("message", { data, source: parent, origin: "https://evil.example" }));
        dispatchEvent(new MessageEvent("message", { data, source: window, origin: studio }));
      }, STUDIO);
      await page.evaluate((other) => new Promise((resolve) => {
        const sibling = document.createElement("iframe");
        sibling.onload = resolve;
        sibling.src = other;
        document.body.append(sibling);
      }), `${OTHER}/`);
      await page.frames().find((f) => f.url().startsWith(OTHER)).evaluate(() => parent.frames[0].postMessage({ type: "AURELIX_PICK_MODE", on: true }, "*"));
      await page.waitForTimeout(200);
      assert.equal(await cursor(), "");

      await page.evaluate(() => tell({ type: "AURELIX_PICK_MODE", on: true }));
      await frame.waitForFunction(() => document.documentElement.style.cursor === "crosshair");
      await frame.getByRole("link", { name: /^All \d+ agents$/ }).click();
      await page.waitForFunction(() => got.some((m) => m.type === "AURELIX_SELECT"));
      const { element, origin } = await page.evaluate(() => got.find((m) => m.type === "AURELIX_SELECT"));
      assert.equal(origin, site);
      assert.equal(element.tag, "a");
      assert.equal(element.src, null);
      assert.equal(element.route, "/about", "picking a link does not follow it");
      if (shots) await page.screenshot({ path: `${shots}/studio-pick.png`, fullPage: true });
      await frame.locator("body").press("Escape");
      await page.waitForFunction(() => got.some((m) => m.type === "AURELIX_PICK_MODE_OFF"));
      assert.equal(await cursor(), "");
      await page.close();
    });

    await step("no other site can frame a page, and nobody can frame the desk", async () => {
      const shown = async (host, path) => {
        const page = await open(host, path);
        await page.waitForTimeout(300);
        const url = frameOf(page).url();
        const messages = await page.evaluate(() => got.length);
        await page.close();
        return { shown: url.startsWith(site), messages };
      };
      for (const path of ["/", published, "/agents/sage", "/api/aurelix/contract"]) assert.deepEqual(await shown(OTHER, path), { shown: false, messages: 0 }, path);
      for (const path of ["/admin", "/admin/login", "/admin/", "/%62log"]) for (const host of [STUDIO, OTHER]) assert.deepEqual(await shown(host, path), { shown: false, messages: 0 }, `${path} in ${host}`);
      assert.equal((await shown(STUDIO, "/")).shown, true, "the refusals above mean something");
    });

    await step("even without that header the bridge stays silent for a stranger", async () => {
      await context.route(`${site}/**`, async (route) => {
        const response = await route.fetch();
        const headers = response.headers();
        delete headers["content-security-policy"];
        await route.fulfill({ response, headers });
      });
      const page = await open(OTHER, "/about");
      const frame = frameOf(page);
      await frame.getByRole("heading", { level: 1 }).waitFor();
      await page.evaluate(() => tell({ type: "AURELIX_PICK_MODE", on: true }));
      await page.waitForTimeout(800);
      assert.deepEqual(await page.evaluate(() => got), []);
      assert.deepEqual(await frame.evaluate(() => [document.documentElement.style.cursor, document.documentElement.dataset.framed]), ["", undefined]);
      const control = await open(STUDIO, "/about");
      await control.waitForFunction(() => got.length, undefined, { timeout: 10_000 });
      await context.unrouteAll({ behavior: "ignoreErrors" }); // Prefetches may still be on their way.
    });
  } finally {
    await context.close();
    for (const server of servers) server.close();
  }
}
