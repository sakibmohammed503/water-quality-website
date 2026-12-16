/* csv-store.js
   Small helper: saves form data to CSV files (Excel can open them).
   Uses Node built-ins only. */

const fs = require("fs");
const path = require("path");

// Allow a custom data folder (for example a Render persistent disk mount path)
// via the DATA_DIR environment variable. Default: ./data next to this file.
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, "data");

// Make sure the folder exists (Render and other hosts start with an empty disk)
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (_) { /* ignore; writes will fail later with a clear error */ }

// Column order for each file (this also becomes the first row in Excel)
const COLUMNS = {
  waterTests: [
    "createdAt",
    "id",
    "sampleId",
    "source",
    "ph",
    "turbidity",
    "tds",
    "chlorine",
    "iron",
    "hardness",
    "temperature",
    "score",
    "status",
    "lang",
  ],
  bookings: [
    "createdAt",
    "id",
    "referenceId",
    "type",
    "name",
    "phone",
    "address",
    "specialist",
    "date",
    "time",
    "notes",
    "lang",
  ],
};

function csvCell(value) {
  if (value === null || value === undefined) {
    return "";
  }
  const text = String(value);
  // Quote the cell if it has a comma, quote, or line break (CSV rule)
  if (text.indexOf(",") !== -1 || text.indexOf("\"") !== -1 || text.indexOf("\n") !== -1 || text.indexOf("\r") !== -1) {
    return "\"" + text.replace(/"/g, "\"\"") + "\"";
  }
  return text;
}

function rowToCsv(record, columns) {
  return columns.map((col) => csvCell(record[col])).join(",");
}

function filePathFor(name) {
  // waterTests -> water-tests.csv ; bookings -> bookings.csv
  const slug = name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  return path.join(DATA_DIR, slug + ".csv");
}

function ensureHeader(filePath, columns) {
  if (fs.existsSync(filePath)) {
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  // "\uFEFF" (BOM) helps Excel show Arabic and other text correctly
  fs.writeFileSync(filePath, "\uFEFF" + columns.join(",") + "\n", "utf8");
}

function appendRecord(fileName, record) {
  const columns = COLUMNS[fileName];
  if (!columns) {
    throw new Error("Unknown CSV file: " + fileName);
  }
  const filePath = filePathFor(fileName);
  ensureHeader(filePath, columns);
  fs.appendFileSync(filePath, rowToCsv(record, columns) + "\n", "utf8");
  return filePath;
}

function getDataDir() {
  return DATA_DIR;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i++; } else { inQuotes = false; }
      } else { cell += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell); cell = "";
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') { i++; }
      row.push(cell); cell = "";
      if (row.length > 1 || row[0] !== "") { rows.push(row); }
      row = [];
    } else { cell += ch; }
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

function readRecords(fileName) {
  const columns = COLUMNS[fileName];
  if (!columns) { throw new Error("Unknown CSV file: " + fileName); }
  const filePath = filePathFor(fileName);
  if (!fs.existsSync(filePath)) { return []; }
  const rows = parseCsv(fs.readFileSync(filePath, "utf8"));
  if (rows.length < 2) { return []; }
  const header = rows[0];
  const records = [];
  for (let r = 1; r < rows.length; r++) {
    const record = {};
    header.forEach((col, idx) => {
      let value = rows[r][idx] === undefined ? "" : rows[r][idx];
      // numeric columns come back as numbers when they look like numbers
      if (["ph","turbidity","tds","chlorine","iron","hardness","temperature","score"].includes(col) && value !== "") {
        const n = Number(value); if (Number.isFinite(n)) { value = n; }
      }
      record[col] = value;
    });
    records.push(record);
  }
  return records;
}

module.exports = { appendRecord, getDataDir, COLUMNS, readRecords, parseCsv, filePathFor };
