import Dexie, { type Table } from "dexie";
import { DEFAULT_RESUME } from "@/lib/default-resume";
import { normalizeResume } from "@/lib/normalize";
import type { ResumeDoc } from "@/lib/types";

class ResumeDB extends Dexie {
  resumes!: Table<ResumeDoc, number>;
  constructor() {
    super("yukino-resume");
    this.version(1).stores({ resumes: "id" });
  }
}
export const db = new ResumeDB();
export const RESUME_ID = 1;

export async function initResume(): Promise<void> {
  await db.transaction("rw", db.resumes, async () => {
    if (!(await db.resumes.get(RESUME_ID)))
      await db.resumes.add(DEFAULT_RESUME);
  });
}

export class RevisionConflict extends Error {
  constructor() {
    super(
      "Another tab updated this resume. Download your draft, exit the editor, and review the latest version before trying again.",
    );
  }
}

export async function saveResume(
  doc: ResumeDoc,
  expectedRevision: number,
): Promise<void> {
  const next = normalizeResume(doc);
  await db.transaction("rw", db.resumes, async () => {
    const current = await db.resumes.get(RESUME_ID);
    if (current?.updatedAt !== expectedRevision) throw new RevisionConflict();
    await db.resumes.put({
      ...next,
      updatedAt: Math.max(Date.now(), expectedRevision + 1),
    });
  });
}
