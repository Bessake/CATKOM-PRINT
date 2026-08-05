import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from "date-fns";
import { CURRENCY } from "./constants";

export function formatMoney(amount: number) {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return format(new Date(date), "dd MMM yyyy");
}

export function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return format(new Date(date), "dd MMM yyyy · HH:mm");
}

export function formatRelativeDue(date: Date | string | null | undefined) {
  if (!date) return "No due date";
  const d = new Date(date);
  if (isToday(d)) return "Due today";
  if (isTomorrow(d)) return "Due tomorrow";
  if (isPast(d)) return `Overdue ${formatDistanceToNow(d, { addSuffix: false })}`;
  return `Due ${formatDistanceToNow(d, { addSuffix: true })}`;
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
