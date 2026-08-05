"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Modal } from "@/components/Modal";
import { PageHeader } from "@/components/PageHeader";
import { JobStatusBadge, PriorityBadge } from "@/components/StatusBadge";
import {
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
  type JobStatus,
  type JobType,
  type Priority,
} from "@/lib/constants";
import { formatDate, formatMoney, formatRelativeDue } from "@/lib/format";

type Customer = { id: string; name: string; company: string | null };
type Machine = { id: string; name: string };
type Job = {
  id: string;
  jobNumber: string;
  title: string;
  jobType: string;
  status: string;
  priority: string;
  quantity: number;
  quotedAmount: number;
  dueDate: string | null;
  customer: Customer;
  machine: Machine | null;
};

const emptyForm = {
  title: "",
  description: "",
  jobType: "FLYERS",
  status: "QUOTE",
  priority: "NORMAL",
  quantity: "1000",
  paperSize: "",
  paperType: "",
  colorMode: "CMYK",
  finishing: "",
  quotedAmount: "",
  dueDate: "",
  notes: "",
  customerId: "",
  machineId: "",
};

export function JobsClient({
  jobs,
  customers,
  machines,
}: {
  jobs: Job[];
  customers: Customer[];
  machines: Machine[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("ALL");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    if (filter === "ALL") return jobs;
    return jobs.filter((job) => job.status === filter);
  }, [filter, jobs]);

  async function createJob(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          quotedAmount: Number(form.quotedAmount || 0),
          machineId: form.machineId || null,
          dueDate: form.dueDate || null,
        }),
      });
      if (!res.ok) {
        setError("Could not create job. Check required fields.");
        return;
      }
      const job = await res.json();
      setOpen(false);
      setForm({ ...emptyForm, customerId: customers[0]?.id || "" });
      router.push(`/jobs/${job.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Print Jobs"
        subtitle="Quotes through delivery — track every sheet on the floor."
        actions={
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              setForm({ ...emptyForm, customerId: customers[0]?.id || "" });
              setOpen(true);
            }}
          >
            New job
          </button>
        }
      />

      <div
        className="panel"
        style={{
          marginBottom: "1rem",
          padding: "0.75rem",
          display: "flex",
          gap: "0.45rem",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className={`btn ${filter === "ALL" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setFilter("ALL")}
        >
          All ({jobs.length})
        </button>
        {JOB_STATUSES.filter((s) => s !== "CANCELLED").map((status) => (
          <button
            key={status}
            type="button"
            className={`btn ${filter === status ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(status)}
          >
            {JOB_STATUS_LABELS[status]} (
            {jobs.filter((j) => j.status === status).length})
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Job</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Qty</th>
                <th>Due</th>
                <th>Amount</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id}>
                  <td>
                    <Link href={`/jobs/${job.id}`}>
                      <strong>{job.jobNumber}</strong>
                      <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                        {job.title}
                      </div>
                    </Link>
                  </td>
                  <td>{JOB_TYPE_LABELS[job.jobType as JobType] || job.jobType}</td>
                  <td>{job.customer.company || job.customer.name}</td>
                  <td>{job.quantity.toLocaleString()}</td>
                  <td>
                    <div>{formatDate(job.dueDate)}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                      {formatRelativeDue(job.dueDate)}
                    </div>
                  </td>
                  <td>{formatMoney(job.quotedAmount)}</td>
                  <td>
                    <PriorityBadge priority={job.priority} />
                  </td>
                  <td>
                    <JobStatusBadge status={job.status} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty">No jobs in this stage.</div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <Modal
          title="Create print job"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                type="submit"
                form="create-job-form"
                disabled={saving}
              >
                {saving ? "Saving…" : "Create job"}
              </button>
            </>
          }
        >
          <form id="create-job-form" className="form-grid" onSubmit={createJob}>
            <label className="field full">
              Job title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. A5 flyers for BrightPath"
              />
            </label>
            <label className="field">
              Customer
              <select
                required
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company || c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Job type
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {JOB_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Quantity
              <input
                type="number"
                min={1}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>
            <label className="field">
              Quoted amount (₦)
              <input
                type="number"
                min={0}
                value={form.quotedAmount}
                onChange={(e) => setForm({ ...form, quotedAmount: e.target.value })}
              />
            </label>
            <label className="field">
              Priority
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p as Priority]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {JOB_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {JOB_STATUS_LABELS[s as JobStatus]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Due date
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </label>
            <label className="field">
              Machine
              <select
                value={form.machineId}
                onChange={(e) => setForm({ ...form, machineId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Paper size
              <input
                value={form.paperSize}
                onChange={(e) => setForm({ ...form, paperSize: e.target.value })}
                placeholder="A4, 3×2m…"
              />
            </label>
            <label className="field">
              Paper type
              <input
                value={form.paperType}
                onChange={(e) => setForm({ ...form, paperType: e.target.value })}
                placeholder="150gsm art"
              />
            </label>
            <label className="field">
              Color mode
              <input
                value={form.colorMode}
                onChange={(e) => setForm({ ...form, colorMode: e.target.value })}
              />
            </label>
            <label className="field">
              Finishing
              <input
                value={form.finishing}
                onChange={(e) => setForm({ ...form, finishing: e.target.value })}
                placeholder="Lamination, bind…"
              />
            </label>
            <label className="field full">
              Description / notes
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>
            {error ? (
              <div className="full" style={{ color: "var(--danger)" }}>
                {error}
              </div>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </>
  );
}
