import { createAppServer } from "./server";

const DEFAULT_PORT = 3000;

const parsePort = (rawPort: string): number => {
  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid PORT: ${rawPort}`);
  }

  return port;
};

const port = parsePort(process.env.PORT ?? String(DEFAULT_PORT));

createAppServer().listen(port, () => {
  console.log(`Sandcastle AI is running at http://localhost:${port}`);
});
