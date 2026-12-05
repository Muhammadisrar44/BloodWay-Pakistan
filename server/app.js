const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const WEB_DIR = path.resolve(__dirname, "..", "web");
const DATA_DIR = path.resolve(__dirname, "..", "data");
const STATE_FILE = path.join(DATA_DIR, "store.json");
const ADMIN_KEY = (process.env.ADMIN_KEY || "").trim();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

const DEFAULT_STATE = {
  supplies: [
    { id: "SUP-101", type: "Blood", name: "O-", quantity: 8, hub: "DHQ Teaching Hospital Sahiwal", expiryDays: 24 },
    { id: "SUP-102", type: "Blood", name: "A+", quantity: 10, hub: "Lady Reading Hospital Peshawar", expiryDays: 21 },
    { id: "SUP-103", type: "Medicine", name: "Epinephrine", quantity: 14, hub: "Mayo Hospital Lahore", expiryDays: 120 },
    { id: "SUP-104", type: "Medicine", name: "Anti-Venom Serum", quantity: 6, hub: "DHQ Hospital Khar Bajaur", expiryDays: 90 }
  ],
  allRequests: [],
  messages: []
};

function sanitizeText(value, maxLen = 120) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function sanitizePhone(value) {
  if (typeof value !== "string") return "1122";
  const cleaned = value.replace(/[^0-9+\-\s]/g, "").trim().slice(0, 24);
  return cleaned || "1122";
}

function parseIntInRange(value, min, max) {
  if (typeof value === "boolean" || value === null || value === "") return null;
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) return null;
  return num;
}

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STATE_FILE)) {
    fs.writeFileSync(STATE_FILE, JSON.stringify(DEFAULT_STATE, null, 2), "utf8");
  }
}

function readStore() {
  ensureStore();
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      supplies: Array.isArray(parsed.supplies) ? parsed.supplies : [],
      allRequests: Array.isArray(parsed.allRequests) ? parsed.allRequests : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : []
    };
  } catch (_) {
    return structuredClone(DEFAULT_STATE);
  }
}

function writeStore(state) {
  ensureStore();
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tmpFile, STATE_FILE);
}

let storeQueue = Promise.resolve();
function withStoreLock(fn) {
  const next = storeQueue.then(() => fn());
  storeQueue = next.catch(() => {});
  return next;
}

function computeEtaMinutes(fromHub, toHub) {
  const a = sanitizeText(fromHub, 80).toLowerCase();
  const b = sanitizeText(toHub, 80).toLowerCase();
  if (!a || !b || a === b) return 6;
  let hash = 0;
  const combo = `${a}|${b}`;
  for (let i = 0; i < combo.length; i += 1) {
    hash = (hash * 31 + combo.charCodeAt(i)) % 45;
  }
  return 8 + hash;
}

function buildPayload(store) {
  const queued = store.allRequests
    .filter(r => r.status !== "Dispatched")
    .sort((a, b) => {
      if (a.urgency !== b.urgency) return a.urgency - b.urgency;
      return a.etaMinutes - b.etaMinutes;
    });

  return {
    supplies: store.supplies,
    priorityQueue: queued,
    allRequests: store.allRequests,
    messages: store.messages,
    hospitals: []
  };
}

function setSecurityHeaders(res, contentType, cacheControl = "no-store") {
  res.setHeader("Content-Type", contentType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; connect-src 'self' https:;"
  );
  res.setHeader("Cache-Control", cacheControl);
}

function sendJson(res, statusCode, data) {
  setSecurityHeaders(res, "application/json; charset=utf-8", "no-store");
  res.writeHead(statusCode);
  res.end(JSON.stringify(data));
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    const first = forwarded.split(",")[0].trim().slice(0, 64);
    if (first) return first;
  }
  return req.socket.remoteAddress || "unknown";
}

const ipBuckets = new Map();
function isRateLimited(ip, limitPerMin = 60) {
  const now = Date.now();
  const windowMs = 60 * 1000;

  if (ipBuckets.size > 2000) {
    for (const [key, val] of ipBuckets.entries()) {
      if (now > val.resetAt) ipBuckets.delete(key);
    }
  }

  const bucket = ipBuckets.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }
  bucket.count += 1;
  ipBuckets.set(ip, bucket);
  return bucket.count > limitPerMin;
}

