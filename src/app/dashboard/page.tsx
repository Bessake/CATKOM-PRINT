import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { JobStatusBadge, MachineStatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { JOB_STATUS_LABELS, type JobStatus } from "@/lib/constants";
import { formatMoney, formatRelativeDue } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getDashboard() {
  const [
    activeJobs,
    customers,
    inventory,
    openInvoices,
    recentJobs,
    jobsByStatus,
    machines,
    revenuePaid,
    dueSoon,
  ] = await Promise.all([
    prisma.job.count({
      where: { status: { notIn: ["DELIVERED", "CANCELLED", "QUOTE"] } },
    }),
    prisma.customer.count(),
    prisma.inventoryItem.findMany(),
    prisma.invoice.findMany({
      where: { status: { in: ["SENT", "PARTIAL", "OVERDUE"] } },
    }),
    prisma.job.findMany({
      include: { customer: true },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.job.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.machine.findMany({ orderBy: { name: "asc" } }),
    prisma.invoice.aggregate({
      _sum: { amountPaid: true },
    }),
    prisma.job.findMany({
      where: {
        status: { notIn: ["DELIVERED", "CANCELLED"] },
        dueDate: { lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
      },
      include: { customer: true },
      orderBy: { dueDate: "asc" },
      take: 6,
    }),
  ]);

  const lowStockItems = inventory.filter((item) => item.quantity <= item.minQuantity);
  const outstanding = openInvoices.reduce(
    (sum, inv) => sum + (inv.total - inv.amountPaid),
    0,
  );

  return {
    stats: {
      activeJobs,
      customers,
      lowStockCount: lowStockItems.length,
      outstanding,
      revenueCollected: revenuePaid._sum.amountPaid || 0,
    },
    recentJobs,
    jobsByStatus: Object.fromEntries(
      jobsByStatus.map((row) => [row.status, row._count.status]),
    ) as Record<string, number>,
    lowStockItems,
    dueSoon,
    machines,
  };
}

export default async function DashboardPage() {
  const data = await getDashboard();
  const pipelineStatuses: JobStatus[] = [
    "QUOTE",
    "PREPRESS",
    "PRINTING",
    "READY",
  ];

  return (
    <>
      <PageHeader
        title="Press Desk"
        subtitle="Live view of CATKOM PRINTS VENTURES production and billing."
        actions={
          <Link href="/jobs" className="btn btn-primary">
            New job desk
          </Link>
        }
      />

      <div className="stat-grid">
        <div className="panel stat-card">
          <div className="stat-label">Active jobs</div>
          <div className="stat-value">{data.stats.activeJobs}</div>
        </div>
        <div className="panel stat-card">
          <div className="stat-label">Customers</div>
          <div className="stat-value">{data.stats.customers}</div>
        </div>
        <div className="panel stat-card">
          <div className="stat-label">Collected</div>
          <div className="stat-value" style={{ fontSize: "1.45rem" }}>
            {formatMoney(data.stats.revenueCollected)}
          </div>
        </div>
        <div className="panel stat-card">
          <div className="stat-label">Outstanding</div>
          <div className="stat-value" style={{ fontSize: "1.45rem" }}>
            {formatMoney(data.stats.outstanding)}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="section-title">
          <h3>Production pipeline</h3>
          <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
            {data.stats.lowStockCount} low-stock alerts
          </span>
        </div>
        <div className="pipeline">
          {pipelineStatuses.map((status) => (
            <div key={status} className="pipeline-item">
              <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                {JOB_STATUS_LABELS[status]}
              </span>
              <strong>{data.jobsByStatus[status] || 0}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="section-title">
            <h3>Recent jobs</h3>
            <Link href="/jobs" className="btn btn-ghost">
              View all
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Customer</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentJobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <Link href={`/jobs/${job.id}`}>
                        <strong>{job.jobNumber}</strong>
                        <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                          {job.title}
                        </div>
                      </Link>
                    </td>
                    <td>{job.customer.name}</td>
                    <td>
                      <PriorityBadge priority={job.priority} />
                    </td>
                    <td>
                      <JobStatusBadge status={job.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="panel">
            <div className="section-title">
              <h3>Due soon</h3>
            </div>
            {data.dueSoon.length === 0 ? (
              <div className="empty">No urgent due dates.</div>
            ) : (
              <div className="timeline">
                {data.dueSoon.map((job) => (
                  <div key={job.id} className="timeline-item">
                    <div className="dot" />
                    <div>
                      <Link href={`/jobs/${job.id}`}>
                        <strong>{job.title}</strong>
                      </Link>
                      <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                        {job.customer.company || job.customer.name} ·{" "}
                        {formatRelativeDue(job.dueDate)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="section-title">
              <h3>Machines</h3>
              <Link href="/machines" className="btn btn-ghost">
                Manage
              </Link>
            </div>
            <div className="timeline">
              {data.machines.map((machine) => (
                <div
                  key={machine.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <strong>{machine.name}</strong>
                    <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                      {machine.type}
                    </div>
                  </div>
                  <MachineStatusBadge status={machine.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="section-title">
              <h3>Low stock</h3>
              <Link href="/inventory" className="btn btn-ghost">
                Inventory
              </Link>
            </div>
            {data.lowStockItems.length === 0 ? (
              <div className="empty">Stock levels healthy.</div>
            ) : (
              <div className="timeline">
                {data.lowStockItems.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                    }}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                        Min {item.minQuantity} {item.unit}
                      </div>
                    </div>
                    <span className="badge badge-lowstock">
                      {item.quantity} {item.unit}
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
