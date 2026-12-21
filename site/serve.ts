import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const mime: Record<string, string> = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
};
createServer((req, res) => {
  const path = req.url?.split("?")[0].match(/^\/DraftWise\/([\w.-]*)$/);
  const file = path?.[1] || "index.html";
  const type = mime[file.split(".").at(-1)!];
  if (path && type) {
    try {
      const bytes = readFileSync(new URL("dist/" + file, import.meta.url));
      res.writeHead(200, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
      res.end(bytes);
      return;
    } catch {
      /* A missing build or asset falls through to a 404. */
    }
  }
  res.writeHead(404).end("Build with node site/build.ts and open /DraftWise/");
}).listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173/DraftWise/"));
