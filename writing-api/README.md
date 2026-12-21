# DraftWise writing API

This is the [DraftWise](../README.md) backend for Apple Shortcuts. The standalone service is retired. The API returns a draft and metadata. To review a draft, compare it with the original using the [separate review prompt](../prompts/CHECK-PROMPT.md).

## Verify locally

From `writing-api/`, use Node.js 24 and pnpm 10.24.0.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run check
pnpm run build
```

The check runs ESLint, Prettier, Jest and TypeScript checks for the app, tests and scripts. Tests use simulated model responses and need no credentials.

## Optional live use

Live requests send text and editing notes to OpenAI and may incur charges. Only use text you have permission to share. Keep the server on a trusted machine. The Express listener can accept connections on other interfaces. Do not expose it to the public internet.

Copy `.env.example` to `.env` and replace both placeholders. Use a long, random `API_TOKEN` for the client and a separate `OPENAI_API_KEY` for the server. Keep both private. The default port is 3000. After building, run `pnpm start`, or use `pnpm dev` for development.

`GET /health` checks whether the two settings are present. It returns HTTP 503 with missing variable names if either is absent. A 200 response says nothing about model access or billing.

## Rewrite a message

Send JSON to `POST /polish` with the `X-API-Token` header. For this example, set `API_TOKEN` in the client shell to match the server.

```sh
curl http://localhost:3000/polish \
  -H 'Content-Type: application/json' \
  -H "X-API-Token: $API_TOKEN" \
  -d '{"text":"I should be able to investigate tomorrow.","style":"professional","quality":"balanced"}'
```

A successful response contains `text` and `meta`. Log the `X-Request-Id` when troubleshooting. Inspect `meta.model`, `fallbackUsed`, `attemptCount`, `cacheHit` and `inFlightHit` when interpreting latency. Errors contain `error.code` and `error.message`.

| Field     | Accepted values                                       |
| --------- | ----------------------------------------------------- |
| `text`    | Up to 8,000 characters. The JSON body limit is 32 KB. |
| `style`   | `natural`, `professional`, `concise`                  |
| `quality` | `cheap`, `balanced`, `quality`                        |

The [model configuration](src/polish-options.ts) fixes the sequence of models for each tier. The server retries with a lower tier on eligible failures. The configured timeout is eight seconds per model request.

A final line starting with `note:`, `备注：` or `备注:` can guide the edit. The parser separates this note from the body. Notes are limited to 1,000 characters. For example,

```text
I should be able to investigate tomorrow. I'll post an update in the thread.

备注：写给团队，简短，保留不确定性
```

The [writing prompt](src/prompt.ts) asks the model to preserve technical details and commitments. Always check the draft.

## Apple Shortcuts

1. On the Mac running the API, take text from Shortcut Input or the clipboard.
2. Use **Get Contents of URL** with the endpoint, method, headers and JSON fields above. Only the server needs the OpenAI key.
3. Extract `text` with **Get Dictionary Value** and show the result before copying it.

The original iPhone workflow used the same JSON contract with a reachable server. On an iPhone, `localhost` refers to the phone. This repository provides no hosted endpoint.

## Runtime and data handling

- The server limits each token to 20 requests per 60 seconds. It returns HTTP 429 with `Retry-After` when the limit is exceeded.
- Identical requests in progress share one model call. The process caches successful results in memory for up to 60 seconds and clears the cache at capacity (300 entries) before adding another.
- The application logs request metadata and omits message bodies. The OpenAI request sets `store: false`. There is no application database.
- The optional [latency script](scripts/benchmark.ts) repeats inputs against a running API and can incur charges. Results can include cache hits and fallback models. Use the [offline study](../evaluation/) for the separate question of detecting meaning changes.
