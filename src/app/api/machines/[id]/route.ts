import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const machineSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  status: z.string().optional(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  lastService: z.string().optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    const body = await request.json();
    const data = machineSchema.parse(body);
    const machine = await prisma.machine.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type,
        status: data.status,
        location: data.location,
        notes: data.notes,
        lastService:
          data.lastService === undefined
            ? undefined
            : data.lastService
              ? new Date(data.lastService)
              : null,
      },
    });
    return NextResponse.json(machine);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update machine" }, { status: 500 });
  }
}
