import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [
    activeJobs,
    customers,
    lowStock,
    openInvoices,
    recentJobs,
    jobsByStatus,
    machines,
  ] = await Promise.all([
    prisma.job.count({
      where: {
        status: {
          notIn: ["DELIVERED", "CANCELLED", "QUOTE"],
        },
      },
    }),
    prisma.customer.count(),
    prisma.inventoryItem.findMany({
      where: {},
      orderBy: { quantity: "asc" },
    }),
    prisma.invoice.findMany({
      where: { status: { in: ["SENT", "PARTIAL", "OVERDUE"] } },
    }),
    prisma.job.findMany({
      include: { customer: true, machine: true },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.job.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.machine.findMany({ orderBy: { name: "asc" } }),
  ]);

  const lowStockItems = lowStock.filter((item) => item.quantity <= item.minQuantity);
  const revenuePaid = await prisma.invoice.aggregate({
    _sum: { amountPaid: true },
    where: { status: { in: ["PAID", "PARTIAL", "OVERDUE", "SENT"] } },
  });
  const outstanding = openInvoices.reduce(
    (sum, inv) => sum + (inv.total - inv.amountPaid),
    0,
  );
  const dueSoon = await prisma.job.findMany({
    where: {
      status: { notIn: ["DELIVERED", "CANCELLED"] },
      dueDate: {
        lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    },
    include: { customer: true },
    orderBy: { dueDate: "asc" },
    take: 6,
  });

  return NextResponse.json({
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
    ),
    lowStockItems,
    dueSoon,
    machines,
  });
}
