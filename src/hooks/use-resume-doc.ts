import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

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

export function useResumeDoc() {
  const result = useLiveQuery(async () => {
    try {
      const stored = await db.resumes.get(RESUME_ID);
      return stored ? normalizeResume(stored) : stored;
    } catch {
      return null;
    }
  }, []);

  const doc = result ?? undefined;
  const [initFailed, setInitFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ResumeDoc | null>(null);
  const [dialog, setDialogState] = useState<ModuleTarget | null>(null);
  const [pendingModule, setPendingModule] = useState<CustomModule | null>(null);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    void initResume().catch(() => setInitFailed(true));
  }, []);

  const setDialog = useCallback((target: ModuleTarget | null) => {
    setDialogState((prev) => (isSameTarget(prev, target) ? prev : target));
  }, []);

  const patchDraft = useCallback((patch: (doc: ResumeDoc) => void) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      patch(next);
      return next;
    });
  }, []);

  const toggleModule = useCallback(
    (kind: ModuleKind) => {
      patchDraft((d) => {
        const hidden = d.hiddenModules ?? [];
        d.hiddenModules = hidden.includes(kind)
          ? hidden.filter((k) => k !== kind)
          : [...hidden, kind];
      });
    },
    [patchDraft],
  );

  const toggleItem = useCallback(
    (kind: ModuleKind, id: string) => {
      patchDraft((d) => {
        const item = itemLists(d)[kind]?.find((it) => it.id === id);
        if (item) item.hidden = !item.hidden;
      });
    },
    [patchDraft],
  );

  const toggleCustomModule = useCallback(
    (id: string) => {
      patchDraft((d) => {
        const module = d.customModules.find((it) => it.id === id);
        if (module) module.hidden = !module.hidden;
      });
    },
    [patchDraft],
  );

  const addCustomModule = useCallback(() => {
    setPendingModule(newCustomModule());
  }, []);

  const moveModule = useCallback(
    (activeKey: string, overKey: string) => {
      patchDraft((d) => {
        const order = orderedModuleTargets(d).map(targetKey);
        const from = order.indexOf(activeKey);
        const to = order.indexOf(overKey);
        if (from < 0 || to < 0 || from === to) return;
        order.splice(to, 0, ...order.splice(from, 1));
        d.moduleOrder = order;
      });
    },
    [patchDraft],
  );

  const patchPendingModule = useCallback((patch: Partial<CustomModule>) => {
    setPendingModule((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const commitPendingModule = useCallback(
    (name: string) => {
      if (!pendingModule) return;
      patchDraft((d) => {
        d.customModules = [...d.customModules, { ...pendingModule, name }];
        d.moduleOrder.push(targetKey({ customId: pendingModule.id }));
      });
      setPendingModule(null);
    },
    [pendingModule, patchDraft],
  );

  const discardPendingModule = useCallback(() => {
    setPendingModule(null);
  }, []);

  const removeCustomModule = useCallback(
    (id: string) => {
      patchDraft((d) => {
        d.customModules = d.customModules.filter((it) => it.id !== id);
        d.moduleOrder = d.moduleOrder.filter(
          (key) => key !== targetKey({ customId: id }),
        );
      });
    },
    [patchDraft],
  );

  const startEdit = useCallback(() => {
    if (!doc) return;
    setDraft(structuredClone(doc));
    setShowErrors(false);
    setEditing(true);
  }, [doc]);

  const cancelEdit = useCallback(() => {
    setEditing(false);
    setDraft(null);
    setShowErrors(false);
    setDialogState(null);
    setPendingModule(null);
  }, []);

  const saveEdit = useCallback(async (): Promise<boolean> => {
    if (!draft) return false;
    const report = validateResume(draft);
    if (report.issues.length > 0) {
      const first = report.issues[0];
      setShowErrors(true);
      toast.add({
        title: "Save failed",
        description: `Fix ${report.issues.length} ${report.issues.length === 1 ? "field" : "fields"}. ${first.message}`,
        type: "error",
      });
      return false;
    }
    setSaving(true);
    try {
      await saveResume(draft, draft.updatedAt);
      toast.add({ title: "Saved", description: "Resume saved" });
      setEditing(false);
      setDraft(null);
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
      setSaving(false);
    }
  }, [draft]);

  return {
    loadFailed: initFailed || result === null,
    data: editing && draft ? draft : doc,
    draft,
    editing,
    saving,
    showErrors,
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
  };
}
