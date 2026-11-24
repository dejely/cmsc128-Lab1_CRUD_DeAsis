const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { once } = require("node:events");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { createApp } = require("../app");
const { openDatabase } = require("../db");
const { serveWeb } = require("../web");

test("the Expo export serves deep links alongside the same-origin API", async t => {
  const directory = mkdtempSync(path.join(tmpdir(), "todo-web-"));
  writeFileSync(path.join(directory, "index.html"), "<p>Todo List</p>");
  writeFileSync(path.join(directory, "reset-password.html"), "<p>Reset Password</p>");
  writeFileSync(path.join(directory, "+not-found.html"), "<p>Page not found</p>");
  const db = openDatabase(":memory:");
  const api = createApp({ db, jwtSecret: "test-only-secret-at-least-32-bytes" });
  const server = serveWeb(api, directory).listen(0, "127.0.0.1");
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    db.close();
    rmSync(directory, { recursive: true });
  });
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;

  assert.match(await (await fetch(origin)).text(), /Todo List/);
  const reset = await fetch(`${origin}/reset-password?token=example`);
  assert.equal(reset.status, 200);
  assert.equal(reset.headers.get("referrer-policy"), "no-referrer");
  assert.match(await reset.text(), /Reset Password/);
  const missing = await fetch(`${origin}/missing`, { headers: { Accept: "text/html" } });
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Page not found/);

  assert.deepEqual(await (await fetch(`${origin}/api/`)).json(), { status: "ok" });
  for (const endpoint of ["/todos", "/api/todos"]) {
    assert.equal((await fetch(origin + endpoint)).status, 401);
  }
  const unknownApi = await fetch(`${origin}/api/missing`, { headers: { Accept: "text/html" } });
  assert.equal(unknownApi.status, 404);
  assert.deepEqual(await unknownApi.json(), { error: "Route not found" });
});
