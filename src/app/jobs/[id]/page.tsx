import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { JobDetailClient } from "./JobDetailClient";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [job, machines] = await Promise.all([
    prisma.job.findUnique({
      where: { id },
      include: {
        customer: true,
        machine: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
        invoices: true,
      },
    }),
    prisma.machine.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!job) notFound();

  return (
    <JobDetailClient
      job={JSON.parse(JSON.stringify(job))}
      machines={JSON.parse(JSON.stringify(machines))}
    />
  );
}
