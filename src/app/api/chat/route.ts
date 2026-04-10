import { NextRequest } from "next/server";
import { runAgent, ChatMessage } from "@/lib/ai/agent";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, sessionId, lang } = body as {
      message: string;
      sessionId: string;
      lang: string;
    };

    if (!message?.trim() || !sessionId?.trim()) {
      return new Response("Missing message or sessionId", { status: 400 });
    }

    // 1. Load conversation history for this session
    const logs = await prisma.chatLog.findMany({
      where: { sessionId },
      orderBy: { timestamp: "asc" },
      take: 20,
    });

    const history: ChatMessage[] = logs.map((log) => ({
      role: log.role as "user" | "assistant",
      content: log.message,
    }));

    // 2. Persist the user message immediately
    await prisma.chatLog.create({
      data: {
        sessionId,
        role: "user",
        message: message.trim(),
      },
    });

    // 3. Run the agent — returns a ReadableStream of text deltas
    console.log(`[/api/chat] session=${sessionId} message="${message.trim().slice(0, 60)}"`);
    const agentStream = await runAgent(message.trim(), history, sessionId, lang ?? "en");

    // 4. Stream back to client while collecting the full response for persistence
    let fullResponse = "";

    const responseStream = new ReadableStream({
      async start(controller) {
        const reader = agentStream.getReader();
        const encoder = new TextEncoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            fullResponse += value;
            controller.enqueue(encoder.encode(value));
          }
        } finally {
          controller.close();
          reader.releaseLock();

          // 5. Persist the completed agent response
          await prisma.chatLog.create({
            data: {
              sessionId,
              role: "assistant",
              message: fullResponse,
            },
          });
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[/api/chat]", err);
    return new Response("Something went wrong", { status: 500 });
  }
}
