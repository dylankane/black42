import Anthropic from "@anthropic-ai/sdk";
import { retrieveContext } from "./vectorstore";
import { buildSystemPrompt } from "./prompt";
import { prisma } from "@/lib/db/prisma";
import { sendMail } from "@/lib/email/mailer";
import { staffNotificationEmail, visitorConfirmationEmail } from "@/lib/email/templates";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 1024;
const MAX_HISTORY_TURNS = 10;

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const TOOLS: Anthropic.Tool[] = [
  {
    name: "save_lead",
    description:
      "Save a visitor's contact details once they have explicitly agreed to be reached by one of Black 42's architects. Only call this tool after the visitor has confirmed they want to share their details. Do not call it speculatively.",
    input_schema: {
      type: "object" as const,
      properties: {
        name:         { type: "string", description: "Visitor's full name" },
        email:        { type: "string", description: "Visitor's email address" },
        company_name: { type: "string", description: "Visitor's company name if provided" },
        company_url:  { type: "string", description: "Visitor's company website URL if provided" },
        interest:     { type: "string", description: "Which entity they are interested in: Black 42 | MKG Digital | Boceto | AVA 10 | AI Labs" },
        message:      { type: "string", description: "Brief summary of what the visitor is looking for, drawn from the conversation" },
        budget_range: { type: "string", description: "Budget range if the visitor mentioned it" },
        timeline:     { type: "string", description: "Timeline or urgency if the visitor mentioned it" },
      },
      required: ["name", "email", "interest"],
    },
  },
];

async function executeTool(
  name: string,
  input: Record<string, unknown>,
  sessionId: string,
  lang: string,
): Promise<string> {
  if (name === "save_lead") {
    const leadData = {
      name:        String(input.name),
      email:       String(input.email),
      companyName: input.company_name  ? String(input.company_name)  : null,
      companyUrl:  input.company_url   ? String(input.company_url)   : null,
      interest:    String(input.interest),
      message:     input.message       ? String(input.message)       : null,
      budgetRange: input.budget_range  ? String(input.budget_range)  : null,
      timeline:    input.timeline      ? String(input.timeline)      : null,
      source:      "agent" as const,
      sessionId,
    };

    try {
      await prisma.lead.create({ data: leadData });
    } catch (err) {
      console.error("[save_lead]", err);
      return "Failed to save lead.";
    }

    // Fire both emails — non-blocking, errors logged but not thrown
    const staffEmail = staffNotificationEmail({ ...leadData, sessionId });
    const visitorEmail = visitorConfirmationEmail(lang);

    await Promise.allSettled([
      sendMail({ to: "black42@black42.eu", ...staffEmail }),
      sendMail({ to: leadData.email,       ...visitorEmail }),
    ]);

    return "Lead saved successfully.";
  }
  return "Unknown tool.";
}

async function runAgenticLoop(
  messages: Anthropic.Messages.MessageParam[],
  systemPrompt: string,
  sessionId: string,
  lang: string,
  controller: ReadableStreamDefaultController<string>,
): Promise<void> {
  const currentMessages = [...messages];

  while (true) {
    const stream = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages: currentMessages,
      tools: TOOLS,
      stream: true,
    });

    // Track content blocks by index
    const blocks: Record<number, {
      type: string;
      text?: string;
      toolUseId?: string;
      toolName?: string;
      toolInputJson?: string;
    }> = {};

    let stopReason = "";

    for await (const event of stream) {
      if (event.type === "content_block_start") {
        const idx = event.index;
        if (event.content_block.type === "text") {
          blocks[idx] = { type: "text", text: "" };
        } else if (event.content_block.type === "tool_use") {
          blocks[idx] = {
            type: "tool_use",
            toolUseId: event.content_block.id,
            toolName: event.content_block.name,
            toolInputJson: "",
          };
        }
      } else if (event.type === "content_block_delta") {
        const block = blocks[event.index];
        if (!block) continue;
        if (event.delta.type === "text_delta" && block.type === "text") {
          controller.enqueue(event.delta.text);
          block.text = (block.text ?? "") + event.delta.text;
        } else if (event.delta.type === "input_json_delta" && block.type === "tool_use") {
          block.toolInputJson = (block.toolInputJson ?? "") + event.delta.partial_json;
        }
      } else if (event.type === "message_delta") {
        stopReason = event.delta.stop_reason ?? "";
      }
    }

    // Build assistant content array from completed blocks
    const assistantContent: Anthropic.Messages.ContentBlockParam[] = [];
    const toolCalls: Array<{ id: string; name: string; input: Record<string, unknown> }> = [];

    for (const block of Object.values(blocks)) {
      if (block.type === "text" && block.text) {
        assistantContent.push({ type: "text", text: block.text });
      } else if (block.type === "tool_use") {
        const input = JSON.parse(block.toolInputJson || "{}");
        toolCalls.push({ id: block.toolUseId!, name: block.toolName!, input });
        assistantContent.push({
          type: "tool_use",
          id: block.toolUseId!,
          name: block.toolName!,
          input,
        });
      }
    }

    // No tool calls — done
    if (stopReason !== "tool_use" || toolCalls.length === 0) break;

    currentMessages.push({ role: "assistant", content: assistantContent });

    // Execute each tool and collect results
    const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];
    for (const toolCall of toolCalls) {
      const result = await executeTool(toolCall.name, toolCall.input, sessionId, lang);
      toolResults.push({
        type: "tool_result",
        tool_use_id: toolCall.id,
        content: result,
      });
    }

    currentMessages.push({ role: "user", content: toolResults });
  }
}

export async function runAgent(
  userMessage: string,
  history: ChatMessage[],
  sessionId: string,
  lang: string = "en",
): Promise<ReadableStream<string>> {
  const context = await retrieveContext(userMessage);
  const systemPrompt = buildSystemPrompt(context, lang);
  const trimmedHistory = history.slice(-MAX_HISTORY_TURNS);

  const messages: Anthropic.Messages.MessageParam[] = [
    ...trimmedHistory.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: userMessage },
  ];

  return new ReadableStream<string>({
    async start(controller) {
      try {
        await runAgenticLoop(messages, systemPrompt, sessionId, lang, controller);
        controller.close();
      } catch (err) {
        console.error("[agent] error:", err);
        controller.error(err);
      }
    },
  });
}
