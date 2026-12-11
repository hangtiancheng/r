import Dexie, { type Table } from "dexie";

import { DEFAULT_RESUME } from "@/lib/default-resume";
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
    const count = await db.resumes.count();
    if (count === 0) await db.resumes.add(structuredClone(DEFAULT_RESUME));
  });
}

export async function saveResume(doc: ResumeDoc): Promise<void> {
  await db.resumes.put({ ...doc, id: RESUME_ID, updatedAt: Date.now() });
}

export async function resetResume(): Promise<void> {
  await db.resumes.put(structuredClone(DEFAULT_RESUME));
}
