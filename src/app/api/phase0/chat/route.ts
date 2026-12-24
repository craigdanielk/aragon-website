import { eventData } from "@/lib/event-stream";
import { PHASE0_SYSTEM_PROMPT } from "@/lib/phase0-system-prompt";
import { clip, isForeignOrigin, isRateLimited, readJson } from "@/lib/server/request-guard";

const MODEL = process.env.PHASE0_CHAT_MODEL || "anthropic/claude-sonnet-5.6";
// The model thinks before it writes, and that counts here too: too low cuts replies off.
const MAX_REPLY_TOKENS = 8192;

// Enough for a long consultation, too little to be a free general-purpose model.
const MAX_MESSAGES = 80;
const MAX_MESSAGE_CHARS = 12_000;
const MAX_CONTEXT_CHARS = 20_000;

const refuse = (status: number, error: string) => Response.json({ error }, { status });

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  try {
    if (isForeignOrigin(request)) return refuse(403, "Not allowed");
    if (isRateLimited(request, "phase0-chat", 60)) {
      return refuse(429, "Too many messages. Please try again in a few minutes.");
    }
    const read = await readJson(request, 512 * 1024);
    if (!read.ok) return refuse(read.status, read.error);
    const body = (read.value ?? {}) as { messages?: unknown; businessContext?: unknown };

    if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (body.messages.length > MAX_MESSAGES) {
      return refuse(413, "This conversation is too long. Save it and start a new one.");
    }
    // Only the visitor and the assistant speak here; a caller cannot add instructions.
    const messages: Message[] = body.messages.flatMap((m) => {
      const content = clip(m?.content, MAX_MESSAGE_CHARS);
      return content ? [{ role: m.role === "assistant" ? "assistant" : "user", content }] : [];
    });
    if (messages.length === 0) return refuse(400, "Messages required");

    if (!OPENROUTER_API_KEY) {
      return new Response(
        JSON.stringify({
          error: "API not configured. Please contact craigdanielk@gmail.com directly.",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = body.businessContext
      ? `## BUSINESS INTELLIGENCE (pre-extracted from client website)\n${JSON.stringify(body.businessContext, null, 2).slice(0, MAX_CONTEXT_CHARS)}\n\n---\n\n${PHASE0_SYSTEM_PROMPT}`
      : PHASE0_SYSTEM_PROMPT;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_REPLY_TOKENS,
        stream: true,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenRouter API error:", response.status, errText);
      return new Response(
        JSON.stringify({ error: "Failed to get response from AI" }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    // Passes the text on as Server-Sent Events. [DONE] is sent only after a whole
    // reply; the page treats a stream that ends without it as a failure.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: string) => controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        try {
          let hasText = false;
          let finished = false;
          for await (const data of response.body ? eventData(response.body) : []) {
            if (data === "[DONE]") {
              finished = true;
              break;
            }
            const event = JSON.parse(data);
            const choice = event.choices?.[0];
            if (event.error || ["error", "length", "content_filter"].includes(choice?.finish_reason)) {
              throw new Error(`Reply stopped: ${event.error?.message ?? choice.finish_reason}`);
            }
            const text = choice?.delta?.content;
            if (text) {
              hasText = true;
              send(JSON.stringify({ text }));
            }
          }
          if (!finished || !hasText) throw new Error(finished ? "Reply was empty" : "Reply ended early");
          send("[DONE]");
        } catch (err) {
          console.error("Stream error:", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Phase0 chat error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process request" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
