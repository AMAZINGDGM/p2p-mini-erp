import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes safely without conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format numeric values into Indonesian Rupiah (IDR) currency string.
 * Example: formatCurrency(1500000) -> "Rp 1.500.000"
 */
export function formatCurrency(amount: number | string | null | undefined): string {
  const numericValue = typeof amount === "string" ? Number.parseFloat(amount) : (amount ?? 0);
  const safeValue = Number.isFinite(numericValue) ? numericValue : 0;

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeValue);
}

/**
 * Format ISO date string or Date object using Indonesian locale.
 * Example: formatDate("2026-12-25") -> "25 Des 2026"
 */
export function formatDate(
  date: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }
): string {
  if (!date) return "—";
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("id-ID", options).format(parsed);
}

export type DocumentPrefix = "REQ" | "PO" | "RCV" | "INV";

/**
 * Generate a standardized Epicor-style P2P document number.
 * Format: PREFIX-YYYY-XXXX (e.g., REQ-2026-0042)
 */
export function generateDocumentNumber(
  prefix: DocumentPrefix,
  sequence?: number,
  year: number = new Date().getFullYear()
): string {
  const seq =
    typeof sequence === "number" && Number.isFinite(sequence) && sequence > 0
      ? Math.floor(sequence)
      : Math.floor(1 + Math.random() * 9999);

  const paddedSeq = String(seq).padStart(4, "0");
  return `${prefix}-${year}-${paddedSeq}`;
}

export const generateReqNumber = (sequence?: number, year?: number): string =>
  generateDocumentNumber("REQ", sequence, year);

export const generatePoNumber = (sequence?: number, year?: number): string =>
  generateDocumentNumber("PO", sequence, year);

export const generateRcvNumber = (sequence?: number, year?: number): string =>
  generateDocumentNumber("RCV", sequence, year);

export const generateInvNumber = (sequence?: number, year?: number): string =>
  generateDocumentNumber("INV", sequence, year);
