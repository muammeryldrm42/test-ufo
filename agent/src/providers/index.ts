// ============================================================
// 🛸 Provider Registry
// Single entry point — get any provider by name
// ============================================================

import { LLMProvider, Provider, PROVIDER_INFO } from "./types";
import { AnthropicProvider } from "./anthropic";
import { GeminiProvider } from "./gemini";
import { OllamaProvider } from "./ollama";
import { makeOpenAICompatibleProvider } from "./openaiCompatible";

const PROVIDERS: Record<Provider, LLMProvider> = {
  anthropic: AnthropicProvider,
  gemini: GeminiProvider,
  ollama: OllamaProvider,
  openai:     makeOpenAICompatibleProvider("openai"),
  grok:       makeOpenAICompatibleProvider("grok"),
  deepseek:   makeOpenAICompatibleProvider("deepseek"),
  mistral:    makeOpenAICompatibleProvider("mistral"),
  groq:       makeOpenAICompatibleProvider("groq"),
  together:   makeOpenAICompatibleProvider("together"),
  openrouter: makeOpenAICompatibleProvider("openrouter"),
  lmstudio:   makeOpenAICompatibleProvider("lmstudio"),
  perplexity: makeOpenAICompatibleProvider("perplexity"),
};

export function getProvider(name: Provider): LLMProvider {
  const p = PROVIDERS[name];
  if (!p) throw new Error(`Unknown provider: ${name}. Available: ${Object.keys(PROVIDERS).join(", ")}`);
  return p;
}

export function getAvailableProviders(): { name: Provider; info: typeof PROVIDER_INFO[Provider]; supportsTools: boolean }[] {
  return (Object.keys(PROVIDERS) as Provider[])
    .filter((p) => PROVIDERS[p].isAvailable())
    .map((p) => ({ name: p, info: PROVIDER_INFO[p], supportsTools: PROVIDERS[p].supportsTools }));
}

export function detectDefaultProvider(): Provider {
  // Priority order
  const priority: Provider[] = ["anthropic", "openai", "gemini", "groq", "deepseek", "openrouter", "ollama"];
  for (const p of priority) {
    if (PROVIDERS[p].isAvailable()) return p;
  }
  return "anthropic";
}

export { PROVIDER_INFO };
export type { Provider, LLMProvider };
