import { prisma } from "@/lib/prisma";
import { JobsClient } from "./JobsClient";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const [jobs, customers, machines] = await Promise.all([
    prisma.job.findMany({
      include: { customer: true, machine: true },
      orderBy: [{ updatedAt: "desc" }],
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.machine.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <JobsClient
      jobs={JSON.parse(JSON.stringify(jobs))}
      customers={JSON.parse(JSON.stringify(customers))}
      machines={JSON.parse(JSON.stringify(machines))}
    />
  );
}
