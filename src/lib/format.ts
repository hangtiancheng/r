import { parseResumeDate } from "@/lib/dates";
import type { BaseInfo } from "@/lib/types";

// The editor uses English labels while the resume and backups retain Chinese values.
export const GENDERS = [
  { value: "男", label: "Male" },
  { value: "女", label: "Female" },
] as const;
export const DEGREES = [
  { value: "大专", label: "Associate" },
  { value: "本科", label: "Bachelor’s" },
  { value: "硕士", label: "Master’s" },
  { value: "博士", label: "Doctorate" },
  { value: "其他", label: "Other" },
] as const;

export function uid(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Local-network HTTP previews lack randomUUID.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function formatResumeDate(value: string): string {
  if (!parseResumeDate(value)) return value;
  const [year, month, day] = value.split("-").map(Number);
  return day ? `${year}.${month}.${day}` : `${year}.${month}`;
}

export function formatRange(item: {
  start: string;
  end: string;
  ongoing: boolean;
}): string {
  const end = item.ongoing ? "至今" : formatResumeDate(item.end);
  return `${formatResumeDate(item.start)} - ${end}`;
}

export function ageFrom(birth: string, now = new Date()): number | null {
  const date = parseResumeDate(birth);
  if (!date) return null;
  let age = now.getFullYear() - date.getFullYear();
  if (
    now.getMonth() < date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() < date.getDate())
  )
    age--;
  return age >= 0 ? age : null;
}

export function formatBirth(birth: string): string | null {
  if (!parseResumeDate(birth)) return null;
  const [year, month, day] = birth.split("-").map(Number);
  return `${year}年${month}月` + (day ? `${day}日` : "");
}

export function buildTags(base: BaseInfo): string[] {
  const tags: string[] = [];
  if (base.freshGraduate) tags.push("应届毕业生");
  if (base.degree) tags.push(base.degree);
  if (base.birthDisplay === "age") {
    const age = ageFrom(base.birth);
    if (age !== null) tags.push(`${age}岁`);
  } else {
    const birth = formatBirth(base.birth);
    if (birth) tags.push(birth);
  }
  if (base.gender) tags.push(base.gender);
  return tags;
}
