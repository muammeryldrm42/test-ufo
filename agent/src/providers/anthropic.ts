// ============================================================
// 🛸 Anthropic Provider
// ============================================================

import Anthropic from "@anthropic-ai/sdk";
import { LLMProvider, LLMRequest, LLMResponse, LLMContentBlock, LLMMessage } from "./types";

export const AnthropicProvider: LLMProvider = {
  name: "anthropic",
  defaultModel: "claude-opus-4-5",
  supportsTools: true,

  isAvailable(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  },

  async call(req: LLMRequest): Promise<LLMResponse> {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    // Convert messages to Anthropic format
    const messages: Anthropic.Messages.MessageParam[] = req.messages
      .filter((m) => m.role !== "system")
      .map((m) => {
        if (typeof m.content === "string") {
          return { role: m.role as "user" | "assistant", content: m.content };
        }
        // Already in Anthropic content block format
        return { role: m.role as "user" | "assistant", content: m.content as Anthropic.Messages.ContentBlockParam[] };
      });

    const res = await client.messages.create({
      model: req.model || this.defaultModel,
      max_tokens: req.maxTokens || 4096,
      system: req.system,
      messages,
      ...(req.tools ? { tools: req.tools as unknown as Anthropic.Messages.Tool[] } : {}),
    });

    const content: LLMContentBlock[] = res.content.map((b) => {
      if (b.type === "text") return { type: "text", text: b.text };
      if (b.type === "tool_use") return { type: "tool_use", id: b.id, name: b.name, input: b.input as Record<string, unknown> };
      return { type: "text", text: "" };
    });

    return {
      content,
      stopReason: (res.stop_reason as LLMResponse["stopReason"]) || "end_turn",
      usage: { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens },
      model: res.model,
      provider: "anthropic",
    };
  },
};
