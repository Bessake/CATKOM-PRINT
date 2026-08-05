"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { JobStatusBadge, PriorityBadge } from "@/components/StatusBadge";
import {
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  JOB_TYPE_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
  type JobStatus,
  type JobType,
  type Priority,
} from "@/lib/constants";
import { formatDateTime, formatMoney } from "@/lib/format";

type JobDetail = {
  id: string;
  jobNumber: string;
  title: string;
  description: string | null;
  jobType: string;
  status: string;
  priority: string;
  quantity: number;
  paperSize: string | null;
  paperType: string | null;
  colorMode: string | null;
  finishing: string | null;
  quotedAmount: number;
  finalAmount: number;
  dueDate: string | null;
  notes: string | null;
  customer: { id: string; name: string; company: string | null; phone: string | null };
  machine: { id: string; name: string } | null;
  statusLogs: { id: string; status: string; note: string | null; createdAt: string }[];
  invoices: { id: string; invoiceNumber: string; status: string; total: number }[];
};

export function JobDetailClient({
  job,
  machines,
}: {
  job: JobDetail;
  machines: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState(job.status);
  const [priority, setPriority] = useState(job.priority);
  const [machineId, setMachineId] = useState(job.machine?.id || "");
  const [statusNote, setStatusNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function saveUpdates() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          machineId: machineId || null,
          statusNote: statusNote || null,
        }),
      });
      if (!res.ok) {
        setMessage("Update failed.");
        return;
      }
      setStatusNote("");
      setMessage("Job updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={job.jobNumber}
        subtitle={job.title}
        actions={
          <Link href="/jobs" className="btn btn-secondary">
            Back to jobs
          </Link>
        }
      />

      <div className="grid-2">
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="panel" style={{ padding: "1.2rem" }}>
            <div
              style={{
                display: "flex",
                gap: "0.6rem",
                flexWrap: "wrap",
                marginBottom: "1rem",
              }}
            >
              <JobStatusBadge status={job.status} />
              <PriorityBadge priority={job.priority} />
              <span className="badge badge-normal">
                {JOB_TYPE_LABELS[job.jobType as JobType] || job.jobType}
              </span>
            </div>

            <div className="form-grid">
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Customer</div>
                <strong>{job.customer.company || job.customer.name}</strong>
                <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                  {job.customer.phone || "No phone"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Quantity</div>
                <strong>{job.quantity.toLocaleString()}</strong>
              </div>
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Quoted</div>
                <strong>{formatMoney(job.quotedAmount)}</strong>
              </div>
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Final</div>
                <strong>{formatMoney(job.finalAmount)}</strong>
              </div>
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Paper</div>
                <strong>
                  {[job.paperSize, job.paperType].filter(Boolean).join(" · ") || "—"}
                </strong>
              </div>
              <div>
                <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Color / finish</div>
                <strong>
                  {[job.colorMode, job.finishing].filter(Boolean).join(" · ") || "—"}
                </strong>
              </div>
            </div>

            {job.description ? (
              <p style={{ marginTop: "1rem", color: "var(--ink-soft)" }}>{job.description}</p>
            ) : null}
          </div>

          <div className="panel">
            <div className="section-title">
              <h3>Status timeline</h3>
            </div>
            <div className="timeline">
              {job.statusLogs.map((log) => (
                <div key={log.id} className="timeline-item">
                  <div className="dot" />
                  <div>
                    <strong>
                      {JOB_STATUS_LABELS[log.status as JobStatus] || log.status}
                    </strong>
                    <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                      {formatDateTime(log.createdAt)}
                      {log.note ? ` · ${log.note}` : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="panel" style={{ padding: "1.2rem" }}>
            <h3 style={{ marginTop: 0 }}>Update job</h3>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <label className="field">
                Status
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {JOB_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {JOB_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Priority
                <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABELS[p as Priority]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Machine
                <select value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Status note
                <input
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional floor note"
                />
              </label>
              <button
                className="btn btn-primary"
                type="button"
                onClick={saveUpdates}
                disabled={saving}
              >
                {saving ? "Saving…" : "Save updates"}
              </button>
              {message ? (
                <div style={{ color: "var(--success)", fontSize: "0.9rem" }}>{message}</div>
              ) : null}
            </div>
          </div>

          <div className="panel">
            <div className="section-title">
              <h3>Linked invoices</h3>
              <Link href="/invoices" className="btn btn-ghost">
                Invoices
              </Link>
            </div>
            {job.invoices.length === 0 ? (
              <div className="empty">No invoices yet for this job.</div>
            ) : (
              <div className="timeline">
                {job.invoices.map((inv) => (
                  <div
                    key={inv.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                    }}
                  >
                    <strong>{inv.invoiceNumber}</strong>
                    <span>
                      {formatMoney(inv.total)} · {inv.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
