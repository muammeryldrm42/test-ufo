// ============================================================
// 🛸 OpenAI-Compatible Provider
// Used by: OpenAI, Grok, DeepSeek, Groq, Mistral, Together, OpenRouter, LM Studio, Perplexity
// All these expose OpenAI-compatible chat completions API
// ============================================================

import axios from "axios";
import { LLMProvider, LLMRequest, LLMResponse, LLMContentBlock, Provider, LLMMessage } from "./types";

interface OpenAIToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

interface OpenAIChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content?: string | null;
  tool_calls?: OpenAIToolCall[];
  tool_call_id?: string;
  name?: string;
}

interface OpenAIResponse {
  id: string;
  choices: { message: OpenAIChatMessage; finish_reason: string }[];
  usage?: { prompt_tokens: number; completion_tokens: number };
  model: string;
}

interface ProviderConfig {
  baseURL: string;
  envKey: string;
  defaultModel: string;
  authHeader?: (key: string) => Record<string, string>;
  extraHeaders?: Record<string, string>;
}

const CONFIGS: Record<Exclude<Provider, "anthropic" | "gemini" | "ollama">, ProviderConfig> = {
  openai: {
    baseURL: "https://api.openai.com/v1",
    envKey: "OPENAI_API_KEY",
    defaultModel: "gpt-4o",
  },
  grok: {
    baseURL: "https://api.x.ai/v1",
    envKey: "XAI_API_KEY",
    defaultModel: "grok-2-latest",
  },
  deepseek: {
    baseURL: "https://api.deepseek.com/v1",
    envKey: "DEEPSEEK_API_KEY",
    defaultModel: "deepseek-chat",
  },
  mistral: {
    baseURL: "https://api.mistral.ai/v1",
    envKey: "MISTRAL_API_KEY",
    defaultModel: "mistral-large-latest",
  },
  groq: {
    baseURL: "https://api.groq.com/openai/v1",
    envKey: "GROQ_API_KEY",
    defaultModel: "llama-3.3-70b-versatile",
  },
  together: {
    baseURL: "https://api.together.xyz/v1",
    envKey: "TOGETHER_API_KEY",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
  },
  openrouter: {
    baseURL: "https://openrouter.ai/api/v1",
    envKey: "OPENROUTER_API_KEY",
    defaultModel: "anthropic/claude-3.5-sonnet",
    extraHeaders: {
      "HTTP-Referer": "https://terminal-of-ufo.local",
      "X-Title": "Terminal of UFO",
    },
  },
  lmstudio: {
    baseURL: process.env.LMSTUDIO_HOST || "http://localhost:1234/v1",
    envKey: "LMSTUDIO_HOST",
    defaultModel: "local-model",
  },
  perplexity: {
    baseURL: "https://api.perplexity.ai",
    envKey: "PERPLEXITY_API_KEY",
    defaultModel: "llama-3.1-sonar-large-128k-online",
  },
};

function convertMessagesToOpenAI(messages: LLMMessage[]): OpenAIChatMessage[] {
  const out: OpenAIChatMessage[] = [];

  for (const msg of messages) {
    if (typeof msg.content === "string") {
      out.push({ role: msg.role as OpenAIChatMessage["role"], content: msg.content });
      continue;
    }

    // Anthropic-style content blocks → OpenAI format
    const blocks = msg.content;
    if (msg.role === "assistant") {
      const textParts: string[] = [];
      const toolCalls: OpenAIToolCall[] = [];

      for (const b of blocks) {
        if (b.type === "text" && b.text) textParts.push(b.text);
        else if (b.type === "tool_use" && b.id && b.name) {
          toolCalls.push({
            id: b.id, type: "function",
            function: { name: b.name, arguments: JSON.stringify(b.input || {}) },
          });
        }
      }
      out.push({
        role: "assistant",
        content: textParts.join("\n") || null,
        ...(toolCalls.length ? { tool_calls: toolCalls } : {}),
      });
    } else if (msg.role === "user") {
      // Tool results come as user messages in Anthropic but as separate tool messages in OpenAI
      const toolResults = blocks.filter((b) => b.type === "tool_result");
      const textParts = blocks.filter((b) => b.type === "text").map((b) => b.text || "");

      for (const tr of toolResults) {
        out.push({
          role: "tool",
          tool_call_id: tr.tool_use_id || "",
          content: tr.content || "",
        });
      }
      if (textParts.length) {
        out.push({ role: "user", content: textParts.join("\n") });
      }
    } else {
      out.push({
        role: msg.role as OpenAIChatMessage["role"],
        content: blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n"),
      });
    }
  }
  return out;
}

function convertResponseFromOpenAI(res: OpenAIResponse, provider: Provider): LLMResponse {
  const choice = res.choices[0];
  const msg = choice.message;
  const content: LLMContentBlock[] = [];

  if (msg.content) content.push({ type: "text", text: msg.content });
  if (msg.tool_calls?.length) {
    for (const tc of msg.tool_calls) {
      let input: Record<string, unknown> = {};
      try { input = JSON.parse(tc.function.arguments); } catch { /* ignore */ }
      content.push({ type: "tool_use", id: tc.id, name: tc.function.name, input });
    }
  }

  const stopReason: LLMResponse["stopReason"] =
    choice.finish_reason === "tool_calls" ? "tool_use" :
    choice.finish_reason === "stop" ? "end_turn" :
    choice.finish_reason === "length" ? "max_tokens" : "other";

  return {
    content, stopReason,
    usage: res.usage ? { inputTokens: res.usage.prompt_tokens, outputTokens: res.usage.completion_tokens } : undefined,
    model: res.model, provider,
  };
}

export function makeOpenAICompatibleProvider(provider: Exclude<Provider, "anthropic" | "gemini" | "ollama">): LLMProvider {
  const cfg = CONFIGS[provider];

  return {
    name: provider,
    defaultModel: cfg.defaultModel,
    supportsTools: provider !== "perplexity", // Perplexity doesn't support tool use

    isAvailable(): boolean {
      // LM Studio doesn't need an API key
      if (provider === "lmstudio") return true;
      return Boolean(process.env[cfg.envKey]);
    },

    async call(req: LLMRequest): Promise<LLMResponse> {
      const apiKey = process.env[cfg.envKey] || "lm-studio";
      const messages = convertMessagesToOpenAI(req.messages);

      if (req.system) messages.unshift({ role: "system", content: req.system });

      const body: Record<string, unknown> = {
        model: req.model || cfg.defaultModel,
        messages,
        max_tokens: req.maxTokens || 4096,
        temperature: req.temperature ?? 0.7,
      };

      if (req.tools && this.supportsTools) {
        body.tools = req.tools.map((t) => ({
          type: "function",
          function: {
            name: t.name,
            description: t.description,
            parameters: t.input_schema,
          },
        }));
        body.tool_choice = "auto";
      }

      const r = await axios.post<OpenAIResponse>(`${cfg.baseURL}/chat/completions`, body, {
        headers: {
          "Content-Type": "application/json",
          ...(provider !== "lmstudio" ? { Authorization: `Bearer ${apiKey}` } : {}),
          ...(cfg.extraHeaders || {}),
        },
        timeout: 120000,
      });

      return convertResponseFromOpenAI(r.data, provider);
    },
  };
}
