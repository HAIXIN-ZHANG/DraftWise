import type OpenAI from "openai";
import { apiError, type ApiError } from "./api-error.js";
import { logPolishMetadata, sanitizeError, type SafeError } from "./logger.js";
import {
  openaiTimeoutMs,
  overallTimeoutMs,
  qualityModelFallbacks,
  reasoningByModel,
  type PolishQuality,
  type PolishStyle,
} from "./polish-options.js";
import { buildSystemPrompt } from "./prompt.js";

export type PolishWithFallbackParams = {
  requestId?: string;
  text: string;
  style: PolishStyle;
  quality: PolishQuality;
  note?: string;
};

export type PolishWithFallbackResult = {
  text: string;
  model: string;
  fallbackUsed: boolean;
  attemptCount: number;
  usage?: { input_tokens: number; output_tokens: number };
};

class EmptyOpenAIResponseError extends Error {
  code = "empty_response";

  constructor() {
    super("OpenAI returned an empty response.");
    this.name = "EmptyOpenAIResponseError";
  }
}

export async function polishWithFallback(
  openai: OpenAI,
  params: PolishWithFallbackParams,
  { allowFallback = true } = {},
): Promise<PolishWithFallbackResult> {
  const deadline = performance.now() + overallTimeoutMs;
  const models = qualityModelFallbacks[params.quality];
  let lastError: unknown;

  // Fallbacks are for transient/provider issues, not for validation errors.
  for (const [index, model] of models.entries()) {
    const attemptStartedAt = Date.now();
    const attemptStart = performance.now();
    const limit = Math.min(openaiTimeoutMs, Math.floor(deadline - attemptStart));
    const expired = () => performance.now() >= attemptStart + limit;
    const timeoutError = () => Object.assign(new Error("Rewrite attempt timed out."), { code: "timeout" });
    if (limit <= 0) throw timeoutError();

    try {
      const response = await openai.responses.create(
        {
          model,
          reasoning: { effort: reasoningByModel[model] },
          input: [
            { role: "developer", content: buildSystemPrompt(params.style) },
            { role: "user", content: JSON.stringify({ text: params.text, note: params.note }) },
          ],
          store: false,
        },
        {
          timeout: limit,
          signal: AbortSignal.timeout(limit),
          maxRetries: 0,
        },
      );

      if (expired()) throw timeoutError();
      // The SDK's output_text can also include partial or intermediate text.
      if (response.status !== "completed" || response.error) {
        throw new Error("OpenAI did not complete the rewrite.");
      }
      const drafts: string[] = [];
      for (const item of response.output) {
        if (item.type !== "message") continue;
        if (item.status !== "completed" || item.content.some((part) => part.type === "refusal")) {
          throw new Error("OpenAI did not return a complete draft.");
        }
        if ("phase" in item && item.phase === "commentary") continue;
        for (const part of item.content) {
          if (part.type === "output_text") drafts.push(part.text);
        }
      }
      const polishedText = drafts.join("").trim();

      if (!polishedText) {
        throw new EmptyOpenAIResponseError();
      }

      const actualModel = response.model || model;
      logPolishMetadata({
        requestId: params.requestId,
        style: params.style,
        quality: params.quality,
        model: actualModel,
        durationMs: Date.now() - attemptStartedAt,
        success: true,
        attempt: index + 1,
        fallback: index > 0,
        hasNote: Boolean(params.note),
      });

      return {
        text: polishedText,
        ...(response.usage ? { usage: response.usage } : {}),
        model: actualModel,
        fallbackUsed: index > 0,
        attemptCount: index + 1,
      };
    } catch (cause) {
      // The SDK may finish reading a response after its request timer expires.
      const error = expired() ? timeoutError() : cause;
      lastError = error;
      const safeError = sanitizeError(error);
      const willFallback = allowFallback && index < models.length - 1 && shouldFallback(safeError);

      logPolishMetadata({
        requestId: params.requestId,
        style: params.style,
        quality: params.quality,
        model,
        durationMs: Date.now() - attemptStartedAt,
        success: false,
        error: safeError,
        attempt: index + 1,
        fallback: index > 0,
        willFallback,
        hasNote: Boolean(params.note),
      });

      if (!willFallback) {
        throw error;
      }
    }
  }

  throw lastError;
}

export function openAIErrorToApiError(error: unknown): { status: number; error: ApiError } {
  const safeError = sanitizeError(error);

  if (safeError.code === "empty_response") {
    return {
      status: 502,
      error: apiError("openai_empty_response", "OpenAI returned an empty response.", { retryable: true }),
    };
  }

  if (isTimeoutError(safeError)) {
    return {
      status: 504,
      error: apiError("openai_timeout", "OpenAI request timed out. Please try again.", { retryable: true }),
    };
  }

  if (safeError.status === 429 && !isQuotaError(safeError)) {
    return {
      status: 429,
      error: apiError("openai_rate_limited", "OpenAI rate limit was reached. Please try again later.", {
        retryable: true,
      }),
    };
  }

  return {
    status: 502,
    error: apiError("openai_error", "Failed to polish text.", {
      retryable: shouldFallback(safeError),
    }),
  };
}

function isQuotaError(error: SafeError) {
  return (
    error.code === "insufficient_quota" ||
    error.type === "insufficient_quota" ||
    error.code === "billing_hard_limit_reached"
  );
}

function shouldFallback(error: SafeError) {
  if (isQuotaError(error)) return false;
  // Keep this conservative so bad requests fail quickly instead of spending extra calls.
  if (error.status === 408 || error.status === 409 || error.status === 429) {
    return true;
  }

  if (typeof error.status === "number" && error.status >= 500) {
    return true;
  }

  if (error.code === "model_not_found") {
    return true;
  }

  return isTimeoutError(error) || isConnectionError(error);
}

function isTimeoutError(error: SafeError) {
  const name = error.name?.toLowerCase() ?? "";
  const code = error.code?.toLowerCase() ?? "";
  return name.includes("timeout") || code.includes("timeout");
}

function isConnectionError(error: SafeError) {
  const name = error.name?.toLowerCase() ?? "";
  const code = error.code?.toLowerCase() ?? "";
  return name.includes("connection") || code.includes("connection");
}
