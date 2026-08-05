import cors from "cors";
import express from "express";
import db, {
  VALID_COLOR_MODES,
  VALID_PAPER_SIZES,
  VALID_STATUSES,
  estimatePrice,
} from "./db.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "catkom-print", time: new Date().toISOString() });
});

app.get("/api/stats", (_req, res) => {
  const total = db.prepare("SELECT COUNT(*) AS c FROM print_jobs").get().c;
  const byStatus = db
    .prepare("SELECT status, COUNT(*) AS c FROM print_jobs GROUP BY status")
    .all();
  const revenue = db
    .prepare(
      "SELECT COALESCE(SUM(price), 0) AS total FROM print_jobs WHERE status = 'completed'"
    )
    .get().total;

  const statusCounts = Object.fromEntries(VALID_STATUSES.map((s) => [s, 0]));
  for (const row of byStatus) statusCounts[row.status] = row.c;

  res.json({ total, statusCounts, completedRevenue: revenue });
});

app.get("/api/jobs", (req, res) => {
  const { status } = req.query;
  let rows;
  if (status && VALID_STATUSES.includes(status)) {
    rows = db
      .prepare("SELECT * FROM print_jobs WHERE status = ? ORDER BY created_at DESC, id DESC")
      .all(status);
  } else {
    rows = db
      .prepare("SELECT * FROM print_jobs ORDER BY created_at DESC, id DESC")
      .all();
  }
  res.json(rows);
});

app.get("/api/jobs/:id", (req, res) => {
  const job = db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Print job not found" });
  res.json(job);
});

app.post("/api/jobs", (req, res) => {
  const {
    customer,
    document,
    copies = 1,
    paperSize = "A4",
    colorMode = "bw",
  } = req.body ?? {};

  const errors = [];
  if (!customer || typeof customer !== "string" || !customer.trim())
    errors.push("customer is required");
  if (!document || typeof document !== "string" || !document.trim())
    errors.push("document is required");

  const copiesNum = Number(copies);
  if (!Number.isInteger(copiesNum) || copiesNum < 1)
    errors.push("copies must be a positive integer");

  const size = paperSize ?? "A4";
  if (!VALID_PAPER_SIZES.includes(size))
    errors.push(`paperSize must be one of ${VALID_PAPER_SIZES.join(", ")}`);
  if (!VALID_COLOR_MODES.includes(colorMode))
    errors.push(`colorMode must be one of ${VALID_COLOR_MODES.join(", ")}`);

  if (errors.length) return res.status(400).json({ errors });

  const price = estimatePrice({
    copies: copiesNum,
    paperSize: size,
    colorMode,
  });

  const info = db
    .prepare(
      `INSERT INTO print_jobs (customer, document, copies, paper_size, color_mode, price)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(customer.trim(), document.trim(), copiesNum, size, colorMode, price);

  const job = db
    .prepare("SELECT * FROM print_jobs WHERE id = ?")
    .get(info.lastInsertRowid);
  res.status(201).json(job);
});

app.patch("/api/jobs/:id", (req, res) => {
  const job = db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Print job not found" });

  const { status } = req.body ?? {};
  if (!status || !VALID_STATUSES.includes(status)) {
    return res
      .status(400)
      .json({ error: `status must be one of ${VALID_STATUSES.join(", ")}` });
  }

  db.prepare(
    "UPDATE print_jobs SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, req.params.id);

  const updated = db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(req.params.id);
  res.json(updated);
});

app.delete("/api/jobs/:id", (req, res) => {
  const info = db.prepare("DELETE FROM print_jobs WHERE id = ?").run(req.params.id);
  if (info.changes === 0)
    return res.status(404).json({ error: "Print job not found" });
  res.status(204).end();
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`CATKOM-PRINT API listening on http://localhost:${PORT}`);
  });
}

export default app;
