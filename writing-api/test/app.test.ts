import request from "supertest";
import { app } from "../src/app";
import * as openaiPolish from "../src/openai-polish";

const originalEnv = { ...process.env };

afterAll(() => {
  process.env = originalEnv;
});

beforeEach(() => {
  process.env = {
    ...originalEnv,
    API_TOKEN: "test-token",
    OPENAI_API_KEY: "test-openai-key",
  };

  jest.restoreAllMocks();
});

test("health reports missing runtime config", async () => {
  delete process.env.API_TOKEN;
  delete process.env.OPENAI_API_KEY;

  const response = await request(app).get("/health");
  const body = response.body as { ok: boolean; missing: string[] };

  expect(response.status).toBe(503);
  expect(body).toEqual({
    ok: false,
    missing: ["API_TOKEN", "OPENAI_API_KEY"],
  });
});

test("health succeeds when required config is present", async () => {
  const response = await request(app).get("/health");
  const body = response.body as { ok: boolean };

  expect(response.status).toBe(200);
  expect(body).toEqual({ ok: true });
});

test("polish requires the API token", async () => {
  const response = await request(app).post("/polish").set("X-API-Token", "wrong-token").send({
    text: "raw text",
    style: "professional",
    quality: "balanced",
  });
  const body = response.body as { error: { code: string } };

  expect(response.status).toBe(401);
  expect(body.error.code).toBe("unauthorized");
});

test("polish rejects invalid text before calling OpenAI", async () => {
  const polishSpy = jest.spyOn(openaiPolish, "polishWithFallback");

  const response = await request(app).post("/polish").set("X-API-Token", "test-token").send({
    text: "   ",
    style: "professional",
    quality: "balanced",
  });
  const body = response.body as { error: { code: string } };

  expect(response.status).toBe(400);
  expect(body.error.code).toBe("invalid_text");
  expect(polishSpy).not.toHaveBeenCalled();
});

test("polish returns text, request ID, and response metadata", async () => {
  const polishSpy = jest.spyOn(openaiPolish, "polishWithFallback").mockResolvedValue({
    text: "I checked this issue, and the backend is not returning data yet.",
    model: "gpt-6.1-terra",
    fallbackUsed: false,
    attemptCount: 1,
  });

  const response = await request(app).post("/polish").set("X-API-Token", "test-token").send({
    text: "I check this issue and backend not return data yet",
    style: "professional",
    quality: "balanced",
  });
  const body = response.body as {
    text: string;
    meta: {
      requestId: string;
      style: string;
      quality: string;
      model: string;

      inputChars: number;
      outputChars: number;
    };
  };

  expect(response.status).toBe(200);
  expect(body.text).toBe("I checked this issue, and the backend is not returning data yet.");
  expect(body.meta.requestId).toMatch(/^[A-Za-z0-9_-]{21}$/);
  expect(body.meta.requestId).toBe(response.headers["x-request-id"]);
  expect(body.meta.style).toBe("professional");
  expect(body.meta.quality).toBe("balanced");
  expect(body.meta.model).toBe("gpt-6.1-terra");

  expect(body.meta.inputChars).toBe(50);
  expect(body.meta.outputChars).toBe(body.text.length);
  expect(polishSpy).toHaveBeenCalledTimes(1);
});

test.each([
  { payload: '{"text":', status: 400, code: "invalid_json" },
  { payload: JSON.stringify({ text: "x".repeat(33 * 1024) }), status: 413, code: "request_too_large" },
])("returns a traceable $code response before a model call", async ({ payload, status, code }) => {
  const polish = jest
    .spyOn(openaiPolish, "polishWithFallback")
    .mockRejectedValue(new Error("Unexpected model request"));
  const result = await request(app)
    .post("/polish")
    .set("X-API-Token", "test-token")
    .set("Content-Type", "application/json")
    .send(payload);

  expect(result.status).toBe(status);
  expect(result.headers["x-request-id"]).toMatch(/^[A-Za-z0-9_-]{21}$/);
  expect(result.body).toMatchObject({ error: { code }, requestId: result.headers["x-request-id"] });
  expect(polish).not.toHaveBeenCalled();
});

test("after fallback a retry reaches the recovered model", async () => {
  const spy = jest
    .spyOn(openaiPolish, "polishWithFallback")
    .mockResolvedValueOnce({ text: "fallback", model: "backup", fallbackUsed: true, attemptCount: 2 })
    .mockResolvedValueOnce({ text: "new", model: "primary", fallbackUsed: false, attemptCount: 1 });
  const post = () => request(app).post("/polish").set("X-API-Token", "test-token").send({ text: "staging release" });
  expect((await post()).body.text).toBe("fallback");
  const next = await post();
  expect(next.body.text).toBe("new");
  expect(spy).toHaveBeenCalledTimes(2);
  expect(next.body.meta).not.toHaveProperty("cacheHit");
  expect(next.body.meta).not.toHaveProperty("inFlightHit");
});
test("concurrent drafts run independently", async () => {
  const spy = jest.spyOn(openaiPolish, "polishWithFallback").mockImplementation(async () => {
    await new Promise((r) => setTimeout(r, 30));
    return { text: "new", model: "model", fallbackUsed: false, attemptCount: 1 };
  });
  const post = () => request(app).post("/polish").set("X-API-Token", "test-token").send({ text: "concurrent" });
  await Promise.all([post(), post()]);
  expect(spy).toHaveBeenCalledTimes(2);
});
test("preserves charset error", async () => {
  const response = await request(app).post("/polish").set("Content-Type", "application/json; charset=gbk").send("{}");
  expect(response.status).toBe(415);
  expect(response.body.error.code).toBe("unsupported_charset");
});

test("invalid tokens of either length do not spend the 20-request allowance", async () => {
  process.env.API_TOKEN = "guard-token";
  const attempt = (token: string) => request(app).post("/polish").set("X-API-Token", token).send({ text: "" });
  for (const token of ["other-token", "short"]) expect((await attempt(token)).status).toBe(401);
  for (let i = 0; i < 20; ++i) expect((await attempt("guard-token")).status).toBe(400);
  const limited = await attempt("guard-token");
  expect(limited.status).toBe(429);
  expect(Number(limited.headers["retry-after"])).toBeGreaterThan(0);
  expect(limited.body).toMatchObject({ error: { code: "rate_limited" } });
});
