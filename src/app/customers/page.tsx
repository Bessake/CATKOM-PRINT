import { prisma } from "@/lib/prisma";
import { CustomersClient } from "./CustomersClient";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    include: { _count: { select: { jobs: true, invoices: true } } },
    orderBy: { name: "asc" },
  });

  return <CustomersClient customers={JSON.parse(JSON.stringify(customers))} />;
}
