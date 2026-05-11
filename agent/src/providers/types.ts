// ============================================================
// 🛸 Terminal of UFO — Multi-LLM Provider System
// Unified interface for all AI providers
// ============================================================

export type Provider =
  | "anthropic"
  | "openai"
  | "gemini"
  | "grok"
  | "deepseek"
  | "mistral"
  | "groq"
  | "together"
  | "openrouter"
  | "ollama"
  | "lmstudio"
  | "perplexity";

export interface LLMMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | LLMContentBlock[];
  tool_call_id?: string;
  tool_calls?: LLMToolCall[];
  name?: string;
}

export interface LLMContentBlock {
  type: "text" | "tool_use" | "tool_result";
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  tool_use_id?: string;
  content?: string;
}

export interface LLMToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export interface LLMTool {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface LLMRequest {
  messages: LLMMessage[];
  system?: string;
  tools?: LLMTool[];
  maxTokens?: number;
  temperature?: number;
  model?: string;
}

export interface LLMResponse {
  content: LLMContentBlock[];
  stopReason: "end_turn" | "tool_use" | "max_tokens" | "stop_sequence" | "other";
  usage?: { inputTokens: number; outputTokens: number };
  model: string;
  provider: Provider;
}

export interface LLMProvider {
  name: Provider;
  defaultModel: string;
  supportsTools: boolean;
  call(req: LLMRequest): Promise<LLMResponse>;
  isAvailable(): boolean;
}

// ── Provider Registry & Catalog ───────────────────────────────────────────────

export const PROVIDER_INFO: Record<Provider, {
  name: string;
  envKey: string;
  signupUrl: string;
  defaultModel: string;
  models: string[];
  toolUseSupport: boolean;
  pricing: string;
  notes: string;
}> = {
  anthropic: {
    name: "Anthropic Claude",
    envKey: "ANTHROPIC_API_KEY",
    signupUrl: "https://console.anthropic.com",
    defaultModel: "claude-opus-4-5",
    models: ["claude-opus-4-5", "claude-sonnet-4-5", "claude-haiku-4-5"],
    toolUseSupport: true,
    pricing: "Paid (per token)",
    notes: "Best-in-class tool use, recommended default",
  },
  openai: {
    name: "OpenAI",
    envKey: "OPENAI_API_KEY",
    signupUrl: "https://platform.openai.com",
    defaultModel: "gpt-4o",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "o1-preview", "o1-mini"],
    toolUseSupport: true,
    pricing: "Paid (per token)",
    notes: "Wide model selection, strong tool use",
  },
  gemini: {
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    signupUrl: "https://aistudio.google.com",
    defaultModel: "gemini-1.5-pro",
    models: ["gemini-2.0-flash-exp", "gemini-1.5-pro", "gemini-1.5-flash"],
    toolUseSupport: true,
    pricing: "Free tier available",
    notes: "Free tier 15 RPM is generous",
  },
  grok: {
    name: "xAI Grok",
    envKey: "XAI_API_KEY",
    signupUrl: "https://x.ai",
    defaultModel: "grok-2-latest",
    models: ["grok-2-latest", "grok-2-1212", "grok-beta"],
    toolUseSupport: true,
    pricing: "Paid (per token)",
    notes: "OpenAI-compatible API",
  },
  deepseek: {
    name: "DeepSeek",
    envKey: "DEEPSEEK_API_KEY",
    signupUrl: "https://platform.deepseek.com",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    toolUseSupport: true,
    pricing: "Very cheap (10x cheaper than GPT-4)",
    notes: "Excellent value, R1 reasoner is strong",
  },
  mistral: {
    name: "Mistral AI",
    envKey: "MISTRAL_API_KEY",
    signupUrl: "https://console.mistral.ai",
    defaultModel: "mistral-large-latest",
    models: ["mistral-large-latest", "mistral-small-latest", "codestral-latest", "ministral-8b-latest"],
    toolUseSupport: true,
    pricing: "Paid (per token)",
    notes: "European, strong open weights",
  },
  groq: {
    name: "Groq (fast inference)",
    envKey: "GROQ_API_KEY",
    signupUrl: "https://console.groq.com",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "llama-3.1-70b-versatile", "mixtral-8x7b-32768", "deepseek-r1-distill-llama-70b"],
    toolUseSupport: true,
    pricing: "Generous free tier",
    notes: "Blazing fast, free tier excellent",
  },
  together: {
    name: "Together AI",
    envKey: "TOGETHER_API_KEY",
    signupUrl: "https://together.ai",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    models: ["meta-llama/Llama-3.3-70B-Instruct-Turbo", "Qwen/Qwen2.5-72B-Instruct-Turbo", "deepseek-ai/DeepSeek-V3"],
    toolUseSupport: true,
    pricing: "Paid (open source models cheap)",
    notes: "Best for open source models",
  },
  openrouter: {
    name: "OpenRouter (200+ models)",
    envKey: "OPENROUTER_API_KEY",
    signupUrl: "https://openrouter.ai",
    defaultModel: "anthropic/claude-3.5-sonnet",
    models: ["anthropic/claude-3.5-sonnet", "openai/gpt-4o", "google/gemini-pro-1.5", "meta-llama/llama-3.3-70b-instruct", "deepseek/deepseek-chat"],
    toolUseSupport: true,
    pricing: "Pay per use, no subscription",
    notes: "ONE key = 200+ models",
  },
  ollama: {
    name: "Ollama (local)",
    envKey: "OLLAMA_HOST",
    signupUrl: "https://ollama.ai",
    defaultModel: "llama3.2",
    models: ["llama3.2", "llama3.1", "qwen2.5", "deepseek-r1", "mistral", "codellama"],
    toolUseSupport: true,
    pricing: "FREE (runs on your machine)",
    notes: "Local, private, no API key needed. Default: http://localhost:11434",
  },
  lmstudio: {
    name: "LM Studio (local)",
    envKey: "LMSTUDIO_HOST",
    signupUrl: "https://lmstudio.ai",
    defaultModel: "local-model",
    models: ["whatever you have loaded"],
    toolUseSupport: true,
    pricing: "FREE (local)",
    notes: "Local OpenAI-compatible server. Default: http://localhost:1234",
  },
  perplexity: {
    name: "Perplexity (online search built-in)",
    envKey: "PERPLEXITY_API_KEY",
    signupUrl: "https://docs.perplexity.ai",
    defaultModel: "llama-3.1-sonar-large-128k-online",
    models: ["llama-3.1-sonar-large-128k-online", "llama-3.1-sonar-small-128k-online"],
    toolUseSupport: false,
    pricing: "Paid (per token)",
    notes: "Built-in web search — great for research",
  },
};
