const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");

process.env.SUPABASE_URL ||= "https://example.supabase.co";
process.env.SUPABASE_KEY ||= "test-key";
process.env.JWT_SECRET ||= "test-secret";

const app = require("../src/app");

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

test("GET /health reports the process is up", async () => {
  const server = http.createServer(app);
  const port = await listen(server);

  try {
    const response = await fetch(`http://127.0.0.1:${port}/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.service, "walfi-api");
    assert.equal(typeof body.uptime, "number");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
