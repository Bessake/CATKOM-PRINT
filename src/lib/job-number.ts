import { prisma } from "./prisma";

export async function nextJobNumber() {
  const year = new Date().getFullYear();
  const prefix = `CK-${year}-`;
  const latest = await prisma.job.findFirst({
    where: { jobNumber: { startsWith: prefix } },
    orderBy: { jobNumber: "desc" },
  });

  const next = latest
    ? Number(latest.jobNumber.slice(prefix.length)) + 1
    : 1;

  return `${prefix}${String(next).padStart(4, "0")}`;
}

export async function nextInvoiceNumber() {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const latest = await prisma.invoice.findFirst({
    where: { invoiceNumber: { startsWith: prefix } },
    orderBy: { invoiceNumber: "desc" },
  });

  const next = latest
    ? Number(latest.invoiceNumber.slice(prefix.length)) + 1
    : 1;

  return `${prefix}${String(next).padStart(4, "0")}`;
}
