// A stand-in for OpenRouter: import this file and no chat call leaves the machine.
// The visitor's last message picks the answer.
const real = globalThis.fetch;
export const calls = [];

const chunk = (content, finish_reason = null) => ({ choices: [{ index: 0, delta: { content }, finish_reason }] });
const failure = { error: { code: 502, message: "Provider disconnected unexpectedly" }, ...chunk("", "error") };
const answers = {
  "cut off": [chunk("[PHASE0_COMPLETE] Half a prop"), failure],
  "too long": [chunk("Half a reply"), chunk("", "length"), "[DONE]"],
  "just stops": [chunk("Half a reply")],
  "says nothing": [chunk("", "stop"), "[DONE]"],
};
const whole = [chunk("A whole "), chunk("reply."), chunk("", "stop"), "[DONE]"];

globalThis.fetch = async (input, init) => {
  if (!String(input?.url ?? input).startsWith("https://openrouter.ai/")) return real(input, init);
  const body = JSON.parse(init.body);
  calls.push(body);
  if (!["anthropic/claude-sonnet-5.6", "test/other-model"].includes(body.model)) {
    return Response.json({ error: { code: 404, message: `No endpoints found for ${body.model}.` } }, { status: 404 });
  }
  const said = body.messages.at(-1).content;
  if (said === "refuse") return Response.json({ error: { code: 503, message: "Overloaded" } }, { status: 503 });
  const events = (answers[said] ?? whole).map((e) => `data: ${typeof e === "string" ? e : JSON.stringify(e)}\n\n`);
  const bytes = new TextEncoder().encode(`: OPENROUTER PROCESSING\n\n${events.join("")}`);
  // In small pieces, so events are split across reads as they are on a real line.
  let at = 0;
  return new Response(new ReadableStream({
    async pull(controller) {
      await new Promise((r) => setTimeout(r, 1));
      if (at >= bytes.length) return controller.close();
      controller.enqueue(bytes.slice(at, (at += 40)));
    },
  }));
};
