const fs = require("fs");
const path = require("path");

const STATE_FILE = path.join("/tmp", "bloodway-store.json");
const ADMIN_KEY = (process.env.ADMIN_KEY || "").trim();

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

function readStore() {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      fs.writeFileSync(STATE_FILE, JSON.stringify(DEFAULT_STATE, null, 2), "utf8");
    }
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      supplies: Array.isArray(parsed.supplies) ? parsed.supplies : [],
      allRequests: Array.isArray(parsed.allRequests) ? parsed.allRequests : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : []
    };
  } catch (_) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function writeStore(state) {
  try {
    const tmpFile = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpFile, STATE_FILE);
  } catch (_) {}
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
    .sort((a, b) => (a.urgency !== b.urgency ? a.urgency - b.urgency : a.etaMinutes - b.etaMinutes));

  return {
    supplies: store.supplies,
    priorityQueue: queued,
    allRequests: store.allRequests,
    messages: store.messages,
    hospitals: []
  };
}

function isAdminAuthorized(req) {
  if (!ADMIN_KEY) return true;
  const provided = String(req.headers["x-admin-key"] || "");
  return provided.length > 0 && provided === ADMIN_KEY;
}

function sendJson(res, statusCode, data) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cache-Control", "no-store");
  res.status(statusCode).json(data);
}

module.exports = async (req, res) => {
  const urlObj = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const pathname = urlObj.pathname;
  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};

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
      const type = body.type === "Medicine" ? "Medicine" : body.type === "Blood" ? "Blood" : null;
      const name = sanitizeText(body.name, 80);
      const hub = sanitizeText(body.hub, 100);
      const quantity = parseIntInRange(body.quantity, 1, 10000);
      const expiryDays = parseIntInRange(body.expiryDays, 1, 3650);

      if (!type || !name || !hub || quantity === null || expiryDays === null) {
        return sendJson(res, 400, { error: "Invalid supply details." });
      }

      const store = readStore();
      store.supplies.unshift({
        id: `SUP-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
        type,
        name,
        quantity,
        hub,
        expiryDays
      });
      writeStore(store);
      return sendJson(res, 201, buildPayload(store));
    }

    if (pathname === "/api/supplies/quantity" && req.method === "PUT") {
      const id = sanitizeText(body.id, 40);
      const quantity = parseIntInRange(body.quantity, 0, 10000);
      if (!id || quantity === null) {
        return sendJson(res, 400, { error: "Invalid quantity update." });
      }

      const store = readStore();
      const target = store.supplies.find(s => s.id === id);
      if (!target) return sendJson(res, 404, { error: "Supply not found." });
      target.quantity = quantity;
      writeStore(store);
      return sendJson(res, 200, buildPayload(store));
    }

    if (pathname.startsWith("/api/supplies/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/supplies/", "")), 40);
      const store = readStore();
      store.supplies = store.supplies.filter(s => s.id !== id);
      writeStore(store);
      return sendJson(res, 200, buildPayload(store));
    }

    if (pathname === "/api/requests" && req.method === "POST") {
      const itemName = sanitizeText(body.itemName, 80);
      const destination = sanitizeText(body.destination, 100);
      const quantity = parseIntInRange(body.quantity, 1, 5000);
      const urgency = parseIntInRange(body.urgency, 1, 3);

      if (!itemName || !destination || quantity === null || urgency === null) {
        return sendJson(res, 400, { error: "Invalid dispatch request." });
      }

      const store = readStore();
      const stockMatch = store.supplies.find(
        s => String(s.name).toLowerCase() === itemName.toLowerCase() && Number(s.quantity) > 0
      );
      const assignedHub = stockMatch ? sanitizeText(stockMatch.hub, 100) : "Nearest Regional Hub";
      const etaMinutes = computeEtaMinutes(assignedHub, destination);

      store.allRequests.unshift({
        id: `REQ-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
        itemName,
        quantity,
        assignedHub,
        destination,
        urgency,
        etaMinutes,
        status: "Queued"
      });
      writeStore(store);
      return sendJson(res, 201, buildPayload(store));
    }

    if (pathname === "/api/dispatch-next" && req.method === "POST") {
      if (!isAdminAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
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
      return sendJson(res, 200, buildPayload(store));
    }

    if (pathname.startsWith("/api/requests/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/requests/", "")), 40);
      const store = readStore();
      store.allRequests = store.allRequests.filter(r => r.id !== id);
      writeStore(store);
      return sendJson(res, 200, buildPayload(store));
    }

    if (pathname === "/api/messages" && req.method === "POST") {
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
      return sendJson(res, 201, buildPayload(store));
    }

    if (pathname.startsWith("/api/messages/") && req.method === "DELETE") {
      if (!isAdminAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
      const id = sanitizeText(decodeURIComponent(pathname.replace("/api/messages/", "")), 40);
      const store = readStore();
      store.messages = store.messages.filter(m => m.id !== id);
      writeStore(store);
      return sendJson(res, 200, buildPayload(store));
    }

    return sendJson(res, 404, { error: "API route not found." });
  } catch (_) {
    return sendJson(res, 500, { error: "Internal server error." });
  }
};