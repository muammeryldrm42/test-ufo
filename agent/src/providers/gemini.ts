// ============================================================
// 🛸 Google Gemini Provider
// ============================================================

import axios from "axios";
import { LLMProvider, LLMRequest, LLMResponse, LLMContentBlock, LLMMessage } from "./types";

interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args: Record<string, unknown> };
  functionResponse?: { name: string; response: { result: string } };
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

interface GeminiResponse {
  candidates: { content: { parts: GeminiPart[] }; finishReason: string }[];
  usageMetadata?: { promptTokenCount: number; candidatesTokenCount: number };
  modelVersion?: string;
}

function convertMessagesToGemini(messages: LLMMessage[]): { contents: GeminiContent[]; systemInstruction?: { parts: GeminiPart[] } } {
  const contents: GeminiContent[] = [];
  let systemInstruction: { parts: GeminiPart[] } | undefined;

  for (const msg of messages) {
    if (msg.role === "system") {
      const text = typeof msg.content === "string" ? msg.content : msg.content.map((b) => b.text || "").join("\n");
      systemInstruction = { parts: [{ text }] };
      continue;
    }

    const role: "user" | "model" = msg.role === "assistant" ? "model" : "user";
    const parts: GeminiPart[] = [];

    if (typeof msg.content === "string") {
      parts.push({ text: msg.content });
    } else {
      for (const b of msg.content) {
        if (b.type === "text" && b.text) parts.push({ text: b.text });
        else if (b.type === "tool_use" && b.name) {
          parts.push({ functionCall: { name: b.name, args: b.input || {} } });
        } else if (b.type === "tool_result" && b.content) {
          parts.push({
            functionResponse: {
              name: b.tool_use_id || "tool",
              response: { result: b.content },
            },
          });
        }
      }
    }
    if (parts.length) contents.push({ role, parts });
  }

  return { contents, systemInstruction };
}

export const GeminiProvider: LLMProvider = {
  name: "gemini",
  defaultModel: "gemini-1.5-pro",
  supportsTools: true,

  isAvailable(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  },

  async call(req: LLMRequest): Promise<LLMResponse> {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = req.model || this.defaultModel;

    const { contents, systemInstruction } = convertMessagesToGemini(req.messages);

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        maxOutputTokens: req.maxTokens || 4096,
        temperature: req.temperature ?? 0.7,
      },
      ...(systemInstruction ? { systemInstruction } : {}),
      ...(req.system && !systemInstruction ? { systemInstruction: { parts: [{ text: req.system }] } } : {}),
    };

    if (req.tools) {
      body.tools = [{
        functionDeclarations: req.tools.map((t) => ({
          name: t.name,
          description: t.description,
          parameters: t.input_schema,
        })),
      }];
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const r = await axios.post<GeminiResponse>(url, body, {
      headers: { "Content-Type": "application/json" }, timeout: 120000,
    });

    const candidate = r.data.candidates[0];
    const content: LLMContentBlock[] = [];

    for (const part of candidate.content.parts) {
      if (part.text) content.push({ type: "text", text: part.text });
      else if (part.functionCall) {
        content.push({
          type: "tool_use",
          id: `${part.functionCall.name}_${Date.now()}`,
          name: part.functionCall.name,
          input: part.functionCall.args,
        });
      }
    }

    return {
      content,
      stopReason: candidate.finishReason === "STOP" ? "end_turn" :
                  candidate.finishReason === "MAX_TOKENS" ? "max_tokens" : "other",
      usage: r.data.usageMetadata ? {
        inputTokens: r.data.usageMetadata.promptTokenCount,
        outputTokens: r.data.usageMetadata.candidatesTokenCount,
      } : undefined,
      model: r.data.modelVersion || model,
      provider: "gemini",
    };
  },
};
