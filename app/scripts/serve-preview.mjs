// Serves story/margin-notes/preview on http://localhost:8765 so the published preview
// can be compared with the app's share page (dist/index.html is the exact published artifact).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..", "story", "margin-notes", "preview");
const types = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".ttf": "font/ttf", ".js": "text/javascript", ".css": "text/css" };

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(root, url.endsWith("/") ? url + "index.html" : url);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    fs.readFile(file, (err, data) => {
      if (err) return res.writeHead(404).end("Not found");
      res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(data);
    });
  })
  .listen(8765, () => console.log("Margin Notes preview on http://localhost:8765/ (published build: /dist/)"));
