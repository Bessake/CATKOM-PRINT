export const JOB_STATUSES = [
  "QUOTE",
  "CONFIRMED",
  "PREPRESS",
  "PRINTING",
  "FINISHING",
  "QUALITY_CHECK",
  "READY",
  "DELIVERED",
  "CANCELLED",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  QUOTE: "Quote",
  CONFIRMED: "Confirmed",
  PREPRESS: "Prepress",
  PRINTING: "Printing",
  FINISHING: "Finishing",
  QUALITY_CHECK: "Quality Check",
  READY: "Ready",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const JOB_TYPES = [
  "BUSINESS_CARDS",
  "FLYERS",
  "BROCHURES",
  "BANNERS",
  "BOOKS",
  "PACKAGING",
  "STICKERS",
  "LARGE_FORMAT",
  "LETTERHEAD",
  "OTHER",
] as const;

export type JobType = (typeof JOB_TYPES)[number];

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  BUSINESS_CARDS: "Business Cards",
  FLYERS: "Flyers",
  BROCHURES: "Brochures",
  BANNERS: "Banners",
  BOOKS: "Books / Booklets",
  PACKAGING: "Packaging",
  STICKERS: "Stickers / Labels",
  LARGE_FORMAT: "Large Format",
  LETTERHEAD: "Letterhead",
  OTHER: "Other",
};

export const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  URGENT: "Urgent",
};

export const MACHINE_STATUSES = [
  "AVAILABLE",
  "IN_USE",
  "MAINTENANCE",
  "OFFLINE",
] as const;

export type MachineStatus = (typeof MACHINE_STATUSES)[number];

export const MACHINE_STATUS_LABELS: Record<MachineStatus, string> = {
  AVAILABLE: "Available",
  IN_USE: "In Use",
  MAINTENANCE: "Maintenance",
  OFFLINE: "Offline",
};

export const INVOICE_STATUSES = [
  "DRAFT",
  "SENT",
  "PARTIAL",
  "PAID",
  "OVERDUE",
  "CANCELLED",
] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PARTIAL: "Partial",
  PAID: "Paid",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
};

export const INVENTORY_CATEGORIES = [
  "PAPER",
  "INK",
  "TONER",
  "FINISHING",
  "PACKAGING",
  "CONSUMABLES",
  "OTHER",
] as const;

export const CURRENCY = {
  code: "NGN",
  locale: "en-NG",
  symbol: "₦",
};
