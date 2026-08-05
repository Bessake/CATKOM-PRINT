"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Modal } from "@/components/Modal";
import { PageHeader } from "@/components/PageHeader";
import { InvoiceStatusBadge } from "@/components/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

type Customer = { id: string; name: string; company: string | null };
type Job = { id: string; jobNumber: string; title: string; customerId: string };
type Invoice = {
  id: string;
  invoiceNumber: string;
  status: string;
  issueDate: string;
  dueDate: string | null;
  subtotal: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  customer: Customer;
  job: Job | null;
  items: { id: string; description: string; quantity: number; unitPrice: number; total: number }[];
};

export function InvoicesClient({
  invoices,
  customers,
  jobs,
}: {
  invoices: Invoice[];
  customers: Customer[];
  jobs: Job[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    customerId: "",
    jobId: "",
    dueDate: "",
    taxRate: "7.5",
    description: "",
    quantity: "1",
    unitPrice: "",
  });

  const filteredJobs = useMemo(
    () => jobs.filter((j) => !form.customerId || j.customerId === form.customerId),
    [jobs, form.customerId],
  );

  async function createInvoice(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: form.customerId,
          jobId: form.jobId || null,
          dueDate: form.dueDate || null,
          taxRate: Number(form.taxRate),
          items: [
            {
              description: form.description,
              quantity: Number(form.quantity),
              unitPrice: Number(form.unitPrice),
            },
          ],
        }),
      });
      if (!res.ok) return;
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function recordPayment(id: string, total: number, currentPaid: number) {
    const input = window.prompt(
      "Amount paid so far (total cumulative):",
      String(Math.min(total, currentPaid || total)),
    );
    if (input == null) return;
    const amountPaid = Number(input);
    if (Number.isNaN(amountPaid)) return;
    await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountPaid }),
    });
    router.refresh();
  }

  async function markSent(id: string) {
    await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "SENT" }),
    });
    router.refresh();
  }

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle="Quotes converted to billing — track deposits and balances."
        actions={
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              setForm({
                customerId: customers[0]?.id || "",
                jobId: "",
                dueDate: "",
                taxRate: "7.5",
                description: "",
                quantity: "1",
                unitPrice: "",
              });
              setOpen(true);
            }}
          >
            New invoice
          </button>
        }
      />

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Job</th>
                <th>Issued</th>
                <th>Due</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <strong>{inv.invoiceNumber}</strong>
                  </td>
                  <td>{inv.customer.company || inv.customer.name}</td>
                  <td>{inv.job ? inv.job.jobNumber : "—"}</td>
                  <td>{formatDate(inv.issueDate)}</td>
                  <td>{formatDate(inv.dueDate)}</td>
                  <td>{formatMoney(inv.total)}</td>
                  <td>{formatMoney(inv.amountPaid)}</td>
                  <td>
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.35rem" }}>
                      {inv.status === "DRAFT" ? (
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={() => markSent(inv.id)}
                        >
                          Send
                        </button>
                      ) : null}
                      {inv.status !== "PAID" && inv.status !== "CANCELLED" ? (
                        <button
                          className="btn btn-primary"
                          type="button"
                          onClick={() =>
                            recordPayment(inv.id, inv.total, inv.amountPaid)
                          }
                        >
                          Payment
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <Modal
          title="Create invoice"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                form="invoice-form"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Create invoice"}
              </button>
            </>
          }
        >
          <form id="invoice-form" className="form-grid" onSubmit={createInvoice}>
            <label className="field">
              Customer
              <select
                required
                value={form.customerId}
                onChange={(e) =>
                  setForm({ ...form, customerId: e.target.value, jobId: "" })
                }
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company || c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Linked job
              <select
                value={form.jobId}
                onChange={(e) => setForm({ ...form, jobId: e.target.value })}
              >
                <option value="">None</option>
                {filteredJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jobNumber} — {j.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="field full">
              Line description
              <input
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Business cards × 500"
              />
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
              Unit price (₦)
              <input
                type="number"
                min={0}
                required
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              />
            </label>
            <label className="field">
              VAT %
              <input
                type="number"
                min={0}
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              />
            </label>
            <label className="field">
              Due date
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
