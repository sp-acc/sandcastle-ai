import { createAppServer } from "./server";

const rawPort = process.env.PORT ?? "3000";
const port = Number(rawPort);

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`Invalid PORT: ${rawPort}`);
}

createAppServer().listen(port, () => {
  console.log(`Sandcastle AI is running at http://localhost:${port}`);
});