function isAdminAuthorized(req) {
  if (!ADMIN_KEY) return true;
  const provided = String(req.headers["x-admin-key"] || "");
  return provided.length > 0 && provided === ADMIN_KEY;
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        const parsed = text ? JSON.parse(text) : {};
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          reject(new Error("Invalid JSON"));
          return;
        }
        resolve(parsed);
      } catch (_) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(req, res, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch (_) {
    return sendJson(res, 400, { error: "Bad request" });
  }

  const cleanPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const resolved = path.resolve(WEB_DIR, `.${cleanPath}`);
  const webRootWithSep = WEB_DIR.endsWith(path.sep) ? WEB_DIR : WEB_DIR + path.sep;

  if (!resolved.startsWith(webRootWithSep) && resolved !== path.join(WEB_DIR, "index.html")) {
    return sendJson(res, 403, { error: "Forbidden" });
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendJson(res, 404, { error: "Not found" });
    }
    const ext = path.extname(resolved).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const cacheRule = ext === ".html" ? "no-cache" : "public, max-age=3600";
    setSecurityHeaders(res, mime, cacheRule);
    res.writeHead(200);
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp, req.method === "GET" ? 120 : 45)) {
    return sendJson(res, 429, { error: "Too many requests. Please wait a moment." });
  }

  let urlObj;
  try {
    urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  } catch (_) {
    return sendJson(res, 400, { error: "Invalid request URL." });
  }

  const pathname = urlObj.pathname;

  try {
    if (pathname === "/api/state" && req.method === "GET") {
      return sendJson(res, 200, buildPayload(readStore()));
    }

    if (pathname === "/api/search" && req.method === "GET") {
      const q = sanitizeText(urlObj.searchParams.get("q") || "", 80).toLowerCase();
      const store = readStore();
      const items = store.supplies.filter(
        s =>
          String(s.name).toLowerCase().includes(q) ||
          String(s.hub).toLowerCase().includes(q) ||
          String(s.type).toLowerCase().includes(q)
      );
      return sendJson(res, 200, { items });
    }

    if (pathname === "/api/supplies" && req.method === "POST") {
      const body = await readJsonBody(req);
      const type = body.type === "Medicine" ? "Medicine" : body.type === "Blood" ? "Blood" : null;
      const name = sanitizeText(body.name, 80);
      const hub = sanitizeText(body.hub, 100);
      const quantity = parseIntInRange(body.quantity, 1, 10000);
      const expiryDays = parseIntInRange(body.expiryDays, 1, 3650);

      if (!type || !name || !hub || quantity === null || expiryDays === null) {
        return sendJson(res, 400, { error: "Invalid supply details." });
      }

      const payload = await withStoreLock(() => {
        const store = readStore();
        const newSupply = {
          id: `SUP-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
          type,
          name,
          quantity,
          hub,
          expiryDays
        };
        store.supplies.unshift(newSupply);
        writeStore(store);
        return buildPayload(store);
      });

      return sendJson(res, 201, payload);
    }

    if (pathname === "/api/supplies/quantity" && req.method === "PUT") {
      const body = await readJsonBody(req);
      const id = sanitizeText(body.id, 40);
      const quantity = parseIntInRange(body.quantity, 0, 10000);
      if (!id || quantity === null) {
        return sendJson(res, 400, { error: "Invalid quantity update." });
      }

      const result = await withStoreLock(() => {
        const store = readStore();
        const target = store.supplies.find(s => s.id === id);
        if (!target) return null;
        target.quantity = quantity;
        writeStore(store);
        return buildPayload(store);
      });

      if (!result) {
        return sendJson(res, 404, { error: "Supply not found." });
      }
      return sendJson(res, 200, result);
    }

    if (pathname.startsWith("/api/supplies/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { error: "Unauthorized" });
      }
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/supplies/", "")), 40);
      const payload = await withStoreLock(() => {
        const store = readStore();
        store.supplies = store.supplies.filter(s => s.id !== id);
        writeStore(store);
        return buildPayload(store);
      });
      return sendJson(res, 200, payload);
    }

    if (pathname === "/api/requests" && req.method === "POST") {
      const body = await readJsonBody(req);
      const itemName = sanitizeText(body.itemName, 80);
      const destination = sanitizeText(body.destination, 100);
      const quantity = parseIntInRange(body.quantity, 1, 5000);
      const urgency = parseIntInRange(body.urgency, 1, 3);

      if (!itemName || !destination || quantity === null || urgency === null) {
        return sendJson(res, 400, { error: "Invalid dispatch request." });
      }

      const payload = await withStoreLock(() => {
        const store = readStore();
        const stockMatch = store.supplies.find(
          s => String(s.name).toLowerCase() === itemName.toLowerCase() && Number(s.quantity) > 0
        );
        const assignedHub = stockMatch ? sanitizeText(stockMatch.hub, 100) : "Nearest Regional Hub";
        const etaMinutes = computeEtaMinutes(assignedHub, destination);

        const reqItem = {
          id: `REQ-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
          itemName,
          quantity,
          assignedHub,
          destination,
          urgency,
          etaMinutes,
          status: "Queued"
        };
        store.allRequests.unshift(reqItem);
        writeStore(store);
        return buildPayload(store);
      });

      return sendJson(res, 201, payload);
    }

    if (pathname === "/api/dispatch-next" && req.method === "POST") {
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { error: "Unauthorized" });
      }
      const payload = await withStoreLock(() => {
        const store = readStore();
        const queued = store.allRequests
          .filter(r => r.status !== "Dispatched")
          .sort((a, b) => (a.urgency !== b.urgency ? a.urgency - b.urgency : a.etaMinutes - b.etaMinutes));

        if (queued.length > 0) {
          const topReq = queued[0];
          topReq.status = "Dispatched";
          const stock = store.supplies.find(
            s =>
              String(s.name).toLowerCase() === String(topReq.itemName).toLowerCase() &&
              String(s.hub).toLowerCase() === String(topReq.assignedHub).toLowerCase()
          );
          if (stock) {
            stock.quantity = Math.max(0, Number(stock.quantity) - Number(topReq.quantity));
          }
          writeStore(store);
        }
        return buildPayload(store);
      });

      return sendJson(res, 200, payload);
    }

    if (pathname.startsWith("/api/requests/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { error: "Unauthorized" });
      }
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/requests/", "")), 40);
      const payload = await withStoreLock(() => {
        const store = readStore();
        store.allRequests = store.allRequests.filter(r => r.id !== id);
        writeStore(store);
        return buildPayload(store);
      });
      return sendJson(res, 200, payload);
    }

    if (pathname === "/api/messages" && req.method === "POST") {
      const body = await readJsonBody(req);
      const senderName = sanitizeText(body.senderName, 80);
      const city = sanitizeText(body.city, 80);
      const contact = sanitizePhone(body.contact);
      const rawCategory = sanitizeText(body.category, 30);
      const allowedCategories = new Set(["Urgent Need", "Donor Offer", "Hospital Query"]);
      const category = allowedCategories.has(rawCategory) ? rawCategory : "Urgent Need";
      const message = sanitizeText(body.message, 400);

      if (!senderName || !city || !message) {
        return sendJson(res, 400, { error: "Message fields are required." });
      }

      const payload = await withStoreLock(() => {
        const store = readStore();
        store.messages.unshift({
          id: `MSG-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
          senderName,
          city,
          contact,
          category,
          message
        });
        writeStore(store);
        return buildPayload(store);
      });

      return sendJson(res, 201, payload);
    }

    if (pathname.startsWith("/api/messages/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { error: "Unauthorized" });
      }
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/messages/", "")), 40);
      const payload = await withStoreLock(() => {
        const store = readStore();
        store.messages = store.messages.filter(m => m.id !== id);
        writeStore(store);
        return buildPayload(store);
      });
      return sendJson(res, 200, payload);
    }

    return serveStaticFile(req, res, pathname);
  } catch (err) {
    const status = err.message === "Payload too large" ? 413 : err.message === "Invalid JSON" ? 400 : 500;
    return sendJson(res, status, { error: status === 500 ? "Internal server error." : err.message });
  }
});

server.listen(PORT, () => {
  ensureStore();
  console.log(`BloodWay Pakistan server running on http://localhost:${PORT}`);
});