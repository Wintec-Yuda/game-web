// Menyajikan semua game dari dist/ dan menyimpan data pemain di SQLite.
// Jalankan: node server/server.ts  (Node 22.18+ langsung membaca TypeScript)
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdirSync, readFileSync, statSync, createReadStream } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT ?? 3002);
const dist = resolve(process.env.DIST ?? join(root, "dist"));
const dbPath = resolve(process.env.DB_PATH ?? join(root, "data", "game.db"));
const KEY = /^(warna-ceria|kuas-ajaib|roket-hitung|balon-huruf|lab-warna|dunia-boneka|capit-boneka|jalan-hitung|warung-monster|pabrik-angka)-[a-z0-9-]{1,40}$/;
const MAX_BODY = 1_000_000;

mkdirSync(dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
const all = db.prepare("SELECT key, value FROM kv");
const put = db.prepare("INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP");
const del = db.prepare("DELETE FROM kv WHERE key = ?");

const syncScript = stripTypeScriptTypes(readFileSync(join(root, "server", "sync.client.ts"), "utf8"));

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".map": "application/json",
};

const send = (res: ServerResponse, status: number, body: string, type = "text/plain; charset=utf-8") => {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
};

/** Hanya halaman dari server ini sendiri yang boleh menulis data. */
function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin;
  return !origin || new URL(origin).host === req.headers.host;
}

function readBody(req: IncomingMessage) {
  return new Promise<string>((done, fail) => {
    let text = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      text += chunk;
      if (text.length > MAX_BODY) {
        fail(new Error("terlalu besar"));
        req.destroy();
      }
    });
    req.on("end", () => done(text));
    req.on("error", fail);
  });
}

async function api(req: IncomingMessage, res: ServerResponse, path: string) {
  if (path === "/api/store" && req.method === "GET") {
    const rows = Object.fromEntries((all.all() as { key: string; value: string }[]).map((r) => [r.key, r.value]));
    return send(res, 200, JSON.stringify(rows), "application/json");
  }
  const key = decodeURIComponent(path.slice("/api/store/".length));
  if (!path.startsWith("/api/store/") || !KEY.test(key)) return send(res, 400, "kunci tidak valid");
  if (!sameOrigin(req)) return send(res, 403, "ditolak");
  if (req.method === "PUT") {
    put.run(key, await readBody(req));
    return send(res, 204, "");
  }
  if (req.method === "DELETE") {
    del.run(key);
    return send(res, 204, "");
  }
  send(res, 405, "metode tidak didukung");
}

function serveFile(req: IncomingMessage, res: ServerResponse, path: string) {
  let file = normalize(join(dist, decodeURIComponent(path)));
  if (file !== dist && !file.startsWith(dist + "/")) return send(res, 403, "ditolak");
  try {
    if (statSync(file).isDirectory()) {
      if (!path.endsWith("/")) {
        res.writeHead(301, { Location: `${path}/` });
        return res.end();
      }
      file = join(file, "index.html");
    }
    statSync(file);
  } catch {
    return send(res, 404, "Tidak ditemukan");
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
  createReadStream(file).pipe(res);
}

createServer(async (req, res) => {
  try {
    const path = new URL(req.url ?? "/", "http://x").pathname;
    if (path === "/sync.js") return send(res, 200, syncScript, "text/javascript; charset=utf-8");
    if (path.startsWith("/api/")) return await api(req, res, path);
    serveFile(req, res, path);
  } catch {
    send(res, 500, "Terjadi kesalahan");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Server jalan di http://localhost:${port} (data: ${dbPath})`);
});
