/* AquaPure backend - saves form data to Excel CSV files
   (data/water-tests.csv and data/bookings.csv, via csv-store.js)
   Run: npm start   then open http://localhost:3000
   No packages needed - uses only Node built-ins. */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const csvStore = require("./csv-store");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = csvStore.getDataDir();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
  });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error("Request too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (_) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === "" || body[f] === null);
  return missing;
}

function numberOrNull(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// easy-to-read local time for Excel (example: 2026-12-12 15:30:45)
function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    "-" + pad(d.getMonth() + 1) +
    "-" + pad(d.getDate()) +
    " " + pad(d.getHours()) +
    ":" + pad(d.getMinutes()) +
    ":" + pad(d.getSeconds())
  );
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  try {
    // ---------- API ----------
    if (pathname === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === "/api/water-tests" && req.method === "GET") {
      return sendJson(res, 200, csvStore.readRecords("waterTests").reverse());
    }

    if (pathname === "/api/water-tests" && req.method === "POST") {
      const body = await readBody(req);
      const missing = requireFields(body, ["sampleId", "source", "ph", "turbidity", "tds", "chlorine", "iron", "hardness", "temperature"]);
      if (missing.length) {
        return sendJson(res, 400, { error: "Missing fields: " + missing.join(", ") });
      }
      const test = {
        id: crypto.randomUUID(),
        sampleId: String(body.sampleId).slice(0, 200),
        source: String(body.source).slice(0, 200),
        ph: numberOrNull(body.ph),
        turbidity: numberOrNull(body.turbidity),
        tds: numberOrNull(body.tds),
        chlorine: numberOrNull(body.chlorine),
        iron: numberOrNull(body.iron),
        hardness: numberOrNull(body.hardness),
        temperature: numberOrNull(body.temperature),
        score: body.score === undefined ? null : numberOrNull(body.score),
        status: body.status ? String(body.status).slice(0, 100) : null,
        lang: body.lang ? String(body.lang).slice(0, 10) : null,
        createdAt: formatNow(),
      };
      if (Object.values(test).some((v) => typeof v === "number" && !Number.isFinite(v))) {
        return sendJson(res, 400, { error: "Numeric fields must be numbers" });
      }
      try {
        csvStore.appendRecord("waterTests", test);
      } catch (err) {
        const msg = err && err.code === "EBUSY"
          ? "The CSV file is open in Excel. Close it and try again."
          : (err && err.message) || "Could not save the CSV file";
        return sendJson(res, 503, { error: msg });
      }
      return sendJson(res, 201, test);
    }

    if (pathname === "/api/bookings" && req.method === "GET") {
      return sendJson(res, 200, csvStore.readRecords("bookings").reverse());
    }

    if (pathname === "/api/bookings" && req.method === "POST") {
      const body = await readBody(req);
      const missing = requireFields(body, ["type", "name", "phone", "specialist", "date", "time"]);
      if (missing.length) {
        return sendJson(res, 400, { error: "Missing fields: " + missing.join(", ") });
      }
      const booking = {
        id: crypto.randomUUID(),
        referenceId: "#AQ-" + crypto.randomInt(100000, 1000000),
        type: String(body.type).slice(0, 100),
        name: String(body.name).slice(0, 200),
        phone: String(body.phone).slice(0, 50),
        address: body.address ? String(body.address).slice(0, 500) : "",
        specialist: String(body.specialist).slice(0, 200),
        date: String(body.date).slice(0, 20),
        time: String(body.time).slice(0, 50),
        notes: body.notes ? String(body.notes).slice(0, 2000) : "",
        lang: body.lang ? String(body.lang).slice(0, 10) : null,
        createdAt: formatNow(),
      };
      try {
        csvStore.appendRecord("bookings", booking);
      } catch (err) {
        const msg = err && err.code === "EBUSY"
          ? "The CSV file is open in Excel. Close it and try again."
          : (err && err.message) || "Could not save the CSV file";
        return sendJson(res, 503, { error: msg });
      }
      return sendJson(res, 201, booking);
    }

    // ---------- CSV download (open the file in Excel) ----------
    if ((pathname === "/api/water-tests.csv" || pathname === "/api/bookings.csv") && req.method === "GET") {
      const storeName = pathname === "/api/water-tests.csv" ? "waterTests" : "bookings";
      const columns = csvStore.COLUMNS[storeName];
      const filePath = csvStore.filePathFor(storeName);
      const slug = storeName === "waterTests" ? "water-tests" : "bookings";
      // If the file does not exist yet, send just the header row so Excel still opens cleanly.
      if (!fs.existsSync(filePath)) {
        const header = "\uFEFF" + columns.join(",") + "\n";
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="' + slug + '.csv"',
          "Content-Length": Buffer.byteLength(header),
        });
        return res.end(header);
      }
      const stat = fs.statSync(filePath);
      res.writeHead(200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="' + slug + '.csv"',
        "Content-Length": stat.size,
      });
      return fs.createReadStream(filePath).pipe(res);
    }

    if (pathname.startsWith("/api/")) {
      return sendJson(res, 404, { error: "Not found" });
    }

    // ---------- Static files ----------
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "Method not allowed" });
    }

    let filePath = path.join(ROOT, pathname === "/" ? "index.html" : pathname);
    const resolved = path.normalize(filePath);
    if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Forbidden");
    }
    // never serve the data folder (CSV files stay private)
    if (resolved.startsWith(DATA_DIR + path.sep)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }

    fs.readFile(resolved, (err, content) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("Not found");
      }
      const type = MIME[path.extname(resolved)] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": type });
      if (req.method === "HEAD") return res.end();
      res.end(content);
    });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || "Bad request" });
  }
});

server.listen(PORT, () => {
  console.log("AquaPure server: http://localhost:" + PORT);
  console.log("Excel CSV files: " + DATA_DIR);
  console.log("  - water-tests.csv  (water test form)");
  console.log("  - bookings.csv     (counseling form)");
});
