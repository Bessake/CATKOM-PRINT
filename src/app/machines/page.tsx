import { prisma } from "@/lib/prisma";
import { MachinesClient } from "./MachinesClient";

export const dynamic = "force-dynamic";

export default async function MachinesPage() {
  const machines = await prisma.machine.findMany({
    include: {
      jobs: {
        where: {
          status: { in: ["PREPRESS", "PRINTING", "FINISHING", "QUALITY_CHECK"] },
        },
        include: { customer: true },
        take: 5,
      },
    },
    orderBy: { name: "asc" },
  });

  return <MachinesClient machines={JSON.parse(JSON.stringify(machines))} />;
}
