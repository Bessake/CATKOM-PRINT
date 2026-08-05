import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const invoiceSchema = z.object({
  status: z.string().optional(),
  amountPaid: z.coerce.number().nonnegative().optional(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { customer: true, job: true, items: true },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(invoice);
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    const body = await request.json();
    const data = invoiceSchema.parse(body);
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    let status = data.status;
    const amountPaid =
      data.amountPaid !== undefined ? data.amountPaid : existing.amountPaid;

    if (data.amountPaid !== undefined && !data.status) {
      if (amountPaid <= 0) status = existing.status === "DRAFT" ? "DRAFT" : "SENT";
      else if (amountPaid >= existing.total) status = "PAID";
      else status = "PARTIAL";
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        status,
        amountPaid: data.amountPaid,
        dueDate:
          data.dueDate === undefined
            ? undefined
            : data.dueDate
              ? new Date(data.dueDate)
              : null,
        notes: data.notes,
      },
      include: { customer: true, job: true, items: true },
    });

    return NextResponse.json(invoice);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 });
  }
}
