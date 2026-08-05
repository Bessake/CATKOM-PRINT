"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { PageHeader } from "@/components/PageHeader";
import { INVENTORY_CATEGORIES } from "@/lib/constants";
import { formatMoney } from "@/lib/format";

type Item = {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  unitCost: number;
  supplier: string | null;
};

const empty = {
  name: "",
  sku: "",
  category: "PAPER",
  unit: "ream",
  quantity: "0",
  minQuantity: "0",
  unitCost: "0",
  supplier: "",
};

export function InventoryClient({ items }: { items: Item[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          minQuantity: Number(form.minQuantity),
          unitCost: Number(form.unitCost),
        }),
      });
      if (!res.ok) return;
      setOpen(false);
      setForm(empty);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function adjustQty(id: string, quantity: number) {
    await fetch(`/api/inventory/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: Math.max(0, quantity) }),
    });
    router.refresh();
  }

  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle="Paper, ink, finishing materials, and consumables."
        actions={
          <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
            Add stock item
          </button>
        }
      />

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>On hand</th>
                <th>Min</th>
                <th>Unit cost</th>
                <th>Supplier</th>
                <th>Adjust</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const low = item.quantity <= item.minQuantity;
                return (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                        {item.sku}
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      {low ? (
                        <span className="badge badge-lowstock">
                          {item.quantity} {item.unit}
                        </span>
                      ) : (
                        <span>
                          {item.quantity} {item.unit}
                        </span>
                      )}
                    </td>
                    <td>
                      {item.minQuantity} {item.unit}
                    </td>
                    <td>{formatMoney(item.unitCost)}</td>
                    <td>{item.supplier || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={() => adjustQty(item.id, item.quantity - 1)}
                        >
                          −
                        </button>
                        <button
                          className="btn btn-secondary"
                          type="button"
                          onClick={() => adjustQty(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {open ? (
        <Modal
          title="Add inventory item"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                form="inventory-form"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save item"}
              </button>
            </>
          }
        >
          <form id="inventory-form" className="form-grid" onSubmit={createItem}>
            <label className="field">
              Name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="field">
              SKU
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
            </label>
            <label className="field">
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {INVENTORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Unit
              <input
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              />
            </label>
            <label className="field">
              Quantity
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>
            <label className="field">
              Min quantity
              <input
                type="number"
                min={0}
                value={form.minQuantity}
                onChange={(e) => setForm({ ...form, minQuantity: e.target.value })}
              />
            </label>
            <label className="field">
              Unit cost (₦)
              <input
                type="number"
                min={0}
                value={form.unitCost}
                onChange={(e) => setForm({ ...form, unitCost: e.target.value })}
              />
            </label>
            <label className="field">
              Supplier
              <input
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
