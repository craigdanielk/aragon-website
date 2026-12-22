import assert from "node:assert/strict";
import { test } from "node:test";
import { namedTools } from "../../src/store/tools.ts";

test("a post card lists only tools the text really names", () => {
  assert.deepEqual(namedTools("Postgres, then Next.js, then Postgres again."), ["postgres", "next"]);
  assert.deepEqual(namedTools("Agents react to a cursor in linear time, on the vercel-like PostgresX."), []);
  assert.deepEqual(namedTools("Nothing.\n```\nimport React\n```\nDocker."), ["docker"]);
});
