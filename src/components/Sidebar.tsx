"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Package,
  FileText,
  Printer,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/machines", label: "Machines", icon: Printer },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="btn btn-secondary mobile-toggle"
        style={{ position: "fixed", top: 12, left: 12, zIndex: 30 }}
        onClick={() => setOpen(true)}
        type="button"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {open ? (
        <div
          className="modal-backdrop"
          style={{ zIndex: 25 }}
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <div className="cmyk-bars" aria-hidden>
              <span />
              <span />
              <span />
              <span />
            </div>
            <div>
              <h1>CATKOM</h1>
              <p>Prints Ventures</p>
            </div>
            <button
              className="btn btn-ghost mobile-toggle"
              style={{ marginLeft: "auto", color: "white" }}
              onClick={() => setOpen(false)}
              type="button"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="nav-list">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link ${active ? "active" : ""}`}
                onClick={() => setOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <strong style={{ color: "white" }}>Press floor live</strong>
          <div style={{ marginTop: 4 }}>
            Jobs, stock, machines & billing in one desk.
          </div>
        </div>
      </aside>
    </>
  );
}
