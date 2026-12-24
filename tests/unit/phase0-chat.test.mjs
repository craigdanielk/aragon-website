import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { calls } from "../support/openrouter.mjs";

// The route uses the "@/" shorthand, which only the site's own build knows.
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? new URL(`../../src/${name.slice(2)}.ts`, import.meta.url).href : name, context),
});
process.env.OPENROUTER_API_KEY = "none";
delete process.env.PHASE0_CHAT_MODEL;
const route = "../../src/app/api/phase0/chat/route.ts";
const { POST } = await import(route);

async function say(content, post = POST) {
  const response = await post(new Request("http://localhost/api/phase0/chat", {
    method: "POST", body: JSON.stringify({ messages: [{ role: "user", content }] }),
  }));
  const text = await response.text();
  return { status: response.status, text, done: text.includes("data: [DONE]") };
}

test("a whole reply arrives and is marked as finished", async () => {
  const reply = await say("Hello");
  assert.equal(reply.status, 200);
  const said = [...reply.text.matchAll(/^data: (\{.*)$/gm)].map((m) => JSON.parse(m[1]).text).join("");
  assert.equal(said, "A whole reply.");
  assert.ok(reply.done);
  const { model, stream, max_tokens } = calls.at(-1);
  assert.deepEqual({ model, stream }, { model: "anthropic/claude-sonnet-5.6", stream: true });
  assert.ok(max_tokens >= 8000, "room for the model's thinking as well as its reply");
});

test("a reply that breaks off is never marked as finished", async () => {
  for (const kind of ["cut off", "too long", "just stops", "says nothing"]) {
    const reply = await say(kind);
    assert.equal(reply.status, 200, kind);
    assert.equal(reply.done, false, kind);
  }
});

test("a refused call is an error, without the provider's own words", async () => {
  const reply = await say("refuse");
  assert.equal(reply.status, 502);
  assert.doesNotMatch(reply.text, /Overloaded/);
});

test("a setting changes the model", async () => {
  process.env.PHASE0_CHAT_MODEL = "test/other-model";
  const other = await import(`${route}?other-model`);
  assert.ok((await say("Hello", other.POST)).done);
  assert.equal(calls.at(-1).model, "test/other-model");
});
