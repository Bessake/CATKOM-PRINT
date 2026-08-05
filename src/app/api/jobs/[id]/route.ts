import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const jobSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  jobType: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  quantity: z.coerce.number().int().positive().optional(),
  paperSize: z.string().optional().nullable(),
  paperType: z.string().optional().nullable(),
  colorMode: z.string().optional().nullable(),
  finishing: z.string().optional().nullable(),
  quotedAmount: z.coerce.number().nonnegative().optional(),
  finalAmount: z.coerce.number().nonnegative().optional(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  customerId: z.string().optional(),
  machineId: z.string().optional().nullable(),
  statusNote: z.string().optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      customer: true,
      machine: true,
      statusLogs: { orderBy: { createdAt: "asc" } },
      invoices: true,
    },
  });
  if (!job) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(job);
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    const body = await request.json();
    const data = jobSchema.parse(body);
    const existing = await prisma.job.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const statusChanged = data.status && data.status !== existing.status;
    const completedStatuses = ["READY", "DELIVERED"];

    const job = await prisma.job.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        jobType: data.jobType,
        status: data.status,
        priority: data.priority,
        quantity: data.quantity,
        paperSize: data.paperSize,
        paperType: data.paperType,
        colorMode: data.colorMode,
        finishing: data.finishing,
        quotedAmount: data.quotedAmount,
        finalAmount: data.finalAmount,
        dueDate:
          data.dueDate === undefined
            ? undefined
            : data.dueDate
              ? new Date(data.dueDate)
              : null,
        notes: data.notes,
        customerId: data.customerId,
        machineId: data.machineId === undefined ? undefined : data.machineId || null,
        startedAt:
          statusChanged && data.status === "PRINTING" && !existing.startedAt
            ? new Date()
            : undefined,
        completedAt:
          statusChanged && data.status && completedStatuses.includes(data.status)
            ? new Date()
            : undefined,
        statusLogs: statusChanged
          ? {
              create: {
                status: data.status!,
                note: data.statusNote || null,
              },
            }
          : undefined,
      },
      include: {
        customer: true,
        machine: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json(job);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Failed to update job" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    await prisma.job.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete job" }, { status: 400 });
  }
}
