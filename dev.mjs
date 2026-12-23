// Локальний перегляд: node dev.mjs → http://localhost:3020 (з підтримкою Range, щоб відео перемотувалось).
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = normalize(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT) || 3020;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4" };

createServer((req, res) => {
  let file = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (file.endsWith(sep)) file = join(file, "index.html");
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  const size = statSync(file).size;
  const head = { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "accept-ranges": "bytes", "cache-control": "no-store" };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (m) {
    const from = Number(m[1]), to = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (from > to) { res.writeHead(416, { "content-range": `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { ...head, "content-range": `bytes ${from}-${to}/${size}`, "content-length": to - from + 1 });
    return createReadStream(file, { start: from, end: to }).pipe(res);
  }
  res.writeHead(200, { ...head, "content-length": size });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Kosmo landing: http://localhost:${port}`));
