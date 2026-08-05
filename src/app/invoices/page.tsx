import { prisma } from "@/lib/prisma";
import { InvoicesClient } from "./InvoicesClient";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const [invoices, customers, jobs] = await Promise.all([
    prisma.invoice.findMany({
      include: { customer: true, job: true, items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.job.findMany({
      select: { id: true, jobNumber: true, title: true, customerId: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <InvoicesClient
      invoices={JSON.parse(JSON.stringify(invoices))}
      customers={JSON.parse(JSON.stringify(customers))}
      jobs={JSON.parse(JSON.stringify(jobs))}
    />
  );
}
