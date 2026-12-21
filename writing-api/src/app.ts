import express, { type NextFunction, type Request, type Response } from "express";
import { randomBytes } from "node:crypto";
import OpenAI from "openai";
import { apiError, sendApiError } from "./api-error.js";
import { requireToken } from "./auth.js";
import { getMissingRuntimeConfig, getOpenAIApiKey } from "./config.js";
import { openAIErrorToApiError, polishWithFallback } from "./openai-polish.js";

import { parsePolishRequest } from "./polish-request.js";
import { rateLimitPolish } from "./rate-limit.js";

let openAIClient: OpenAI | undefined;
let openAIClientApiKey: string | undefined;

export const app = express();

app.disable("x-powered-by");
// Create the request ID before body parsing so JSON syntax errors can still be traced.
app.use((_req, res, next) => {
  // Retain the 21-character URL-safe IDs expected by existing clients.
  const requestId = randomBytes(16).toString("base64url").slice(0, 21);
  res.locals.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
});
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_req, res) => {
  const missing = getMissingRuntimeConfig();

  if (missing.length > 0) {
    res.status(503).json({
      ok: false,
      missing,
    });
    return;
  }

  res.json({ ok: true });
});

app.post("/polish", requireToken, rateLimitPolish, async (req, res) => {
  const startedAt = Date.now();
  const createdAt = new Date(startedAt).toISOString();
  const requestId = res.locals.requestId as string | undefined;
  const parsed = parsePolishRequest(req.body);

  if (!parsed.ok) {
    sendApiError(res, parsed.status, parsed.error);
    return;
  }

  const openAIApiKey = getOpenAIApiKey();

  if (!openAIApiKey) {
    sendApiError(res, 500, apiError("missing_config", "OPENAI_API_KEY is not configured."));
    return;
  }

  try {
    const result = await polishWithFallback(getOpenAIClient(openAIApiKey), { ...parsed.value, requestId });

    res.json({
      text: result.text,
      meta: {
        requestId,
        style: parsed.value.style,
        quality: parsed.value.quality,
        model: result.model,
        durationMs: Date.now() - startedAt,
        fallbackUsed: result.fallbackUsed,
        attemptCount: result.attemptCount,
        hasNote: Boolean(parsed.value.note),
        inputChars: parsed.value.text.length,
        outputChars: result.text.length,
        createdAt,
      },
    });
  } catch (error) {
    const apiFailure = openAIErrorToApiError(error);
    sendApiError(res, apiFailure.status, apiFailure.error);
  }
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (isBodyTooLargeError(err)) {
    sendApiError(res, 413, apiError("request_too_large", "Request body is too large."));
    return;
  }

  if (
    err &&
    typeof err === "object" &&
    "status" in err &&
    typeof err.status === "number" &&
    Number.isInteger(err.status) &&
    err.status >= 400 &&
    err.status < 500
  ) {
    const type = "type" in err ? err.type : undefined;
    const failure =
      type === "charset.unsupported"
        ? apiError("unsupported_charset", "Use UTF-8 for JSON.")
        : type === "entity.parse.failed"
          ? apiError("invalid_json", "Invalid JSON body.")
          : apiError("invalid_body", "Cannot parse this request body.");
    sendApiError(res, err.status, failure);
    return;
  }
  sendApiError(res, 500, apiError("unexpected_error", "Unexpected server error."));
});

function isBodyTooLargeError(error: unknown) {
  return Boolean(error && typeof error === "object" && (error as Record<string, unknown>).type === "entity.too.large");
}

function getOpenAIClient(apiKey: string) {
  if (!openAIClient || openAIClientApiKey !== apiKey) {
    openAIClient = new OpenAI({ apiKey });
    openAIClientApiKey = apiKey;
  }

  return openAIClient;
}
