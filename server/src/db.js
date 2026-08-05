import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DB_PATH =
  process.env.CATKOM_DB_PATH || join(__dirname, "..", "data", "catkom.db");

mkdirSync(dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS print_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT NOT NULL,
    document TEXT NOT NULL,
    copies INTEGER NOT NULL DEFAULT 1,
    paper_size TEXT NOT NULL DEFAULT 'A4',
    color_mode TEXT NOT NULL DEFAULT 'bw',
    status TEXT NOT NULL DEFAULT 'pending',
    price REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export const VALID_STATUSES = [
  "pending",
  "printing",
  "ready",
  "completed",
  "cancelled",
];

export const VALID_COLOR_MODES = ["bw", "color"];
export const VALID_PAPER_SIZES = ["A5", "A4", "A3", "Letter", "Legal"];

/**
 * Simple pricing model (Naira) used by CATKOM PRINTS VENTURES.
 * Base per-page rate depends on colour mode and paper size.
 */
export function estimatePrice({ copies, paperSize, colorMode }) {
  const baseRate = colorMode === "color" ? 100 : 20;
  const sizeMultiplier =
    { A5: 0.75, A4: 1, A3: 2, Letter: 1, Legal: 1.25 }[paperSize] ?? 1;
  return Math.round(baseRate * sizeMultiplier * copies * 100) / 100;
}

export default db;
