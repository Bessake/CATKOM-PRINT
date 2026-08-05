import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const STATUS_FLOW = ["pending", "printing", "ready", "completed"];
const STATUS_LABELS = {
  pending: "Pending",
  printing: "Printing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

const PAPER_SIZES = ["A5", "A4", "A3", "Letter", "Legal"];

const naira = (n) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(n ?? 0);

const emptyForm = {
  customer: "",
  document: "",
  copies: 1,
  paperSize: "A4",
  colorMode: "bw",
};

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ total: 0, statusCounts: {}, completedRevenue: 0 });
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    try {
      const [jobsData, statsData] = await Promise.all([
        api.getJobs(filter),
        api.getStats(),
      ]);
      setJobs(jobsData);
      setStats(statsData);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createJob({ ...form, copies: Number(form.copies) });
      setForm(emptyForm);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function advance(job) {
    const idx = STATUS_FLOW.indexOf(job.status);
    if (idx === -1 || idx === STATUS_FLOW.length - 1) return;
    await api.updateStatus(job.id, STATUS_FLOW[idx + 1]);
    await refresh();
  }

  async function cancel(job) {
    await api.updateStatus(job.id, "cancelled");
    await refresh();
  }

  async function remove(job) {
    await api.deleteJob(job.id);
    await refresh();
  }

  const estimate = useMemo(() => {
    const baseRate = form.colorMode === "color" ? 100 : 20;
    const sizeMultiplier =
      { A5: 0.75, A4: 1, A3: 2, Letter: 1, Legal: 1.25 }[form.paperSize] ?? 1;
    const copies = Number(form.copies) || 0;
    return Math.round(baseRate * sizeMultiplier * copies * 100) / 100;
  }, [form.colorMode, form.paperSize, form.copies]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">🖨️</div>
          <div>
            <h1>CATKOM-PRINT</h1>
            <p>Printing Management System · CATKOM PRINTS VENTURES</p>
          </div>
        </div>
      </header>

      <section className="stats">
        <StatCard label="Total jobs" value={stats.total} accent="indigo" />
        <StatCard
          label="In queue"
          value={(stats.statusCounts.pending || 0) + (stats.statusCounts.printing || 0)}
          accent="amber"
        />
        <StatCard label="Ready" value={stats.statusCounts.ready || 0} accent="green" />
        <StatCard
          label="Revenue (completed)"
          value={naira(stats.completedRevenue)}
          accent="teal"
        />
      </section>

      <div className="layout">
        <section className="card form-card">
          <h2>New print job</h2>
          <form onSubmit={handleSubmit}>
            <label>
              Customer
              <input
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                placeholder="e.g. Ada Obi"
                required
              />
            </label>
            <label>
              Document
              <input
                value={form.document}
                onChange={(e) => setForm({ ...form, document: e.target.value })}
                placeholder="e.g. Business proposal.pdf"
                required
              />
            </label>
            <div className="row">
              <label>
                Copies
                <input
                  type="number"
                  min="1"
                  value={form.copies}
                  onChange={(e) => setForm({ ...form, copies: e.target.value })}
                  required
                />
              </label>
              <label>
                Paper size
                <select
                  value={form.paperSize}
                  onChange={(e) => setForm({ ...form, paperSize: e.target.value })}
                >
                  {PAPER_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Colour mode
              <div className="toggle">
                <button
                  type="button"
                  className={form.colorMode === "bw" ? "active" : ""}
                  onClick={() => setForm({ ...form, colorMode: "bw" })}
                >
                  Black &amp; White
                </button>
                <button
                  type="button"
                  className={form.colorMode === "color" ? "active" : ""}
                  onClick={() => setForm({ ...form, colorMode: "color" })}
                >
                  Colour
                </button>
              </div>
            </label>
            <div className="estimate">
              Estimated price <strong>{naira(estimate)}</strong>
            </div>
            <button className="primary" type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create print job"}
            </button>
          </form>
        </section>

        <section className="card list-card">
          <div className="list-header">
            <h2>Print jobs</h2>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All statuses</option>
              {Object.keys(STATUS_LABELS).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          {error && <div className="error">{error}</div>}
          {loading ? (
            <p className="muted">Loading…</p>
          ) : jobs.length === 0 ? (
            <p className="muted">No print jobs yet. Create one to get started.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Document</th>
                  <th>Specs</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.id}</td>
                    <td>{job.customer}</td>
                    <td className="doc">{job.document}</td>
                    <td className="muted">
                      {job.copies}× {job.paper_size} ·{" "}
                      {job.color_mode === "color" ? "Colour" : "B/W"}
                    </td>
                    <td>{naira(job.price)}</td>
                    <td>
                      <span className={`badge ${job.status}`}>
                        {STATUS_LABELS[job.status]}
                      </span>
                    </td>
                    <td className="actions">
                      {STATUS_FLOW.includes(job.status) &&
                        job.status !== "completed" && (
                          <button onClick={() => advance(job)} className="mini">
                            → {STATUS_LABELS[STATUS_FLOW[STATUS_FLOW.indexOf(job.status) + 1]]}
                          </button>
                        )}
                      {job.status !== "completed" && job.status !== "cancelled" && (
                        <button onClick={() => cancel(job)} className="mini ghost">
                          Cancel
                        </button>
                      )}
                      <button onClick={() => remove(job)} className="mini danger">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={`stat-card ${accent}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
