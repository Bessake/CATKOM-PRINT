import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { nextJobNumber } from "@/lib/job-number";

const jobSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  jobType: z.string().min(1),
  status: z.string().optional(),
  priority: z.string().optional(),
  quantity: z.coerce.number().int().positive(),
  paperSize: z.string().optional().nullable(),
  paperType: z.string().optional().nullable(),
  colorMode: z.string().optional().nullable(),
  finishing: z.string().optional().nullable(),
  quotedAmount: z.coerce.number().nonnegative().optional(),
  finalAmount: z.coerce.number().nonnegative().optional(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  customerId: z.string().min(1),
  machineId: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  const jobs = await prisma.job.findMany({
    where: status ? { status } : undefined,
    include: {
      customer: true,
      machine: true,
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(jobs);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = jobSchema.parse(body);
    const status = data.status || "QUOTE";
    const jobNumber = await nextJobNumber();

    const job = await prisma.job.create({
      data: {
        jobNumber,
        title: data.title,
        description: data.description,
        jobType: data.jobType,
        status,
        priority: data.priority || "NORMAL",
        quantity: data.quantity,
        paperSize: data.paperSize,
        paperType: data.paperType,
        colorMode: data.colorMode,
        finishing: data.finishing,
        quotedAmount: data.quotedAmount || 0,
        finalAmount: data.finalAmount || data.quotedAmount || 0,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        notes: data.notes,
        customerId: data.customerId,
        machineId: data.machineId || null,
        statusLogs: {
          create: { status, note: "Job created" },
        },
      },
      include: { customer: true, machine: true },
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}
