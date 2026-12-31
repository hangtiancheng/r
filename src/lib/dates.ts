import { isValid, parseISO } from "date-fns";

// Older backups only specify a month. The first day anchors calendar navigation
// without treating it as a selected day or writing it back to the resume.
export function parseResumeDate(value: string): Date | undefined {
  if (!/^[1-9]\d{3}-\d{2}(-\d{2})?$/.test(value)) return undefined;
  const date = parseISO(value);
  return isValid(date) ? date : undefined;
}

export function isReversedRange(start: string, end: string): boolean {
  // Only compare days when both endpoints specify one.
  const precision = Math.min(start.length, end.length);
  return end.slice(0, precision) < start.slice(0, precision);
}
