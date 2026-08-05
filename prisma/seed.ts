import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.jobStatusLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.machine.deleteMany();
  await prisma.customer.deleteMany();

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: "Ada Okonkwo",
        company: "Lagos Events Co.",
        email: "ada@lagosevents.ng",
        phone: "+234 803 111 2200",
        address: "12 Admiralty Way",
        city: "Lekki, Lagos",
        notes: "Prefers matte finishes. Fast-turnaround client.",
      },
    }),
    prisma.customer.create({
      data: {
        name: "Chinedu Bassey",
        company: "Riverbank Schools",
        email: "procurement@riverbank.edu.ng",
        phone: "+234 802 445 7788",
        address: "45 Education Avenue",
        city: "Port Harcourt",
      },
    }),
    prisma.customer.create({
      data: {
        name: "Fatima Yusuf",
        company: "Northern Grain Ltd",
        email: "fatima@northerngrain.com",
        phone: "+234 809 332 1100",
        address: "Plot 8 Industrial Layout",
        city: "Kano",
      },
    }),
    prisma.customer.create({
      data: {
        name: "Tunde Adebayo",
        company: "Spark Retail",
        email: "tunde@sparkretail.ng",
        phone: "+234 701 556 9900",
        city: "Ibadan",
      },
    }),
    prisma.customer.create({
      data: {
        name: "Ngozi Eze",
        company: "BrightPath NGO",
        email: "ngozi@brightpath.org",
        phone: "+234 813 220 3344",
        city: "Abuja",
        notes: "NGO pricing applied on flyers and banners.",
      },
    }),
  ]);

  const machines = await Promise.all([
    prisma.machine.create({
      data: {
        name: "Komori Lithrone S40",
        type: "Offset Press",
        status: "IN_USE",
        location: "Press Hall A",
        notes: "4-color process workhorse",
        lastService: new Date("2026-06-15"),
      },
    }),
    prisma.machine.create({
      data: {
        name: "HP Indigo 7900",
        type: "Digital Press",
        status: "AVAILABLE",
        location: "Digital Suite",
        lastService: new Date("2026-07-01"),
      },
    }),
    prisma.machine.create({
      data: {
        name: "Roland TrueVIS VG3",
        type: "Large Format",
        status: "AVAILABLE",
        location: "Wide Format Bay",
        lastService: new Date("2026-05-20"),
      },
    }),
    prisma.machine.create({
      data: {
        name: "Horizon BQ-270V",
        type: "Perfect Binder",
        status: "MAINTENANCE",
        location: "Bindery",
        notes: "Awaiting glue unit service",
        lastService: new Date("2026-03-10"),
      },
    }),
  ]);

  await prisma.inventoryItem.createMany({
    data: [
      {
        name: "Art Paper 150gsm A3",
        sku: "PAP-ART-150-A3",
        category: "PAPER",
        unit: "ream",
        quantity: 42,
        minQuantity: 15,
        unitCost: 18500,
        supplier: "PaperMill West",
      },
      {
        name: "Bond Paper 80gsm A4",
        sku: "PAP-BOND-80-A4",
        category: "PAPER",
        unit: "ream",
        quantity: 120,
        minQuantity: 40,
        unitCost: 6200,
        supplier: "PaperMill West",
      },
      {
        name: "Card Stock 300gsm",
        sku: "PAP-CARD-300",
        category: "PAPER",
        unit: "sheet",
        quantity: 8500,
        minQuantity: 2000,
        unitCost: 45,
        supplier: "CardCraft Supplies",
      },
      {
        name: "Process Cyan Ink",
        sku: "INK-CYAN-5KG",
        category: "INK",
        unit: "kg",
        quantity: 18,
        minQuantity: 8,
        unitCost: 42000,
        supplier: "InkTech Africa",
      },
      {
        name: "Process Magenta Ink",
        sku: "INK-MAG-5KG",
        category: "INK",
        unit: "kg",
        quantity: 6,
        minQuantity: 8,
        unitCost: 42000,
        supplier: "InkTech Africa",
      },
      {
        name: "Process Yellow Ink",
        sku: "INK-YEL-5KG",
        category: "INK",
        unit: "kg",
        quantity: 14,
        minQuantity: 8,
        unitCost: 40000,
        supplier: "InkTech Africa",
      },
      {
        name: "Process Black Ink",
        sku: "INK-BLK-5KG",
        category: "INK",
        unit: "kg",
        quantity: 22,
        minQuantity: 10,
        unitCost: 38000,
        supplier: "InkTech Africa",
      },
      {
        name: "Matt Lamination Film",
        sku: "FIN-LAM-MATT",
        category: "FINISHING",
        unit: "roll",
        quantity: 9,
        minQuantity: 4,
        unitCost: 28000,
        supplier: "FinishPro",
      },
      {
        name: "Vinyl Banner Roll 3.2m",
        sku: "PAP-VINYL-32",
        category: "PAPER",
        unit: "roll",
        quantity: 3,
        minQuantity: 2,
        unitCost: 95000,
        supplier: "WideMedia NG",
      },
      {
        name: "Staple Wire Spool",
        sku: "CON-STAPLE-01",
        category: "CONSUMABLES",
        unit: "spool",
        quantity: 1,
        minQuantity: 3,
        unitCost: 8500,
        supplier: "Bindery Parts Co.",
      },
    ],
  });

  const now = new Date();
  const days = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + n);
    return d;
  };

  const jobs = await Promise.all([
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0142",
        title: "Corporate Business Cards — Spark Retail",
        description: "500 dual-sided cards, spot UV on logo",
        jobType: "BUSINESS_CARDS",
        status: "PRINTING",
        priority: "HIGH",
        quantity: 500,
        paperSize: "90 × 50 mm",
        paperType: "300gsm Art Card",
        colorMode: "CMYK + Spot UV",
        finishing: "Matte lamination, spot UV",
        quotedAmount: 85000,
        finalAmount: 85000,
        dueDate: days(2),
        startedAt: days(-1),
        customerId: customers[3].id,
        machineId: machines[1].id,
        statusLogs: {
          create: [
            { status: "QUOTE", note: "Quote sent to client" },
            { status: "CONFIRMED", note: "Deposit received" },
            { status: "PREPRESS", note: "Files approved" },
            { status: "PRINTING", note: "On HP Indigo" },
          ],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0143",
        title: "School Prospectus — Riverbank",
        description: "48-page full color prospectus, saddle stitch",
        jobType: "BOOKS",
        status: "PREPRESS",
        priority: "NORMAL",
        quantity: 2000,
        paperSize: "A4",
        paperType: "150gsm art / 250gsm cover",
        colorMode: "CMYK",
        finishing: "Saddle stitch, soft-touch cover",
        quotedAmount: 1450000,
        finalAmount: 1450000,
        dueDate: days(10),
        customerId: customers[1].id,
        machineId: machines[0].id,
        statusLogs: {
          create: [
            { status: "QUOTE", note: "Volume pricing applied" },
            { status: "CONFIRMED", note: "PO received" },
            { status: "PREPRESS", note: "Awaiting final PDF" },
          ],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0144",
        title: "Event Banners — Lagos Events",
        description: "3× outdoor vinyl banners with eyelets",
        jobType: "BANNERS",
        status: "FINISHING",
        priority: "URGENT",
        quantity: 3,
        paperSize: "3m × 2m",
        paperType: "13oz Vinyl",
        colorMode: "CMYK",
        finishing: "Hemmed, grommets every 50cm",
        quotedAmount: 180000,
        finalAmount: 180000,
        dueDate: days(0),
        startedAt: days(-2),
        customerId: customers[0].id,
        machineId: machines[2].id,
        statusLogs: {
          create: [
            { status: "CONFIRMED", note: "Rush job" },
            { status: "PRINTING", note: "Printed overnight" },
            { status: "FINISHING", note: "Grommeting in progress" },
          ],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0145",
        title: "Product Labels — Northern Grain",
        description: "Roll labels for 5kg rice packaging",
        jobType: "STICKERS",
        status: "QUOTE",
        priority: "NORMAL",
        quantity: 10000,
        paperSize: "100 × 70 mm",
        paperType: "PP Label Stock",
        colorMode: "CMYK",
        finishing: "Kiss cut, on roll",
        quotedAmount: 320000,
        dueDate: days(21),
        customerId: customers[2].id,
        statusLogs: {
          create: [{ status: "QUOTE", note: "Awaiting client approval" }],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0140",
        title: "Awareness Flyers — BrightPath",
        description: "A5 flyers, NGO campaign",
        jobType: "FLYERS",
        status: "DELIVERED",
        priority: "NORMAL",
        quantity: 5000,
        paperSize: "A5",
        paperType: "135gsm Gloss",
        colorMode: "CMYK",
        finishing: "Trimmed",
        quotedAmount: 175000,
        finalAmount: 165000,
        dueDate: days(-5),
        startedAt: days(-12),
        completedAt: days(-4),
        customerId: customers[4].id,
        machineId: machines[0].id,
        statusLogs: {
          create: [
            { status: "CONFIRMED" },
            { status: "PRINTING" },
            { status: "READY" },
            { status: "DELIVERED", note: "Delivered to Abuja office" },
          ],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0146",
        title: "Letterheads — Spark Retail",
        description: "Branded letterheads with watermark",
        jobType: "LETTERHEAD",
        status: "CONFIRMED",
        priority: "LOW",
        quantity: 1000,
        paperSize: "A4",
        paperType: "100gsm Bond",
        colorMode: "CMYK",
        quotedAmount: 55000,
        finalAmount: 55000,
        dueDate: days(14),
        customerId: customers[3].id,
        statusLogs: {
          create: [
            { status: "QUOTE" },
            { status: "CONFIRMED", note: "Scheduled for next week" },
          ],
        },
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: "CK-2026-0138",
        title: "Trade Show Brochure — Lagos Events",
        jobType: "BROCHURES",
        status: "READY",
        priority: "HIGH",
        quantity: 1500,
        paperSize: "A4 Tri-fold",
        paperType: "170gsm Silk",
        colorMode: "CMYK",
        finishing: "Folded, scored",
        quotedAmount: 290000,
        finalAmount: 290000,
        dueDate: days(1),
        completedAt: days(-1),
        customerId: customers[0].id,
        machineId: machines[1].id,
        statusLogs: {
          create: [
            { status: "PRINTING" },
            { status: "FINISHING" },
            { status: "READY", note: "Awaiting pickup" },
          ],
        },
      },
    }),
  ]);

  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-0089",
      status: "PAID",
      issueDate: days(-10),
      dueDate: days(-3),
      subtotal: 165000,
      taxRate: 7.5,
      taxAmount: 12375,
      total: 177375,
      amountPaid: 177375,
      customerId: customers[4].id,
      jobId: jobs[4].id,
      items: {
        create: [
          {
            description: "A5 Flyers × 5000 — BrightPath campaign",
            quantity: 5000,
            unitPrice: 33,
            total: 165000,
          },
        ],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-0090",
      status: "SENT",
      issueDate: days(-2),
      dueDate: days(12),
      subtotal: 85000,
      taxRate: 7.5,
      taxAmount: 6375,
      total: 91375,
      amountPaid: 40000,
      customerId: customers[3].id,
      jobId: jobs[0].id,
      notes: "Balance due on delivery",
      items: {
        create: [
          {
            description: "Business Cards × 500 with spot UV",
            quantity: 500,
            unitPrice: 170,
            total: 85000,
          },
        ],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-0091",
      status: "DRAFT",
      issueDate: now,
      dueDate: days(14),
      subtotal: 180000,
      taxRate: 7.5,
      taxAmount: 13500,
      total: 193500,
      amountPaid: 0,
      customerId: customers[0].id,
      jobId: jobs[2].id,
      items: {
        create: [
          {
            description: "Outdoor vinyl banners 3×2m × 3",
            quantity: 3,
            unitPrice: 60000,
            total: 180000,
          },
        ],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-0087",
      status: "OVERDUE",
      issueDate: days(-30),
      dueDate: days(-10),
      subtotal: 290000,
      taxRate: 7.5,
      taxAmount: 21750,
      total: 311750,
      amountPaid: 100000,
      customerId: customers[0].id,
      jobId: jobs[6].id,
      notes: "Follow up on outstanding balance",
      items: {
        create: [
          {
            description: "A4 Tri-fold brochures × 1500",
            quantity: 1500,
            unitPrice: 193.33,
            total: 290000,
          },
        ],
      },
    },
  });

  console.log("CATKOM-PRINT seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
