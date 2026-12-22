import { PHASE0_SYSTEM_PROMPT } from "@/lib/phase0-system-prompt";
import { clip, isForeignOrigin, isRateLimited, readJson } from "@/lib/server/request-guard";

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
        model: "anthropic/claude-sonnet-4",
        max_tokens: 2048,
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

    // Stream the response back to the client as Server-Sent Events
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                if (data === "[DONE]") {
                  controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
                  continue;
                }

                try {
                  const parsed = JSON.parse(data);
                  const text = parsed.choices?.[0]?.delta?.content;

                  if (text) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
                    );
                  }
                } catch {
                  // Skip malformed JSON lines
                }
              }
            }
          }

          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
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
