import { liveQuery } from "dexie";
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "@/components/ui/toast";
import {
  RevisionConflict,
  RESUME_ID,
  db,
  initResume,
  saveResume,
} from "@/lib/db";
import { newCustomModule } from "@/lib/factories";
import { isSameTarget, orderedModuleTargets, targetKey } from "@/lib/modules";
import { normalizeResume } from "@/lib/normalize";
import type {
  CustomModule,
  ModuleKind,
  ModuleTarget,
  ResumeDoc,
} from "@/lib/types";
import { validateResume } from "@/lib/validation";

import {
  copyResumeJson,
  downloadResumeJson,
  exportPaperToPdf,
  safeFileName,
} from "@/lib/export";
import { DEFAULT_RESUME } from "@/lib/default-resume";
import { parseResumeJson } from "@/lib/import";

function readSignaturePreference() {
  try {
    return localStorage.getItem("resume-watermark") !== "blind";
  } catch {
    return true;
  }
}

function itemLists(
  doc: ResumeDoc,
): Partial<Record<ModuleKind, { id: string; hidden?: boolean }[]>> {
  return {
    edu: doc.edu,
    work: doc.works,
    project: doc.projects,
    honor: doc.honors,
  };
}

export class ResumeStore {
  showSignature = readSignaturePreference();
  replacing = false;
  exporting = false;
  doc?: ResumeDoc;
  loadFailed = false;
  draft: ResumeDoc | null = null;
  dialog: ModuleTarget | null = null;
  pendingModule: CustomModule | null = null;
  saving = false;
  showErrors = false;

  constructor() {
    // Keep document snapshots cloneable for IndexedDB and draft isolation.
    makeAutoObservable(this, {}, { autoBind: true, deep: false });
  }

  connect() {
    const subscription = liveQuery(() => db.resumes.get(RESUME_ID)).subscribe({
      next: (stored) =>
        runInAction(() => {
          try {
            if (!stored) {
              this.doc = undefined;
              return;
            }
            this.doc = normalizeResume(stored);
            this.loadFailed = false;
          } catch {
            this.loadFailed = true;
          }
        }),
      error: () =>
        runInAction(() => {
          this.loadFailed = true;
        }),
    });
    void initResume().catch(() =>
      runInAction(() => {
        this.loadFailed = true;
      }),
    );
    return () => subscription.unsubscribe();
  }

  get editing() {
    return !!this.draft;
  }

  get data() {
    return this.draft ?? this.doc;
  }

  setDialog(target: ModuleTarget | null) {
    if (!isSameTarget(this.dialog, target)) this.dialog = target;
  }

  patchDraft(patch: (doc: ResumeDoc) => void) {
    if (!this.draft) return;
    const next = structuredClone(this.draft);
    patch(next);
    this.draft = next;
  }

  toggleModule(kind: ModuleKind) {
    this.patchDraft((d) => {
      const hidden = d.hiddenModules ?? [];
      d.hiddenModules = hidden.includes(kind)
        ? hidden.filter((k) => k !== kind)
        : [...hidden, kind];
    });
  }

  toggleItem(kind: ModuleKind, id: string) {
    this.patchDraft((d) => {
      const item = itemLists(d)[kind]?.find((it) => it.id === id);
      if (item) item.hidden = !item.hidden;
    });
  }

  toggleCustomModule(id: string) {
    this.patchDraft((d) => {
      const module = d.customModules.find((it) => it.id === id);
      if (module) module.hidden = !module.hidden;
    });
  }

  addCustomModule() {
    this.pendingModule = newCustomModule();
  }

  moveModule(activeKey: string, overKey: string) {
    this.patchDraft((d) => {
      const order = orderedModuleTargets(d).map(targetKey);
      const from = order.indexOf(activeKey);
      const to = order.indexOf(overKey);
      if (from < 0 || to < 0 || from === to) return;
      order.splice(to, 0, ...order.splice(from, 1));
      d.moduleOrder = order;
    });
  }

