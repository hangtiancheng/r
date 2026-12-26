import { useMemo, useState } from "react";

import { BaseInfoDialog } from "@/components/dialogs/base-info-dialog";
import { CustomModuleDialog } from "@/components/dialogs/custom-module-dialog";
import { EduDialog } from "@/components/dialogs/edu-dialog";
import { HonorDialog } from "@/components/dialogs/honor-dialog";
import { ProjectDialog } from "@/components/dialogs/project-dialog";
import { WorkDialog } from "@/components/dialogs/work-dialog";
import {
  defaultModuleName,
  moduleName,
  setModuleName,
  targetKey,
} from "@/lib/modules";
import type {
  CustomModule,
  ModuleKind,
  ModuleTarget,
  ResumeDoc,
} from "@/lib/types";
import { EMPTY_REPORT, validateResume } from "@/lib/validation";

export interface EditDialogsProps {
  dialog: ModuleTarget | null;
  setDialog: (target: ModuleTarget | null) => void;
  draft: ResumeDoc;
  showErrors: boolean;
  patchDraft: (patch: (doc: ResumeDoc) => void) => void;
  pendingModule: CustomModule | null;
  onPatchPendingModule: (patch: Partial<CustomModule>) => void;
  onCommitPendingModule: (name: string) => void;
  onDiscardPendingModule: () => void;
  onRemoveCustomModule: (id: string) => void;
}

export function EditDialogs(props: EditDialogsProps) {
  if (!props.dialog && !props.pendingModule) return null;
  return (
    <DialogSession
      key={props.dialog ? targetKey(props.dialog) : props.pendingModule?.id}
      {...props}
    />
  );
}

function DialogSession({
  dialog,
  setDialog,
  draft: initial,
  showErrors,
  patchDraft: commit,
  pendingModule,
  onPatchPendingModule,
  onCommitPendingModule,
  onDiscardPendingModule,
  onRemoveCustomModule,
}: EditDialogsProps) {
  const [draft, setDraft] = useState(initial);
  function patchDraft(patch: (doc: ResumeDoc) => void) {
    setDraft((prev) => {
      const next = structuredClone(prev);
      patch(next);
      return next;
    });
  }
  const report = useMemo(
    () => (showErrors ? validateResume(draft) : EMPTY_REPORT),
    [draft, showErrors],
  );
  const close = (open: boolean) => {
    if (!open) setDialog(null);
  };
  const bind = (kind: ModuleKind) => ({
    name: moduleName(draft, kind),
    defaultName: defaultModuleName(kind),
    onConfirm: (name: string) => {
      commit((doc) => {
        Object.assign(doc, draft);
        setModuleName(doc, kind, name);
      });
      setDialog(null);
    },
    open: dialog !== null && "kind" in dialog && dialog.kind === kind,
    onOpenChange: close,
  });
  const customId = dialog && "customId" in dialog ? dialog.customId : null;
  const customModule = draft.customModules.find((it) => it.id === customId);
  return (
    <>
      <BaseInfoDialog
        {...bind("base")}
        base={draft.base}
        onChange={(patch) => patchDraft((d) => Object.assign(d.base, patch))}
        report={report}
      />
      <EduDialog
        {...bind("edu")}
        items={draft.edu}
        onChange={(items) => patchDraft((d) => (d.edu = items))}
        report={report}
      />
      <WorkDialog
        {...bind("work")}
        items={draft.works}
        onChange={(items) => patchDraft((d) => (d.works = items))}
        report={report}
      />
      <ProjectDialog
        {...bind("project")}
        items={draft.projects}
        onChange={(items) => patchDraft((d) => (d.projects = items))}
        report={report}
      />
      <HonorDialog
        {...bind("honor")}
        items={draft.honors}
        onChange={(items) => patchDraft((d) => (d.honors = items))}
        report={report}
      />
      {customModule && (
        <CustomModuleDialog
          open
          onOpenChange={close}
          onConfirm={(name) => {
            commit((doc) => {
              doc.customModules = draft.customModules.map((item) =>
                item.id === customModule.id ? { ...item, name } : item,
              );
            });
            setDialog(null);
          }}
          module={customModule}
          onChange={(patch) =>
            patchDraft((d) => {
              const target = d.customModules.find(
                (it) => it.id === customModule.id,
              );
              if (target) Object.assign(target, patch);
            })
          }
          onRemove={() => {
            onRemoveCustomModule(customModule.id);
            setDialog(null);
          }}
        />
      )}
      <CustomModuleDialog
        open={!!pendingModule}
        onOpenChange={(open) => {
          if (!open) onDiscardPendingModule();
        }}
        title="Add custom section"
        module={pendingModule ?? undefined}
        onChange={onPatchPendingModule}
        onConfirm={onCommitPendingModule}
      />
    </>
  );
}
