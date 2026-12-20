import { createUsageStore, identifyVisitor } from "@/features/portfolio-chat/server/admission";
import { chatModel, createOpenAIGenerator, inputBudget } from "@/features/portfolio-chat/server/answer";
import { createChatHandler } from "@/features/portfolio-chat/server/handler";
import { portfolioChatEnabled } from "@/lib/portfolio-chat/enabled";
import { portfolioKnowledge } from "@/lib/portfolio-chat/knowledge";

export async function POST(request: Request) {
  if (!portfolioChatEnabled()) return new Response(null, { status: 404 });

  const handle = createChatHandler({
    snapshot: portfolioKnowledge,
    identify: identifyVisitor,
    usage: createUsageStore(),
    budget: inputBudget,
    pricing: chatModel.pricing,
    generate: process.env.OPENAI_API_KEY?.trim() ? createOpenAIGenerator() : undefined,
    log: entry => console.info("portfolio-chat", entry),
  });
  return handle(request);
}
