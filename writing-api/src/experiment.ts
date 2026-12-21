import OpenAI from "openai";
import { buildSystemPrompt } from "./prompt.js";
import { qualityToModel } from "./polish-options.js";
import { polishWithFallback } from "./openai-polish.js";

export const model = qualityToModel.balanced;
export const prompt = buildSystemPrompt("professional");

// CLI-only experiment adapter. The public API never accepts a model or fallback policy.
export function createSampler(apiKey: string) {
  const client = new OpenAI({ apiKey, baseURL: "https://api.openai.com/v1", maxRetries: 0 });
  return async (text: string) => {
    const result = await polishWithFallback(
      client,
      { text, quality: "balanced", style: "professional" },
      { allowFallback: false },
    );
    if (result.fallbackUsed || !result.usage) throw new Error("Study needs first-model token metadata");
    return {
      text: result.text,
      model: result.model,
      inputTokens: result.usage.input_tokens,
      outputTokens: result.usage.output_tokens,
    };
  };
}
