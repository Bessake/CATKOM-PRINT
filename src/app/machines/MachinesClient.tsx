"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { PageHeader } from "@/components/PageHeader";
import { MachineStatusBadge } from "@/components/StatusBadge";
import {
  MACHINE_STATUSES,
  MACHINE_STATUS_LABELS,
  type MachineStatus,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";

type Machine = {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string | null;
  notes: string | null;
  lastService: string | null;
  jobs: { id: string; jobNumber: string; title: string; customer: { name: string } }[];
};

export function MachinesClient({ machines }: { machines: Machine[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "Offset Press",
    status: "AVAILABLE",
    location: "",
    notes: "",
  });

  async function createMachine(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/machines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) return;
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/machines/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  return (
    <>
      <PageHeader
        title="Machines"
        subtitle="Offset, digital, wide-format, and bindery equipment."
        actions={
          <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
            Add machine
          </button>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        {machines.map((machine) => (
          <div key={machine.id} className="panel" style={{ padding: "1.15rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "0.75rem",
                marginBottom: "0.75rem",
              }}
            >
              <div>
                <h3 style={{ margin: 0 }}>{machine.name}</h3>
                <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                  {machine.type}
                  {machine.location ? ` · ${machine.location}` : ""}
                </div>
              </div>
              <MachineStatusBadge status={machine.status} />
            </div>

            <div style={{ marginBottom: "0.85rem", fontSize: "0.9rem" }}>
              Last service: {formatDate(machine.lastService)}
            </div>

            {machine.notes ? (
              <p style={{ color: "var(--muted)", fontSize: "0.88rem" }}>{machine.notes}</p>
            ) : null}

            <label className="field" style={{ marginBottom: "0.85rem" }}>
              Set status
              <select
                value={machine.status}
                onChange={(e) => updateStatus(machine.id, e.target.value)}
              >
                {MACHINE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {MACHINE_STATUS_LABELS[s as MachineStatus]}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "var(--muted)",
                  marginBottom: "0.45rem",
                }}
              >
                Active jobs
              </div>
              {machine.jobs.length === 0 ? (
                <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                  No active assignment
                </div>
              ) : (
                machine.jobs.map((job) => (
                  <div key={job.id} style={{ marginBottom: "0.35rem" }}>
                    <strong>{job.jobNumber}</strong>
                    <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                      {job.title} · {job.customer.name}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {open ? (
        <Modal
          title="Add machine"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                form="machine-form"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save machine"}
              </button>
            </>
          }
        >
          <form id="machine-form" className="form-grid" onSubmit={createMachine}>
            <label className="field">
              Name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="field">
              Type
              <input
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              />
            </label>
            <label className="field">
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {MACHINE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {MACHINE_STATUS_LABELS[s as MachineStatus]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Location
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <label className="field full">
              Notes
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
