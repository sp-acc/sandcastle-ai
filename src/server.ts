import { readFile } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import path from "node:path";

const HOMEPAGE_PATH = path.join(__dirname, "..", "public", "index.html");

const sendResponse = (
  response: ServerResponse,
  statusCode: number,
  body: string | Buffer,
  contentType: string,
  headers: Record<string, string> = {},
): void => {
  response.writeHead(statusCode, {
    "Content-Type": contentType,
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  response.end(body);
};

const sendText = (
  response: ServerResponse,
  statusCode: number,
  body: string,
  headers: Record<string, string> = {},
): void => {
  sendResponse(response, statusCode, body, "text/plain; charset=utf-8", headers);
};

// Read the homepage once, then reuse the loaded HTML for every request.
let homepagePromise: Promise<Buffer> | undefined;
const loadHomepage = (): Promise<Buffer> => {
  homepagePromise ??= readFile(HOMEPAGE_PATH);
  return homepagePromise;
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
      sendResponse(response, 200, html, "text/html; charset=utf-8");
    } catch {
      sendText(response, 500, "Internal Server Error");
    }
  });
