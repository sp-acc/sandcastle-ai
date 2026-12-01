import { strict as assert } from "node:assert";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";

import { createAppServer } from "./server";

let server: Server;
let baseUrl: string;

before(async () => {
  server = createAppServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  const address = server.address();
  assert.ok(address !== null && typeof address === "object");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  // fetch keeps sockets alive, which would make close() wait forever.
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

describe("app server", () => {
  it("serves the placeholder homepage at /", async () => {
    const response = await fetch(`${baseUrl}/`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.match(await response.text(), /Sandcastle AI/);
  });

  it("serves the placeholder homepage at /index.html", async () => {
    const response = await fetch(`${baseUrl}/index.html`);

    assert.equal(response.status, 200);
    assert.match(await response.text(), /Sandcastle AI/);
  });

  it("serves the homepage for HEAD requests without a body", async () => {
    const response = await fetch(`${baseUrl}/`, { method: "HEAD" });

    assert.equal(response.status, 200);
    assert.equal(await response.text(), "");
  });

  it("returns 404 for unknown routes", async () => {
    const response = await fetch(`${baseUrl}/does-not-exist`);

    assert.equal(response.status, 404);
    assert.equal(await response.text(), "Not Found");
  });

  it("rejects unsupported methods", async () => {
    const response = await fetch(`${baseUrl}/`, { method: "POST" });

    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "GET, HEAD");
  });
});
