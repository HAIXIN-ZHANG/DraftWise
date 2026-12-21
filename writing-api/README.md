# DraftWise writing API · 0.2.0

The original writing service is retired. This loopback-only API is a local experiment in editing engineering messages. The [browser comparison](../site/) and [Shortcut](../shortcuts/) run without it.

## Local setup

From this directory, use Node.js 24.2+ and pnpm 10.24.0.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run check
pnpm run build
pnpm run test:startup
```

Tests use artificial responses. For optional live use, copy `.env.example` to `.env`, replace both placeholders, then run `pnpm start`. Use a long random `API_TOKEN` and keep `OPENAI_API_KEY` on the server. Live drafts and notes go to OpenAI and can incur charges. Use only material you may share. The app sets `store: false`, logs request metadata and keeps no draft cache.

## Contract

The default address is `http://127.0.0.1:3000` (override `PORT`). `GET /health` checks for both settings, returning 503 if missing. It makes no provider request.

Send UTF-8 JSON to `POST /polish` with `X-API-Token`. The body limit is 32 KiB. Provide nonblank `text` (up to 8,000 UTF-16 code units) and optionally `note` (up to 1,000), `style` (natural by default, professional or concise) and `quality` (balanced by default).

```json
{
  "text": "Note: staging only. Production is pending.",
  "note": "Keep this short.",
  "style": "professional",
  "quality": "balanced"
}
```

**Migrating from 0.1** — Move editing instructions from the end of the message into `note`. Every line of `text` now belongs to the draft. Only explicit fields choose style and tier. A note can explicitly request translation. Facts, uncertainty and commitments take priority. Each call runs independently, including concurrent requests and retries after fallback. Remove `cacheHit` and `inFlightHit` from client code.

Success returns `text` and `meta` including the actual model, quality, style, durationMs, fallbackUsed, attemptCount and requestId. Errors return `error.code` and `error.message`. Responses carry `X-Request-Id`. Authenticated requests share a 20 per minute token limit. HTTP 429 from this limiter includes `Retry-After`.

| Tier     | Initial model | Effort | Fallback         |
| -------- | ------------- | ------ | ---------------- |
| cheap    | gpt-6-luna    | none   | —                |
| balanced | gpt-6.1-terra | none   | Luna             |
| quality  | gpt-6.2-sol   | medium | Terra, then Luna |

See the [reasoning guide](https://developers.openai.com/api/docs/guides/reasoning). Transient failures and missing models can trigger another billable attempt. No SDK retries. Budget is 20 seconds per attempt and 30 seconds total. These limits have not been measured live. Refusals and incomplete drafts fail the request.

The optional `pnpm benchmark` uses the shell's `API_TOKEN` and repeats the same input five times per tier by default. All requests can cost money. Results group client round-trip time by tier, actual model and fallback. Percentiles require 20 successes per group. Respect the shared rate limit when changing `POLISH_BENCHMARK_ITERATIONS` and `POLISH_BENCHMARK_QUALITIES`.
