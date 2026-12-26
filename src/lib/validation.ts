import type { ResumeDoc } from "@/lib/types";

const MONTH_RE = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/;
const TEL_RE = /^1\d{10}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ValidationIssue {
  target: string;
  message: string;
}

export interface ValidationReport {
  issues: ValidationIssue[];
}

export const EMPTY_REPORT: ValidationReport = { issues: [] };

function isMonth(value: string): boolean {
  return MONTH_RE.test(value);
}

function validateRange(
  prefix: string,
  label: string,
  item: { start: string; end: string; ongoing: boolean },
  push: (target: string, message: string) => void,
): void {
  if (!isMonth(item.start))
    push(`${prefix}:start`, `${label} — Choose a start month.`);
  if (!item.ongoing) {
    if (!isMonth(item.end))
      push(`${prefix}:end`, `${label} — Choose an end month.`);
    else if (item.start && item.end < item.start)
      push(
        `${prefix}:end`,
        `${label} — The end month cannot precede the start month.`,
      );
  }
}

export function validateResume(doc: ResumeDoc): ValidationReport {
  const issues: ValidationIssue[] = [];
  const push = (target: string, message: string) =>
    issues.push({ target, message });

  const base = doc.base;
  if (!base.name.trim()) push("base:name", "Enter your full name.");
  const now = new Date();
  const month =
    String(now.getFullYear()) +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0");
  if (base.workStart && (!isMonth(base.workStart) || base.workStart > month))
    push(
      "base:workStart",
      "Enter a valid employment start month that is not in the future.",
    );
  if (!isMonth(base.birth) || base.birth > month)
    push("base:birth", "Choose a birth month that is not in the future.");
  if (!base.tel.trim()) push("base:tel", "Enter your mobile number.");
  else if (!TEL_RE.test(base.tel.trim()))
    push("base:tel", "Enter an 11-digit mobile number starting with 1.");
  if (!base.email.trim()) push("base:email", "Enter your email address.");
  else if (!EMAIL_RE.test(base.email.trim()))
    push("base:email", "Enter a valid email address.");

  doc.edu.forEach((item, i) => {
    const label = `Education ${i + 1}`;
    validateRange(`edu:${item.id}`, label, item, push);
    if (!item.school.trim())
      push(`edu:${item.id}:school`, `${label} — Enter the school name.`);
  });

  doc.works.forEach((item, i) => {
    const label = `Job ${i + 1}`;
    validateRange(`work:${item.id}`, label, item, push);
    if (!item.company.trim())
      push(`work:${item.id}:company`, `${label} — Enter the company name.`);
  });

  doc.projects.forEach((item, i) => {
    const label = `Project ${i + 1}`;
    validateRange(`project:${item.id}`, label, item, push);
    if (!item.name.trim())
      push(`project:${item.id}:name`, `${label} — Enter the project name.`);
  });

  doc.honors.forEach((item, i) => {
    const label = `Award ${i + 1}`;
    if (!item.name.trim())
      push(`honor:${item.id}:name`, `${label} — Enter the award name.`);
    if (item.date && !isMonth(item.date))
      push(`honor:${item.id}:date`, `${label} — Choose a valid award month.`);
  });

  doc.customModules.forEach((item, i) => {
    const label = item.name.trim()
      ? `“${item.name.trim()}”`
      : `Custom section ${i + 1}`;
    if (!item.name.trim())
      push(`custom:${item.id}:name`, `${label} — Enter a section name.`);
  });

  return { issues };
}

export function issueFor(
  report: ValidationReport,
  target: string,
): string | undefined {
  return report.issues.find((issue) => issue.target === target)?.message;
}
