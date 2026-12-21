import { app } from "./app.js";
import { getPort } from "./config.js";

if (import.meta.main) {
  try {
    process.loadEnvFile();
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
  const port = getPort();
  app.listen(port, "127.0.0.1", (error?: Error) => {
    if (error) {
      console.error(error.message);
      process.exitCode = 1;
      return;
    }
    console.info(`DraftWise listening on http://127.0.0.1:${port}`);
  });
}
