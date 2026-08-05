import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const machineSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  status: z.string().optional(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  lastService: z.string().optional().nullable(),
});

export async function GET() {
  const machines = await prisma.machine.findMany({
    include: {
      jobs: {
        where: {
          status: { in: ["PREPRESS", "PRINTING", "FINISHING", "QUALITY_CHECK"] },
        },
        include: { customer: true },
        take: 5,
      },
      _count: {
        select: {
          jobs: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(machines);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = machineSchema.parse(body);
    const machine = await prisma.machine.create({
      data: {
        name: data.name,
        type: data.type,
        status: data.status || "AVAILABLE",
        location: data.location,
        notes: data.notes,
        lastService: data.lastService ? new Date(data.lastService) : null,
      },
    });
    return NextResponse.json(machine, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create machine" }, { status: 500 });
  }
}
