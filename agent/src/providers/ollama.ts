// ============================================================
// 🛸 Ollama Local Provider
// Runs models locally on user's machine — FREE, PRIVATE
// Default host: http://localhost:11434
// ============================================================

import axios from "axios";
import { LLMProvider, LLMRequest, LLMResponse, LLMContentBlock, LLMMessage } from "./types";

interface OllamaMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: { function: { name: string; arguments: Record<string, unknown> } }[];
}

interface OllamaToolDef {
  type: "function";
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

interface OllamaResponse {
  model: string;
  message: {
    role: string;
    content: string;
    tool_calls?: { function: { name: string; arguments: Record<string, unknown> } }[];
  };
  done: boolean;
  done_reason?: string;
  total_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
}

function convertMessagesToOllama(messages: LLMMessage[]): OllamaMessage[] {
  return messages.map((m) => {
    if (typeof m.content === "string") {
      return { role: m.role as OllamaMessage["role"], content: m.content };
    }

    if (m.role === "assistant") {
      const textParts: string[] = [];
      const toolCalls: { function: { name: string; arguments: Record<string, unknown> } }[] = [];
      for (const b of m.content) {
        if (b.type === "text" && b.text) textParts.push(b.text);
        else if (b.type === "tool_use" && b.name) {
          toolCalls.push({ function: { name: b.name, arguments: b.input || {} } });
        }
      }
      return {
        role: "assistant",
        content: textParts.join("\n"),
        ...(toolCalls.length ? { tool_calls: toolCalls } : {}),
      };
    } else {
      // For user/tool messages, extract tool results or text
      const textParts: string[] = [];
      const toolResults: string[] = [];
      for (const b of m.content) {
        if (b.type === "text" && b.text) textParts.push(b.text);
        else if (b.type === "tool_result" && b.content) toolResults.push(b.content);
      }

      if (toolResults.length) {
        return { role: "tool", content: toolResults.join("\n") };
      }
      return { role: "user", content: textParts.join("\n") };
    }
  });
}

export const OllamaProvider: LLMProvider = {
  name: "ollama",
  defaultModel: "llama3.2",
  supportsTools: true,

  isAvailable(): boolean {
    return true; // Ollama always considered available; will fail at call time if not running
  },

  async call(req: LLMRequest): Promise<LLMResponse> {
    const host = process.env.OLLAMA_HOST || "http://localhost:11434";
    const messages = convertMessagesToOllama(req.messages);

    if (req.system) messages.unshift({ role: "system", content: req.system });

    const body: Record<string, unknown> = {
      model: req.model || this.defaultModel,
      messages,
      stream: false,
      options: { temperature: req.temperature ?? 0.7, num_predict: req.maxTokens || 4096 },
    };

    if (req.tools) {
      body.tools = req.tools.map((t): OllamaToolDef => ({
        type: "function",
        function: { name: t.name, description: t.description, parameters: t.input_schema },
      }));
    }

    try {
      const r = await axios.post<OllamaResponse>(`${host}/api/chat`, body, {
        headers: { "Content-Type": "application/json" }, timeout: 300000,
      });

      const msg = r.data.message;
      const content: LLMContentBlock[] = [];

      if (msg.content) content.push({ type: "text", text: msg.content });
      if (msg.tool_calls?.length) {
        for (const tc of msg.tool_calls) {
          content.push({
            type: "tool_use",
            id: `${tc.function.name}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            name: tc.function.name,
            input: tc.function.arguments,
          });
        }
      }

      return {
        content,
        stopReason: msg.tool_calls?.length ? "tool_use" : "end_turn",
        usage: { inputTokens: r.data.prompt_eval_count || 0, outputTokens: r.data.eval_count || 0 },
        model: r.data.model,
        provider: "ollama",
      };
    } catch (e: unknown) {
      const err = e instanceof Error ? e.message : String(e);
      if (err.includes("ECONNREFUSED") || err.includes("connect")) {
        throw new Error(`Ollama not reachable at ${host}. Start Ollama: 'ollama serve' or set OLLAMA_HOST`);
      }
      throw e;
    }
  },
};
