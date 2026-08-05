"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { PageHeader } from "@/components/PageHeader";

type Customer = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  notes: string | null;
  _count: { jobs: number; invoices: number };
};

const empty = {
  name: "",
  company: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  notes: "",
};

export function CustomersClient({ customers }: { customers: Customer[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  async function createCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) return;
      setOpen(false);
      setForm(empty);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="Agencies, schools, brands, and walk-in clients."
        actions={
          <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
            Add customer
          </button>
        }
      />

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Contact</th>
                <th>City</th>
                <th>Jobs</th>
                <th>Invoices</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    {c.notes ? (
                      <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                        {c.notes}
                      </div>
                    ) : null}
                  </td>
                  <td>{c.company || "—"}</td>
                  <td>
                    <div>{c.phone || "—"}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                      {c.email || ""}
                    </div>
                  </td>
                  <td>{c.city || "—"}</td>
                  <td>{c._count.jobs}</td>
                  <td>{c._count.invoices}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <Modal
          title="Add customer"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                form="customer-form"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save customer"}
              </button>
            </>
          }
        >
          <form id="customer-form" className="form-grid" onSubmit={createCustomer}>
            <label className="field">
              Contact name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="field">
              Company
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </label>
            <label className="field">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="field">
              Phone
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label className="field">
              City
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </label>
            <label className="field">
              Address
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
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