  patchPendingModule(patch: Partial<CustomModule>) {
    if (this.pendingModule)
      this.pendingModule = { ...this.pendingModule, ...patch };
  }

  commitPendingModule(name: string) {
    const { pendingModule } = this;
    if (!pendingModule) return;
    this.patchDraft((d) => {
      d.customModules = [...d.customModules, { ...pendingModule, name }];
      d.moduleOrder.push(targetKey({ customId: pendingModule.id }));
    });
    this.pendingModule = null;
  }

  discardPendingModule() {
    this.pendingModule = null;
  }

  removeCustomModule(id: string) {
    this.patchDraft((d) => {
      d.customModules = d.customModules.filter((it) => it.id !== id);
      d.moduleOrder = d.moduleOrder.filter(
        (key) => key !== targetKey({ customId: id }),
      );
    });
  }

  startEdit() {
    if (this.doc) this.draft = structuredClone(this.doc);
    this.showErrors = false;
  }

  cancelEdit() {
    this.draft = null;
    this.showErrors = false;
    this.dialog = null;
    this.pendingModule = null;
  }

  async saveEdit() {
    const { draft } = this;
    if (this.saving) return false;
    if (!draft) return false;
    const report = validateResume(draft);
    if (report.issues.length > 0) {
      const first = report.issues[0];
      this.showErrors = true;
      toast.add({
        title: "Save failed",
        description: `Fix ${report.issues.length} ${report.issues.length === 1 ? "field" : "fields"}. ${first.message}`,
        type: "error",
      });
      return false;
    }
    this.saving = true;
    try {
      await saveResume(draft, draft.updatedAt);
      toast.add({ title: "Saved", description: "Resume saved" });
      this.cancelEdit();
      return true;
    } catch (error) {
      toast.add({
        title: "Save failed",
        type: "error",
        description:
          error instanceof RevisionConflict
            ? error.message
            : "Could not save to browser storage. Download your draft and check available space.",
      });
      return false;
    } finally {
      runInAction(() => {
        this.saving = false;
      });
    }
  }

  changeWatermark(visible: boolean) {
    this.showSignature = visible;
    try {
      localStorage.setItem("resume-watermark", visible ? "signature" : "blind");
    } catch {
      // The preference still applies when storage is unavailable.
    }
  }

  async replaceResume(file?: File) {
    const { data, replacing, editing } = this;
    if (!data || replacing || editing) return;
    this.replacing = true;
    try {
      const next = file ? parseResumeJson(await file.text()) : DEFAULT_RESUME;
      if (
        file &&
        !window.confirm("Replace your saved resume with the imported file?")
      )
        return;
      await saveResume(next, data.updatedAt);
      toast.add({
        title: file ? "Resume imported" : "Default resume restored",
        description: file?.name,
      });
    } catch (error) {
      toast.add({
        title: file ? "Import failed" : "Reset failed",
        type: "error",
        description:
          error instanceof RevisionConflict
            ? "The resume changed in another tab. Review it and try again."
            : error instanceof Error
              ? error.message
              : "Check your browser storage settings.",
      });
    } finally {
      runInAction(() => {
        this.replacing = false;
      });
    }
  }

  async exportPdf(paper: HTMLDivElement | null) {
    const { data, exporting } = this;
    if (!paper || exporting) return;
    this.exporting = true;
    const filename = safeFileName(data?.title ?? "", "pdf");
    try {
      await exportPaperToPdf(paper, filename);
      toast.add({ title: "PDF exported", description: filename });
    } catch {
      toast.add({ title: "PDF export failed", type: "error" });
    } finally {
      runInAction(() => {
        this.exporting = false;
      });
    }
  }

  downloadJson() {
    if (this.data) downloadResumeJson(this.data);
  }

  async copyJson() {
    const { data } = this;
    if (!data) return;
    try {
      await copyResumeJson(data);
      toast.add({ title: "Resume JSON copied" });
    } catch {
      toast.add({ title: "Copy failed", type: "error" });
    }
  }
}
