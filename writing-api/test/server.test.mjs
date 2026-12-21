import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, symlinkSync, unlinkSync, rmdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const entry = resolve("dist/server.js");
async function reserve() {
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  return { port: socket.address().port, close: () => new Promise((done) => socket.close(done)) };
}
function launch(path, port) {
  const child = spawn(process.execPath, [path], { cwd: resolve("dist"), env: { PORT: String(port) }, timeout: 5000 });
  let output = "";
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (chunk) => {
      output += chunk;
    });
  return { child, closed: once(child, "close"), output: () => output };
}
test("occupied port fails without announcing readiness", async () => {
  const socket = await reserve();
  try {
    const run = launch(entry, socket.port);
    assert.equal((await run.closed)[0], 1);
    assert.match(run.output(), /EADDRINUSE/);
    assert.doesNotMatch(run.output(), /listening/i);
  } finally {
    await socket.close();
  }
});
test("a symlinked entry listens on loopback", async () => {
  const socket = await reserve();
  await socket.close();
  const dir = mkdtempSync(resolve("dist/link-"));
  const link = join(dir, "linked.js");
  symlinkSync(entry, link);
  const run = launch(link, socket.port);
  try {
    for (let i = 0; i < 80 && run.child.exitCode === null && !run.output().includes("listening"); i++) await delay(40);
    assert.match(run.output(), /listening/);
    const response = await fetch("http://127.0.0.1:" + socket.port + "/health");
    assert.equal(response.status, 503);
    assert.deepEqual((await response.json()).missing, ["API_TOKEN", "OPENAI_API_KEY"]);
  } finally {
    run.child.kill();
    await run.closed;
    unlinkSync(link);
    rmdirSync(dir);
  }
});
