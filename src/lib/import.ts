import { normalizeResume } from "@/lib/normalize";
import type { ResumeDoc } from "@/lib/types";
import { validateResume } from "@/lib/validation";

export function parseResumeJson(text: string): ResumeDoc {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The file is not valid JSON.");
  }
  const doc = normalizeResume(parsed);
  const first = validateResume(doc).issues[0];
  if (first) throw new Error(first.message);
  return doc;
}
