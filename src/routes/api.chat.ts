import { createFileRoute } from "@tanstack/react-router";
import {
  chatSchema,
  adviceInstructions,
  messageSchema,
  messageText,
  threadTitle,
  type FarmMessage,
} from "@/lib/agri-shared";
import {
  buildDecisionPrompt,
  buildFallbackDecision,
  parseDecisionJson,
  toGeminiParts,
} from "@/lib/gemini-decision";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";

const GEMINI_MODEL = "gemini-2.5-flash";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin)
          return Response.json({ error: "This request is not allowed." }, { status: 403 });

        let body: z.infer<typeof chatSchema>;
        try {
          const raw = await request.text();
          if (raw.length > 10000000)
            return Response.json({ error: "Please use a smaller photo." }, { status: 413 });
          body = chatSchema.parse(JSON.parse(raw));
        } catch {
          return Response.json(
            { error: "Please enter a valid farming question and a JPEG, PNG or WebP photo." },
            { status: 400 },
          );
        }

        const geminiKey = process.env["GEMINI_API_KEY"]?.trim();
        const latestMessage = body.messages.at(-1)!;
        const latestText = messageText(latestMessage);
        const hasImage = latestMessage.parts.some((p) => p.type === "file");

        // Structured Dashboard Decision mode (JSON)
        if (body.mode === "decision") {
          if (!geminiKey) {
            const fallback = buildFallbackDecision(
              latestText,
              body.language,
              body.profile,
              hasImage,
            );
            return Response.json({ decision: fallback });
          }

          try {
            const response = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(geminiKey)}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: request.signal,
                body: JSON.stringify({
                  system_instruction: {
                    parts: [
                      {
                        text: buildDecisionPrompt(body.language, body.profile, body.weatherSummary),
                      },
                    ],
                  },
                  contents: body.messages.map((m) => ({
                    role: m.role === "assistant" ? "model" : "user",
                    parts: toGeminiParts(m),
                  })),
                  generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.35,
                  },
                }),
              },
            );

            if (!response.ok) {
              throw new Error(`Gemini HTTP ${response.status}`);
            }

            const payload = (await response.json()) as {
              candidates?: Array<{
                content?: { parts?: Array<{ text?: string }> };
              }>;
            };
            const text =
              payload.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
            const parsed = parseDecisionJson(text);
            if (parsed) {
              return Response.json({ decision: { ...parsed, isDemoFallback: false } });
            }
          } catch (error) {
            if (request.signal.aborted) {
              return Response.json({ error: "Request cancelled." }, { status: 499 });
            }
            console.error("Jay Kisan Gemini decision fallback:", error);
          }

          const fallback = buildFallbackDecision(latestText, body.language, body.profile, hasImage);
          return Response.json({ decision: fallback });
        }

        // Standard SSE chat mode (supports Supabase persistence when authenticated)
        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const authorization = request.headers.get("authorization");
        if (authorization && !authorization.startsWith("Bearer "))
          return Response.json({ error: "Please sign in again." }, { status: 401 });
        const token = authorization?.slice(7);
        const db =
          url && key && token
            ? createClient<Database>(url, key, {
                auth: { persistSession: false, autoRefreshToken: false },
                global: {
                  headers: { Authorization: `Bearer ${token}` },
                  fetch: (input, init) => {
                    const headers = new Headers(init?.headers);
                    headers.set("apikey", key);
                    return fetch(input, { ...init, headers });
                  },
                },
              })
            : null;
        let userId: string | null = null;
        let history: FarmMessage[] = body.messages;
        if (token) {
          if (!db)
            return Response.json(
              { error: "Saved chats are temporarily unavailable." },
              { status: 503 },
            );
          const { data, error } = await db.auth.getUser(token);
          if (error || !data.user)
            return Response.json(
              { error: "Please sign in again to continue this saved conversation." },
              { status: 401 },
            );
          userId = data.user.id;
          const { data: thread, error: readError } = await db
            .from("conversations")
            .select("messages")
            .eq("id", body.threadId)
            .eq("user_id", userId)
            .maybeSingle();
          if (readError || !thread)
            return Response.json(
              { error: "This conversation could not be found." },
              { status: 404 },
            );
          const stored = z.array(messageSchema).safeParse(thread.messages);
          if (!stored.success)
            return Response.json(
              { error: "This conversation could not be loaded." },
              { status: 500 },
            );
          const latest = body.messages.at(-1);
          if (!latest) return Response.json({ error: "Please enter a question." }, { status: 400 });
          history = stored.data.at(-1)?.id === latest.id ? stored.data : [...stored.data, latest];
          if (history.length > 200)
            return Response.json(
              { error: "Please start a new conversation to continue." },
              { status: 400 },
            );
          const { error: saveError } = await db
            .from("conversations")
            .update({
              messages: history,
              title: threadTitle(history[0] ?? latest),
              updated_at: new Date().toISOString(),
            })
            .eq("id", body.threadId)
            .eq("user_id", userId);
          if (saveError)
            return Response.json(
              { error: "Your question could not be saved. Please try again." },
              { status: 500 },
            );
        }

        const encoder = new TextEncoder();
        let completed = "";
        const assistantId = crypto.randomUUID();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (value: object) =>
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(value)}\n\n`));
            try {
              if (!geminiKey) {
                const fallback = buildFallbackDecision(
                  latestText,
                  body.language,
                  body.profile,
                  hasImage,
                );
                completed = `### ${fallback.crop} — ${fallback.diseaseName}\n\n${fallback.summaryForSpeech}\n\n**Next Steps:**\n${fallback.nextBestActions.map((step, idx) => `${idx + 1}. ${step}`).join("\n")}`;
                send({ type: "text", text: completed });
              } else {
                const geminiRes = await fetch(
                  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse&key=${encodeURIComponent(geminiKey)}`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    signal: request.signal,
                    body: JSON.stringify({
                      system_instruction: {
                        parts: [{ text: adviceInstructions(body.language) }],
                      },
                      contents: history.map((m) => ({
                        role: m.role === "assistant" ? "model" : "user",
                        parts: toGeminiParts(m),
                      })),
                    }),
                  },
                );

                if (!geminiRes.ok || !geminiRes.body) {
                  throw new Error(`Gemini stream error (${geminiRes.status})`);
                }

                const reader = geminiRes.body.getReader();
                const decoder = new TextDecoder();
                let sseBuffer = "";
                while (true) {
                  const chunk = await reader.read();
                  if (chunk.done) break;
                  sseBuffer += decoder.decode(chunk.value, { stream: true });
                  const lines = sseBuffer.split("\n");
                  sseBuffer = lines.pop() ?? "";
                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith("data:")) continue;
                    const jsonStr = trimmed.slice(5).trim();
                    if (!jsonStr || jsonStr === "[DONE]") continue;
                    try {
                      const event = JSON.parse(jsonStr) as {
                        candidates?: Array<{
                          content?: { parts?: Array<{ text?: string }> };
                        }>;
                      };
                      const delta =
                        event.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ??
                        "";
                      if (delta) {
                        completed += delta;
                        send({ type: "text", text: delta });
                      }
                    } catch {
                      /* ignore partial JSON chunk */
                    }
                  }
                }
              }

              if (!completed) throw new Error("The assistant returned no advice.");
              if (db && userId) {
                const response: FarmMessage = {
                  id: assistantId,
                  role: "assistant",
                  parts: [{ type: "text", text: completed }],
                };
                const { error } = await db
                  .from("conversations")
                  .update({
                    messages: [...history, response],
                    updated_at: new Date().toISOString(),
                  })
                  .eq("id", body.threadId)
                  .eq("user_id", userId);
                if (error) {
                  send({
                    type: "error",
                    message: "The answer is shown, but could not be saved. Copy it before leaving.",
                  });
                  return;
                }
              }
              send({ type: "done", id: assistantId });
            } catch (error) {
              if (request.signal.aborted) return;
              console.error("Jay Kisan generation failure", error);
              const fallback = buildFallbackDecision(
                latestText,
                body.language,
                body.profile,
                hasImage,
              );
              const text = `### ${fallback.crop} — ${fallback.diseaseName}\n\n${fallback.summaryForSpeech}`;
              send({ type: "text", text });
              send({ type: "done", id: assistantId });
            } finally {
              try {
                controller.close();
              } catch {
                /* The stream was already closed. */
              }
            }
          },
        });
        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
