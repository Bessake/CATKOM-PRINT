# CATKOM-PRINT

Printing management system for **CATKOM PRINTS VENTURES**.

Run the press from one desk: jobs, customers, inventory, machines, and invoicing.

## Features

- **Dashboard** — active jobs, pipeline, due dates, revenue, low stock, machine status
- **Jobs** — quote → prepress → print → finish → deliver, with status timeline
- **Customers** — client directory with job/invoice counts
- **Inventory** — paper, ink, finishing stock with low-stock alerts
- **Invoices** — VAT-aware billing, payments, overdue tracking (NGN)
- **Machines** — press/bindery equipment status and active assignments

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma ORM + SQLite
- Seeded sample data for a working demo floor

## Setup

```bash
npm install
cp .env.example .env   # if needed; .env is already set for local SQLite
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:seed` | Reseed demo data |
| `npm run db:studio` | Open Prisma Studio |

## Demo data

Seed includes Nigerian sample customers, CMYK ink/paper stock, presses (Komori, HP Indigo, Roland), live jobs across the pipeline, and invoices with VAT.
