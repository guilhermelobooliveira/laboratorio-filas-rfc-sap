import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };

const server = createServer(async (request, response) => {
  const headers = {
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store"
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { ...headers, "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent((request.url || "/").split("?", 1)[0]); }
  catch { response.writeHead(400, headers); response.end(); return; }
  if (pathname.includes(String.fromCharCode(92)) || pathname.split("/").includes("..")) { response.writeHead(403, headers); response.end(); return; }
  if (pathname === "/") pathname = "/index.html";
  const publicFiles = new Set(["/index.html", "/styles.css", "/src/app.js", "/src/core.js", "/src/data.js"]);
  if (!publicFiles.has(pathname)) { response.writeHead(404, headers); response.end(); return; }
  const file = resolve(ROOT, `.${pathname}`);
  if (!file.startsWith(`${ROOT}${sep}`)) { response.writeHead(403, headers); response.end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { ...headers, "Content-Type": MIME[extname(file)] || "application/octet-stream", "Content-Length": body.length });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(404, { ...headers, "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`RFC Lens local: http://127.0.0.1:${PORT}`);
  console.log("Somente loopback; nenhum endpoint SAP ou recurso remoto.");
});
