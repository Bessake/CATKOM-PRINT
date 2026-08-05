import {
  INVOICE_STATUS_LABELS,
  JOB_STATUS_LABELS,
  MACHINE_STATUS_LABELS,
  PRIORITY_LABELS,
  type InvoiceStatus,
  type JobStatus,
  type MachineStatus,
  type Priority,
} from "@/lib/constants";

export function JobStatusBadge({ status }: { status: string }) {
  const label = JOB_STATUS_LABELS[status as JobStatus] || status;
  return <span className={`badge badge-${status.toLowerCase()}`}>{label}</span>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const label = PRIORITY_LABELS[priority as Priority] || priority;
  return <span className={`badge badge-${priority.toLowerCase()}`}>{label}</span>;
}

export function MachineStatusBadge({ status }: { status: string }) {
  const label = MACHINE_STATUS_LABELS[status as MachineStatus] || status;
  return <span className={`badge badge-${status.toLowerCase()}`}>{label}</span>;
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  const label = INVOICE_STATUS_LABELS[status as InvoiceStatus] || status;
  return <span className={`badge badge-${status.toLowerCase()}`}>{label}</span>;
}
