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

export function formatMonth(month: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return month;
  return `${m[1]}.${Number(m[2])}`;
}

export function formatRange(item: {
  start: string;
  end: string;
  ongoing: boolean;
}): string {
  const end = item.ongoing ? "至今" : formatMonth(item.end);
  return `${formatMonth(item.start)} - ${end}`;
}

export function ageFrom(birth: string): number | null {
  if (!/^\d{4}-\d{2}$/.test(birth)) return null;
  const [y, m] = birth.split("-").map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m) age -= 1;
  return age >= 0 ? age : null;
}

export function formatBirth(birth: string): string | null {
  const m = /^(\d{4})-(\d{2})$/.exec(birth);
  if (!m) return null;
  return `${m[1]}年${Number(m[2])}月`;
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
