import { batch, computed, signal } from "@preact/signals";
import { liveQuery } from "dexie";
import { useEffect, useRef } from "preact/hooks";

import { toast } from "@/components/ui/toast";
import { RESUME_ID, db, initResume, saveResume } from "@/lib/db";
import { newCustomModule } from "@/lib/factories";
import { isSameTarget, orderedModuleTargets, targetKey } from "@/lib/modules";
import { normalizeResume } from "@/lib/normalize";
import type {
  CustomModule,
  ModuleKind,
  ModuleTarget,
  ResumeDoc,
} from "@/lib/types";
import { EMPTY_REPORT, validateResume } from "@/lib/validation";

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

function createResumeState() {
  const doc = signal<ResumeDoc | undefined>(undefined);
  const draft = signal<ResumeDoc | null>(null);
  const dialog = signal<ModuleTarget | null>(null);
  const pendingModule = signal<CustomModule | null>(null);
  const saving = signal(false);
  const showErrors = signal(false);
  const data = computed(() => draft.value ?? doc.value);
  const draftReport = computed(() =>
    draft.value ? validateResume(draft.value) : EMPTY_REPORT,
  );
  const report = computed(() =>
    showErrors.value ? draftReport.value : EMPTY_REPORT,
  );

  function setDialog(target: ModuleTarget | null) {
    if (!isSameTarget(dialog.value, target)) dialog.value = target;
  }

  function patchDraft(patch: (doc: ResumeDoc) => void) {
    if (!draft.value || saving.value) return;
    const next = structuredClone(draft.value);
    patch(next);
    draft.value = next;
  }

  function toggleModule(kind: ModuleKind) {
    patchDraft((d) => {
      const hidden = d.hiddenModules ?? [];
      d.hiddenModules = hidden.includes(kind)
        ? hidden.filter((k) => k !== kind)
        : [...hidden, kind];
    });
  }

  function toggleItem(kind: ModuleKind, id: string) {
    patchDraft((d) => {
      const item = itemLists(d)[kind]?.find((it) => it.id === id);
      if (item) item.hidden = !item.hidden;
    });
  }

  function toggleCustomModule(id: string) {
    patchDraft((d) => {
      const module = d.customModules.find((it) => it.id === id);
      if (module) module.hidden = !module.hidden;
    });
  }

  function addCustomModule() {
    pendingModule.value = newCustomModule();
  }

  function moveModule(activeKey: string, overKey: string) {
    patchDraft((d) => {
      const order = orderedModuleTargets(d).map(targetKey);
      const from = order.indexOf(activeKey);
      const to = order.indexOf(overKey);
      if (from < 0 || to < 0 || from === to) return;
      order.splice(to, 0, ...order.splice(from, 1));
      d.moduleOrder = order;
    });
  }

  function patchPendingModule(patch: Partial<CustomModule>) {
    if (pendingModule.value) {
      pendingModule.value = { ...pendingModule.value, ...patch };
    }
  }

  function commitPendingModule() {
    const module = pendingModule.value;
    if (!module || !draft.value || saving.value) return;
    batch(() => {
      patchDraft((d) => {
        d.customModules.push(module);
        d.moduleOrder.push(targetKey({ customId: module.id }));
      });
      pendingModule.value = null;
    });
  }

  function discardPendingModule() {
    pendingModule.value = null;
  }

  function removeCustomModule(id: string) {
    patchDraft((d) => {
      d.customModules = d.customModules.filter((it) => it.id !== id);
      d.moduleOrder = d.moduleOrder.filter(
        (key) => key !== targetKey({ customId: id }),
      );
    });
  }

  function startEdit() {
    if (doc.value && !draft.value) draft.value = structuredClone(doc.value);
  }

  function clearDraft() {
    batch(() => {
      draft.value = null;
      showErrors.value = false;
      dialog.value = null;
      pendingModule.value = null;
    });
  }

  function cancelEdit() {
    if (!saving.value) clearDraft();
  }

  async function saveEdit(): Promise<boolean> {
    const currentDraft = draft.value;
    if (!currentDraft || saving.value) return false;
    const { issues } = draftReport.value;
    if (issues.length > 0) {
      showErrors.value = true;
      toast.add({
        title: "保存失败",
        description: `共 ${issues.length} 处校验失败: ${issues[0].message}`,
        type: "error",
      });
      return false;
    }
    saving.value = true;
    try {
      await saveResume(currentDraft);
      clearDraft();
      toast.add({ title: "已保存", description: "简历已保存" });
      return true;
    } catch {
      toast.add({ title: "保存失败", type: "error" });
      return false;
    } finally {
      saving.value = false;
    }
  }

  function subscribe() {
    const onError = () => toast.add({ title: "读取简历失败", type: "error" });
    const subscription = liveQuery(async () => {
      const stored = await db.resumes.get(RESUME_ID);
      return stored ? normalizeResume(stored) : undefined;
    }).subscribe({
      next: (stored) => (doc.value = stored),
      error: onError,
    });

    void initResume().catch(() => {
      if (!subscription.closed) onError();
    });
    return () => subscription.unsubscribe();
  }

  return {
    data,
    draft,
    saving,
    report,
    dialog,
    setDialog,
    patchDraft,
    toggleModule,
    toggleItem,
    toggleCustomModule,
    moveModule,
    pendingModule,
    addCustomModule,
    patchPendingModule,
    commitPendingModule,
    discardPendingModule,
    removeCustomModule,
    startEdit,
    cancelEdit,
    saveEdit,
    subscribe,
  };
}

export function useResumeDoc() {
  const state = useRef<ReturnType<typeof createResumeState>>(null);
  const resume = (state.current ??= createResumeState());
  useEffect(resume.subscribe, [resume]);
  return resume;
}
