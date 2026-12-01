import { readFile } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import path from "node:path";

const HOMEPAGE_PATH = path.join(__dirname, "..", "public", "index.html");

const sendText = (
  response: ServerResponse,
  statusCode: number,
  body: string,
  headers: Record<string, string> = {},
): void => {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  response.end(body);
};

// Read the homepage once and reuse it for every request.
let homepage: Promise<Buffer> | undefined;
const loadHomepage = (): Promise<Buffer> => {
  homepage ??= readFile(HOMEPAGE_PATH);
  return homepage;
};

export const createAppServer = (): Server =>
  createServer(async (request, response) => {
    const method = request.method ?? "GET";
    if (method !== "GET" && method !== "HEAD") {
      sendText(response, 405, "Method Not Allowed", { Allow: "GET, HEAD" });
      return;
    }

    let pathname: string;
    try {
      pathname = new URL(request.url ?? "/", "http://localhost").pathname;
    } catch {
      sendText(response, 400, "Bad Request");
      return;
    }

    if (pathname !== "/" && pathname !== "/index.html") {
      sendText(response, 404, "Not Found");
      return;
    }

    try {
      const html = await loadHomepage();
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": html.length,
      });
      response.end(html);
    } catch {
      sendText(response, 500, "Internal Server Error");
    }
  });
