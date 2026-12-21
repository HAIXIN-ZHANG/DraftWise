import { app } from "./app.js";
import { getPort } from "./config.js";

if (process.argv[1] === import.meta.filename) {
  const port = getPort();

  app.listen(port, "127.0.0.1", () => {
    console.info(`DraftWise listening on http://127.0.0.1:${port}`);
  });
}
